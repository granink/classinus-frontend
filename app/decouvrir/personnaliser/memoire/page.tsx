import { redirect } from "next/navigation";
import { ROUTES_DECOUVRIR } from "@/lib/routesDecouvrir";

export default function AncienGuideMemoire() {
  redirect(ROUTES_DECOUVRIR.perso.memoire);
}
