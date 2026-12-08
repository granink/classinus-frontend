"use client";

import { FileText, ScrollText } from "lucide-react";
import { LogoMcp } from "@/components/connexions/LogoMcp";
import type { ElementContexte } from "@/lib/contexteAjoute";
import { iconeBibliotheque } from "@/lib/iconeBibliotheque";

// Icône d'un élément du panneau "/", la même que dans le reste de l'appli : logo du connecteur, icône des
// Skills, icône du type pour un fichier de la bibliothèque. Toujours sans couleur ajoutée.
export function IconeElement({ element, taille }: { element: ElementContexte; taille: number }) {
  if (element.type === "connecteur") {
    return (
      <span className="flex flex-shrink-0 items-center justify-center" aria-hidden>
        <LogoMcp nom={element.nom} url={element.serveurUrl} taille={taille} />
      </span>
    );
  }
  const Icone = element.type === "skill" ? ScrollText : element.type === "ressource" ? FileText : iconeBibliotheque(element.typeMime);
  return <Icone size={taille} className="flex-shrink-0" aria-hidden />;
}
