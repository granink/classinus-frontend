import type { Metadata } from "next";
import { PagePartageVisuel } from "@/components/partage/PagePartageVisuel";

// 04/12/2026, demande de Bourama : page publique d'un visuel partagé par lien (widget, animation ou dessin svg),
// ouverte par n'importe qui, sans compte. Le contenu est écrit par des personnes : la page n'est jamais indexée
// (ni ici, ni dans robots.txt, ni côté API).
//
// Le visuel est lu et affiché dans le navigateur, avec les mêmes composants que le chat (dont l'iframe isolée des
// widgets, qui n'a accès au compte de personne). Cette page ne donne que le code du visuel, jamais la conversation
// ni le propriétaire.
//
// generateStaticParams renvoie une adresse factice : requis par Next.js pour une route dynamique sous
// `output: "export"` (build:capacitor), un tableau vide déclenchant un bug connu (vercel/next.js#61213 et #71862).
export async function generateStaticParams() {
  return [{ id: "placeholder" }];
}

// Aperçu du lien dans les messageries et réseaux (18/12/2026) : titre, description et image du site. La page reste
// cachée des moteurs de recherche. Aucun appel à la construction statique (adresse factice).
export async function generateMetadata({ params }: { params: { id: string } }): Promise<Metadata> {
  const base: Metadata = { title: "Classinus", robots: { index: false, follow: false } };
  const api = process.env.NEXT_PUBLIC_API_URL;
  if (params.id === "placeholder" || !api) return base;
  try {
    const reponse = await fetch(`${api}/api/partages-visuels/${encodeURIComponent(params.id)}/apercu`, {
      // Pas de "no-store" : il rend la page dynamique à l'exécution, ce que Next.js refuse pour une route statique
      // (generateStaticParams) et provoque une erreur 500 sur chaque lien. Une revalidation courte garde l'aperçu à jour.
      next: { revalidate: 60 },
      signal: AbortSignal.timeout(3000),
    });
    if (!reponse.ok) return base;
    const a = (await reponse.json()) as { titre: string | null; description: string | null; image: string | null };
    const title = a.titre || "Classinus";
    const description = a.description || undefined;
    const images = a.image ? [a.image] : undefined;
    return {
      ...base,
      title,
      description,
      openGraph: { title, description, images, type: "website", url: `/partage/${encodeURIComponent(params.id)}` },
      twitter: { card: images ? "summary_large_image" : "summary", title, description, images },
    };
  } catch {
    return base;
  }
}

export default function PagePartage({ params }: { params: { id: string } }) {
  return <PagePartageVisuel id={params.id} />;
}
