"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { renvoiSectionMasquee } from "@/lib/sectionsMasquees";

// Une adresse masquée (ancien marque page, lien reçu, notification) ne montre jamais l'écran
// retiré : elle renvoie tout de suite ailleurs. Fait côté navigateur pour valoir aussi dans les
// applis installées (export statique, sans redirections serveur).
export function GardeSectionsMasquees({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const renvoi = renvoiSectionMasquee(pathname);

  useEffect(() => {
    if (renvoi) router.replace(renvoi + window.location.search);
  }, [renvoi, router]);

  return renvoi ? null : <>{children}</>;
}
