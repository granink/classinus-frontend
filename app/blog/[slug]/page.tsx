import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { cache } from "react";
import { ChevronLeft } from "lucide-react";
import { CarteArticleBlog } from "@/components/blog/CarteArticleBlog";
import { DatePublication } from "@/components/blog/DatePublication";
import { ImageCouvertureArticle } from "@/components/blog/ImageCouvertureArticle";
import { MarkdownArticle } from "@/components/blog/MarkdownArticle";
import { TempsLecture } from "@/components/blog/TempsLecture";
import { TexteBilingue } from "@/components/blog/TexteBilingue";
import { DonneesStructurees } from "@/components/DonneesStructurees";
import { ROUTES_BLOG, adresseArticle } from "@/lib/routesBlog";
import {
  URL_BASE_SITE,
  lireArticleServeur,
  lireListeArticlesServeur,
  type ArticleBlog,
} from "@/lib/serveurBlog";

// 02/12/2026, demande de Bourama : page publique d'un article du blog, rendue côté serveur et indexée par Google.
// Le HTML envoyé contient le titre, le résumé et le texte complet : un moteur de recherche ou une IA les lit sans
// exécuter de code. Un article inexistant, en brouillon ou pas encore publié répond par une vraie page 404. Si
// Supabase ne répond pas, on renvoie vers la liste plutôt que de dire à Google que l'article n'existe pas.
//
// 0 : la page est lue à chaque visite, comme la page d'un produit. Une correction faite dans Supabase est visible
// tout de suite. Next.js exige ici une valeur écrite en toutes lettres.
export const revalidate = 0;

// Valeur factice requise par Next.js pour une route dynamique sous `output: "export"` (build:capacitor), un tableau
// vide déclenchant un bug connu (vercel/next.js#61213 et #71862). Elle n'est jamais atteinte pour de vrai : aucun
// appel réseau n'est fait pour elle.
export async function generateStaticParams() {
  return [{ slug: "placeholder" }];
}

// Une seule lecture par affichage : generateMetadata et la page partagent le même résultat.
const lire = cache(lireArticleServeur);

function donneesStructurees(a: ArticleBlog) {
  const adresse = `${URL_BASE_SITE}${adresseArticle(a.slug)}`;
  return {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: a.titre_fr,
    description: a.resume_fr,
    url: adresse,
    mainEntityOfPage: adresse,
    inLanguage: "fr",
    datePublished: a.publie_le,
    dateModified: a.modifie_le,
    ...(a.image_couverture_url ? { image: [a.image_couverture_url] } : {}),
    author: { "@type": "Organization", name: "Classinus", url: URL_BASE_SITE },
    publisher: { "@type": "Organization", name: "Classinus", url: URL_BASE_SITE },
  };
}

export async function generateMetadata({ params }: { params: { slug: string } }): Promise<Metadata> {
  if (params.slug === "placeholder") return {};
  const lecture = await lire(params.slug);
  if (lecture.etat !== "ok") return { robots: { index: false } };
  const a = lecture.article;
  const titre = `${a.titre_fr} | Classinus`;
  return {
    title: titre,
    description: a.resume_fr,
    alternates: { canonical: adresseArticle(a.slug) },
    openGraph: {
      title: titre,
      description: a.resume_fr,
      siteName: "Classinus",
      locale: "fr_FR",
      type: "article",
      publishedTime: a.publie_le,
      modifiedTime: a.modifie_le,
      ...(a.image_couverture_url ? { images: [{ url: a.image_couverture_url }] } : {}),
    },
    twitter: {
      card: a.image_couverture_url ? "summary_large_image" : "summary",
      title: titre,
      description: a.resume_fr,
      ...(a.image_couverture_url ? { images: [a.image_couverture_url] } : {}),
    },
  };
}

export default async function PageArticleBlog({ params }: { params: { slug: string } }) {
  if (params.slug === "placeholder") return null;
  const lecture = await lire(params.slug);
  if (lecture.etat === "introuvable") notFound();
  if (lecture.etat === "indisponible") redirect(ROUTES_BLOG.accueil);
  const article = lecture.article;

  // Quelques autres articles sous la page (liens internes pour Google et pour les visiteurs).
  const liste = await lireListeArticlesServeur(4);
  const autres = liste.etat === "ok" ? liste.articles.filter((a) => a.id !== article.id).slice(0, 3) : [];

  return (
    <>
      <DonneesStructurees donnees={donneesStructurees(article)} />
      <div className="mx-auto w-full max-w-2xl">
        <Link
          href={ROUTES_BLOG.accueil}
          className="inline-flex items-center gap-1 text-sm text-dj-texte-muet transition-colors hover:text-dj-texte"
        >
          <ChevronLeft size={16} aria-hidden="true" />
          Retour au blog
        </Link>

        <article className="mt-6">
          <header>
            <p className="flex items-center gap-2 text-xs text-dj-texte-muet">
              <DatePublication iso={article.publie_le} />
              <span aria-hidden="true">·</span>
              <TempsLecture texteFr={article.contenu_fr} texteEn={article.contenu_en} />
            </p>
            <h1 className="mt-3 font-display text-3xl font-bold leading-tight tracking-tight text-dj-texte md:text-4xl">
              <TexteBilingue fr={article.titre_fr} en={article.titre_en} />
            </h1>
            <p className="mt-4 text-lg leading-relaxed text-dj-texte-muet">
              <TexteBilingue fr={article.resume_fr} en={article.resume_en} />
            </p>
          </header>

          {article.image_couverture_url && (
            <div className="group mt-8 aspect-[16/9] overflow-hidden rounded-cgpt-bouton bg-dj-surface-haute">
              <ImageCouvertureArticle
                url={article.image_couverture_url}
                altFr={article.image_couverture_alt_fr || article.titre_fr}
                altEn={article.image_couverture_alt_en || article.titre_en}
                prioritaire
              />
            </div>
          )}

          <div className="mt-8">
            <MarkdownArticle markdownFr={article.contenu_fr} markdownEn={article.contenu_en} />
          </div>
        </article>
      </div>

      {autres.length > 0 && (
        <section className="mt-20 border-t border-dj-bordure pt-10">
          <h2 className="font-display text-xl font-semibold text-dj-texte">Autres articles</h2>
          <div className="mt-6 grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
            {autres.map((a, i) => (
              <CarteArticleBlog key={a.id} article={a} rang={i} niveau={3} />
            ))}
          </div>
        </section>
      )}
    </>
  );
}
