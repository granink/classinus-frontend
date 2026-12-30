// Barre latérale (25/12/2026) : la recherche d'historique n'est pas effacée par le choix d'une
// conversation, et la barre ne pousse pas quand deux écrans sont ouverts.
import { readFileSync } from "node:fs";

const lire = (f) => readFileSync(new URL(`../${f}`, import.meta.url), "utf8");
const erreurs = [];
if (lire("components/chat/ResultatsRechercheHistorique.tsx").includes("fermerRechercheHistorique"))
  erreurs.push("Choisir un résultat ne doit pas effacer la recherche.");
const barre = lire("components/AppSidebar.tsx");
if (!barre.includes("const barreParDessus = deuxEcrans ||") || !barre.includes('railOuvert && !barreParDessus ? "md:w-72"'))
  erreurs.push("La barre ne doit pas pousser quand deux écrans sont ouverts.");
if (!lire("components/chat/ResultatsRechercheHistorique.tsx").includes("clesRequetes.rechercheHistorique"))
  erreurs.push("La liste trouvée doit rester en cache quand le panneau se ferme.");
if (erreurs.length) {
  console.error(erreurs.join("\n"));
  process.exit(1);
}
console.log("Barre latérale : OK");
