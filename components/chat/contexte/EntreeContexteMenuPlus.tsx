"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore, type RefObject } from "react";
import { ArrowLeft, Cable, Check, ChevronRight, FileText, Layers, Library, ScrollText, type LucideIcon } from "lucide-react";
import { abonnerContexteAjoute, ajouterAuContexte, lireContexteAjoute } from "@/lib/contexteAjoute";
import { useLocale } from "@/lib/i18n/useLocale";
import { TEXTES_PANNEAUX_CONTEXTE, type TextesPanneauxContexte } from "@/lib/textesPanneauxContexte";
import { FlottantAncre } from "../../FlottantAncre";
import { IconeElement } from "./IconeElement";
import { SqueletteLignes } from "./PanneauSaisie";
import { ONGLETS_PANNEAU, type OngletPanneau } from "./useSaisieContexte";
import { useContexteMenu, type EntreeMenuContexte } from "./useContexteMenu";

// Bouton « Ajouter du contexte » du menu « + » (08/12/2026, demande de Bourama). Ajoute au chat les mêmes
// éléments que le panneau « / » (skills, connecteurs, ressources, bibliothèque), mais sans taper de texte.
//
// Avec une souris : le survol du bouton ouvre la liste des quatre types, le survol d'un type ouvre son contenu
// à côté. Rien ne se ferme tant que le pointeur reste sur le bouton, sur l'un des panneaux ou en route de
// l'un à l'autre (délai de grâce). Un clic ajoute un élément ou épingle le panneau : il ne se ferme alors
// plus qu'en cliquant ailleurs, avec Échap ou en refermant le menu « + », pour pouvoir ajouter plusieurs
// éléments à la suite. Au toucher (pas de survol) : un tap ouvre un seul panneau, avec les quatre onglets.
//
// Tous les panneaux sont posés avec FlottantAncre (règle du dépôt) et portent data-menu-plus-flottant : le
// clic extérieur du menu « + » ne les prend pas pour un clic ailleurs.

export const ATTRIBUT_PANNEAU_MENU_PLUS = "data-menu-plus-flottant";

const DELAI_FERMETURE_MS = 400;
const DELAI_CHANGEMENT_TYPE_MS = 120;
const COTES_LATERAUX: ("droite" | "gauche")[] = ["droite", "gauche"];
const COTES_VERTICAUX: ("haut" | "bas")[] = ["haut", "bas"];

const ICONE_ONGLET: Record<OngletPanneau, LucideIcon> = {
  skills: ScrollText,
  connecteurs: Cable,
  ressources: FileText,
  bibliotheque: Library,
};

function libelleOnglet(onglet: OngletPanneau, textes: TextesPanneauxContexte): string {
  switch (onglet) {
    case "skills":
      return textes.sectionSkills;
    case "connecteurs":
      return textes.sectionConnecteurs;
    case "ressources":
      return textes.sectionRessources;
    case "bibliotheque":
      return textes.sectionBibliotheque;
  }
}

const REQUETE_SURVOL = "(hover: hover) and (pointer: fine)";

function useSurvolDisponible(): boolean {
  return useSyncExternalStore(
    (rappel) => {
      const m = window.matchMedia(REQUETE_SURVOL);
      m.addEventListener("change", rappel);
      return () => m.removeEventListener("change", rappel);
    },
    () => window.matchMedia(REQUETE_SURVOL).matches,
    () => false
  );
}

