// Le lecteur Excel doit ressembler au fichier (défaut signalé le 25/12/2026).
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { alignementVertical, borduresCellule } from "../lib/lecteurs/styleCellulesExcel.ts";

const lire = (f) => readFileSync(new URL(`../${f}`, import.meta.url), "utf8");

assert.equal(alignementVertical("middle"), "middle");
assert.equal(alignementVertical("top"), "top");
assert.equal(alignementVertical(undefined), "bottom");
assert.equal(borduresCellule({ bottom: { style: "medium", color: { argb: "FF1F6F5B" } } }, true).borderBottom, "2px solid #1F6F5B");
assert.equal(borduresCellule(undefined, false).borderTop, "1px solid transparent");

const lecteur = lire("components/lecteurs/office/ApercuExcel.tsx");
for (const attendu of ["dj-feuille", "alignementVertical(", "borduresCellule("]) assert.ok(lecteur.includes(attendu), attendu);
assert.match(lire("app/globals.css"), /\.dj-feuille \{\s*color-scheme: light;/);
process.stdout.write("Style du lecteur Excel : fidèle au fichier.\n");
