"use client";

import { useState } from "react";
import { ExternalLink, FileText } from "lucide-react";
import { ouvrirPosition } from "./visionneurPositionEvenement";
import { BulleSurvol } from "@/components/BulleSurvol";

// Puce de source dans le texte de la réponse : l'IA écrit [[n]] après le passage qui
// s'appuie sur la source n, et ce marqueur s'affiche ici (voir a() dans
// composantsMarkdownRiches.tsx). Demande Bourama (04/12/2026) : logo et nom du site,
// un fond qui la fait remarquer, aucune bordure, et le détail (site, repère, début du
// passage) dans la bulle au survol. La liste des sources de la ligne d'outils
// (SourcesBulle.tsx) n'est PAS concernée et garde son propre style.

export type SourcePuce = {
  numero: number;
  titre: string;
  url: string;
  extrait?: string;
  url_extrait?: string;
  reperage?: string;
  position_type?: "page" | "timestamp";
  position_valeur?: number;
  type_mime?: string | null;
};

function hoteDe(url: string): string | null {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return null;
  }
}

// Un fichier de la bibliothèque porte un type MIME : on y affiche son titre. Une page
// web (ou un dépôt) affiche le nom du site.
function estDocument(source: SourcePuce): boolean {
  return !!source.type_mime;
}

export function libelleSource(source: SourcePuce): string {
  if (estDocument(source)) return source.titre;
  return hoteDe(source.url) ?? source.titre;
}

// Texte de la bulle de survol : ce que le nom affiché ne dit pas (le titre de la page
// est déjà en tête de bulle), le repère (page ou minute) et le début du passage utilisé.
function detailSource(source: SourcePuce): string | undefined {
  const lignes: string[] = [];
  const hote = hoteDe(source.url);
  if (hote && !estDocument(source)) lignes.push(hote);
  if (source.reperage) lignes.push(source.reperage);
  if (source.extrait) {
    const extrait = source.extrait.replace(/\s+/g, " ").trim();
    if (extrait) lignes.push(extrait.length > 140 ? `${extrait.slice(0, 140).trimEnd()}...` : extrait);
  }
  return lignes.length ? lignes.join("\n") : undefined;
}

function Logo({ source }: { source: SourcePuce }) {
  const [enErreur, setEnErreur] = useState(false);

  if (estDocument(source)) return <FileText size={12} className="shrink-0" />;

  const hote = hoteDe(source.url);
  if (!hote || enErreur) return <ExternalLink size={12} className="shrink-0" />;

  return (
    <img
      src={`https://www.google.com/s2/favicons?sz=32&domain=${hote}`}
      alt=""
      width={12}
      height={12}
      className="shrink-0 rounded-[2px]"
      onError={() => setEnErreur(true)}
    />
  );
}

export function PuceSource({ source }: { source: SourcePuce }) {
  const libelle = libelleSource(source);
  const titreOuvert = source.reperage ? `${source.titre}, ${source.reperage}` : source.titre;

  function ouvrir() {
    ouvrirPosition({
      url: source.url,
      titre: titreOuvert,
      positionType: source.position_type,
      positionValeur: source.position_valeur,
      typeMime: source.type_mime,
    });
  }

  return (
    // Flex pour centrer la puce sur la ligne de texte, sans la remonter ni la descendre.
    <span className="mx-0.5 inline-flex max-w-full items-center align-middle animate-dj-fade-in-rapide">
      <BulleSurvol
        texte={source.titre}
        detail={detailSource(source)}
        className="inline-flex"
        revelerAuClic={false}
        flottante
      >
        <button
          type="button"
          onClick={ouvrir}
          aria-label={titreOuvert}
          className="inline-flex max-w-[180px] items-center gap-1 rounded-full bg-dj-surface-haute px-2 py-0.5 text-[11px] font-medium leading-none text-dj-texte-muet no-underline transition-colors hover:bg-dj-bordure hover:text-dj-texte"
        >
          <Logo source={source} />
          <span className="truncate">{libelle}</span>
        </button>
      </BulleSurvol>
    </span>
  );
}
