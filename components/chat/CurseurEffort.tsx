"use client";

import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import type { EffortReflexion } from "./barre/reglagesReponse";

// Curseur d'effort de réflexion en forme de tuyau (18/12/2026, demande de Bourama). Un tuyau arrondi se
// remplit comme un liquide quand on tire la poignée au bout. La poignée se déplace librement sous le doigt,
// puis se cale d'elle même sur le niveau le plus proche au relâchement. Plus le liquide avance, plus de petits
// points blancs naissent au bout du liquide. Aucun texte ici : le niveau choisi est déjà écrit devant le nom du
// modèle dans le bouton du sélecteur. Le nom accessible vient du parent (donc de Supabase), rien n'est écrit ici.

// Rayon de la poignée en pixels : le centre de la poignée reste entre RAYON et (largeur moins RAYON), pour
// qu'elle soit entièrement visible aux deux bouts.
const RAYON = 14;
const HAUTEUR = 32;

type Props = {
  efforts: EffortReflexion[];
  actif: EffortReflexion;
  libelle: (niveau: EffortReflexion) => string;
  titre: string;
  onChoisir: (niveau: EffortReflexion) => void;
};

export function CurseurEffort({ efforts, actif, libelle, titre, onChoisir }: Props) {
  const pisteRef = useRef<HTMLDivElement>(null);
  const calquePointsRef = useRef<HTMLDivElement>(null);
  const poigneeRef = useRef<HTMLDivElement>(null);
  // Position libre (0 à 1) pendant qu'on tire. null : on est au repos, la poignée est sur le niveau choisi.
  const [libre, setLibre] = useState<number | null>(null);

  const nombre = efforts.length;
  const indexActif = Math.max(0, efforts.indexOf(actif));
  const ratioCran = (index: number) => (nombre > 1 ? index / (nombre - 1) : 0);
  const ratio = libre ?? ratioCran(indexActif);
  const enTirant = libre !== null;
  const positionCss = (r: number) => `calc(${RAYON}px + (100% - ${RAYON * 2}px) * ${r})`;

  // Petits points blancs au bout du liquide. Leur nombre, leur taille et leur étalement grandissent avec le
  // remplissage. Aucun point si l'appareil demande moins de mouvement.
  useEffect(() => {
    if (typeof window === "undefined") return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    const id = window.setInterval(() => {
      const piste = pisteRef.current;
      const calque = calquePointsRef.current;
      const poignee = poigneeRef.current;
      if (!piste || !calque || !poignee || document.hidden) return;
      const rp = piste.getBoundingClientRect();
      const utile = rp.width - RAYON * 2;
      if (utile <= 0) return;
      const centre = poignee.getBoundingClientRect().left - rp.left + RAYON;
      const k = Math.min(1, Math.max(0, (centre - RAYON) / utile));
      if (k < 0.03) return;
      const attendu = 0.15 + k * k * 5.5;
      let nb = Math.floor(attendu);
      if (Math.random() < attendu - nb) nb += 1;
      for (let i = 0; i < nb; i++) {
        const taille = 2 + Math.random() * (1.5 + 2.5 * k);
        const point = document.createElement("span");
        point.setAttribute("aria-hidden", "true");
        point.style.cssText =
          "position:absolute;border-radius:9999px;background:var(--dj-surface);" +
          `width:${taille}px;height:${taille}px;` +
          `left:${centre - 18 - Math.random() * (20 + 50 * k)}px;` +
          `top:${4 + Math.random() * (HAUTEUR - 8 - taille)}px`;
        calque.appendChild(point);
        if (typeof point.animate !== "function") {
          point.remove();
          continue;
        }
        const dx = -(4 + Math.random() * (8 + 14 * k));
        const anim = point.animate(
          [
            { opacity: 0, transform: "translateX(0) scale(0.3)" },
            { opacity: 0.95, transform: `translateX(${dx / 2}px) scale(1)`, offset: 0.35 },
            { opacity: 0, transform: `translateX(${dx}px) scale(0.3)` },
          ],
          { duration: 500 + Math.random() * 450, easing: "ease-out" },
        );
        anim.onfinish = () => point.remove();
      }
    }, 80);
    return () => window.clearInterval(id);
  }, []);

  // Un seul niveau : rien à tirer, le nom est déjà écrit dans le bouton du sélecteur.
  if (nombre < 2) return null;

  function deplacer(clientX: number) {
    const piste = pisteRef.current;
    if (!piste) return;
    const rect = piste.getBoundingClientRect();
    const utile = rect.width - RAYON * 2;
    if (utile <= 0) return;
    const r = Math.min(1, Math.max(0, (clientX - rect.left - RAYON) / utile));
    setLibre(r);
    const proche = Math.round(r * (nombre - 1));
    if (proche !== indexActif) onChoisir(efforts[proche]);
  }

  function auDebut(e: PointerEvent<HTMLDivElement>) {
    e.currentTarget.setPointerCapture(e.pointerId);
    deplacer(e.clientX);
  }

  function enDeplacement(e: PointerEvent<HTMLDivElement>) {
    if (libre === null) return;
    deplacer(e.clientX);
  }

  function alaFin(e: PointerEvent<HTMLDivElement>) {
    if (e.currentTarget.hasPointerCapture(e.pointerId)) e.currentTarget.releasePointerCapture(e.pointerId);
    setLibre(null);
  }

  function auClavier(e: KeyboardEvent<HTMLDivElement>) {
    let cible: number | null = null;
    if (e.key === "ArrowRight" || e.key === "ArrowUp") cible = Math.min(nombre - 1, indexActif + 1);
    else if (e.key === "ArrowLeft" || e.key === "ArrowDown") cible = Math.max(0, indexActif - 1);
    else if (e.key === "Home") cible = 0;
    else if (e.key === "End") cible = nombre - 1;
    if (cible === null) return;
    e.preventDefault();
    if (cible !== indexActif) onChoisir(efforts[cible]);
  }

  const transition = enTirant ? "" : " transition-[width,left] duration-200 ease-out motion-reduce:transition-none";

  return (
    <div className="px-1 py-1">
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
        style={{ height: HAUTEUR }}
        className="relative w-full cursor-pointer touch-none select-none rounded-full outline-none focus-visible:ring-2 focus-visible:ring-dj-bordure-forte"
      >
        {/* Le tuyau vide, le liquide qui le remplit, et le calque des points blancs, le tout coupé aux bords arrondis. */}
        <div aria-hidden="true" className="absolute inset-0 overflow-hidden rounded-full border border-dj-bordure bg-dj-surface-haute">
          <span
            className={"absolute bottom-0 left-0 top-0 bg-dj-accent-1" + transition}
            style={{ width: positionCss(ratio) }}
          />
          <div ref={calquePointsRef} className="pointer-events-none absolute inset-0" />
        </div>

        {/* Un petit point par niveau, pour voir où la poignée va se caler. */}
        {efforts.map((niveau, i) => {
          const couvert = ratioCran(i) <= ratio + 0.001;
          return (
            <span
              key={niveau}
              aria-hidden="true"
              className={"pointer-events-none absolute top-1/2 h-1 w-1 -translate-x-1/2 -translate-y-1/2 rounded-full " + (couvert ? "bg-dj-surface" : "bg-dj-bordure-forte")}
              style={{ left: positionCss(ratioCran(i)), opacity: couvert ? 0.7 : 1 }}
            />
          );
        })}

        {/* La poignée qu'on attrape et qu'on tire. */}
        <div
          ref={poigneeRef}
          aria-hidden="true"
          className={
            "absolute rounded-full border-2 border-dj-accent-1 bg-dj-surface shadow-sm " +
            (enTirant ? "cursor-grabbing" : "cursor-grab") +
            transition
          }
          style={{ top: 2, width: RAYON * 2, height: RAYON * 2, marginLeft: -RAYON, left: positionCss(ratio) }}
        />
      </div>
    </div>
  );
}
