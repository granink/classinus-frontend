import { redirect } from "next/navigation";

export default function AncienFichierBibliothequePerso({ params }: { params: { id: string } }) {
  redirect(`/perso/documents/${encodeURIComponent(params.id)}`);
}