export function EntreeContexteMenuPlus({
  mobile,
  menuOuvert,
  fermerMenu,
  ancreMenuRef,
  surToucher,
}: {
  mobile: boolean;
  menuOuvert: boolean;
  fermerMenu: () => void;
  // Téléphone, au toucher (08/12/2026) : au lieu de poser un panneau flottant, prévient le menu « + »
  // qui ouvre PanneauContexteToucher dans un panneau du bas (FeuilleBas).
  surToucher?: () => void;
  // Le bouton « + » et son menu : le panneau du toucher s'y pose.
  ancreMenuRef: RefObject<HTMLElement | null>;
}) {
  const textes = TEXTES_PANNEAUX_CONTEXTE[useLocale()];
  const survol = useSurvolDisponible();
  const [ouvert, setOuvert] = useState(false);
  const [type, setType] = useState<OngletPanneau | null>(null);
  const [epingle, setEpingle] = useState(false);

  const groupeRef = useRef<HTMLDivElement | null>(null);
  const ligneRef = useRef<HTMLButtonElement | null>(null);
  const lignesTypesRef = useRef<Record<OngletPanneau, RefObject<HTMLButtonElement | null>>>({
    skills: { current: null },
    connecteurs: { current: null },
    ressources: { current: null },
    bibliotheque: { current: null },
  });
  const delaiFermeture = useRef<ReturnType<typeof setTimeout> | null>(null);
  const delaiType = useRef<ReturnType<typeof setTimeout> | null>(null);

  const annulerDelais = useCallback(() => {
    if (delaiFermeture.current) clearTimeout(delaiFermeture.current);
    if (delaiType.current) clearTimeout(delaiType.current);
    delaiFermeture.current = null;
    delaiType.current = null;
  }, []);

  const toutFermer = useCallback(() => {
    annulerDelais();
    setOuvert(false);
    setType(null);
    setEpingle(false);
  }, [annulerDelais]);

  useEffect(() => annulerDelais, [annulerDelais]);

  // Menu « + » refermé : au survol, tout part avec lui. Au toucher, le menu se referme au tap sur le bouton
  // alors que le panneau doit rester.
  useEffect(() => {
    if (!menuOuvert && survol) toutFermer();
  }, [menuOuvert, survol, toutFermer]);

  // Clic ailleurs et Échap, tant qu'un panneau est ouvert.
  useEffect(() => {
    if (!ouvert) return;
    function clicExterieur(e: MouseEvent | TouchEvent) {
      const cible = e.target as Element | null;
      if (groupeRef.current?.contains(cible as Node)) return;
      if (cible?.closest?.(`[${ATTRIBUT_PANNEAU_MENU_PLUS}]`)) return;
      toutFermer();
    }
    function touche(e: KeyboardEvent) {
      if (e.key === "Escape") toutFermer();
    }
    document.addEventListener("mousedown", clicExterieur);
    document.addEventListener("touchstart", clicExterieur);
    document.addEventListener("keydown", touche);
    return () => {
      document.removeEventListener("mousedown", clicExterieur);
      document.removeEventListener("touchstart", clicExterieur);
      document.removeEventListener("keydown", touche);
    };
  }, [ouvert, toutFermer]);

  function entrerGroupe() {
    if (!survol) return;
    annulerDelais();
    setOuvert(true);
  }

  function quitterGroupe() {
    if (!survol || epingle) return;
    if (delaiFermeture.current) clearTimeout(delaiFermeture.current);
    delaiFermeture.current = setTimeout(toutFermer, DELAI_FERMETURE_MS);
  }

  function survolerType(o: OngletPanneau) {
    if (delaiType.current) clearTimeout(delaiType.current);
    delaiType.current = setTimeout(() => setType(o), DELAI_CHANGEMENT_TYPE_MS);
  }

  function cliquerLigne() {
    if (survol) {
      // Le clic épingle le panneau déjà ouvert par le survol.
      annulerDelais();
      setOuvert(true);
      setEpingle(true);
      return;
    }
    if (mobile && surToucher) {
      surToucher();
      return;
    }
    // Toucher : le panneau prend la place du menu.
    setType((t) => t ?? ONGLETS_PANNEAU[0]);
    setOuvert(true);
    fermerMenu();
  }

  const classeLigne =
    "flex w-full items-center gap-2 rounded-xl text-left text-dj-texte transition-colors hover:bg-dj-surface-haute " +
    (mobile ? "px-3 py-2.5 text-sm" : "px-2.5 py-2 text-xs");

  return (
    <div ref={groupeRef} onMouseEnter={entrerGroupe} onMouseLeave={quitterGroupe}>
      <button
        ref={ligneRef}
        type="button"
        role="menuitem"
        aria-haspopup="true"
        aria-expanded={ouvert}
        onClick={cliquerLigne}
        className={classeLigne + (ouvert && survol ? " bg-dj-surface-haute" : "")}>
        <Layers size={mobile ? 16 : 14} aria-hidden />
        <span className="min-w-0 flex-1 truncate">{textes.ajouterContexte}</span>
        {survol && <ChevronRight size={14} className="flex-shrink-0 text-dj-texte-muet" aria-hidden />}
      </button>

      {ouvert && survol && (
        <FlottantAncre
          ancreRef={ligneRef}
          cotes={COTES_LATERAUX}
          alignement="debut"
          className="w-56 max-w-[calc(100vw-2rem)] animate-cgpt-entree-modal rounded-2xl border border-dj-bordure bg-dj-surface shadow-lg">
          <div {...{ [ATTRIBUT_PANNEAU_MENU_PLUS]: "" }} onMouseDown={(e) => e.preventDefault()} className="p-1" role="menu" aria-label={textes.typesElements}>
            {ONGLETS_PANNEAU.map((o) => {
              const Icone = ICONE_ONGLET[o];
              const nom = libelleOnglet(o, textes);
              return (
                <button
                  key={o}
                  ref={lignesTypesRef.current[o] as RefObject<HTMLButtonElement>}
                  type="button"
                  role="menuitem"
                  aria-haspopup="true"
                  aria-expanded={type === o}
                  onMouseEnter={() => survolerType(o)}
                  onFocus={() => setType(o)}
                  onClick={() => {
                    annulerDelais();
                    setType(o);
                    setEpingle(true);
                  }}
                  className={classeLigne + (type === o ? " bg-dj-surface-haute" : "")}>
                  <Icone size={14} aria-hidden />
                  <span className="min-w-0 flex-1 truncate">{nom}</span>
                  <ChevronRight size={14} className="flex-shrink-0 text-dj-texte-muet" aria-hidden />
                </button>
              );
            })}
          </div>

          {type && (
            <FlottantAncre
              key={type}
              ancreRef={lignesTypesRef.current[type]}
              cotes={COTES_LATERAUX}
              alignement="debut"
              className="w-64 max-w-[calc(100vw-2rem)] max-h-80 animate-cgpt-entree-modal rounded-2xl border border-dj-bordure bg-dj-surface shadow-lg">
              <div {...{ [ATTRIBUT_PANNEAU_MENU_PLUS]: "" }} onMouseDown={(e) => e.preventDefault()}>
                <CorpsListe onglet={type} onAjoute={() => setEpingle(true)} />
              </div>
            </FlottantAncre>
          )}
        </FlottantAncre>
      )}

      {ouvert && !survol && type && (
        <FlottantAncre
          ancreRef={ancreMenuRef}
          cotes={COTES_VERTICAUX}
          alignement="debut"
          className="w-72 max-w-[calc(100vw-2rem)] max-h-80 animate-cgpt-entree-modal rounded-2xl border border-dj-bordure bg-dj-surface shadow-lg">
          <div {...{ [ATTRIBUT_PANNEAU_MENU_PLUS]: "" }} onMouseDown={(e) => e.preventDefault()}>
            <div role="tablist" aria-label={textes.typesElements} className="sticky top-0 z-10 flex gap-0.5 bg-dj-surface px-1.5 pt-1.5">
              {ONGLETS_PANNEAU.map((o) => {
                const Icone = ICONE_ONGLET[o];
                const actif = o === type;
                const nom = libelleOnglet(o, textes);
                return (
                  <button
                    key={o}
                    type="button"
                    role="tab"
                    aria-selected={actif}
                    aria-label={nom}
                    title={nom}
                    onClick={() => setType(o)}
                    className={
                      "flex h-10 min-w-0 items-center justify-center gap-1.5 rounded-t-lg border-b-2 px-2 text-[12px] font-medium transition-all duration-150 " +
                      (actif ? "flex-[3] border-dj-texte text-dj-texte" : "flex-1 border-transparent text-dj-texte-muet")
                    }>
                    <Icone size={14} aria-hidden className="flex-shrink-0" />
                    {actif && <span className="min-w-0 truncate">{nom}</span>}
                  </button>
                );
              })}
            </div>
            <CorpsListe onglet={type} onAjoute={() => undefined} />
          </div>
        </FlottantAncre>
      )}
    </div>
  );
}

