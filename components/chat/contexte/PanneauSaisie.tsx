"use client";

import { useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, Check, ChevronRight, FileSearch, FileText, Lock, Plug, Sparkles, type LucideIcon } from "lucide-react";
import { IconeFournisseur } from "../IconeFournisseur";
import type { EntreePanneau, SectionPanneau, useSaisieContexte } from "./useSaisieContexte";

// Panneau "/" et "@" posé juste au-dessus de la barre de saisie (05/12/2026, demande de Bourama).
// Il ne contient aucune logique : tout vient de useSaisieContexte. Il apparaît et disparaît en
// glissant et en s'estompant, comme le sélecteur de modèle du haut du chat. Le clic ne retire jamais
// le focus du champ de texte, donc le clavier du téléphone reste ouvert.

const ICONES: Record<"skill" | "fichier" | "connecteur" | "ressource", LucideIcon> = {
  skill: Sparkles,
  fichier: FileText,
  connecteur: Plug,
  ressource: FileSearch,
};

type Saisie = ReturnType<typeof useSaisieContexte>;

function libelleSection(section: SectionPanneau, textes: Saisie["textes"]): string {
  switch (section) {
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

export function PanneauSaisie({ saisie }: { saisie: Saisie }) {
  const { ouvert, textes, entrees, indexActif, idEntree } = saisie;

  // La ligne choisie au clavier reste toujours visible dans la liste.
  useEffect(() => {
    if (!ouvert || indexActif < 0) return;
    const entree = entrees[indexActif];
    if (!entree) return;
    document.getElementById(idEntree(entree.cle))?.scrollIntoView({ block: "nearest" });
  }, [ouvert, indexActif, entrees, idEntree]);

  const titre = saisie.sousVue
    ? saisie.sousVue.serveurNom
    : saisie.mode === "arobase"
      ? textes.panneauModeles
      : textes.panneauAjouter;

  return (
    <AnimatePresence>
      {ouvert && (
        <motion.div
          key="panneau-saisie"
          initial={{ opacity: 0, y: 8, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 8, scale: 0.98 }}
          transition={{ duration: 0.15, ease: "easeOut" }}
          onMouseDown={(e) => e.preventDefault()}
          className="absolute inset-x-0 bottom-full z-30 mb-2 flex max-h-[min(24rem,50vh)] flex-col overflow-hidden rounded-2xl border border-dj-bordure bg-dj-surface shadow-lg">
          <div className="flex shrink-0 items-center gap-1.5 px-3 pb-1 pt-2.5 text-[11px] font-semibold uppercase tracking-wide text-dj-texte-muet">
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

          <div id={saisie.idPanneau} role="listbox" aria-label={titre} className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-1 pb-1">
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
              entrees.map((entree, i) => (
                <div key={entree.cle}>
                  {(i === 0 || entrees[i - 1].section !== entree.section) && !saisie.sousVue && saisie.mode === "slash" && (
                    <div className="px-2.5 pb-0.5 pt-2 text-[10px] font-semibold uppercase tracking-wide text-dj-texte-muet">
                      {libelleSection(entree.section, textes)}
                    </div>
                  )}
                  <LigneEntree entree={entree} actif={i === indexActif} saisie={saisie} index={i} />
                </div>
              ))
            )}
          </div>

          {(saisie.message || saisie.raccourci) && !saisie.chargement && (
            <p className="shrink-0 border-t border-dj-bordure px-3 py-1.5 text-[11px] text-dj-texte-muet">
              {saisie.message ?? textes.listeTronquee}
            </p>
          )}
          {/* Le rappel des touches n'a de sens qu'avec un clavier : caché sur téléphone. */}
          <p className="hidden shrink-0 border-t border-dj-bordure px-3 py-1.5 text-[11px] text-dj-texte-muet md:block">
            {textes.aideClavier}
          </p>
        </motion.div>
      )}
    </AnimatePresence>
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
  return (
    <div
      id={saisie.idEntree(entree.cle)}
      role="option"
      aria-selected={actif}
      onClick={() => saisie.choisirEntree(entree)}
      onMouseMove={() => saisie.setIndexActif(index)}
      className={classeLigne + "text-dj-texte"}>
      <Icone size={16} className="flex-shrink-0 text-dj-texte-muet" aria-hidden />
      <span className="min-w-0 flex-1">
        <span className="block truncate">{entree.element.nom}</span>
        {entree.detail && <span className="block truncate text-[12px] text-dj-texte-muet">{entree.detail}</span>}
      </span>
      {entree.dejaAjoute && <Check size={14} className="flex-shrink-0 text-dj-texte-muet" aria-label={textes.deja} />}
      {entree.peutOuvrir && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            saisie.ouvrirSousVue(entree.element.id, entree.element.nom);
          }}
          aria-label={textes.voirRessources(entree.element.nom)}
          title={textes.voirRessources(entree.element.nom)}
          className="flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-lg text-dj-texte-muet transition-colors hover:bg-dj-surface hover:text-dj-texte">
          <ChevronRight size={15} aria-hidden />
        </button>
      )}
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
