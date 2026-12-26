// Les images d'un classeur doivent se voir dans le lecteur Excel (défaut signalé le 25/12/2026).
import { readFileSync } from "node:fs";

const lire = (f) => readFileSync(new URL(`../${f}`, import.meta.url), "utf8");
const attendus = [
  ["lib/lecteurs/imagesExcel.ts", "feuille.getImages()"],
  ["components/lecteurs/office/ApercuExcel.tsx", "lireImagesFeuille(classeur, feuille)"],
  ["components/lecteurs/office/ApercuExcel.tsx", "images={imagesFeuille}"],
  ["components/lecteurs/office/CalqueGraphiquesExcel.tsx", "[...graphiques, ...images]"],
];
const manquants = attendus.filter(([fichier, texte]) => !lire(fichier).includes(texte));
if (manquants.length) {
  console.error("Images du lecteur Excel débranchées :", manquants);
  process.exit(1);
}
process.stdout.write("Images du lecteur Excel : branchées.\n");
