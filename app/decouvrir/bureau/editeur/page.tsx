import type { Metadata } from "next";
import { metadonneesDecouvrir } from "@/lib/metadonneesDecouvrir";
import { MiseEnPageDecouvrirBureau } from "@/components/EnTeteDecouvrirBureau";

export const metadata: Metadata = metadonneesDecouvrir({
  title: "Éditeur de code Classinus : écrire, exécuter et enregistrer du code",
  description: "Écris du code dans plusieurs langages, exécute Python, ouvre et enregistre tes fichiers dans ta bibliothèque et demande de l'aide à Classinus dans le chat.",
});

export default function PageDecouvrirBureauEditeur() {
  return (
    <MiseEnPageDecouvrirBureau>
      <h1 className="font-display text-2xl font-bold text-dj-texte">Éditeur de code</h1>
      <p className="mt-4 text-base leading-relaxed text-dj-texte">
        L'éditeur de Classinus te permet d'écrire et de modifier du code dans un espace dédié. Tu peux travailler dans plusieurs langages, mais le bouton Exécuter prend actuellement en charge Python uniquement.
      </p>
      <section className="mt-6">
        <h2 className="font-display text-lg font-semibold text-dj-texte">Ouvrir et enregistrer tes fichiers</h2>
        <p className="mt-2 text-sm leading-relaxed text-dj-texte-muet">Le menu à trois points regroupe les commandes Ouvrir, Enregistrer et Vers le chat. Ouvrir et Enregistrer utilisent ta bibliothèque personnelle : tu peux sélectionner un fichier existant ou enregistrer le code sous un nom et, si tu le souhaites, dans un dossier. Vers le chat transmet le code à une conversation pour que tu puisses poser une question à son sujet.</p>
      </section>
      <section className="mt-6">
        <h2 className="font-display text-lg font-semibold text-dj-texte">Travailler avec Classinus dans le chat</h2>
        <p className="mt-2 text-sm leading-relaxed text-dj-texte-muet">Tant que l'éditeur est ouvert, Classinus voit le code affiché dans le chat : il peut l'expliquer, te montrer des lignes et écrire des modifications directement dans l'éditeur, sans rien activer. Relis les changements avant de les conserver : tu peux annuler une insertion avec Ctrl+Z (ou Cmd+Z sur Mac).</p>
      </section>
    </MiseEnPageDecouvrirBureau>
  );
}
