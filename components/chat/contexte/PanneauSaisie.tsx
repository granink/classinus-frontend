"use client";

import { useEffect, useRef, type RefObject } from "react";
import { ArrowLeft, Check, ChevronRight, FileSearch, FileText, Lock, Plug, Sparkles, type LucideIcon } from "lucide-react";
import { COULEUR_TYPE_CONTEXTE } from "@/lib/couleursContexte";
import type { CoteFlottant } from "@/lib/placementFlottant";
import { FlottantAncre } from "../../FlottantAncre";
import { IconeFournisseur } from "../IconeFournisseur";
import { ONGLETS_PANNEAU, type EntreePanneau, type OngletPanneau, type SectionPanneau, useSaisieContexte } from "./useSaisieContexte";

// Panneau "/" et "@" au-dessus de la barre de saisie (05/12/2026, refonte du 07/12/2026, demande de Bourama).
// Étroit, de la taille d'un petit menu, jamais de la largeur de la barre. Le "/" a un onglet par type
// (Skills, Connecteurs, Ressources, Bibliothèque) au lieu d'une longue liste où tout est empilé ; le "@"
// n'a que la liste des modèles. Aucun rappel de touches en bas. Ancré avec FlottantAncre (règle du dépôt) :
// il s'ouvre au dessus de la barre et se replace tout seul s'il manque de la place. Il ne contient aucune
// logique : tout vient de useSaisieContexte. Le clic ne retire jamais le focus du champ de texte, donc le
// clavier du téléphone reste ouvert.

// Au dessus de la barre d'abord (elle est en bas de l'écran), puis en dessous.
const COTES_PANNEAU: CoteFlottant[] = ["haut", "bas"];

const ICONES: Record<"skill" | "fichier" | "connecteur" | "ressource", LucideIcon> = {
  skill: Sparkles,
  fichier: FileText,
  connecteur: Plug,
  ressource: FileSearch,
};

const ICONE_ONGLET: Record<OngletPanneau, LucideIcon> = {
  skills: Sparkles,
  connecteurs: Plug,
  ressources: FileSearch,
  bibliotheque: FileText,
};

const TYPE_ONGLET: Record<OngletPanneau, "skill" | "fichier" | "connecteur" | "ressource"> = {
  skills: "skill",
  connecteurs: "connecteur",
  ressources: "ressource",
  bibliotheque: "fichier",
};

type Saisie = ReturnType<typeof useSaisieContexte>;

function libelleOnglet(onglet: SectionPanneau, textes: Saisie["textes"]): string {
  switch (onglet) {
    case "skills":
      return textes.sectionSkills;
    case "connecteurs":
      return textes.sectionConnecteurs;
    case "bibliotheque":
      return textes.sectionBibliotheque;
    case "ressources":
      return textes.sectionRessources;
    case "modeles":
      return textes.sectionModeles;
  }
}

