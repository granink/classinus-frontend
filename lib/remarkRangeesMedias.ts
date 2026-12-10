// Images et vidéos écrites l'une sous l'autre sans rien entre elles (11/12/2026, demande de Bourama).
// Quand le modèle sépare deux images par une ligne vide, le lecteur Markdown en fait deux paragraphes,
// donc deux images empilées au lieu d'une rangée défilable. Ce plugin remark fusionne en un seul
// paragraphe les paragraphes voisins qui ne contiennent QUE des images ou des liens vidéo : le rendu
// existant (ParagrapheMarkdown, composantsMarkdownRiches.tsx) en fait alors la rangée.
//
// Règle voulue par Bourama : dès qu'il y a quoi que ce soit entre deux médias (légende, phrase,
// titre, liste, bloc de code...), ils restent séparés, le modèle écrit où il veut. Seules les lignes
// vides ne séparent pas.
//
// Les médias reconnus sont les mêmes que ceux de ParagrapheMarkdown : une image, un lien YouTube,
// un lien d'une plateforme vidéo reconnue (lib/liensVideo.ts).

import { estPlateformeVideo, idYoutube } from "./liensVideo";

type NoeudMdast = {
  type: string;
  url?: string;
  value?: string;
  children?: NoeudMdast[];
};

function estMedia(noeud: NoeudMdast): boolean {
  if (noeud.type === "image") return typeof noeud.url === "string" && noeud.url !== "";
  if (noeud.type === "link" && typeof noeud.url === "string") {
    return idYoutube(noeud.url) !== null || estPlateformeVideo(noeud.url);
  }
  return false;
}

// Espaces et retours à la ligne entre deux médias : ignorés, comme dans ParagrapheMarkdown.
function estVide(noeud: NoeudMdast): boolean {
  if (noeud.type === "break") return true;
  return noeud.type === "text" && (noeud.value ?? "").trim() === "";
}

// Un paragraphe "de médias" ne contient que des médias (et des blancs), au moins un.
function estParagrapheDeMedias(noeud: NoeudMdast): boolean {
  if (noeud.type !== "paragraph" || !noeud.children) return false;
  let nbMedias = 0;
  for (const enfant of noeud.children) {
    if (estMedia(enfant)) nbMedias += 1;
    else if (!estVide(enfant)) return false;
  }
  return nbMedias > 0;
}

function parcourir(noeud: NoeudMdast): void {
  if (!noeud.children) return;
  const enfants: NoeudMdast[] = [];
  for (const enfant of noeud.children) {
    const precedent = enfants[enfants.length - 1];
    if (precedent && estParagrapheDeMedias(precedent) && estParagrapheDeMedias(enfant)) {
      precedent.children = [...(precedent.children ?? []), ...(enfant.children ?? [])];
      continue;
    }
    parcourir(enfant);
    enfants.push(enfant);
  }
  noeud.children = enfants;
}

// Plugin remark, à placer APRES remarkGfm (les adresses collées seules sont alors déjà des liens).
export function remarkRangeesMedias() {
  return (arbre: NoeudMdast) => {
    parcourir(arbre);
  };
}
