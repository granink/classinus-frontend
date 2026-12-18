"use client";

import type { CSSProperties } from "react";

// Icône de la recherche approfondie (18/12/2026, demande de Bourama) : un globe avec une loupe posée
// dessus, la même partout (menu +, barre de saisie, bulle du message, ligne d'outil). Tant que l'outil
// tourne (enCours), la loupe se promène sur le globe : voir dj-loupe-promenade dans app/globals.css.
// Même forme de props que les icônes lucide (size, className, style) pour se glisser à leur place.
type Props = {
  size?: number | string;
  className?: string;
  style?: CSSProperties;
  enCours?: boolean;
  strokeWidth?: number | string;
  "aria-hidden"?: boolean | "true" | "false";
};

export function IconeRechercheApprofondie({ size = 16, className, style, enCours = false, strokeWidth = 2, ...reste }: Props) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden={reste["aria-hidden"] ?? true}
      className={className}
      style={style}
    >
      <circle cx="10" cy="10" r="8" />
      <path d="M2 10h16" />
      <ellipse cx="10" cy="10" rx="3.5" ry="8" />
      <g className={enCours ? "dj-loupe-promenade" : undefined}>
        <circle cx="16" cy="16" r="4" />
        <path d="M19 19l3 3" />
      </g>
    </svg>
  );
}
