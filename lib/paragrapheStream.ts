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
