"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { ExternalLink, FileText } from "lucide-react";
import { ouvrirPosition } from "./visionneurPositionEvenement";
import { BulleSurvol } from "@/components/BulleSurvol";
import { CerclesSources } from "./CerclesSources";
import { COUCHE_MAX_APPLICATION } from "@/lib/couchesAgent";

// Puce de source dans le texte de la réponse : l'IA écrit [[n]] après le passage qui
// s'appuie sur la source n, et ce marqueur s'affiche ici (voir a() dans
// composantsMarkdownRiches.tsx). Demande Bourama (04/12/2026) : logo et nom du site,
// un fond qui la fait remarquer, aucune bordure, et le détail (site, repère, début du
// passage) dans la bulle au survol. La liste des sources de la ligne d'outils
// (SourcesBulle.tsx) n'est PAS concernée et garde son propre style.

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

// Ce qui s'écrit dans la puce : le titre de la page ou du fichier. Quand l'outil n'a pas
// de vrai titre (il renvoie l'adresse à la place), on se rabat sur le nom du site.
export function libelleSource(source: SourcePuce): string {
  const titre = source.titre?.trim();
  if (titre && titre !== source.url && !/^https?:\/\//i.test(titre)) return titre;
  if (estDocument(source)) return titre || source.url;
  return hoteDe(source.url) ?? titre ?? source.url;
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

// Deuxième ligne d'une source dans le panneau : le site (pour une page web) et le repère
// (page ou minute). Rien quand le titre affiché est déjà le nom du site.
function sousLigneSource(source: SourcePuce): string {
  const hote = hoteDe(source.url);
  const morceaux: string[] = [];
  if (hote && !estDocument(source) && hote !== libelleSource(source)) morceaux.push(hote);
  if (source.reperage) morceaux.push(source.reperage);
  return morceaux.join(" · ");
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

export function PuceSource({ sources }: { sources: SourcePuce[] }) {
  // Plusieurs sources sur le même passage : UNE seule puce (logos en cercles qui se
  // chevauchent comme sur les lignes d'outils, titre de la première, puis +N). Au survol
  // comme au clic, un petit panneau liste toutes les sources et chaque ligne est cliquable
  // (demande Bourama, 05/12/2026). Une puce à source unique ouvre directement sa source.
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
  const refPanneau = useRef<HTMLDivElement>(null);
  const [panneau, setPanneau] = useState<{ x: number; y: number; dessus: boolean } | null>(null);

  function ouvrirSource(cible: SourcePuce) {
    ouvrirPosition({
      url: cible.url,
      titre: cible.reperage ? `${cible.titre}, ${cible.reperage}` : cible.titre,
      positionType: cible.position_type,
      positionValeur: cible.position_valeur,
      typeMime: cible.type_mime,
    });
  }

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
    setPanneau(null);
  }

  function ouvrirPanneau() {
    const r = refBouton.current?.getBoundingClientRect();
    if (!r) return;
    const largeur = Math.min(320, window.innerWidth * 0.9);
    const x = Math.max(8, Math.min(r.left, window.innerWidth - largeur - 8));
    const hauteurEstimee = Math.min(sources.length * 52 + 8, window.innerHeight * 0.5);
    const dessus = r.bottom + hauteurEstimee > window.innerHeight && r.top > hauteurEstimee;
    setPanneau({ x, y: dessus ? r.top : r.bottom, dessus });
  }

  function auClicPuce() {
    annulerFermeture();
    if (panneau && epingle.current) {
      fermerPanneau();
      return;
    }
    epingle.current = true;
    if (!panneau) ouvrirPanneau();
  }

  // Survol à la souris seulement : au doigt, c'est le clic qui ouvre.
  function auSurvol(e: React.PointerEvent) {
    if (e.pointerType !== "mouse") return;
    annulerFermeture();
    if (!panneau) ouvrirPanneau();
  }

  function finSurvol(e: React.PointerEvent) {
    if (e.pointerType !== "mouse" || epingle.current) return;
    annulerFermeture();
    minuterie.current = window.setTimeout(() => setPanneau(null), 200);
  }

  useEffect(() => () => window.clearTimeout(minuterie.current), []);

  // Le panneau est en position fixe : il se ferme au clic ailleurs, à Échap, au défilement de
  // la page ou au redimensionnement, plutôt que de rester collé à un endroit qui a bougé.
  useEffect(() => {
    if (!panneau) return;
    function auClicAilleurs(e: MouseEvent) {
      const cible = e.target as Node;
      if (refPanneau.current?.contains(cible) || refBouton.current?.contains(cible)) return;
      fermerPanneau();
    }
    function auClavier(e: KeyboardEvent) {
      if (e.key !== "Escape") return;
      fermerPanneau();
      refBouton.current?.focus();
    }
    function auDefilement(e: Event) {
      if (refPanneau.current?.contains(e.target as Node)) return;
      fermerPanneau();
    }
    const fermer = () => fermerPanneau();
    document.addEventListener("mousedown", auClicAilleurs);
    document.addEventListener("keydown", auClavier);
    window.addEventListener("scroll", auDefilement, true);
    window.addEventListener("resize", fermer);
    return () => {
      document.removeEventListener("mousedown", auClicAilleurs);
      document.removeEventListener("keydown", auClavier);
      window.removeEventListener("scroll", auDefilement, true);
      window.removeEventListener("resize", fermer);
    };
  }, [panneau]);

  const bouton = (
    <button
      ref={refBouton}
      type="button"
      onClick={autres > 0 ? auClicPuce : () => ouvrirSource(source)}
      onPointerEnter={autres > 0 ? auSurvol : undefined}
      onPointerLeave={autres > 0 ? finSurvol : undefined}
      aria-label={autres > 0 ? `${titreOuvert} +${autres}` : titreOuvert}
      aria-haspopup={autres > 0 ? "dialog" : undefined}
      aria-expanded={autres > 0 ? !!panneau : undefined}
      className={`inline-flex items-center gap-1 rounded-full bg-dj-surface-haute ${
        autres > 0 ? "max-w-[190px] pl-0.5 pr-2" : "max-w-[110px] px-2"
      } py-0.5 text-[11px] font-medium leading-none text-dj-texte-muet no-underline transition-colors hover:bg-dj-bordure hover:text-dj-texte`}
    >
      {autres > 0 ? <CerclesSources sources={sources} compteur={false} /> : <Logo source={source} />}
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
      {panneau &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            ref={refPanneau}
            role="dialog"
            onPointerEnter={annulerFermeture}
            onPointerLeave={finSurvol}
            aria-label={`${libelle} +${autres}`}
            style={{
              position: "fixed",
              left: panneau.x,
              top: panneau.y,
              transform: panneau.dessus ? "translateY(calc(-100% - 4px))" : "translateY(4px)",
              zIndex: COUCHE_MAX_APPLICATION - 1,
            }}
            className="max-h-[50vh] w-80 max-w-[90vw] overflow-y-auto rounded-cgpt-bouton border border-dj-bordure bg-dj-surface p-1 shadow-xl animate-dj-fade-in-rapide"
          >
            {sources.map((cible, i) => {
              const sousLigne = sousLigneSource(cible);
              return (
                <button
                  key={`${cible.numero}-${i}`}
                  type="button"
                  onClick={() => {
                    fermerPanneau();
                    ouvrirSource(cible);
                  }}
                  className="flex w-full items-start gap-2 rounded-cgpt-bouton px-2 py-1.5 text-left transition-colors hover:bg-dj-surface-haute"
                >
                  <span className="mt-0.5 shrink-0">
                    <Logo source={cible} />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="line-clamp-2 block break-words text-[12px] font-medium text-dj-texte">
                      {libelleSource(cible)}
                    </span>
                    {sousLigne && <span className="block truncate text-[11px] text-dj-texte-muet">{sousLigne}</span>}
                  </span>
                </button>
              );
            })}
          </div>,
          document.body
        )}
    </span>
  );
}
