import { supabase } from "./supabase";
import type { EvenementFluxChat } from "@/components/chat/chatIA/evenementsFluxChat";
import { obtenirOrigineAppareil } from "./origineAppareil";
import { obtenirLocale } from "./i18n/locale";
import {
  demontageDemande,
  lireFluxSse,
  reprendreFluxApresCoupure,
  type CompteurFlux,
  type EtatTourEnCours,
} from "./repriseFluxChat";
import { API_URL, construireErreurApi, appelerApi } from "./apiCoeur";

export * from "./apiCoeur";
export * from "./apiBibliothequePersonnelle";
export * from "./apiBibliothequePublique";
export * from "./apiUploadsChat";
export * from "./apiOutilsConnexions";
export * from "./apiComportementsSkills";
export * from "./apiCompteCodes";
export * from "./apiNotionsContenus";
export * from "./apiDossiersAudits";
export * from "./apiEtablissementsSignalements";
export * from "./apiMcpPermissions";
export * from "./apiBlogAdmin";

/**
 * Variante streaming (Server-Sent Events) pour /api/chat -- voir
 * api/chat.py côté backend. Contrairement à appelerApi, ne parse pas
 * directement un JSON unique : appelle `surEvenement` pour chaque
 * événement reçu (mêmes types que core/main.py:chat(), voir sa
 * docstring : "statut", "statut_termine", "reponse", "confirmation_requise",
 * "meta"), au fur et à mesure du streaming.
 */
export async function appelerApiStream(
  chemin: string,
  corps: unknown,
  surEvenement: (evenement: EvenementFluxChat) => void,
  signal?: AbortSignal
) {
  try {
    await appelerApiStreamInterne(chemin, corps, surEvenement, signal);
  } catch (e) {
    // La page a quitté la conversation (28/10/2026) : le travail continue sur le serveur, rien à
    // afficher ici. Le composant qui revient se rattache au tour (voir suivreTourEnCours).
    if (demontageDemande(signal)) return;
    throw e;
  }
}

async function appelerApiStreamInterne(
  chemin: string,
  corps: unknown,
  surEvenement: (evenement: EvenementFluxChat) => void,
  signal?: AbortSignal
) {
  const {
    data: { session },
  } = await supabase.auth.getSession();

  const entetes = new Headers();
  entetes.set("Content-Type", "application/json");
  entetes.set("Accept-Language", obtenirLocale());
  if (session?.access_token) {
    entetes.set("Authorization", `Bearer ${session.access_token}`);
  }

  // Origine de l'appareil (20/10/2026, demande de Bourama) : annoncée avec chaque message du chat,
  // pour que le serveur sache quels outils d'écran existent ici. Voir lib/origineAppareil.ts.
  let corpsEnvoye = corps;
  if (chemin === "/api/chat" && corps && typeof corps === "object" && !Array.isArray(corps) && !("origine" in corps)) {
    const origine = obtenirOrigineAppareil();
    if (origine) corpsEnvoye = { ...(corps as Record<string, unknown>), origine };
  }

  const reponse = await fetch(`${API_URL}${chemin}`, {
    method: "POST",
    headers: entetes,
    body: JSON.stringify(corpsEnvoye),
    signal,
  });

  if (!reponse.ok || !reponse.body) {
    throw await construireErreurApi(reponse, chemin);
  }

  // Un compte connecté reçoit l'identifiant de son tour (28/10/2026, voir core/tours_detaches.py
  // côté serveur) : le travail continue même si cette connexion tombe, et on peut s'y rattacher.
  // Un visiteur n'en reçoit pas : son flux reste direct, comme avant.
  const idTour = chemin === "/api/chat" ? reponse.headers.get("X-Tour-Id") : null;
  const compteur: CompteurFlux = { recus: 0 };

  // Sans identifiant de tour (visiteur), lireFluxSse garde le comportement d'origine : une erreur de
  // lecture est relancée telle quelle et une fin de flux compte comme une fin normale.
  const issue = await lireFluxSse(reponse, surEvenement, signal, compteur, !!idTour);
  if (issue === "fini" || !idTour) return;

  await reprendreFluxApresCoupure({
    compteur,
    ouvrirFlux: (depuis, signalReprise) => ouvrirFluxTour(idTour, depuis, signalReprise),
    surEvenement,
    signal,
  });
}

// GET /api/chat/flux/{tour_id}?depuis=N : rejoue le tour à partir de l'événement N. Jeton et langue
// relus à chaque appel : une longue coupure peut avoir fait expirer le jeton de départ.
async function ouvrirFluxTour(idTour: string, depuis: number, signal?: AbortSignal): Promise<Response> {
  const {
    data: { session },
  } = await supabase.auth.getSession();
  const entetes = new Headers();
  entetes.set("Accept-Language", obtenirLocale());
  if (session?.access_token) {
    entetes.set("Authorization", `Bearer ${session.access_token}`);
  }
  return fetch(`${API_URL}/api/chat/flux/${encodeURIComponent(idTour)}?depuis=${Math.max(0, Math.floor(depuis))}`, {
    method: "GET",
    headers: entetes,
    signal,
  });
}

/**
 * État du dernier tour de chat de cette conversation côté serveur (28/10/2026). Sert à la page qui
 * se rouvre après un rechargement ou un changement de conversation : si le tour tourne encore, elle
 * s'y rattache avec suivreTourEnCours. En cas d'échec, "aucun" : l'historique sauvegardé fait foi.
 */
export async function lireEtatTourEnCours(conversationId: string): Promise<EtatTourEnCours> {
  try {
    const etat = (await appelerApi(`/api/chat/tour-en-cours?conversation_id=${encodeURIComponent(conversationId)}`)) as
      | EtatTourEnCours
      | null;
    return etat && typeof etat.statut === "string" ? etat : { statut: "aucun" };
  } catch {
    return { statut: "aucun" };
  }
}

/**
 * Rejoue un tour de chat encore en cours (ou fini depuis peu) depuis son tout premier événement,
 * puis suit la suite en direct. Mêmes événements que POST /api/chat, remis à `surEvenement` dans le
 * même ordre. Gère elle-même les coupures : se reconnecte et reprend après le dernier événement reçu.
 * Lève une erreur si le tour n'existe plus ou si la reconnexion échoue pour de bon.
 */
export async function suivreTourEnCours(
  idTour: string,
  surEvenement: (evenement: EvenementFluxChat) => void,
  signal?: AbortSignal
): Promise<void> {
  try {
    const compteur: CompteurFlux = { recus: 0 };
    const reponse = await ouvrirFluxTour(idTour, 0, signal);
    if (!reponse.ok || !reponse.body) {
      throw await construireErreurApi(reponse, "/api/chat/flux");
    }
    const issue = await lireFluxSse(reponse, surEvenement, signal, compteur, true);
    if (issue === "fini") return;
    await reprendreFluxApresCoupure({
      compteur,
      ouvrirFlux: (depuis, signalReprise) => ouvrirFluxTour(idTour, depuis, signalReprise),
      surEvenement,
      signal,
    });
  } catch (e) {
    if (demontageDemande(signal)) return;
    throw e;
  }
}
