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

// Domaine parent d'une adresse (11/12/2026, Bourama : « l'adresse mère, pas toute l'adresse ») :
// sans "www." ni sous-domaine (upload.wikimedia.org devient wikimedia.org), en gardant trois
// morceaux pour les suffixes à deux niveaux courants (bbc.co.uk, site.com.tn).
const SUFFIXES_DEUX_NIVEAUX = new Set(["co", "com", "org", "net", "gov", "edu", "ac"]);

export function domaineParent(adresse: string): string | undefined {
  try {
    const morceaux = new URL(adresse).hostname.replace(/^www\./, "").split(".");
    if (morceaux.length <= 2) return morceaux.join(".") || undefined;
    const garder = morceaux[morceaux.length - 1].length === 2 && SUFFIXES_DEUX_NIVEAUX.has(morceaux[morceaux.length - 2]) ? 3 : 2;
    return morceaux.slice(-garder).join(".");
  } catch {
    return undefined;
  }
}

// Ce que montre la légende de l'aperçu pour la source : le nom du site (texte donné par le modèle
// ou crédit de l'outil) seulement s'il apporte plus que l'adresse, et le domaine parent.
export function detailsSource(src: string, source?: string): { nom?: string; domaine?: string } {
  const domaine = domaineParent(src);
  const nom = source?.trim();
  if (!nom) return { domaine };
  const proche = nom.toLowerCase().replace(/^www\./, "");
  const memeQueLAdresse = !!domaine && (proche === domaine || proche.endsWith("." + domaine));
  return { nom: memeQueLAdresse ? undefined : nom, domaine };
}
