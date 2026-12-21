"use client";

import { useState } from "react";
import { createPortal } from "react-dom";
import { ListTree, Search, X } from "lucide-react";
import type { ElementIndexCreation } from "@/lib/apiCreations";
import { dateCreation, texteCreations } from "@/lib/i18n/textesCreations";
import { sansAccents } from "./sansAccents";

// Barre de recherche et colonne des noms de Mes créations (21/12/2026, demande de Bourama).
// Ordinateur : la barre de recherche est à droite, tout en haut, et reste visible pendant le
// défilement, avec les noms dessous ; un clic sur un nom amène à la création.
// Téléphone : la barre reste en haut, et un bouton « Noms » ouvre la liste des noms dans un
// panneau, sans réduire les fiches ni les animations.
// noms : null pour l'onglet Sites, qui n'a que la recherche.

function Champ({ valeur, onChange }: { valeur: string; onChange: (v: string) => void }) {
  return (
    <label className="flex min-w-0 flex-1 items-center gap-2 rounded-full border border-dj-bordure bg-dj-surface px-3 py-1.5">
      <Search size={14} className="shrink-0 text-dj-texte-muet" aria-hidden />
      <input
        type="search"
        value={valeur}
        onChange={(e) => onChange(e.target.value)}
        maxLength={100}
        placeholder={texteCreations("recherche")}
        aria-label={texteCreations("recherche")}
        className="min-w-0 flex-1 bg-transparent text-base text-dj-texte outline-none placeholder:text-dj-texte-muet sm:text-sm"
      />
    </label>
  );
}

function ListeNoms({ elements, onAller }: { elements: ElementIndexCreation[]; onAller: (id: string) => void }) {
  if (elements.length === 0) return <p className="px-2 py-3 text-sm text-dj-texte-muet">{texteCreations("noms.aucun")}</p>;
  return (
    <ul className="flex flex-col">
      {elements.map((e) => (
        <li key={e.id}>
          <button
            type="button"
            onClick={() => onAller(e.id)}
            className="block w-full rounded-lg px-2 py-2 text-left transition-colors hover:bg-dj-surface-haute"
          >
            <span className="block truncate text-sm text-dj-texte">{e.titre || texteCreations("noms.sansTitre")}</span>
            <span className="block text-xs text-dj-texte-muet">{dateCreation(e.created_at)}</span>
          </button>
        </li>
      ))}
    </ul>
  );
}

export function filtrerNoms(noms: ElementIndexCreation[], recherche: string): ElementIndexCreation[] {
  const mots = sansAccents(recherche).split(" ").filter(Boolean);
  if (mots.length === 0) return noms;
  return noms.filter((e) => {
    const cible = sansAccents(`${e.titre || ""}`);
    return mots.every((m) => cible.includes(m));
  });
}

export function PanneauNoms({
  noms,
  recherche,
  onRecherche,
  onAller,
}: {
  noms: ElementIndexCreation[] | null;
  recherche: string;
  onRecherche: (v: string) => void;
  onAller: (id: string) => void;
}) {
  const [ouvert, setOuvert] = useState(false);
  const visibles = noms ? filtrerNoms(noms, recherche) : [];

  return (
    <>
      {/* Téléphone : barre fixe en haut avec le bouton Noms. */}
      <div className="sticky top-0 z-20 -mx-1 flex items-center gap-2 bg-dj-fond px-1 py-2 lg:hidden">
        <Champ valeur={recherche} onChange={onRecherche} />
        {noms && (
          <button
            type="button"
            onClick={() => setOuvert(true)}
            className="flex shrink-0 items-center gap-1.5 rounded-full border border-dj-bordure px-3 py-1.5 text-sm text-dj-texte transition-colors hover:bg-dj-surface-haute"
          >
            <ListTree size={14} aria-hidden />
            {texteCreations("noms.bouton")}
          </button>
        )}
      </div>

      {/* Ordinateur : colonne de droite, recherche en haut, noms dessous. */}
      <div className="hidden lg:sticky lg:top-0 lg:z-20 lg:flex lg:max-h-[calc(100dvh-6rem)] lg:flex-col lg:gap-2 lg:self-start lg:bg-dj-fond lg:py-2">
        <Champ valeur={recherche} onChange={onRecherche} />
        {noms && (
          <div className="dj-scroll-isole min-h-0 flex-1 overflow-y-auto">
            <ListeNoms elements={visibles} onAller={onAller} />
          </div>
        )}
      </div>

      {ouvert &&
        noms &&
        typeof document !== "undefined" &&
        createPortal(
          <div className="fixed inset-0 z-[80] flex items-end bg-black/40 lg:hidden" onMouseDown={() => setOuvert(false)}>
            <div
              role="dialog"
              aria-label={texteCreations("noms.titre")}
              onMouseDown={(e) => e.stopPropagation()}
              className="flex max-h-[75dvh] w-full flex-col rounded-t-2xl border-t border-dj-bordure bg-dj-surface pb-[env(safe-area-inset-bottom)]"
            >
              <div className="flex items-center justify-between px-4 py-3">
                <span className="text-sm font-semibold text-dj-texte">{texteCreations("noms.titre")}</span>
                <button
                  type="button"
                  onClick={() => setOuvert(false)}
                  aria-label={texteCreations("noms.fermer")}
                  className="rounded-md p-1 text-dj-texte-muet transition-colors hover:bg-dj-surface-haute hover:text-dj-texte"
                >
                  <X size={16} />
                </button>
              </div>
              <div className="min-h-0 flex-1 overflow-y-auto px-2 pb-3">
                <ListeNoms
                  elements={visibles}
                  onAller={(id) => {
                    setOuvert(false);
                    onAller(id);
                  }}
                />
              </div>
            </div>
          </div>,
          document.body,
        )}
    </>
  );
}
