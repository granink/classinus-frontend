"use client";

import { useLocale } from "@/lib/i18n/useLocale";

// Image de couverture d'un article. Le texte alternatif (lu par les lecteurs d'écran et par Google) suit la langue
// choisie. Le conteneur fixe le format 16/9 : rien ne saute quand l'image arrive. Les images sous la ligne de
// flottaison se chargent seulement quand on s'en approche (loading="lazy"), la première est chargée tout de suite.
export function ImageCouvertureArticle({
  url,
  altFr,
  altEn,
  prioritaire = false,
}: {
  url: string;
  altFr: string;
  altEn: string;
  prioritaire?: boolean;
}) {
  const locale = useLocale();
  const alt = locale === "en" && altEn.trim() ? altEn : altFr;
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={url}
      alt={alt}
      loading={prioritaire ? "eager" : "lazy"}
      decoding="async"
      className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
    />
  );
}
