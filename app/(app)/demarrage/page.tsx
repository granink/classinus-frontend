"use client";

import { ParcoursDemarrage } from "@/components/parcours/ParcoursDemarrage";
import { ReserveAuxComptes } from "@/components/ReserveAuxComptes";
import { useLocale } from "@/lib/i18n/useLocale";
import { texteParcours } from "@/lib/i18n/textesParcours";

// Parcours de démarrage (17/12/2026, demande Bourama). Réservé aux comptes : un visiteur est invité
// à s'inscrire. Atteint après l'inscription, ou depuis l'invitation affichée dans le chat.
export default function PageDemarrage() {
  useLocale();
  return (
    <div className="mx-auto w-full max-w-xl px-4 pb-10 pt-6 md:pt-10">
      <header className="mb-8 space-y-2">
        <h1 className="text-2xl font-bold text-dj-texte">{texteParcours("titre")}</h1>
        <p className="text-sm text-dj-texte-muet">{texteParcours("sousTitre")}</p>
      </header>
      <ReserveAuxComptes>
        <ParcoursDemarrage />
      </ReserveAuxComptes>
    </div>
  );
}
