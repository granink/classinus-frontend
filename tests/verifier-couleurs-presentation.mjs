// Plusieurs couleurs d'une présentation (26/12/2026) : marque des liens, et défauts d'affichage corrigés alors.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { avecAncreDe, couleursDeLien, sansAncre, versionDeLien, completerMarques, estPresentation } from "../lib/versionsDocument.ts";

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

// Marques perdues par le modèle : reprises des résultats d'outils, sans toucher aux autres adresses.
const nu = sansAncre(lien);
const outils = [`Document généré : ${lien} (aperçu : https://api.test/a_apercu.pdf)`];
assert.equal(completerMarques(`[v2](${nu}) puis ${nu}.`, outils), `[v2](${lien}) puis ${lien}.`);
assert.equal(completerMarques(`[v2](${lien})`, outils), `[v2](${lien})`);
assert.equal(completerMarques(`${nu}?x=1 ${nu}.bak`, outils), `${nu}?x=1 ${nu}.bak`);

// Lien signé (fichiers protégés) : la barre des couleurs reste affichée.
assert.ok(estPresentation("https://api.test/documents/a.pptx?exp=1&sig=ab#version-1-lot-ab-fini"));
assert.ok(!estPresentation("https://api.test/documents/a.docx?exp=1&sig=ab"));
assert.ok(lire("components/chat/BarreCouleurs.tsx").includes("estPresentation(url)"));

console.log("Couleurs des présentations : OK");
