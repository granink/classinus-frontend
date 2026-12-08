"use client";

import type { ReactNode } from "react";
import { libelleParLangue } from "@/lib/effortModele";
import { texteFiltre, type FiltreActif, type FiltresModeles } from "@/lib/filtresModeles";

// Deux lignes d'onglets en haut du panneau des modèles (07/12/2026, demande de Bourama), dans le même style
// que les onglets de tri de la page des produits (components/produits/OngletsTriProduits.tsx) : texte
// avec un trait dessous, qui défile sur le côté sans barre visible quand la place manque.
// Ligne 1 : la spécialité. Ligne 2 : la puissance, puis Disponible, qui reste toujours visible à droite.
// Tous les mots viennent de Supabase (lib/filtresModeles.ts), jamais d'ici.
const RANGEE = "flex items-center gap-4 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden";

function classeOnglet(actif: boolean): string {
  return `-mb-px flex-shrink-0 border-b-2 px-0.5 pb-1.5 pt-1 text-xs font-bold transition-colors duration-200 ${
    actif ? "border-dj-accent-1 text-dj-texte" : "border-transparent text-dj-texte-muet hover:text-dj-texte"
  }`;
}

function Onglet({ actif, onClick, children }: { actif: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button type="button" role="tab" aria-selected={actif} onClick={onClick} className={classeOnglet(actif)}>
      {children}
    </button>
  );
}

export function OngletsFiltresModeles({
  filtres,
  filtre,
  onChange,
  avecDisponible,
}: {
  filtres: FiltresModeles;
  filtre: FiltreActif;
  onChange: (filtre: FiltreActif) => void;
  // Disponible n'a de sens que s'il existe des modèles verrouillés à laisser en bas.
  avecDisponible: boolean;
}) {
  const tous = texteFiltre(filtres, "tous");
  const disponible = texteFiltre(filtres, "disponible");
  const afficherDisponible = avecDisponible && Boolean(disponible);
  return (
    <div className="border-b border-dj-bordure px-3 pt-1.5">
      {filtres.specialites.length > 0 && (
        <div role="tablist" aria-label={texteFiltre(filtres, "aria_specialites")} className={`${RANGEE} border-b border-dj-bordure`}>
          <Onglet actif={filtre.specialite === null} onClick={() => onChange({ ...filtre, specialite: null })}>
            {tous}
          </Onglet>
          {filtres.specialites.map((s) => (
            <Onglet key={s.id} actif={filtre.specialite === s.id} onClick={() => onChange({ ...filtre, specialite: s.id })}>
              {libelleParLangue(s.libelles)}
            </Onglet>
          ))}
        </div>
      )}
      {(filtres.puissances.length > 0 || afficherDisponible) && (
        <div className="flex items-center gap-4 border-b border-dj-bordure">
          {filtres.puissances.length > 0 && (
            <div role="tablist" aria-label={texteFiltre(filtres, "aria_puissances")} className={`${RANGEE} min-w-0 flex-1`}>
              <Onglet actif={filtre.puissance === null} onClick={() => onChange({ ...filtre, puissance: null })}>
                {tous}
              </Onglet>
              {filtres.puissances.map((p) => (
                <Onglet key={p.groupe} actif={filtre.puissance === p.groupe} onClick={() => onChange({ ...filtre, puissance: p.groupe })}>
                  {libelleParLangue(p.libelles)}
                </Onglet>
              ))}
            </div>
          )}
          {afficherDisponible && (
            <button
              type="button"
              aria-pressed={filtre.disponibleSeulement}
              onClick={() => onChange({ ...filtre, disponibleSeulement: !filtre.disponibleSeulement })}
              className={classeOnglet(filtre.disponibleSeulement)}>
              {disponible}
            </button>
          )}
        </div>
      )}
    </div>
  );
}
