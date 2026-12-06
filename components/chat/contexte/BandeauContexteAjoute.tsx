"use client";

import { useState, useSyncExternalStore } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronDown, FileSearch, FileText, Plug, Sparkles, X, type LucideIcon } from "lucide-react";
import {
  abonnerContexteAjoute,
  cleElementContexte,
  lireContexteAjoute,
  retirerDuContexte,
  type ElementContexte,
  type TypeElementContexte,
} from "@/lib/contexteAjoute";
import { useLocale } from "@/lib/i18n/useLocale";
import { TEXTES_PANNEAUX_CONTEXTE, type TextesPanneauxContexte } from "@/lib/textesPanneauxContexte";

// Éléments ajoutés au message avec le panneau "/" (05/12/2026, demande de Bourama), juste au-dessus de la
// barre de saisie. Rien ne s'affiche tant que rien n'est ajouté. Sans cadre ni carte : chaque type a sa
// ligne, chaque élément est une puce qu'on retire d'un clic. La liste se replie pour laisser la place au
// message. Les éléments valent pour le message en cours et sont vidés à l'envoi.

const ICONES: Record<TypeElementContexte, LucideIcon> = {
  skill: Sparkles,
  connecteur: Plug,
  fichier: FileText,
  ressource: FileSearch,
};

const ORDRE_TYPES: TypeElementContexte[] = ["skill", "connecteur", "fichier", "ressource"];

function libelleType(type: TypeElementContexte, textes: TextesPanneauxContexte): string {
  switch (type) {
    case "skill":
      return textes.sectionSkills;
    case "connecteur":
      return textes.sectionConnecteurs;
    case "fichier":
      return textes.sectionBibliotheque;
    case "ressource":
      return textes.sectionRessources;
  }
}

export function BandeauContexteAjoute() {
  const elements = useSyncExternalStore(abonnerContexteAjoute, lireContexteAjoute, lireContexteAjoute);
  const textes = TEXTES_PANNEAUX_CONTEXTE[useLocale()];
  const [replie, setReplie] = useState(false);

  const groupes = ORDRE_TYPES.map((type) => ({ type, liste: elements.filter((e) => e.type === type) })).filter((g) => g.liste.length > 0);

  return (
    <AnimatePresence initial={false}>
      {elements.length > 0 && (
        <motion.div
          key="bandeau-contexte"
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: "auto" }}
          exit={{ opacity: 0, height: 0 }}
          transition={{ duration: 0.2, ease: "easeOut" }}
          className="overflow-hidden">
          <div className="mb-2 px-1">
            <button
              type="button"
              onClick={() => setReplie((v) => !v)}
              aria-expanded={!replie}
              aria-label={replie ? textes.deplier : textes.replier}
              className="flex items-center gap-1 rounded-lg py-0.5 text-[12px] font-medium text-dj-texte-muet transition-colors hover:text-dj-texte">
              <span>{textes.elementsAjoutes(elements.length)}</span>
              <ChevronDown size={13} aria-hidden className={"transition-transform duration-200 " + (replie ? "-rotate-90" : "")} />
            </button>

            <AnimatePresence initial={false}>
              {!replie && (
                <motion.div
                  key="liste-contexte"
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.18, ease: "easeOut" }}
                  className="overflow-hidden">
                  <div className="space-y-1.5 pt-1.5">
                    {groupes.map(({ type, liste }) => (
                      <div key={type} className="flex items-start gap-2">
                        <span className="w-[5.5rem] flex-shrink-0 truncate pt-1 text-[11px] uppercase tracking-wide text-dj-texte-muet">
                          {libelleType(type, textes)}
                        </span>
                        <div className="flex min-w-0 flex-1 flex-wrap gap-1.5">
                          <AnimatePresence initial={false}>
                            {liste.map((element) => (
                              <Puce key={cleElementContexte(element)} element={element} textes={textes} />
                            ))}
                          </AnimatePresence>
                        </div>
                      </div>
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function Puce({ element, textes }: { element: ElementContexte; textes: TextesPanneauxContexte }) {
  const Icone = ICONES[element.type];
  return (
    <motion.span
      layout
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9 }}
      transition={{ duration: 0.15, ease: "easeOut" }}
      className="inline-flex max-w-full items-center gap-1.5 rounded-full bg-dj-surface-haute py-1 pl-2.5 pr-1 text-[12px] text-dj-texte">
      <Icone size={13} className="flex-shrink-0 text-dj-texte-muet" aria-hidden />
      <span className="min-w-0 truncate" title={element.type === "ressource" && element.serveurNom ? `${element.nom} (${element.serveurNom})` : element.nom}>
        {element.nom}
      </span>
      <button
        type="button"
        onClick={() => retirerDuContexte(cleElementContexte(element))}
        aria-label={textes.retirer(element.nom)}
        title={textes.retirer(element.nom)}
        className="flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full text-dj-texte-muet transition-colors hover:bg-dj-surface hover:text-dj-texte">
        <X size={12} aria-hidden />
      </button>
    </motion.span>
  );
}
