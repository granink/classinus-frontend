import { Globe, LayoutGrid, Smartphone, type LucideIcon } from "lucide-react";
import type { TypeProduit } from "./apiProduits";

// Libellés des trois types de produit, dans les deux langues. Les composants d'écran choisissent la langue
// avec useLocale ; les pages rendues côté serveur (qui ne connaissent pas la langue du visiteur) écrivent les
// deux, comme components/PagePubliqueBibliotheque.tsx.
export const INFOS_TYPE_PRODUIT: Record<TypeProduit, { fr: string; en: string; Icone: LucideIcon }> = {
  site: { fr: "Site web", en: "Website", Icone: Globe },
  appli: { fr: "Application", en: "App", Icone: Smartphone },
  plateforme: { fr: "Plateforme", en: "Platform", Icone: LayoutGrid },
};

export function libelleTypeBilingue(type: TypeProduit): string {
  const info = INFOS_TYPE_PRODUIT[type];
  return `${info.fr} / ${info.en}`;
}
