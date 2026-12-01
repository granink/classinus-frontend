// 30/11/2026, demande de Bourama : articles publics (texte en markdown, image de couverture, images dans le texte).
// Seule source de ces adresses : aucune page ni aucun composant ne les écrit en dur.
//   - article individuel : /communaute/articles/<nom de l'article>
//   - article publié au nom d'un produit : /produits/<nom du produit>/articles/<nom de l'article>
// Le nom d'adresse est fixé à la publication et ne change plus (les liens partagés et Google restent valables).
import { adresseProduit } from "./routesProduits";

export const ROUTES_ARTICLES = {
  accueil: "/communaute/articles",
  mesArticles: "/perso/articles",
} as const;

type ArticleAdressable = { id: string; slug: string; produit: { id: string; slug: string | null } | null };

export function adresseArticle(article: ArticleAdressable): string {
  const nom = encodeURIComponent(article.slug);
  return article.produit
    ? `${adresseProduit(article.produit)}/articles/${nom}`
    : `${ROUTES_ARTICLES.accueil}/${nom}`;
}
