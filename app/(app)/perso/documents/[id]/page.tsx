import { ConsultationFichierBibliothequePerso } from "@/components/ConsultationFichierBibliothequePerso";

export async function generateStaticParams() {
  return [{ id: "placeholder" }];
}

export default function PageFichierDocumentsPerso({ params }: { params: { id: string } }) {
  return <ConsultationFichierBibliothequePerso id={params.id} />;
}