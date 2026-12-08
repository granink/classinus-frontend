import type { ReactNode } from "react";
import { CadrePublic } from "@/components/publications/CadrePublic";

export default function LayoutDocumentation({ children }: { children: ReactNode }) {
  return <CadrePublic>{children}</CadrePublic>;
}
