"use client";

import { useContext, useState } from "react";
import { VisionneuseImage } from "./VisionneuseImage";
import { ContexteRangeeImages, sourceDeImage } from "./RangeeImagesContexte";
import { signalerImageCassee, useImagesCassees } from "@/lib/imagesCassees";
import { telecharger as telechargerFichier } from "@/lib/telecharger";
import { ouvrirDansLecteur, useImageOuverte } from "@/lib/lecteurLateral";

// Remplace le <img> par défaut de ReactMarkdown (![alt](url) en markdown).
// Trois problèmes réglés par rapport au <img> nu :
//   1. Saut de layout : rien ne réserve d'espace tant que l'image n'a pas
//      chargé -> les messages en dessous "sautent" au chargement. Ici on
//      démarre invisible (opacity-0) et on ne fait le fondu qu'au onLoad,
//      dans un conteneur qui a déjà sa taille max définie.
//   2. Zoom : clic pour agrandir en plein écran (lightbox), pratique pour
//      lire un diagramme ou un tableau capturé en image.
//   3. Échec de chargement (2026-07-20, bug trouvé par Bourama en test réel
//      -- le modèle avait halluciné une URL d'image, cassée au chargement) :
//      sans onError, l'image restait en opacity-0 pour toujours -> case
//      grise vide, aucun signal que quelque chose s'est mal passé. Fallback
//      explicite désormais : icône + lien pour ouvrir l'URL directement
//      (utile si l'image existe mais que le domaine bloque l'intégration).
// 02/11/2026, décision de Bourama : cet élément s'affiche sans cadre (ni bordure ni fond de carte), le contenu repose directement sur le fond du chat. Ne jamais remettre de cadre sans que Bourama le demande.
export function ImageMessage({ src, alt, titre }: { src?: string; alt?: string; titre?: string }) {
  const [chargee, setChargee] = useState(false);
  const [enErreur, setEnErreur] = useState(false);
  const [ouverte, setOuverte] = useState(false);
  const rangee = useContext(ContexteRangeeImages);
  const cassees = useImagesCassees();
  // 27/11/2026 : sur la page du chat, l'image s'ouvre dans le lecteur à côté de la
  // conversation, avec ses voisines de la rangée en vignettes. Sa miniature est
  // entourée de doré tant qu'elle y est affichée.
  const dansLeVolet = useImageOuverte(src ?? "");

  if (!src) return null;

  // 10/12/2026, Bourama : une image au lien cassé n'affiche plus de carte d'erreur, elle
  // n'est simplement pas affichée (ni ici, ni dans l'aperçu, ni dans les flèches).
  if (enErreur || cassees.has(src)) return null;

  // Les voisines cassées sont retirées de la liste donnée au lecteur.
  const voisines = rangee && rangee.length > 1 ? rangee.filter((i) => i.src === src || !cassees.has(i.src)) : null;
  // Dans une rangée, chaque image est une vignette de même taille (comme les images
  // trouvées sous un message) ; le reste se voit en cliquant, dans l'aperçu.
  const enVignette = !!rangee && rangee.length > 1;

  function ouvrir() {
    const liste = voisines && voisines.length > 1 ? voisines : [{ src: src!, alt, source: sourceDeImage(src!, titre) }];
    const index = Math.max(0, liste.findIndex((i) => i.src === src));
    const auVolet = ouvrirDansLecteur({
      genre: "images",
      id: `images:${liste.map((i) => i.src).join("|")}`,
      liste: liste.map((i) => ({ src: i.src, alt: i.alt, source: i.source })),
      index,
    });
    if (!auVolet) setOuverte(true);
  }

  // 12/09/2026, Bourama : vrai téléchargement système sur Android (au
  // lieu du fetch+blob web ici depuis toujours) -- voir lib/telecharger.ts.
  function telecharger() {
    telechargerFichier(src!, alt || "image");
  }

  return (
    <>
      <button
        type="button"
        onClick={ouvrir}
        className={`block overflow-hidden rounded-xl transition-shadow duration-200 ${
          enVignette ? "my-1 h-44 w-56" : "my-2 max-h-96"
        } ${dansLeVolet ? "ring-2 ring-dj-accent-1" : ""}`}
        aria-label={alt || "Agrandir l'image"}
        title={alt || undefined}
      >
        {/* eslint-disable-next-line @next/next/no-img-element -- source dynamique fournie par le modèle, pas un asset local optimisable */}
        <img
          src={src}
          alt={alt || ""}
          onLoad={() => setChargee(true)}
          onError={() => {
            setEnErreur(true);
            signalerImageCassee(src);
          }}
          className={`transition-opacity duration-500 ${
            enVignette ? "h-full w-full object-cover" : "max-h-96 w-auto"
          } ${chargee ? "opacity-100" : "opacity-0"}`}
        />
      </button>

      {ouverte && (
        // Consolidé (audit 25/08/2026) dans VisionneuseImage.tsx -- ce
        // fichier était la seule des 4 copies déjà corrigée pour le bouton
        // "Fermer" sans onClick propre, ce correctif vit maintenant dans le
        // composant partagé.
        <VisionneuseImage
          src={src}
          alt={alt}
          onFermer={() => setOuverte(false)}
          onTelecharger={telecharger}
          liste={voisines && voisines.length > 1 ? voisines : undefined}
          indexInitial={voisines ? Math.max(0, voisines.findIndex((i) => i.src === src)) : 0}
        />
      )}
    </>
  );
}
