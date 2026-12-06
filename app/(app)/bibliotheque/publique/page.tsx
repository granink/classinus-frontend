import { redirect } from "next/navigation";
import { ROUTES_BIBLIOTHEQUE } from "@/lib/routesBibliotheque";

export default function AnciennePageBibliothequePublique() {
  redirect(ROUTES_BIBLIOTHEQUE.publique);
}