// Contenu du panneau du bas sur téléphone (08/12/2026) : les quatre onglets et la liste du type choisi,
// comme le panneau tactile ci-dessus, mais dans une feuille qui monte du bas au lieu de flotter.
export function PanneauContexteToucher() {
  const textes = TEXTES_PANNEAUX_CONTEXTE[useLocale()];
  const [type, setType] = useState<OngletPanneau>(ONGLETS_PANNEAU[0]);
  return (
    <div>
      <div role="tablist" aria-label={textes.typesElements} className="sticky top-0 z-10 flex gap-0.5 bg-dj-surface px-1.5 pt-1">
        {ONGLETS_PANNEAU.map((o) => {
          const Icone = ICONE_ONGLET[o];
          const actif = o === type;
          const nom = libelleOnglet(o, textes);
          return (
            <button
              key={o}
              type="button"
              role="tab"
              aria-selected={actif}
              aria-label={nom}
              title={nom}
              onClick={() => setType(o)}
              className={
                "flex h-11 min-w-0 items-center justify-center gap-1.5 rounded-t-lg border-b-2 px-2 text-[12px] font-medium transition-all duration-150 " +
                (actif ? "flex-[3] border-dj-texte text-dj-texte" : "flex-1 border-transparent text-dj-texte-muet")
              }>
              <Icone size={16} aria-hidden className="flex-shrink-0" />
              {actif && <span className="min-w-0 truncate">{nom}</span>}
            </button>
          );
        })}
      </div>
      <CorpsListe onglet={type} onAjoute={() => undefined} />
    </div>
  );
}

