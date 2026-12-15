import { SectionPage } from "@/components/SectionPage";
import { ReserveAuxComptes } from "@/components/ReserveAuxComptes";
import { EspaceAdminBlog } from "@/components/blog/EspaceAdminBlog";

export default function PageAdminBlog() {
  return (
    <SectionPage title="Blog">
      <ReserveAuxComptes>
        <EspaceAdminBlog />
      </ReserveAuxComptes>
    </SectionPage>
  );
}
