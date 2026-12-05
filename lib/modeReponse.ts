"use client";

// 05/12/2026, demande Bourama (modes de réponse Concis, Neutre, Détaillé) : le mode choisi est
// appliqué tout de suite, puis gardé sur le compte (profiles.mode_reponse, voir api/profiles.py)
// pour le retrouver sur n'importe quel appareil, comme le modèle (lib/modeleActif.ts). Le module
// lib/reglagesProchainMessage.ts reste la source locale partagée avec le canal en direct.

import { enregistrerMonProfil } from "@/lib/api";
import { definirLongueurProchainMessage } from "@/lib/reglagesProchainMessage";
import { NIVEAUX_LONGUEUR, type LongueurReponse } from "@/components/chat/barre/reglagesReponse";

// Vrai dès que la personne a choisi un mode pendant cette session : le mode lu sur le compte
// (qui arrive après l'ouverture de la page) ne doit alors pas écraser son choix.
let choisiPendantSession = false;

/** La personne choisit un mode : appliqué tout de suite, puis gardé sur son compte. */
export function choisirModeReponse(mode: LongueurReponse) {
  choisiPendantSession = true;
  definirLongueurProchainMessage(mode);
  // Sans compte (visiteur) ou hors ligne, l'écriture échoue : le choix reste valable pour la session.
  enregistrerMonProfil({ mode_reponse: mode }).catch(() => {});
}

/** Reprend le mode gardé sur le compte, sauf si la personne a déjà choisi pendant cette session. */
export function hydraterModeReponse(mode: string | null) {
  if (choisiPendantSession || !mode) return;
  if (!(NIVEAUX_LONGUEUR as string[]).includes(mode)) return;
  definirLongueurProchainMessage(mode as LongueurReponse);
}
