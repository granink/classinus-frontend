"use client";

import { useState } from "react";
import { ChevronDown, ChevronRight } from "lucide-react";
import { BlocSources } from "./BlocSources";
import { CerclesSources } from "./CerclesSources";
import type { SourcePanneau } from "./PanneauSources";

// Bouton « Sources » du tour, sur la rangée des boutons d'action sous la réponse (08/12/2026) :
// trois logos de sites au maximum, le nombre de sources, et un clic déplie dessous la liste de
// toutes les sources du message. Le bloc prend sa propre ligne dans la rangée (qui revient à la
// ligne), d'où le fragment.
const LOGOS_MAX = 3;

export function BoutonSourcesTour({ sources }: { sources: SourcePanneau[] }) {
  const [ouvert, setOuvert] = useState(false);
  const vues = new Set<string>();
  const uniques = sources.filter((source) => {
    const cle = `${source.numero}|${source.url}`;
    if (vues.has(cle)) return false;
    vues.add(cle);
    return true;
  });
  if (!uniques.length) return null;

  return (
    <>
      <button
        type="button"
        onClick={() => setOuvert((precedent) => !precedent)}
        aria-expanded={ouvert}
        className="flex animate-dj-fade-in-rapide items-center gap-1.5 rounded-md p-1.5 text-[13px] leading-none text-dj-texte-muet transition-colors hover:text-dj-texte"
      >
        <CerclesSources sources={uniques} compteur={false} max={LOGOS_MAX} />
        <span>Sources ({uniques.length})</span>
        {ouvert ? <ChevronDown size={13} className="shrink-0" /> : <ChevronRight size={13} className="shrink-0" />}
      </button>
      <div className="min-w-0 max-w-[85%] basis-full">
        <BlocSources sources={uniques} ouvert={ouvert} />
      </div>
    </>
  );
}
