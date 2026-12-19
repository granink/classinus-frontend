// Vérifie quels aperçus proposent la modification d'un passage (lib/lecteurs/documentModifiable.ts).
// Lancer : npm run test:reecriture-passage
import assert from "node:assert/strict";
import { documentModifiable, LONGUEUR_MIN_PASSAGE } from "../lib/lecteurs/documentModifiable.ts";
import { estUneMarquePuce } from "../lib/lecteurs/pucesDiapositive.ts";

const id = "3f2b8c1e-5a6d-4e7f-9b0a-1c2d3e4f5a6b";
const oui = [
  `https://projet.supabase.co/storage/v1/object/public/fichiers/documents/${id}.docx`,
  `https://projet.supabase.co/storage/v1/object/public/fichiers/documents/${id}.docx?t=123`,
  `https://projet.supabase.co/storage/v1/object/public/fichiers/documents/${id}.DOCX#page=2`,
  `https://projet.supabase.co/storage/v1/object/public/fichiers/documents/${id}.pptx`,
  `https://projet.supabase.co/storage/v1/object/public/fichiers/documents/${id}.pptx?t=123`,
  `https://projet.supabase.co/storage/v1/object/public/fichiers/documents/${id}.PPTX#slide=2`,
];
const non = [
  `https://projet.supabase.co/storage/v1/object/public/fichiers/documents/${id}.pdf`,
  `https://projet.supabase.co/storage/v1/object/public/fichiers/documents/${id}_apercu.pdf`,
  `https://projet.supabase.co/storage/v1/object/public/fichiers/documents/${id}.xlsx`,
  `https://projet.supabase.co/storage/v1/object/public/fichiers/documents/${id}_apercu.pptx.pdf`,
  "https://exemple.com/presentation.pptx",
  "https://exemple.com/rapport.docx",
  "https://exemple.com/autre/documents/rapport.docx",
  "",
  "pas une adresse",
];
for (const a of oui) assert.equal(documentModifiable(a), true, a);
for (const a of non) assert.equal(documentModifiable(a), false, a);
assert.ok(LONGUEUR_MIN_PASSAGE >= 2);
for (const m of ["•", "◦", "▪", "-", "–", "1.", "12)", "a.", "(2)", " • "]) assert.equal(estUneMarquePuce(m), true, m);
for (const m of ["", "Bilan", "Point 1", "2026", "Oui.", "• texte"]) assert.equal(estUneMarquePuce(m), false, m);
console.log(`Modification de passage : ${oui.length + non.length} cas corrects.`);
