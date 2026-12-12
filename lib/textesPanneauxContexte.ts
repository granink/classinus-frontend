// Textes des panneaux "/" et "@" de la barre de saisie et de ce qui y est joint
// (05/12/2026, refonte du 07/12/2026, demande de Bourama). Français et anglais côte à côte, choisis selon la langue réglée
// dans les paramètres (useLocale). Aucun texte de ces composants n'est écrit en dur ailleurs.
import type { Locale } from "@/lib/i18n/locale";

export type TextesPanneauxContexte = {
  sectionSkills: string;
  sectionConnecteurs: string;
  sectionBibliotheque: string;
  sectionRessources: string;
  sectionPrompts: string;
  sectionModeles: string;
  aucunResultat: string;
  rienAAjouter: string;
  erreurChargement: string;
  reessayer: string;
  listeTronquee: string;
  listeTronqueeMenu: string;
  ressourcesIncompletes: string;
  modeleActif: string;
  limiteAtteinte: string;
  deja: string;
  retirer: (nom: string) => string;
  panneauModeles: string;
  typesElements: string;
  rechercheForcee: string;
  positionJointe: string;
  ajouterContexte: string;
  rechercher: string;
  modelePourQuestion: string;
  // Prompt ouvert dans le lecteur quand son texte dépend d'arguments à remplir.
  promptArguments: string;
  promptObligatoire: string;
  promptFacultatif: string;
  promptDependDesValeurs: string;
};

export const TEXTES_PANNEAUX_CONTEXTE: Record<Locale, TextesPanneauxContexte> = {
  fr: {
    sectionSkills: "Skills",
    sectionConnecteurs: "Connecteurs",
    sectionBibliotheque: "Bibliothèque",
    sectionRessources: "Ressources",
    sectionPrompts: "Prompts",
    sectionModeles: "Modèles",
    aucunResultat: "Aucun résultat",
    rienAAjouter: "Rien à ajouter pour le moment",
    erreurChargement: "Impossible de charger cette liste",
    reessayer: "Réessayer",
    listeTronquee: "Liste raccourcie, précise ta recherche",
    listeTronqueeMenu: "Liste coupée, précise ta recherche",
    ressourcesIncompletes: "Certains connecteurs n'ont pas répondu",
    modeleActif: "Modèle actif",
    limiteAtteinte: "Tu as atteint le maximum d'éléments pour un message",
    deja: "Déjà ajouté",
    retirer: (nom) => `Retirer ${nom}`,
    panneauModeles: "Choisir le modèle",
    typesElements: "Types d'éléments",
    rechercheForcee: "Recherche web",
    positionJointe: "Position jointe",
    ajouterContexte: "Ajouter du contexte",
    rechercher: "Rechercher",
    modelePourQuestion: "Modèle choisi pour cette question",
    promptArguments: "Arguments",
    promptObligatoire: "obligatoire",
    promptFacultatif: "facultatif",
    promptDependDesValeurs: "Le texte de ce prompt dépend des valeurs de ses arguments : il est composé au moment où Classinus le demande au connecteur.",
  },
  en: {
    sectionSkills: "Skills",
    sectionConnecteurs: "Connectors",
    sectionBibliotheque: "Library",
    sectionRessources: "Resources",
    sectionPrompts: "Prompts",
    sectionModeles: "Models",
    aucunResultat: "No result",
    rienAAjouter: "Nothing to add yet",
    erreurChargement: "Could not load this list",
    reessayer: "Try again",
    listeTronquee: "Short list, narrow your search",
    listeTronqueeMenu: "List cut short, narrow your search",
    ressourcesIncompletes: "Some connectors did not respond",
    modeleActif: "Active model",
    limiteAtteinte: "You reached the maximum number of items for one message",
    deja: "Already added",
    retirer: (nom) => `Remove ${nom}`,
    panneauModeles: "Choose the model",
    typesElements: "Item types",
    rechercheForcee: "Web search",
    positionJointe: "Location attached",
    ajouterContexte: "Add context",
    rechercher: "Search",
    modelePourQuestion: "Model chosen for this question",
    promptArguments: "Arguments",
    promptObligatoire: "required",
    promptFacultatif: "optional",
    promptDependDesValeurs: "The text of this prompt depends on the values of its arguments: it is built when Classinus requests it from the connector.",
  },
};
