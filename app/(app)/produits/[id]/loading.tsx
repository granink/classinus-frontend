import { Skeleton } from "@/components/Skeleton";

// Skeleton de la page d'un produit : même forme que components/produits/PageProduitPublique.tsx
// (fil d'Ariane, logo + nom + bouton, cadre de navigateur, description, infos). À garder synchronisé.
export default function ChargementProduit() {
  return (
    <div className="mx-auto w-full max-w-3xl space-y-5 px-4 pb-24 pt-4" aria-hidden>
      <Skeleton className="h-4 w-1/3 rounded" />
      <div className="flex items-center gap-4">
        <Skeleton className="h-16 w-16 rounded-xl" />
        <div className="flex-1 space-y-2">
          <Skeleton className="h-6 w-1/2 rounded" />
          <Skeleton className="h-4 w-3/4 rounded" style={{ animationDelay: "80ms" }} />
        </div>
        <Skeleton className="hidden h-10 w-32 rounded-full sm:block" />
      </div>
      <div className="overflow-hidden rounded-cgpt-carte border border-dj-bordure bg-dj-surface">
        <Skeleton className="h-9 w-full rounded-none" />
        <Skeleton className="aspect-[16/10] w-full rounded-none" style={{ animationDelay: "120ms" }} />
      </div>
      <div className="space-y-2">
        <Skeleton className="h-3.5 w-full rounded" />
        <Skeleton className="h-3.5 w-full rounded" style={{ animationDelay: "60ms" }} />
        <Skeleton className="h-3.5 w-2/3 rounded" style={{ animationDelay: "120ms" }} />
      </div>
      <div className="flex gap-2">
        <Skeleton className="h-7 w-24 rounded-full" />
        <Skeleton className="h-7 w-16 rounded-full" style={{ animationDelay: "80ms" }} />
      </div>
    </div>
  );
}
