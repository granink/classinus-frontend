// Contexte ajouté au message avec le panneau "/" de la barre de saisie (05/12/2026, demande de Bourama).
// Code pur, sans React : l'état du brouillon, la détection du "/" et du "@" dans le texte, le filtrage
// et la forme envoyée au serveur. Les composants vivent dans components/chat/contexte/.
//
// Règles de portée (choix par défaut, à confirmer par Bourama) :
// - Les éléments choisis valent pour le message en cours d'écriture seulement : ils partent avec lui
//   puis la liste est vidée, comme une pièce jointe.
// - Le "@" change le modèle exactement comme le sélecteur du haut du chat (lib/reglagesProchainMessage.ts),
//   donc il reste choisi d'un message à l'autre tant qu'on ne le change pas.

export type TypeElementContexte = "skill" | "fichier" | "connecteur" | "ressource";

export type ElementContexte = {
  type: TypeElementContexte;
  id: string;
  nom: string;
  // Ressource seulement : le connecteur qui la porte et son adresse.
  serveurId?: string;
  serveurNom?: string;
  uri?: string;
};

// Même plafond que le serveur (core/contexte_ajoute.py:NOMBRE_MAX_ELEMENTS).
export const NOMBRE_MAX_ELEMENTS_CONTEXTE = 20;

export function cleElementContexte(e: Pick<ElementContexte, "type" | "id" | "uri">): string {
  return `${e.type}:${e.id}:${e.uri ?? ""}`;
}

// État du brouillon : une seule source de vérité, lue par la barre de saisie et le panneau des puces.

let etat: readonly ElementContexte[] = [];
const ecouteurs = new Set<() => void>();

function notifier() {
  ecouteurs.forEach((ecouteur) => ecouteur());
}

export function lireContexteAjoute(): readonly ElementContexte[] {
  return etat;
}

export function abonnerContexteAjoute(ecouteur: () => void): () => void {
  ecouteurs.add(ecouteur);
  return () => {
    ecouteurs.delete(ecouteur);
  };
}

export type ResultatAjout = "ajoute" | "deja" | "plein";

export function ajouterAuContexte(element: ElementContexte): ResultatAjout {
  const cle = cleElementContexte(element);
  if (etat.some((e) => cleElementContexte(e) === cle)) return "deja";
  if (etat.length >= NOMBRE_MAX_ELEMENTS_CONTEXTE) return "plein";
  // Nouveau tableau à chaque changement : useSyncExternalStore compare par référence.
  etat = [...etat, element];
  notifier();
  return "ajoute";
}

export function retirerDuContexte(cle: string) {
  const suivant = etat.filter((e) => cleElementContexte(e) !== cle);
  if (suivant.length === etat.length) return;
  etat = suivant;
  notifier();
}

export function viderContexteAjoute() {
  if (etat.length === 0) return;
  etat = [];
  notifier();
}

// Forme attendue par POST /api/chat (champ contexte_ajoute, voir core/contexte_ajoute.py).
export type ElementContexteApi = {
  type: TypeElementContexte;
  id: string;
  nom: string;
  serveur_id?: string;
  serveur_nom?: string;
  uri?: string;
};

export function versPayloadContexte(elements: readonly ElementContexte[]): ElementContexteApi[] {
  return elements.slice(0, NOMBRE_MAX_ELEMENTS_CONTEXTE).map((e) => ({
    type: e.type,
    id: e.id,
    nom: e.nom.slice(0, 120),
    ...(e.serveurId ? { serveur_id: e.serveurId } : {}),
    ...(e.serveurNom ? { serveur_nom: e.serveurNom.slice(0, 120) } : {}),
    ...(e.uri ? { uri: e.uri.slice(0, 2048) } : {}),
  }));
}

// Détection du "/" et du "@" dans le texte, autour du curseur.

export type ModeDeclencheur = "slash" | "arobase";

export type Declencheur = {
  mode: ModeDeclencheur;
  // Ce qui est tapé après le "/" ou le "@", jusqu'au curseur.
  requete: string;
  // Position du "/" ou du "@" dans le texte, et fin de la requête (le curseur).
  debut: number;
  fin: number;
};

// Le mot en cours (du dernier blanc jusqu'au curseur) doit commencer par "/" ou "@". Un "/" ou un "@" au
// milieu d'un mot (adresse e-mail, lien, chemin de fichier) ne déclenche rien. Un espace ferme le panneau.
export function detecterDeclencheur(texte: string, curseur: number): Declencheur | null {
  if (curseur < 1 || curseur > texte.length) return null;
  let debutMot = curseur;
  while (debutMot > 0 && !/\s/.test(texte[debutMot - 1])) debutMot -= 1;
  const mot = texte.slice(debutMot, curseur);
  if (mot.length === 0) return null;
  const premier = mot[0];
  if (premier !== "/" && premier !== "@") return null;
  const requete = mot.slice(1);
  // Un deuxième "/" ou "@" dans le mot : ce n'est plus un déclencheur (par exemple "//", "/usr/bin").
  if (/[/@]/.test(requete)) return null;
  return { mode: premier === "/" ? "slash" : "arobase", requete, debut: debutMot, fin: curseur };
}

// Retire le déclencheur du texte et renvoie le nouveau texte avec la position du curseur.
export function retirerDeclencheur(texte: string, d: Pick<Declencheur, "debut" | "fin">): { texte: string; curseur: number } {
  const avant = texte.slice(0, d.debut);
  let apres = texte.slice(d.fin);
  // Pas de double espace là où le mot a été retiré : le curseur reste à la place du mot.
  if (avant.endsWith(" ") && apres.startsWith(" ")) apres = apres.slice(1);
  return { texte: avant + apres, curseur: avant.length };
}

// Filtrage : sans accents ni majuscules, les débuts de mot d'abord.

export function normaliserRecherche(texte: string): string {
  return texte.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().trim();
}

export function filtrerParRequete<T>(elements: readonly T[], requete: string, nomDe: (e: T) => string): T[] {
  const q = normaliserRecherche(requete);
  if (!q) return [...elements];
  const debut: T[] = [];
  const debutDeMot: T[] = [];
  const contient: T[] = [];
  for (const e of elements) {
    const nom = normaliserRecherche(nomDe(e));
    if (nom.startsWith(q)) debut.push(e);
    else if (nom.split(/[\s\-_.]+/).some((mot) => mot.startsWith(q))) debutDeMot.push(e);
    else if (nom.includes(q)) contient.push(e);
  }
  return [...debut, ...debutDeMot, ...contient];
}
