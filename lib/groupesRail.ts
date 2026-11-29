import { Briefcase, Code, Hourglass, Users, UserRound, type LucideIcon } from "lucide-react";
import { IconeHiggsfield } from "@/components/icons/IconeHiggsfield";
import { ROUTES_BUREAU } from "./routesBureau";
import { ROUTES_COMMUNAUTE } from "./routesCommunaute";
import { ROUTES_CONCENTRATION } from "./routesConcentration";
import { ROUTES_PERSONNALISER } from "./routesPersonnaliser";
import { SECTIONS_BUREAU, sectionsBureauVisibles } from "./sectionsBureau";
import { SECTIONS_COMMUNAUTE } from "./sectionsCommunaute";
import { SECTIONS_CONCENTRATION } from "./sectionsConcentration";
import { SECTIONS_PERSONNALISER } from "./sectionsPersonnaliser";
import { SECTIONS_HIGGSFIELD } from "./sectionsHiggsfield";
import { ROUTES_HIGGSFIELD } from "./routesHiggsfield";
import { MASQUAGE } from "./sectionsMasquees";
import type { SectionDeGroupe } from "./groupeSections";
import { correspondARoute } from "./routesApp";

// Les entrées du menu principal (Éditeur, Communauté, Higgsfield, Perso). Une
// seule définition, lue par le rail, par ses menus au survol, par le tiroir du
// chat, par la barre du bas et par les fenêtres flottantes : les sous-sections
// viennent des mêmes listes que les vraies pages (lib/sections*.tsx), jamais
// d'une copie. Bureau et Concentration restent décrits ici mais ne sont montrés
// que si leur masquage est levé (lib/sectionsMasquees.ts).
export type GroupeRail = {
  id: "editeur" | "communaute" | "bureau" | "controle-session" | "personnaliser" | "higgsfield";
  href: string;
  label: string;
  Icone: LucideIcon;
  sections: SectionDeGroupe[];
  // Adresses qui allument l'entrée dans la barre du bas, en plus de `href` et de
  // ses sous-sections (pages filles comprises).
  adressesRattachees?: readonly string[];
};

// 28/11/2026, demande de Bourama : l'éditeur de code est seul, un clic l'ouvre.
export const SECTION_EDITEUR: SectionDeGroupe = {
  href: ROUTES_BUREAU.editeur,
  label: "Éditeur",
  description: "Écris et lance du code, avec tes fichiers sous la main",
  Icone: Code,
};

export const GROUPE_EDITEUR: GroupeRail = {
  id: "editeur",
  href: SECTION_EDITEUR.href,
  label: SECTION_EDITEUR.label,
  Icone: SECTION_EDITEUR.Icone,
  sections: [],
};

export const GROUPE_COMMUNAUTE: GroupeRail = {
  id: "communaute",
  href: ROUTES_COMMUNAUTE.accueil,
  label: "Communauté",
  Icone: Users,
  sections: SECTIONS_COMMUNAUTE,
};

export const GROUPE_BUREAU: GroupeRail = {
  id: "bureau",
  href: ROUTES_BUREAU.accueil,
  label: "Bureau",
  Icone: Briefcase,
  sections: SECTIONS_BUREAU.filter((s) => s.href !== ROUTES_BUREAU.editeur),
};

export const GROUPE_CONCENTRATION: GroupeRail = {
  id: "controle-session",
  href: ROUTES_CONCENTRATION.accueil,
  label: "Concentration",
  Icone: Hourglass,
  sections: SECTIONS_CONCENTRATION,
};

export const GROUPE_HIGGSFIELD: GroupeRail = {
  id: "higgsfield",
  href: ROUTES_HIGGSFIELD.accueil,
  label: "Higgsfield",
  Icone: IconeHiggsfield as unknown as LucideIcon,
  sections: SECTIONS_HIGGSFIELD,
};

export const GROUPE_PERSONNALISER: GroupeRail = {
  id: "personnaliser",
  href: ROUTES_PERSONNALISER.accueil,
  label: "Perso",
  Icone: UserRound,
  sections: SECTIONS_PERSONNALISER,
};

/** Entrées du menu principal, dans l'ordre : rail, tiroir du chat et barre du bas. */
export const GROUPES_RAIL: GroupeRail[] = [
  GROUPE_EDITEUR,
  GROUPE_COMMUNAUTE,
  GROUPE_HIGGSFIELD,
  ...(MASQUAGE.bureau ? [] : [GROUPE_BUREAU]),
  ...(MASQUAGE.concentration ? [] : [GROUPE_CONCENTRATION]),
  GROUPE_PERSONNALISER,
];

/** Les sections à montrer dans le menu d'un groupe, selon le statut prof. */
export function sectionsVisiblesDuGroupe(groupe: GroupeRail, estProfesseur: boolean | null): SectionDeGroupe[] {
  if (groupe.id !== "bureau") return groupe.sections;
  return sectionsBureauVisibles(estProfesseur).filter((s) => s.href !== ROUTES_BUREAU.editeur);
}

/** Vrai quand la page affichée appartient à cette entrée du menu. */
export function groupeContient(groupe: GroupeRail, pathname: string): boolean {
  const adresses = [groupe.href, ...groupe.sections.filter((s) => !s.bientot).map((s) => s.href), ...(groupe.adressesRattachees ?? [])];
  return adresses.some((adresse) => correspondARoute(pathname, adresse));
}

/** Retrouve une sous-section (libellé, icône) à partir de son adresse. */
export function trouverSection(href: string): (SectionDeGroupe & { groupe: GroupeRail }) | undefined {
  if (href === SECTION_EDITEUR.href) return { ...SECTION_EDITEUR, groupe: GROUPE_EDITEUR };
  for (const groupe of [...GROUPES_RAIL, GROUPE_BUREAU, GROUPE_CONCENTRATION]) {
    const section = groupe.sections.find((s) => s.href === href);
    if (section) return { ...section, groupe };
  }
  return undefined;
}