// Liste d'un type : la même chose en cascade (souris) et dans l'onglet (toucher). Un connecteur de
// l'onglet Ressources ouvre la liste de ses ressources, avec une flèche de retour.
function CorpsListe({ onglet, onAjoute }: { onglet: OngletPanneau; onAjoute: () => void }) {
  const textes = TEXTES_PANNEAUX_CONTEXTE[useLocale()];
  const elementsAjoutes = useSyncExternalStore(abonnerContexteAjoute, lireContexteAjoute, lireContexteAjoute);
  const liste = useContexteMenu(onglet, elementsAjoutes);
  const [message, setMessage] = useState<string | null>(null);

  function choisir(entree: EntreeMenuContexte) {
    if (entree.peutOuvrir) {
      liste.ouvrirSousVue(entree.element.id, entree.element.nom, entree.element.serveurUrl);
      return;
    }
    if (entree.dejaAjoute) return;
    if (ajouterAuContexte(entree.element) === "plein") {
      setMessage(textes.limiteAtteinte);
      return;
    }
    setMessage(null);
    onAjoute();
  }

  return (
    <>
      {liste.sousVue && (
        <div className="sticky top-0 z-10 flex items-center gap-1.5 bg-dj-surface px-3 pb-1 pt-2.5 text-[11px] font-semibold uppercase tracking-wide text-dj-texte-muet">
          <button
            type="button"
            onClick={liste.retourSousVue}
            aria-label={textes.retour}
            title={textes.retour}
            className="-ml-1 flex h-6 w-6 items-center justify-center rounded-lg text-dj-texte-muet transition-colors hover:bg-dj-surface-haute hover:text-dj-texte">
            <ArrowLeft size={14} aria-hidden />
          </button>
          <span className="min-w-0 truncate">{liste.sousVue.serveurNom}</span>
        </div>
      )}
      <div role="listbox" aria-label={libelleOnglet(onglet, textes)} className="p-1">
        {liste.chargement ? (
          <SqueletteLignes />
        ) : liste.erreur ? (
          <div className="flex items-center justify-between gap-3 px-3 py-3 text-[13px] text-dj-texte-muet">
            <span>{textes.erreurChargement}</span>
            <button type="button" onClick={liste.recharger} className="rounded-lg px-2 py-1 text-dj-texte transition-colors hover:bg-dj-surface-haute">
              {textes.reessayer}
            </button>
          </div>
        ) : liste.entrees.length === 0 ? (
          <p className="px-3 py-3 text-[13px] text-dj-texte-muet">{liste.sousVue ? textes.aucuneRessource : textes.rienAAjouter}</p>
        ) : (
          liste.entrees.map((entree) => (
            <div
              key={entree.cle}
              role="option"
              aria-selected={entree.dejaAjoute}
              onClick={() => choisir(entree)}
              className={
                "flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-left text-[13px] text-dj-texte transition-colors hover:bg-dj-surface-haute " +
                (entree.dejaAjoute ? "cursor-default" : "cursor-pointer")
              }>
              <IconeElement element={entree.element} taille={16} />
              <span className="min-w-0 flex-1">
                <span className="block truncate">{entree.element.nom}</span>
                {entree.detail && <span className="block truncate text-[12px] text-dj-texte-muet">{entree.detail}</span>}
              </span>
              {entree.dejaAjoute && <Check size={14} className="flex-shrink-0 text-dj-texte-muet" aria-label={textes.deja} />}
              {entree.peutOuvrir && <ChevronRight size={15} className="flex-shrink-0 text-dj-texte-muet" aria-label={textes.voirRessources(entree.element.nom)} />}
            </div>
          ))
        )}
      </div>
      {message && <p className="border-t border-dj-bordure px-3 py-1.5 text-[11px] text-dj-texte-muet">{message}</p>}
    </>
  );
}
