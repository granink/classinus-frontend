"use client";

import { Check, Clock } from "lucide-react";
import { Bouton } from "@/components/Bouton";
import { useLocale } from "@/lib/i18n/useLocale";
import { texteParcours, type IdTexteParcours } from "@/lib/i18n/textesParcours";
import { ETAPES_PARCOURS, type EtapeParcours } from "@/lib/parcoursDemarrage";

export function EcranFin({ prenom, passees, onCommencer }: { prenom: string; passees: EtapeParcours[]; onCommencer: () => void }) {
  useLocale();
  const nom = prenom.trim();
  return (
    <div className="space-y-6">
      <div className="space-y-1.5">
        <h2 className="text-xl font-bold text-dj-texte">
          {nom ? texteParcours("fin.titreNom", { nom }) : texteParcours("fin.titre")}
        </h2>
        <p className="text-sm text-dj-texte-muet">{texteParcours("fin.aide")}</p>
      </div>
      <ul className="divide-y divide-dj-bordure overflow-hidden rounded-xl border border-dj-bordure bg-dj-surface">
        {ETAPES_PARCOURS.map((etape) => {
          const passee = passees.includes(etape);
          return (
            <li key={etape} className="flex items-center gap-3 px-4 py-3">
              {passee ? (
                <Clock size={16} aria-hidden className="shrink-0 text-dj-texte-muet" />
              ) : (
                <Check size={16} aria-hidden className="shrink-0 text-dj-texte" />
              )}
              <span className="min-w-0 flex-1 text-sm text-dj-texte">{texteParcours(`fin.etape.${etape}` as IdTexteParcours)}</span>
              <span className="shrink-0 text-xs text-dj-texte-muet">
                {passee ? texteParcours("fin.passe") : texteParcours("fin.fait")}
              </span>
            </li>
          );
        })}
      </ul>
      <Bouton type="button" onClick={onCommencer} className="w-full sm:w-auto sm:min-w-[220px]">
        {texteParcours("bouton.commencer")}
      </Bouton>
    </div>
  );
}
