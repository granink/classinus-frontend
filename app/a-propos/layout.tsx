import type { ReactNode } from "react";
import { CadrePublic } from "@/components/publications/CadrePublic";

export default function LayoutApropos({ children }: { children: ReactNode }) {
  return <CadrePublic>{children}</CadrePublic>;
}
