import { SectionPage } from "@/components/SectionPage";
import { ReserveAuxComptes } from "@/components/ReserveAuxComptes";
import { EspaceAdminSignalements } from "@/components/EspaceAdminSignalements";

export default function PageAdminSignalements() {
  return (
    <SectionPage title="Signalements">
      <ReserveAuxComptes>
        <EspaceAdminSignalements />
      </ReserveAuxComptes>
    </SectionPage>
  );
}
