import { SectionPage } from "@/components/SectionPage";
import { ListeSections } from "@/components/ListeSections";
import { SECTIONS_COMMUNAUTE } from "@/lib/sectionsCommunaute";

// 28/11/2026, demande de Bourama : page d'accueil de la Communauté (Bibliothèque, Articles,
// Produits, Skills), voir lib/sectionsCommunaute.tsx.
export default function PageCommunaute() {
  return (
    <SectionPage title="Communauté">
      <ListeSections sections={SECTIONS_COMMUNAUTE} />
    </SectionPage>
  );
}
