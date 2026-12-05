"use client";

import { CornerDownRight } from "lucide-react";
import { motion, useReducedMotion } from "framer-motion";
import { TEXTES_SUIVI } from "@/lib/suggestionsSuivi";
import { useLocale } from "@/lib/i18n/useLocale";

// Questions de suite sous la réponse de Classinus (05/12/2026). Une ligne par question, avec une flèche
// qui renvoie vers la réponse, sans cadre ni carte. Au survol (ou au focus clavier), la question s'affiche
// dans la zone de saisie, et l'ancien texte revient quand on quitte. Un clic n'envoie rien : la question est placée dans
// la zone de saisie (voir ChatIA.tsx : choisirSuggestionSuivi), la personne peut la modifier avant d'envoyer.
// Les questions viennent du bloc ```suivi du modèle, lu par lib/suggestionsSuivi.ts. Affichées seulement
// sous la dernière réponse d'un tour terminé (condition calculée dans ChatIA.tsx).

const DECALAGE_ENTREE = 0.06;

export function SuggestionsSuivi({
  questions,
  onChoisir,
  onApercu,
  onFinApercu,
}: {
  questions: string[];
  onChoisir: (question: string) => void;
  onApercu?: (question: string) => void;
  onFinApercu?: () => void;
}) {
  const locale = useLocale();
  const mouvementReduit = useReducedMotion();

  return (
    <ul aria-label={TEXTES_SUIVI[locale].liste} className="mt-3 flex flex-col">
      {questions.map((q, i) => (
        <motion.li
          key={q}
          initial={mouvementReduit ? false : { opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.28, ease: [0.25, 0.8, 0.35, 1], delay: mouvementReduit ? 0 : i * DECALAGE_ENTREE }}
        >
          <button
            type="button"
            onClick={() => onChoisir(q)}
            onMouseEnter={() => onApercu?.(q)}
            onMouseLeave={() => onFinApercu?.()}
            onFocus={() => onApercu?.(q)}
            onBlur={() => onFinApercu?.()}
            className="group flex w-full items-start gap-2.5 rounded-lg px-2 py-2.5 text-left text-sm text-dj-texte-muet transition-colors hover:bg-dj-surface-haute hover:text-dj-texte focus-visible:bg-dj-surface-haute focus-visible:text-dj-texte focus-visible:outline-none"
          >
            <CornerDownRight size={15} className="mt-0.5 shrink-0" aria-hidden />
            <span className="min-w-0 break-words">{q}</span>
          </button>
        </motion.li>
      ))}
    </ul>
  );
}
