"use client";

import { useEffect } from "react";

// Mesure la largeur de la barre de défilement d'une zone et la publie dans la variable CSS
// --dj-barre-reelle de cette zone (0 quand il n'y a pas de barre). Le contenu de la zone
// utilise la classe dj-sous-la-barre pour se glisser sous la barre au lieu de lui laisser
// une colonne vide (18/12/2026, demande de Bourama).
export function useBarreSuperposee(zone: HTMLElement | null | undefined) {
  useEffect(() => {
    if (!zone) return;
    const mesurer = () => {
      const largeur = Math.max(0, zone.offsetWidth - zone.clientWidth);
      zone.style.setProperty("--dj-barre-reelle", `${largeur}px`);
    };
    mesurer();
    const observateur = new ResizeObserver(mesurer);
    observateur.observe(zone);
    for (const enfant of Array.from(zone.children)) observateur.observe(enfant);
    return () => {
      observateur.disconnect();
      zone.style.removeProperty("--dj-barre-reelle");
    };
  }, [zone]);
}
