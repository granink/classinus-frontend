// Textes des panneaux "/" et "@" de la barre de saisie et du panneau des éléments ajoutés
// (05/12/2026, demande de Bourama). Français et anglais côte à côte, choisis selon la langue réglée
// dans les paramètres (useLocale). Aucun texte de ces composants n'est écrit en dur ailleurs.
import type { Locale } from "@/lib/i18n/locale";

export type TextesPanneauxContexte = {
  sectionSkills: string;
  sectionConnecteurs: string;
  sectionBibliotheque: string;
  sectionRessources: string;
  sectionModeles: string;
  aucunResultat: string;
  rienAAjouter: string;
  erreurChargement: string;
  reessayer: string;
  aucuneRessource: string;
  listeTronquee: string;
  voirRessources: (nom: string) => string;
  retour: string;
  modeleActif: string;
  limiteAtteinte: string;
  deja: string;
  aideClavier: string;
  contexteAjoute: string;
  retirer: (nom: string) => string;
  replier: string;
  deplier: string;
  elementsAjoutes: (n: number) => string;
  panneauAjouter: string;
  panneauModeles: string;
  typeSkill: string;
  typeFichier: string;
  typeConnecteur: string;
  typeRessource: string;
};

export const TEXTES_PANNEAUX_CONTEXTE: Record<Locale, TextesPanneauxContexte> = {
  fr: {
    sectionSkills: "Skills",
    sectionConnecteurs: "Connecteurs",
    sectionBibliotheque: "Bibliothèque",
    sectionRessources: "Ressources",
    sectionModeles: "Modèles",
    aucunResultat: "Aucun résultat",
    rienAAjouter: "Rien à ajouter pour le moment",
    erreurChargement: "Impossible de charger cette liste",
    reessayer: "Réessayer",
    aucuneRessource: "Ce connecteur ne propose aucune ressource",
    listeTronquee: "Liste raccourcie, précise ta recherche",
    voirRessources: (nom) => `Voir les ressources de ${nom}`,
    retour: "Retour",
    modeleActif: "Modèle actif",
    limiteAtteinte: "Tu as atteint le maximum d'éléments pour un message",
    deja: "Déjà ajouté",
    aideClavier: "↑ ↓ pour naviguer, Entrée pour choisir, Échap pour fermer",
    contexteAjoute: "Ajouté à ce message",
    retirer: (nom) => `Retirer ${nom}`,
    replier: "Replier la liste",
    deplier: "Déplier la liste",
    elementsAjoutes: (n) => (n === 1 ? "1 élément ajouté" : `${n} éléments ajoutés`),
    panneauAjouter: "Ajouter au message",
    panneauModeles: "Choisir le modèle",
    typeSkill: "Skill",
    typeFichier: "Fichier",
    typeConnecteur: "Connecteur",
    typeRessource: "Ressource",
  },
  en: {
    sectionSkills: "Skills",
    sectionConnecteurs: "Connectors",
    sectionBibliotheque: "Library",
    sectionRessources: "Resources",
    sectionModeles: "Models",
    aucunResultat: "No result",
    rienAAjouter: "Nothing to add yet",
    erreurChargement: "Could not load this list",
    reessayer: "Try again",
    aucuneRessource: "This connector has no resources",
    listeTronquee: "Short list, narrow your search",
    voirRessources: (nom) => `See resources of ${nom}`,
    retour: "Back",
    modeleActif: "Active model",
    limiteAtteinte: "You reached the maximum number of items for one message",
    deja: "Already added",
    aideClavier: "↑ ↓ to move, Enter to choose, Esc to close",
    contexteAjoute: "Added to this message",
    retirer: (nom) => `Remove ${nom}`,
    replier: "Collapse the list",
    deplier: "Expand the list",
    elementsAjoutes: (n) => (n === 1 ? "1 item added" : `${n} items added`),
    panneauAjouter: "Add to the message",
    panneauModeles: "Choose the model",
    typeSkill: "Skill",
    typeFichier: "File",
    typeConnecteur: "Connector",
    typeRessource: "Resource",
  },
};
