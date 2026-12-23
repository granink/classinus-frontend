"use client";

import { useContext } from "react";
import { useTheme } from "@/lib/useTheme";
import { ContexteSourcesConversation } from "./ContexteSourcesConversation";

// Une image de Documentation écrite par Classinus dans sa réponse suit le thème (22/12/2026, demande de Bourama) :
// l'IA écrit l'adresse claire, on affiche la sombre en thème sombre. Les autres images ne changent pas.
export function useImagesSelonTheme(): (src: string) => string {
  const { resolu } = useTheme();
  const sources = useContext(ContexteSourcesConversation);
  return (src) => (resolu === "sombre" && sources.find((s) => s.image === src)?.image_sombre) || src;
}
