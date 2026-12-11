"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { X, ChevronLeft, ChevronRight } from "lucide-react";
import { telecharger as telechargerFichier } from "@/lib/telecharger";
import { useFermetureAnimee } from "@/lib/useFermetureAnimee";
import { IconeTelechargement, classeEtatTelechargement } from "@/components/EtatTelechargement";
import { useEtatTelechargement } from "@/lib/etatTelechargements";
import { signalerImageCassee, useImagesCassees } from "@/lib/imagesCassees";
import { detailsSource } from "./RangeeImagesContexte";

// Glissement entre deux images : l'image qui arrive vient du côté vers lequel on va, celle qui part s'en va de l'autre côté.
const VARIANTES_GLISSEMENT = {
  entree: (sens: 1 | -1) => ({ x: sens * 60 + "vw", opacity: 0 }),
  centre: { x: 0, opacity: 1 },
  sortie: (sens: 1 | -1) => ({ x: sens * -60 + "vw", opacity: 0 }),
};

// Zoom plein écran d'image, réutilisé partout où le chat affiche une
// image cliquable (audit 25/08/2026 : ce même overlay était réécrit
// indépendamment 4 fois -- FichierChip.tsx/ImageGenereeChip,
// ImageMessage.tsx, BulleMessage.tsx pieces jointes,
// BarreDeSaisie.tsx image collée avant envoi -- avec, en prime, un bug
// commun à 3 des 4 copies : le bouton "Fermer" n'avait aucun onClick
// propre, il ne fonctionnait que par rebond du clic vers le fond. Un
// seul composant partagé désormais, avec fermeture au clavier (Echap)
// en plus du clic.
export function VisionneuseImage({
  src,
  alt = "",
  onFermer,
  onTelecharger,
  liste,
  indexInitial = 0,
  source,
}: {
  src: string;
  alt?: string;
  onFermer: () => void;
  /** Plusieurs images à parcourir : flèches, touches gauche/droite et
   * balayage au doigt, avec téléchargement de l'image affichée. Sans cette
   * liste, comportement inchangé (une seule image, `src`). */
  liste?: { src: string; alt?: string; source?: string }[];
  /** Source de l'image seule (sans liste), affichée sous son titre. */
  source?: string;
  indexInitial?: number;
  /** Bouton de téléchargement affiché uniquement si fourni (FichierChip.tsx
   * et ImageMessage.tsx en ont un ; BulleMessage.tsx et BarreDeSaisie.tsx
   * n'en avaient pas avant non plus -- comportement inchangé). */
  onTelecharger?: () => void;
}) {
  // 01/09/2026 (Bourama : "plein de boutons qui se ferment et s'ouvrent
  // brut") : fermeture instantanée -- même mécanisme que
  // lib/useFermetureAnimee.ts.
  const { enSortie, demarrerFermeture } = useFermetureAnimee();
  const fermer = () => demarrerFermeture(onFermer);

  const [index, setIndex] = useState(indexInitial);
  // Une image au lien cassé est sautée dans les flèches (11/12/2026).
  const cassees = useImagesCassees();
  const plusieurs = !!liste && liste.length > 1;
  const courante: { src: string; alt?: string; source?: string } = liste && liste[index] ? liste[index] : { src, alt, source };
  const etatTelechargement = useEtatTelechargement(courante.src);
  // 22/11/2026 (Bourama : « quand on glisse il faut que ça glisse au lieu de ce changement brusque ») : l'image suit
  // le doigt, puis la suivante entre en glissant du côté opposé. Les flèches et les touches glissent de la même façon.
  const [direction, setDirection] = useState<1 | -1>(1);
  const reduit = useReducedMotion();
  const aller = (sens: 1 | -1) => {
    if (!liste || liste.length < 2) return;
    setDirection(sens);
    setIndex((i) => {
      for (let pas = 1; pas <= liste.length; pas++) {
        const suivant = (i + sens * pas + liste.length * pas) % liste.length;
        if (!cassees.has(liste[suivant].src)) return suivant;
      }
      return i;
    });
  };

  // 24/09/2026 (même bug que PleinEcranApercu.tsx, corrigé le 20/09) : rendu
  // dans l'arbre du message, un "position: fixed" est recadré par tout
  // parent animé (transform), et le chat flottant en est un : l'image
  // restait coincée dans la petite zone du chat. Montée via un portail
  // directement dans <body>, au-dessus du chat flottant (z-[150]) : z-[160],
  // même niveau que PleinEcranApercu. Le rendu ne se fait qu'une fois monté
  // côté navigateur (document n'existe pas au rendu serveur).
  const [monte, setMonte] = useState(false);
  useEffect(() => setMonte(true), []);

  useEffect(() => {
    function surTouche(e: KeyboardEvent) {
      if (e.key === "Escape") fermer();
      else if (e.key === "ArrowLeft") aller(-1);
      else if (e.key === "ArrowRight") aller(1);
    }
    window.addEventListener("keydown", surTouche);
    return () => window.removeEventListener("keydown", surTouche);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- fermer recrée une fonction stable via demarrerFermeture (useCallback) + onFermer du parent
  }, [onFermer, liste]);

  if (!monte) return null;

  return createPortal(
    <div
      className={`fixed inset-0 z-[160] flex items-center justify-center bg-black/85 p-6 ${
        enSortie ? "opacity-0 transition-opacity duration-150 ease-in" : "animate-dj-fade-in"
      }`}
      // stopPropagation : l'arbre React traverse le portail, un clic ici ne
      // doit pas remonter au message d'origine (ex: rouvrir l'image).
      onClick={(e) => {
        e.stopPropagation();
        fermer();
      }}
    >
      {plusieurs && (
        <span className="absolute left-1/2 top-5 -translate-x-1/2 text-sm text-dj-texte-muet">
          {index + 1} / {liste!.length}
        </span>
      )}
      {(onTelecharger || liste) && (
        <button
          aria-label="Télécharger"
          onClick={(e) => {
            e.stopPropagation();
            if (liste) void telechargerFichier(courante.src, courante.alt || "image");
            else onTelecharger?.();
          }}
          className={`absolute right-16 top-5 rounded-lg p-1 text-dj-texte-muet hover:text-dj-texte ${classeEtatTelechargement(etatTelechargement)}`}
        >
          <IconeTelechargement href={courante.src} size={22} />
        </button>
      )}
      <button
        aria-label="Fermer"
        onClick={(e) => {
          e.stopPropagation();
          fermer();
        }}
        className="absolute right-5 top-5 text-dj-texte-muet hover:text-dj-texte"
      >
        <X size={22} />
      </button>
      {plusieurs && (
        <>
          <button
            aria-label="Image précédente"
            onClick={(e) => {
              e.stopPropagation();
              aller(-1);
            }}
            className="absolute left-3 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-black/60 text-dj-texte-muet transition-colors hover:text-dj-texte"
          >
            <ChevronLeft size={22} />
          </button>
          <button
            aria-label="Image suivante"
            onClick={(e) => {
              e.stopPropagation();
              aller(1);
            }}
            className="absolute right-3 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-black/60 text-dj-texte-muet transition-colors hover:text-dj-texte"
          >
            <ChevronRight size={22} />
          </button>
        </>
      )}
      <AnimatePresence initial={false} custom={direction} mode="popLayout">
        {/* eslint-disable-next-line @next/next/no-img-element -- source dynamique, pas un asset local optimisable */}
        <motion.img
          key={courante.src}
          src={courante.src}
          alt={courante.alt || ""}
          custom={direction}
          variants={VARIANTES_GLISSEMENT}
          initial="entree"
          animate="centre"
          exit="sortie"
          transition={reduit ? { duration: 0 } : { duration: 0.28, ease: "easeOut" }}
          drag={plusieurs ? "x" : false}
          dragSnapToOrigin
          dragElastic={0.6}
          onClick={(e) => e.stopPropagation()}
          onDragEnd={(_, info) => {
            if (Math.abs(info.offset.x) > 80 || Math.abs(info.velocity.x) > 500) aller(info.offset.x < 0 ? 1 : -1);
          }}
          draggable={false}
          onError={() => {
            signalerImageCassee(courante.src);
            aller(1);
          }}
          style={{ touchAction: "pan-y" }}
          className="max-h-[80vh] max-w-[90vw] rounded-xl object-contain"
        />
      </AnimatePresence>
      {/* Légende (11/12/2026, Bourama) : d'abord la source (logo, nom du site, domaine parent, jamais l'adresse
          entière), puis le titre de l'image. */}
      {(courante.alt || courante.source || courante.src) && (
        <LegendeImage src={courante.src} alt={courante.alt} source={courante.source} />
      )}
    </div>,
    document.body
  );
}

