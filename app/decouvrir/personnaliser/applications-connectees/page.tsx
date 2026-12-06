import { redirect } from "next/navigation";
import { ROUTES_DECOUVRIR } from "@/lib/routesDecouvrir";

// Ancienne adresse conservée comme alias vers le guide actuel.
export default function AncienGuideApplicationsConnectees() {
  redirect(ROUTES_DECOUVRIR.perso.appliMcp);
}
