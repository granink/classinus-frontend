import { createContext } from "react";

// Images affichées dans une même rangée défilable du message : chacune sait
// ainsi quelles sont ses voisines, pour que l'aperçu plein écran permette de
// passer de l'une à l'autre.
export type ImageDeRangee = { src: string; alt?: string; source?: string };

export const ContexteRangeeImages = createContext<ImageDeRangee[] | null>(null);

// Source montrée sous le titre dans l'aperçu (10/12/2026, comme Google Images) : le texte
// entre guillemets du markdown s'il existe (![titre](adresse "source")), sinon le nom du site
// de l'image, sans "www.".
export function sourceDeImage(src: string, titreMarkdown?: string): string | undefined {
  const propre = titreMarkdown?.trim();
  if (propre) return propre;
  try {
    return new URL(src).hostname.replace(/^www\./, "") || undefined;
  } catch {
    return undefined;
  }
}
