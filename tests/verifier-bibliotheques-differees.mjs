// Une bibliothèque chargée à la demande peut être une fonction (rehype-raw, rehype-katex). Passée
// telle quelle à useState, React l'exécute au lieu de la garder : les conversations plantaient.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const source = readFileSync(new URL("../lib/bibliothequesDifferees.ts", import.meta.url), "utf8");
assert.doesNotMatch(source, /setPret\(valeur\)/, "setPret doit recevoir () => valeur");
assert.doesNotMatch(source, /useState<T \| null>\(valeur\)/, "useState doit recevoir () => valeur");
console.log("OK : les bibliothèques différées sont rangées sans être exécutées.");
