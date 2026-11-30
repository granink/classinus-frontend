import Link from "next/link";
import type { Metadata } from "next";
import { ChevronLeft } from "lucide-react";
import { DonneesStructurees } from "@/components/DonneesStructurees";
import { ListeQuestionsReponses, donneesFaq } from "@/components/PageUsageDecouvrir";
import { CLASSE_BOUTON_PRIMAIRE } from "@/components/produits/champsProduit";
import { ROUTES_DECOUVRIR } from "@/lib/routesDecouvrir";
import { ROUTES_PRODUITS } from "@/lib/routesProduits";
import type { QuestionReponse } from "@/lib/usagesDecouvrir";

// 28/11/2026, demande de Bourama : page de présentation de la section Produits (publier un site, une appli
// ou une plateforme). Même structure que les autres pages /decouvrir, questions et réponses lisibles par les IA.
export const metadata: Metadata = {
  title: "Publier ton site, ton appli ou ta plateforme sur Classinus",
  description:
    "Présente ton produit à la communauté : une page publique avec images, description et lien, indexée par les moteurs de recherche. Gratuit, publié tout de suite.",
};

const QUESTIONS_PRODUITS: QuestionReponse[] = [
  {
    question: "Qui peut publier un produit sur Classinus ?",
    reponse:
      "Toute personne connectée à un compte Classinus. Le produit est publié tout de suite, sans validation préalable. Un compte peut publier jusqu'à 20 produits.",
  },
  {
    question: "Quels produits puis-je publier ?",
    reponse:
      "Un site web, une application ou une plateforme. Tu renseignes le nom, une accroche, une description, l'adresse du produit, jusqu'à 5 étiquettes, un logo facultatif et jusqu'à 8 images. Le logo et l'image de partage de ton site sont récupérés tout seuls, et tu peux toujours les changer.",
  },
  {
    question: "Comment ajouter des images à mon produit ?",
    reponse:
      "De deux façons, qui se combinent : envoie tes propres images (8 Mo maximum chacune), ou lance la capture automatique de ton site, qui prend une image en version ordinateur et une en version téléphone à partir de son adresse.",
  },
  {
    question: "Mon produit apparaît-il sur Google ?",
    reponse:
      "Chaque produit a sa propre page publique, lisible par les moteurs de recherche et les IA, avec son nom, sa description et ses images. Le lien vers ton site est marqué pour ne pas servir au référencement, comme tout contenu écrit par les utilisateurs. L'apparition dans les résultats dépend ensuite de chaque moteur de recherche.",
  },
  {
    question: "Mon nom est-il affiché sur la page du produit ?",
    reponse: "Oui, le nom de ton profil est affiché comme créateur du produit, car tous les profils Classinus sont publics.",
  },
  {
    question: "Comment la communauté peut-elle réagir à un produit ?",
    reponse:
      "Avec un compte, chacun peut mettre une étoile (une seule par personne, qu'on peut retirer), partager le produit et laisser un commentaire. Les autres membres peuvent aimer ou ne pas aimer un commentaire. Le créateur peut aussi réagir sur son propre produit.",
  },
  {
    question: "Comment trier les produits ?",
    reponse:
      "La liste est triée par défaut du plus récent au plus ancien. Des onglets permettent de la trier par produits les plus likés (le plus d'étoiles), les plus visités ou les plus commentés.",
  },
  {
    question: "Comment sont comptées les visites ?",
    reponse:
      "Une visite est comptée à chaque clic sur le bouton Visiter de la page du produit. Les compteurs d'étoiles, de commentaires et de visites sont visibles sur chaque ligne de la liste.",
  },
  {
    question: "Puis-je modifier ou supprimer mon produit ?",
    reponse:
      "Oui, à tout moment depuis Perso, puis Produits. La suppression retire aussitôt la page publique. Si tu supprimes ton compte, tes produits sont supprimés avec lui.",
  },
  {
    question: "Que faire si un produit publié pose problème ?",
    reponse:
      "Chaque page produit a un bouton Signaler, accessible sans compte, et chaque commentaire peut aussi être signalé. Un administrateur examine le signalement et peut retirer le produit ou le commentaire.",
  },
];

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
