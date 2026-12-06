import { redirect } from "next/navigation";
import { ROUTES_BIBLIOTHEQUE } from "@/lib/routesBibliotheque";

export default function AnciennePageBibliothequePerso() {
  redirect(ROUTES_BIBLIOTHEQUE.perso);
}
