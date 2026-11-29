import { redirect } from "next/navigation";

// Compatibilité avec les anciens liens : l’éditeur est désormais directement à /editeur.
export default function AnciennePageEditeur() {
  redirect("/editeur");
}
