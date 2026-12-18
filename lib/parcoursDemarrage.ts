// Parcours de démarrage (17/12/2026, demande Bourama) : étapes, état gardé sur le compte et écriture
// de ce que la personne répond. Les règles et les styles passent par les éléments de Configuration
// existants (lib/api.ts, ajouterComportement), que le modèle reçoit déjà à chaque message. Le prénom
// et les usages vont dans la mémoire (fichier vous/Profil) via le serveur.

import { appelerApi, ajouterComportement, lireMesComportements, modifierComportement, type Comportement } from "@/lib/api";
import { texteParcoursEn, type IdTexteParcours } from "@/lib/i18n/textesParcours";
import type { Locale } from "@/lib/i18n/locale";

export const ETAPES_PARCOURS = ["prenom", "usages", "style", "regles", "import"] as const;
export type EtapeParcours = (typeof ETAPES_PARCOURS)[number];

export type EtatParcours = {
  etat: "en_cours" | "termine" | "reporte";
  etape: number;
  passees: EtapeParcours[];
};

/** Quand la personne ferme l'invitation ou choisit Plus tard, elle ne la revoit pas avant sa prochaine session. */
export const CLE_INVITATION_MASQUEE = "dj.parcours.invitation.masquee";

/** Le seul agent de Classinus (voir CLAUDE.md du serveur) : les éléments de Configuration lui sont rattachés. */
const AGENT_ID = "clovis";

export const ADRESSES = ["tu", "vous"] as const;
export const TONS = ["chaleureux", "direct", "decontracte", "formel"] as const;
export const LONGUEURS = ["concis", "neutre", "detaille"] as const;
export const USAGES = ["etudier", "ecrire", "coder", "travail", "apprendre", "creer"] as const;
export const REGLES_SUGGEREES = ["guider", "sources", "bref", "langue"] as const;

export type Adresse = (typeof ADRESSES)[number];
export type Ton = (typeof TONS)[number];
export type Usage = (typeof USAGES)[number];
export type RegleSuggeree = (typeof REGLES_SUGGEREES)[number];

/** Première étape à montrer : la première étape passée si le parcours est fini, sinon là où la personne s'était arrêtée. */
export function etapeDeDepart(etat: EtatParcours | null): number {
  if (!etat) return 0;
  if (etat.etat === "termine") {
    const indices = etat.passees.map((e) => ETAPES_PARCOURS.indexOf(e)).filter((i) => i >= 0);
    return indices.length ? Math.min(...indices) : 0;
  }
  return Math.min(Math.max(etat.etape, 0), ETAPES_PARCOURS.length);
}

/** Enregistre le prénom, les usages et la précision dans la mémoire (vous/Profil). Ne remplace que ce qui est envoyé. */
export async function enregistrerProfilDemarrage(donnees: {
  prenom?: string;
  usages?: string[];
  precision?: string;
  langue: Locale;
}) {
  return appelerApi("/api/parcours-demarrage/profil", {
    method: "POST",
    body: JSON.stringify({
      prenom: donnees.prenom ?? null,
      usages: donnees.usages ?? [],
      precision: donnees.precision ?? null,
      langue: donnees.langue,
    }),
  });
}

function normaliser(texte: string): string {
  return texte.trim().replace(/\s+/g, " ").toLowerCase();
}

/**
 * Crée ou met à jour un élément de Style repéré par son nom (dans l'une ou l'autre langue), pour qu'un
 * retour en arrière ou une reprise ne crée jamais de doublon.
 */
export async function enregistrerStyleDemarrage(idNom: IdTexteParcours, idTexte: IdTexteParcours, langue: Locale) {
  const nom = texteParcoursEn(idNom, langue);
  const texte = texteParcoursEn(idTexte, langue);
  const noms = new Set([normaliser(texteParcoursEn(idNom, "fr")), normaliser(texteParcoursEn(idNom, "en"))]);
  const existants = await lireMesComportements(AGENT_ID, "style");
  const trouve = existants.find((c) => c.nom && noms.has(normaliser(c.nom)));
  if (trouve) {
    if (normaliser(trouve.texte) === normaliser(texte)) return trouve;
    return modifierComportement(AGENT_ID, trouve.id, texte, nom, null);
  }
  return ajouterComportement(AGENT_ID, texte, nom, null, undefined, "style", null);
}

/** Ajoute les règles qui n'existent pas déjà (comparaison sans tenir compte des espaces ni de la casse). */
export async function enregistrerReglesDemarrage(textes: string[]): Promise<Comportement[]> {
  const propres = textes.map((t) => t.trim()).filter(Boolean);
  if (!propres.length) return [];
  const existantes = await lireMesComportements(AGENT_ID, "regle");
  const deja = new Set(existantes.map((c) => normaliser(c.texte)));
  const crees: Comportement[] = [];
  for (const texte of propres) {
    const cle = normaliser(texte);
    if (deja.has(cle)) continue;
    deja.add(cle);
    crees.push(await ajouterComportement(AGENT_ID, texte, null, null, undefined, "regle", null));
  }
  return crees;
}
