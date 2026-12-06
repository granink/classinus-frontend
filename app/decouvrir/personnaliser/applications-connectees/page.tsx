import { redirect } from "next/navigation";
import { ROUTES_DECOUVRIR } from "@/lib/routesDecouvrir";

// Alias historique ; la page canonique est désormais dans /decouvrir/perso.
export default function AncienGuideApplicationsConnectees() {
  redirect(ROUTES_DECOUVRIR.perso.appliMcp);
}
