import { Skeleton } from "@/components/Skeleton";

// Même structure que CarteProduit : image 16/10, logo et nom, deux lignes d'accroche, puces.
// À garder synchronisé avec components/produits/CarteProduit.tsx.
export function SkeletonCarteProduit() {
  return (
    <div className="overflow-hidden rounded-cgpt-carte border border-dj-bordure bg-dj-surface">
      <Skeleton className="aspect-[16/10] w-full" />
      <div className="space-y-3 p-4">
        <div className="flex items-center gap-3">
          <Skeleton className="h-9 w-9 rounded-xl" />
          <div className="flex-1 space-y-1.5">
            <Skeleton className="h-4 w-2/3 rounded" />
            <Skeleton className="h-3 w-1/3 rounded" />
          </div>
        </div>
        <Skeleton className="h-3.5 w-full rounded" />
        <Skeleton className="h-3.5 w-4/5 rounded" />
        <div className="flex gap-1.5 pt-1">
          <Skeleton className="h-6 w-24 rounded-full" />
          <Skeleton className="h-6 w-16 rounded-full" />
        </div>
      </div>
    </div>
  );
}

export function SkeletonGrilleProduits({ nombre = 6 }: { nombre?: number }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3" aria-busy="true">
      {Array.from({ length: nombre }, (_, i) => (
        <SkeletonCarteProduit key={i} />
      ))}
    </div>
  );
}

// Même structure que les lignes de components/produits/MesProduits.tsx : logo, nom et adresse, boutons.
// À garder synchronisé avec cette liste.
export function SkeletonMesProduits({ nombre = 3 }: { nombre?: number }) {
  return (
    <div className="space-y-3" aria-busy="true">
      {Array.from({ length: nombre }, (_, i) => (
        <div key={i} className="flex items-center gap-4 rounded-cgpt-carte border border-dj-bordure bg-dj-surface p-4">
          <Skeleton className="h-12 w-12 flex-shrink-0 rounded-xl" />
          <div className="flex-1 space-y-2">
            <Skeleton className="h-4 w-1/3 rounded" style={{ animationDelay: `${i * 60}ms` }} />
            <Skeleton className="h-3 w-1/4 rounded" style={{ animationDelay: `${i * 60 + 60}ms` }} />
          </div>
          <Skeleton className="h-8 w-24 rounded-full" />
        </div>
      ))}
    </div>
  );
}
