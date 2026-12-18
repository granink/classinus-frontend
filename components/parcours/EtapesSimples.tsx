"use client";

import { useLocale } from "@/lib/i18n/useLocale";
import { texteParcours, type IdTexteParcours } from "@/lib/i18n/textesParcours";
import { USAGES, type Usage } from "@/lib/parcoursDemarrage";
import { CLASSE_CHAMP_PARCOURS, EnteteEtape, PastilleChoix } from "./ElementsParcours";
import { ImportDepuisAutreIA } from "@/components/ImportDepuisAutreIA";

export function EtapePrenom({ valeur, onChange, onValider }: { valeur: string; onChange: (v: string) => void; onValider: () => void }) {
  useLocale();
  return (
    <div className="space-y-5">
      <EnteteEtape titre={texteParcours("prenom.titre")} aide={texteParcours("prenom.aide")} />
      <label className="block space-y-2">
        <span className="text-sm font-semibold text-dj-texte">{texteParcours("prenom.libelle")}</span>
        <input
          type="text"
          value={valeur}
          maxLength={60}
          autoFocus
          autoComplete="given-name"
          placeholder={texteParcours("prenom.placeholder")}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") onValider();
          }}
          className={CLASSE_CHAMP_PARCOURS}
        />
      </label>
    </div>
  );
}

export function EtapeUsages({
  usages,
  precision,
  onBasculer,
  onPrecision,
}: {
  usages: Usage[];
  precision: string;
  onBasculer: (u: Usage) => void;
  onPrecision: (v: string) => void;
}) {
  useLocale();
  return (
    <div className="space-y-5">
      <EnteteEtape titre={texteParcours("usages.titre")} aide={texteParcours("usages.aide")} />
      <div role="group" className="flex flex-wrap gap-2">
        {USAGES.map((u) => (
          <PastilleChoix
            key={u}
            multiple
            libelle={texteParcours(`usages.${u}` as IdTexteParcours)}
            choisi={usages.includes(u)}
            onClick={() => onBasculer(u)}
          />
        ))}
      </div>
      <label className="block space-y-2">
        <span className="text-sm font-semibold text-dj-texte">{texteParcours("usages.precision.libelle")}</span>
        <input
          type="text"
          value={precision}
          maxLength={300}
          placeholder={texteParcours("usages.precision.placeholder")}
          onChange={(e) => onPrecision(e.target.value)}
          className={CLASSE_CHAMP_PARCOURS}
        />
      </label>
    </div>
  );
}

export function EtapeImport() {
  useLocale();
  return (
    <div className="space-y-5">
      <EnteteEtape titre={texteParcours("import.titre")} aide={texteParcours("import.aide")} />
      <ImportDepuisAutreIA origine="configuration" />
    </div>
  );
}
