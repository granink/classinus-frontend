"use client";

// Liste des conversations de l'historique du chat (01/10/2026, demande
// Bourama : plein ecran, epingler, renommer, supprimer, et ne pas tout
// charger d'un coup). Partagee par le popup de la barre de gauche, la vue
// plein ecran, le tiroir mobile et le mini chat, pour que tous se
// comportent pareil. Lit les donnees et les actions dans ContexteChat
// (lib/contexteChat.tsx) ; le parent ne fournit que ce qui depend de
// l'ecran (quelle conversation est ouverte, quoi faire au clic).

import { useCallback, useContext, useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { ArrowDown, ArrowUp, Check, ChevronRight, GripVertical, MessageSquare, MoreVertical, Pencil, Pin, PinOff, Trash2, X } from "lucide-react";
import { ContexteChat, type FilConversation } from "@/lib/contexteChat";
import { useFermetureAnimee } from "@/lib/useFermetureAnimee";
import { useLocale } from "@/lib/i18n/useLocale";
import type { Locale } from "@/lib/i18n/locale";
import { dateBulleFil } from "@/lib/datesHistorique";
import { BulleFil, useBulleSurvolFil } from "@/components/chat/BulleFil";

export const LONGUEUR_MAX_TITRE = 80;
// Distance (px) avant la fin de la liste a laquelle on charge deja la suite,
// pour que le defilement ne bute jamais sur un vide.
const MARGE_CHARGEMENT_PX = 160;
// Rythme de mise a jour des "il y a X min" tant que la liste est affichee.
const RAFRAICHISSEMENT_DATES_MS = 60_000;
export const LARGEUR_MENU_PX = 192;
export const HAUTEUR_MENU_PX = 140;
// Place prise par chacune des deux entrees Monter et Descendre du menu d'un epingle.
const HAUTEUR_ENTREE_MENU_PX = 36;
// La personne a laisse la section Epingles ouverte ou fermee : on la retrouve ainsi
// a la reouverture du panneau (18/12/2026, demande de Bourama).
const CLE_EPINGLES_OUVERTS = "classinus.historique.epingles-ouverts";
// Nombre maximum de pages chargees d'office pour retrouver la conversation ouverte.
const MAX_PAGES_RECHERCHE_ACTIVE = 15;
const MAX_ESSAIS_DEFILEMENT_ACTIVE = 10;

type Glisse = { cle: string; dy: number; index: number; cible: number; hauteur: number };

// Retient comment la section Epingles a ete laissee.
function lireEpinglesOuverts(): boolean {
  try {
    return window.localStorage.getItem(CLE_EPINGLES_OUVERTS) === "1";
  } catch {
    return false;
  }
}

// Le serveur coupe les titres de plus de 80 caracteres et y ajoute "…" : on ne l'affiche jamais
// (18/12/2026, demande de Bourama : aucun point de suspension, ni dans la liste ni dans la bulle).
export function titreSansPoints(titre: string): string {
  return titre.replace(/\s*(…|\.{3})\s*$/, "").trim();
}

// Dans les barres laterales : seulement les premiers mots de la conversation.
const MOTS_TITRE_BARRE = 4;
export function titreCourt(titre: string): string {
  return titreSansPoints(titre).split(/\s+/).slice(0, MOTS_TITRE_BARRE).join(" ");
}

function cleFil(fil: FilConversation): string {
  return fil.conversation_id ?? "legacy";
}

type GroupeDate = { cle: string; libelle: string; fils: FilConversation[] };

function majuscule(texte: string): string {
  return texte.charAt(0).toUpperCase() + texte.slice(1);
}

// Groupe de date d'un fil : jours recents, puis semaines (jusqu'a 5 Sem selon la date),
// puis Mois dernier, puis un groupe par mois (annee affichee seulement
// pour les annees passees).
function groupeDeDate(iso: string, maintenant: Date, locale: "fr" | "en"): { cle: string; libelle: string } {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return { cle: "inconnu", libelle: locale === "en" ? "Older" : "Plus ancien" };
  const debutJour = (x: Date) => new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime();
  const ecart = Math.max(0, Math.round((debutJour(maintenant) - debutJour(d)) / 86400000));
  if (ecart === 0) return { cle: "aujourdhui", libelle: locale === "en" ? "Today" : "Aujourd'hui" };
  if (ecart === 1) return { cle: "hier", libelle: locale === "en" ? "Yesterday" : "Hier" };
  if (ecart === 2) return { cle: "avant-hier", libelle: locale === "en" ? "Day before yesterday" : "Avant-hier" };
  // Les semaines vont jusqu'au meme jour du mois dernier (ramene au dernier
  // jour du mois dernier s'il est plus court), donc 28 a 31 jours selon la date.
  const dernierJourMoisDernier = new Date(maintenant.getFullYear(), maintenant.getMonth(), 0).getDate();
  const memeJourMoisDernier = new Date(
    maintenant.getFullYear(),
    maintenant.getMonth() - 1,
    Math.min(maintenant.getDate(), dernierJourMoisDernier)
  );
  const limiteSemaines = Math.round((debutJour(maintenant) - memeJourMoisDernier.getTime()) / 86400000);
  if (ecart <= limiteSemaines) {
    const semaines = Math.ceil(ecart / 7);
    return { cle: `sem-${semaines}`, libelle: locale === "en" ? `${semaines} weeks ago` : `Il y a ${semaines} Sem` };
  }
  const moisEcoules = (maintenant.getFullYear() - d.getFullYear()) * 12 + (maintenant.getMonth() - d.getMonth());
  if (moisEcoules === 1) return { cle: "mois-dernier", libelle: locale === "en" ? "Last month" : "Mois dernier" };
  const nomMois = majuscule(d.toLocaleDateString(locale === "en" ? "en-US" : "fr-FR", { month: "long" }));
  const libelle = d.getFullYear() === maintenant.getFullYear() ? nomMois : `${nomMois} ${d.getFullYear()}`;
  return { cle: `mois-${d.getFullYear()}-${d.getMonth()}`, libelle };
}

// Regroupe des fils deja tries du plus recent au plus ancien ; l'ordre des
// groupes suit donc celui des fils, et un groupe vide n'existe jamais.
function regrouperParDate(fils: FilConversation[], locale: "fr" | "en"): GroupeDate[] {
  const maintenant = new Date();
  const groupes: GroupeDate[] = [];
  for (const fil of fils) {
    const { cle, libelle } = groupeDeDate(fil.derniere_activite, maintenant, locale);
    const dernier = groupes[groupes.length - 1];
    if (dernier && dernier.cle === cle) dernier.fils.push(fil);
    else groupes.push({ cle, libelle, fils: [fil] });
  }
  return groupes;
}

type PropsListe = {
  conversationActiveId?: string | null;
  onSelectionner: (fil: FilConversation) => void;
  // Appelee apres une suppression reussie (le parent remet par exemple le
  // chat sur une nouvelle conversation si c'etait celle qui etait ouverte).
  onSupprimee?: (fil: FilConversation) => void;
  // "pleinEcran" : lignes plus grandes, colonne centree.
  variante?: "popup" | "pleinEcran";
  // Classes du conteneur qui defile (hauteur max, bordures...).
  className?: string;
  // Dit au parent quand une ligne est en cours d'edition (menu des trois
  // points ouvert, renommage, confirmation de suppression). Sert a la barre
  // laterale, qui se replie quand la souris la quitte : elle doit rester
  // ouverte tant qu'une edition est en cours (le menu est pose dans le body,
  // donc la souris quitte la barre en l'utilisant).
  onOccupe?: (occupe: boolean) => void;
  // Fourni quand la liste ne defile pas elle-meme : c'est la zone du parent qui
  // defile (barre laterale et menu du telephone). null tant que cette zone
  // n'est pas encore affichee.
  defilementParent?: HTMLElement | null;
  // Fourni quand toucher la conversation deja ouverte doit faire quelque chose
  // (sur telephone : refermer le menu) ; sinon cette ligne reste inactive.
  onChoisirActive?: () => void;
};

export function ListeHistorique({
  conversationActiveId,
  onSelectionner,
  onSupprimee,
  variante = "popup",
  className = "",
  onOccupe,
  defilementParent,
  onChoisirActive,
}: PropsListe) {
  const locale = useLocale();
  const ctx = useContext(ContexteChat);
  const historique = ctx?.historique ?? [];
  const aPlus = ctx?.historiqueAPlus ?? false;
  const chargementPlus = ctx?.chargementPlusHistorique ?? false;
  const erreurPlus = ctx?.erreurPlusHistorique ?? false;
  const erreurAction = ctx?.erreurActionHistorique ?? null;
  const chargerPlus = ctx?.chargerPlusHistorique;

  const racineRef = useRef<HTMLDivElement | null>(null);
  const sentinelleRef = useRef<HTMLDivElement>(null);
  // A chaque ouverture de la liste : Epingles comme la personne l'a laisse (plie la
  // premiere fois), tous les groupes de dates deplies (on ne retient que ceux que la
  // personne a replies).
  const [epinglesOuverts, setEpinglesOuverts] = useState(lireEpinglesOuverts);
  function basculerEpingles() {
    setEpinglesOuverts((v) => {
      const apres = !v;
      try {
        window.localStorage.setItem(CLE_EPINGLES_OUVERTS, apres ? "1" : "0");
      } catch (erreurIgnoree) {
        console.debug("ListeHistorique : erreur ignorée", erreurIgnoree); // Stockage indisponible : l'etat reste valable pour cette ouverture.
      }
      return apres;
    });
  }
  const [groupesFermes, setGroupesFermes] = useState<Set<string>>(() => new Set());

  // Epingles : dans l'ordre recu (le plus recemment epingle en premier).
  // Recents : toujours du plus recemment actif au plus ancien, meme apres
  // un desepinglage ou l'ajout local d'une nouvelle conversation.
  const epingles = historique.filter((f) => f.epingle);
  const recents = historique
    .filter((f) => !f.epingle)
    .sort((a, b) => Date.parse(b.derniere_activite) - Date.parse(a.derniere_activite));

  const groupes = regrouperParDate(recents, locale);
  // 18/12/2026, demande de Bourama : le chargement ne s'arrete jamais parce que des
  // groupes sont replies. Quand la liste devient courte, le bas est visible et la suite
  // se charge, jusqu'a voir le titre des groupes suivants comme si tout etait charge.

  function basculerGroupe(cle: string) {
    setGroupesFermes((avant) => {
      const apres = new Set(avant);
      if (apres.has(cle)) apres.delete(cle);
      else apres.add(cle);
      return apres;
    });
  }

  // Charge la page suivante quand le bas de la liste approche (defilement
  // progressif). Le conteneur observe est celui qui defile : la liste, ou la
  // zone du parent.
  useEffect(() => {
    const racine = defilementParent === undefined ? racineRef.current : defilementParent;
    const sentinelle = sentinelleRef.current;
    if (!racine || !sentinelle || !aPlus || erreurPlus || !chargerPlus) return;
    const observateur = new IntersectionObserver(
      (entrees) => {
        if (entrees.some((e) => e.isIntersecting)) void chargerPlus();
      },
      { root: racine, rootMargin: `0px 0px ${MARGE_CHARGEMENT_PX}px 0px` }
    );
    observateur.observe(sentinelle);
    return () => observateur.disconnect();
    // historique.length : apres chaque page recue la sentinelle est
    // observee a nouveau (elle est deja visible si la liste reste courte).
    // groupesFermes et epinglesOuverts : replier ou deplier change la hauteur de la liste,
    // on observe donc a nouveau la sentinelle, deja visible si la liste est devenue courte.
  }, [aPlus, erreurPlus, chargerPlus, historique.length, defilementParent, groupesFermes, epinglesOuverts]);

  // A la reouverture du panneau, la conversation ouverte doit etre visible sans avoir a
  // defiler : on charge les pages necessaires pour la trouver, puis on centre sa ligne.
  const defilementActiveFait = useRef(false);
  const pagesRechercheActive = useRef(0);
  const [essaiDefilement, setEssaiDefilement] = useState(0);
  useEffect(() => {
    if (defilementActiveFait.current || !conversationActiveId) return;
    const zone = defilementParent === undefined ? racineRef.current : defilementParent;
    const racine = racineRef.current;
    if (!zone || !racine) return;
    const ligne = racine.querySelector<HTMLElement>("[data-fil-actif]");
    if (ligne) {
      const rz = zone.getBoundingClientRect();
      if (rz.height === 0) {
        // Panneau encore en train de s'ouvrir : on reessaie un peu plus tard.
        if (essaiDefilement >= MAX_ESSAIS_DEFILEMENT_ACTIVE) return;
        const minuteur = setTimeout(() => setEssaiDefilement((n) => n + 1), 150);
        return () => clearTimeout(minuteur);
      }
      const rl = ligne.getBoundingClientRect();
      zone.scrollTop += rl.top - rz.top - rz.height / 2 + rl.height / 2;
      defilementActiveFait.current = true;
      return;
    }
    // Chargee mais cachee (section repliee) : rien a montrer.
    if (historique.some((f) => f.conversation_id === conversationActiveId)) return;
    if (aPlus && !chargementPlus && !erreurPlus && chargerPlus && pagesRechercheActive.current < MAX_PAGES_RECHERCHE_ACTIVE) {
      pagesRechercheActive.current += 1;
      void chargerPlus();
    }
  }, [historique, conversationActiveId, defilementParent, aPlus, chargementPlus, erreurPlus, chargerPlus, essaiDefilement]);

  // Deplacement d'une conversation epinglee : par poignee (souris et doigt) ou par le menu.
  const [glisse, setGlisse] = useState<Glisse | null>(null);
  const glisseRef = useRef<Glisse | null>(null);
  const finGlisserRef = useRef<(() => void) | null>(null);
  useEffect(() => () => finGlisserRef.current?.(), []);

  function deplacerEpingle(de: number, vers: number) {
    const cles = epingles.map(cleFil);
    if (de < 0 || de >= cles.length || vers < 0 || vers >= cles.length || de === vers) return;
    const [deplace] = cles.splice(de, 1);
    cles.splice(vers, 0, deplace);
    ctx?.reordonnerEpingles(cles);
  }

  function commencerGlisser(e: React.PointerEvent, cle: string) {
    if (e.button !== 0) return;
    const racine = racineRef.current;
    if (!racine) return;
    e.preventDefault();
    const lignes = Array.from(racine.querySelectorAll<HTMLElement>("[data-epingle-cle]"));
    const index = lignes.findIndex((l) => l.dataset.epingleCle === cle);
    if (index < 0) return;
    const rects = lignes.map((l) => l.getBoundingClientRect());
    const centres = rects.map((r) => r.top + r.height / 2);
    const departY = e.clientY;
    const depart: Glisse = { cle, dy: 0, index, cible: index, hauteur: rects[index].height };
    glisseRef.current = depart;
    setGlisse(depart);

    function bouger(ev: PointerEvent) {
      const dy = ev.clientY - departY;
      const centre = centres[index] + dy;
      let cible = 0;
      for (let j = 0; j < centres.length; j++) if (j !== index && centres[j] < centre) cible++;
      const etat = { ...depart, dy, cible };
      glisseRef.current = etat;
      setGlisse(etat);
    }
    function retirer() {
      window.removeEventListener("pointermove", bouger);
      window.removeEventListener("pointerup", finir);
      window.removeEventListener("pointercancel", finir);
      finGlisserRef.current = null;
    }
    function finir(ev: PointerEvent) {
      retirer();
      const etat = glisseRef.current;
      glisseRef.current = null;
      setGlisse(null);
      if (ev.type === "pointerup" && etat && etat.cible !== etat.index) deplacerEpingle(etat.index, etat.cible);
    }
    window.addEventListener("pointermove", bouger);
    window.addEventListener("pointerup", finir);
    window.addEventListener("pointercancel", finir);
    finGlisserRef.current = retirer;
  }

  function decalageEpingle(index: number): number {
    if (!glisse) return 0;
    if (index === glisse.index) return glisse.dy;
    if (glisse.index < glisse.cible && index > glisse.index && index <= glisse.cible) return -glisse.hauteur;
    if (glisse.index > glisse.cible && index >= glisse.cible && index < glisse.index) return glisse.hauteur;
    return 0;
  }

  const grand = variante === "pleinEcran";

  const [maintenant, setMaintenant] = useState(() => new Date());
  useEffect(() => {
    const minuteur = setInterval(() => setMaintenant(new Date()), RAFRAICHISSEMENT_DATES_MS);
    return () => clearInterval(minuteur);
  }, []);
  // Une conversation recue ou mise a jour entre deux rafraichissements ne doit
  // pas etre comparee a une heure ancienne.
  useEffect(() => setMaintenant(new Date()), [historique.length]);

  // Lignes en cours d'edition, par cle : on previent le parent seulement
  // quand on passe de "aucune" a "au moins une" et inversement.
  const lignesOccupeesRef = useRef<Set<string>>(new Set());
  const signalerActivite = useCallback(
    (cle: string, actif: boolean) => {
      const lignes = lignesOccupeesRef.current;
      const avant = lignes.size > 0;
      if (actif) lignes.add(cle);
      else lignes.delete(cle);
      const apres = lignes.size > 0;
      if (avant !== apres) onOccupe?.(apres);
    },
    [onOccupe]
  );

  function rendreLignes(fils: FilConversation[], sontEpingles = false) {
    return fils.map((fil, index) => (
      <LigneFil
        key={cleFil(fil)}
        rang={
          sontEpingles
            ? {
                index,
                total: fils.length,
                dy: decalageEpingle(index),
                enGlisse: glisse?.index === index,
                glisseActif: glisse !== null,
                onGlisser: (e) => commencerGlisser(e, cleFil(fil)),
                onDeplacer: (delta) => deplacerEpingle(index, index + delta),
              }
            : undefined
        }
        fil={fil}
        estActive={fil.conversation_id === conversationActiveId}
        grand={grand}
        onSelectionner={onSelectionner}
        onChoisirActive={onChoisirActive}
        onSupprimee={onSupprimee}
        onActivite={signalerActivite}
        maintenant={maintenant}
        locale={locale}
      />
    ));
  }

  return (
    <div
      ref={racineRef}
      data-dj-sans-barre-mobile=""
      className={`${defilementParent === undefined ? "dj-scroll-isole overflow-y-auto " : ""}${className}`}
    >
      <div>
        {erreurAction && (
          <p role="alert" className="animate-dj-fade-in-rapide px-2.5 pb-1.5 pt-1 text-xs text-red-500">
            {erreurAction}
          </p>
        )}

        {epingles.length > 0 && (
          <SectionPliable
            Icone={Pin}
            titre={locale === "en" ? "Pinned" : "Épinglés"}
            nombre={epingles.length}
            ouverte={epinglesOuverts}
            onBasculer={basculerEpingles}
            grand={grand}
          >
            {rendreLignes(epingles, true)}
          </SectionPliable>
        )}

        {groupes.map((g) => (
          <SectionPliable
            key={g.cle}
            titre={g.libelle}
            ouverte={!groupesFermes.has(g.cle)}
            onBasculer={() => basculerGroupe(g.cle)}
            grand={grand}
          >
            {rendreLignes(g.fils)}
          </SectionPliable>
        ))}

        {aPlus && (
          <div ref={sentinelleRef} className="py-1" style={{ minHeight: grand ? 148 : 124 }}>
            {chargementPlus && <SqueletteLignes grand={grand} />}
            {erreurPlus && (
              <button
                onClick={() => void chargerPlus?.()}
                className="w-full rounded-lg px-2.5 py-2 text-center text-sm text-dj-texte-muet transition-colors hover:bg-dj-surface-haute hover:text-dj-texte"
              >
                Impossible de charger la suite. Réessayer
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

type PropsSection = {
  Icone?: typeof Pin;
  titre: string;
  nombre?: number;
  ouverte: boolean;
  onBasculer: () => void;
  grand: boolean;
  children: React.ReactNode;
};

// Section repliable de la liste (Epingles, groupes de dates). Le contenu n'est
// monte que quand la section est ouverte : une section pliee ne coute rien.
function SectionPliable({ Icone, titre, nombre, ouverte, onBasculer, grand, children }: PropsSection) {
  return (
    <div>
      <button
        onClick={onBasculer}
        aria-expanded={ouverte}
        className={`group flex w-full items-center gap-2 rounded-lg px-2.5 text-left text-xs font-semibold text-dj-texte-muet transition-colors hover:bg-dj-surface-haute hover:text-dj-texte ${
          grand ? "min-h-10" : "min-h-8"
        }`}
      >
        {Icone && <Icone size={grand ? 16 : 14} className="flex-shrink-0" />}
        <span>{titre}</span>
        {nombre !== undefined && <span className="text-xs font-normal opacity-70">{nombre}</span>}
        <ChevronRight size={14} className={`ml-auto flex-shrink-0 transition-transform duration-200 ${ouverte ? "rotate-90" : ""}`} />
      </button>
      {ouverte && <div className="animate-dj-fade-in-rapide">{children}</div>}
    </div>
  );
}

// Lignes fantomes animees pendant le chargement de la page suivante.
function SqueletteLignes({ grand }: { grand: boolean }) {
  return (
    <div aria-hidden className="space-y-1 px-1">
      {[70, 52, 62].map((largeur, i) => (
        <div key={i} className={`flex items-center ${grand ? "h-11" : "h-9"}`}>
          <div className="h-3 animate-pulse rounded bg-dj-surface-haute" style={{ width: `${largeur}%` }} />
        </div>
      ))}
    </div>
  );
}

type PropsLigne = {
  fil: FilConversation;
  estActive: boolean;
  grand: boolean;
  onSelectionner: (fil: FilConversation) => void;
  onChoisirActive?: () => void;
  onSupprimee?: (fil: FilConversation) => void;
  onActivite?: (cle: string, actif: boolean) => void;
  maintenant: Date;
  locale: Locale;
  // Present seulement pour une conversation epinglee : sa place dans la section, le
  // decalage visuel pendant un glisser, et les actions de deplacement.
  rang?: {
    index: number;
    total: number;
    dy: number;
    enGlisse: boolean;
    glisseActif: boolean;
    onGlisser: (e: React.PointerEvent) => void;
    onDeplacer: (delta: -1 | 1) => void;
  };
};

type ModeLigne = "normal" | "renommer" | "confirmerSuppression";

function LigneFil({
  fil,
  estActive,
  grand,
  onSelectionner,
  onChoisirActive,
  onSupprimee,
  onActivite,
  maintenant,
  locale,
  rang,
}: PropsLigne) {
  const ctx = useContext(ContexteChat);
  const [mode, setMode] = useState<ModeLigne>("normal");
  const [titreSaisi, setTitreSaisi] = useState(fil.titre);
  const [menu, setMenu] = useState<{ haut: number; gauche: number } | null>(null);
  const boutonMenuRef = useRef<HTMLButtonElement>(null);
  const champRef = useRef<HTMLInputElement>(null);
  const ligneRef = useRef<HTMLDivElement>(null);
  const bulle = useBulleSurvolFil(ligneRef);
  const { enSortie: menuEnSortie, demarrerFermeture: fermerMenuAnime } = useFermetureAnimee();

  useEffect(() => {
    if (mode === "renommer") {
      champRef.current?.focus();
      champRef.current?.select();
    }
  }, [mode]);

  // Previent la liste tant que cette ligne est en cours d'edition (menu
  // ouvert, renommage, confirmation de suppression). A la disparition de la
  // ligne on retire toujours son signal, pour ne jamais bloquer le parent.
  const cleActivite = cleFil(fil);
  const enEdition = mode !== "normal" || menu !== null;
  useEffect(() => {
    onActivite?.(cleActivite, enEdition);
    return () => onActivite?.(cleActivite, false);
  }, [onActivite, cleActivite, enEdition]);

  // Un epingle a deux entrees de plus dans son menu (Monter, Descendre) quand il peut bouger.
  const peutMonter = Boolean(rang && rang.index > 0);
  const peutDescendre = Boolean(rang && rang.index < rang.total - 1);
  const hauteurMenu = HAUTEUR_MENU_PX + HAUTEUR_ENTREE_MENU_PX * (Number(peutMonter) + Number(peutDescendre));

  function ouvrirMenu() {
    const bouton = boutonMenuRef.current;
    if (!bouton) return;
    const r = bouton.getBoundingClientRect();
    const gauche = Math.max(8, Math.min(r.right - LARGEUR_MENU_PX, window.innerWidth - LARGEUR_MENU_PX - 8));
    // Bascule vers le haut quand il n'y a pas la place en dessous.
    const haut = r.bottom + 4 + hauteurMenu > window.innerHeight ? r.top - hauteurMenu - 4 : r.bottom + 4;
    setMenu({ haut: Math.max(8, haut), gauche });
  }

  const fermerMenu = useCallback(
    (apres?: () => void) => {
      fermerMenuAnime(() => {
        setMenu(null);
        apres?.();
      });
    },
    [fermerMenuAnime]
  );

  // Les trois actions changent la liste tout de suite (voir ContexteChat) :
  // la ligne n'attend jamais le serveur.
  function basculerEpingle() {
    ctx?.epinglerFil(fil, !fil.epingle);
  }

  function validerRenommage() {
    const titre = titreSaisi.replace(/\s+/g, " ").trim();
    if (!ctx || !titre) return;
    setMode("normal");
    if (titre !== fil.titre) ctx.renommerFil(fil, titre);
  }

  function confirmerSuppression() {
    ctx?.supprimerFil(fil);
    onSupprimee?.(fil);
  }

  const hauteur = grand ? "min-h-11" : "min-h-9";
  const texte = grand ? "text-base" : "text-sm";

  if (mode === "renommer") {
    return (
      <div className="px-1 py-0.5">
        <div className="flex items-center gap-1">
          <input
            ref={champRef}
            value={titreSaisi}
            maxLength={LONGUEUR_MAX_TITRE}
            onChange={(e) => setTitreSaisi(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") validerRenommage();
              if (e.key === "Escape") {
                e.stopPropagation();
                setMode("normal");
              }
            }}
            aria-label="Nouveau titre de la conversation"
            className={`min-w-0 flex-1 rounded-lg border border-dj-bordure bg-dj-fond px-2.5 py-1.5 ${texte} text-dj-texte outline-none transition-colors focus:border-dj-texte-muet`}
          />
          <button
            onClick={validerRenommage}
            disabled={!titreSaisi.trim()}
            aria-label="Valider le titre"
            className="rounded-lg p-1.5 text-dj-texte-muet transition-colors hover:bg-dj-surface-haute hover:text-dj-texte disabled:opacity-40"
          >
            <Check size={18} />
          </button>
          <button
            onClick={() => {
              setMode("normal");
            }}
            aria-label="Annuler"
            className="rounded-lg p-1.5 text-dj-texte-muet transition-colors hover:bg-dj-surface-haute hover:text-dj-texte"
          >
            <X size={18} />
          </button>
        </div>
      </div>
    );
  }

  if (mode === "confirmerSuppression") {
    return (
      <div className="animate-dj-fade-in-rapide rounded-lg bg-dj-surface-haute px-2.5 py-2">
        <p className={`${texte} text-dj-texte`}>Supprimer définitivement cette conversation ?</p>
        <p className="dj-titre-fondu pt-0.5 text-xs text-dj-texte-muet">{titreSansPoints(fil.titre)}</p>
        <div className="flex items-center gap-2 pt-2">
          <button
            onClick={confirmerSuppression}
            className="rounded-lg bg-red-500 px-3 py-1.5 text-sm font-medium text-white transition-opacity hover:opacity-90 disabled:opacity-50"
          >
            Supprimer
          </button>
          <button
            onClick={() => {
              setMode("normal");
            }}
            className="rounded-lg px-3 py-1.5 text-sm text-dj-texte-muet transition-colors hover:bg-dj-surface hover:text-dj-texte"
          >
            Annuler
          </button>
        </div>
      </div>
    );
  }

  return (
    <div
      className={`relative ${rang?.enGlisse ? "z-20 rounded-lg bg-dj-surface shadow-lg" : ""} ${
        rang && rang.glisseActif && !rang.enGlisse ? "transition-transform duration-150 ease-out" : ""
      }`}
      data-fil-actif={estActive ? "" : undefined}
      data-epingle-cle={rang ? cleFil(fil) : undefined}
      style={rang && rang.dy !== 0 ? { transform: `translateY(${rang.dy}px)` } : undefined}
    >
      <div
        ref={ligneRef}
        {...bulle.gestes}
        // Appui long : ni selection de texte ni menu du telephone sur la ligne.
        className={`group [-webkit-touch-callout:none] [@media(hover:none)]:select-none flex items-center rounded-lg transition-colors hover:bg-dj-surface-haute ${hauteur} ${
          menu ? "bg-dj-surface-haute" : estActive ? "bg-dj-choisi" : ""
        }`}
      >
        {rang && (
          // Poignee pour deplacer un epingle (souris ou doigt). Sur ordinateur elle apparait au
          // survol de la ligne ; sur ecran tactile elle reste visible.
          <button
            onPointerDown={rang.onGlisser}
            aria-label={locale === "en" ? "Move conversation" : "Déplacer la conversation"}
            title={locale === "en" ? "Drag to move" : "Glisser pour déplacer"}
            style={{ touchAction: "none" }}
            className={`ml-0.5 flex flex-shrink-0 cursor-grab items-center rounded-md py-1 text-dj-texte-muet transition-opacity hover:text-dj-texte active:cursor-grabbing [@media(hover:hover)]:opacity-0 [@media(hover:hover)]:group-hover:opacity-100 ${
              rang.enGlisse ? "!opacity-100 text-dj-texte" : ""
            }`}
          >
            <GripVertical size={14} />
          </button>
        )}
        <button
          onClick={() => (estActive ? onChoisirActive?.() : onSelectionner(fil))}
          disabled={estActive && !onChoisirActive}
          className={`flex min-w-0 flex-1 items-center gap-1.5 overflow-hidden py-2 pl-2.5 pr-2 text-left ${texte} ${
            "text-dj-texte"
          }`}
        >
          {/* Petite bulle réservée aux conversations épinglées (06/12/2026, demande Bourama). */}
          {fil.epingle && <MessageSquare size={11} strokeWidth={2} className={`flex-shrink-0 ${estActive ? "" : "text-dj-texte-muet"}`} />}
          {/* 15/12/2026, demande de Bourama : le titre était trop mince, il passe en semi gras comme les noms du menu. */}
          <span className="dj-titre-fondu min-w-0 flex-1 font-medium">{grand ? titreSansPoints(fil.titre) : titreCourt(fil.titre)}</span>
        </button>
        <button
          ref={boutonMenuRef}
          onClick={() => (menu ? fermerMenu() : ouvrirMenu())}
          aria-label="Options de la conversation"
          aria-haspopup="menu"
          aria-expanded={menu !== null}
          title="Options"
          // Sur ordinateur le bouton apparait au survol de la ligne ; sur
          // ecran tactile (pas de survol) il reste toujours visible.
          className={`mr-1 flex-shrink-0 rounded-md p-1 text-dj-texte-muet transition-[opacity,color,background-color] hover:bg-dj-surface hover:text-dj-texte focus-visible:opacity-100 [@media(hover:hover)]:absolute [@media(hover:hover)]:right-1 [@media(hover:hover)]:top-1/2 [@media(hover:hover)]:-translate-y-1/2 [@media(hover:hover)]:bg-dj-surface-haute [@media(hover:hover)]:opacity-0 [@media(hover:hover)]:group-hover:opacity-100 ${
            menu ? "!opacity-100 text-dj-texte" : ""
          }`}
        >
          <MoreVertical size={16} strokeWidth={2.25} />
        </button>
      </div>
      {bulle.ouverte && !menu && (
        <BulleFil
          ancreRef={ligneRef}
          titre={titreSansPoints(fil.titre)}
          date={dateBulleFil(fil.derniere_activite, maintenant, locale)}
          enSortie={bulle.enSortie}
          auDoigt={bulle.auDoigt}
        />
      )}
      {menu && (
        <MenuFil
          position={menu}
          enSortie={menuEnSortie}
          epingle={Boolean(fil.epingle)}
          onFermer={() => fermerMenu()}
          onMonter={peutMonter ? () => {
            rang?.onDeplacer(-1);
            fermerMenu();
          } : undefined}
          onDescendre={peutDescendre ? () => {
            rang?.onDeplacer(1);
            fermerMenu();
          } : undefined}
          onEpingler={() => {
            // La liste change tout de suite : on n'attend pas la fin de
            // l'animation de fermeture du menu (180 ms), les deux se font
            // en meme temps. Le serveur suit en arriere-plan (ContexteChat).
            basculerEpingle();
            fermerMenu();
          }}
          onRenommer={() =>
            fermerMenu(() => {
              setTitreSaisi(titreSansPoints(fil.titre));
              setMode("renommer");
            })
          }
          onSupprimer={() =>
            fermerMenu(() => {
              setMode("confirmerSuppression");
            })
          }
        />
      )}
    </div>
  );
}

type PropsMenu = {
  position: { haut: number; gauche: number };
  enSortie: boolean;
  epingle: boolean;
  onFermer: () => void;
  onEpingler: () => void;
  onRenommer: () => void;
  onSupprimer: () => void;
  // Seulement pour un epingle qui peut monter ou descendre dans sa section.
  onMonter?: () => void;
  onDescendre?: () => void;
};

// Menu des trois points. Rendu dans document.body : la liste est dans un
// conteneur qui defile et qui rognerait un menu positionne a l'interieur.
// Exporté (28/11/2026) : la ligne du haut du chat plein écran (EnTeteChatPleinEcran.tsx)
// réutilise exactement ce menu pour le titre de la conversation ouverte.
export function MenuFil({ position, enSortie, epingle, onFermer, onEpingler, onRenommer, onSupprimer, onMonter, onDescendre }: PropsMenu) {
  const locale = useLocale();
  const menuRef = useRef<HTMLDivElement>(null);
  const [monte, setMonte] = useState(false);
  useLayoutEffect(() => setMonte(true), []);

  useEffect(() => {
    function surPointeur(e: PointerEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) onFermer();
    }
    function surTouche(e: KeyboardEvent) {
      if (e.key === "Escape") {
        e.stopPropagation();
        onFermer();
      }
    }
    // Le menu est positionne en fixe : si la liste defile ou la fenetre
    // change de taille, il ne suivrait plus sa ligne, donc on le ferme.
    window.addEventListener("pointerdown", surPointeur, true);
    window.addEventListener("keydown", surTouche, true);
    window.addEventListener("scroll", onFermer, true);
    window.addEventListener("resize", onFermer);
    return () => {
      window.removeEventListener("pointerdown", surPointeur, true);
      window.removeEventListener("keydown", surTouche, true);
      window.removeEventListener("scroll", onFermer, true);
      window.removeEventListener("resize", onFermer);
    };
  }, [onFermer]);

  if (!monte) return null;

  const classeItem =
    "flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-sm transition-colors hover:bg-dj-surface-haute disabled:opacity-50";

  return createPortal(
    <div
      ref={menuRef}
      role="menu"
      data-menu-ligne-historique
      style={{ position: "fixed", top: position.haut, left: position.gauche, width: LARGEUR_MENU_PX }}
      className={`z-[170] rounded-xl border border-dj-bordure bg-dj-surface p-1 shadow-lg ${
        enSortie ? "animate-cgpt-sortie-modal" : "animate-dj-fade-in-rapide"
      }`}
    >
      <button role="menuitem" onClick={onEpingler} className={`${classeItem} text-dj-texte`}>
        {epingle ? <PinOff size={16} /> : <Pin size={16} />}
        {locale === "en" ? (epingle ? "Unpin" : "Pin") : epingle ? "Désépingler" : "Épingler"}
      </button>
      {onMonter && (
        <button role="menuitem" onClick={onMonter} className={`${classeItem} text-dj-texte`}>
          <ArrowUp size={16} />
          {locale === "en" ? "Move up" : "Monter"}
        </button>
      )}
      {onDescendre && (
        <button role="menuitem" onClick={onDescendre} className={`${classeItem} text-dj-texte`}>
          <ArrowDown size={16} />
          {locale === "en" ? "Move down" : "Descendre"}
        </button>
      )}
      <button role="menuitem" onClick={onRenommer} className={`${classeItem} text-dj-texte`}>
        <Pencil size={16} />
        {locale === "en" ? "Rename" : "Renommer"}
      </button>
      <button role="menuitem" onClick={onSupprimer} className={`${classeItem} text-red-500`}>
        <Trash2 size={16} />
        {locale === "en" ? "Delete" : "Supprimer"}
      </button>
    </div>,
    document.body
  );
}
