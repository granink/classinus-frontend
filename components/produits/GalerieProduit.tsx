"use client";

import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { ImageProduit } from "@/lib/apiProduits";
import { useLocale } from "@/lib/i18n/useLocale";

// Galerie d'un produit : l'image choisie dans un cadre de navigateur qui affiche l'adresse réelle du produit,
// puis la rangée de vignettes. Les captures de téléphone (hautes) restent entières dans le cadre.
// Les images sont dans la page dès le rendu serveur (seule la sélection change côté navigateur), pour que
// Google les voie toutes.
export function GalerieProduit({ images, nomProduit, domaine }: { images: ImageProduit[]; nomProduit: string; domaine: string }) {
  const locale = useLocale();
  const [index, setIndex] = useState(0);
  const visibles = images.filter((i) => i.url);
  if (visibles.length === 0) return null;
  const courante = Math.min(index, visibles.length - 1);
  const aller = (pas: number) => setIndex((courante + pas + visibles.length) % visibles.length);
  const libelleImage = (i: number) => `${nomProduit}, ${locale === "en" ? "image" : "image"} ${i + 1}/${visibles.length}`;

  return (
    <section aria-label={locale === "en" ? "Product images" : "Images du produit"} className="space-y-3">
      <div className="overflow-hidden rounded-cgpt-carte border border-dj-bordure bg-dj-surface">
        <div className="flex items-center gap-2 border-b border-dj-bordure bg-dj-surface-haute px-3 py-2">
          <span aria-hidden className="flex gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-dj-inactif" />
            <span className="h-2.5 w-2.5 rounded-full bg-dj-inactif" />
            <span className="h-2.5 w-2.5 rounded-full bg-dj-inactif" />
          </span>
          <span className="min-w-0 flex-1 truncate rounded-full bg-dj-surface px-3 py-1 text-center text-xs text-dj-texte-muet">{domaine}</span>
        </div>
        <div className="relative aspect-[16/10] w-full bg-dj-surface-haute">
          {visibles.map((image, i) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              key={image.chemin}
              src={image.url ?? undefined}
              alt={image.alt || libelleImage(i)}
              width={1440}
              height={900}
              loading={i === 0 ? "eager" : "lazy"}
              decoding="async"
              className={`absolute inset-0 h-full w-full object-contain transition-opacity duration-300 ${i === courante ? "opacity-100" : "pointer-events-none opacity-0"}`}
              aria-hidden={i !== courante}
            />
          ))}
          {visibles.length > 1 ? (
            <>
              <button
                type="button"
                onClick={() => aller(-1)}
                aria-label={locale === "en" ? "Previous image" : "Image précédente"}
                className="absolute left-2 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-dj-bordure bg-dj-surface/90 text-dj-texte transition-colors hover:bg-dj-surface"
              >
                <ChevronLeft size={18} aria-hidden />
              </button>
              <button
                type="button"
                onClick={() => aller(1)}
                aria-label={locale === "en" ? "Next image" : "Image suivante"}
                className="absolute right-2 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-dj-bordure bg-dj-surface/90 text-dj-texte transition-colors hover:bg-dj-surface"
              >
                <ChevronRight size={18} aria-hidden />
              </button>
            </>
          ) : null}
        </div>
      </div>
      {visibles.length > 1 ? (
        <div className="flex gap-2 overflow-x-auto pb-1">
          {visibles.map((image, i) => (
            <button
              key={image.chemin}
              type="button"
              onClick={() => setIndex(i)}
              aria-label={libelleImage(i)}
              aria-current={i === courante}
              className={`h-16 w-24 flex-shrink-0 overflow-hidden rounded-xl border bg-dj-surface-haute transition-colors ${i === courante ? "border-dj-accent-1" : "border-dj-bordure hover:border-dj-bordure-forte"}`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={image.url ?? undefined} alt="" width={96} height={64} loading="lazy" decoding="async" className="h-full w-full object-cover object-top" />
            </button>
          ))}
        </div>
      ) : null}
    </section>
  );
}
