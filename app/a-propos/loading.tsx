import { Skeleton } from "@/components/Skeleton";

export default function ChargementApropos() {
  return (
    <div aria-hidden>
      <Skeleton className="h-9 w-40 rounded-lg" />
      <Skeleton className="mt-3 h-4 w-80 max-w-full rounded" />
    </div>
  );
}
