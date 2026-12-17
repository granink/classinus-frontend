"use client";

import type { ReactNode } from "react";
import { Check } from "lucide-react";
import { Bouton } from "@/components/Bouton";
import { useLocale } from "@/lib/i18n/useLocale";
import { texteParcours } from "@/lib/i18n/textesParcours";
import { ETAPES_PARCOURS } from "@/lib/parcoursDemarrage";

// Briques communes des écrans du parcours de démarrage. Un choix sélectionné prend le fond neutre
// (règle du 15/12/2026), jamais l'or, qui reste pour les boutons principaux.

export function PastilleChoix({
  libelle,
  choisi,
  onClick,
  multiple = false,
}: {
  libelle: string;
  choisi: boolean;
  onClick: () => void;
  multiple?: boolean;
}) {
  return (
    <button
      type="button"
      role={multiple ? "checkbox" : "radio"}
      aria-checked={choisi}
      onClick={onClick}
      className={`flex min-h-[44px] items-center gap-2 rounded-cgpt-bouton border px-4 py-2.5 text-left text-sm transition-colors duration-200 ease-cgpt-doux ${
        choisi
          ? "border-dj-choisi-bordure bg-dj-choisi text-dj-texte"
          : "border-dj-bordure bg-dj-surface-haute text-dj-texte hover:border-dj-bordure-forte hover:bg-dj-surface"
      }`}
    >
      <span
        aria-hidden
        className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full border transition-opacity duration-200 ${
          choisi ? "border-dj-choisi-bordure opacity-100" : "border-dj-bordure opacity-60"
        }`}
      >
        {choisi && <Check size={11} strokeWidth={3} />}
      </span>
      <span className="min-w-0 break-words">{libelle}</span>
    </button>
  );
}

export function GroupeChoix({ titre, children }: { titre: string; children: ReactNode }) {
  return (
    <fieldset className="min-w-0 space-y-2 border-0 p-0">
      <legend className="mb-2 text-sm font-semibold text-dj-texte">{titre}</legend>
      <div className="flex flex-wrap gap-2">{children}</div>
    </fieldset>
  );
}

export function EnteteEtape({ titre, aide }: { titre: string; aide?: string }) {
  return (
    <div className="space-y-1.5">
      <h2 className="text-xl font-bold text-dj-texte">{titre}</h2>
      {aide && <p className="text-sm text-dj-texte-muet">{aide}</p>}
    </div>
  );
}

export const CLASSE_CHAMP_PARCOURS =
  "w-full rounded-cgpt-bouton border border-dj-bordure bg-dj-surface-haute px-4 py-3 text-base text-dj-texte placeholder:text-dj-texte-muet outline-none transition-colors duration-200 focus:border-dj-bordure-forte focus-visible:outline focus-visible:outline-2 focus-visible:outline-dj-accent-1";

/** Une barre découpée en autant de segments que d'étapes, le segment courant et les précédents sont remplis. */
export function BarreProgression({ etape }: { etape: number }) {
  useLocale();
  const total = ETAPES_PARCOURS.length;
  const numero = Math.min(etape + 1, total);
  return (
    <div className="space-y-2">
      <div
        role="progressbar"
        aria-label={texteParcours("ariaProgression")}
        aria-valuemin={1}
        aria-valuemax={total}
        aria-valuenow={numero}
        className="flex gap-1.5"
      >
        {ETAPES_PARCOURS.map((id, i) => (
          <span key={id} className="h-1.5 flex-1 overflow-hidden rounded-full bg-dj-bordure">
            <span
              className={`block h-full rounded-full bg-dj-texte-muet transition-transform duration-300 ease-cgpt-doux ${
                i <= etape ? "origin-left scale-x-100" : "origin-left scale-x-0"
              }`}
            />
          </span>
        ))}
      </div>
      <p className="text-xs text-dj-texte-muet">{texteParcours("progression", { n: numero, total })}</p>
    </div>
  );
}

/** Pied d'un écran : Continuer en principal, Passer toujours visible, Retour et Plus tard à côté. */
export function PiedEtape({
  onContinuer,
  onPasser,
  onRetour,
  onPlusTard,
  peutContinuer,
  enCours,
  libelleContinuer,
}: {
  onContinuer: () => void;
  onPasser?: () => void;
  onRetour?: () => void;
  onPlusTard: () => void;
  peutContinuer: boolean;
  enCours: boolean;
  libelleContinuer?: string;
}) {
  useLocale();
  return (
    <div className="space-y-3 pt-2">
      <div className="flex flex-col-reverse gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex gap-2">
          {onRetour && (
            <Bouton variante="fantome" type="button" onClick={onRetour} disabled={enCours} className="px-4">
              {texteParcours("bouton.retour")}
            </Bouton>
          )}
          {onPasser && (
            <Bouton variante="secondaire" type="button" onClick={onPasser} disabled={enCours} className="px-4">
              {texteParcours("bouton.passer")}
            </Bouton>
          )}
        </div>
        <Bouton type="button" onClick={onContinuer} disabled={!peutContinuer || enCours} className="sm:min-w-[160px]">
          {enCours ? texteParcours("bouton.enregistrement") : libelleContinuer ?? texteParcours("bouton.continuer")}
        </Bouton>
      </div>
      <button
        type="button"
        onClick={onPlusTard}
        disabled={enCours}
        className="block w-full text-center text-xs text-dj-texte-muet underline-offset-2 transition-colors hover:text-dj-texte hover:underline disabled:opacity-50"
      >
        {texteParcours("bouton.plusTard")}
      </button>
    </div>
  );
}
