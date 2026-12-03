import type { LucideIcon } from "lucide-react";
import { Film, Library, Plug, Rocket, SlidersHorizontal, Sparkles, Terminal, Timer, UserRound, Users } from "lucide-react";
import { ROUTES_DECOUVRIR } from "./routesDecouvrir";
import { MASQUAGE } from "./sectionsMasquees";

export type CarteDecouvrir = {
  slug: string;
  href: string;
  titre: string;
  description: string;
  /**
   * Vrai pour un outil facultatif, qui ne fait pas partie du cœur de Classinus
   * (concentration, Thonny, Bureau enseignant). Les pages /decouvrir et
   * /llms.txt le présentent à part, sous la mention "facultatif".
   */
  facultatif?: boolean;
  /** Icône de la section, affichée sur la page /decouvrir (02/12/2026, demande Bourama). */
  Icone?: LucideIcon;
  /**
   * Clé de lib/sectionsMasquees.ts : tant que cette partie de l'appli est masquée, la carte disparaît de
   * /decouvrir, de /llms.txt et du plan du site. Elle revient toute seule quand le masquage est levé.
   */
  masquePar?: keyof typeof MASQUAGE;
};

/** Garde les cartes dont la section de l'appli n'est pas masquée. */
function cartesVisibles(cartes: CarteDecouvrir[]): CarteDecouvrir[] {
  return cartes.filter((carte) => !(carte.masquePar && MASQUAGE[carte.masquePar]));
}

// Ordre voulu (25/11/2026, demande Bourama) : d'abord ce qui fait le cœur de
// Classinus (modèles d'IA, connecteurs, usages, agents, bibliothèque), puis
// les outils facultatifs en dernier.
const TOUTES_SECTIONS_DECOUVRIR: CarteDecouvrir[] = [
  {
    slug: "applications-connectees",
    href: ROUTES_DECOUVRIR.personnaliser.applicationsConnectees,
    titre: "Modèles d'IA et applications connectées",
    description: "Choisis parmi les grands modèles d'IA disponibles, configure tes agents et relie Classinus à GitHub, Notion, Vercel, Railway, Supabase ou à tes propres outils via MCP.",
    Icone: Plug,
  },
  {
    slug: "usages",
    href: ROUTES_DECOUVRIR.usages.accueil,
    titre: "Ce que tu peux faire avec Classinus",
    description: "Découvre comment utiliser les modèles d'IA de Classinus pour créer des agents, rechercher, produire des documents, développer et connecter tes outils.",
    Icone: Sparkles,
  },
  {
    slug: "personnaliser",
    href: ROUTES_DECOUVRIR.personnaliser.accueil,
    titre: "Personnaliser Classinus",
    description: "Crée tes propres consignes, découvre les skills partagées et gère les informations conservées dans la mémoire.",
    Icone: SlidersHorizontal,
  },
  {
    slug: "produits",
    href: ROUTES_DECOUVRIR.produits,
    titre: "Produits publiés par la communauté",
    description: "Publie ton site, ton appli ou ta plateforme avec des images et une description, et découvre ceux des autres.",
    Icone: Rocket,
  },
  {
    slug: "higgsfield",
    href: ROUTES_DECOUVRIR.higgsfield,
    titre: "Higgsfield : effets d'image et de vidéo",
    description: "Parcours le catalogue d'effets Higgsfield (Genjutsu, Viral, Soul, Marketing Studio) et lance une génération depuis le chat.",
    Icone: Film,
  },
  {
    slug: "profil",
    href: ROUTES_DECOUVRIR.profil,
    titre: "Ta page profil publique",
    description: "Crée ta page publique classinus.com/ton-nom avec ta bio, tes liens, tes contacts et tes produits, visible seulement si ton profil est public.",
    Icone: UserRound,
  },
  {
    slug: "bibliotheque",
    href: ROUTES_DECOUVRIR.bibliotheque.accueil,
    titre: "Bibliothèque",
    description: "Retrouve tes documents personnels, explore les ressources partagées par la communauté et demande à Classinus de s'appuyer dessus.",
    Icone: Library,
  },
  {
    slug: "concentration",
    href: ROUTES_DECOUVRIR.concentration.accueil,
    titre: "Concentration et temps d'écran",
    description: "Limite les interruptions pendant une session et consulte le temps passé dans les applications sur Android.",
    facultatif: true,
    Icone: Timer,
    masquePar: "concentration",
  },
  {
    slug: "thonny",
    href: ROUTES_DECOUVRIR.thonny,
    titre: "Classinus dans Thonny",
    description: "Installe le plugin pour demander des analyses et des corrections de code Python dans l'éditeur Thonny.",
    facultatif: true,
    Icone: Terminal,
  },
  {
    slug: "bureau",
    href: ROUTES_DECOUVRIR.bureau.accueil,
    titre: "Bureau et partage par code",
    description: "Partage des ressources par code, organise un programme et suis les signalements. Certains outils sont réservés aux enseignants.",
    facultatif: true,
    Icone: Users,
    masquePar: "bureau",
  },
];

