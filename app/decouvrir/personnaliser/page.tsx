import { redirect } from "next/navigation";
import { ROUTES_DECOUVRIR } from "@/lib/routesDecouvrir";

export default function AnciennePageDecouvrirPersonnaliser() {
  redirect(ROUTES_DECOUVRIR.perso.accueil);
}
