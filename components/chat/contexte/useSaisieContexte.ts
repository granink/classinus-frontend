"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  useId,
  type ChangeEvent,
  type KeyboardEvent,
  type SyntheticEvent,
} from "react";
import { useRouter } from "next/navigation";
import {
  ajouterAuContexte,
  detecterDeclencheur,
  filtrerParRequete,
  retirerDeclencheur,
  type ElementContexte,
  type ModeDeclencheur,
} from "@/lib/contexteAjoute";
import { libelleParLangue } from "@/lib/effortModele";
import { noterEtapeListeAttente, urlPageAbonnements } from "@/lib/listeAttente";
import { obtenirLocale } from "@/lib/i18n/locale";
import { useLocale } from "@/lib/i18n/useLocale";
import { TEXTES_PANNEAUX_CONTEXTE, type TextesPanneauxContexte } from "@/lib/textesPanneauxContexte";
import { ORDRE_DISTRIBUTEURS_AFFICHAGE } from "../barre/reglagesReponse";
import { useConnecteursAvecRessources, useDonneesContexte, useRessourcesConnecteur } from "./useDonneesContexte";

// Panneaux "/" et "@" de la barre de saisie (05/12/2026, refonte du 07/12/2026, demande de Bourama).
// "/" : ajouter à la conversation un skill, un connecteur, une ressource d'un connecteur ou un fichier de
// la bibliothèque, un onglet par type. "@" : choisir le modèle, comme le sélecteur du haut du chat. Les deux
// se filtrent pendant qu'on tape, au clavier comme au toucher, et s'affichent juste au-dessus de la barre.
// Ce hook porte toute la logique ; components/chat/contexte/PanneauSaisie.tsx ne fait qu'afficher.

// Nombre maximal de lignes montrées par section : une grande bibliothèque ne doit pas alourdir le panneau.
const LIGNES_MAX_PAR_SECTION = 30;

export type SectionPanneau = "skills" | "connecteurs" | "ressources" | "bibliotheque" | "modeles";

// Onglets du panneau "/", dans l'ordre voulu par Bourama (07/12/2026).
export type OngletPanneau = Exclude<SectionPanneau, "modeles">;
export const ONGLETS_PANNEAU: readonly OngletPanneau[] = ["skills", "connecteurs", "ressources", "bibliotheque"];

export type EntreePanneau =
  | {
      cle: string;
      section: Exclude<SectionPanneau, "modeles">;
      genre: "element";
      element: ElementContexte;
      detail: string;
      dejaAjoute: boolean;
      // Connecteur de l'onglet Ressources : un clic ouvre la liste de ses ressources au lieu de l'ajouter.
      peutOuvrir: boolean;
    }
  | {
      cle: string;
      section: "modeles";
      genre: "modele";
      modeleId: string;
      label: string;
      distributeur: string;
      actif: boolean;
      verrouille: boolean;
      badge: string;
      libelleVerrou: string;
    };

// Forme minimale d'un modèle : celle de ModeleDisponible et celle des modèles réservés aux abonnés de ChatIA.
export type ModeleDuPanneau = {
  modele_id: string;
  label: string;
  distributeur: string;
  libelles_reserve_abonnement?: Record<string, string>;
  // Ancien nom (avant le 07/12/2026), encore envoyé pour les applications déjà installées.
  libelles_bientot?: Record<string, string>;
  libelles_badge?: Record<string, string>;
};

type Options = {
  texte: string;
  setTexte: (valeur: string) => void;
  elementsAjoutes: readonly ElementContexte[];
  modelesDisponibles?: ModeleDuPanneau[];
  modelesReserveAbonnement?: ModeleDuPanneau[];
  modeleSelectionne?: string | null;
  onModeleChange?: (modeleId: string) => void;
  // Faux quand la barre est bloquée (accès mineur sans code enseignant, génération en cours n'est pas un blocage).
  actif?: boolean;
};

const DETAIL_MAX = 90;

function couper(texte: string | null | undefined): string {
  const propre = (texte ?? "").replace(/\s+/g, " ").trim();
  return propre.length > DETAIL_MAX ? propre.slice(0, DETAIL_MAX - 1) + "…" : propre;
}

