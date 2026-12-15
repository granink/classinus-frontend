import { SectionPage } from "@/components/SectionPage";
import { ReserveAuxComptes } from "@/components/ReserveAuxComptes";
import { EspaceAdminPages } from "@/components/publications/EspaceAdminPages";

export default function PageAdminPages() {
  return (
    <SectionPage title="Pages publiques">
      <ReserveAuxComptes>
        <EspaceAdminPages />
      </ReserveAuxComptes>
    </SectionPage>
  );
}
