import { ErreurApi } from "./erreurs";
import { listerArticlesPublics, obtenirArticleDeProduit, obtenirArticlePublic, type ArticlePublic, type PorteeArticle } from "./apiArticles";

// 30/11/2026, demande de Bourama : lectures des articles faites par les pages rendues côté serveur (liste, page d'un
// article, page d'un produit, plan du site). Aucune ne lance d'erreur : si le serveur d'API ne répond pas, la page se
// rend quand même (liste vide, ou renvoi vers la liste), jamais une page cassée.

export async function lireListeArticlesServeur(options: { portee?: PorteeArticle; produit?: string; limite?: number } = {}): Promise<ArticlePublic[]> {
  try {
    return await listerArticlesPublics(options);
  } catch {
    return [];
  }
}

export type LectureArticle = { etat: "ok"; article: ArticlePublic } | { etat: "introuvable" } | { etat: "indisponible" };

export async function lireArticleServeur(articleCle: string, produitCle?: string): Promise<LectureArticle> {
  try {
    const article = produitCle ? await obtenirArticleDeProduit(produitCle, articleCle) : await obtenirArticlePublic(articleCle);
    return { etat: "ok", article };
  } catch (e) {
    if (e instanceof ErreurApi && e.statusCode === 404) return { etat: "introuvable" };
    return { etat: "indisponible" };
  }
}

/** Tous les articles publiés, pour le plan du site. S'arrête à la première erreur. */
export async function lireTousLesArticlesServeur(): Promise<ArticlePublic[]> {
  const LIMITE_PAGE = 60; // plafond du serveur (LISTE_LIMITE_MAX)
  const tous: ArticlePublic[] = [];
  for (let decalage = 0; ; decalage += LIMITE_PAGE) {
    let page: ArticlePublic[];
    try {
      page = await listerArticlesPublics({ decalage, limite: LIMITE_PAGE });
    } catch {
      break;
    }
    tous.push(...page);
    if (page.length < LIMITE_PAGE) break;
  }
  return tous;
}
