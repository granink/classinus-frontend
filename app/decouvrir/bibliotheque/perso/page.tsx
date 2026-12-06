import { redirect } from "next/navigation";
import { ROUTES_DECOUVRIR } from "@/lib/routesDecouvrir";

export default function AncienGuideBibliothequePerso() {
  redirect(ROUTES_DECOUVRIR.perso.bibliotheque);
}
