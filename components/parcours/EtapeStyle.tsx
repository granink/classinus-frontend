"use client";

import { useLocale } from "@/lib/i18n/useLocale";
import { obtenirLocale } from "@/lib/i18n/locale";
import { texteParcours, type IdTexteParcours } from "@/lib/i18n/textesParcours";
import { ADRESSES, LONGUEURS, TONS, type Adresse, type Ton } from "@/lib/parcoursDemarrage";
import type { LongueurReponse } from "@/components/chat/barre/reglagesReponse";
import { EnteteEtape, GroupeChoix, PastilleChoix } from "./ElementsParcours";

export type ChoixStyle = { adresse: Adresse | null; ton: Ton | null; longueur: LongueurReponse | null };

// Choisir deux fois la même pastille la désélectionne : la personne peut revenir à « rien choisi ».
export function EtapeStyle({ valeurs, onChange }: { valeurs: ChoixStyle; onChange: (v: ChoixStyle) => void }) {
  const locale = useLocale();
  // Tutoiement et vouvoiement n'existent qu'en français : en anglais le groupe n'est pas proposé.
  const avecAdresse = (locale ?? obtenirLocale()) === "fr";
  return (
    <div className="space-y-5">
      <EnteteEtape titre={texteParcours("style.titre")} aide={texteParcours("style.aide")} />
      {avecAdresse && (
        <GroupeChoix titre={texteParcours("style.adresse")}>
          {ADRESSES.map((a) => (
            <PastilleChoix
              key={a}
              libelle={texteParcours(`style.adresse.${a}` as IdTexteParcours)}
              choisi={valeurs.adresse === a}
              onClick={() => onChange({ ...valeurs, adresse: valeurs.adresse === a ? null : a })}
            />
          ))}
        </GroupeChoix>
      )}
      <GroupeChoix titre={texteParcours("style.ton")}>
        {TONS.map((t) => (
          <PastilleChoix
            key={t}
            libelle={texteParcours(`style.ton.${t}` as IdTexteParcours)}
            choisi={valeurs.ton === t}
            onClick={() => onChange({ ...valeurs, ton: valeurs.ton === t ? null : t })}
          />
        ))}
      </GroupeChoix>
      <GroupeChoix titre={texteParcours("style.longueur")}>
        {LONGUEURS.map((l) => (
          <PastilleChoix
            key={l}
            libelle={texteParcours(`style.longueur.${l}` as IdTexteParcours)}
            choisi={valeurs.longueur === l}
            onClick={() => onChange({ ...valeurs, longueur: valeurs.longueur === l ? null : l })}
          />
        ))}
      </GroupeChoix>
    </div>
  );
}