const TOUTES_SOUS_PAGES_DECOUVRIR_BIBLIOTHEQUE: CarteDecouvrir[] = [
  {
    slug: "perso",
    href: ROUTES_DECOUVRIR.bibliotheque.perso,
    titre: "Bibliothèque personnelle",
    description: "Importe et organise tes documents, puis demande à Classinus de les retrouver, les analyser ou de travailler à partir de leur contenu.",
  },
  {
    slug: "publique",
    href: ROUTES_DECOUVRIR.bibliotheque.publique,
    titre: "Bibliothèque publique",
    description: "Explore les ressources partagées par la communauté, consulte leurs informations et note celles que tu as utilisées.",
  },
  {
    slug: "telephone",
    href: ROUTES_DECOUVRIR.bibliotheque.telephone,
    titre: "Dossiers du téléphone",
    description: "Sur mobile, désigne les dossiers auxquels Classinus peut accéder pour retrouver et organiser tes fichiers.",
    masquePar: "telephone",
  },
];

const TOUTES_SOUS_PAGES_DECOUVRIR_PERSONNALISER: CarteDecouvrir[] = [
  {
    slug: "mes-skills",
    href: ROUTES_DECOUVRIR.personnaliser.mesSkills,
    titre: "Mes skills",
    description: "Crée et ajuste des consignes personnelles pour orienter les réponses de Classinus selon tes besoins.",
  },
  {
    slug: "skills-publics",
    href: ROUTES_DECOUVRIR.personnaliser.skillsPublics,
    titre: "Skills publics",
    description: "Parcours les skills partagés par la communauté, lis tous leurs fichiers et ajoute une copie pour l'adapter à tes besoins.",
  },
  {
    slug: "memoire",
    href: ROUTES_DECOUVRIR.personnaliser.memoire,
    titre: "Ma mémoire",
    description: "Consulte les informations retenues par Classinus et gère celles que tu souhaites conserver ou supprimer.",
  },
  {
    slug: "configuration",
    href: ROUTES_DECOUVRIR.personnaliser.configuration,
    titre: "Configuration",
    description: "Définis des procédures, règles, comportements et styles pour guider les réponses de Classinus.",
  },
  {
    slug: "applications-connectees",
    href: ROUTES_DECOUVRIR.personnaliser.applicationsConnectees,
    titre: "Applications connectées",
    description: "Connecte les applications et services proposés, ajoute tes propres serveurs MCP et gère les autorisations depuis ton compte.",
  },
];

const TOUTES_SOUS_PAGES_DECOUVRIR_CONCENTRATION: CarteDecouvrir[] = [
  {
    slug: "session",
    href: ROUTES_DECOUVRIR.concentration.session,
    titre: "Contrôle de session",
    description: "Active Ne pas déranger et limite les sonneries et notifications pendant la durée choisie.",
    masquePar: "concentration",
  },
  {
    slug: "temps-ecran",
    href: ROUTES_DECOUVRIR.concentration.tempsEcran,
    titre: "Temps d'écran",
    description: "Consulte le temps d'utilisation des applications aujourd'hui et sur les sept derniers jours, sur Android.",
    masquePar: "concentration",
  },
];

const TOUTES_SOUS_PAGES_DECOUVRIR_BUREAU: CarteDecouvrir[] = [
  {
    slug: "programme",
    href: ROUTES_DECOUVRIR.bureau.programme,
    titre: "Programme pédagogique",
    description: "Structure les matières, chapitres et notions d'un code et suis leur état d'avancement. Réservé aux enseignants.",
    masquePar: "bureau",
  },
  {
    slug: "codes",
    href: ROUTES_DECOUVRIR.bureau.codes,
    titre: "Mes codes",
    description: "Crée un code pour partager les éléments que tu lui associes avec les personnes qui le saisiront.",
    masquePar: "bureau",
  },
  {
    slug: "entrer-code",
    href: ROUTES_DECOUVRIR.bureau.entrerCode,
    titre: "Entrer un code",
    description: "Saisis un code reçu pour récupérer le contenu que son auteur a choisi de partager.",
    masquePar: "bureau",
  },
  {
    slug: "audit",
    href: ROUTES_DECOUVRIR.bureau.audit,
    titre: "Audit hebdomadaire",
    description: "Consulte le récapitulatif hebdomadaire des signalements et repère ceux qui attendent une correction. Réservé aux enseignants.",
    masquePar: "bureau",
  },
  {
    slug: "signalements",
    href: ROUTES_DECOUVRIR.bureau.signalements,
    titre: "Signalements",
    description: "Examine les problèmes signalés par les utilisateurs de tes codes et échange avec Classinus pour les analyser. Réservé aux enseignants.",
    masquePar: "bureau",
  },
  {
    slug: "editeur",
    href: ROUTES_DECOUVRIR.bureau.editeur,
    titre: "Éditeur de code",
    description: "Écris du code, exécute les programmes Python pris en charge et enregistre tes fichiers dans ta bibliothèque. Classinus voit ton code dans le chat et peut le modifier avec toi.",
  },
];

// Listes publiées : les cartes d'une partie masquée de l'appli n'y figurent pas (voir `masquePar`).
export const SECTIONS_DECOUVRIR = cartesVisibles(TOUTES_SECTIONS_DECOUVRIR);
export const SOUS_PAGES_DECOUVRIR_BIBLIOTHEQUE = cartesVisibles(TOUTES_SOUS_PAGES_DECOUVRIR_BIBLIOTHEQUE);
export const SOUS_PAGES_DECOUVRIR_PERSONNALISER = cartesVisibles(TOUTES_SOUS_PAGES_DECOUVRIR_PERSONNALISER);
export const SOUS_PAGES_DECOUVRIR_CONCENTRATION = cartesVisibles(TOUTES_SOUS_PAGES_DECOUVRIR_CONCENTRATION);
export const SOUS_PAGES_DECOUVRIR_BUREAU = cartesVisibles(TOUTES_SOUS_PAGES_DECOUVRIR_BUREAU);
