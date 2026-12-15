"use client";

import { useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import type { EffortReflexion } from "./barre/reglagesReponse";

// Curseur d'effort de réflexion (16/12/2026, demande de Bourama : remplace la rangée de boutons en haut du
// panneau du sélecteur de modèle, comme le curseur de Perplexity). Une ligne avec un cran par niveau du modèle,
// une poignée qu'on attrape et qu'on glisse, et le nom du niveau choisi écrit en clair au dessus pour savoir
// toujours où on en est. Tous les mots viennent du parent (donc de Supabase), rien n'est écrit ici.

// Rayon de la poignée en pixels : la ligne est rentrée d'autant de chaque côté pour que la poignée reste
// entièrement visible aux deux bouts.
const RAYON_POIGNEE = 9;

type Props = {
  efforts: EffortReflexion[];
  actif: EffortReflexion;
  libelle: (niveau: EffortReflexion) => string;
  titre: string;
  onChoisir: (niveau: EffortReflexion) => void;
};

export function CurseurEffort({ efforts, actif, libelle, titre, onChoisir }: Props) {
  const pisteRef = useRef<HTMLDivElement>(null);
  const [glisse, setGlisse] = useState(false);

  const nombre = efforts.length;
  const indexActif = Math.max(0, efforts.indexOf(actif));
  const ratio = (index: number) => (nombre > 1 ? index / (nombre - 1) : 0);
  const gauche = (index: number) => `calc(${RAYON_POIGNEE}px + (100% - ${RAYON_POIGNEE * 2}px) * ${ratio(index)})`;

  // Seul un niveau : rien à glisser, on montre juste son nom.
  if (nombre < 2) {
    return <p className="px-1 text-sm font-medium text-dj-texte">{libelle(actif)}</p>;
  }

  function indexPlusProche(clientX: number): number {
    const piste = pisteRef.current;
    if (!piste) return indexActif;
    const rect = piste.getBoundingClientRect();
    const utile = rect.width - RAYON_POIGNEE * 2;
    if (utile <= 0) return indexActif;
    const position = Math.min(1, Math.max(0, (clientX - rect.left - RAYON_POIGNEE) / utile));
    return Math.round(position * (nombre - 1));
  }

  function choisirIndex(index: number) {
    if (index !== indexActif) onChoisir(efforts[index]);
  }

  function auDebut(e: PointerEvent<HTMLDivElement>) {
    e.currentTarget.setPointerCapture(e.pointerId);
    setGlisse(true);
    choisirIndex(indexPlusProche(e.clientX));
  }

  function enDeplacement(e: PointerEvent<HTMLDivElement>) {
    if (!glisse) return;
    choisirIndex(indexPlusProche(e.clientX));
  }

  function alaFin(e: PointerEvent<HTMLDivElement>) {
    if (e.currentTarget.hasPointerCapture(e.pointerId)) e.currentTarget.releasePointerCapture(e.pointerId);
    setGlisse(false);
  }

  function auClavier(e: KeyboardEvent<HTMLDivElement>) {
    let cible: number | null = null;
    if (e.key === "ArrowRight" || e.key === "ArrowUp") cible = Math.min(nombre - 1, indexActif + 1);
    else if (e.key === "ArrowLeft" || e.key === "ArrowDown") cible = Math.max(0, indexActif - 1);
    else if (e.key === "Home") cible = 0;
    else if (e.key === "End") cible = nombre - 1;
    if (cible === null) return;
    e.preventDefault();
    choisirIndex(cible);
  }

  return (
    <div className="px-1">
      {/* Le niveau choisi, toujours écrit : c'est lui qui dit où on en est. */}
      <p aria-hidden="true" className="mb-0.5 text-sm font-medium text-dj-texte">
        {libelle(actif)}
      </p>

      <div
        ref={pisteRef}
        role="slider"
        tabIndex={0}
        aria-label={titre}
        aria-orientation="horizontal"
        aria-valuemin={0}
        aria-valuemax={nombre - 1}
        aria-valuenow={indexActif}
        aria-valuetext={libelle(actif)}
        onPointerDown={auDebut}
        onPointerMove={enDeplacement}
        onPointerUp={alaFin}
        onPointerCancel={alaFin}
        onKeyDown={auClavier}
        className="relative h-7 w-full cursor-pointer touch-none select-none rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-dj-bordure-forte"
      >
        {/* La ligne, puis la partie déjà parcourue en couleur. */}
        <span
          aria-hidden="true"
          className="absolute top-1/2 h-1 -translate-y-1/2 rounded-full bg-dj-surface-haute"
          style={{ left: RAYON_POIGNEE, right: RAYON_POIGNEE }}
        />
        <span
          aria-hidden="true"
          className={
            "absolute top-1/2 h-1 -translate-y-1/2 rounded-full bg-dj-accent-1 motion-reduce:transition-none " +
            (glisse ? "" : "transition-[width] duration-200 ease-out")
          }
          style={{ left: RAYON_POIGNEE, width: `calc((100% - ${RAYON_POIGNEE * 2}px) * ${ratio(indexActif)})` }}
        />

        {/* Un petit point par niveau, la poignée passe dessus. */}
        {efforts.map((niveau, i) => (
          <span
            key={niveau}
            aria-hidden="true"
            className={
              "absolute top-1/2 h-1.5 w-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full " +
              (i <= indexActif ? "bg-dj-accent-1" : "bg-dj-bordure-forte")
            }
            style={{ left: gauche(i) }}
          />
        ))}

        <span
          aria-hidden="true"
          className={
            "absolute top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-dj-accent-1 bg-dj-surface shadow-md motion-reduce:transition-none " +
            (glisse ? "scale-110" : "transition-[left,transform] duration-200 ease-out")
          }
          style={{ left: gauche(indexActif), width: RAYON_POIGNEE * 2, height: RAYON_POIGNEE * 2 }}
        />
      </div>

      {/* Les deux bouts : le niveau le plus bas à gauche, le plus haut à droite. */}
      <div aria-hidden="true" className="mt-0.5 flex items-center justify-between text-[11px] text-dj-texte-muet">
        <span className="truncate">{libelle(efforts[0])}</span>
        <span className="truncate">{libelle(efforts[nombre - 1])}</span>
      </div>
    </div>
  );
}
