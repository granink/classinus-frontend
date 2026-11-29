import Link from "next/link";
import type { ProduitPublic } from "@/lib/apiProduits";
import { domaineDe } from "@/lib/apiProduits";
import { adresseProduit } from "@/lib/routesProduits";
import { INFOS_TYPE_PRODUIT } from "@/lib/typesProduit";
import { VignetteLogoProduit } from "@/components/produits/VignetteLogoProduit";

// Carte d'un produit dans la liste. Sans état ni appel réseau : rendue côté serveur avec la liste,
// pour que Google voie chaque nom, accroche et image sans exécuter de code.
// Les textes sont écrits en français : le traducteur global les passe en anglais selon la langue choisie.
export function CarteProduit({ produit }: { produit: ProduitPublic }) {
  const premiere = produit.images[0];
  const info = INFOS_TYPE_PRODUIT[produit.type_produit];
  return (
    <Link
      href={adresseProduit(produit.id)}
      className="group flex flex-col overflow-hidden rounded-cgpt-carte border border-dj-bordure bg-dj-surface transition-colors duration-200 hover:border-dj-bordure-forte"
    >
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-dj-surface-haute">
        {premiere?.url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={premiere.url}
            alt={premiere.alt || `${produit.nom}, ${info.libelle}`}
            width={1440}
            height={900}
            loading="lazy"
            decoding="async"
            className="h-full w-full object-cover object-top transition-transform duration-300 ease-out group-hover:scale-[1.02]"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center">
            <VignetteLogoProduit nom={produit.nom} logoUrl={produit.logo_url} taille={64} />
          </div>
        )}
      </div>
      <div className="flex flex-1 flex-col gap-2 p-4">
        <div className="flex items-center gap-3">
          {premiere?.url ? <VignetteLogoProduit nom={produit.nom} logoUrl={produit.logo_url} taille={36} /> : null}
          <div className="min-w-0">
            <h3 className="truncate text-base font-semibold text-dj-texte">{produit.nom}</h3>
            <p className="truncate text-xs text-dj-texte-muet">{domaineDe(produit.url)}</p>
          </div>
        </div>
        <p className="line-clamp-2 break-words text-sm text-dj-texte-muet">{produit.accroche}</p>
        <div className="mt-auto flex flex-wrap items-center gap-1.5 pt-1">
          <span className="inline-flex items-center gap-1 rounded-full bg-dj-surface-haute px-2.5 py-1 text-xs text-dj-texte">
            <info.Icone size={12} aria-hidden />
            {info.libelle}
          </span>
          {produit.etiquettes.slice(0, 2).map((e) => (
            <span key={e} className="rounded-full border border-dj-bordure px-2.5 py-1 text-xs text-dj-texte-muet">
              {e}
            </span>
          ))}
        </div>
      </div>
    </Link>
  );
}
