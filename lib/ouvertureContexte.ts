import { useSyncExternalStore } from "react";
import type { ElementContexte } from "@/lib/contexteAjoute";

// Élément joint sur lequel on a cliqué dans la barre de saisie. Gardé hors de la barre : elle change de
// forme quand le lecteur s'ouvre, l'élément ouvert ne doit pas se refermer avec elle.
let ouvert: ElementContexte | null = null;
const ecouteurs = new Set<() => void>();

// Un skill n'a rien à ouvrir, un prompt non plus (son texte dépend des valeurs de ses arguments : c'est le
// modèle qui le demande au serveur), et une de nos applications (type connecteur, id « app:... ») n'est pas un
// connecteur personnalisé : leur nom reste affiché, sans clic. Une ressource, même d'une application, s'ouvre
// dans le lecteur. Utilisé par la barre de saisie et par la bulle du message envoyé.
export function elementContexteOuvrable(element: ElementContexte): boolean {
  if (element.type === "skill" || element.type === "prompt") return false;
  return !(element.type === "connecteur" && element.id.startsWith("app:"));
}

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
