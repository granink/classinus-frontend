import { redirect } from "next/navigation";
import { ROUTES_DECOUVRIR } from "@/lib/routesDecouvrir";

export default function AncienGuideSkillsPublics() {
  redirect(ROUTES_DECOUVRIR.communaute.skills);
}
