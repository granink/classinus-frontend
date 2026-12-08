"use client";

import { useSyncExternalStore } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";
import {
  abonnerContexteAjoute,
  cleElementContexte,
  lireContexteAjoute,
  retirerDuContexte,
  type ElementContexte,
} from "@/lib/contexteAjoute";
import { COULEUR_TYPE_CONTEXTE, fondTeinte } from "@/lib/couleursContexte";
import { useLocale } from "@/lib/i18n/useLocale";
import { TEXTES_PANNEAUX_CONTEXTE } from "@/lib/textesPanneauxContexte";

// Éléments ajoutés avec le panneau "/" (refonte du 07/12/2026, demande de Bourama) : juste leur nom, en
// couleur, dans la barre de saisie elle-même. Pas de carte, pas de compteur, pas d'étiquette de type ni
// de provenance : la couleur dit le type. Ils restent pour toute la conversation (lib/contexteAjoute.ts),
// la petite croix en retire un. Rien ne s'affiche tant que rien n'est ajouté.

export function ContexteDansBarre({ className = "" }: { className?: string }) {
  const elements = useSyncExternalStore(abonnerContexteAjoute, lireContexteAjoute, lireContexteAjoute);

  return (
    <AnimatePresence initial={false}>
      {elements.length > 0 && (
        <motion.div
          key="contexte-dans-barre"
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: "auto" }}
          exit={{ opacity: 0, height: 0 }}
          transition={{ duration: 0.15, ease: "easeOut" }}
          className="overflow-hidden">
          <div className={"flex flex-wrap items-center gap-1 pb-1.5 " + className}>
            <AnimatePresence initial={false}>
              {elements.map((element) => (
                <NomColore key={cleElementContexte(element)} element={element} />
              ))}
            </AnimatePresence>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function NomColore({ element }: { element: ElementContexte }) {
  const textes = TEXTES_PANNEAUX_CONTEXTE[useLocale()];
  const couleur = COULEUR_TYPE_CONTEXTE[element.type];
  const infobulle = element.type === "ressource" && element.serveurNom ? `${element.nom} (${element.serveurNom})` : element.nom;
  return (
    <motion.span
      layout
      initial={{ opacity: 0, scale: 0.92 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.92 }}
      transition={{ duration: 0.12, ease: "easeOut" }}
      style={{ color: couleur, backgroundColor: fondTeinte(couleur) }}
      className="inline-flex max-w-full items-center gap-0.5 rounded-md py-0.5 pl-1.5 pr-0.5 text-[13px] font-medium leading-tight">
      <span className="min-w-0 truncate" title={infobulle}>
        {element.nom}
      </span>
      <button
        type="button"
        onClick={() => retirerDuContexte(cleElementContexte(element))}
        aria-label={textes.retirer(element.nom)}
        title={textes.retirer(element.nom)}
        className="flex h-5 w-5 flex-shrink-0 items-center justify-center rounded opacity-70 transition-opacity hover:opacity-100">
        <X size={12} aria-hidden />
      </button>
    </motion.span>
  );
}
