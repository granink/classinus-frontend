// Plusieurs couleurs d'une présentation (26/12/2026) : marque des liens, et défauts d'affichage corrigés alors.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { avecAncreDe, couleursDeLien, sansAncre, versionDeLien } from "../lib/versionsDocument.ts";

const lien = "https://api.test/documents/a.pptx#version-2-lot-ab12cd34-suite";
assert.deepEqual(versionDeLien(lien), { numero: 2, lot: "ab12cd34", suite: true, fini: false });
assert.equal(versionDeLien(lien.replace("-suite", ""))?.suite, false);
assert.equal(versionDeLien("https://api.test/documents/a.pptx"), null);
assert.equal(avecAncreDe("https://api.test/documents/b.pptx", lien), lien.replace("a.pptx", "b.pptx"));
assert.equal(sansAncre(lien), "https://api.test/documents/a.pptx");

const lire = (chemin) => readFileSync(new URL(`../${chemin}`, import.meta.url), "utf8");
// Le bouton de choix poussait Fermer hors de l'en-tête : il a sa ligne sous l'en-tête.
assert.ok(!lire("components/chat/VoletLecteur.tsx").includes("<BoutonChoisirVersion"));
// Les outils secondaires restent dans le menu tant que le lecteur est plus étroit que 48rem.
assert.ok(!lire("components/chat/VoletLecteur.tsx").includes("@[34rem]"));

assert.equal(couleursDeLien("https://api.test/documents/a.pptx#couleurs-lot-ab12"), "ab12");
assert.equal(couleursDeLien(lien), null);

console.log("Couleurs des présentations : OK");
