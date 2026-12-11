"use client";

import { useEffect, useState } from "react";
import { VisionneuseImage } from "./VisionneuseImage";
import { signalerImageCassee, useImagesCassees } from "@/lib/imagesCassees";

// Rangée d'images façon Google Images (11/12/2026, demande de Bourama) : les images ont la même
// hauteur et leur largeur naturelle, sur une seule ligne, sans défilement. On en voit 3 ou 4 ; la
// dernière porte un petit "+N" quand il y en a d'autres. Un clic sur n'importe laquelle ouvre
// l'aperçu du centre (plein écran sur téléphone), avec toutes les images, titre et source dessous.
// Une image au lien cassé n'est pas affichée et ne compte pas dans le "+N".

export type ImageRangeeGoogle = {
  /** Adresse de l'image en grand (aperçu). */
  src: string;
  /** Adresse de la petite version pour la rangée, sinon `src`. */
  miniature?: string;
  alt?: string;
  source?: string;
};

const VISIBLES_GRAND_ECRAN = 4;
const VISIBLES_TELEPHONE = 3;
const RATIO_PAR_DEFAUT = 4 / 3;

function useNombreVisibles(): number {
  const [nombre, setNombre] = useState(VISIBLES_GRAND_ECRAN);
  useEffect(() => {
    const media = window.matchMedia("(min-width: 640px)");
    const mesurer = () => setNombre(media.matches ? VISIBLES_GRAND_ECRAN : VISIBLES_TELEPHONE);
    mesurer();
    media.addEventListener("change", mesurer);
    return () => media.removeEventListener("change", mesurer);
  }, []);
  return nombre;
}

export function RangeeImagesGoogle({ images }: { images: ImageRangeeGoogle[] }) {
  const cassees = useImagesCassees();
  const visiblesMax = useNombreVisibles();
  const [ouvert, setOuvert] = useState<number | null>(null);
  // Largeur naturelle de chaque image (largeur / hauteur), connue une fois chargée.
  const [ratios, setRatios] = useState<Record<string, number>>({});

  const valides = images.filter((i) => !cassees.has(i.src));
  if (!valides.length) return null;

  const montrees = valides.slice(0, visiblesMax);
  const reste = valides.length - montrees.length;
  const ouverte = ouvert !== null ? valides[ouvert] : null;

  return (
    <>
      <div className="my-2 flex h-36 w-full gap-1.5 overflow-hidden rounded-xl sm:h-44">
        {montrees.map((image, i) => {
          const derniere = i === montrees.length - 1;
          return (
            <button
              key={image.src + i}
              type="button"
              onClick={() => setOuvert(i)}
              aria-label={image.alt || "Agrandir l'image"}
              title={image.alt || undefined}
              style={{ flexGrow: ratios[image.src] ?? RATIO_PAR_DEFAUT, flexBasis: 0 }}
              className="group relative min-w-0 overflow-hidden"
            >
              {/* eslint-disable-next-line @next/next/no-img-element -- image externe, pas un asset local optimisable */}
              <img
                src={image.miniature || image.src}
                alt={image.alt || ""}
                onLoad={(e) => {
                  const { naturalWidth, naturalHeight } = e.currentTarget;
                  if (naturalWidth && naturalHeight) {
                    setRatios((r) => (r[image.src] ? r : { ...r, [image.src]: naturalWidth / naturalHeight }));
                  }
                }}
                onError={() => signalerImageCassee(image.src)}
                className="h-full w-full object-cover transition-transform duration-200 group-hover:scale-105"
              />
              {derniere && reste > 0 && (
                <span className="absolute inset-0 flex items-center justify-center bg-black/55 text-lg font-medium text-white">
                  +{reste}
                </span>
              )}
            </button>
          );
        })}
      </div>
      {ouverte && (
        <VisionneuseImage
          src={ouverte.src}
          alt={ouverte.alt}
          onFermer={() => setOuvert(null)}
          liste={valides.map((i) => ({ src: i.src, alt: i.alt, source: i.source }))}
          indexInitial={ouvert ?? 0}
        />
      )}
    </>
  );
}
