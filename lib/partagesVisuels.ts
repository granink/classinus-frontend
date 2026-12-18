import { appelerApi } from "./api";
import { URL_SITE } from "./routesProfils";
import { DOMAINE_SITES, nomDepuisSousDomaine, nomUtilisableEnSousDomaine } from "./nomsSitesReserves";

// 04/12/2026, demande de Bourama : client du partage par lien d'un widget, d'une animation ou d'un dessin svg
// (backend api/partages_visuels.py). Créer et arrêter demandent un compte, ouvrir un lien n'en demande aucun.

export type TypeVisuelPartageable = "widget" | "animation" | "svg";

export type PartageCree = { id: string; slug?: string | null; type: TypeVisuelPartageable; cree_a: string | null; deja_partage: boolean };

export type PartagePublic = {
  id: string;
  type: TypeVisuelPartageable;
  titre: string | null;
  code: string;
  cree_a: string | null;
  /** Signature du contenu actuel : change dès que le site est mis à jour. */
  version: string;
};

export function adressePartageVisuel(id: string): string {
  // Lot 3 des sites (18/12/2026) : un nom de lien valide donne aussi l'adresse <nom>.classinus.com.
  if (DOMAINE_SITES && nomUtilisableEnSousDomaine(id)) return `https://${id}.${DOMAINE_SITES}`;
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

// 04/12/2026, demande de Bourama : un site publié par Classinus (action publier_page du workspace) s'ouvre dans
// le volet à côté du chat, comme le lecteur. Cette fonction reconnaît son lien : adresse de l'appli ou du site
// public, chemin /partage/<nom ou identifiant>. Tout autre lien reste un lien ordinaire.
const MOTIF_CHEMIN_PARTAGE = /^\/partage\/([A-Za-z0-9_-]{3,60})\/?$/;

function origineDe(adresse: string): string | null {
  try {
    return new URL(adresse).origin;
  } catch {
    return null;
  }
}

export function idPartageDepuisLien(href: string): string | null {
  try {
    const base = typeof window === "undefined" ? URL_SITE : window.location.href;
    const url = new URL(href, base);
    if (url.protocol !== "https:" && url.protocol !== "http:") return null;
    const nomSousDomaine = nomDepuisSousDomaine(url.hostname);
    if (nomSousDomaine && (url.pathname === "/" || url.pathname === "")) return nomSousDomaine;
    const origines = new Set<string>();
    const site = origineDe(URL_SITE);
    if (site) origines.add(site);
    if (typeof window !== "undefined") origines.add(window.location.origin);
    if (!origines.has(url.origin)) return null;
    const trouve = MOTIF_CHEMIN_PARTAGE.exec(url.pathname);
    return trouve ? trouve[1] : null;
  } catch {
    return null;
  }
}

// 06/12/2026, demande de Bourama : un site publié se met à jour tout seul au même lien (le serveur le republie dès que
// les fichiers du workspace changent). Les pages ouvertes relisent la version du lien (très léger) et se rechargent
// quand elle change : le volet à côté du chat vite (la personne regarde le travail avancer), la page publique plus
// calmement.
export const INTERVALLE_VERSION_VOLET_MS = 4000;
export const INTERVALLE_VERSION_PAGE_PUBLIQUE_MS = 15000;

export async function lireVersionPartage(id: string): Promise<string> {
  const r = (await appelerApi(`/api/partages-visuels/${encodeURIComponent(id)}/version`)) as { version: string };
  return r.version;
}

/** Change le nom du lien (/partage/<nom>). Lance une ErreurApi(409) si le nom est déjà pris. */
export async function renommerLien(partageId: string, slug: string): Promise<{ slug: string; url: string }> {
  return (await appelerApi(`/api/partages-visuels/${encodeURIComponent(partageId)}/nom`, {
    method: "PUT",
    body: JSON.stringify({ slug }),
  })) as { slug: string; url: string };
}
