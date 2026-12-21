// Texte en minuscules et sans accents, pour que la recherche de Mes créations trouve « élève » en
// tapant « eleve ».
export function sansAccents(texte: string): string {
  return (texte || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}
