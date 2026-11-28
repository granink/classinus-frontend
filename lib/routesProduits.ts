// 28/11/2026, demande de Bourama : section Produits (sites, applis et plateformes publiés par les
// comptes). Seule source de ces adresses : aucune page ni aucun composant ne les écrit en dur.
export const ROUTES_PRODUITS = {
  accueil: "/produits",
  mesProduits: "/produits/mes-produits",
} as const;

/** Page publique d'un produit, rendue côté serveur et indexée par Google. */
export function adresseProduit(id: string): string {
  return `${ROUTES_PRODUITS.accueil}/${encodeURIComponent(id)}`;
}
