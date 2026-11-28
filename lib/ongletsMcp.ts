import { ROUTES_PERSONNALISER } from "./routesPersonnaliser";

// Sous onglets de la section « Appli MCP » (components/connexions/EspaceConnexions.tsx).
export const ONGLET_MCP_PERSONNALISES = "personnalises";

/** Adresse qui rouvre directement l'onglet des serveurs ajoutés par la personne. */
export const ADRESSE_MCP_PERSONNALISES = `${ROUTES_PERSONNALISER.connexions}?onglet=${ONGLET_MCP_PERSONNALISES}`;

/** Onglet demandé par l'adresse de la page, s'il y en a un. */
export function lireOngletMcpDemande(): string | null {
  const demande = new URLSearchParams(window.location.search).get("onglet");
  return demande === ONGLET_MCP_PERSONNALISES ? demande : null;
}
