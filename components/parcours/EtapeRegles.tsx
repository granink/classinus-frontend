"use client";

import { useLocale } from "@/lib/i18n/useLocale";
import { texteParcours, type IdTexteParcours } from "@/lib/i18n/textesParcours";
import { REGLES_SUGGEREES, type RegleSuggeree } from "@/lib/parcoursDemarrage";
import { CLASSE_CHAMP_PARCOURS, EnteteEtape, PastilleChoix } from "./ElementsParcours";

export function EtapeRegles({
  choisies,
  libre,
  onBasculer,
  onLibre,
}: {
  choisies: RegleSuggeree[];
  libre: string;
  onBasculer: (r: RegleSuggeree) => void;
  onLibre: (v: string) => void;
}) {
  useLocale();
  return (
    <div className="space-y-5">
      <EnteteEtape titre={texteParcours("regles.titre")} aide={texteParcours("regles.aide")} />
      <div role="group" className="flex flex-col gap-2">
        {REGLES_SUGGEREES.map((r) => (
          <PastilleChoix
            key={r}
            multiple
            libelle={texteParcours(`regles.${r}` as IdTexteParcours)}
            choisi={choisies.includes(r)}
            onClick={() => onBasculer(r)}
          />
        ))}
      </div>
      <label className="block space-y-2">
        <span className="text-sm font-semibold text-dj-texte">{texteParcours("regles.libre.libelle")}</span>
        <input
          type="text"
          value={libre}
          maxLength={500}
          placeholder={texteParcours("regles.libre.placeholder")}
          onChange={(e) => onLibre(e.target.value)}
          className={CLASSE_CHAMP_PARCOURS}
        />
      </label>
    </div>
  );
}
