import Link from "next/link";
import type { Metadata } from "next";
import { metadonneesDecouvrir } from "@/lib/metadonneesDecouvrir";
import { ChevronLeft } from "lucide-react";
import { CLASSE_BOUTON_PRIMAIRE } from "@/components/produits/champsProduit";
import { ROUTES_DECOUVRIR } from "@/lib/routesDecouvrir";
import { ROUTES_PROFILS } from "@/lib/routesProfils";

// 02/12/2026, demande de Bourama : page de présentation des profils publics (classinus.com/ton-nom), pour
// /decouvrir, /llms.txt et le plan du site. Même structure que les autres pages /decouvrir.
export const metadata: Metadata = metadonneesDecouvrir({
  title: "Créer ta page profil publique sur Classinus",
  description:
    "Crée ta page publique classinus.com/ton-nom avec ta bio, tes liens, tes contacts et tes produits. Elle n'est visible que si ton profil est public.",
});

export default function PageDecouvrirProfil() {
  return (
    <main className="mx-auto max-w-2xl">
      <Link href={ROUTES_DECOUVRIR.accueil} className="flex items-center gap-1 text-xs font-medium text-dj-texte-muet hover:text-dj-texte hover:underline">
        <ChevronLeft size={14} />
        Découvrir Classinus
      </Link>

      <h1 className="mt-4 font-display text-2xl font-bold text-dj-texte">Crée ta page profil publique</h1>
      <p className="mt-4 text-sm leading-relaxed text-dj-texte-muet">
        Rends ton profil public et Classinus te donne une page à l&apos;adresse classinus.com/ton-nom, que les moteurs de recherche
        peuvent indexer. Tu choisis ce qui s&apos;y affiche : nom, photo, bio, GitHub, LinkedIn, WhatsApp, email et tes produits.
        Tout est facultatif et seul ce que tu remplis apparaît.
      </p>
      <Link href={ROUTES_PROFILS.reglages} className={`mt-5 ${CLASSE_BOUTON_PRIMAIRE}`}>
        Ouvrir mon profil
      </Link>

      <section className="mt-8">
        <h2 className="font-display text-lg font-semibold text-dj-texte">Avoir ta page en quelques étapes</h2>
        <ol className="mt-3 list-decimal space-y-2 pl-5 text-sm leading-relaxed text-dj-texte-muet">
          <li>Ouvre ton profil dans les paramètres et rends-le public.</li>
          <li>
            Remplis ce que tu veux montrer : bio, photo, contacts. Tu peux ajouter ton GitHub en un geste : il se connecte aussi
            comme application.
          </li>
          <li>Copie l&apos;adresse de ta page et partage-la.</li>
        </ol>
      </section>

      <section className="mt-8">
        <h2 className="font-display text-lg font-semibold text-dj-texte">Ton adresse</h2>
        <p className="mt-2 text-sm leading-relaxed text-dj-texte-muet">
          L&apos;adresse suit ton nom affiché. Si tu le changes, l&apos;ancienne adresse renvoie vers la nouvelle. Si ton profil n&apos;est
          pas public, la page n&apos;existe pas.
        </p>
      </section>
    </main>
  );
}
