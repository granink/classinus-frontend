"use client";

import { FileSearch, ScrollText } from "lucide-react";
import { LogoMcp } from "@/components/connexions/LogoMcp";
import type { ElementContexte } from "@/lib/contexteAjoute";
import { iconePilule } from "../LigneApercuPieces";

// Icône d'un élément du panneau "/", la même que dans le reste de l'appli : logo du connecteur (aussi
// pour ses ressources), icône des Skills, icône du format pour un fichier. Toujours sans couleur ajoutée.
export function IconeElement({ element, taille }: { element: ElementContexte; taille: number }) {
  if (element.type === "connecteur" || element.type === "ressource") {
    if (!element.serveurUrl && element.type === "ressource") return <FileSearch size={taille} className="flex-shrink-0" aria-hidden />;
    return (
      <span className="flex flex-shrink-0 items-center justify-center" aria-hidden>
        <LogoMcp nom={element.serveurNom ?? element.nom} url={element.serveurUrl} taille={taille} />
      </span>
    );
  }
  const Icone = element.type === "skill" ? ScrollText : iconePilule({ id: element.id, nom: element.nom, genre: "document" }).Icone;
  return <Icone size={taille} className="flex-shrink-0" aria-hidden />;
}
