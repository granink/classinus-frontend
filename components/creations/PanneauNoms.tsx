"use client";

import { useEffect, useRef, useState } from "react";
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

function Champ({
  valeur,
  onChange,
  onFocus,
  onBlur,
}: {
  valeur: string;
  onChange: (v: string) => void;
  onFocus?: () => void;
  onBlur?: () => void;
}) {
  return (
    <label className="flex min-w-0 flex-1 items-center gap-2 rounded-full border border-dj-bordure bg-dj-surface px-3 py-1.5">
      <Search size={14} className="shrink-0 text-dj-texte-muet" aria-hidden />
      <input
        type="search"
        value={valeur}
        onChange={(e) => onChange(e.target.value)}
        onFocus={onFocus}
        onBlur={onBlur}
        maxLength={100}
        placeholder={texteCreations("recherche")}
        aria-label={texteCreations("recherche")}
        className="min-w-0 flex-1 bg-transparent text-base text-dj-texte outline-none placeholder:text-dj-texte-muet sm:text-sm"
      />
    </label>
  );
}

function ListeNoms({ elements, onAller }: { elements: ElementIndexCreation[]; onAller: (el: ElementIndexCreation) => void }) {
  if (elements.length === 0) return <p className="px-2 py-3 text-sm text-dj-texte-muet">{texteCreations("noms.aucun")}</p>;
  return (
    <ul className="flex flex-col">
      {elements.map((e) => (
        <li key={e.id}>
          <button
            type="button"
            onClick={() => onAller(e)}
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

// Place libre de chaque côté de la colonne de contenu (48 rem), mesurée pour de vrai : sur
// ordinateur la marge de gauche est vide, les noms y tiennent sans rien rétrécir. Quand la marge
// est trop étroite (téléphone), on garde la barre du haut avec le bouton Noms.
const MARGE_MINI = 168;
const LARGEUR_MAX = 224;

function useMarges(marque: React.RefObject<HTMLDivElement | null>) {
  const [place, setPlace] = useState(0);
  const [telephone, setTelephone] = useState(false);
  useEffect(() => {
    const el = marque.current?.parentElement;
    if (!el) return;
    const zone = (el.closest('[class*="max-w-3xl"]') as HTMLElement | null)?.parentElement ?? document.body;
    const mesurer = () => {
      setTelephone(window.innerWidth < 768);
      const a = el.getBoundingClientRect();
      const z = zone.getBoundingClientRect();
      setPlace(Math.max(0, Math.floor(Math.min(a.left - z.left, z.right - a.right))));
    };
    mesurer();
    const observateur = new ResizeObserver(mesurer);
    observateur.observe(zone);
    observateur.observe(el);
    window.addEventListener("resize", mesurer);
    return () => {
      observateur.disconnect();
      window.removeEventListener("resize", mesurer);
    };
  }, [marque]);
  return { place, telephone };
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
  onAller: (el: ElementIndexCreation) => void;
}) {
  const [ouvert, setOuvert] = useState(false);
  const marque = useRef<HTMLDivElement>(null);
  const { place, telephone } = useMarges(marque);
  const large = !telephone && place >= MARGE_MINI;
  const [listeOuverte, setListeOuverte] = useState(false);
  const largeur = Math.min(LARGEUR_MAX, place - 24);
  const visibles = noms ? filtrerNoms(noms, recherche) : [];

  return (
    <>
      <div ref={marque} aria-hidden className="pointer-events-none absolute inset-0" />
      {/* Téléphone : barre fixe en haut avec la recherche et le bouton Noms. */}
      {telephone && (
        <div className="sticky top-0 z-20 -mx-1 flex items-center gap-2 bg-dj-fond px-1 py-2">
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
      )}

      {/* Ordinateur sans assez de marge (le chat est ouvert à côté de la page, par exemple) : pas de
          bouton Noms, la liste des noms s'ouvre sous la barre de recherche dès qu'on la touche. */}
      {!telephone && !large && (
        <div className="sticky top-0 z-20 -mx-1 bg-dj-fond px-1 py-2">
          <div className="relative flex">
            <Champ
              valeur={recherche}
              onChange={onRecherche}
              onFocus={() => setListeOuverte(true)}
              onBlur={() => setListeOuverte(false)}
            />
            {noms && listeOuverte && (
              <div
                onMouseDown={(e) => e.preventDefault()}
                className="dj-scroll-isole absolute left-0 right-0 top-full mt-1 max-h-[60dvh] overflow-y-auto rounded-cgpt-carte border border-dj-bordure bg-dj-surface p-1 shadow-lg"
              >
                <ListeNoms
                  elements={visibles}
                  onAller={(el) => {
                    onAller(el);
                    (document.activeElement as HTMLElement | null)?.blur();
                  }}
                />
              </div>
            )}
          </div>
        </div>
      )}

      {/* Ordinateur : les noms dans la marge de gauche, la recherche dans celle de droite. Rien
          n'est pris à la colonne des fiches et des animations. */}
      {large && noms && (
        <div className="pointer-events-none absolute right-full top-0 mr-6 h-full" style={{ width: largeur }}>
          <div className="dj-scroll-isole pointer-events-auto sticky top-0 z-20 max-h-[calc(100dvh-6rem)] overflow-y-auto bg-dj-fond py-2">
            <ListeNoms elements={visibles} onAller={onAller} />
          </div>
        </div>
      )}
      {large && (
        <div className="pointer-events-none absolute left-full top-0 ml-6 h-full" style={{ width: largeur }}>
          <div className="pointer-events-auto sticky top-0 z-20 flex bg-dj-fond py-2">
            <Champ valeur={recherche} onChange={onRecherche} />
          </div>
        </div>
      )}

      {ouvert &&
        telephone &&
        noms &&
        typeof document !== "undefined" &&
        createPortal(
          <div className="fixed inset-0 z-[80] flex items-end bg-black/40" onMouseDown={() => setOuvert(false)}>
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
                  onAller={(el) => {
                    setOuvert(false);
                    onAller(el);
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