function LegendeImage({ src, alt, source }: { src: string; alt?: string; source?: string }) {
  const { nom, domaine } = detailsSource(src, source);
  const [logoEnErreur, setLogoEnErreur] = useState(false);
  if (!alt && !nom && !domaine) return null;
  return (
    <div
      className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent px-6 pb-5 pt-10 text-center"
      onClick={(e) => e.stopPropagation()}
    >
      {domaine && (
        <a
          href={src}
          target="_blank"
          rel="noopener noreferrer"
          className="mx-auto flex max-w-full items-center justify-center gap-2 text-xs text-white/80 no-underline hover:text-white"
        >
          {!logoEnErreur && (
            // eslint-disable-next-line @next/next/no-img-element -- logo du site, adresse externe
            <img
              src={`https://www.google.com/s2/favicons?sz=32&domain=${domaine}`}
              alt=""
              width={16}
              height={16}
              className="shrink-0 rounded-[3px]"
              onError={() => setLogoEnErreur(true)}
            />
          )}
          {nom && <span className="min-w-0 truncate font-medium text-white">{nom}</span>}
          <span className="shrink-0 text-white/60">{domaine}</span>
        </a>
      )}
      {alt && <p className="mx-auto mt-1 line-clamp-2 max-w-2xl text-sm text-white">{alt}</p>}
    </div>
  );
}
