"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { appliquerActionMarkdown, insererLienMarkdown, type SelectionTexte } from "@/lib/markdownProduit";
import { insererImageMarkdown } from "@/lib/markdownArticle";
import { BarreOutilsDescription, type BoutonBarre } from "@/components/produits/BarreOutilsDescription";
import { ChampLienDescription } from "@/components/produits/ChampLienDescription";

// Mode Markdown de la description d'un produit (30/11/2026, demande de Bourama) : le texte brut, à coller et à
// modifier. Les mêmes boutons que le mode Visuel insèrent la syntaxe autour du texte sélectionné
// (lib/markdownProduit.ts). La sélection est remise en place après chaque bouton.
// 30/11/2026 : avec `boutonImage` (éditeur d'article), un bouton Image est ajouté à la barre ; l'image est insérée sur
// sa propre ligne, à la place de la sélection.
export function ChampMarkdownDescription({ valeur, onChange, maxLength, boutonImage }: { valeur: string; onChange: (markdown: string) => void; maxLength: number; boutonImage?: (inserer: (url: string, alt: string) => void) => ReactNode }) {
  const zone = useRef<HTMLTextAreaElement>(null);
  const selectionSuivante = useRef<{ debut: number; fin: number } | null>(null);
  const selectionDuLien = useRef<{ debut: number; fin: number }>({ debut: 0, fin: 0 });
  const [lienOuvert, setLienOuvert] = useState(false);

  // Après un bouton, le nouveau texte est affiché puis la sélection est restaurée (le champ a perdu le focus au clic).
  useEffect(() => {
    const sel = selectionSuivante.current;
    if (!sel || !zone.current) return;
    selectionSuivante.current = null;
    zone.current.focus();
    zone.current.setSelectionRange(sel.debut, sel.fin);
  }, [valeur]);

  function appliquer(resultat: SelectionTexte) {
    selectionSuivante.current = { debut: resultat.debut, fin: resultat.fin };
    // Au plafond de caractères, un bouton qui ajouterait des signes est refusé plutôt que de couper le texte.
    if (resultat.texte.length > maxLength && resultat.texte.length > valeur.length) {
      selectionSuivante.current = null;
      return;
    }
    onChange(resultat.texte);
  }

  function selectionActuelle(): SelectionTexte {
    const el = zone.current;
    return { texte: valeur, debut: el?.selectionStart ?? valeur.length, fin: el?.selectionEnd ?? valeur.length };
  }

  function agir(bouton: BoutonBarre) {
    if (bouton === "lien") {
      const s = selectionActuelle();
      selectionDuLien.current = { debut: s.debut, fin: s.fin };
      setLienOuvert((o) => !o);
      return;
    }
    appliquer(appliquerActionMarkdown(selectionActuelle(), bouton));
  }

  return (
    <div>
      <BarreOutilsDescription
        onAction={agir}
        estActif={(b) => b === "lien" && lienOuvert}
        extra={boutonImage?.((url, alt) => appliquer(insererImageMarkdown(selectionActuelle(), alt, url)))}
      />
      {lienOuvert ? (
        <ChampLienDescription
          valeurInitiale=""
          onValider={(adresse) => {
            appliquer(insererLienMarkdown({ texte: valeur, ...selectionDuLien.current }, adresse));
            setLienOuvert(false);
          }}
          onFermer={() => {
            setLienOuvert(false);
            zone.current?.focus();
          }}
        />
      ) : null}
      <textarea
        ref={zone}
        value={valeur}
        maxLength={maxLength}
        rows={10}
        spellCheck={false}
        aria-label="Description en markdown"
        onChange={(e) => onChange(e.target.value)}
        className="block w-full resize-y border-t border-dj-bordure bg-transparent px-3 py-2 font-mono text-xs leading-relaxed text-dj-texte outline-none placeholder:text-dj-texte-muet"
      />
    </div>
  );
}
