import Link from "next/link";
import type { Metadata } from "next";
import { metadonneesDecouvrir } from "@/lib/metadonneesDecouvrir";
import { ChevronLeft } from "lucide-react";
import { DonneesStructurees } from "@/components/DonneesStructurees";
import { ListeQuestionsReponses, donneesFaq } from "@/components/PageUsageDecouvrir";
import { CLASSE_BOUTON_PRIMAIRE } from "@/components/produits/champsProduit";
import { ROUTES_DECOUVRIR } from "@/lib/routesDecouvrir";
import { ROUTES_PRODUITS } from "@/lib/routesProduits";
import { QUESTIONS_PRODUITS } from "@/lib/questionsDecouvrir";

// 28/11/2026, demande de Bourama : page de présentation de la section Produits (publier un site, une appli
// ou une plateforme). Même structure que les autres pages /decouvrir, questions et réponses lisibles par les IA.
export const metadata: Metadata = metadonneesDecouvrir({
  title: "Publier ton site, ton appli ou ta plateforme sur Classinus",
  description:
    "Présente ton produit à la communauté : une page publique avec images, description et lien, indexée par les moteurs de recherche. Gratuit, publié tout de suite.",
});

export default function PageDecouvrirProduits() {
  return (
    <main className="mx-auto max-w-2xl">
      <DonneesStructurees donnees={donneesFaq(QUESTIONS_PRODUITS)} />

      <Link href={ROUTES_DECOUVRIR.accueil} className="flex items-center gap-1 text-xs font-medium text-dj-texte-muet hover:text-dj-texte hover:underline">
        <ChevronLeft size={14} />
        Découvrir Classinus
      </Link>

      <h1 className="mt-4 font-display text-2xl font-bold text-dj-texte">Publie ton produit sur Classinus</h1>
      <p className="mt-4 text-sm leading-relaxed text-dj-texte-muet">
        La section Produits réunit les sites, les applis et les plateformes publiés par la communauté. Chaque produit a sa page
        publique avec des images, une description et un lien pour le visiter. Tu peux publier le tien gratuitement : il est en
        ligne tout de suite.
      </p>
      <Link href={ROUTES_PRODUITS.accueil} className={`mt-5 ${CLASSE_BOUTON_PRIMAIRE}`}>
        Ouvrir Produits
      </Link>

      <section className="mt-8">
        <h2 className="font-display text-lg font-semibold text-dj-texte">Publier en quelques minutes</h2>
        <ol className="mt-3 list-decimal space-y-2 pl-5 text-sm leading-relaxed text-dj-texte-muet">
          <li>Ouvre Perso, puis Produits, et choisis Publier un produit.</li>
          <li>Donne un nom, une accroche, un type (site, application ou plateforme) et l&apos;adresse de ton produit.</li>
          <li>Ajoute des images : les tiennes, ou une capture automatique de ton site.</li>
          <li>Vérifie l&apos;aperçu de la carte, puis publie.</li>
        </ol>
      </section>

      <section className="mt-8">
        <h2 className="font-display text-lg font-semibold text-dj-texte">Découvrir les produits des autres</h2>
        <p className="mt-2 text-sm leading-relaxed text-dj-texte-muet">
          La liste se parcourt sans compte. Cherche un nom, filtre par type, trie par étoiles, visites ou commentaires, puis ouvre une page
          pour voir la galerie d&apos;images, commenter et visiter le produit. Pour voir la liste, ouvre{" "}
          <Link href={ROUTES_PRODUITS.accueil} className="font-medium text-dj-texte underline underline-offset-4">
            les produits publiés
          </Link>
          .
        </p>
      </section>

      <ListeQuestionsReponses questions={QUESTIONS_PRODUITS} />
    </main>
  );
}
