// Découpe du texte de réponse en paragraphes complets pour l'affichage en
// direct (voir tickAffichage dans components/chat/ChatIA.tsx).

// Retourne la position juste après la fin du premier paragraphe complet de
// `texte` (le premier saut de ligne vide), ou -1 s'il n'y en a pas encore.
// Un saut de ligne vide à l'intérieur d'un bloc de code (``` ouvert) ne coupe
// jamais : le bloc de code doit arriver entier.
export function finPremierParagraphe(texte: string): number {
  let depart = 0;
  while (true) {
    const position = texte.indexOf("\n\n", depart);
    if (position === -1) return -1;
    const avant = texte.slice(0, position);
    const nbBarrieres = (avant.match(/^ {0,3}```/gm) ?? []).length;
    if (nbBarrieres % 2 === 0 && avant.trim().length > 0) return position + 2;
    depart = position + 2;
  }
}

// Durée du balayage d'un bloc de réponse, selon la longueur de son texte source
// (14/12/2026, demande de Bourama : le paragraphe suivant doit attendre la fin
// du précédent, et la vitesse doit rester la même d'un paragraphe à l'autre).
// Cette même durée sert à trois endroits, pour qu'ils restent d'accord :
// l'animation du bloc (pluginBalayageBlocs dans BulleMessage.tsx), la pause avant
// le paragraphe suivant (tickAffichage dans ChatIA.tsx) et le défilement de la
// liste vers le bas.
const DUREE_BALAYAGE_MIN_MS = 160;
const DUREE_BALAYAGE_MAX_MS = 480;
const MS_PAR_CARACTERE = 0.8;

export function dureeBalayageMs(longueurSource: number): number {
  const brute = DUREE_BALAYAGE_MIN_MS + Math.max(0, longueurSource) * MS_PAR_CARACTERE;
  return Math.round(Math.min(DUREE_BALAYAGE_MAX_MS, brute));
}
