"use client";

import { useRef } from "react";
import type { ComponentProps } from "react";
import { ChevronDown, ChevronRight, Link2 } from "lucide-react";
import type { SourcesBulle } from "./SourcesBulle";
import { PanneauSources, usePanneauSources } from "./PanneauSources";

// Ligne « Sources » tout en bas des outils d'un tour (28/11/2026, demande Bourama) : une seule
// ligne, dans la même colonne icône/ligne connectrice que les lignes d'outils. Depuis le
// 05/12/2026 (demande Bourama), un clic ouvre le panneau commun de sources (PanneauSources.tsx),
// les sources de TOUS les outils du tour empilées dans une seule liste. Chaque outil garde en
// plus son propre panneau, ouvert par ses petits cercles (voir LigneOutil.tsx).
export function LigneSourcesTour({ sources }: { sources: NonNullable<ComponentProps<typeof SourcesBulle>["sources"]> }) {
  const refBouton = useRef<HTMLButtonElement>(null);
  const panneau = usePanneauSources();
  return (
    <div className="flex animate-dj-fade-in-rapide gap-2.5">
      <div className="flex w-4 flex-col items-center">
        <div className="relative mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center">
          <Link2 size={13} className="text-dj-texte" />
        </div>
      </div>
      <div className="min-w-0 flex-1">
        <button
          ref={refBouton}
          type="button"
          onClick={panneau.basculer}
          aria-expanded={panneau.ouvert}
          aria-haspopup="dialog"
          className="flex min-w-0 items-center gap-1.5 text-left text-[13px] leading-snug text-dj-texte-muet transition-colors hover:text-dj-texte"
        >
          <span>Sources ({sources.length})</span>
          {panneau.ouvert ? <ChevronDown size={13} className="shrink-0" /> : <ChevronRight size={13} className="shrink-0" />}
        </button>
        {panneau.ouvert && (
          <PanneauSources
            sources={sources}
            ancreRef={refBouton}
            enSortie={panneau.enSortie}
            onFermer={panneau.fermer}
            libelle="Sources"
          />
        )}
      </div>
    </div>
  );
}
