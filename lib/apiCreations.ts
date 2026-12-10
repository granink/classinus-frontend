import { appelerApi } from "./api";

// Mes créations (10/12/2026, demande de Bourama), côté serveur : voir
// api/creations.py dans classinus-backend. Le serveur lit l'historique des
// conversations et renvoie les blocs ```animation et ```fiche, de la plus
// récente à la plus ancienne. Dans un fichier à part : lib/api.ts est déjà
// très long.

export type TypeCreation = "animation" | "fiche";

export type Creation = {
  id: string;
  type: TypeCreation;
  // Contenu du bloc, sans les trois accents graves qui l'entourent.
  code: string;
  created_at: string;
  conversation_id?: string | null;
};

export type PageCreations = {
  creations: Creation[];
  // Numéro de la page suivante, ou null quand il n'y en a plus.
  suivant: number | null;
};

export function listerCreations(type: TypeCreation, page: number): Promise<PageCreations> {
  return appelerApi(`/api/creations?type=${type}&page=${page}`);
}
