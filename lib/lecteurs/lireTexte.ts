/** Texte d'un fichier : UTF-8, sinon l'encodage des anciens fichiers Windows (CSV d'Excel en français). */
export function lireTexte(octets: ArrayBuffer | Uint8Array): string {
  try {
    return new TextDecoder("utf-8", { fatal: true }).decode(octets);
  } catch {
    return new TextDecoder("windows-1252").decode(octets);
  }
}
