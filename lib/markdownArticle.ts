import { texteSimpleDepuisMarkdown } from "./markdownProduit";

// Outils du markdown d'un article (30/11/2026, demande de Bourama). Modules purs, sans React : ils servent à
// l'éditeur (insertion d'une image), à la page publique (quelles images sont acceptées) et au texte du lien partagé et
// de Google. Testés par tests/verifier-markdown-article.mjs.

// Une image d'article vit dans R2 sous articles/<identifiant du compte>/<32 signes>.jpg ou .png. Le texte est écrit par
// n'importe quel compte : seules les images de ce dossier sont rendues, jamais une image d'un autre site (traceur,
// contenu trompeur, image lourde ou dangereuse).
const CHEMIN_IMAGE_ARTICLE = /\/articles\/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\/[0-9a-f]{32}\.(?:jpg|png)$/i;

/** Renvoie l'adresse de l'image si elle vient bien du dossier d'images d'articles, sinon null. */
export function imageArticleAutorisee(src: string | undefined | null): string | null {
  const adresse = (src ?? "").trim();
  if (!adresse) return null;
  let chemin = adresse;
  if (/^https?:\/\//i.test(adresse)) {
    try {
      const url = new URL(adresse);
      // Ni paramètres ni ancre : l'adresse d'une image d'article n'en a jamais, et un paramètre ne servirait qu'à tracer.
      if (url.search || url.hash) return null;
      chemin = url.pathname;
    } catch {
      return null;
    }
  } else if (!adresse.startsWith("/") || adresse.startsWith("//") || /[?#]/.test(adresse)) {
    return null;
  }
  return CHEMIN_IMAGE_ARTICLE.test(chemin) ? adresse : null;
}

/** Ligne markdown d'une image, à insérer dans le texte. Les crochets du texte alternatif sont retirés pour ne rien casser. */
export function imageEnMarkdown(alt: string, url: string): string {
  const texte = alt.replace(/[\[\]\n\r]/g, " ").replace(/\s+/g, " ").trim();
  return `![${texte}](${url})`;
}

/** Insère une image sur sa propre ligne à la position du curseur (ou de la sélection, qu'elle remplace). */
export function insererImageMarkdown(
  s: { texte: string; debut: number; fin: number },
  alt: string,
  url: string
): { texte: string; debut: number; fin: number } {
  const avant = s.texte.slice(0, s.debut);
  const apres = s.texte.slice(s.fin);
  const ligne = imageEnMarkdown(alt, url);
  const prefixe = avant === "" || avant.endsWith("\n\n") ? "" : avant.endsWith("\n") ? "\n" : "\n\n";
  const suffixe = apres === "" || apres.startsWith("\n\n") ? (apres === "" ? "\n" : "") : apres.startsWith("\n") ? "\n" : "\n\n";
  const texte = `${avant}${prefixe}${ligne}${suffixe}${apres}`;
  const position = avant.length + prefixe.length + ligne.length + suffixe.length;
  return { texte, debut: position, fin: position };
}

/** Texte simple d'un article, sans aucune image : sert au texte du lien partagé et à la description pour Google. */
export function texteSimpleArticle(md: string): string {
  return texteSimpleDepuisMarkdown((md ?? "").replace(/!\[[^\]]*\]\([^)]*\)/g, " "));
}

/** Début du texte, coupé proprement à un mot, avec des points de suspension. */
export function extraitArticle(md: string, longueur: number): string {
  const texte = texteSimpleArticle(md);
  if (texte.length <= longueur) return texte;
  const coupe = texte.slice(0, longueur);
  const espace = coupe.lastIndexOf(" ");
  return `${(espace > longueur * 0.6 ? coupe.slice(0, espace) : coupe).replace(/[\s,;:.!?-]+$/, "")}…`;
}

/** Première image du texte qui est acceptée (utile quand l'article n'a pas de couverture). */
export function premiereImageDuTexte(md: string): string | null {
  for (const m of (md ?? "").matchAll(/!\[[^\]]*\]\(([^)\s]+)\)/g)) {
    const ok = imageArticleAutorisee(m[1]);
    if (ok) return ok;
  }
  return null;
}
