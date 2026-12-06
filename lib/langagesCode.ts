// Extensions de fichier reconnues comme du code ou du texte technique, avec le langage
// highlight.js qui les colore (voir lib/coloration.ts pour les langages enregistrés).
// Source unique : le fil du chat (FichierCode.tsx), le lecteur à côté du chat
// (ContenuCode.tsx, typeApercu), les pièces jointes (typeMimePieceJointe.ts) et la
// visionneuse de la bibliothèque (VisionneuseBibliotheque.tsx) s'en servent toutes.
//
// "plaintext" : lisible en police à chasse fixe, sans coloration (aucun langage
// enregistré ne convient).
export const LANGAGE_PAR_EXTENSION: Record<string, string> = {
  py: "python", js: "javascript", jsx: "javascript", ts: "typescript", tsx: "typescript",
  html: "xml", css: "css", sh: "bash", bash: "bash", sql: "sql", java: "java", c: "c",
  cpp: "cpp", go: "go", rs: "rust", php: "php", rb: "ruby", yml: "yaml", yaml: "yaml",
  toml: "ini",
  // Patchs Git : lignes ajoutées en vert, retirées en rouge (.hljs-addition, .hljs-deletion).
  patch: "diff", diff: "diff",
  // JavaScript en modules, C et C++ (en-têtes et variantes), langages courants.
  mjs: "javascript", cjs: "javascript",
  h: "c", cc: "cpp", cxx: "cpp", hh: "cpp", hpp: "cpp",
  cs: "csharp", kt: "kotlin", swift: "swift", scala: "scala", dart: "dart", scss: "css",
  // Configuration et données en texte.
  ini: "ini", cfg: "ini", conf: "ini", properties: "ini",
  geojson: "json", jsonl: "json", ndjson: "json", ipynb: "json",
  // Lisibles tels quels.
  rst: "plaintext", adoc: "plaintext", lock: "plaintext", gitignore: "plaintext",
  lua: "plaintext", r: "plaintext", vue: "plaintext", svelte: "plaintext", bat: "plaintext", ps1: "plaintext",
};

/** Langage highlight.js d'une extension de code (py, ts...), ou null si ce n'est pas du code. */
export function langageDeCode(extension: string | null | undefined): string | null {
  const ext = (extension || "").toLowerCase();
  return ext && ext in LANGAGE_PAR_EXTENSION ? LANGAGE_PAR_EXTENSION[ext] : null;
}
