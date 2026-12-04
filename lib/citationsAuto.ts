// Placement automatique des puces de sources dans le texte d'une réponse.
//
// L'IA ne place plus elle-même les numéros de sources : elle les oubliait ou se
// trompait (voir l'historique des citations en ligne, désactivées le 02/09/2026).
// Ici, on compare chaque phrase de la réponse au texte de chaque source (titre et
// extrait de la page) et on ajoute le marqueur [[n]] à la fin de la phrase quand
// elle s'appuie clairement sur cette source. Aucun appel réseau, aucun effet sur
// le texte enregistré : le marqueur n'existe que le temps de l'affichage.
//
// Sécurité avant tout : en cas de doute, on ne place rien. Une puce absente vaut
// mieux qu'une puce mise sur la mauvaise phrase.

export type SourceAPlacer = {
  numero: number;
  titre: string;
  url: string;
  extrait?: string;
  reperage?: string;
};

// Une phrase doit partager au moins ce nombre de mots utiles avec la source...
const MOTS_COMMUNS_MIN = 3;
// ...et au moins cette part de ses propres mots utiles.
const PART_COMMUNE_MIN = 0.35;
// En dessous de ce nombre de mots utiles, une phrase est trop courte pour trancher.
const MOTS_PHRASE_MIN = 4;
// Une deuxième source n'est ajoutée que si elle est presque aussi bien placée que la première.
const PART_SECONDE_SOURCE = 0.8;
const SOURCES_PAR_PHRASE_MAX = 2;
// Garde-fou : une réponse très longue ne se couvre pas de puces.
const PUCES_MAX_PAR_TEXTE = 12;
const LONGUEUR_LIGNE_MIN = 20;