export function PanneauSaisie({ saisie, ancreRef }: { saisie: Saisie; ancreRef: RefObject<HTMLElement | null> }) {
  const { ouvert, textes, entrees, indexActif, idEntree } = saisie;
  const panneauRef = useRef<HTMLDivElement | null>(null);

  // La ligne choisie au clavier reste toujours visible dans la liste.
  useEffect(() => {
    if (!ouvert || indexActif < 0) return;
    const entree = entrees[indexActif];
    if (!entree) return;
    document.getElementById(idEntree(entree.cle))?.scrollIntoView({ block: "nearest" });
  }, [ouvert, indexActif, entrees, idEntree]);

  if (!ouvert) return null;

  const titre = saisie.sousVue ? saisie.sousVue.serveurNom : saisie.mode === "arobase" ? textes.panneauModeles : libelleOnglet(saisie.onglet, textes);

  return (
    <FlottantAncre
      ancreRef={ancreRef}
      innerRef={panneauRef}
      cotes={COTES_PANNEAU}
      alignement="debut"
      className="w-72 max-w-[calc(100vw-2rem)] max-h-80 animate-cgpt-entree-modal rounded-2xl border border-dj-bordure bg-dj-surface shadow-lg">
      <div onMouseDown={(e) => e.preventDefault()}>
        {saisie.sousVue || saisie.mode === "arobase" ? (
          <div className="sticky top-0 z-10 flex items-center gap-1.5 bg-dj-surface px-3 pb-1 pt-2.5 text-[11px] font-semibold uppercase tracking-wide text-dj-texte-muet">
            {saisie.sousVue && (
              <button
                type="button"
                onClick={saisie.retourSousVue}
                aria-label={textes.retour}
                title={textes.retour}
                className="-ml-1 flex h-6 w-6 items-center justify-center rounded-lg text-dj-texte-muet transition-colors hover:bg-dj-surface-haute hover:text-dj-texte">
                <ArrowLeft size={14} aria-hidden />
              </button>
            )}
            <span className="min-w-0 truncate">{titre}</span>
          </div>
        ) : (
          <Onglets saisie={saisie} />
        )}

        <div id={saisie.idPanneau} role="listbox" aria-label={titre} className="px-1 pb-1">
          {saisie.chargement ? (
            <SqueletteLignes />
          ) : saisie.erreur ? (
            <div className="flex items-center justify-between gap-3 px-3 py-3 text-[13px] text-dj-texte-muet">
              <span>{textes.erreurChargement}</span>
              <button
                type="button"
                onClick={saisie.recharger}
                className="rounded-lg px-2 py-1 text-dj-texte transition-colors hover:bg-dj-surface-haute">
                {textes.reessayer}
              </button>
            </div>
          ) : entrees.length === 0 ? (
            <p className="px-3 py-3 text-[13px] text-dj-texte-muet">
              {saisie.requete
                ? textes.aucunResultat
                : saisie.sousVue
                  ? textes.aucuneRessource
                  : saisie.mode === "slash"
                    ? textes.rienAAjouter
                    : textes.aucunResultat}
            </p>
          ) : (
            entrees.map((entree, i) => <LigneEntree key={entree.cle} entree={entree} actif={i === indexActif} saisie={saisie} index={i} />)
          )}
        </div>

        {(saisie.message || saisie.raccourci) && !saisie.chargement && (
          <p className="border-t border-dj-bordure px-3 py-1.5 text-[11px] text-dj-texte-muet">{saisie.message ?? textes.listeTronquee}</p>
        )}
      </div>
    </FlottantAncre>
  );
}

// Quatre onglets en haut. Seul l'onglet actif montre son nom : les trois autres ne montrent que leur
// icône (nom en infobulle et pour les lecteurs d'écran), ce qui tient dans un panneau étroit.
function Onglets({ saisie }: { saisie: Saisie }) {
  const { textes, onglet } = saisie;
  return (
    <div role="tablist" aria-label={textes.typesElements} className="sticky top-0 z-10 flex gap-0.5 bg-dj-surface px-1.5 pt-1.5">
      {ONGLETS_PANNEAU.map((o) => {
        const Icone = ICONE_ONGLET[o];
        const actif = o === onglet;
        const couleur = COULEUR_TYPE_CONTEXTE[TYPE_ONGLET[o]];
        const nom = libelleOnglet(o, textes);
        return (
          <button
            key={o}
            type="button"
            role="tab"
            aria-selected={actif}
            aria-label={nom}
            title={nom}
            onClick={() => saisie.changerOnglet(o)}
            style={actif ? { borderBottomColor: couleur } : undefined}
            className={
              "flex h-8 min-w-0 items-center justify-center gap-1.5 rounded-t-lg border-b-2 px-2 text-[12px] font-medium transition-all duration-150 " +
              (actif
                ? "flex-[3] border-b-2 text-dj-texte"
                : "flex-1 border-transparent text-dj-texte-muet hover:bg-dj-surface-haute hover:text-dj-texte")
            }>
            <Icone size={14} aria-hidden style={{ color: actif ? couleur : undefined }} className="flex-shrink-0" />
            {actif && <span className="min-w-0 truncate">{nom}</span>}
          </button>
        );
      })}
    </div>
  );
}

