"use client";

import { useMemo, useState } from "react";
import type { ElementContexte } from "@/lib/contexteAjoute";
import { cleElementContexte } from "@/lib/contexteAjoute";
import { useConnecteursAvecRessources, useDonneesContexte, useRessourcesConnecteur } from "./useDonneesContexte";
import type { OngletPanneau } from "./useSaisieContexte";

// Données du bouton « Ajouter du contexte » du menu « + » (08/12/2026, demande de Bourama). Même source que
// le panneau « / » (useDonneesContexte : mêmes requêtes, même cache, donc aucun chargement de plus), mais sans
// dépendre du texte tapé : la liste d'un onglet s'affiche dès qu'on le survole.

const DETAIL_MAX = 90;

function couper(texte: string | null | undefined): string {
  const propre = (texte ?? "").replace(/\s+/g, " ").trim();
  return propre.length > DETAIL_MAX ? propre.slice(0, DETAIL_MAX - 1) + "…" : propre;
}

export type EntreeMenuContexte = {
  cle: string;
  element: ElementContexte;
  detail: string;
  dejaAjoute: boolean;
  // Connecteur de l'onglet Ressources : un clic ouvre la liste de ses ressources au lieu de l'ajouter.
  peutOuvrir: boolean;
};

type SousVue = { serveurId: string; serveurNom: string; serveurUrl?: string };

export function useContexteMenu(onglet: OngletPanneau | null, elementsAjoutes: readonly ElementContexte[]) {
  const donnees = useDonneesContexte();
  const [sousVue, setSousVue] = useState<SousVue | null>(null);
  const [ongletDeSousVue, setOngletDeSousVue] = useState<OngletPanneau | null>(null);

  // Changer d'onglet ramène à la liste de l'onglet, jamais dans la ressource d'un autre.
  const sousVueActive = ongletDeSousVue === onglet ? sousVue : null;

  const ressources = useRessourcesConnecteur(sousVueActive?.serveurId ?? null);
  const avecRessources = useConnecteursAvecRessources(
    donnees.connecteurs.map((c) => c.id),
    onglet === "ressources" && !sousVueActive
  );

  const entrees = useMemo<EntreeMenuContexte[]>(() => {
    if (!onglet) return [];
    const dejaDans = new Set(elementsAjoutes.map(cleElementContexte));
    const resultat: EntreeMenuContexte[] = [];
    const pousser = (section: string, element: ElementContexte, detail: string, peutOuvrir: boolean) => {
      const cle = cleElementContexte(element);
      resultat.push({ cle: `${section}:${cle}`, element, detail, dejaAjoute: !peutOuvrir && dejaDans.has(cle), peutOuvrir });
    };

    if (sousVueActive) {
      for (const r of ressources.ressources) {
        pousser(
          "ressources",
          { type: "ressource", id: r.uri, nom: r.nom, serveurId: sousVueActive.serveurId, serveurNom: sousVueActive.serveurNom, serveurUrl: sousVueActive.serveurUrl, uri: r.uri },
          couper(r.description),
          false
        );
      }
    } else if (onglet === "skills") {
      for (const x of donnees.skills) pousser("skills", { type: "skill", id: x.id, nom: x.nom }, couper(x.description), false);
    } else if (onglet === "connecteurs") {
      for (const x of donnees.connecteurs) pousser("connecteurs", { type: "connecteur", id: x.id, nom: x.nom, serveurUrl: x.url }, "", false);
    } else if (onglet === "ressources") {
      for (const x of donnees.connecteurs.filter((c) => avecRessources.ids.has(c.id))) {
        pousser("ressources", { type: "connecteur", id: x.id, nom: x.nom, serveurUrl: x.url }, "", true);
      }
    } else {
      for (const x of donnees.fichiers) {
        pousser("bibliotheque", { type: "fichier", id: x.id, nom: x.nom_fichier, typeMime: x.type_mime }, couper(x.description), false);
      }
    }
    return resultat;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [onglet, sousVueActive, elementsAjoutes, ressources.ressources, donnees.skills, donnees.connecteurs, donnees.fichiers, avecRessources.cle]);

  const listeRessources = onglet === "ressources" && !sousVueActive;
  return {
    entrees,
    sousVue: sousVueActive,
    ouvrirSousVue: (serveurId: string, serveurNom: string, serveurUrl?: string) => {
      setSousVue({ serveurId, serveurNom, serveurUrl });
      setOngletDeSousVue(onglet);
    },
    retourSousVue: () => setSousVue(null),
    chargement: sousVueActive ? ressources.chargement : donnees.chargement || (listeRessources && avecRessources.chargement),
    erreur: sousVueActive ? ressources.erreur : donnees.erreur || (listeRessources && avecRessources.erreur),
    recharger: sousVueActive ? ressources.recharger : listeRessources ? avecRessources.recharger : donnees.recharger,
  };
}
