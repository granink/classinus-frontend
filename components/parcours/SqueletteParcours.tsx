import { Skeleton } from "@/components/Skeleton";

// Même découpage que l'écran du parcours : barre de progression, titre, aide, champ, boutons.
export function SqueletteParcours() {
  return (
    <div className="space-y-6" aria-hidden>
      <div className="space-y-2">
        <Skeleton className="h-1.5 w-full rounded-full" />
        <Skeleton className="h-3 w-24" />
      </div>
      <div className="space-y-2">
        <Skeleton className="h-6 w-3/4" />
        <Skeleton className="h-4 w-full" />
      </div>
      <Skeleton className="h-12 w-full rounded-cgpt-bouton" />
      <div className="flex justify-between gap-2">
        <Skeleton className="h-11 w-28 rounded-cgpt-bouton" />
        <Skeleton className="h-11 w-40 rounded-cgpt-bouton" />
      </div>
    </div>
  );
}
