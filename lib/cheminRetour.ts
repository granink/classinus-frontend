// Chemin de retour après connexion ou création de compte (paramètre ?retour=).
//
// Anti-redirection-ouverte : on n'accepte QUE un chemin interne (commence par "/", jamais par "//"
// ni par un schéma "http(s)://" : "//evil.com" est une URL absolue valide en JS malgré les
// apparences). Toute valeur qui ne respecte pas ça retombe sur "/".
export function cheminRetourSur(valeur: string | null | undefined): string {
  if (!valeur) return "/";
  if (!valeur.startsWith("/") || valeur.startsWith("//")) return "/";
  return valeur;
}

// Adresse d'une des deux pages (/connexion, /inscription) qui garde le chemin de retour.
export function adresseAvecRetour(page: "/connexion" | "/inscription", retour: string): string {
  return retour === "/" ? page : `${page}?retour=${encodeURIComponent(retour)}`;
}
