"use client";

import { useLayoutEffect, useRef, type RefObject } from "react";

// À l'envoi, la question monte en haut et la réponse s'écrit dessous (21/12/2026, demande de
// Bourama) : la dernière réponse réserve la hauteur restante de la liste, donc « aller en bas »
// place la question en haut. Seulement après un envoi : une ancienne conversation s'ouvre sans vide.
export function useQuestionEnHaut(
  conteneurMessagesRef: RefObject<HTMLDivElement | null>,
  messages: readonly unknown[],
  genEnCours: boolean,
  conversationId: unknown,
) {
  const questionEnHautRef = useRef(false);
  const conversationVueRef = useRef(conversationId);
  useLayoutEffect(() => {
    if (conversationVueRef.current !== conversationId) {
      if (conversationVueRef.current && !genEnCours) questionEnHautRef.current = false;
      conversationVueRef.current = conversationId;
    }
    if (messages.length === 0) questionEnHautRef.current = false;
    if (genEnCours) questionEnHautRef.current = true;
    const liste = conteneurMessagesRef.current;
    if (!liste) return;
    const ajuster = () => {
      const blocs = liste.querySelectorAll<HTMLElement>(":scope > [data-role]");
      const reponse = blocs[blocs.length - 1];
      const question = blocs[blocs.length - 2];
      const reserver = questionEnHautRef.current && reponse?.dataset.role === "assistant" && question?.dataset.role === "user";
      blocs.forEach((b) => {
        if (b !== reponse || !reserver) b.style.minHeight = "";
      });
      if (!reserver) return;
      const style = getComputedStyle(liste);
      const repere = liste.querySelector<HTMLElement>("[data-fin-messages]");
      // 40 : les deux espaces de 20 entre question, réponse et repère de fin.
      const reste =
        liste.clientHeight - parseFloat(style.paddingTop) - parseFloat(style.paddingBottom) -
        question.offsetHeight - (repere?.offsetHeight ?? 0) - 40;
      reponse.style.minHeight = `${Math.max(0, Math.floor(reste))}px`;
    };
    ajuster();
    const observateur = new ResizeObserver(ajuster);
    observateur.observe(liste);
    return () => observateur.disconnect();
  }, [messages, genEnCours, conversationId]);
}
