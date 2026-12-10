// Filtres du panneau des modèles (07/12/2026, demande de Bourama) : deux lignes d'onglets en haut du
// panneau. Première ligne : la spécialité (Code, Design, Rédaction...). Deuxième ligne : la puissance
// (Élite, Puissant...) puis Disponible. Ce fichier n'invente aucun mot : les noms des onglets, des
// spécialités et des puissances viennent du backend (core/fournisseurs_llm.py:filtres_modeles), qui les
// lit dans Supabase (table textes_modeles_llm) en français et en anglais.

import { libelleParLangue } from "@/lib/effortModele";

export type LibellesParLangue = Record<string, string>;

// "bouton" est le nom du bouton unique qui ouvre le panneau des filtres (08/12/2026) ; sans ce mot (serveur pas encore à
// jour), le bouton ne montre que son icône.
export type CleTexteFiltre = "tous" | "disponible" | "aucun_resultat" | "aria_specialites" | "aria_puissances" | "bouton";

export type FiltresModeles = {
  // Onglets de la première ligne, dans l'ordre voulu (specialites_ordre dans Supabase).
  specialites: { id: string; libelles: LibellesParLangue }[];
  // Puissances du panneau, de la plus puissante (groupe 1) à la plus légère.
  puissances: { groupe: number; libelles: LibellesParLangue }[];
  textes: Partial<Record<CleTexteFiltre, LibellesParLangue>>;
};

// Choix de la personne dans le panneau. specialite et puissance cachent les modèles qui ne correspondent
// pas. disponibleSeulement ne cache rien : il remonte les modèles utilisables et laisse les verrouillés en bas.
export type FiltreActif = {
  specialite: string | null;
  puissance: number | null;
  disponibleSeulement: boolean;
};

export const FILTRE_VIDE: FiltreActif = { specialite: null, puissance: null, disponibleSeulement: false };

// État du panneau à l'ouverture (10/12/2026, demande de Bourama) : Disponible actif plutôt que Tous. Disponible n'a de sens
// que s'il existe des modèles verrouillés ; sans eux, le panneau s'ouvre sans filtre.
export function filtreParDefaut(avecModelesVerrouilles: boolean): FiltreActif {
  return avecModelesVerrouilles ? { ...FILTRE_VIDE, disponibleSeulement: true } : FILTRE_VIDE;
}

// Sans spécialité ni puissance dans le catalogue (serveur pas encore à jour, ou textes absents de Supabase),
// le panneau reste exactement comme avant : aucun filtre n'est affiché.
export function filtresAffichables(filtres: FiltresModeles | null | undefined): boolean {
  return Boolean(filtres && ((filtres.specialites?.length ?? 0) > 0 || (filtres.puissances?.length ?? 0) > 0));
}

export function texteFiltre(filtres: FiltresModeles | null | undefined, cle: CleTexteFiltre): string {
  return libelleParLangue(filtres?.textes?.[cle]);
}

// Un modèle a plusieurs spécialités possibles : il correspond dès qu'il a celle choisie.
export function modeleCorrespond(modele: { specialites?: string[]; groupe?: number | null }, filtre: FiltreActif): boolean {
  if (filtre.specialite && !(modele.specialites ?? []).includes(filtre.specialite)) return false;
  if (filtre.puissance !== null && modele.groupe !== filtre.puissance) return false;
  return true;
}

// Nombre de filtres actifs, pour la pastille du bouton des filtres (0 : aucune pastille).
export function nombreFiltresActifs(filtre: FiltreActif): number {
  return (filtre.specialite !== null ? 1 : 0) + (filtre.puissance !== null ? 1 : 0) + (filtre.disponibleSeulement ? 1 : 0);
}

// Un clic sur le filtre déjà choisi le retire (un seul panneau, pas de ligne "Tous" par famille) ; un clic sur un autre le remplace.
export function basculerSpecialite(filtre: FiltreActif, id: string): FiltreActif {
  return { ...filtre, specialite: filtre.specialite === id ? null : id };
}

export function basculerPuissance(filtre: FiltreActif, groupe: number): FiltreActif {
  return { ...filtre, puissance: filtre.puissance === groupe ? null : groupe };
}

// Clé qui change à chaque changement de filtre, pour que la liste se fonde au lieu d'apparaître d'un coup.
export function cleAnimationFiltre(filtre: FiltreActif): string {
  return `${filtre.specialite ?? ""}|${filtre.puissance ?? ""}|${filtre.disponibleSeulement ? "1" : "0"}`;
}
