import { redirect } from "next/navigation";
import { ROUTES_DECOUVRIR } from "@/lib/routesDecouvrir";

export default function AncienGuideConfiguration() {
  redirect(ROUTES_DECOUVRIR.perso.configuration);
}
