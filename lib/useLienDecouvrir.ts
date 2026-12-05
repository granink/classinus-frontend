"use client";

import { usePathname } from "next/navigation";
import { ROUTES_DECOUVRIR } from "@/lib/routesDecouvrir";

/** Adresse de la page Découvrir, avec ?depuis= pour que son bouton retour ramène à l'écran actuel
 * (voir lib/depuisDecouvrir.ts). */
export function useLienDecouvrir() {
  const pathname = usePathname();
  return pathname ? `${ROUTES_DECOUVRIR.accueil}?depuis=${encodeURIComponent(pathname)}` : ROUTES_DECOUVRIR.accueil;
}
