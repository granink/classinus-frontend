import { redirect } from "next/navigation";
import { ROUTES_BIBLIOTHEQUE } from "@/lib/routesBibliotheque";

export default function AncienGuideDossiersTelephone() {
  redirect(ROUTES_BIBLIOTHEQUE.telephone);
}
