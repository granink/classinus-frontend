"use client";

import { useEffect, useRef, useState } from "react";
import { Check, ChevronDown, Gauge } from "lucide-react";
import {
  LABELS_EFFORT,
  type EffortReflexion,
  type ModeleDisponible,
} from "./reglagesReponse";
import { effortApplique, effortsDuModele } from "@/lib/effortModele";

export function BoutonEffort({
  variante,
  effort,
  onEffortChange,
  modelesDisponibles,
  modeleSelectionne,
}: {
  variante: "bureau" | "mobile";
  effort: EffortReflexion;
  onEffortChange: (effort: EffortReflexion) => void;
  modelesDisponibles?: ModeleDisponible[];
  modeleSelectionne?: string | null;
}) {
  const [ouvert, setOuvert] = useState(false);
  const racineRef = useRef<HTMLDivElement>(null);
  const modele = modelesDisponibles?.find((m) => m.modele_id === modeleSelectionne);
  const niveaux = effortsDuModele(modele);
  const actif = effortApplique(modele, effort);

  useEffect(() => {
    if (!ouvert) return;
    function fermerSiExterieur(e: MouseEvent) {
      if (!racineRef.current?.contains(e.target as Node)) setOuvert(false);
    }
    function fermerAvecEchap(e: KeyboardEvent) {
      if (e.key === "Escape") setOuvert(false);
    }
    document.addEventListener("mousedown", fermerSiExterieur);
    document.addEventListener("keydown", fermerAvecEchap);
    return () => {
      document.removeEventListener("mousedown", fermerSiExterieur);
      document.removeEventListener("keydown", fermerAvecEchap);
    };
  }, [ouvert]);

  if (!actif || niveaux.length === 0) return null;

  return (
    <div ref={racineRef} className="relative flex-shrink-0">
      <button
        type="button"
        onClick={() => setOuvert((v) => !v)}
        aria-label={`Effort de réflexion : ${LABELS_EFFORT[actif]}`}
        aria-haspopup="menu"
        aria-expanded={ouvert}
        title={`Effort : ${LABELS_EFFORT[actif]}`}
        className={
          "flex items-center justify-center gap-1.5 rounded-cgpt-bouton text-dj-texte-muet transition-colors hover:bg-dj-surface hover:text-dj-texte " +
          (variante === "mobile" ? "h-11 px-3 text-sm " : "px-2 py-1.5 text-xs ") +
          (ouvert ? "bg-dj-surface-haute text-dj-texte" : "")
        }
      >
        <Gauge size={variante === "mobile" ? 17 : 16} />
        <span>Effort</span>
        <ChevronDown size={13} className={`transition-transform ${ouvert ? "rotate-180" : ""}`} />
      </button>

      <div
        role="menu"
        aria-hidden={!ouvert}
        className={
          "absolute bottom-full right-0 z-30 mb-2 w-44 origin-bottom-right rounded-xl border border-dj-bordure bg-dj-surface p-1 shadow-xl transition-all duration-150 " +
          (ouvert ? "visible translate-y-0 scale-100 opacity-100" : "invisible translate-y-1 scale-95 opacity-0")
        }
      >
        {niveaux.map((niveau) => (
          <button
            key={niveau}
            type="button"
            role="menuitemradio"
            aria-checked={actif === niveau}
            onClick={() => {
              onEffortChange(niveau);
              setOuvert(false);
            }}
            className={
              "flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left text-xs transition-colors hover:bg-dj-surface-haute " +
              (actif === niveau ? "text-dj-accent-1-texte" : "text-dj-texte")
            }
          >
            <span>{LABELS_EFFORT[niveau]}</span>
            {actif === niveau && <Check size={14} />}
          </button>
        ))}
      </div>
    </div>
  );
}