function LigneEntree({ entree, actif, saisie, index }: { entree: EntreePanneau; actif: boolean; saisie: Saisie; index: number }) {
  const { textes } = saisie;
  const classeLigne =
    "flex w-full cursor-pointer items-center gap-2.5 rounded-xl px-2.5 py-2 text-left text-[13px] transition-colors " +
    (actif ? "bg-dj-surface-haute " : "");

  if (entree.genre === "modele") {
    return (
      <div
        id={saisie.idEntree(entree.cle)}
        role="option"
        aria-selected={actif}
        onClick={() => saisie.choisirEntree(entree)}
        onMouseMove={() => saisie.setIndexActif(index)}
        className={classeLigne + (entree.verrouille ? "text-dj-texte-muet" : entree.actif ? "text-dj-accent-1-texte" : "text-dj-texte")}>
        <span className="text-dj-texte">
          <IconeFournisseur distributeur={entree.distributeur} />
        </span>
        <span className="min-w-0 flex-1 truncate">{entree.label}</span>
        {entree.verrouille && entree.badge ? (
          <span title={entree.libelleVerrou} aria-label={entree.libelleVerrou} className="flex-shrink-0 rounded-md bg-dj-surface-haute px-1.5 py-0.5 text-[10px] font-semibold text-dj-texte-muet">
            {entree.badge}
          </span>
        ) : entree.verrouille ? (
          <Lock size={13} className="flex-shrink-0" aria-label={entree.libelleVerrou} />
        ) : entree.actif ? (
          <Check size={14} className="flex-shrink-0" aria-label={textes.modeleActif} />
        ) : null}
      </div>
    );
  }

  const Icone = ICONES[entree.element.type];
  // Dans l'onglet Ressources, la ligne est un connecteur : sa couleur est celle des ressources.
  const couleur = COULEUR_TYPE_CONTEXTE[entree.peutOuvrir ? "ressource" : entree.element.type];
  return (
    <div
      id={saisie.idEntree(entree.cle)}
      role="option"
      aria-selected={actif}
      onClick={() => saisie.choisirEntree(entree)}
      onMouseMove={() => saisie.setIndexActif(index)}
      className={classeLigne + "text-dj-texte"}>
      <Icone size={16} className="flex-shrink-0" style={{ color: couleur }} aria-hidden />
      <span className="min-w-0 flex-1">
        <span className="block truncate">{entree.element.nom}</span>
        {entree.detail && <span className="block truncate text-[12px] text-dj-texte-muet">{entree.detail}</span>}
      </span>
      {entree.dejaAjoute && <Check size={14} className="flex-shrink-0 text-dj-texte-muet" aria-label={textes.deja} />}
      {entree.peutOuvrir && <ChevronRight size={15} className="flex-shrink-0 text-dj-texte-muet" aria-label={textes.voirRessources(entree.element.nom)} />}
    </div>
  );
}

// Même forme que les lignes : rien ne saute quand les vraies lignes arrivent.
function SqueletteLignes() {
  return (
    <div aria-hidden className="space-y-1 px-1 py-1.5">
      {[0, 1, 2].map((i) => (
        <div key={i} className="flex animate-pulse items-center gap-2.5 rounded-xl px-1.5 py-2">
          <div className="h-4 w-4 flex-shrink-0 rounded bg-dj-surface-haute" />
          <div className="h-3 flex-1 rounded bg-dj-surface-haute" style={{ maxWidth: `${70 - i * 15}%` }} />
        </div>
      ))}
    </div>
  );
}
