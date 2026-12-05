import type { ReactNode } from "react";
import { CarteMeteo } from "./CarteMeteo";
import { CarteRecette } from "./CarteRecette";
import { CarteItineraire } from "./CarteItineraire";
import { CarteProduits } from "./CarteProduits";
import { CarteEtapes } from "./CarteEtapes";

// Point d'entrée UNIQUE des cinq affichages riches ajoutés le 04/12/2026. Appelé par les deux endroits
// qui transforment un bloc de code en élément riche : composantsMarkdownRiches.tsx (réponses du chat)
// et RenduMarkdownAutonome.tsx (bulle du canal en direct). Ainsi la liste n'existe qu'une fois : pour
// un nouvel affichage, on l'ajoute ici et il apparaît partout. Renvoie null si le langage du bloc n'est
// pas l'un de ces cinq (le bloc reste alors un bloc de code normal).
export function rendreAffichageRiche(langage: string, code: string): ReactNode | null {
  switch (langage) {
    case "meteo":
      return <CarteMeteo code={code} />;
    case "recette":
      return <CarteRecette code={code} />;
    case "itineraire":
      return <CarteItineraire code={code} />;
    case "produits":
      return <CarteProduits code={code} />;
    case "etapes":
      return <CarteEtapes code={code} />;
    default:
      return null;
  }
}
