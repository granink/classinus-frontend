import Link from "next/link";
import type { ProduitPublic } from "@/lib/apiProduits";
import { domaineDe } from "@/lib/apiProduits";
import { adresseProduit } from "@/lib/routesProduits";
import { LIGNE_TRAIT_LOGO_40 } from "@/lib/styleLignes";
import { INFOS_TYPE_PRODUIT } from "@/lib/typesProduit";
import { VignetteLogoProduit } from "@/components/produits/VignetteLogoProduit";
import { EtoileProduit } from "@/components/produits/EtoileProduit";

// Ligne d'un produit dans la liste : à nu, sans carte, séparée de la suivante par un trait qui commence
// après le logo (voir lib/styleLignes.ts). Sans état ni appel réseau : rendue côté serveur avec la liste,
// pour que Google voie chaque nom et chaque accroche sans exécuter de code. Les captures sont sur la page
// du produit. Les textes sont écrits en français : le traducteur global les passe en anglais selon la langue choisie.
// Chaque ligne doit être un enfant direct de son conteneur pour que le dernier trait disparaisse.
// À garder synchronisé avec SkeletonLigneProduit (components/produits/SkeletonProduits.tsx).
// 30/11/2026, demande de Bourama : l'étoile est dans le coin droit de chaque ligne. Elle ne peut pas être dans le lien
// (un bouton dans un lien est invalide) : la ligne est donc un bloc qui contient le lien et l'étoile posée par-dessus.
// `sansEtoile` : aperçu du formulaire, où le produit n'existe pas encore.
export function LigneProduit({ produit, sansEtoile = false }: { produit: ProduitPublic; sansEtoile?: boolean }) {
  const info = INFOS_TYPE_PRODUIT[produit.type_produit];
  return (
    <div className={`flex items-center transition-colors hover:bg-dj-surface-haute ${LIGNE_TRAIT_LOGO_40}`}>
      <Link href={adresseProduit(produit)} className={`flex min-w-0 flex-1 items-center gap-3 px-4 py-4 ${sansEtoile ? "" : "pr-24"}`}>
        <VignetteLogoProduit nom={produit.nom} logoUrl={produit.logo_url} taille={40} />
        <div className="min-w-0 flex-1">
          <h3 className="truncate text-sm font-semibold text-dj-texte">{produit.nom}</h3>
          <p className="line-clamp-2 break-words text-xs text-dj-texte-muet">{produit.accroche}</p>
          <p className="mt-0.5 truncate text-xs text-dj-texte-muet">
            {info.libelle} · {domaineDe(produit.url)}
          </p>
        </div>
      </Link>
      {sansEtoile ? null : (
        <div className="absolute right-4 top-1/2 z-10 -translate-y-1/2">
          <EtoileProduit produitId={produit.id} etoilesInitiales={produit.etoiles_count ?? 0} monEtoileInitiale={produit.mon_etoile} lireMonEtoile={false} />
        </div>
      )}
    </div>
  );
}
