import { redirect } from "next/navigation";
import { ROUTES_DECOUVRIR } from "@/lib/routesDecouvrir";

export default function AncienGuideApplicationsConnectees() {
  redirect(ROUTES_DECOUVRIR.perso.appliMcp);
}