function rangDistributeur(distributeur: string): number {
  const i = ORDRE_DISTRIBUTEURS_AFFICHAGE.indexOf(distributeur);
  return i === -1 ? ORDRE_DISTRIBUTEURS_AFFICHAGE.length : i;
}

export function useSaisieContexte({
  texte,
  setTexte,
  elementsAjoutes,
  modelesDisponibles = [],
  modelesReserveAbonnement = [],
  modeleSelectionne = null,
  onModeleChange,
  actif = true,
}: Options) {
  const locale = useLocale();
  const textes: TextesPanneauxContexte = TEXTES_PANNEAUX_CONTEXTE[locale];
  const router = useRouter();
  const idPanneau = useId();

  const donnees = useDonneesContexte();

  const [curseur, setCurseur] = useState(0);
  const [enFocus, setEnFocus] = useState(false);
  // Clé du déclencheur fermé avec Échap : il ne se rouvre que pour un autre mot.
  const [ferme, setFerme] = useState<string | null>(null);
  const [indexActif, setIndexActif] = useState(0);
  const [sousVue, setSousVue] = useState<{ serveurId: string; serveurNom: string; serveurUrl?: string } | null>(null);
  // Onglet du "/" : gardé d'une ouverture à l'autre, la personne retrouve celui qu'elle utilisait.
  const [onglet, setOnglet] = useState<OngletPanneau>("skills");
  const [message, setMessage] = useState<string | null>(null);
  const zoneRef = useRef<HTMLTextAreaElement | null>(null);
  // Position du "/" quand un élément a été ajouté : le panneau reste ouvert, le "/" part à la fermeture.
  const ajoutDepuis = useRef<number | null>(null);

  const declencheurBrut = useMemo(() => detecterDeclencheur(texte, curseur), [texte, curseur]);
  const cleDeclencheur = declencheurBrut ? `${declencheurBrut.mode}:${declencheurBrut.debut}` : null;
  const declencheur = actif && enFocus && declencheurBrut && cleDeclencheur !== ferme ? declencheurBrut : null;
  const ouvert = declencheur !== null;
  const mode: ModeDeclencheur | null = declencheur?.mode ?? null;
  const requete = declencheur?.requete ?? "";

  // Le mot n'est plus un déclencheur (supprimé, ou un espace tapé) : un nouveau "/" au même endroit rouvre le panneau.
  useEffect(() => {
    if (!declencheurBrut) setFerme(null);
  }, [declencheurBrut]);

  // Un autre mot (ou un autre mode) repart d'une liste propre.
  useEffect(() => {
    setSousVue(null);
    setMessage(null);
    setIndexActif(0);
  }, [cleDeclencheur]);

  // La requête change : on revient en haut de la liste et le message de limite disparaît.
  useEffect(() => {
    setIndexActif(0);
    setMessage(null);
  }, [requete, sousVue]);

  // Champ vidé (envoi, effacement) : le curseur repart au début, sinon un ancien curseur pourrait
  // réveiller un déclencheur dans un texte inséré ensuite par l'appli.
  useEffect(() => {
    if (texte === "") setCurseur(0);
  }, [texte]);

  const ressources = useRessourcesConnecteur(ouvert && mode === "slash" ? sousVue?.serveurId ?? null : null);

  useEffect(() => {
    const debut = ajoutDepuis.current;
    if (ouvert || debut === null) return;
    ajoutDepuis.current = null;
    if (texte[debut] !== "/") return;
    let fin = debut + 1;
    while (fin < texte.length && !/\s/.test(texte[fin])) fin += 1;
    const suite = retirerDeclencheur(texte, { debut, fin });
    setTexte(suite.texte);
    setCurseur(suite.curseur);
  }, [ouvert, texte, setTexte]);

  const avecRessources = useConnecteursAvecRessources(
    donnees.connecteurs.map((c) => c.id),
    ouvert && mode === "slash" && onglet === "ressources" && !sousVue
  );

  const { entrees, raccourci } = useMemo(() => {
    const resultat: EntreePanneau[] = [];
    let raccourci = false;
    if (!ouvert) return { entrees: resultat, raccourci };

    const dejaDans = new Set(elementsAjoutes.map((e) => `${e.type}:${e.id}:${e.uri ?? ""}`));

    if (mode === "arobase") {
      const tous = [
        ...modelesDisponibles.map((m) => ({ m, verrouille: false })),
        ...modelesReserveAbonnement.map((m) => ({ m, verrouille: true })),
      ];
      const filtres = filtrerParRequete(tous, requete, (x) => x.m.label);
      // Même ordre de fournisseurs que le sélecteur du haut ; au sein d'un fournisseur, les modèles utilisables d'abord.
      const tries = [...filtres].sort(
        (a, b) =>
          rangDistributeur(a.m.distributeur) - rangDistributeur(b.m.distributeur) ||
          Number(a.verrouille) - Number(b.verrouille)
      );
      for (const { m, verrouille } of tries) {
        resultat.push({
          cle: `modele:${m.modele_id}:${verrouille ? "v" : "d"}`,
          section: "modeles",
          genre: "modele",
          modeleId: m.modele_id,
          label: m.label,
          distributeur: m.distributeur,
          actif: !verrouille && m.modele_id === modeleSelectionne,
          verrouille,
          badge: m.libelles_badge?.[locale] ?? m.libelles_badge?.fr ?? "",
          libelleVerrou: libelleParLangue(m.libelles_reserve_abonnement ?? m.libelles_bientot),
        });
      }
      return { entrees: resultat, raccourci };
    }

    function ajouterSection<T>(
      section: Exclude<SectionPanneau, "modeles">,
      liste: readonly T[],
      nomDe: (x: T) => string,
      versEntree: (x: T) => Omit<Extract<EntreePanneau, { genre: "element" }>, "cle" | "section" | "genre" | "dejaAjoute">
    ) {
      const filtres = filtrerParRequete(liste, requete, nomDe);
      if (filtres.length > LIGNES_MAX_PAR_SECTION) raccourci = true;
      for (const x of filtres.slice(0, LIGNES_MAX_PAR_SECTION)) {
        const base = versEntree(x);
        const cle = `${base.element.type}:${base.element.id}:${base.element.uri ?? ""}`;
        // Clé propre à l'onglet : un connecteur apparaît dans deux onglets, sans jamais partager de ligne.
        resultat.push({ cle: `${section}:${cle}`, section, genre: "element", dejaAjoute: !base.peutOuvrir && dejaDans.has(cle), ...base });
      }
    }

    if (sousVue) {
      ajouterSection(
        "ressources",
        ressources.ressources,
        (r) => r.nom,
        (r) => ({
          element: {
            type: "ressource",
            id: r.uri,
            nom: r.nom,
            serveurId: sousVue.serveurId,
            serveurNom: sousVue.serveurNom,
            serveurUrl: sousVue.serveurUrl,
            uri: r.uri,
          },
          detail: couper(r.description),
          peutOuvrir: false,
        })
      );
      return { entrees: resultat, raccourci: raccourci || ressources.tronque };
    }

    if (onglet === "skills") {
      ajouterSection(
        "skills",
        donnees.skills,
        (x) => x.nom,
        (x) => ({ element: { type: "skill", id: x.id, nom: x.nom }, detail: couper(x.description), peutOuvrir: false })
      );
    } else if (onglet === "connecteurs") {
      ajouterSection(
        "connecteurs",
        donnees.connecteurs,
        (x) => x.nom,
        (x) => ({ element: { type: "connecteur", id: x.id, nom: x.nom, serveurUrl: x.url }, detail: "", peutOuvrir: false })
      );
    } else if (onglet === "ressources") {
      // Les ressources appartiennent à un connecteur : on choisit d'abord le connecteur, puis sa ressource.
      ajouterSection(
        "ressources",
        donnees.connecteurs.filter((c) => avecRessources.ids.has(c.id)),
        (x) => x.nom,
        (x) => ({ element: { type: "connecteur", id: x.id, nom: x.nom, serveurUrl: x.url }, detail: "", peutOuvrir: true })
      );
    } else {
      ajouterSection(
        "bibliotheque",
        donnees.fichiers,
        (x) => x.nom_fichier,
        (x) => ({ element: { type: "fichier", id: x.id, nom: x.nom_fichier, typeMime: x.type_mime }, detail: couper(x.description), peutOuvrir: false })
      );
    }
    return { entrees: resultat, raccourci };
  }, [
    ouvert,
    mode,
    onglet,
    requete,
    sousVue,
    elementsAjoutes,
    modelesDisponibles,
    modelesReserveAbonnement,
    modeleSelectionne,
    locale,
    donnees.skills,
    donnees.connecteurs,
    donnees.fichiers,
    ressources.ressources,
    ressources.tronque,
    avecRessources.cle,
  ]);

  const nombre = entrees.length;
  const indexBorne = nombre === 0 ? -1 : Math.min(indexActif, nombre - 1);
  const entreeActive = indexBorne >= 0 ? entrees[indexBorne] : null;
  const idEntree = useCallback((cle: string) => `${idPanneau}-${cle}`, [idPanneau]);

  const retirerEtFermer = useCallback(() => {
    if (!declencheur) return;
    const { texte: nouveau, curseur: c } = retirerDeclencheur(texte, declencheur);
    ajoutDepuis.current = null;
    setTexte(nouveau);
    setCurseur(c);
    setSousVue(null);
    const zone = zoneRef.current;
    if (zone) {
      requestAnimationFrame(() => {
        zone.focus();
        try {
          zone.setSelectionRange(c, c);
        } catch {
          // Champ déjà démonté : rien à replacer.
        }
      });
    }
  }, [declencheur, setTexte, texte]);

  const fermer = useCallback(() => {
    if (cleDeclencheur) setFerme(cleDeclencheur);
    setSousVue(null);
  }, [cleDeclencheur]);

  const ouvrirSousVue = useCallback((serveurId: string, serveurNom: string, serveurUrl?: string) => {
    setSousVue({ serveurId, serveurNom, serveurUrl });
    setIndexActif(0);
  }, []);

  const retourSousVue = useCallback(() => setSousVue(null), []);

  const choisirEntree = useCallback(
    (entree: EntreePanneau) => {
      if (entree.genre === "modele") {
        if (entree.verrouille) {
          // Même parcours que le sélecteur du haut : un modèle pas encore ouvert mène à la page des abonnements.
          noterEtapeListeAttente("modele_grise_clique", entree.modeleId, obtenirLocale());
          retirerEtFermer();
          router.push(urlPageAbonnements(entree.modeleId, entree.label));
          return;
        }
        onModeleChange?.(entree.modeleId);
        retirerEtFermer();
        return;
      }
      if (entree.peutOuvrir) {
        ouvrirSousVue(entree.element.id, entree.element.nom, entree.element.serveurUrl);
        return;
      }
      const resultat = ajouterAuContexte(entree.element);
      if (resultat === "plein") {
        setMessage(textes.limiteAtteinte);
        return;
      }
      // Le panneau ne se ferme qu'en cliquant ailleurs : on efface seulement la recherche tapée.
      if (!declencheur) return;
      ajoutDepuis.current = declencheur.debut;
      setTexte(texte.slice(0, declencheur.debut + 1) + texte.slice(declencheur.fin));
      setCurseur(declencheur.debut + 1);
      requestAnimationFrame(() => zoneRef.current?.setSelectionRange(declencheur.debut + 1, declencheur.debut + 1));
    },
    [onModeleChange, ouvrirSousVue, retirerEtFermer, router, textes.limiteAtteinte, declencheur, texte, setTexte]
  );

  // Branchements sur le champ de texte (bureau, mobile) : chaque champ appelle ces fonctions.
  const surChangement = useCallback(
    (e: ChangeEvent<HTMLTextAreaElement>) => {
      zoneRef.current = e.currentTarget;
      setTexte(e.target.value);
      setCurseur(e.target.selectionStart ?? e.target.value.length);
    },
    [setTexte]
  );

  const surSelection = useCallback((e: SyntheticEvent<HTMLTextAreaElement>) => {
    zoneRef.current = e.currentTarget;
    // Pas de sélection étendue : seul un simple curseur ouvre un panneau.
    setCurseur(e.currentTarget.selectionStart === e.currentTarget.selectionEnd ? e.currentTarget.selectionStart : 0);
  }, []);

  const surFocus = useCallback((e: SyntheticEvent<HTMLTextAreaElement>) => {
    zoneRef.current = e.currentTarget;
    setEnFocus(true);
    setCurseur(e.currentTarget.selectionStart ?? 0);
  }, []);

  const surFlou = useCallback(() => setEnFocus(false), []);

  // Renvoie vrai quand la touche a été prise par le panneau : l'appelant s'arrête alors là
  // (pas d'envoi du message, pas de retour à la ligne).
  const surTouche = useCallback(
    (e: KeyboardEvent<HTMLTextAreaElement>): boolean => {
      if (!ouvert || e.nativeEvent.isComposing) return false;
      switch (e.key) {
        case "ArrowDown":
          if (nombre === 0) return false;
          e.preventDefault();
          setIndexActif((i) => (Math.min(i, nombre - 1) + 1) % nombre);
          return true;
        case "ArrowUp":
          if (nombre === 0) return false;
          e.preventDefault();
          setIndexActif((i) => (Math.min(i, nombre - 1) - 1 + nombre) % nombre);
          return true;
        case "Enter":
          // Maj+Entrée garde son retour à la ligne ; sans résultat, la touche garde son effet normal.
          if (e.shiftKey || !entreeActive) return false;
          e.preventDefault();
          // Déjà ajouté : Entrée referme le panneau.
          if (entreeActive.genre === "element" && entreeActive.dejaAjoute) retirerEtFermer();
          else choisirEntree(entreeActive);
          return true;
        case "Tab": {
          // Dans le "/" (hors liste de ressources), Tab passe à l'onglet suivant, Maj+Tab au précédent.
          if (mode !== "slash" || sousVue) return false;
          e.preventDefault();
          setOnglet((o) => {
            const i = ONGLETS_PANNEAU.indexOf(o);
            return ONGLETS_PANNEAU[(i + (e.shiftKey ? -1 : 1) + ONGLETS_PANNEAU.length) % ONGLETS_PANNEAU.length];
          });
          return true;
        }
        case "Escape":
          e.preventDefault();
          if (sousVue) retourSousVue();
          else fermer();
          return true;
        default:
          return false;
      }
    },
    [choisirEntree, entreeActive, fermer, mode, nombre, ouvert, retirerEtFermer, retourSousVue, sousVue]
  );

  const listeRessources = mode === "slash" && onglet === "ressources" && !sousVue;
  const chargement = sousVue ? ressources.chargement : mode === "slash" ? donnees.chargement || (listeRessources && avecRessources.chargement) : false;
  const erreur = sousVue ? ressources.erreur : mode === "slash" ? donnees.erreur || (listeRessources && avecRessources.erreur) : false;

  return {
    textes,
    ouvert,
    mode,
    requete,
    entrees,
    raccourci,
    indexActif: indexBorne,
    setIndexActif,
    sousVue,
    onglet,
    changerOnglet: setOnglet,
    chargement,
    erreur,
    recharger: sousVue ? ressources.recharger : listeRessources ? avecRessources.recharger : donnees.recharger,
    message,
    idPanneau,
    idEntree,
    choisirEntree,
    ouvrirSousVue,
    retourSousVue,
    fermer,
    surChangement,
    surSelection,
    surFocus,
    surFlou,
    surTouche,
    // Attributs d'accessibilité à poser sur les champs de texte.
    ariaChamp: {
      "aria-autocomplete": "list" as const,
      "aria-expanded": ouvert,
      "aria-controls": ouvert ? idPanneau : undefined,
      "aria-activedescendant": ouvert && entreeActive ? idEntree(entreeActive.cle) : undefined,
    },
  };
}
