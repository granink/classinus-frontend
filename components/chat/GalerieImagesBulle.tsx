"use client";

import { sourceDeImage } from "./RangeeImagesContexte";
import { RangeeImagesGoogle } from "./RangeeImagesGoogle";

// Galerie d'images affichée automatiquement par les outils qui renvoient une
// liste d'images (captures du navigateur, Higgsfield...), embarquée par
// OutilResultatBulle.tsx -- même principe que SourcesBulle.tsx (rendu "bête"
// d'une liste, pas de toggle propre), TOUJOURS visible (pas besoin de déplier).
// Depuis le 08/11/2026 l'outil rechercher_image n'en fait plus partie : c'est
// le modèle qui choisit quelles images montrer et où, en les écrivant dans sa
// réponse (rendues par ImageMessage.tsx).
//
// 11/12/2026, Bourama : même présentation que les images écrites par le modèle, façon Google
// (RangeeImagesGoogle.tsx) : 3 ou 4 visibles, "+N" sur la dernière, sans défilement. Un clic ouvre
// l'aperçu du centre (VisionneuseImage.tsx), plein écran sur téléphone, jamais le lecteur de droite.
type Image = { titre: string; url: string; miniature: string; credit?: string | null };

// 02/11/2026, décision de Bourama : cet élément s'affiche sans cadre (ni bordure ni fond de carte), le contenu repose directement sur le fond du chat. Ne jamais remettre de cadre sans que Bourama le demande.
export function GalerieImagesBulle({ images }: { images?: Image[] }) {
  if (!images || !images.length) return null;
  return (
    <RangeeImagesGoogle
      images={images.map((i) => ({
        src: i.url,
        miniature: i.miniature,
        alt: i.titre,
        source: i.credit || sourceDeImage(i.url),
      }))}
    />
  );
}
