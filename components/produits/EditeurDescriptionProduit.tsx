"use client";

import { useState, type ReactNode } from "react";
import dynamic from "next/dynamic";
import { Skeleton } from "@/components/Skeleton";
import { ChampMarkdownDescription } from "@/components/produits/ChampMarkdownDescription";

// Éditeur de la description longue d'un produit (30/11/2026, demande de Bourama). Deux onglets sur le même texte :
// Visuel (boutons, pour ceux qui ne codent pas, s'ouvre en premier) et Markdown (texte brut à coller et à modifier).
// Le texte reste du markdown dans les deux : passer d'un onglet à l'autre ne perd rien, et la base ne change pas.
// L'éditeur visuel est chargé à la demande, avec un squelette à la même hauteur que la zone.
const ChampVisuelDescription = dynamic(() => import("@/components/produits/ChampVisuelDescription").then((m) => m.ChampVisuelDescription), {
  ssr: false,
  loading: () => (
    <div aria-hidden>
      <Skeleton className="m-1.5 h-8 w-64 max-w-full rounded-md" />
      <div className="space-y-2 border-t border-dj-bordure px-3 py-3" style={{ minHeight: "11rem" }}>
        <Skeleton className="h-3.5 w-full rounded" />
        <Skeleton className="h-3.5 w-11/12 rounded" />
        <Skeleton className="h-3.5 w-2/3 rounded" />
      </div>
    </div>
  ),
});

type Mode = "visuel" | "markdown";

// 30/11/2026 : le même éditeur sert aux articles. `boutonImage` ajoute le bouton Image aux deux onglets.
export function EditeurDescriptionProduit({ valeur, onChange, maxLength, boutonImage }: { valeur: string; onChange: (markdown: string) => void; maxLength: number; boutonImage?: (inserer: (url: string, alt: string) => void) => ReactNode }) {
  const [mode, setMode] = useState<Mode>("visuel");
  const trop = valeur.length > maxLength;

  const onglet = (actif: boolean) =>
    `rounded-md px-2.5 py-1 text-xs transition-colors duration-200 ${actif ? "bg-dj-surface-haute text-dj-texte" : "text-dj-texte-muet hover:text-dj-texte"}`;

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between gap-3">
        <div className="flex gap-1" role="tablist" aria-label="Mode d'écriture">
          <button type="button" role="tab" aria-selected={mode === "visuel"} onClick={() => setMode("visuel")} className={onglet(mode === "visuel")}>
            Visuel
          </button>
          <button type="button" role="tab" aria-selected={mode === "markdown"} onClick={() => setMode("markdown")} className={onglet(mode === "markdown")}>
            Markdown
          </button>
        </div>
        <span className={`text-xs ${trop ? "text-[var(--dj-erreur)]" : ""}`}>
          {valeur.length}/{maxLength}
        </span>
      </div>
      <div className="overflow-hidden rounded-cgpt-bouton border border-dj-bordure bg-dj-surface transition-colors focus-within:border-dj-bordure-forte">
        <div key={mode} className="animate-dj-fade-in-rapide">
          {mode === "visuel" ? (
            <ChampVisuelDescription valeur={valeur} onChange={onChange} boutonImage={boutonImage} />
          ) : (
            <ChampMarkdownDescription valeur={valeur} onChange={onChange} maxLength={maxLength} boutonImage={boutonImage} />
          )}
        </div>
      </div>
      <p className="text-xs font-normal">Tu peux coller du texte en markdown : il est mis en forme tout seul.</p>
    </div>
  );
}
