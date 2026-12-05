"use client";

import { useEffect, useRef, useState } from "react";
import type { PointerEvent } from "react";
import { BulleSurvol } from "@/components/BulleSurvol";
import { CerclesSources } from "./CerclesSources";
import { PanneauSources, LogoSource, detailSource, libelleSource, ouvrirSourceEnApp, usePanneauSources } from "./PanneauSources";
import type { SourcePanneau } from "./PanneauSources";

// Puce de source dans le texte de la réponse : l'IA écrit [[n]] après le passage qui
// s'appuie sur la source n, et ce marqueur s'affiche ici (voir a() dans
// composantsMarkdownRiches.tsx). Demande Bourama (04/12/2026) : logo et nom du site,
// un fond qui la fait remarquer, aucune bordure, et le détail (site, repère, début du
// passage) dans la bulle au survol. Le panneau qui liste plusieurs sources montre la même liste
// que le bloc des lignes d'outils : voir PanneauSources.tsx.

// Adresse d'un marqueur de citation : citation:3 (une source) ou citation:3,4,5 (plusieurs
// sources qui s'appuient sur le même passage, regroupées en UNE seule puce).
const MOTIF_ADRESSE_CITATION = /^citation:(\d+(?:,\d+)*)$/;

export function numerosCitation(adresse: string): number[] | null {
  const m = MOTIF_ADRESSE_CITATION.exec(adresse);
  return m ? m[1].split(",").map((n) => parseInt(n, 10)) : null;
}

// Retrouve, dans la liste des sources de la réponse, celles qu'un marqueur désigne (par
// numéro, jamais par position). Les numéros inconnus sont ignorés ; liste vide = aucune.
export function sourcesDuMarqueur<T extends { numero: number }>(numeros: number[], toutes: T[]): T[] {
  const trouvees: T[] = [];
  for (const numero of numeros) {
    const source = toutes.find((x) => x.numero === numero);
    if (source && !trouvees.includes(source)) trouvees.push(source);
  }
  return trouvees;
}

export type SourcePuce = SourcePanneau;

export function PuceSource({ sources }: { sources: SourcePuce[] }) {
  // Plusieurs sources sur le même passage : UNE seule puce (logos en cercles qui se
  // chevauchent comme sur les lignes d'outils, titre de la première, puis +N). Au survol
  // comme au clic, le panneau de sources s'ouvre sous la puce et liste toutes les sources,
  // chaque ligne est cliquable (demande Bourama, 05/12/2026). Une puce à source unique ouvre
  // directement sa source.
  const source = sources[0];
  const autres = sources.length - 1;
  const libelle = libelleSource(source);
  // Un titre trop long n'est pas coupé par des points de suspension : il s'estompe sur le
  // bord (classe dj-fondu-puce). Le fondu n'est appliqué que si le texte déborde vraiment,
  // pour qu'un titre court garde sa dernière lettre bien nette. La puce est courte (titre
  // limité à 60 px) et prend la largeur de son titre quand il est plus court.
  const refTexte = useRef<HTMLSpanElement>(null);
  const [deborde, setDeborde] = useState(false);
  useEffect(() => {
    const el = refTexte.current;
    if (el) setDeborde(el.scrollWidth > el.clientWidth + 1);
  }, [libelle]);
  const titreOuvert = source.reperage ? `${source.titre}, ${source.reperage}` : source.titre;

  const refBouton = useRef<HTMLButtonElement>(null);
  const panneau = usePanneauSources();

  // epingle : ouvert par un clic, il reste jusqu'au clic ailleurs. Ouvert au survol, il se
  // ferme quand la souris quitte la puce et le panneau, après un court délai qui laisse le
  // temps de passer de l'un à l'autre.
  const epingle = useRef(false);
  const minuterie = useRef<number | undefined>(undefined);

  function annulerFermeture() {
    window.clearTimeout(minuterie.current);
  }

  function fermerPanneau() {
    annulerFermeture();
    epingle.current = false;
    panneau.fermer();
  }

  function auClicPuce() {
    annulerFermeture();
    if (panneau.ouvert && epingle.current) {
      fermerPanneau();
      return;
    }
    epingle.current = true;
    if (!panneau.ouvert) panneau.ouvrir();
  }

  // Survol à la souris seulement : au doigt, c'est le clic qui ouvre.
  function auSurvol(e: PointerEvent) {
    if (e.pointerType !== "mouse") return;
    annulerFermeture();
    if (!panneau.ouvert) panneau.ouvrir();
  }

  function finSurvol(e: PointerEvent) {
    if (e.pointerType !== "mouse" || epingle.current) return;
    annulerFermeture();
    minuterie.current = window.setTimeout(panneau.fermer, 200);
  }

  useEffect(() => () => window.clearTimeout(minuterie.current), []);

  const bouton = (
    <button
      ref={refBouton}
      type="button"
      onClick={autres > 0 ? auClicPuce : () => ouvrirSourceEnApp(source)}
      onPointerEnter={autres > 0 ? auSurvol : undefined}
      onPointerLeave={autres > 0 ? finSurvol : undefined}
      aria-label={autres > 0 ? `${titreOuvert} +${autres}` : titreOuvert}
      aria-haspopup={autres > 0 ? "dialog" : undefined}
      aria-expanded={autres > 0 ? panneau.ouvert : undefined}
      className={`inline-flex items-center gap-1 rounded-full bg-dj-surface-haute ${
        autres > 0 ? "max-w-[190px] pl-0.5 pr-2" : "max-w-[110px] px-2"
      } py-0.5 text-[11px] font-medium leading-none text-dj-texte-muet no-underline transition-colors hover:bg-dj-bordure hover:text-dj-texte`}
    >
      {autres > 0 ? <CerclesSources sources={sources} compteur={false} /> : <LogoSource source={source} />}
      <span
        ref={refTexte}
        className={`block max-w-[60px] overflow-hidden whitespace-nowrap ${deborde ? "dj-fondu-puce" : ""}`}
      >
        {libelle}
      </span>
      {autres > 0 && <span className="shrink-0 text-[10px] font-semibold">+{autres}</span>}
    </button>
  );

  return (
    // Flex pour centrer la puce sur la ligne de texte, sans la remonter ni la descendre.
    <span className="mx-0.5 inline-flex max-w-full items-center align-middle animate-dj-fade-in-rapide">
      {autres > 0 ? (
        bouton
      ) : (
        <BulleSurvol
          texte={source.titre}
          detail={detailSource(source) || undefined}
          className="inline-flex"
          revelerAuClic={false}
          flottante
        >
          {bouton}
        </BulleSurvol>
      )}
      {panneau.ouvert && (
        <PanneauSources
          sources={sources}
          ancreRef={refBouton}
          enSortie={panneau.enSortie}
          onFermer={fermerPanneau}
          libelle={`${libelle} +${autres}`}
          onPointerEnter={(e) => {
            if (e.pointerType === "mouse") annulerFermeture();
          }}
          onPointerLeave={finSurvol}
        />
      )}
    </span>
  );
}
