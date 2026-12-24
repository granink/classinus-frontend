import { useCallback, useRef } from "react";

// Renvoie une fonction qui garde toujours la même identité mais appelle la dernière version de fn.
// Sert à passer un gestionnaire à un composant mémorisé sans le recalculer à chaque rendu du parent.
export function useFonctionStable<A extends unknown[], R>(fn: (...args: A) => R): (...args: A) => R {
  const ref = useRef(fn);
  ref.current = fn;
  return useCallback((...args: A) => ref.current(...args), []);
}
