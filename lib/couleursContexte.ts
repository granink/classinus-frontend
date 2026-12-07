// Une couleur par type d'élément ajouté avec le panneau "/" (07/12/2026, demande de Bourama : le nom de
// l'élément s'affiche en couleur dans la barre de saisie). Mêmes teintes que les raccourcis de l'écran vide
// (lib/raccourcisChat.ts) : violet pour les skills, rose pour les connecteurs, bleu pour les ressources,
// vert pour la bibliothèque. Teintes moyennes, lisibles sur fond clair comme sur fond sombre.
import type { TypeElementContexte } from "@/lib/contexteAjoute";

export const COULEUR_TYPE_CONTEXTE: Record<TypeElementContexte, string> = {
  skill: "#A855F7",
  connecteur: "#EC4899",
  ressource: "#3B82F6",
  fichier: "#10B981",
};

// Fond très léger de la même teinte, sans définir une couleur de plus pour chaque thème.
export function fondTeinte(couleur: string): string {
  return `color-mix(in srgb, ${couleur} 14%, transparent)`;
}
