"use client";

import { FlottantAncre } from "../FlottantAncre";
import { FondFlou } from "../FondFlou";
import { useEstDesktop } from "@/lib/useEstDesktop";
import { useEffect, useId, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Check, Lock } from "lucide-react";
import { IconeFournisseur } from "./IconeFournisseur";
import { ORDRE_DISTRIBUTEURS_AFFICHAGE, nomDistributeur } from "./barre/reglagesReponse";
import { GroupeFournisseur } from "./barre/GroupeFournisseur";
import { obtenirLocale } from "@/lib/i18n/locale";
import { useRouter } from "next/navigation";
import { noterEtapeListeAttente, urlPageAbonnements } from "@/lib/listeAttente";
import { effortApplique, effortsDuModele, libelleEffort, libelleParLangue, libelleTitreEffort } from "@/lib/effortModele";
import { definirEffortProchainMessage } from "@/lib/reglagesProchainMessage";
import { useReglagesProchainMessage } from "@/lib/useReglagesProchainMessage";

// libelles_reserve_abonnement : l'info-bulle du verrou d'un modèle réservé aux abonnés, par langue (renommé le
// 07/12/2026, avant libelles_bientot). libelles_badge : le badge à droite à la place du verrou, par langue (Max pour les
// modèles frontière, groupe 1). Les deux viennent du backend, qui les lit dans Supabase (table textes_modeles_llm),
// donc ils se changent sans toucher au code. Aucun mot de repli n'est écrit ici : sans texte, le verrou n'a pas d'info-bulle.
type ModeleDisponible = {
  modele_id: string;
  label: string;
  distributeur: string;
  nom_distributeur?: string | null;
  palier: string;
  // Efforts de réflexion acceptés par le modèle et celui par défaut, envoyés par le backend (lib/effortModele.ts).
  efforts?: string[];
  effort_defaut?: string | null;
  libelles_efforts?: Record<string, Record<string, string>>;
  libelle_effort_titre?: Record<string, string>;
  libelles_reserve_abonnement?: Record<string, string>;
  // Ancien nom, encore envoyé par le serveur pour les applications installées avant le 07/12/2026.
  libelles_bientot?: Record<string, string>;
  groupe?: number | null;
  libelles_badge?: Record<string, string>;
};

// Info-bulle du verrou et badge : la langue choisie, sinon le français, sinon rien (jamais de mot écrit ici).
function libelleVerrou(modele: ModeleDisponible): string {
  return libelleParLangue(modele.libelles_reserve_abonnement ?? modele.libelles_bientot);
}

// Badge devant le nom du modèle : vide quand le modèle n'en a pas.
function libelleBadge(libelles?: Record<string, string>): string {
  return libelleParLangue(libelles);
}

/**
 * Bouton du modèle, en haut au milieu du chat (14/10/2026, demande Bourama). Il montre
 * le nom du modèle actif avec l'icône de son fournisseur. Il n'y a plus de choix "Auto"
 * (15/10/2026) : le modèle actif est toujours un vrai modèle, voir lib/modeleActif.ts.
 * Au clic il déplie la liste de tous les modèles, groupés par
 * fournisseur dans le même ordre que partout ailleurs (reglagesReponse.ts). Chaque
 * fournisseur est une liste dépliable, dépliée par défaut (GroupeFournisseur.tsx).
 *
 * Le niveau d'effort de réflexion du modèle actif suit son nom, en gris, séparé par un point au milieu,
 * et sans chevron (30/11/2026, demande Bourama, comme le sélecteur de Claude) : c'est l'effort réellement appliqué (lib/effortModele.ts),
 * donc il change avec le modèle et avec la ligne d'efforts tout en haut du panneau (05/12/2026, demande Bourama,
 * l'effort a quitté la barre de saisie) : les niveaux du modèle actif côte à côte, rien quand le modèle n'a
 * aucun réglage d'effort.
 *
 * Il remplace la ligne "Modèle" du bouton Réglages de la barre de saisie. Les données
 * (liste, modèle choisi) et le stockage du choix (lib/reglagesProchainMessage.ts)
 * sont ceux d'avant : seul l'endroit où l'on choisit change. Les modèles pas encore
 * ouverts (modelesReserveAbonnement, envoyés par le backend) sont montrés grisés avec un verrou
 * (et le badge Max pour les modèles frontière), à la suite des modèles utilisables de leur fournisseur. Le canal en direct garde,
 * lui, la ligne Modèle dans son propre bouton Réglages.
 *
 * Se ferme au clic extérieur, à la touche Echap et après un choix. L'ouverture et la
 * fermeture glissent et s'estompent, jamais d'affichage brut.
 */