const MARQUEUR_DEJA_PRESENT = /\[\[\d+\]\]|\]\(citation:\d+\)/;
const SEPARATEURS_DE_MOTS = /[\s.,;:!?()\[\]{}"'«»“”‘’…\-–—_/\\|*`#>+=<~^%&@$]+/;

// Mots courants (sans accents) qui ne disent rien sur le sujet d'une phrase.
const MOTS_VIDES = new Set([
  "http", "https", "www", "dans", "pour", "avec", "sont", "cette", "comme", "mais", "plus", "aussi",
  "entre", "leur", "leurs", "sans", "sous", "etre", "avoir", "fait", "faire", "peut", "peuvent", "tout",
  "tous", "tres", "ainsi", "alors", "donc", "depuis", "apres", "avant", "selon", "chez", "vers", "dont",
  "elle", "elles", "nous", "vous", "cela", "celui", "celle", "celles", "sera", "etait", "etaient", "deux",
  "bien", "encore", "quand", "comment", "quel", "quelle", "quels", "quelles", "autre", "autres", "meme",
  "notamment", "notre", "votre", "lors", "puis", "ceux", "ces", "ont", "est", "que", "qui", "par",
  "that", "this", "with", "from", "have", "been", "were", "will", "would", "could", "their", "there",
  "which", "about", "into", "than", "them", "then", "also", "more", "such", "when", "what", "your",
  "they", "these", "those", "other", "some", "only", "over", "just", "like", "after", "before", "while",
]);

function motsUtiles(texte: string): string[] {
  const sansAccents = texte.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  return sansAccents.split(SEPARATEURS_DE_MOTS).filter((mot) => {
    if (!mot || MOTS_VIDES.has(mot)) return false;
    if (/^\d+$/.test(mot)) return mot.length >= 2;
    return mot.length >= 4;
  });
}

// Positions (juste après le point et ses fermetures) où une phrase se termine, hors code,
// formule, lien et crochets, pour ne jamais couper une adresse ou un morceau de code.
function finsDePhrases(ligne: string): number[] {
  const fins: number[] = [];
  let code = false;
  let formule = false;
  let crochets = 0;
  let adresse = false;
  for (let i = 0; i < ligne.length; i++) {
    const c = ligne[i];
    if (c === "`") {
      code = !code;
      continue;
    }
    if (code) continue;
    if (c === "$") {
      formule = !formule;
      continue;
    }
    if (formule) continue;
    if (adresse) {
      if (c === ")") adresse = false;
      continue;
    }
    if (c === "[") {
      crochets++;
      continue;
    }
    if (c === "]") {
      if (crochets > 0) crochets -= 1;
      if (ligne[i + 1] === "(") {
        adresse = true;
        i++;
      }
      continue;
    }
    if (crochets > 0) continue;
    if (c === "." || c === "!" || c === "?" || c === "…") {
      let j = i + 1;
      while (j < ligne.length && ".!?…".includes(ligne[j])) j++;
      while (j < ligne.length && ")»\"'”’*_".includes(ligne[j])) j++;
      if (j >= ligne.length || /\s/.test(ligne[j])) {
        fins.push(j);
        i = j - 1;
      }
    }
  }
  const finDeLigne = ligne.replace(/\s+$/, "").length;
  if (!fins.length || fins[fins.length - 1] < finDeLigne) fins.push(finDeLigne);
  return fins;
}

function ligneEligible(ligne: string): boolean {
  const nette = ligne.trim();
  if (nette.length < LONGUEUR_LIGNE_MIN) return false;
  if (/^(#|\||>|<|!\[|-{3}|\*\*\*)/.test(nette)) return false;
  if (nette.includes("$$")) return false;
  // Code indenté (4 espaces ou plus) qui n'est pas un élément de liste.
  if (/^( {4,}|\t)/.test(ligne) && !/^\s*([-*+]|\d+[.)])\s/.test(ligne)) return false;
  return true;
}

type SourceIndexee = { numero: number; mots: Set<string> };
type IndexSources = { indexees: SourceIndexee[]; presence: Map<string, number> };

// L'affichage se redessine à chaque mot reçu : l'index des sources est gardé tant que
// la liste est la même (elle est mémorisée par l'appelant), au lieu d'être refait.
const INDEX_PAR_LISTE = new WeakMap<SourceAPlacer[], IndexSources>();

function indexerSources(sources: SourceAPlacer[]): IndexSources {
  const connu = INDEX_PAR_LISTE.get(sources);
  if (connu) return connu;

  const indexees: SourceIndexee[] = sources
    .map((s) => ({
      numero: s.numero,
      mots: new Set(motsUtiles(`${s.titre} ${s.reperage ?? ""} ${s.extrait ?? ""}`)),
    }))
    .filter((s) => s.mots.size > 0);

  // Un mot présent chez toutes les sources ne départage rien : il pèse moins.
  const presence = new Map<string, number>();
  for (const s of indexees) {
    s.mots.forEach((mot) => presence.set(mot, (presence.get(mot) ?? 0) + 1));
  }

  const index = { indexees, presence };
  INDEX_PAR_LISTE.set(sources, index);
  return index;
}

export function placerCitationsAuto(texte: string, sources: SourceAPlacer[]): string {
  if (!texte || !sources.length) return texte;
  if (MARQUEUR_DEJA_PRESENT.test(texte)) return texte;

  const { indexees, presence } = indexerSources(sources);
  if (!indexees.length) return texte;

  const lignes = texte.split("\n");
  let dansBlocDeCode = false;
  let total = 0;

  for (let n = 0; n < lignes.length && total < PUCES_MAX_PAR_TEXTE; n++) {
    const ligne = lignes[n];
    if (/^\s*(```|~~~)/.test(ligne)) {
      dansBlocDeCode = !dansBlocDeCode;
      continue;
    }
    if (dansBlocDeCode || !ligneEligible(ligne)) continue;

    const insertions: { position: number; texte: string }[] = [];
    const dejaCitees = new Set<number>();
    let debut = 0;
    for (const fin of finsDePhrases(ligne)) {
      const phrase = ligne.slice(debut, fin);
      debut = fin;
      if (total + insertions.length >= PUCES_MAX_PAR_TEXTE) break;

      const motsPhrase = new Set(motsUtiles(phrase));
      if (motsPhrase.size < MOTS_PHRASE_MIN) continue;

      const retenues: { numero: number; poids: number }[] = [];
      for (const s of indexees) {
        let communs = 0;
        let poids = 0;
        motsPhrase.forEach((mot) => {
          if (s.mots.has(mot)) {
            communs++;
            poids += 1 / (presence.get(mot) ?? 1);
          }
        });
        if (communs >= MOTS_COMMUNS_MIN && communs / motsPhrase.size >= PART_COMMUNE_MIN) {
          retenues.push({ numero: s.numero, poids });
        }
      }
      if (!retenues.length) continue;

      retenues.sort((a, b) => b.poids - a.poids);
      const meilleurPoids = retenues[0].poids;
      const marqueurs = retenues
        .filter((r) => r.poids >= meilleurPoids * PART_SECONDE_SOURCE && !dejaCitees.has(r.numero))
        .slice(0, SOURCES_PAR_PHRASE_MAX);
      if (!marqueurs.length) continue;

      marqueurs.forEach((r) => dejaCitees.add(r.numero));
      insertions.push({ position: fin, texte: ` ${marqueurs.map((r) => `[[${r.numero}]]`).join(" ")}` });
    }

    if (insertions.length) {
      let nouvelle = ligne;
      for (let k = insertions.length - 1; k >= 0; k -= 1) {
        const { position, texte: ajout } = insertions[k];
        nouvelle = nouvelle.slice(0, position) + ajout + nouvelle.slice(position);
      }
      lignes[n] = nouvelle;
      total += insertions.length;
    }
  }

  return lignes.join("\n");
}
