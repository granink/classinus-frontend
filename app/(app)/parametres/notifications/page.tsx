import { SectionPage } from "@/components/SectionPage";
import { ParametresNotifications } from "@/components/ParametresNotifications";
import { groupeParametres } from "@/lib/sectionsParametres";

export default function PageParametresNotifications() {
  return (
    <SectionPage title="Notifications" groupe={groupeParametres()}>
      <ParametresNotifications />
    </SectionPage>
  );
}
