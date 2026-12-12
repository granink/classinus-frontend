"use client";

import { useEffect, useRef, useState } from "react";
import { FileText } from "lucide-react";
import { LogoSite } from "./LogoSite";
import { CLE_DOCUMENT, clesDeSources } from "./CerclesSources";
import { sourcesUniques } from "./BoutonSourcesTour";
import type { SourcePanneau } from "./PanneauSources";

// Rangée des sources pendant la recherche (12/12/2026, demande de Bourama) : cinq petites icônes,
// sous les outils, qui se remplacent en continu tant que la recherche dure, avec le nombre de
// sources « N sources ». Sans clic. Le bouton des sources sous la réponse (BoutonSourcesTour.tsx)
// ne prend le relais qu'une fois la réponse terminée.
const PLACES = 5;
const DELAI_REMPLACEMENT_MS = 900;

type Place = { cle: string; precedente: string | null };

function Icone({ cle }: { cle: string }) {
  return cle === CLE_DOCUMENT ? <FileText size={10} /> : <LogoSite domaine={cle} size={12} />;
}

export function RangeeSourcesRecherche({ sources, visible }: { sources: SourcePanneau[]; visible: boolean }) {
  const uniques = sourcesUniques(sources);
  const cles = clesDeSources(uniques);
  // Les places sont tenues dans une référence (lue par la minuterie) et recopiées dans l'état
  // pour l'affichage.
  const [places, setPlaces] = useState<Place[]>([]);
  const placesRef = useRef<Place[]>([]);
  // Icônes en attente (les jamais montrées passent devant) et prochaine place à remplacer.
  const fileRef = useRef<string[]>([]);
  const connuesRef = useRef(new Set<string>());
  const prochaineRef = useRef(0);
  // Rien n'est monté sous les anciennes réponses : la rangée n'existe que si une recherche a eu lieu ici.
  const dejaVueRef = useRef(false);
  if (visible) dejaVueRef.current = true;
  const signature = cles.join("|");

  useEffect(() => {
    const actuelles = signature ? signature.split("|") : [];
    // Une source connue a disparu (réponse régénérée, autre version) : on repart de zéro.
    if ([...connuesRef.current].some((cle) => !actuelles.includes(cle))) {
      connuesRef.current.clear();
      fileRef.current = [];
      placesRef.current = [];
      prochaineRef.current = 0;
    }
    const nouvelles = actuelles.filter((cle) => !connuesRef.current.has(cle));
    nouvelles.forEach((cle) => connuesRef.current.add(cle));
    const libres = PLACES - placesRef.current.length;
    placesRef.current = [...placesRef.current, ...nouvelles.slice(0, libres).map((cle) => ({ cle, precedente: null }))];
    fileRef.current = [...nouvelles.slice(libres), ...fileRef.current];
    setPlaces(placesRef.current);
  }, [signature]);

  useEffect(() => {
    if (!visible) return;
    const minuteur = setInterval(() => {
      const entrante = fileRef.current.shift();
      if (!entrante) return;
      const index = prochaineRef.current;
      prochaineRef.current = (index + 1) % PLACES;
      const sortante = placesRef.current[index].cle;
      fileRef.current.push(sortante);
      placesRef.current = placesRef.current.map((place, i) => (i === index ? { cle: entrante, precedente: sortante } : place));
      setPlaces(placesRef.current);
    }, DELAI_REMPLACEMENT_MS);
    return () => clearInterval(minuteur);
  }, [visible]);

  if (!dejaVueRef.current || !places.length) return null;

  return (
    <div
      aria-hidden={!visible}
      className={`grid transition-all duration-300 ease-out ${visible ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"}`}
    >
      <div className="overflow-hidden">
        <div className="flex items-center gap-1.5 p-1.5 text-[13px] leading-none text-dj-texte-muet">
          <span className="flex shrink-0 items-center" aria-hidden="true">
            {places.map((place, index) => (
              <span
                key={index}
                style={{ marginLeft: index === 0 ? 0 : -5, zIndex: PLACES - index }}
                className="relative flex h-4 w-4 animate-dj-fade-in-rapide items-center justify-center overflow-hidden rounded-full border border-dj-bordure bg-dj-fond"
              >
                {place.precedente && (
                  <span key={`sort-${place.precedente}`} className="absolute inset-0 flex items-center justify-center bg-dj-fond">
                    <Icone cle={place.precedente} />
                  </span>
                )}
                <span key={place.cle} className="absolute inset-0 flex animate-dj-fade-in items-center justify-center bg-dj-fond">
                  <Icone cle={place.cle} />
                </span>
              </span>
            ))}
          </span>
          <span className="whitespace-nowrap">
            {uniques.length} {uniques.length > 1 ? "sources" : "source"}
          </span>
        </div>
      </div>
    </div>
  );
}
