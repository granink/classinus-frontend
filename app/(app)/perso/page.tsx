import { SectionPage } from "@/components/SectionPage";
import { ListeSections } from "@/components/ListeSections";
import { SECTIONS_PERSONNALISER } from "@/lib/sectionsPersonnaliser";

export default function PagePerso() {
  return (
    <SectionPage title="Perso">
      <ListeSections sections={SECTIONS_PERSONNALISER} />
    </SectionPage>
  );
}