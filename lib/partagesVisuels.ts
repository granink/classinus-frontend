import { appelerApi } from "./api";
import { URL_SITE } from "./routesProfils";

// 04/12/2026, demande de Bourama : client du partage par lien d'un widget, d'une animation ou d'un dessin svg
// (backend api/partages_visuels.py). Créer et arrêter demandent un compte, ouvrir un lien n'en demande aucun.

export type TypeVisuelPartageable = "widget" | "animation" | "svg";

export type PartageCree = { id: string; type: TypeVisuelPartageable; cree_a: string | null; deja_partage: boolean };

export type PartagePublic = {
  id: string;
  type: TypeVisuelPartageable;
  titre: string | null;
  code: string;
  cree_a: string | null;
};

export function adressePartageVisuel(id: string): string {
  return `${URL_SITE}/partage/${encodeURIComponent(id)}`;
}

export async function creerPartageVisuel(
  type: TypeVisuelPartageable,
  code: string,
  titre?: string | null
): Promise<PartageCree> {
  return (await appelerApi("/api/partages-visuels", {
    method: "POST",
    body: JSON.stringify({ type, code, titre: titre || null }),
  })) as PartageCree;
}

/** Lance une ErreurApi(404) si le lien n'existe pas ou a été arrêté. */
export async function lirePartageVisuel(id: string): Promise<PartagePublic> {
  return (await appelerApi(`/api/partages-visuels/${encodeURIComponent(id)}`)) as PartagePublic;
}

export async function arreterPartageVisuel(id: string): Promise<void> {
  await appelerApi(`/api/partages-visuels/${encodeURIComponent(id)}`, { method: "DELETE" });
}
