"use client";

import { useEffect } from "react";
import { useQueries, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  appelerApi,
  listerMcpPersonnalises,
  listerRessourcesMcp,
  listerSkillsIndependants,
  type FichierBibliothequePersonnelle,
  type McpPersonnalise,
  type RessourceMcp,
  type SkillIndependant,
} from "@/lib/api";
import { ErreurApi } from "@/lib/erreurs";
import { clesRequetes } from "@/lib/clesRequetes";
import { ecouterChangementContexteChat } from "@/lib/invalidationContexteChat";

// Données du panneau "/" (05/12/2026). Tout est chargé en parallèle dès que la barre de saisie apparaît,
// donc à l'arrivée de la personne dans l'appli, et gardé en cache (réglages de lib/reactQuery.tsx : frais
// pendant une minute, rafraîchi au retour sur la fenêtre). Ouvrir le panneau n'attend donc rien, et un
// envoi n'attend jamais ces listes : seuls des identifiants partent avec le message.
// Dès qu'un skill ou un connecteur change, lib/api.ts le signale et le cache est invalidé.

// Un visiteur sans compte n'a ni skill, ni connecteur, ni bibliothèque : liste vide, pas d'erreur.
function listeVideSiNonConnecte<T>(erreur: unknown): T[] {
  if (erreur instanceof ErreurApi && (erreur.statusCode === 401 || erreur.statusCode === 403)) return [];
  throw erreur;
}

export function useDonneesContexte() {
  const queryClient = useQueryClient();

  useEffect(
    () =>
      ecouterChangementContexteChat(() => {
        // Le préfixe couvre les skills, les connecteurs et les ressources de chaque connecteur.
        void queryClient.invalidateQueries({ queryKey: ["contexte-chat"] });
      }),
    [queryClient]
  );

  const skills = useQuery({
    queryKey: clesRequetes.contexteSkills,
    queryFn: async (): Promise<SkillIndependant[]> => {
      try {
        return await listerSkillsIndependants();
      } catch (e) {
        return listeVideSiNonConnecte<SkillIndependant>(e);
      }
    },
  });

  const connecteurs = useQuery({
    queryKey: clesRequetes.contexteConnecteurs,
    queryFn: async (): Promise<McpPersonnalise[]> => {
      try {
        return (await listerMcpPersonnalises()).serveurs;
      } catch (e) {
        return listeVideSiNonConnecte<McpPersonnalise>(e);
      }
    },
  });

  // Même clé et même donnée que l'écran Bibliothèque : un seul chargement pour les deux.
  const fichiers = useQuery({
    queryKey: clesRequetes.bibliothequeFichiers,
    queryFn: async (): Promise<FichierBibliothequePersonnelle[]> => {
      try {
        return (await appelerApi("/api/bibliotheque")) as FichierBibliothequePersonnelle[];
      } catch (e) {
        return listeVideSiNonConnecte<FichierBibliothequePersonnelle>(e);
      }
    },
  });

  return {
    // Seuls les skills actifs peuvent être consultés par l'IA.
    skills: (skills.data ?? []).filter((s) => s.actif),
    // Seuls les connecteurs actifs ET connectés ont des outils et des ressources à offrir.
    connecteurs: (connecteurs.data ?? []).filter((c) => c.actif && c.connecte),
    // Les pièces jointes de conversation (origine "chat") ne sont pas de la bibliothèque : les outils de l'IA
    // les écartent aussi (voir api/bibliotheque_utilisateur.py).
    fichiers: (fichiers.data ?? []).filter((f) => f.origine !== "chat"),
    chargement: skills.isPending || connecteurs.isPending || fichiers.isPending,
    erreur: skills.isError || connecteurs.isError || fichiers.isError,
    recharger: () => {
      void skills.refetch();
      void connecteurs.refetch();
      void fichiers.refetch();
    },
  };
}

// Ressources d'un connecteur : lues sur son serveur seulement quand la personne l'ouvre dans le panneau.
export function useRessourcesConnecteur(serveurId: string | null) {
  const requete = useQuery({
    queryKey: clesRequetes.contexteRessources(serveurId ?? ""),
    queryFn: ({ signal }): Promise<{ ressources: RessourceMcp[]; tronque: boolean }> =>
      listerRessourcesMcp(serveurId as string, { signal }),
    enabled: serveurId !== null,
    staleTime: 5 * 60 * 1000,
    // Un serveur qui ne répond pas ne doit pas être réinterrogé en boucle : un seul essai, puis Réessayer.
    retry: false,
  });
  return {
    ressources: requete.data?.ressources ?? [],
    tronque: requete.data?.tronque ?? false,
    chargement: serveurId !== null && requete.isPending,
    erreur: requete.isError,
    recharger: () => void requete.refetch(),
  };
}

// Connecteurs qui ont au moins une ressource : les autres n'apparaissent pas dans l'onglet Ressources.
// Lus seulement quand cet onglet est affiché, avec le même cache que la liste d'un connecteur.
export function useConnecteursAvecRessources(ids: readonly string[], actif: boolean) {
  const requetes = useQueries({
    queries: ids.map((id) => ({
      queryKey: clesRequetes.contexteRessources(id),
      queryFn: ({ signal }: { signal: AbortSignal }) => listerRessourcesMcp(id, { signal }),
      enabled: actif,
      staleTime: 5 * 60 * 1000,
      retry: false,
    })),
  });
  const avec = new Set(ids.filter((_, i) => (requetes[i]?.data?.ressources.length ?? 0) > 0));
  const enAttente = actif && requetes.some((r) => r.isPending);
  return {
    ids: avec,
    cle: [...avec].join(","),
    chargement: enAttente && avec.size === 0,
    erreur: ids.length > 0 && requetes.every((r) => r.isError),
    recharger: () => requetes.forEach((r) => void r.refetch()),
  };
}
