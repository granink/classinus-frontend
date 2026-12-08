"use client";

import { ListeSources, ouvrirSourceEnApp } from "./PanneauSources";
import type { SourcePanneau } from "./PanneauSources";

// Sources d'une ligne d'outil ou du bouton « Sources » sous la réponse, qui s'ouvrent vers le bas, dans
// le fil du chat, comme le résultat d'un outil (05/12/2026, demande de Bourama : pas de panneau
// par-dessus, un bloc qui déplie le contenu). Même cadre que BlocRequeteResultat.tsx (bordure
// arrondie, fond de surface, hauteur qui suit l'écran) et même dépliage animé que lui. Les
// sources sont celles de PanneauSources.tsx : logo, titre, site, empilés dans une seule liste.
export function BlocSources({ sources, ouvert }: { sources: SourcePanneau[]; ouvert: boolean }) {
  return (
    <div
      aria-hidden={!ouvert}
      className={`grid transition-[grid-template-rows] duration-300 ease-out ${ouvert ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}
    >
      <div className="overflow-hidden">
        <div className="mt-1.5 max-h-[60dvh] overflow-y-auto rounded-xl border border-dj-bordure bg-dj-surface px-1 py-1">
          <ListeSources sources={sources} onChoisir={ouvrirSourceEnApp} tabulable={ouvert} />
        </div>
      </div>
    </div>
  );
}
