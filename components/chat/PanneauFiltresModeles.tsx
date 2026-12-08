"use client";

import type { MutableRefObject, ReactNode, RefObject } from "react";
import { Check, SlidersHorizontal } from "lucide-react";
import type { CoteFlottant } from "@/lib/placementFlottant";
import { libelleParLangue } from "@/lib/effortModele";
import {
  FILTRE_VIDE,
  basculerPuissance,
  basculerSpecialite,
  niveauxDePuissance,
  nombreFiltresActifs,
  texteFiltre,
  type FiltreActif,
  type FiltresModeles,
} from "@/lib/filtresModeles";
import { FlottantAncre } from "../FlottantAncre";
import { IconePuissance, IconeSpecialite } from "./IconesFiltresModeles";

// Filtres du panneau des modèles (08/12/2026, demande de Bourama) : un seul bouton, en haut du panneau, qui ouvre un
// second panneau à droite (avant, deux lignes d'onglets restaient affichées en permanence). Le panneau liste "Tous" et
// "Disponible" (sans icône), puis chaque spécialité et chaque niveau de puissance avec son icône (IconesFiltresModeles.tsx).
// Un clic applique le filtre tout de suite sur la liste des modèles, panneau resté ouvert ; un second clic sur le même
// filtre le retire. Ancré avec FlottantAncre (règle du dépôt) : à droite du panneau des modèles, sinon à gauche, sinon dessous.
// Tous les mots viennent de Supabase (lib/filtresModeles.ts), jamais d'ici.
const COTES_FILTRES: CoteFlottant[] = ["droite", "gauche", "bas", "haut"];

export function BoutonFiltresModeles({
  filtres,
  filtre,
  ouvert,
  onClick,
}: {
  filtres: FiltresModeles;
  filtre: FiltreActif;
  ouvert: boolean;
  onClick: () => void;
}) {
  const nom = texteFiltre(filtres, "bouton");
  const actifs = nombreFiltresActifs(filtre);
  return (
    <button
      type="button"
      onClick={onClick}
      aria-haspopup="true"
      aria-expanded={ouvert}
      aria-label={nom || undefined}
      title={nom || undefined}
      className={
        "flex items-center gap-1.5 rounded-lg px-2 py-1 text-xs font-medium transition-colors " +
        (ouvert || actifs > 0 ? "bg-dj-surface-haute text-dj-accent-1-texte" : "text-dj-texte-muet hover:bg-dj-surface-haute hover:text-dj-texte")
      }>
      <SlidersHorizontal size={14} aria-hidden="true" className="flex-shrink-0" />
      {nom && <span>{nom}</span>}
      {actifs > 0 && (
        <span className="rounded-full bg-dj-accent-1 px-1.5 py-0.5 text-[10px] font-bold leading-none text-[#1A0D02]">{actifs}</span>
      )}
    </button>
  );
}

export function PanneauFiltresModeles({
  filtres,
  filtre,
  onChange,
  avecDisponible,
  ancreRef,
  panneauRef,
}: {
  filtres: FiltresModeles;
  filtre: FiltreActif;
  onChange: (filtre: FiltreActif) => void;
  // Disponible n'a de sens que s'il existe des modèles verrouillés à laisser en bas.
  avecDisponible: boolean;
  // Le panneau des modèles : celui à côté duquel les filtres s'ouvrent.
  ancreRef: RefObject<HTMLElement | null>;
  // Pour le clic extérieur du panneau des modèles : ce panneau n'est plus un descendant DOM de lui.
  panneauRef: MutableRefObject<HTMLDivElement | null>;
}) {
  const tous = texteFiltre(filtres, "tous");
  const disponible = texteFiltre(filtres, "disponible");
  const afficherDisponible = avecDisponible && Boolean(disponible);
  const niveaux = niveauxDePuissance(filtres);
  const aucunFiltre = nombreFiltresActifs(filtre) === 0;
  return (
    <FlottantAncre
      ancreRef={ancreRef}
      innerRef={panneauRef}
      cotes={COTES_FILTRES}
      alignement="debut"
      ecart={8}
      role="group"
      className="w-52 max-w-[calc(100vw-2rem)] animate-cgpt-entree-modal rounded-2xl border border-dj-bordure bg-dj-surface p-1 shadow-lg">
      {tous && (
        <LigneFiltre actif={aucunFiltre} onClick={() => onChange(FILTRE_VIDE)}>
          {tous}
        </LigneFiltre>
      )}
      {afficherDisponible && (
        <LigneFiltre actif={filtre.disponibleSeulement} onClick={() => onChange({ ...filtre, disponibleSeulement: !filtre.disponibleSeulement })}>
          {disponible}
        </LigneFiltre>
      )}
      {filtres.specialites.length > 0 && (
        <Groupe etiquette={texteFiltre(filtres, "aria_specialites")}>
          {filtres.specialites.map((s) => (
            <LigneFiltre
              key={s.id}
              actif={filtre.specialite === s.id}
              icone={<IconeSpecialite id={s.id} />}
              onClick={() => onChange(basculerSpecialite(filtre, s.id))}>
              {libelleParLangue(s.libelles)}
            </LigneFiltre>
          ))}
        </Groupe>
      )}
      {filtres.puissances.length > 0 && (
        <Groupe etiquette={texteFiltre(filtres, "aria_puissances")}>
          {filtres.puissances.map((p) => (
            <LigneFiltre
              key={p.groupe}
              actif={filtre.puissance === p.groupe}
              icone={<IconePuissance groupe={p.groupe} niveaux={niveaux} />}
              onClick={() => onChange(basculerPuissance(filtre, p.groupe))}>
              {libelleParLangue(p.libelles)}
            </LigneFiltre>
          ))}
        </Groupe>
      )}
    </FlottantAncre>
  );
}

// Une famille de filtres : un trait la sépare de ce qui précède, et son nom (le même que celui lu par les lecteurs d'écran)
// la désigne pour eux.
function Groupe({ etiquette, children }: { etiquette: string; children: ReactNode }) {
  return (
    <div role="group" aria-label={etiquette || undefined} className="mt-1 border-t border-dj-bordure pt-1">
      {children}
    </div>
  );
}

function LigneFiltre({ actif, icone, onClick, children }: { actif: boolean; icone?: ReactNode; onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      aria-pressed={actif}
      onClick={onClick}
      className={
        "flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-left text-[13px] transition-colors hover:bg-dj-surface-haute " +
        (actif ? "text-dj-accent-1-texte" : "text-dj-texte")
      }>
      {icone}
      <span className="min-w-0 flex-1 truncate">{children}</span>
      {actif && <Check size={14} aria-hidden="true" className="flex-shrink-0" />}
    </button>
  );
}
