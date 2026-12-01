import type { Metadata } from "next";
import { metadonneesDecouvrir } from "@/lib/metadonneesDecouvrir";
import { MiseEnPageDecouvrirPersonnaliser } from "@/components/EnTeteDecouvrirPersonnaliser";

export const metadata: Metadata = metadonneesDecouvrir({
  title: "Skills publics Classinus : réutiliser les consignes partagées",
  description: "Explore les skills partagés par la communauté, lis tous leurs fichiers et ajoute une copie à tes skills personnels.",
});

export default function PageDecouvrirPersonnaliserSkillsPublics() {
  return (
    <MiseEnPageDecouvrirPersonnaliser>
      <h1 className="font-display text-2xl font-bold text-dj-texte">Skills publics</h1>
      <p className="mt-4 text-base leading-relaxed text-dj-texte">
        Le catalogue public rassemble des skills que d'autres utilisateurs ont choisi de partager. Un skill peut proposer une méthode de travail, une façon de présenter les explications ou des consignes utiles pour un type de tâche.
      </p>
      <section className="mt-6">
        <h2 className="font-display text-lg font-semibold text-dj-texte">Choisir un skill en connaissance de cause</h2>
        <p className="mt-2 text-sm leading-relaxed text-dj-texte-muet">Dans le catalogue, chaque skill a sa carte. Sa page montre tous ses fichiers et ses dossiers, à lire en version formatée ou brute avant de l'ajouter. Classinus place alors une copie dans tes skills personnels, que tu peux adapter. Vérifie toujours les consignes avant de les utiliser et garde celles qui correspondent à tes objectifs.</p>
      </section>
      <section className="mt-6">
        <h2 className="font-display text-lg font-semibold text-dj-texte">Publier ton propre skill</h2>
        <p className="mt-2 text-sm leading-relaxed text-dj-texte-muet">Dans le catalogue, touche Publier un de mes skills et choisis celui à partager. Tu peux aussi le publier depuis Mes skills. Il part en entier, avec ses fichiers et ses dossiers, et il lui faut une description. Tu peux le retirer à tout moment : les copies déjà ajoutées par d'autres personnes leur restent.</p>
      </section>
      <section className="mt-6">
        <h2 className="font-display text-lg font-semibold text-dj-texte">Trouver et mettre à jour avec l'IA</h2>
        <p className="mt-2 text-sm leading-relaxed text-dj-texte-muet">Dans le chat, Classinus peut chercher une skill publique pour toi et te proposer de l'ajouter, toujours avec ton accord. Si l'auteur met sa skill à jour, ta copie ne change pas toute seule : Classinus te prévient une fois et te propose de la remplacer, seulement si tu es d'accord.</p>
      </section>
    </MiseEnPageDecouvrirPersonnaliser>
  );
}
