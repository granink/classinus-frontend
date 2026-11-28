import { ErreurApi } from "./erreurs";
import { listerProduitsPublics, obtenirProduitPublic, type ProduitPublic } from "./apiProduits";

// 28/11/2026, demande de Bourama : lectures des produits faites par les pages rendues côté serveur
// (liste, page d'un produit, plan du site). Aucune ne lance d'erreur : si le serveur d'API ne répond pas,
// la page se rend quand même (liste vide, ou renvoi vers la liste), jamais une page cassée.

export const URL_BASE_SITE = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";

/** Délai de rafraîchissement des pages produits : un produit retiré disparaît au plus tard après ce délai. */
export const REVALIDATION_PRODUITS_SECONDES = 300;

export async function lireListeProduitsServeur(limite?: number): Promise<ProduitPublic[]> {
  try {
    return await listerProduitsPublics({ limite });
  } catch {
    return [];
  }
}

export type LectureProduit = { etat: "ok"; produit: ProduitPublic } | { etat: "introuvable" } | { etat: "indisponible" };

export async function lireProduitServeur(id: string): Promise<LectureProduit> {
  try {
    return { etat: "ok", produit: await obtenirProduitPublic(id) };
  } catch (e) {
    if (e instanceof ErreurApi && e.statusCode === 404) return { etat: "introuvable" };
    return { etat: "indisponible" };
  }
}

/** Toutes les pages de produits, pour le plan du site. S'arrête à la première erreur. */
export async function lireTousLesProduitsServeur(): Promise<ProduitPublic[]> {
  const LIMITE_PAGE = 60; // plafond du serveur (LISTE_LIMITE_MAX)
  const tous: ProduitPublic[] = [];
  for (let decalage = 0; ; decalage += LIMITE_PAGE) {
    let page: ProduitPublic[];
    try {
      page = await listerProduitsPublics({ decalage, limite: LIMITE_PAGE });
    } catch {
      break;
    }
    tous.push(...page);
    if (page.length < LIMITE_PAGE) break;
  }
  return tous;
}
