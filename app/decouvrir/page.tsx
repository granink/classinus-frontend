import Link from "next/link";
import type { Metadata } from "next";
import { metadonneesDecouvrir } from "@/lib/metadonneesDecouvrir";
import { ChevronRight } from "lucide-react";
import { SECTIONS_DECOUVRIR, type CarteDecouvrir } from "@/lib/sectionsDecouvrir";
import { QUESTIONS_DECOUVRIR_GENERAL } from "@/lib/questionsDecouvrir";
import { AccordeonQuestionsDecouvrir } from "@/components/AccordeonQuestionsDecouvrir";
import { ROUTES_DECOUVRIR } from "@/lib/routesDecouvrir";

export const metadata: Metadata = metadonneesDecouvrir({
  title: "Découvrir Classinus : modèles d'IA, agents et applications connectées",
  description:
    "Découvre la plateforme qui donne accès aux grands modèles d'IA en Afrique : agents personnalisables, connecteurs MCP, recherche, création de documents et exécution de code.",
});

const SECTIONS_PRINCIPALES = SECTIONS_DECOUVRIR.filter((section) => !section.facultatif);
const SECTIONS_FACULTATIVES = SECTIONS_DECOUVRIR.filter((section) => section.facultatif);

function ListeSections({ sections }: { sections: CarteDecouvrir[] }) {
  return (
    <ul className="mt-4 flex flex-col gap-3">
      {sections.map((section) => (
        <li key={section.slug}>
          <Link
            href={section.href}
            className="flex items-center gap-4 rounded-2xl border border-dj-bordure bg-dj-surface p-4 transition-colors hover:bg-dj-surface-haute"
          >
            {section.Icone && (
              <span className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl bg-dj-surface-haute text-dj-texte">
                <section.Icone size={20} aria-hidden="true" />
              </span>
            )}
            <span className="min-w-0 flex-1">
              <span className="block font-display text-base font-semibold text-dj-texte">{section.titre}</span>
              <span className="mt-1 block text-sm leading-relaxed text-dj-texte-muet">{section.description}</span>
            </span>
            <ChevronRight size={18} className="flex-shrink-0 text-dj-texte-muet" aria-hidden="true" />
          </Link>
        </li>
      ))}
    </ul>
  );
}

export default function PageDecouvrir() {
  return (
    <main className="mx-auto max-w-2xl">
      <header>
        <p className="text-xs font-semibold uppercase tracking-wider text-dj-texte-muet">Guide des fonctionnalités</p>
        <h1 className="mt-2 font-display text-2xl font-bold text-dj-texte">Découvrir Classinus</h1>
        <p className="mt-3 text-base leading-relaxed text-dj-texte">
          Classinus est une intelligence artificielle qui donne accès à plusieurs grands modèles d'IA en Afrique, avec des outils pour répondre, rechercher, travailler sur des documents, créer des fichiers, programmer et se connecter à tes applications. Les guides suivent l'organisation de l'application : conversation, Éditeur, Communauté, Higgsfield, Perso, Tableau de bord, Paramètres, abonnements et connexions externes. Les outils d'étude et le plugin Thonny sont facultatifs : ils ne sont pas le cœur de Classinus.
        </p>
      </header>

      <nav className="mt-8" aria-label="Sections de Classinus">
        <h2 className="font-display text-lg font-semibold text-dj-texte">Explorer les fonctionnalités</h2>
        <ListeSections sections={SECTIONS_PRINCIPALES} />
      </nav>

      <section className="mt-10" aria-labelledby="outils-facultatifs">
        <h2 id="outils-facultatifs" className="font-display text-lg font-semibold text-dj-texte">Outils facultatifs</h2>
        <p className="mt-1 text-sm leading-relaxed text-dj-texte-muet">
          Ces outils sont facultatifs. Ils ne sont pas le cœur de Classinus, qui reste une plateforme d'accès aux grands modèles d'IA et à leurs outils.
        </p>
        <ListeSections sections={SECTIONS_FACULTATIVES} />
      </section>

      <AccordeonQuestionsDecouvrir groupes={QUESTIONS_DECOUVRIR_GENERAL} />

      <p className="mt-10 text-sm leading-relaxed text-dj-texte-muet">
        Tu utilises une IA pour te renseigner ? Elle peut lire{" "}
        <a href={ROUTES_DECOUVRIR.versionTexteIA} className="underline hover:text-dj-texte">
          la version texte de cette présentation
        </a>
        . / Using an AI assistant? It can read{" "}
        <a href={ROUTES_DECOUVRIR.versionTexteIA} className="underline hover:text-dj-texte">
          the plain-text version of this overview
        </a>
        .
      </p>
    </main>
  );
}
