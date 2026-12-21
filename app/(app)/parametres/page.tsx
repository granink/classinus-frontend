import { SectionPage } from "@/components/SectionPage";
import { ParametresAccueil } from "@/components/ParametresAccueil";

// L'accueil de Paramètres : la carte compte, les groupes de lignes vers les pages filles
// (voir lib/sectionsParametres.tsx) et les actions (Exporter, Se déconnecter, zone sensible).
// Pas de Suspense ici : seule /parametres/aide lit un paramètre d'URL.
export default function PageParametres() {
  return (
    <SectionPage title="Paramètres">
      <ParametresAccueil />
    </SectionPage>
  );
}
