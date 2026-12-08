import { useSyncExternalStore } from "react";
import type { ElementContexte } from "@/lib/contexteAjoute";

// Élément joint sur lequel on a cliqué dans la barre de saisie. Gardé hors de la barre : elle change de
// forme quand le lecteur s'ouvre, l'élément ouvert ne doit pas se refermer avec elle.
let ouvert: ElementContexte | null = null;
const ecouteurs = new Set<() => void>();

export function ouvrirElementContexte(element: ElementContexte | null) {
  ouvert = element;
  ecouteurs.forEach((e) => e());
}

export function useElementContexteOuvert(): ElementContexte | null {
  return useSyncExternalStore(
    (rappel) => {
      ecouteurs.add(rappel);
      return () => ecouteurs.delete(rappel);
    },
    () => ouvert,
    () => null
  );
}
