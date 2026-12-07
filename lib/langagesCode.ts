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
  // Fichiers sans extension : le nom entier fait office d'extension (voir extensionDeLien).
  dockerfile: "dockerfile", makefile: "makefile",
  lua: "plaintext", r: "plaintext", vue: "plaintext", svelte: "plaintext", bat: "plaintext", ps1: "plaintext",
};

/** Langage highlight.js d'une extension de code (py, ts...), ou null si ce n'est pas du code. */
export function langageDeCode(extension: string | null | undefined): string | null {
  const ext = (extension || "").toLowerCase();
  return ext && ext in LANGAGE_PAR_EXTENSION ? LANGAGE_PAR_EXTENSION[ext] : null;
}

// Fichiers connus qui n'ont pas d'extension : le nom entier désigne le type. Dans une adresse
// générée par Classinus, le nom est précédé d'un identifiant (uuid-Dockerfile).
const NOMS_SANS_EXTENSION = ["dockerfile", "makefile"];

/** Dockerfile ou Makefile désigné par un nom ou une adresse, ou null. */
export function nomSansExtensionDeLien(cheminOuUrl: string | null | undefined): string | null {
  const dernier = (cheminOuUrl || "").split("?")[0].split("#")[0].split("/").pop() ?? "";
  let nom = dernier;
  try {
    nom = decodeURIComponent(dernier);
  } catch {
    // Adresse mal encodée : on garde le texte tel quel.
  }
  nom = nom.trim().toLowerCase();
  return NOMS_SANS_EXTENSION.find((n) => nom === n || nom.endsWith(`-${n}`)) ?? null;
}

/** Extension d'une adresse ou d'un nom (pdf, patch...), ou dockerfile et makefile pour ces fichiers sans extension. */
export function extensionDeLien(cheminOuUrl: string | null | undefined): string | null {
  const trouve = (cheminOuUrl || "").split("?")[0].split("#")[0].match(/\.([a-zA-Z0-9]+)$/);
  return trouve?.[1]?.toLowerCase() ?? nomSansExtensionDeLien(cheminOuUrl);
}
