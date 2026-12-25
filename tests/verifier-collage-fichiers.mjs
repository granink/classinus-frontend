import assert from "node:assert/strict";
import { fichiersColles } from "../lib/collageFichiers.ts";

const presse = (noms, texte) => ({ files: noms.map((name) => ({ name })), getData: () => texte });

assert.equal(fichiersColles(presse(["image.png"], "")).length, 1, "capture d'écran");
assert.equal(fichiersColles(presse(["a.pdf", "b.png"], "a.pdf\nb.png")).length, 2, "fichiers copiés");
assert.equal(fichiersColles(presse(["image.png"], "Total des ventes")).length, 0, "texte de Word ou Excel");
assert.equal(fichiersColles(presse([], "bonjour")).length, 0, "texte seul");
console.log("OK : le collage joint les images et les fichiers.");
