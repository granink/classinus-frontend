import { Download, Library, Newspaper, Package } from "lucide-react";
import { ROUTES_COMMUNAUTE } from "./routesCommunaute";
import { ROUTES_BIBLIOTHEQUE } from "./routesBibliotheque";
import { ROUTES_PERSONNALISER } from "./routesPersonnaliser";
import { construireGroupe, type SectionDeGroupe } from "./groupeSections";

// Sous-sections de la Communauté (28/11/2026, demande de Bourama). Comme les autres sections en
// groupe, cette liste sert au menu, à la page d'accueil et aux pages voisines.
// Articles et Produits n'ont pas encore de page : `bientot` les montre grisés, et leur adresse
// n'est qu'un repère unique qui n'est jamais suivi.
export const SECTIONS_COMMUNAUTE: SectionDeGroupe[] = [
  {
    href: ROUTES_BIBLIOTHEQUE.publique,
    label: "Bibliothèque",
    description: "Le catalogue de documents partagé par tout le monde",
    Icone: Library,
  },
  {
    href: "#articles",
    label: "Articles",
    description: "Les articles de la communauté",
    Icone: Newspaper,
    bientot: true,
  },
  {
    href: "#produits",
    label: "Produits",
    description: "Les produits de la communauté",
    Icone: Package,
    bientot: true,
  },
  {
    href: ROUTES_PERSONNALISER.skillsPublics,
    label: "Skills",
    description: "Le catalogue de skills partagées par la communauté",
    Icone: Download,
  },
];

// Valeur à passer au prop `groupe` de SectionPage sur chaque page fille.
export function groupeCommunaute() {
  return construireGroupe("Communauté", ROUTES_COMMUNAUTE.accueil, SECTIONS_COMMUNAUTE);
}