export function SelecteurModeleHaut({
  modelesDisponibles,
  modelesReserveAbonnement = [],
  modeleSelectionne,
  onModeleChange,
  dansEntete = false,
}: {
  modelesDisponibles: ModeleDisponible[];
  // Modèles à crédit montrés grisés avec un verrou, jamais choisissables.
  modelesReserveAbonnement?: ModeleDisponible[];
  // Modèle actif déjà résolu (lib/modeleActif.ts), toujours présent dans la liste.
  modeleSelectionne: string | null;
  onModeleChange: (modeleId: string) => void;
  // Chat collé à droite (28/11/2026, demande Bourama) : le bouton est dans l'en-tête, à côté du
  // titre de la conversation et des boutons, toujours au centre. Son nom se coupe par des points de
  // suspension quand la place manque (30/11/2026), sans jamais passer sous les boutons. La liste s'ouvre sous l'en-tête, centrée (la colonne du chat coupe ce qui
  // dépasse, voir CadreChatLateral.tsx). Aussi dans la fenêtre flottante (paramètres).
  dansEntete?: boolean;
}) {
  const [ouvert, setOuvert] = useState(false);
  const router = useRouter();
  const idListe = useId();
  const racineRef = useRef<HTMLDivElement>(null);
  // Téléphone : le panneau vit dans le corps de la page (FlottantAncre), plus dans la racine.
  const panneauTelephoneRef = useRef<HTMLDivElement | null>(null);
  const estDesktop = useEstDesktop();
  const { effort } = useReglagesProchainMessage();

  useEffect(() => {
    if (!ouvert) return;
    function gererClicExterieur(e: MouseEvent) {
      const cible = e.target as Node;
      if (racineRef.current?.contains(cible) || panneauTelephoneRef.current?.contains(cible)) return;
      setOuvert(false);
    }
    function gererTouche(e: KeyboardEvent) {
      if (e.key === "Escape") setOuvert(false);
    }
    document.addEventListener("mousedown", gererClicExterieur);
    document.addEventListener("keydown", gererTouche);
    return () => {
      document.removeEventListener("mousedown", gererClicExterieur);
      document.removeEventListener("keydown", gererTouche);
    };
  }, [ouvert]);

  // Première étape de l'entonnoir de la liste d'attente : le sélecteur s'ouvre alors qu'il montre des
  // modèles verrouillés. Une note par ouverture, jamais bloquante (voir lib/listeAttente.ts).
  const aDesModelesReserves = modelesReserveAbonnement.length > 0;
  useEffect(() => {
    if (ouvert && aDesModelesReserves) noterEtapeListeAttente("selecteur_ouvert", null, obtenirLocale());
  }, [ouvert, aDesModelesReserves]);

  // Un clic sur un modèle verrouillé ouvre la page des abonnements (18/11/2026, avant c'était une fenêtre).
  function ouvrirListeAttente(modele: ModeleDisponible) {
    noterEtapeListeAttente("modele_grise_clique", modele.modele_id, obtenirLocale());
    setOuvert(false);
    router.push(urlPageAbonnements(modele.modele_id, modele.label));
  }

  // Même règle que la ligne Modèle de Réglages : sans liste, pas de bouton.
  if (modelesDisponibles.length === 0) return null;

  const modeleActif = modelesDisponibles.find((m) => m.modele_id === modeleSelectionne) ?? null;
  // Le modèle n'a aucun réglage d'effort (null) : pas de niveau à côté du nom.
  const effortAffiche = effortApplique(modeleActif ?? undefined, effort);

  function choisir(modeleId: string) {
    onModeleChange(modeleId);
    setOuvert(false);
  }

  // Le contenu du panneau, partagé par ordinateur (panneau sous le bouton) et téléphone (panneau posé dans le corps de la page,
  // sur un fond flou).
  const contenuPanneau = (
    <>
              {effortAffiche && (
                <div role="radiogroup" aria-label={libelleTitreEffort(modeleActif ?? undefined)} className="flex flex-wrap gap-1 border-b border-dj-bordure p-1.5">
                  {effortsDuModele(modeleActif ?? undefined).map((niveau) => (
                    <button
                      key={niveau}
                      type="button"
                      role="radio"
                      aria-checked={effortAffiche === niveau}
                      onClick={() => definirEffortProchainMessage(niveau)}
                      className={
                        "rounded-lg px-2 py-1 text-xs transition-colors " +
                        (effortAffiche === niveau
                          ? "bg-dj-surface-haute font-medium text-dj-accent-1-texte"
                          : "text-dj-texte-muet hover:bg-dj-surface-haute hover:text-dj-texte")
                      }>
                      {libelleEffort(modeleActif ?? undefined, niveau)}
                    </button>
                  ))}
                </div>
              )}
              <div id={idListe} role="listbox" className="max-h-[min(24rem,60vh)] overflow-y-auto p-1">
              {ORDRE_DISTRIBUTEURS_AFFICHAGE.filter(
                (d) => modelesDisponibles.some((m) => m.distributeur === d) || modelesReserveAbonnement.some((m) => m.distributeur === d)
              ).map(
                (distributeur) => (
                  <GroupeFournisseur key={distributeur} libelle={nomDistributeur(distributeur, [...modelesDisponibles, ...modelesReserveAbonnement])}>
                    {modelesDisponibles
                      .filter((m) => m.distributeur === distributeur)
                      .map((m) => (
                        <OptionModele
                          key={m.modele_id}
                          actif={modeleSelectionne === m.modele_id}
                          distributeur={m.distributeur}
                          onClick={() => choisir(m.modele_id)}>
                          {m.label}
                        </OptionModele>
                      ))}
                    {modelesReserveAbonnement
                      .filter((m) => m.distributeur === distributeur)
                      .map((m) => (
                        <OptionModele
                          key={m.modele_id}
                          actif={false}
                          verrouille
                          libelleVerrou={libelleVerrou(m)}
                          badge={libelleBadge(m.libelles_badge)}
                          distributeur={m.distributeur}
                          onClick={() => ouvrirListeAttente(m)}>
                          {m.label}
                        </OptionModele>
                      ))}
                  </GroupeFournisseur>
                )
              )}
              </div>
    </>
  );

  return (
    <div ref={racineRef} className={"pointer-events-auto" + (dansEntete ? " min-w-0 max-w-full" : " relative")}>
      <button
        type="button"
        onClick={() => setOuvert((v) => !v)}
        aria-haspopup="listbox"
        aria-expanded={ouvert}
        aria-controls={idListe}
        className={
          "flex items-center rounded-xl text-sm font-medium text-dj-texte transition-colors hover:bg-dj-surface-haute " +
          (dansEntete ? "max-w-full gap-1.5 whitespace-nowrap px-2 py-1" : "max-w-[70vw] gap-2 px-3 py-1.5")
        }
      >
        <IconeFournisseur distributeur={modeleActif?.distributeur ?? null} />
        <span className="flex min-w-0 items-baseline gap-1.5">
          <span data-etiquette-modele="" className="truncate whitespace-nowrap">{modeleActif?.label ?? ""}</span>
          {effortAffiche && (
            <motion.span
              key={effortAffiche}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.15, ease: "easeOut" }}
              className="flex flex-shrink-0 items-baseline gap-1.5 whitespace-nowrap font-normal text-dj-texte-muet">
              <span aria-hidden="true">·</span>
              <span>{libelleEffort(modeleActif ?? undefined, effortAffiche)}</span>
            </motion.span>
          )}
        </span>
      </button>

      {/* Téléphone seulement (09/12/2026) : le contenu derrière est flouté pour bien lire la liste des modèles. */}
      {ouvert && !estDesktop && (
        <>
          <FondFlou />
          <FlottantAncre
            ancreRef={racineRef}
            innerRef={panneauTelephoneRef}
            cotes={["bas", "haut"]}
            alignement="centre"
            ecart={4}
            role="dialog"
            className="w-72 max-w-[calc(100vw-2rem)] animate-cgpt-entree-modal overflow-hidden rounded-2xl border border-dj-bordure bg-dj-surface shadow-lg">
            {contenuPanneau}
          </FlottantAncre>
        </>
      )}

      <AnimatePresence>
        {ouvert && estDesktop && (
          <div
            className={
              dansEntete
                ? "absolute left-1/2 top-full z-30 mt-1 w-72 max-w-[calc(100%-1.5rem)] -translate-x-1/2"
                : "absolute left-1/2 top-full z-30 mt-1 w-72 max-w-[calc(100vw-2rem)] -translate-x-1/2"
            }>
            <motion.div
              initial={{ opacity: 0, y: -6, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -6, scale: 0.98 }}
              transition={{ duration: 0.15, ease: "easeOut" }}
              className="overflow-hidden rounded-2xl border border-dj-bordure bg-dj-surface shadow-lg">
              {contenuPanneau}
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}

function OptionModele({
  actif,
  verrouille = false,
  libelleVerrou = "",
  badge = "",
  distributeur,
  onClick,
  children,
}: {
  actif: boolean;
  // Modèle à crédit pas encore ouvert : grisé avec un verrou, jamais choisissable. Un clic ouvre la
  // page des abonnements (components/abonnements/PageAbonnements.tsx).
  verrouille?: boolean;
  // Info-bulle et nom accessible du verrou (réglés dans Supabase, voir libelleVerrou plus haut ; vide sans texte).
  libelleVerrou?: string;
  // Badge Max des modèles frontière, à droite à la place du verrou ; vide sans badge.
  badge?: string;
  distributeur: string | null;
  onClick: () => void;
  children: string;
}) {
  return (
    <button
      type="button"
      role="option"
      aria-selected={actif}
      onClick={onClick}
      className={
        "flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-left text-[13px] transition-colors " +
        (verrouille ? "text-dj-texte-muet hover:bg-dj-surface-haute " : "hover:bg-dj-surface-haute ") +
        (actif ? "text-dj-accent-1-texte" : verrouille ? "" : "text-dj-texte")
      }>
      {/* Le logo du fournisseur n'est jamais grisé, même sur une ligne verrouillée : plus d'opacité, et les logos
          d'une seule couleur (GPT, Grok, Z.ai), qui suivent la couleur du texte, gardent la couleur normale. */}
      <span className={verrouille ? "text-dj-texte" : ""}>
        <IconeFournisseur distributeur={distributeur} />
      </span>
      <span className="min-w-0 flex-1 truncate">{children}</span>
      {/* Le badge (Max) prend la place du verrou, sur la ligne grisée ; sans badge, c'est le verrou. */}
      {verrouille && badge && (
        <span
          title={libelleVerrou || undefined}
          aria-label={libelleVerrou || undefined}
          className="flex-shrink-0 rounded-full bg-dj-accent-1 px-1.5 py-0.5 text-[10px] font-bold leading-none text-[#1A0D02]">
          {badge}
        </span>
      )}
      {verrouille && !badge && <Lock size={13} aria-label={libelleVerrou || undefined} role="img" className="flex-shrink-0 text-dj-texte-muet" />}
      {actif && <Check size={14} className="flex-shrink-0" />}
    </button>
  );
}
