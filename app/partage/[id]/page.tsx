import type { Metadata } from "next";
import { PagePartageVisuel } from "@/components/partage/PagePartageVisuel";
import { URL_SITE } from "@/lib/routesProfils";
import { DOMAINE_SITES, nomUtilisableEnSousDomaine } from "@/lib/nomsSitesReserves";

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
const IMAGE_PAR_DEFAUT = "/image-partage-classinus.png";

export async function generateMetadata({ params }: { params: { id: string } }): Promise<Metadata> {
  const base: Metadata = { title: "Classinus", robots: { index: false, follow: false } };
  const api = process.env.NEXT_PUBLIC_API_URL;
  if (params.id === "placeholder" || !api) return base;
  try {
    const reponse = await fetch(`${api}/api/partages-visuels/${encodeURIComponent(params.id)}/apercu`, {
      // Pas de "no-store" : il rend la page dynamique à l'exécution, ce que Next.js refuse pour une route statique
      // (generateStaticParams) et provoque une erreur 500 sur chaque lien. Une revalidation courte garde l'aperçu à jour.
      next: { revalidate: 60 },
      signal: AbortSignal.timeout(5000),
    });
    if (!reponse.ok) return base;
    const a = (await reponse.json()) as { titre: string | null; description: string | null; image: string | null; type?: string };
    const title = a.titre || "Classinus";
    const description = a.description || undefined;
    // Sans image dans le site, l'image de Classinus sert d'aperçu (un aperçu sans image est peu cliqué). Un
    // openGraph écrit ici remplace celui de la page d'accueil : l'image doit donc être redonnée.
    // Un fichier partagé a sa propre image d'aperçu (première page, type et nom), dessinée par le serveur. Les sites,
    // animations et dessins gardent l'aperçu qu'ils avaient.
    const imageFichier = a.type === "fichier" ? `${api}/api/partages-visuels/${encodeURIComponent(params.id)}/image` : null;
    const images = [
      imageFichier
        ? { url: imageFichier, width: 1200, height: 630, alt: title }
        : a.image
          ? { url: a.image, alt: title }
          : { url: IMAGE_PAR_DEFAUT, width: 1200, height: 630, alt: "Classinus" },
    ];
    // L'adresse du site (nom.classinus.com quand elle existe), pas celle de la page /partage/ qui la sert.
    const url =
      DOMAINE_SITES && nomUtilisableEnSousDomaine(params.id)
        ? `https://${params.id}.${DOMAINE_SITES}`
        : `${URL_SITE}/partage/${encodeURIComponent(params.id)}`;
    return {
      ...base,
      title,
      description,
      alternates: { canonical: url },
      openGraph: { title, description, images, type: "website", url, siteName: "Classinus" },
      twitter: { card: "summary_large_image", title, description, images: images.map((i) => i.url) },
    };
  } catch {
    return base;
  }
}

export default function PagePartage({ params }: { params: { id: string } }) {
  return <PagePartageVisuel id={params.id} />;
}
