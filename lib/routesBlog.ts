// 02/12/2026, demande de Bourama : blog public de Classinus (classinus.com/blog). Seule source de ces adresses :
// aucune page ni aucun composant ne les écrit en dur.
export const ROUTES_BLOG = {
  accueil: "/blog",
} as const;

/** Adresse publique d'un article : au nom de l'article (/blog/mon-article), jamais des chiffres. */
export function adresseArticle(slug: string): string {
  return `${ROUTES_BLOG.accueil}/${encodeURIComponent(slug)}`;
}
