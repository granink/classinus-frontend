"use client";

import dynamic from "next/dynamic";

// Chargé côté navigateur seulement, comme VisionneurGlobalRacine.tsx (les lecteurs ne se rendent pas côté serveur).
const OuvertureElementContexte = dynamic(() => import("./OuvertureElementContexte").then((m) => m.OuvertureElementContexte), { ssr: false });

export function OuvertureElementContexteRacine() {
  return <OuvertureElementContexte />;
}
