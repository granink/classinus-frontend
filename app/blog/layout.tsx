import type { ReactNode } from "react";
import { CadrePublic } from "@/components/publications/CadrePublic";

// 02/12/2026, demande de Bourama : blog public de Classinus (classinus.com/blog), hors du groupe (app).
export default function LayoutBlog({ children }: { children: ReactNode }) {
  return <CadrePublic>{children}</CadrePublic>;
}
