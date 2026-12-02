import { createClient } from "@supabase/supabase-js";

// 02/12/2026, demande de Bourama : lectures des articles du blog faites par les pages rendues côté serveur
// (liste, page d'un article, plan du site). Les articles vivent dans la table Supabase articles_blog, lue avec la
// clé publique : la règle de sécurité de la table (RLS) ne laisse sortir que les articles publiés, dont la date de
// publication est passée. Un brouillon ou un article programmé plus tard n'est donc jamais visible.
//
// Aucune lecture ne lance d'erreur : si Supabase ne répond pas, la page se rend quand même (liste en état
// "indisponible", ou renvoi vers la liste), jamais une page cassée.
//
// Client créé ici et non celui de lib/supabase.ts : ce dernier est fait pour le navigateur (session, verrou
// Capacitor) et lève une erreur à l'import si les variables manquent.

export const URL_BASE_SITE = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";

/** Ce qui sert à la liste et au plan du site (sans le texte complet, pour rester léger). */
export type ArticleBlogResume = {
  id: string;
  slug: string;
  publie_le: string;
  modifie_le: string;
  titre_fr: string;
  titre_en: string;
  resume_fr: string;
  resume_en: string;
  image_couverture_url: string | null;
  image_couverture_alt_fr: string | null;
  image_couverture_alt_en: string | null;
};

export type ArticleBlog = ArticleBlogResume & {
  contenu_fr: string;
  contenu_en: string;
};

const COLONNES_RESUME =
  "id, slug, publie_le, modifie_le, titre_fr, titre_en, resume_fr, resume_en, image_couverture_url, image_couverture_alt_fr, image_couverture_alt_en";
const COLONNES_ARTICLE = `${COLONNES_RESUME}, contenu_fr, contenu_en`;

function clientLecture() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const cle = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !cle) return null;
  return createClient(url, cle, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  });
}

export type LectureListeBlog = { etat: "ok"; articles: ArticleBlogResume[] } | { etat: "indisponible" };

/** Articles publiés, du plus récent au plus ancien. */
export async function lireListeArticlesServeur(limite = 60): Promise<LectureListeBlog> {
  const client = clientLecture();
  if (!client) return { etat: "indisponible" };
  try {
    const { data, error } = await client
      .from("articles_blog")
      .select(COLONNES_RESUME)
      .eq("statut", "publie")
      .order("publie_le", { ascending: false })
      .limit(limite);
    if (error) return { etat: "indisponible" };
    return { etat: "ok", articles: (data ?? []) as ArticleBlogResume[] };
  } catch {
    return { etat: "indisponible" };
  }
}

export type LectureArticleBlog =
  | { etat: "ok"; article: ArticleBlog }
  | { etat: "introuvable" }
  | { etat: "indisponible" };

export async function lireArticleServeur(slug: string): Promise<LectureArticleBlog> {
  const client = clientLecture();
  if (!client) return { etat: "indisponible" };
  try {
    const { data, error } = await client
      .from("articles_blog")
      .select(COLONNES_ARTICLE)
      .eq("statut", "publie")
      .eq("slug", slug)
      .maybeSingle();
    if (error) return { etat: "indisponible" };
    if (!data) return { etat: "introuvable" };
    return { etat: "ok", article: data as ArticleBlog };
  } catch {
    return { etat: "indisponible" };
  }
}

/** Tous les articles publiés, pour le plan du site. Liste vide si Supabase ne répond pas. */
export async function lireTousLesArticlesServeur(): Promise<ArticleBlogResume[]> {
  const lecture = await lireListeArticlesServeur(1000);
  return lecture.etat === "ok" ? lecture.articles : [];
}
