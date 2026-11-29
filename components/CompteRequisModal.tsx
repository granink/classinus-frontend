"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { adresseAvecRetour } from "@/lib/cheminRetour";

// "Compte requis" (09/08, demande Bourama) : toute action qui nécessite obligatoirement un compte
// passe par ici plutôt que d'afficher un message d'erreur brut.
//
// 29/11/2026, demande Bourama : ce n'est plus une fenêtre posée par-dessus la page. Le composant
// emmène vers la vraie page de création de compte, qui vit dans la coquille de l'appli (barre
// latérale, chat collé à droite), avec le chemin actuel en ?retour= pour revenir exactement ici
// une fois le compte créé ou la connexion faite. La page propose aussi "Se connecter".
//
// Par défaut la page est /inscription (pas /connexion) : décision explicite de Bourama, le
// formulaire par défaut est la création de compte.
//
// Les 30 appelants gardent leur écriture habituelle (`<CompteRequisModal onFerme=... />` affiché
// quand l'état "compte requis" est vrai) : `onFerme` est appelé tout de suite pour que leur état
// repasse à faux. `texte` et `zIndex` sont conservés pour ne pas changer ces appelants, mais ne
// s'affichent plus (il n'y a plus de fenêtre).
export function CompteRequisModal({
  onFerme,
}: {
  texte?: string;
  onFerme: () => void;
  zIndex?: string;
}) {
  const router = useRouter();

  useEffect(() => {
    const { pathname, search } = window.location;
    // Déjà sur la page de création de compte ou de connexion : rien à ouvrir, on évite la boucle.
    const dejaSurLaPage = pathname === "/inscription" || pathname === "/connexion";
    if (!dejaSurLaPage) router.push(adresseAvecRetour("/inscription", `${pathname}${search}`));
    onFerme();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- une seule fois à l'ouverture
  }, []);

  return null;
}
