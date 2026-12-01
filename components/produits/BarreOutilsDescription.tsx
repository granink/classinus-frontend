"use client";

import type { ReactNode } from "react";
import { Bold, Code, Heading2, Italic, Link2, List, ListOrdered, Minus, Quote, type LucideIcon } from "lucide-react";
import type { ActionMarkdown } from "@/lib/markdownProduit";

// Barre de boutons de l'éditeur de description d'un produit (30/11/2026, demande de Bourama). La même barre sert
// au mode Visuel et au mode Markdown : seul ce que fait chaque bouton change. Les boutons ne prennent pas le focus
// (onMouseDown empêché) pour que la sélection du texte reste en place. Sur téléphone, la barre défile à l'horizontale
// si elle ne tient pas. Textes en français : le traducteur global les passe en anglais (title et aria-label compris).
export type BoutonBarre = ActionMarkdown | "lien";

const BOUTONS: { id: BoutonBarre; Icone: LucideIcon; libelle: string }[] = [
  { id: "gras", Icone: Bold, libelle: "Gras" },
  { id: "italique", Icone: Italic, libelle: "Italique" },
  { id: "lien", Icone: Link2, libelle: "Lien" },
  { id: "titre", Icone: Heading2, libelle: "Titre" },
  { id: "puces", Icone: List, libelle: "Liste à puces" },
  { id: "numerotee", Icone: ListOrdered, libelle: "Liste numérotée" },
  { id: "citation", Icone: Quote, libelle: "Citation" },
  { id: "code", Icone: Code, libelle: "Code" },
  { id: "separateur", Icone: Minus, libelle: "Ligne de séparation" },
];

// 30/11/2026 : `extra` ajoute un bouton en fin de barre (le bouton Image de l'éditeur d'article).
export function BarreOutilsDescription({ onAction, estActif, extra }: { onAction: (b: BoutonBarre) => void; estActif?: (b: BoutonBarre) => boolean; extra?: ReactNode }) {
  return (
    <div role="toolbar" aria-label="Mise en forme" className="flex items-center gap-0.5 overflow-x-auto px-1.5 py-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
      {BOUTONS.map(({ id, Icone, libelle }) => {
        const actif = estActif?.(id) ?? false;
        return (
          <button
            key={id}
            type="button"
            title={libelle}
            aria-label={libelle}
            aria-pressed={estActif ? actif : undefined}
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => onAction(id)}
            className={`inline-flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-md transition-colors duration-200 sm:h-8 sm:w-8 ${
              actif ? "bg-dj-surface-haute text-dj-texte" : "text-dj-texte-muet hover:bg-dj-surface-haute hover:text-dj-texte"
            }`}
          >
            <Icone size={16} strokeWidth={2.25} aria-hidden />
          </button>
        );
      })}
      {extra}
    </div>
  );
}
