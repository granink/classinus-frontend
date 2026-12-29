// Connecteurs proposés à tous (29/12/2026, demande de Bourama) : une adresse suffit, le backend déduit le reste.
import { appelerApi } from "./apiCoeur";

export type Connecteur = {
  id: string;
  url: string;
  nom: string;
  mode: "none" | "oauth" | "jeton" | "application" | "injoignable";
  variables?: string[];
  adresse_retour?: string;
};

export async function listerConnecteurs() {
  return appelerApi("/api/connecteurs") as Promise<{ admin: boolean; connecteurs: Connecteur[] }>;
}

export async function ajouterConnecteur(url: string) {
  return appelerApi("/api/connecteurs", { method: "POST", body: JSON.stringify({ url }) }) as Promise<{ mode: string }>;
}

export async function retirerConnecteur(id: string) {
  return appelerApi(`/api/connecteurs/${encodeURIComponent(id)}`, { method: "DELETE" });
}
