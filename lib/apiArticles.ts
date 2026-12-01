import { supabase } from "./supabase";
import { API_URL, appelerApi, construireErreurApi } from "./api";
import { obtenirLocale } from "./i18n/locale";
import { adresseImageAbsolue } from "./apiProduits";

// 30/11/2026, demande de Bourama : client des articles publics (backend api/articles_publics.py).
// Dans un fichier à part pour ne pas faire grossir lib/api.ts. La liste et le détail sont publics (sans compte) :
// les pages serveur et Google les lisent comme n'importe quel visiteur.

export const LIMITES_ARTICLE = {
  titreMin: 3,
  titreMax: 120,
  // Même valeur que le serveur (core/config_articles_publics.py) : sert seulement à prévenir avant l'envoi.
  contenuMax: 50000,
  imagesMax: 30,
  imageMaxOctets: 8 * 1024 * 1024,
} as const;

export const PORTEES_ARTICLE = ["tous", "individuels", "produits"] as const;
export type PorteeArticle = (typeof PORTEES_ARTICLE)[number];

export type ProduitDeLArticle = { id: string; slug: string | null; nom: string; logo_url: string | null };

export type ArticlePublic = {
  id: string;
  /** Nom d'adresse de l'article, fixé à la publication. */
  slug: string;
  titre: string;
  /** Texte en markdown. Dans les listes, seulement le début (de quoi faire un extrait). */
  contenu: string;
  couverture_chemin: string | null;
  couverture_url: string | null;
  /** Produit au nom duquel l'article est publié ; null pour un article individuel. */
  produit: ProduitDeLArticle | null;
  auteur_nom: string | null;
  publie_le: string | null;
  modifie_le: string | null;
  est_a_moi: boolean;
};

export type DonneesArticle = {
  titre: string;
  contenu: string;
  couverture_chemin: string | null;
  /** Vide : article individuel. Rempli : publié au nom de ce produit. */
  produit_id: string | null;
};

export type ProduitOuEcrire = { id: string; slug: string | null; nom: string; logo_url: string | null; createur: boolean };
export type Redacteur = { email: string; ajoute_le: string | null };
export type ImageArticleEnvoyee = { chemin: string; url: string | null };

export const ARTICLES_PAR_PAGE = 24;

function normaliserArticle(article: ArticlePublic): ArticlePublic {
  return {
    ...article,
    couverture_url: adresseImageAbsolue(article.couverture_url),
    produit: article.produit ? { ...article.produit, logo_url: adresseImageAbsolue(article.produit.logo_url) } : null,
  };
}

export async function listerArticlesPublics(
  options: { q?: string; portee?: PorteeArticle; produit?: string; decalage?: number; limite?: number } = {}
): Promise<ArticlePublic[]> {
  const parametres = new URLSearchParams();
  if (options.q?.trim()) parametres.set("q", options.q.trim());
  if (options.portee && options.portee !== "tous") parametres.set("portee", options.portee);
  if (options.produit?.trim()) parametres.set("produit", options.produit.trim());
  parametres.set("decalage", String(options.decalage ?? 0));
  parametres.set("limite", String(options.limite ?? ARTICLES_PAR_PAGE));
  return ((await appelerApi(`/api/articles-publics?${parametres.toString()}`)) as ArticlePublic[]).map(normaliserArticle);
}

/** Article individuel (sans produit). Lance une ErreurApi(404) s'il n'existe pas ou a été retiré. */
export async function obtenirArticlePublic(cle: string): Promise<ArticlePublic> {
  return normaliserArticle((await appelerApi(`/api/articles-publics/${encodeURIComponent(cle)}`)) as ArticlePublic);
}

/** Article publié au nom d'un produit. Lance une ErreurApi(404) s'il n'existe pas, a été retiré, ou si le produit l'a été. */
export async function obtenirArticleDeProduit(produitCle: string, articleCle: string): Promise<ArticlePublic> {
  return normaliserArticle(
    (await appelerApi(`/api/articles-publics/produit/${encodeURIComponent(produitCle)}/${encodeURIComponent(articleCle)}`)) as ArticlePublic
  );
}

export async function listerMesArticles(): Promise<ArticlePublic[]> {
  return ((await appelerApi("/api/articles-publics/mes-articles")) as ArticlePublic[]).map(normaliserArticle);
}

/** Produits au nom desquels je peux publier : les miens et ceux où je suis rédactrice ou rédacteur. */
export async function listerProduitsOuEcrire(): Promise<ProduitOuEcrire[]> {
  return ((await appelerApi("/api/articles-publics/ecriture")) as ProduitOuEcrire[]).map((p) => ({ ...p, logo_url: adresseImageAbsolue(p.logo_url) }));
}

export async function publierArticle(donnees: DonneesArticle): Promise<ArticlePublic> {
  return normaliserArticle((await appelerApi("/api/articles-publics", { method: "POST", body: JSON.stringify(donnees) })) as ArticlePublic);
}

export async function modifierArticle(id: string, donnees: DonneesArticle): Promise<ArticlePublic> {
  return normaliserArticle(
    (await appelerApi(`/api/articles-publics/${encodeURIComponent(id)}`, { method: "PUT", body: JSON.stringify(donnees) })) as ArticlePublic
  );
}

export async function supprimerArticle(id: string): Promise<void> {
  await appelerApi(`/api/articles-publics/${encodeURIComponent(id)}`, { method: "DELETE" });
}

/** Rédacteurs d'un produit (autorisés par e-mail). Réservé au créateur du produit. */
export async function listerRedacteurs(produitCle: string): Promise<Redacteur[]> {
  return (await appelerApi(`/api/articles-publics/redacteurs/${encodeURIComponent(produitCle)}`)) as Redacteur[];
}

export async function ajouterRedacteur(produitCle: string, email: string): Promise<Redacteur[]> {
  return (await appelerApi(`/api/articles-publics/redacteurs/${encodeURIComponent(produitCle)}`, {
    method: "POST",
    body: JSON.stringify({ email }),
  })) as Redacteur[];
}

export async function retirerRedacteur(produitCle: string, email: string): Promise<Redacteur[]> {
  return (await appelerApi(`/api/articles-publics/redacteurs/${encodeURIComponent(produitCle)}?email=${encodeURIComponent(email)}`, {
    method: "DELETE",
  })) as Redacteur[];
}

/** Envoie une image de l'article (couverture ou image du texte). Le Content-Type multipart est posé par le navigateur. */
export async function envoyerImageArticle(fichier: File): Promise<ImageArticleEnvoyee> {
  const {
    data: { session },
  } = await supabase.auth.getSession();
  if (!session?.access_token) throw new Error("Connecte-toi pour envoyer une image.");

  const corps = new FormData();
  corps.append("fichier", fichier);

  const chemin = "/api/articles-publics/images";
  const reponse = await fetch(`${API_URL}${chemin}`, {
    method: "POST",
    headers: { Authorization: `Bearer ${session.access_token}`, "Accept-Language": obtenirLocale() },
    body: corps,
  });
  if (!reponse.ok) throw await construireErreurApi(reponse, chemin);
  const image = (await reponse.json()) as ImageArticleEnvoyee;
  return { ...image, url: adresseImageAbsolue(image.url) };
}
