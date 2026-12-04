"use client";

import { useState } from "react";
import { Quote } from "lucide-react";
import { ouvrirPosition } from "./visionneurPositionEvenement";
import { PuceSource, type SourcePuce } from "./PuceSource";
import { useFermetureAnimee } from "@/lib/useFermetureAnimee";

// Liste des sources d'un outil, en puces sans bordure (voir PuceSource.tsx). Elle
// apparaît à la suite du résultat de CET outil précis, à l'intérieur de sa bulle
// repliable (LigneOutil.tsx), et non dans un bloc global en fin de message.

type Source = SourcePuce;

// Deuxième puce cliquable, distincte de la source (26/08, demande
// Bourama : deux popups séparées -- l'une ouvre le document, l'autre
// montre directement le paragraphe/passage exact utilisé). Un clic
// ouvre un petit popover avec l'extrait ; le lien "Ouvrir à cet endroit"
// N'EST PLUS un <a target="_blank"> vers `url_extrait` (26/08, retour
// Bourama : ça sort de l'app et le fragment #page=/#t= est ignoré par
// le lecteur externe qui prend la main) -- ouvre désormais le
// visionneur EN APP (VisionneurPositionGlobal.tsx), qui affiche
// vraiment la bonne page/le bon instant.
function ExtraitPuce({ source }: { source: Source }) {
  const [ouvert, setOuvert] = useState(false);
  // 01/09/2026 (Bourama : "plein de boutons qui se ferment et s'ouvrent
  // brut") : ce popover n'avait aucune animation, ni entrée ni sortie --
  // aligné ici sur le même mécanisme que les autres popovers du chat
  // (voir lib/useFermetureAnimee.ts).
  const { enSortie, demarrerFermeture } = useFermetureAnimee();
  const fermer = () => demarrerFermeture(() => setOuvert(false));

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => (ouvert ? fermer() : setOuvert(true))}
        title="Voir le passage exact"
        className="flex items-center gap-1 rounded-full bg-dj-surface-haute px-2 py-1 text-[12px] text-dj-texte-muet transition-colors hover:bg-dj-bordure hover:text-dj-texte"
      >
        <Quote size={12} className="shrink-0" />
      </button>
      {(ouvert || enSortie) && (
        <>
          {/* Zone invisible pour fermer le popover au clic en dehors */}
          <div className="fixed inset-0 z-10" onClick={fermer} />
          <div
            className={`absolute bottom-full left-0 z-20 mb-1.5 w-64 rounded-cgpt-bouton border border-dj-bordure bg-dj-fond p-2.5 text-[12px] shadow-lg ${
              enSortie ? "animate-cgpt-sortie-modal" : "animate-cgpt-entree-modal"
            }`}
          >
            <p className="max-h-40 overflow-y-auto whitespace-pre-wrap text-dj-texte-muet">{source.extrait}</p>
            <button
              type="button"
              onClick={() => {
                fermer();
                ouvrirPosition({
                  url: source.url,
                  titre: source.reperage ? `${source.titre}, ${source.reperage}` : source.titre,
                  positionType: source.position_type,
                  positionValeur: source.position_valeur,
                  typeMime: source.type_mime,
                });
              }}
              className="mt-2 inline-block text-dj-accent-1-texte hover:underline"
            >
              Ouvrir à cet endroit
            </button>
          </div>
        </>
      )}
    </div>
  );
}

export function SourcesBulle({ sources }: { sources?: Source[] }) {
  if (!sources || !sources.length) return null;

  return (
    <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
      {sources.map((source, index) => {
        // Deuxième puce affichée seulement quand un extrait précis existe
        // ET pointe vers un endroit différent de la source elle-même
        // (sinon un seul clic suffit, voir formater_source_bibliotheque côté backend).
        const aUnParagrapheDistinct =
          !!source.extrait && !!source.url_extrait && source.url_extrait !== source.url;

        return (
          <div key={source.url + index} className="flex items-center gap-1">
            {/* Toujours un bouton qui ouvre le visionneur dans l'appli (demande
                Bourama du 27/08/2026 : tout reste en popup interne, même les sites). */}
            <PuceSource source={source} variante="liste" />
            {aUnParagrapheDistinct && <ExtraitPuce source={source} />}
          </div>
        );
      })}
    </div>
  );
}
