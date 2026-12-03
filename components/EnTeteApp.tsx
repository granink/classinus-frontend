"use client";

import { BoutonRetour } from "./BoutonRetour";
import { BoutonInfoSection } from "./BoutonInfoSection";
import { useEnTeteApp } from "@/lib/contexteEnTete";
import { trouverRubriqueAide } from "@/lib/aideSections";
import { useModePedagogique } from "@/lib/useMasquage";

// Place réservée à droite (28/11/2026, demande de Bourama : les boutons de l'en-tête
// chevauchaient la cloche et le minuteur quand il est petit). Trois boutons fixés
// en haut à droite se tiennent au dessus de cet en-tête : la cloche (0,5 rem du
// bord, 2 rem de large), le minuteur (2,75 rem, 1,75 rem de large) et le bouton
// Découvrir (4,75 rem, 1,75 rem de large), soit 6,5 rem au total. Avant, seuls
// 5 rem étaient réservés : un titre long passait sous le bouton Découvrir. Le
// titre et les boutons de l'en-tête s'arrêtent maintenant avant ces trois boutons.
export function EnTeteApp() {
  const { titre, retour, infoId, action } = useEnTeteApp();
  const modePedagogique = useModePedagogique();
  if (!titre) return null;
  const rubrique = infoId ? trouverRubriqueAide(infoId, modePedagogique) : undefined;
  return (
    <header className={`flex h-[calc(2.5rem_+_var(--safe-top,0px))] shrink-0 items-center gap-1.5 border-b border-dj-bordure bg-dj-fond px-4 pb-1 pt-[calc(0.5rem_+_var(--safe-top,0px))] pl-8 md:pl-4 ${action ? "pr-[9.5rem]" : "pr-[7.5rem]"}`}>
      {retour && <BoutonRetour href={retour} padding="p-1" className="-ml-1" />}
      <h1 className="truncate font-display text-xl font-bold text-dj-texte">{titre}</h1>
      {rubrique && (
        <BoutonInfoSection rubriqueId={rubrique.id} texteCourt={rubrique.texteCourt} hrefEnSavoirPlus={rubrique.lienDecouvrir} />
      )}
      {action && <div className="ml-auto flex shrink-0 items-center">{action}</div>}
    </header>
  );
}
