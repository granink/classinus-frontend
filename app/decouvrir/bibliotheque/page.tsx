import { redirect } from "next/navigation";
import { ROUTES_DECOUVRIR } from "@/lib/routesDecouvrir";

export default function AnciennePageDecouvrirBibliotheque() {
  redirect(ROUTES_DECOUVRIR.communaute.bibliotheque);
}
