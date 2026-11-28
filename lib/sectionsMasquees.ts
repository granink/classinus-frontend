// 28/11/2026, demande de Bourama : des sections sont masquées sans être supprimées (les supprimer
// coûterait cher et le code reste prêt à revenir). Ce fichier est l'interrupteur unique côté
// interface : passer une ligne à false réaffiche la partie concernée. Le serveur a le sien,
// classinus-backend/core/fonctions_desactivees.py : les deux se changent ensemble.
export const MASQUAGE: Readonly<Record<
  "bureau" | "codes" | "concentration" | "telephone" | "accessibilite" | "rappels",
  boolean
>> = {
  // Audit hebdomadaire, Mes codes, Programme (et son catalogue public), Entrer un code,
  // Établissements, Signalements au professeur. L'éditeur de code reste visible.
  bureau: true,
  // Tout ce qui parle de codes : onglet « Depuis un code », onglets « Codes » des skills et de la
  // configuration, « Code enseignant » dans les réglages du chat.
  codes: true,
  // Contrôle de session et Temps d'écran.
  concentration: true,
  // Dossiers du téléphone et Capacités du téléphone.
  telephone: true,
  accessibilite: true,
  rappels: true,
};

// Adresses qui n'ont plus d'écran : chacune renvoie ailleurs (voir
// components/GardeSectionsMasquees.tsx). `avecFilles` couvre aussi les adresses sous celle là.
const RENVOIS: readonly { adresse: string; avecFilles?: boolean; vers: string; actif: boolean }[] = [
  // La page d'accueil Bibliothèque n'existe plus depuis la nouvelle organisation du menu.
  { adresse: "/bibliotheque", vers: "/bibliotheque/perso", actif: true },
  { adresse: "/bureau", vers: "/bureau/editeur", actif: MASQUAGE.bureau },
  { adresse: "/bureau/audit", avecFilles: true, vers: "/", actif: MASQUAGE.bureau },
  { adresse: "/bureau/codes", avecFilles: true, vers: "/", actif: MASQUAGE.bureau },
  { adresse: "/bureau/programme", avecFilles: true, vers: "/", actif: MASQUAGE.bureau },
  { adresse: "/bureau/entrer-code", avecFilles: true, vers: "/", actif: MASQUAGE.bureau },
  { adresse: "/bureau/etablissements", avecFilles: true, vers: "/", actif: MASQUAGE.bureau },
  { adresse: "/bureau/signalements", avecFilles: true, vers: "/", actif: MASQUAGE.bureau },
  { adresse: "/etablissements", avecFilles: true, vers: "/", actif: MASQUAGE.bureau },
  { adresse: "/signalements", avecFilles: true, vers: "/", actif: MASQUAGE.bureau },
  { adresse: "/controle-session", avecFilles: true, vers: "/", actif: MASQUAGE.concentration },
  { adresse: "/bibliotheque/telephone", avecFilles: true, vers: "/bibliotheque/perso", actif: MASQUAGE.telephone },
  { adresse: "/parametres/capacites-telephone", avecFilles: true, vers: "/parametres", actif: MASQUAGE.telephone },
  { adresse: "/parametres/accessibilite", avecFilles: true, vers: "/parametres", actif: MASQUAGE.accessibilite },
  { adresse: "/rappels", avecFilles: true, vers: "/", actif: MASQUAGE.rappels },
];

/** Adresse vers laquelle renvoyer quand `pathname` n'a plus d'écran, sinon null. */
export function renvoiSectionMasquee(pathname: string): string | null {
  // L'appli installée peut ajouter une barre oblique à la fin de l'adresse.
  const chemin = pathname.length > 1 ? pathname.replace(/\/+$/, "") : pathname;
  const renvoi = RENVOIS.find(
    (r) => r.actif && (chemin === r.adresse || (r.avecFilles && chemin.startsWith(r.adresse + "/"))),
  );
  return renvoi ? renvoi.vers : null;
}
