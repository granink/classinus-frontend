import { SectionPage } from "@/components/SectionPage";
import { contenuSection, titreSection } from "@/lib/contenuSections";
import { ROUTES_BIBLIOTHEQUE } from "@/lib/routesBibliotheque";
import { groupePersonnaliser } from "@/lib/sectionsPersonnaliser";

export default function PageDocumentsPerso() {
  const cle = ROUTES_BIBLIOTHEQUE.perso;
  return (
    <SectionPage title={titreSection(cle)} groupe={groupePersonnaliser()}>
      {contenuSection(cle)}
    </SectionPage>
  );
}