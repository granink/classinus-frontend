import { redirect } from "next/navigation";
import { ROUTES_DECOUVRIR } from "@/lib/routesDecouvrir";

// Ancienne adresse conservée comme alias vers le catalogue de la communauté.
export default function AncienGuideProduits() {
  redirect(ROUTES_DECOUVRIR.communaute.produits);
}
