import Link from "next/link";
import type { Metadata } from "next";
import { metadonneesDecouvrir } from "@/lib/metadonneesDecouvrir";
import { ChevronLeft } from "lucide-react";
import { CLASSE_BOUTON_PRIMAIRE } from "@/components/produits/champsProduit";
import { ROUTES_DECOUVRIR } from "@/lib/routesDecouvrir";
import { ROUTES_HIGGSFIELD } from "@/lib/routesHiggsfield";

// 02/12/2026, demande de Bourama : page de présentation de la section Higgsfield, qui manquait à /decouvrir
// et au fichier pour les IA. Même structure que les autres pages /decouvrir.
export const metadata: Metadata = metadonneesDecouvrir({
  title: "Générer des images et des vidéos avec Higgsfield sur Classinus",
  description:
    "Parcours le catalogue d'effets Higgsfield (Genjutsu, Viral, Soul, Marketing Studio) et lance une génération d'image ou de vidéo depuis le chat de Classinus.",
});

const FAMILLES = [
  { nom: "Genjutsu", texte: "Les effets Genjutsu Higgsfield." },
  { nom: "Viral", texte: "Les effets viraux Higgsfield." },
  { nom: "Soul", texte: "Les styles d'image Soul Higgsfield." },
  { nom: "Marketing Studio", texte: "Les presets Marketing Studio Higgsfield." },
];

export default function PageDecouvrirHiggsfield() {
  return (
    <main className="mx-auto max-w-2xl">
      <Link href={ROUTES_DECOUVRIR.accueil} className="flex items-center gap-1 text-xs font-medium text-dj-texte-muet hover:text-dj-texte hover:underline">
        <ChevronLeft size={14} />
        Découvrir Classinus
      </Link>

      <h1 className="mt-4 font-display text-2xl font-bold text-dj-texte">Génère des images et des vidéos avec Higgsfield</h1>
      <p className="mt-4 text-sm leading-relaxed text-dj-texte-muet">
        La section Higgsfield réunit un catalogue d&apos;effets pour créer des images et des vidéos. Tu parcours les effets, tu en
        choisis un, puis tu lances la génération depuis le chat.
      </p>
      <Link href={ROUTES_HIGGSFIELD.accueil} className={`mt-5 ${CLASSE_BOUTON_PRIMAIRE}`}>
        Ouvrir Higgsfield
      </Link>

      <section className="mt-8">
        <h2 className="font-display text-lg font-semibold text-dj-texte">Les familles d&apos;effets</h2>
        <ul className="mt-3 space-y-2 text-sm leading-relaxed text-dj-texte-muet">
          {FAMILLES.map((famille) => (
            <li key={famille.nom}>
              <span className="font-medium text-dj-texte">{famille.nom}</span> : {famille.texte}
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}
