import { supabase } from "./supabase";
import { API_URL, appelerApi, construireErreurApi } from "./api";
import { obtenirLocale } from "./i18n/locale";

// 28/11/2026, demande de Bourama : client des produits publics (backend api/produits_publics.py).
// Dans un fichier à part pour ne pas faire grossir lib/api.ts. La liste et le détail sont publics
// (sans compte) : les pages serveur et Google les lisent comme n'importe quel visiteur.

export const TYPES_PRODUIT = ["site", "appli", "plateforme"] as const;
export type TypeProduit = (typeof TYPES_PRODUIT)[number];

export const LIMITES_PRODUIT = {
  nomMin: 2,
  nomMax: 80,
  accrocheMin: 5,
  accrocheMax: 140,
  descriptionMax: 5000,
  etiquettesMax: 5,
  etiquetteMax: 24,
  paysMax: 5,
  paysLongueurMax: 40,
  imagesMax: 8,
  // Même valeur que le serveur (core/config_produits_publics.py) : sert seulement à prévenir avant l'envoi.
  imageMaxOctets: 8 * 1024 * 1024,
} as const;

export type ImageProduit = { chemin: string; alt: string; url: string | null };

export type ProduitPublic = {
  id: string;
  nom: string;
  accroche: string;
  description: string;
  type_produit: TypeProduit;
  url: string;
  logo_chemin: string | null;
  logo_url: string | null;
  images: ImageProduit[];
  etiquettes: string[];
  pays: string[];
  createur_nom: string | null;
  publie_le: string | null;
  modifie_le: string | null;
  est_a_moi: boolean;
};

export type DonneesProduit = {
  nom: string;
  accroche: string;
  description: string;
  type_produit: TypeProduit;
  url: string;
  logo_chemin: string | null;
  images: { chemin: string; alt: string }[];
  etiquettes: string[];
  pays: string[];
};

export type ImageEnvoyee = { chemin: string; url: string | null };

// 29/11/2026 : étiquettes et pays utilisés par les produits publiés (avec leur nombre), pour les boutons de filtre
// et les suggestions du formulaire. pays_connus = liste commune des pays (la même que la bibliothèque publique).
export type ValeurFiltreProduit = { nom: string; nombre: number };
export type FiltresProduits = { etiquettes: ValeurFiltreProduit[]; pays: ValeurFiltreProduit[]; pays_connus: string[] };

export const PRODUITS_PAR_PAGE = 24;

export async function listerProduitsPublics(
  options: {
    q?: string;
    type?: TypeProduit | "";
    etiquette?: string;
    /** Le produit doit avoir toutes ces étiquettes. */
    etiquettes?: string[];
    /** Le produit doit être dans au moins un de ces pays. */
    pays?: string[];
    decalage?: number;
    limite?: number;
  } = {}
): Promise<ProduitPublic[]> {
  const parametres = new URLSearchParams();
  if (options.q?.trim()) parametres.set("q", options.q.trim());
  if (options.type) parametres.set("type_produit", options.type);
  if (options.etiquette?.trim()) parametres.set("etiquette", options.etiquette.trim());
  for (const e of options.etiquettes ?? []) parametres.append("etiquettes", e);
  for (const p of options.pays ?? []) parametres.append("pays", p);
  parametres.set("decalage", String(options.decalage ?? 0));
  parametres.set("limite", String(options.limite ?? PRODUITS_PAR_PAGE));
  return (await appelerApi(`/api/produits-publics?${parametres.toString()}`)) as ProduitPublic[];
}

export async function lireFiltresProduits(): Promise<FiltresProduits> {
  return (await appelerApi("/api/produits-publics/filtres")) as FiltresProduits;
}

/** Lance une ErreurApi(404) si le produit n'existe pas ou a été retiré. */
export async function obtenirProduitPublic(id: string): Promise<ProduitPublic> {
  return (await appelerApi(`/api/produits-publics/${encodeURIComponent(id)}`)) as ProduitPublic;
}

export async function listerMesProduits(): Promise<ProduitPublic[]> {
  return (await appelerApi("/api/produits-publics/mes-produits")) as ProduitPublic[];
}

export async function publierProduit(donnees: DonneesProduit): Promise<ProduitPublic> {
  return (await appelerApi("/api/produits-publics", { method: "POST", body: JSON.stringify(donnees) })) as ProduitPublic;
}

export async function modifierProduit(id: string, donnees: DonneesProduit): Promise<ProduitPublic> {
  return (await appelerApi(`/api/produits-publics/${encodeURIComponent(id)}`, { method: "PUT", body: JSON.stringify(donnees) })) as ProduitPublic;
}

export async function supprimerProduit(id: string): Promise<void> {
  await appelerApi(`/api/produits-publics/${encodeURIComponent(id)}`, { method: "DELETE" });
}

export async function retirerProduitParAdmin(id: string, motif: string): Promise<void> {
  await appelerApi(`/api/produits-publics/${encodeURIComponent(id)}/retirer-admin`, {
    method: "POST",
    body: JSON.stringify({ motif }),
  });
}

/** Capture automatique du site : une image bureau et une image téléphone, rangées pour ce compte. */
export async function capturerSiteProduit(url: string): Promise<ImageEnvoyee[]> {
  return (await appelerApi("/api/produits-publics/capture", { method: "POST", body: JSON.stringify({ url }) })) as ImageEnvoyee[];
}

/** Envoie une image (ou le logo) du produit. Le Content-Type multipart est posé par le navigateur, jamais à la main. */
export async function envoyerImageProduit(fichier: File, logo = false): Promise<ImageEnvoyee> {
  const {
    data: { session },
  } = await supabase.auth.getSession();
  if (!session?.access_token) throw new Error("Connecte-toi pour envoyer une image.");

  const corps = new FormData();
  corps.append("fichier", fichier);
  corps.append("logo", logo ? "true" : "false");

  const chemin = "/api/produits-publics/images";
  const reponse = await fetch(`${API_URL}${chemin}`, {
    method: "POST",
    headers: { Authorization: `Bearer ${session.access_token}`, "Accept-Language": obtenirLocale() },
    body: corps,
  });
  if (!reponse.ok) throw await construireErreurApi(reponse, chemin);
  return (await reponse.json()) as ImageEnvoyee;
}

/** Nom de domaine affiché dans le cadre d'une capture : "https://www.monsite.com/page" donne "monsite.com". */
export function domaineDe(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
}
