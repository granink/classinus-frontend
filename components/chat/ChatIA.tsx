"use client";

import { useCallback, useContext, useEffect, useLayoutEffect, useRef, useState } from "react";
import { activerConversationContexte } from "@/lib/contexteAjoute";
import { modeleReponseDuModeleReel } from "@/lib/modeleReponse";
import Image from "next/image";
import { createPortal } from "react-dom";
import { lireEtatTourEnCours, signalerPedagogique } from "@/lib/api";
import { useMasquage } from "@/lib/useMasquage";
import { demontageDemande } from "@/lib/repriseFluxChat";
import { fermerControleurTour, ouvrirControleurTour } from "@/lib/controleurTourChat";
import { useNotificationsPush } from "@/lib/useNotificationsPush";
import { BulleMessage, MessageAffiche } from "./BulleMessage";
import { ContexteSourcesConversation, useSourcesConversation } from "./ContexteSourcesConversation";
import { useOuvertureAutoReponse } from "./useOuvertureAutoReponse";
import type { OutilEnCours } from "./OutilResultatBulle";
import { BarreDeSaisieMemorisee } from "./BarreDeSaisieMemorisee";
import { useFonctionStable } from "@/lib/useFonctionStable";
import { PopupFeedback } from "./PopupFeedback";
import { StatutOutil, EtatStatut } from "./StatutOutil";
import { ConfirmationOutil } from "./ConfirmationOutil";
import { BoutonRepriseAgent } from "./BoutonRepriseAgent";
import { mettreAJourSourceTache, retirerSourceTache } from "@/lib/tacheCanal";
import { choisirModele, useModeleActif } from "@/lib/modeleActif";
import { SelecteurModeleHautMemorise } from "./SelecteurModeleHautMemorise";
import type { FiltresModeles } from "@/lib/filtresModeles";
import { lireReglagesProchainMessage, consommerReglagesUniquesProchainMessage } from "@/lib/reglagesProchainMessage";
import { BandeauReponseInterrompue } from "./BandeauReponseInterrompue";
import { BandeauErreurReponse } from "./BandeauErreurReponse";
import { codeDepuisException } from "@/lib/erreurTour";
import { BandeauReconnexionFlux } from "./BandeauReconnexionFlux";
import { RaccourcisChat } from "./RaccourcisChat";
import { marquerTitreAccueilRevele, titreAccueilDejaRevele } from "@/lib/revelationTitreAccueil";
import { ContexteChat } from "@/lib/contexteChat";
import { ContexteCanalEnDirect } from "@/lib/contexteCanalEnDirect";
import { ecrireEtatDepuisChat } from "@/lib/conversationPartagee";
import { ContexteMinuteurs } from "@/lib/contexteMinuteurs";
import { texteMessageAutomatique } from "@/lib/minuteurs";
import { IconeGenerique } from "@/components/icones/IconeGenerique";
import { EVENEMENT_FIN_REVELATION, EVENEMENT_REPRISE_SUIVI, revelationActive } from "@/lib/revelationContinue";
import { BoutonAllerEnBas } from "./BoutonAllerEnBas";
import { useQuestionEnHaut } from "./useQuestionEnHaut";
import { useContenuSousLEcran } from "./useContenuSousLEcran";
import type { ModeleDisponible } from "./barre/reglagesReponse";
import { useFluxChat } from "./chatIA/useFluxChat";
import { useEnvoiMessagesChat } from "./chatIA/useEnvoiMessagesChat";
import type { EvenementOutilEnAttente } from "./chatIA/evenementsFluxChat";

// Lecture à voix haute par paragraphes pendant que la réponse s'écrit : un
// paragraphe n'est confié à la voix qu'une fois qu'au moins ce nombre de
// caractères attend d'être lu, pour éviter une suite de tout petits morceaux
// (titres, phrases d'une ligne) qui hacheraient la voix.
export const CARACTERES_MIN_PARAGRAPHE_VOIX = 200;

// Temps laissé au serveur pour renvoyer l'état de reprise après un clic sur Arrêter.
export const DELAI_ATTENTE_ARRET_MS = 2500;

// Délai entre deux affichages de paragraphe, et délai de vérification quand le
// paragraphe en cours n'est pas encore complet.
export const DELAI_PARAGRAPHE_MS = 16;

// L'aperçu interne (VisionneurPositionGlobal) n'est plus monté ici depuis
// le 20/09/2026 : il vit dans le layout racine (VisionneurGlobalRacine.tsx)
// pour marcher sur toutes les pages.

// Page de chat qui remplace chat.py (Streamlit). Consomme la
// nouvelle route /api/chat (api/chat.py) en streaming, au lieu d'appeler
// chat() directement en process comme le faisait Streamlit.
//
// conversationId/messagesInitiaux contrôlés par le parent depuis le
// 2026-07-16 (ajout de la sidebar façon Streamlit, voir SidebarChat.tsx) :
// permet de recharger un ancien fil (Historique) ou d'en démarrer un
// nouveau en remontant simplement ce composant (key={conversationId} côté
// parent), sans changer sa logique interne d'envoi/streaming.
// Vrai quand personne ne regarde l'écran : onglet masqué, ou fenêtre de
// l'appli PC passée derrière une autre application. Dans ce cas le navigateur
// ralentit fortement les minuteries, donc l'écriture mot par mot ne doit pas
// être utilisée : le texte et les outils s'affichent tout de suite, dans
// l'ordre exact où ils arrivent (20/11/2026, demande Bourama : les outils
// partaient à la fin de la réponse quand il était dans une autre fenêtre).
export function ecranCache(): boolean {
  if (typeof document === "undefined") return false;
  if (document.visibilityState !== "visible") return true;
  const capacitor = (window as unknown as { Capacitor?: { getPlatform?: () => string } }).Capacitor;
  return capacitor?.getPlatform?.() === "electron" && !document.hasFocus();
}

export function ChatIA({
  agentId,
  nomAgent,
  iconeUrl = null,
  titreAccueil,
  sousTitreAccueil,
  conversationId,
  messagesInitiaux = [],
  texteInitial,
  onMessagesChange,
  onMessagesSync,
  onNouvelleConversationDemarree,
  modelesDisponibles = [],
  modelesReserveAbonnement = [],
  filtresModeles = null,
  boutonSansEnseignant = false,
  avantEnvoi,
  iconePersonnalisee,
  outilsActifsAgent = null,
  pleinEcran = false,
  natif = false,
  raccourcis = false,
  emplacementModele = null,
  enteteReservee = false,
}: {
  agentId: string;
  nomAgent: string;
  // Nouveau système d'icône (2026-08-05) : remplace l'ancien cas
  // particulier AGENTS_SANS_IMAGE_VITRINE/IconeMatrix -- voir usage plus
  // bas, écran d'accueil du chat.
  iconeUrl?: string | null;
  titreAccueil?: string;
  sousTitreAccueil?: string;
  conversationId: string;
  messagesInitiaux?: MessageAffiche[];
  // Partie 5 (06/09/2026) : texte déposé dans la barre de saisie dès le
  // montage de CETTE conversation (jamais renvoyé automatiquement),
  // voir lib/contexteChat.tsx::useOuvrirChatAvecTexte. undefined dans
  // tous les autres cas d'usage de ChatIA, comportement inchangé.
  texteInitial?: string;
  onMessagesChange?: (nbMessages: number) => void;
  // Corrige un bug signalé par Bourama le 18/09/2026 : passer du popup
  // mini au plein écran (vraie route /chat, voir ChatSection.tsx) démonte
  // ce composant puis en remonte un autre, tous deux initialisés à partir
  // de messagesInitiaux -- sans ce callback, la conversation en cours
  // (messages envoyés depuis le dernier chargement de messagesInitiaux)
  // n'était jamais reportée dans le contexte partagé, donc le nouveau
  // montage repartait avec une conversation vide. Reporte le tableau
  // complet à chaque changement (même fréquence qu'onMessagesChange
  // ci-dessus, aucun coût supplémentaire), pour que le parent puisse le
  // garder synchronisé dans ContexteChat.messagesInitiaux.
  onMessagesSync?: (messages: MessageAffiche[]) => void;
  // Corrige un bug signalé par Bourama le 18/09/2026 : une conversation
  // tout juste commencée n'apparaissait dans "Historique" qu'après avoir
  // rechargé la page (la liste n'est chargée qu'une fois, voir
  // lib/contexteChat.tsx). Appelé une seule fois, au tout premier message
  // envoyé d'une conversation (jamais aux suivants), pour que le parent
  // ajoute l'entrée immédiatement dans ContexteChat.historique.
  onNouvelleConversationDemarree?: (fil: { conversationId: string; titre: string }) => void;
  // Modeles premium (02/08/2026, voir core/fournisseurs_llm.py) : liste
  // vide = agent sans abonnement premium debloque, BarreDeSaisie
  // n'affiche alors AUCUN selecteur (comportement identique a avant
  // cette feature). Le modele actif est resolu par lib/modeleActif.ts.
  modelesDisponibles?: ModeleDisponible[];
  // Modèles affichés grisés avec la mention Bientôt dans le bouton du modèle (14/10/2026).
  modelesReserveAbonnement?: { modele_id: string; label: string; distributeur: string; libelles_reserve_abonnement?: Record<string, string>; libelles_bientot?: Record<string, string>; groupe?: number | null; libelles_badge?: Record<string, string>; specialites?: string[] }[];
  // Catalogue des filtres du panneau des modèles (07/12/2026, voir lib/filtresModeles.ts) : absent ou vide, aucun filtre n'est affiché.
  filtresModeles?: FiltresModeles | null;
  // Agent "Classinus" / contenu dynamique par matière (06/08/2026) -- voir
  // core/contenu_dynamique_matiere.py. Passé jusqu'à BarreDeSaisie pour
  // afficher le bouton "Sans enseignant" (forcer le prompt généraliste
  // pour un message précis, sans passer par le routeur de matière).
  boutonSansEnseignant?: boolean;
  // Mode invité (09/08, demande Bourama : inscription demandée seulement
  // au 5ème message) : appelé juste avant le tout premier appel réseau
  // d'un envoi. Retourne false pour bloquer -- rien n'est envoyé, aucun
  // message n'est ajouté à l'écran (le parent, page.tsx, ouvre alors
  // CompteRequisModal à la place). Retourne true pour laisser passer,
  // comme si la prop n'existait pas.
  avantEnvoi?: () => boolean;
  // Écran de démarrage : remplace iconeUrl/IconeGenerique par cet
  // élément quand fourni (09/08, demande Bourama : sur Classinus, l'IA
  // "étudiant autonome" ne doit montrer ni le nom technique de l'agent
  // réel -- déjà géré via nomAgent -- ni son icône réelle, remplacée ici
  // par le logo Classinus).
  iconePersonnalisee?: React.ReactNode;
  // Outils autorisés pour cet agent (14/08, demande Bourama) -- chargés
  // par le parent (page.tsx) EN MÊME TEMPS que le détail de l'agent,
  // pendant l'écran de chargement plein écran, et simplement transmis
  // ici jusqu'à BarreDeSaisie. `null` tant que le chargement initial
  // n'est pas terminé -- mais dans ce cas ChatIA elle-même n'est pas
  // encore montée (page.tsx n'affiche le chat qu'une fois etat==="pret"),
  // donc en pratique cette prop est toujours déjà résolue ici.
  outilsActifsAgent?: { outils: string[]; actions_locales: string[] } | null;
  // Pour relancer l'animation du titre d'accueil à l'entrée en plein
  // écran (18/08/2026, demande Bourama) -- voir l'effet dédié plus bas.
  pleinEcran?: boolean;
  // Appli installée (Capacitor.isNativePlatform(), calculé une fois dans
  // AppShell.tsx et redescendu via ChatFlottant.tsx) -- transmis à
  // /api/chat pour forcer gerer_dossier_telephone + explorer_dossier
  // côté backend (04/09/2026, demande Bourama). Jamais recalculé ici :
  // une seule source de vérité pour cette détection dans l'app.
  natif?: boolean;
  // 01/10/2026, demande Bourama : affiche les raccourcis vers des
  // sous-sections (RaccourcisChat.tsx) sur l'écran vide. Seulement pour la
  // vraie page du chat (ChatSection.tsx), jamais pour la popup mini.
  raccourcis?: boolean;
  // Chat collé à droite (28/11/2026, demande Bourama) : élément de l'en-tête de ChatFlottant.tsx où
  // afficher le bouton du modèle, à côté du titre et des boutons. Quand il est donné, la rangée du
  // modèle en haut au milieu du chat n'est pas affichée. null : comportement d'avant.
  emplacementModele?: HTMLElement | null;
  // Chat plein écran sur PC (28/11/2026, demande Bourama) : la page réserve une vraie ligne en haut
  // (EnTeteChatPleinEcran.tsx, montée par ChatSection.tsx) avec le bouton du modèle dedans. Le chat n'a
  // alors plus rien à poser en haut : ni rangée flottante du modèle, ni voile, ni marge en plus au dessus
  // des messages. Faux (téléphone, chat collé, mini chat) : comportement d'avant.
  enteteReservee?: boolean;
}) {
  // 02/12/2026 : le masquage de la personne connectée (le Mode pédagogique rouvre les codes et le bureau).
  const masquage = useMasquage();
  // Modèle actif (15/10/2026, demande Bourama, plus de choix "Auto") : le dernier choix de
  // l'élève, sinon DeepSeek Flash, sinon le premier de la liste (lib/modeleActif.ts). Le choix
  // est partagé avec la barre de saisie et le canal en direct (lib/reglagesProchainMessage.ts)
  // et gardé sur le compte de l'élève.
  const modeleSelectionne = useModeleActif(modelesDisponibles);
  const setModeleSelectionne = choisirModele;
  // 01/10/2026 : vrai tant que le curseur est dans le champ de saisie (écran
  // vide, voir le commentaire de l'écran de démarrage plus bas).
  const [saisieActive, setSaisieActive] = useState(false);
  const [messages, setMessages] = useState<MessageAffiche[]>(messagesInitiaux);
  const sourcesConversation = useSourcesConversation(messages);
  // Correctif mobile (2026-07-30, demande Bourama) : aucun scroll auto
  // n'existait avant -- sur desktop le "scroll anchoring" natif du
  // navigateur masquait le problème la plupart du temps, mais sur mobile
  // (redimensionnement du viewport visible à l'ouverture du clavier +
  // barre de saisie qui grandit sur plusieurs lignes) ça ne suffit plus :
  // le bas de la conversation (donc la barre de saisie et le début de la
  // réponse en cours) reste hors champ. `collePresBasRef` retient si
  // l'utilisateur était déjà proche du bas AVANT le changement -- on ne
  // force le scroll que dans ce cas, jamais s'il a remonté lire l'historique.
  const conteneurMessagesRef = useRef<HTMLDivElement>(null);
  const finDesMessagesRef = useRef<HTMLDivElement>(null);
  const carteConfirmationRef = useRef<HTMLDivElement>(null);
  const collePresBasRef = useRef(true);
  // Vrai pendant la descente animée lancée par ce bouton : les positions intermédiaires ne comptent pas
  // comme un départ du bas.
  const descenteEnCoursRef = useRef(false);
  const { activer: activerNotificationsPush } = useNotificationsPush();
  const [genEnCours, setGenEnCours] = useState(false);
  // Copie lisible depuis les minuteries et la file d'attente : sert à ne plus
  // allumer l'indicateur "réfléchit" quand la réponse est déjà terminée.
  const genEnCoursRef = useRef(false);
  genEnCoursRef.current = genEnCours;
  const [accesBloqueMineur, setAccesBloqueMineur] = useState(false);
  // Rythme d'affichage du texte de réponse DÉCOUPLÉ de son arrivée
  // réseau (demande Bourama : "le streaming n'est pas contrôlé, si
  // plusieurs textes sont donnés ils s'affichent [tous d'un coup]").
  // Le texte reçu via l'événement "reponse" est mis en attente dans
  // bufferAffichageRef plutôt qu'ajouté directement à content ; un
  // ticker (tickAffichage) le révèle mot par mot à rythme fixe, avec
  // rattrapage si le backend envoie un gros paquet d'un coup (voir plus
  // bas). affichageEnCours reste vrai tant que ce buffer n'est pas vidé,
  // même après la fin du flux réseau (genEnCours). L'apparition des mots à
  // l'écran est gérée à part, par lib/revelationContinue.ts.
  const bufferAffichageRef = useRef("");
  // Début du paragraphe en cours d'arrivée déjà affiché à l'écran (le reste attend dans le buffer).
  const debutParagrapheRef = useRef("");
  const tickerActifRef = useRef(false);
  const tickerIdRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [affichageEnCours, setAffichageEnCours] = useState(false);
  // Vrai des que le serveur a confirme l'enregistrement de la reponse en cours
  // (evenement "meta") : elle est alors recue en entier, meme si le flux n'est
  // pas encore ferme et si le texte finit de s'afficher. Remis a faux au
  // demarrage de chaque generation (reinitialiserAffichageControle). Sert a
  // rendre la navigation entre versions immediate.
  const [sauvegardeRecue, setSauvegardeRecue] = useState(false);
  // Étendu (15/09/2026, chantier "ligne connectrice", demande Bourama) :
  // `id`/`nomOutil` viennent de id_appel/nom_outil, ajoutés côté backend
  // sur l'événement "statut" (execution_outils.py:_traiter_appels) --
  // sans eux, on ne pouvait recoller un "statut_termine" qu'au DERNIER
  // "en_cours" de la liste (voir appliquerEvenementOutil ci-dessous),
  // ce qui donne le mauvais résultat dès que plusieurs outils tournent
  // vraiment en parallèle et finissent dans le désordre (voir
  // core/execution_outils.py, ThreadPoolExecutor + as_completed). Un
  // statut sans id (chemins plus anciens/rares : lecture d'image,
  // "niveau2" dans main.py -- toujours un seul à la fois, jamais de
  // vrai parallélisme) garde l'ancien comportement par repli.
  const [statuts, setStatuts] = useState<{ id?: string; nomOutil?: string; nomLisible?: string; action?: string; domaines?: string[]; langage?: string; texte: string; etat: EtatStatut; libelleIa?: boolean; requete?: string; ecriture?: boolean }[]>([]);
  // Ajouté (18/09/2026, demande Bourama : statut d'outil incohérent) :
  // texte "X effectuée" reçu dans "statut_termine", gardé par id_appel
  // jusqu'à l'événement "outil_resultat" du même appel, qui l'emporte avec
  // le résultat. Sert à afficher l'étape "effectuée" sur la MÊME ligne que
  // l'outil (voir LigneOutil.tsx). Simple table de correspondance (pas un
  // state) : lue et vidée dans la même suite d'événements, dans l'ordre.
  const textesTermineRef = useRef<Map<string, string>>(new Map());
  // Ajouté 20/09/2026 (demande Bourama : bouton arrêter, voir
  // arreterGeneration plus bas) : AbortController de la génération EN
  // COURS, un seul à la fois (reprendreAgent, envoyerMessage et
  // repriseApresConfirmation partagent ce même ref, un seul de ces
  // trois peut streamer à la fois). null tant qu'aucune génération
  // n'est en cours.
  const controleurAbandonRef = useRef<AbortController | null>(null);
  // Clic sur Arrêter : le serveur a quelques instants pour fermer le flux en envoyant l'état de
  // reprise (résultats d'outils déjà obtenus). Pendant ce temps l'écran montre déjà l'arrêt et
  // ignore tout ce qui arrive ; passé DELAI_ATTENTE_ARRET_MS, la connexion est coupée quand même.
  const arretDemandeeRef = useRef(false);
  // Modifier ou Réessayer pendant que Classinus travaille (14/12/2026) : ceux qui attendent la fin
  // du flux en cours, et le fait que l'arrêt vient d'un remplacement (on attend alors « meta »,
  // qui porte les identifiants de la question et de la réponse arrêtées).
  const attentesFinFluxRef = useRef<(() => void)[]>([]);
  const remplacementRef = useRef(false);
  const delaiArretRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [arretEnCours, setArretEnCours] = useState(false);
  // Ajouté 20/09/2026 (bouton "Modifier" du bandeau réponse interrompue,
  // voir BandeauReponseInterrompue.tsx et BulleMessage.tsx:declencherEdition) :
  // déclenche l'ouverture du mode édition du message UTILISATEUR à cet
  // index précis. jeton incrémenté à chaque demande (voir le commentaire
  // sur la prop declencherEdition dans BulleMessage.tsx pour la raison).
  const [indexAEditer, setIndexAEditer] = useState<number | null>(null);
  const [jetonEdition, setJetonEdition] = useState(0);
  // Correctif 09/09/2026 (Bourama : l'exécution d'un outil coupait une
  // phrase en cours d'affichage) : les événements outils (statut/
  // statut_termine/outil_resultat/sources/images) qui arrivent PENDANT
  // que du texte est encore en train de s'afficher (tickerActifRef vrai)
  // sont mis en attente ici au lieu d'être appliqués tout de suite --
  // voir viderFileOutilsEnAttente(), appelée dès que le buffer de texte
  // se vide (tickAffichage).
  const fileOutilsEnAttenteRef = useRef<EvenementOutilEnAttente[]>([]);
  // Raisonnement interne du modèle (24/07, voir RaisonnementBulle.tsx) --
  // enCours est un flag transitoire (vrai seulement pendant que LE
  // dernier message est en train de réfléchir) ; le texte lui-même est
  // stocké directement sur le message concerné (message.raisonnement,
  // voir MessageAffiche dans BulleMessage.tsx) depuis le 26/07 -- corrige
  // un bug où raisonnement/sources disparaissaient dès la question
  // suivante (ils ne vivaient qu'un state séparé rattaché au "dernier"
  // message, jamais persistés sur le message lui-même).
  const [raisonnementEnCours, setRaisonnementEnCours] = useState(false);
  const [confirmation, setConfirmation] = useState<{
    nomLisible: string;
    nomOutil?: string;
    agentNom?: string | null;
    arguments: Record<string, unknown>;
    etatReprise: unknown;
    cleAutorisation?: string | null;
    // Outil non sensible d'un serveur personnalisé : nom du serveur, pour la case « autoriser tous les non sensibles ».
    serveurNonSensibles?: string | null;
  } | null>(null);
  const [confirmationEnAttente, setConfirmationEnAttente] = useState(false);
  // La carte d'autorisation peut apparaître au bas d'une longue liste d'outils, donc derrière la
  // barre de saisie : on la fait défiler au-dessus de la barre dès qu'elle s'affiche.
  useEffect(() => {
    if (!confirmation) return;
    const minuteur = window.setTimeout(() => {
      carteConfirmationRef.current?.scrollIntoView({ block: "end", behavior: "smooth" });
    }, 50);
    return () => window.clearTimeout(minuteur);
  }, [confirmation]);
  // Question de suite ou raccourci de l'écran vide : un clic envoie le texte (08/12/2026). La référence,
  // mise à jour à chaque rendu, évite qu'une bulle mémorisée n'appelle un envoi périmé.
  const envoyerChoixRef = useRef<(texte: string) => void>(() => {});
  const envoyerChoix = useCallback((texte: string) => envoyerChoixRef.current(texte), []);
  const [popupFeedback, setPopupFeedback] = useState<{
    type: "positif" | "negatif";
    messageId: number;
    questionMessageId: number | null;
  } | null>(null);

  // Titre d'accueil révélé lettre par lettre (18/08/2026, demande Bourama :
  // "le texte doit s'afficher... lettre par lettre fluidement... comme si
  // il poussait les deux bords"). Le conteneur icône+titre est déjà centré
  // comme un seul bloc (voir plus bas, items-center sur le parent) : faire
  // grandir juste le texte progressivement suffit à obtenir l'effet
  // demandé, l'icône se déplaçant seule vers la gauche à mesure que le
  // bloc entier se recentre.
  // 28/11/2026, demande Bourama : le titre ne s'anime qu'une fois, à l'ouverture
  // de la page ou à l'ouverture du chat après l'avoir fermé (mémoire dans
  // lib/revelationTitreAccueil.ts). Les autres fois (chat collé, plein écran,
  // nouvelle conversation), il s'affiche d'un coup, sans bouger.
  const [titreRevele, setTitreRevele] = useState(() => (titreAccueilDejaRevele() ? (titreAccueil ?? "") : ""));
  const idIntervalTitreRef = useRef<ReturnType<typeof setInterval> | null>(null);

  function jouerRevelationTitre() {
    if (idIntervalTitreRef.current) clearInterval(idIntervalTitreRef.current);
    if (!titreAccueil) {
      setTitreRevele("");
      return;
    }
    if (titreAccueilDejaRevele()) {
      setTitreRevele(titreAccueil);
      return;
    }
    setTitreRevele("");
    let i = 0;
    idIntervalTitreRef.current = setInterval(() => {
      i++;
      setTitreRevele(titreAccueil.slice(0, i));
      if (i >= titreAccueil.length && idIntervalTitreRef.current) {
        clearInterval(idIntervalTitreRef.current);
        idIntervalTitreRef.current = null;
        marquerTitreAccueilRevele();
      }
    }, 35);
  }

  // Au montage et à chaque nouveau titreAccueil (nouvelle heure) : animé la
  // première fois seulement, voir jouerRevelationTitre.
  useEffect(() => {
    jouerRevelationTitre();
    return () => {
      if (idIntervalTitreRef.current) clearInterval(idIntervalTitreRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [titreAccueil]);

  const { majMessages, viderToutImmediatement, reinitialiserAffichageControle, lireFluxChat, arreterTourAvantNouveau, traiterEvenement, reprendreAgent, arreterGeneration, voixEnCoursRef, texteTourVoixRef, clientTourRef, tourEcritSuiviRef, positionVoixRef, voixDirecte } = useFluxChat({ agentId, arretDemandeeRef, attentesFinFluxRef, avantEnvoi, bufferAffichageRef, controleurAbandonRef, conversationId, debutParagrapheRef, delaiArretRef, fileOutilsEnAttenteRef, genEnCoursRef, messages, onMessagesChange, onMessagesSync, remplacementRef, sauvegardeRecue, setAffichageEnCours, setArretEnCours, setConfirmation, setGenEnCours, setMessages, setRaisonnementEnCours, setSauvegardeRecue, setStatuts, textesTermineRef, tickerActifRef, tickerIdRef });
  const ctxChatCanal = useContext(ContexteChat);
  const nbMessagesEnAttenteCanal = ctxChatCanal?.nbMessagesEnAttente ?? 0;
  // Canal en direct, suite (19/09/2026, decision Bourama : "dès que le
  // canal est actif ces outils sont automatiquement envoyés au LLM").
  // Lu directement ici (pas juste sur les messages venus du canal) :
  // TOUT message envoyé pendant que le canal est actif doit forcer les
  // outils de clic côté backend (voir api/chat.py, core/main.py:chat()).
  const ctxCanalEnDirect = useContext(ContexteCanalEnDirect);
  const canalEnDirectActif = ctxCanalEnDirect?.actif ?? false;
  useEffect(() => {
    if (!ctxChatCanal || nbMessagesEnAttenteCanal === 0) return;
    if (genEnCours || affichageEnCours || accesBloqueMineur) return;
    const texte = ctxChatCanal.prendreMessageEnAttente();
    if (texte) {
      // Réglages du prochain message communs avec le canal (03/10/2026, demande Bourama).
      const reglages = lireReglagesProchainMessage();
      void envoyerMessage(texte, reglages.longueur, [], null, [], false, reglages.sansEnseignant);
      consommerReglagesUniquesProchainMessage();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- envoyerMessage est recréée à chaque rendu, seuls la file et l'état d'occupation du chat doivent déclencher cet envoi.
  }, [nbMessagesEnAttenteCanal, genEnCours, affichageEnCours, accesBloqueMineur]);

  // Voix en direct (02/10/2026, demande Bourama) : la voix est un
  // interprète. Sa demande part ici comme un vrai message du chat, donc la
  // question et la réponse s'affichent en direct dans la conversation, et la
  // réponse écrite de Clovis est ensuite renvoyée à la voix pour qu'elle la
  // résume. Un seul tour à la fois : la demande attend que le chat soit
  // libre, comme la file du canal.
  // Éléments ajoutés avec "/" (07/12/2026) : ils appartiennent à la conversation affichée. Changer de
  // conversation change la liste ; elle est annoncée avant le premier affichage pour ne pas montrer, une
  // image durant, la liste de la conversation précédente.
  useEffect(() => {
    activerConversationContexte(conversationId);
  }, [conversationId]);
  const enregistrerChatPourVoix = ctxChatCanal?.enregistrerChatPourVoix;
  useEffect(() => enregistrerChatPourVoix?.(conversationId), [enregistrerChatPourVoix, conversationId]);
  // La voix reste liée à la conversation affichée : elle s'arrête quand on
  // change de conversation ou quand le chat se ferme. Ici et non dans la barre
  // de saisie, qui est remontée au premier message (écran d'accueil puis
  // conversation) : la voix lancée depuis l'accueil se coupait alors dès
  // l'envoi de la première demande et fermait son plein écran.
  const fermerVoixPourConversation = voixDirecte?.fermerPourConversation;
  useEffect(() => () => fermerVoixPourConversation?.(conversationId), [conversationId, fermerVoixPourConversation]);
  // Recopie la conversation pour que le canal et la voix la poursuivent à
  // l'identique quand ce chat est masqué ou fermé (tours directs).
  useEffect(() => {
    if (conversationId && !genEnCours) ecrireEtatDepuisChat(conversationId, messages);
  }, [conversationId, messages, genEnCours]);
  const nbDemandesVoix = ctxChatCanal?.nbDemandesVoixEnAttente ?? 0;
  useEffect(() => {
    if (!ctxChatCanal || nbDemandesVoix === 0) return;
    if (genEnCours || affichageEnCours || accesBloqueMineur) return;
    const demande = ctxChatCanal.prendreDemandeVoix(conversationId);
    if (!demande) return;
    texteTourVoixRef.current = "";
    voixEnCoursRef.current = demande;
    clientTourRef.current = demande.client ?? null;
    envoyerMessage(demande.texte, lireReglagesProchainMessage().longueur, [])
      .then(() => demande.resoudre(texteTourVoixRef.current.trim()))
      .catch((e) => demande.rejeter(e instanceof Error ? e : new Error("Erreur lors de l'envoi à Classinus.")))
      .finally(() => {
        if (voixEnCoursRef.current === demande) voixEnCoursRef.current = null;
        clientTourRef.current = null;
        texteTourVoixRef.current = "";
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps -- envoyerMessage est recréée à chaque rendu, seuls la file et l'état d'occupation du chat doivent déclencher cet envoi.
  }, [nbDemandesVoix, genEnCours, affichageEnCours, accesBloqueMineur]);

  // Minuteurs (20/09/2026, demande Bourama). Tant que ce chat est monté, il
  // peut recevoir la fin d'un minuteur. Depuis le 03/10/2026, s'il n'est pas à
  // l'écran et que le canal en direct est actif, c'est le canal et sa bulle qui
  // prennent le relais (voir lib/contexteMinuteurs.tsx) ; sans chat ni canal,
  // le serveur envoie une notification (voir core/minuteurs.py). Quand un
  // minuteur se termine, on envoie à Clovis un message AUTOMATIQUE, jamais
  // affiché comme une bulle de l'étudiant, qui lui rappelle ce qu'il avait
  // prévu de faire : sa réponse apparaît ensuite normalement dans la
  // conversation. Attend que le chat soit libre, comme la file du canal.
  const ctxMinuteurs = useContext(ContexteMinuteurs);
  const enregistrerChatMinuteurs = ctxMinuteurs?.enregistrerChat;
  const nbFinsMinuteurs = ctxMinuteurs?.nbFinsEnAttente ?? 0;
  useEffect(() => enregistrerChatMinuteurs?.(), [enregistrerChatMinuteurs]);
  useEffect(() => {
    if (!ctxMinuteurs || nbFinsMinuteurs === 0) return;
    if (genEnCours || affichageEnCours || accesBloqueMineur) return;
    const fin = ctxMinuteurs.prendreFinEnAttente();
    if (fin) void envoyerMessage(texteMessageAutomatique(fin), "neutre", [], null, [], false, false, true);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- envoyerMessage est recréée à chaque rendu, seuls la file et l'état d'occupation du chat doivent déclencher cet envoi.
  }, [nbFinsMinuteurs, genEnCours, affichageEnCours, accesBloqueMineur]);

  envoyerChoixRef.current = (texte: string) => {
    if (genEnCours || affichageEnCours || accesBloqueMineur) return;
    const reglages = lireReglagesProchainMessage();
    void envoyerMessage(texte, reglages.longueur, [], null, [], false, reglages.sansEnseignant);
    consommerReglagesUniquesProchainMessage();
  };

  const { envoyerMessage, regenererDepuis, editerMessage, naviguerVersion, expliquerSelection, messagesRef } = useEnvoiMessagesChat({ activerNotificationsPush, agentId, arreterTourAvantNouveau, avantEnvoi, canalEnDirectActif, clientTourRef, controleurAbandonRef, conversationId, genEnCours, lireFluxChat, majMessages, messages, modeleSelectionne, natif, onNouvelleConversationDemarree, positionVoixRef, reinitialiserAffichageControle, reprendreAgent, sauvegardeRecue, setConfirmation, setGenEnCours, setRaisonnementEnCours, setStatuts, textesTermineRef, texteTourVoixRef, tourEcritSuiviRef, traiterEvenement, viderToutImmediatement, voixDirecte, voixEnCoursRef });

  // Retour sur une conversation dont le travail tourne encore (ou vient de finir) côté serveur :
  // rechargement de la page ou retour après un changement de conversation. On rejoue le tour depuis
  // son premier événement, puis on suit la suite en direct. Voir GET /api/chat/tour-en-cours.
  useEffect(() => {
    if (!conversationId) return;
    let annule = false;
    (async () => {
      const etat = await lireEtatTourEnCours(conversationId);
      if (annule || !etat.tour_id || etat.statut === "aucun") return;
      // L'utilisateur a déjà relancé quelque chose depuis : rien à rattacher.
      if (controleurAbandonRef.current) return;
      const resume = etat.resume;
      // Une régénération n'est pas rejouée en direct : son résultat apparaît au rechargement suivant.
      if (resume?.type === "regeneration") return;
      const idAssistant = etat.ids?.message_id_assistant ?? null;
      if (etat.statut === "termine") {
        // Fini et déjà dans l'historique chargé, ou jamais sauvegardé : rien à remontrer.
        if (!idAssistant || messagesRef.current.some((m) => m.id === idAssistant)) return;
      }

      // Si la conversation a été gardée en mémoire avec l'échange à moitié écrit de CE tour
      // (id null), on le remplace par le rejeu complet plutôt que de l'afficher deux fois.
      const base = [...messagesRef.current];
      if (base.length && base[base.length - 1].role === "assistant" && base[base.length - 1].id == null) {
        base.pop();
        if (resume?.message && base.length && base[base.length - 1].role === "user" && base[base.length - 1].id == null) {
          base.pop();
        }
      }
      // La question est enregistrée dès son arrivée : la discussion rouverte la contient souvent
      // déjà. La redessiner l'affichait deux fois, l'une sous l'autre.
      const derniere = base[base.length - 1];
      const dejaAffichee =
        !!resume?.message && derniere?.role === "user" && resume.message.includes(derniere.content.trim());
      const suite: MessageAffiche[] = [];
      if (resume?.message && !resume.automatique && !dejaAffichee) {
        suite.push({ id: null, role: "user", content: resume.message, created_at: new Date().toISOString() });
      }
      suite.push({ id: null, role: "assistant", content: "", segments: [] });

      const controleur = ouvrirControleurTour(controleurAbandonRef);
      majMessages(() => base.concat(suite));
      reinitialiserAffichageControle();
      setGenEnCours(true);
      setStatuts([]);
      textesTermineRef.current.clear();
      setRaisonnementEnCours(false);
      try {
        await lireFluxChat({}, (evenement) => traiterEvenement(evenement), controleur.signal, etat.tour_id);
      } catch (e) {
        reinitialiserAffichageControle();
        if (!(e instanceof DOMException && e.name === "AbortError")) {
          // Le travail n'existe plus côté serveur (redémarrage) ou la reconnexion a échoué trop
          // longtemps : le texte déjà reçu reste, avec les boutons Continuer et Réessayer.
          majMessages((prec) => {
            const copie = [...prec];
            copie[copie.length - 1] = { ...copie[copie.length - 1], interrompue: true };
            return copie;
          });
        }
      } finally {
        fermerControleurTour(controleurAbandonRef, controleur);
        if (!demontageDemande(controleur.signal)) {
          setGenEnCours(false);
          setRaisonnementEnCours(false);
        }
      }
    })();
    return () => {
      annule = true;
    };
    // Une seule fois par conversation affichée : le composant est remonté à chaque changement.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [conversationId]);

  function continuerApresInterruption() {
    // Le nettoyage de `interrompue` est déjà géré par envoyerMessage
    // lui-même (voir plus haut, même filet que pour repriseDisponible).
    envoyerMessage("Continue exactement où tu t'es arrêté, sans tout reprendre depuis le début.", lireReglagesProchainMessage().longueur, []);
  }

  // Canal en direct (02/10/2026, demande Bourama : bouton arrêter) : tant que ce
  // chat est monté, sa génération est visible du canal (lib/tacheCanal.ts), qui
  // peut l'arrêter, la continuer ou la relancer comme le fait ce bandeau. La ref
  // garde les versions à jour des fonctions sans réenregistrer à chaque rendu.
  const actionsTacheCanalRef = useRef({
    arreter: () => {},
    continuer: () => {},
    reessayer: () => {},
  });
  actionsTacheCanalRef.current = {
    arreter: arreterGeneration,
    continuer: () => {
      const dernier = messages.length - 1;
      if (messages[dernier]?.repriseDisponible) reprendreAgent(dernier);
      else continuerApresInterruption();
    },
    reessayer: () => regenererDepuis(messages.length - 1),
  };
  const derniereReponseInterrompue = !genEnCours && messages.length > 1 && messages[messages.length - 1]?.interrompue === true;
  useEffect(() => {
    mettreAJourSourceTache("chat", {
      enCours: genEnCours,
      interrompue: derniereReponseInterrompue,
      arreter: () => actionsTacheCanalRef.current.arreter(),
      continuer: () => actionsTacheCanalRef.current.continuer(),
      reessayer: () => actionsTacheCanalRef.current.reessayer(),
    });
  }, [genEnCours, derniereReponseInterrompue]);
  useEffect(() => () => retirerSourceTache("chat"), []);

  // Fin de réponse : ouvre à droite le premier fichier de la réponse (réglage dans
  // Préférences). Une carte d'autorisation en attente compte comme réponse en cours.
  useOuvertureAutoReponse(genEnCours || affichageEnCours || confirmation !== null, messages);

  // Bouton "Modifier" du bandeau (choix Bourama, 20/09/2026, parmi les
  // deux lectures possibles) : reprend le message UTILISATEUR précédent
  // pour correction, exactement comme le crayon habituel sur ce message,
  // pas une édition du texte déjà écrit par Clovis. `index` est celui du
  // message assistant interrompu, le message à éditer est donc juste
  // avant.
  function modifierApresInterruption(index: number) {
    setIndexAEditer(index - 1);
    setJetonEdition((j) => j + 1);
  }

  async function repriseApresConfirmation(approuve: boolean, toujoursAutoriser = false, autoriserServeur = false) {
    if (!confirmation) return;
    // Demande traitée par ce clic : si la reprise en fait apparaître une nouvelle
    // (deuxième outil à approuver), elle doit rester affichée à la fin du flux.
    const confirmationTraitee = confirmation;
    // Le panneau disparait des le clic (27/10/2026, demande Bourama : il restait
    // affiche, boutons grises, pendant toute la suite de la reponse, et bougeait
    // a chaque nouvel element ajoute au-dessus). L'etat de reprise est garde
    // dans confirmationTraitee, la reprise ne depend plus du panneau.
    setConfirmation(null);
    setConfirmationEnAttente(true);
    reinitialiserAffichageControle();
    setGenEnCours(true);
    // Rattachement à la conversation (15/11/2026, messages perdus signalés par Bourama) : la suite
    // de la réponse après Confirmer ou Refuser partait sans conversation, ni agent, ni question,
    // le serveur ne pouvait donc pas l'enregistrer et elle disparaissait au rechargement.
    const idQuestionConfirmation = [...messages].reverse().find((m) => m.role === "user")?.id ?? null;
    const idReponseConfirmation = messages[messages.length - 1]?.role === "assistant" ? messages[messages.length - 1].id : null;
    const controleur = ouvrirControleurTour(controleurAbandonRef);
    try {
      await lireFluxChat(
        {
          conversation_id: conversationId,
          agent_id: agentId,
          parent_id: idQuestionConfirmation,
          ...(idReponseConfirmation != null ? { suite_de: idReponseConfirmation } : {}),
          erreurs_typees: true,
          reprise: { etat_reprise: confirmationTraitee.etatReprise, approuve, ...(approuve && toujoursAutoriser ? { toujours_autoriser: true } : {}), ...(approuve && autoriserServeur ? { toujours_autoriser_serveur: true } : {}) },
        },
        (evenement) => traiterEvenement(evenement),
        controleur.signal
      );
    } catch (e) {
      reinitialiserAffichageControle();
      if (e instanceof DOMException && e.name === "AbortError") {
        majMessages((prec) => {
          const copie = [...prec];
          copie[copie.length - 1] = { ...copie[copie.length - 1], interrompue: true };
          return copie;
        });
      } else {
        majMessages((prec) => {
          const copie = [...prec];
          copie[copie.length - 1] = {
            ...copie[copie.length - 1],
            erreurTour: { code: codeDepuisException(e) },
          };
          return copie;
        });
      }
    } finally {
      fermerControleurTour(controleurAbandonRef, controleur);
      setConfirmation((courante) => (courante === confirmationTraitee ? null : courante));
      setConfirmationEnAttente(false);
      setGenEnCours(false);
      // Même filet que dans les deux autres finally de fin de génération,
      // voir le commentaire plus haut.
      setRaisonnementEnCours(false);
    }
  }

  // Marge de tolérance : "proche du bas" plutôt qu'exactement au pixel
  // près, pour rester collé même avec une légère imprécision de mesure
  // (fréquent sur mobile pendant l'animation d'ouverture du clavier).
  function estPresDuBas() {
    const el = conteneurMessagesRef.current;
    if (!el) return true;
    return el.scrollHeight - el.scrollTop - el.clientHeight < 120;
  }

  // Une personne qui défile elle-même reprend la main : la descente animée du bouton s'arrête et, pendant la
  // révélation, on ne la ramène pas de force.
  // Seul un geste vers le haut quitte le bas : un glissement vers le bas de la liste ne doit pas afficher le
  // bouton « aller en bas ».
  function personneDefile(versLeHaut: boolean) {
    descenteEnCoursRef.current = false;
    if (versLeHaut && revelationActive()) {
      collePresBasRef.current = false;
    }
  }

  // Dernière position verticale du doigt, pour savoir dans quel sens la personne fait défiler.
  const derniereToucheYRef = useRef(0);

  // Quand une réponse a fini de se découvrir, on remesure la distance au bas : pendant la révélation le
  // défilement ne met pas le suivi à jour.
  useEffect(() => {
    function remesurer() {
      if (descenteEnCoursRef.current) return;
      collePresBasRef.current = estPresDuBas();
    }
    window.addEventListener(EVENEMENT_FIN_REVELATION, remesurer);
    return () => window.removeEventListener(EVENEMENT_FIN_REVELATION, remesurer);
  }, []);

  // Clic sur le bouton « aller en bas ».
  function allerEnBas() {
    const liste = conteneurMessagesRef.current;
    if (!liste) return;
    collePresBasRef.current = true;
    delete liste.dataset.quitteBas;
    if (revelationActive()) {
      // Le texte se découvre encore : un saut tout en bas passerait avant lui. On rend seulement à la
      // liste le suivi de la réponse.
      liste.dispatchEvent(new CustomEvent(EVENEMENT_REPRISE_SUIVI));
      return;
    }
    descenteEnCoursRef.current = true;
    // Filet : si la descente n'arrive jamais au bas (contenu qui s'allonge, geste de la personne), on remesure.
    window.setTimeout(() => {
      if (!descenteEnCoursRef.current) return;
      descenteEnCoursRef.current = false;
      collePresBasRef.current = estPresDuBas();
    }, 1500);
    const reduit = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    finDesMessagesRef.current?.scrollIntoView({ block: "end", behavior: reduit ? "auto" : "smooth" });
  }

  useQuestionEnHaut(conteneurMessagesRef, messages, genEnCours, conversationId);
  // Un nouvel envoi ramène toujours à la réponse, même après avoir remonté la conversation. En
  // useLayoutEffect pour passer avant le moteur d'apparition des mots, qui lit data-quitte-bas.
  useLayoutEffect(() => {
    if (!genEnCours) return;
    collePresBasRef.current = true;
    delete conteneurMessagesRef.current?.dataset.quitteBas;
  }, [genEnCours]);

  useEffect(() => {
    if (!collePresBasRef.current) return;
    // Pendant qu'une réponse se découvre, la liste descend avec elle (lib/revelationContinue.ts) :
    // un saut direct en bas ici la ferait sauter avant le texte.
    if (revelationActive()) return;
    finDesMessagesRef.current?.scrollIntoView({ block: "end" });
    // Relancé à chaque octet reçu, pas seulement à chaque nouveau message.
  }, [messages, statuts, raisonnementEnCours]);

  const contenuEnDessous = useContenuSousLEcran(conteneurMessagesRef, messages);

  // 18/10/2026, demande Bourama : sur téléphone, dans le chat plein écran, la
  // barre de saisie est posée par-dessus la liste des messages. On mesure sa
  // hauteur réelle (elle grandit quand on tape, quand une pièce jointe
  // s'ajoute...) et on la publie dans --hauteur-saisie-chat : la liste s'en
  // sert pour garder un vide en bas, de sorte que le dernier message peut
  // toujours remonter au-dessus de la barre.
  const racineMessagesRef = useRef<HTMLDivElement>(null);
  const saisieSuperposeeRef = useRef<HTMLDivElement>(null);
  // Fonctions à identité stable : la barre de saisie et le sélecteur de modèle ne sont plus recalculés à
  // chaque mot reçu, seulement quand leurs réglages changent.
  const envoyerStable = useFonctionStable(envoyerMessage);
  const arreterStable = useFonctionStable(arreterGeneration);
  const aucunMessage = messages.length === 0;
  useEffect(() => {
    const racine = racineMessagesRef.current;
    const barre = saisieSuperposeeRef.current;
    if (!pleinEcran || !racine || !barre) return;
    const publier = () => racine.style.setProperty("--hauteur-saisie-chat", `${barre.offsetHeight}px`);
    publier();
    const observateur = new ResizeObserver(publier);
    observateur.observe(barre);
    return () => observateur.disconnect();
  }, [pleinEcran, aucunMessage]);

  // Écran de démarrage centré (09/08, demande Bourama : "exact au
  // démarrage" par rapport à Claude -- pas le thème de couleurs, la
  // mise en page). Tant qu'il n'y a aucun message -- que ce soit au tout
  // premier chargement OU après un clic sur "Nouvelle conversation"
  // (messages.length repasse à 0 côté parent, voir page.tsx) -- le titre
  // d'accueil et la barre de saisie sont centrés verticalement au milieu
  // de l'écran, comme sur claude.ai, plutôt qu'affichés en haut d'une
  // zone de messages vide avec la barre de saisie plaquée en bas. Dès
  // l'envoi du premier message, messages.length > 0 et on retombe sur la
  // mise en page normale (liste défilante + barre fixée en bas) plus
  // bas dans ce fichier.
  // Le bouton du modèle vit dans une ligne posée par la page (chat collé ou ligne réservée du plein écran) :
  // tant que l'emplacement n'est pas encore monté, rien n'est affiché à la place (pas de bouton qui saute).
  const modeleDansLigneExterne = Boolean(emplacementModele) || enteteReservee;
  // Chat collé : le bouton du modèle va dans l'en-tête (emplacementModele), pas en haut au milieu.
  const modeleDansEntete =
    emplacementModele && modelesDisponibles.length > 0
      ? createPortal(
          <SelecteurModeleHautMemorise
            modelesDisponibles={modelesDisponibles}
            modelesReserveAbonnement={modelesReserveAbonnement} filtresModeles={filtresModeles}
            modeleSelectionne={modeleSelectionne}
            onModeleChange={setModeleSelectionne}
            dansEntete
          />,
          emplacementModele
        )
      : null;

  if (messages.length === 0) {
    return (
      <div
        className={
          "relative mx-auto flex h-full w-full max-w-3xl flex-col items-center px-4 [padding-bottom:calc(var(--safe-bottom)+0.75rem)] md:pb-0" +
          // Le chat plein écran va jusqu'au bord haut de l'écran (voir AppShell.tsx) :
          // l'écran d'accueil garde ici la place qu'il avait avant, pour rester centré pareil.
          (pleinEcran && !enteteReservee ? " pt-[calc(var(--safe-top)+var(--dj-hamburger-espace))]" : "")
        }>
        {/* Sur téléphone, le bouton du modèle reste sous le voile du tiroir (z-30) et le tiroir
            lui même (z-40, AppSidebar.tsx) : à z-40 il restait visible par dessus le tiroir ouvert.
            14/10/2026, demande Bourama : bouton du modèle en haut au milieu du chat.
            15/10/2026 : sur téléphone (chat plein écran), il est posé tout en haut de l'écran,
            sur la ligne du bouton hamburger (même décalage, voir AppSidebar.tsx). */}
        {modeleDansLigneExterne ? (
          modeleDansEntete
        ) : (
          <div
            className={
              "pointer-events-none absolute inset-x-0 top-0 z-20 flex h-11 items-center justify-center" +
              (pleinEcran
                ? " md:top-[var(--safe-top)] max-md:fixed max-md:top-[calc(0.75rem+var(--safe-top))] max-md:z-[25] max-md:h-8"
                : "")
            }>
            <SelecteurModeleHautMemorise
              modelesDisponibles={modelesDisponibles}
              modelesReserveAbonnement={modelesReserveAbonnement} filtresModeles={filtresModeles}
              modeleSelectionne={modeleSelectionne}
              onModeleChange={setModeleSelectionne}
            />
          </div>
        )}
        {/* 01/10/2026, demande Bourama (raccourcis, voir RaccourcisChat.tsx).
            Le centrage vertical passe de justify-center à trois espaceurs
            dont la croissance s'anime : sur PC rien ne change (titre + barre
            toujours centrés). Sur mobile, avec les raccourcis : tant que
            l'étudiant n'écrit pas, la barre reste en bas avec la liste
            au-dessus et le titre au milieu de la place libre ; dès qu'il
            clique pour écrire, la barre monte au milieu avec le titre et la
            liste se replie. Sans raccourcis (popup mini), centré comme avant. */}
        <div className="flex min-h-0 w-full max-w-xl flex-1 flex-col animate-dj-fade-up">
          <div className="shrink-0 grow basis-0" />
          {titreAccueil ? (
            <div className="mb-8 flex flex-col items-center text-center">
              <div className="flex items-center gap-3">
                <span className="relative flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden">
                  {iconePersonnalisee ? (
                    iconePersonnalisee
                  ) : iconeUrl ? (
                    <Image src={iconeUrl} alt="" fill className="object-cover" sizes="48px" />
                  ) : (
                    <IconeGenerique className="h-9 w-9 text-dj-accent-1-texte" />
                  )}
                </span>
                <h1 className="font-display text-3xl font-bold tracking-[-0.01em] text-dj-texte sm:text-4xl">
                  {/* 13/12/2026 : le titre complet est dans le HTML envoyé par le serveur (lu par les moteurs et les
                      lecteurs d'écran), la partie animée est masquée aux lecteurs pour ne pas être lue deux fois. */}
                  <span className="sr-only">{titreAccueil}</span>
                  <span aria-hidden="true">{titreRevele}</span>
                </h1>
              </div>
            </div>
          ) : (
            <p className="mb-8 text-center text-base text-dj-texte-muet">Pose ta question à {nomAgent}...</p>
          )}
          <div
            className={
              "shrink-0 basis-0 transition-[flex-grow] duration-300 ease-cgpt-doux " +
              (!raccourcis || saisieActive ? "grow-0" : "grow md:grow-0")
            }
          />
          {raccourcis && <RaccourcisChat variante="mobile" visible={!saisieActive} onChoisir={envoyerChoix} />}
          <div
            onFocusCapture={(e) => {
              if (e.target instanceof HTMLTextAreaElement) setSaisieActive(true);
            }}
            onBlurCapture={(e) => {
              if (e.target instanceof HTMLTextAreaElement && !e.currentTarget.contains(e.relatedTarget as Node | null)) {
                setSaisieActive(false);
              }
            }}
          >
            <BarreDeSaisieMemorisee
              onEnvoyer={envoyerStable}
              desactive={genEnCours || affichageEnCours || accesBloqueMineur}
              genererEnCours={genEnCours}
              onArreter={arreterStable}
              agentId={agentId}
              texteInitial={texteInitial}
              modelesDisponibles={modelesDisponibles}
              modelesReserveAbonnement={modelesReserveAbonnement}
              modeleSelectionne={modeleSelectionne}
              boutonSansEnseignant={boutonSansEnseignant}
              outilsActifsAgent={outilsActifsAgent}
              conversationId={conversationId}
              onAccesBloqueChange={setAccesBloqueMineur}
            />
          </div>
          {raccourcis && <RaccourcisChat variante="bureau" onChoisir={envoyerChoix} />}
          <div
            className={
              "shrink-0 basis-0 transition-[flex-grow] duration-300 ease-cgpt-doux " +
              (!raccourcis || saisieActive ? "grow" : "grow-0 md:grow")
            }
          />
        </div>
      </div>
    );
  }

  // Scission (15/09/2026, chantier "ligne connectrice", demande Bourama) :
  // les statuts qui portent un id_appel (la grande majorité -- tout appel
  // passé par execution_outils.py) sont désormais rattachés au message
  // assistant concerné, DANS sa timeline, reliés par la même ligne
  // connectrice que les outils déjà terminés. Les statuts SANS id (chemins
  // anciens/rares : lecture d'image, "niveau2" dans main.py -- toujours un
  // seul à la fois) gardent l'ancien affichage flottant en bas de la
  // liste, inchangé.
  // Étendu (18/09/2026, demande Bourama : statut d'outil incohérent) :
  // inclut aussi l'état "termine" (l'outil a fini, son résultat n'est pas
  // encore arrivé) pour que la ligne ne disparaisse pas un instant entre les
  // deux événements. "annule" (annulation ou échec) reste exclu, comme avant.
  const outilsEnCoursTrackes: OutilEnCours[] = statuts
    .filter((s) => !!s.id && (s.etat === "en_cours" || s.etat === "termine"))
    .map((s) => ({
      id: s.id as string,
      nomOutil: s.nomOutil,
      nomLisible: s.nomLisible,
      action: s.action,
      domaines: s.domaines,
      langage: s.langage,
      texte: s.texte,
      etat: s.etat === "termine" ? ("termine" as const) : ("en_cours" as const),
      requete: s.requete || undefined,
      ecriture: s.ecriture,
    }));
  const statutsFlottants = statuts.filter((s) => !s.id);

  return (
    // Le conteneur extérieur et la zone de défilement prennent toute la
    // largeur disponible, et la colonne de texte (48rem au plus) est
    // recréée par le remplissage latéral de la zone de défilement. Plus aucun
    // bloc ne s'élargit dans cet espace : tout reste dans la colonne de texte.
    // La barre de saisie garde, elle, sa propre colonne de 48rem centrée.
    <div ref={racineMessagesRef} className="relative flex h-full w-full flex-col">
      {/* 14/10/2026, demande Bourama : bouton du modèle en haut au milieu du chat.
          15/10/2026 : sur téléphone (chat plein écran), posé tout en haut de l'écran, sur la
          ligne du bouton hamburger, et il ne prend plus de place au dessus des messages.
          18/10/2026 : en chat plein écran, sur PC aussi, la rangée est posée par-dessus la
          liste (plus de ligne à part) : le texte des messages passe derrière, adouci par le
          voile du haut (voir plus bas). Elle laisse passer les clics et la molette, seul le
          bouton du modèle les reçoit. */}
      {modeleDansLigneExterne && modeleDansEntete}
      {!modeleDansLigneExterne && modelesDisponibles.length > 0 && (
        <div
          className={
            pleinEcran
              ? "pointer-events-none flex items-center justify-center md:absolute md:inset-x-0 md:top-[var(--safe-top)] md:z-20 md:h-11 max-md:fixed max-md:inset-x-0 max-md:top-[calc(0.75rem+var(--safe-top))] max-md:z-[25] max-md:h-8"
              : "relative z-20 flex h-11 flex-shrink-0 items-center justify-center"
          }>
          <SelecteurModeleHautMemorise
            modelesDisponibles={modelesDisponibles}
            modelesReserveAbonnement={modelesReserveAbonnement} filtresModeles={filtresModeles}
            modeleSelectionne={modeleSelectionne}
            onModeleChange={setModeleSelectionne}
          />
        </div>
      )}
      <div
        ref={conteneurMessagesRef}
        data-zone-chat
        data-dj-sans-barre-mobile=""
        onScroll={() => {
          // Pendant la révélation, le texte pas encore découvert pousse le bas loin sous l'écran : ce
          // n'est pas la personne qui a quitté le bas.
          if (revelationActive()) return;
          const presDuBas = estPresDuBas();
          if (descenteEnCoursRef.current) {
            if (!presDuBas) return;
            descenteEnCoursRef.current = false;
          }
          collePresBasRef.current = presDuBas;
          const liste = conteneurMessagesRef.current;
          if (liste) liste.dataset.quitteBas = presDuBas ? "" : "1";
        }}
        onWheel={(e) => personneDefile(e.deltaY < 0)}
        onTouchStart={(e) => {
          derniereToucheYRef.current = e.touches[0]?.clientY ?? 0;
        }}
        onTouchMove={(e) => {
          const y = e.touches[0]?.clientY ?? 0;
          const versLeHaut = y > derniereToucheYRef.current + 2;
          derniereToucheYRef.current = y;
          personneDefile(versLeHaut);
        }}
        className={
          "relative flex-1 space-y-5 overflow-y-auto [padding-inline:max(1rem,calc((100%_-_48rem)/2_+_1rem))] " +
          // Chat plein écran : la liste va jusqu'au bord haut, le premier message démarre sous la
          // rangée du modèle (même position qu'avant, via --dj-chat-haut).
          (pleinEcran && !enteteReservee ? "pb-32 pt-[calc(var(--dj-chat-haut)+1.5rem)]" : "pb-32 pt-6") +
          // Téléphone en plein écran : la barre de saisie recouvre le bas de la liste, la flèche des
          // réflexions doit flotter au dessus d'elle (voir BoutonReplierReflexion.tsx).
          (pleinEcran ? " max-md:[--dj-bas-reflexion:calc(var(--hauteur-saisie-chat,7rem)+0.75rem)]" : "")
        }>
        <ContexteSourcesConversation.Provider value={sourcesConversation}>
        {messages.map((message, index) => {
          const estDernier = index === messages.length - 1;
          // Message envoyé par l'appli (fin de minuteur), jamais montré comme
          // une bulle de l'étudiant (20/09/2026).
          if (message.automatique) return null;
          // 15/12/2026, demande de Bourama : un "Renvoyer" est une version de la QUESTION, le compteur
          // s'affiche donc sous la question et jamais sous la reponse. Si la question a deja son propre
          // compteur (elle a ete modifiee), celui de la reponse reste sous la reponse pour rester accessible.
          const reponseSuivante = message.role === "user" ? messages[index + 1] : undefined;
          const questionPrecedente = message.role === "assistant" ? messages[index - 1] : undefined;
          const aVersions = (m?: MessageAffiche) => (m?.versions?.length ?? 0) > 1;
          const compteurSurQuestion =
            message.role === "user" && !aVersions(message) && reponseSuivante?.role === "assistant" && aVersions(reponseSuivante);
          const compteurRemonte =
            message.role === "assistant" &&
            questionPrecedente?.role === "user" &&
            !questionPrecedente.automatique &&
            !aVersions(questionPrecedente);
          return (
            <div key={index} data-role={message.role}>
              <BulleMessage
                message={message}
                versionsReponseSurQuestion={
                  compteurSurQuestion && reponseSuivante?.versions
                    ? { actif: reponseSuivante.versionActive ?? 0, total: reponseSuivante.versions.length }
                    : undefined
                }
                onNaviguerVersionReponse={compteurSurQuestion ? (direction) => naviguerVersion(index + 1, direction) : undefined}
                masquerCompteurVersions={compteurRemonte && aVersions(message)}
                modeleReponse={
                  // Routeur gratuit OpenRouter : le modèle qui a vraiment répondu, jamais le routeur.
                  modeleReponseDuModeleReel(message.modeleReel) ??
                  (message.modele
                    ? (modelesDisponibles.find((m) => m.modele_id === message.modele) ??
                      modelesReserveAbonnement.find((m) => m.modele_id === message.modele))
                    : undefined)
                }
                nomAgent={nomAgent}
                conversationId={conversationId}
                declencherEdition={index === indexAEditer ? jetonEdition : undefined}
                onNaviguerVersion={(direction) => naviguerVersion(index, direction)}
                navigationVersionsBloquee={genEnCours && !sauvegardeRecue}
                // Lot 3 (chantier "question riche dans le chat", voir
                // specs-question-riche.md) : réutilise envoyerMessage comme
                // pour "renvoyer"/"reformuler" plus haut, la réponse
                // choisie part donc comme un vrai message utilisateur.
                // questionDejaRepondue se base sur la POSITION dans
                // messages (le message juste après est déjà un message
                // utilisateur), pas sur le contenu du texte -- évite de
                // confondre deux questions au texte proche, et corrige le
                // défaut de QCMInteractif.tsx qui redevenait cliquable à
                // chaque rechargement.
                onRepondreQuestion={(texte) => envoyerMessage(texte, lireReglagesProchainMessage().longueur, [])}
                questionDejaRepondue={message.role === "assistant" && messages[index + 1]?.role === "user"}
                // Questions de suite (bloc ```suivi) : seulement sous la derniere reponse d'un tour termine,
                // jamais pendant l'ecriture, une confirmation d'outil ou une erreur. Des que la personne envoie
                // un message, cette reponse n'est plus la derniere et la liste disparait.
                peutSuggererSuivi={
                  estDernier &&
                  message.role === "assistant" &&
                  message.id !== null &&
                  !message.erreurTour &&
                  !genEnCours &&
                  !affichageEnCours &&
                  !confirmation
                }
                onChoisirSuggestion={envoyerChoix}
              // Rattachés à CE message précis plutôt qu'en bloc séparé plus
              // bas dans la liste (retour Bourama 24/07 : trop loin du
              // message, le raisonnement semblait "disparaître" une fois
              // replié en bas). enAttente : rien reçu encore (ni statut, ni
              // raisonnement, ni texte) -- disparaît dès le premier des
              // trois.
              enAttente={
                estDernier &&
                genEnCours &&
                message.role === "assistant" &&
                message.content === "" &&
                statuts.length === 0 &&
                !message.raisonnement
              }
              estEnCoursDeGeneration={estDernier && affichageEnCours && message.role === "assistant"}
              travailEnCours={
                estDernier &&
                message.role === "assistant" &&
                ((genEnCours && !sauvegardeRecue) || affichageEnCours || !!confirmation)
              }
              attenteAutorisation={estDernier && !!confirmation}
              raisonnement={message.raisonnement}
              raisonnementEnCours={estDernier ? raisonnementEnCours : false}
              outilsResultats={message.outilsResultats}
              outilsEnCours={estDernier && message.role === "assistant" ? outilsEnCoursTrackes : undefined}
              // "Renvoyer" sur une question : la reponse qui la suit est ecartee
              // et une nouvelle est construite en parallele, comme version
              // soeur sous la meme question, sans rien ajouter en bas.
              onRegenerer={
                message.role === "assistant"
                  ? () => regenererDepuis(index)
                  : messages[index + 1]?.role === "assistant"
                    ? () => regenererDepuis(index + 1)
                    : () => envoyerMessage(message.content, lireReglagesProchainMessage().longueur, [], null, [], false, false, false, undefined, message)
              }
              onEditer={message.role === "user" ? (texte) => editerMessage(index, texte) : undefined}
              onLike={
                message.role === "assistant"
                  ? () =>
                      message.id
                        ? setPopupFeedback({ type: "positif", messageId: message.id!, questionMessageId: messages[index - 1]?.id ?? null })
                        : alert("Connecte-toi pour noter Classinus.")
                  : undefined
              }
              onDislike={
                message.role === "assistant"
                  ? () =>
                      message.id
                        ? setPopupFeedback({ type: "negatif", messageId: message.id!, questionMessageId: messages[index - 1]?.id ?? null })
                        : alert("Connecte-toi pour noter Classinus.")
                  : undefined
              }
              // 28/11/2026 : le signalement envoyé à l'enseignant part
              // avec le Bureau (voir lib/sectionsMasquees.ts).
              onSignalerCorrection={
                !masquage.bureau && message.role === "assistant" && message.id
                  ? (choix) =>
                      signalerPedagogique({
                        agent_id: agentId,
                        conversation_id: conversationId,
                        question_message_id: messages[index - 1]?.id ?? null,
                        reponse_message_id: message.id,
                        question_texte: messages[index - 1]?.content ?? "",
                        reponse_texte: message.content,
                        probleme_observe: choix.probleme_observe,
                        visible_question: choix.visible_question,
                        visible_reponse: choix.visible_reponse,
                        visible_conversation: choix.visible_conversation,
                      }).then(() => {})
                  : undefined
              }
              onExpliquerSelection={message.role === "assistant" ? expliquerSelection : undefined}
              />
              {message.repriseDisponible && (message.repriseDisponible.type === "limite" || message.repriseDisponible.type === "repetition") && (
                <BoutonRepriseAgent
                  type={message.repriseDisponible.type}
                  enAttente={genEnCours}
                  onReprendre={() => reprendreAgent(index)}
                />
              )}
              {message.erreurTour && !genEnCours && (
                <BandeauErreurReponse
                  code={message.erreurTour.code}
                  peutContinuer={!!message.repriseDisponible || message.content.trim().length > 0}
                  enAttente={genEnCours}
                  onContinuer={() => (message.repriseDisponible ? reprendreAgent(index) : continuerApresInterruption())}
                  onReessayer={() => regenererDepuis(index)}
                />
              )}
              {message.interrompue && index === messages.length - 1 && (!genEnCours || arretEnCours) && (
                <BandeauReponseInterrompue
                  enAttente={genEnCours}
                  arretEnCours={arretEnCours}
                  onModifier={() => modifierApresInterruption(index)}
                  onContinuer={() => (message.repriseDisponible ? reprendreAgent(index) : continuerApresInterruption())}
                  onReessayer={() => regenererDepuis(index)}
                />
              )}
            </div>
          );
        })}
        </ContexteSourcesConversation.Provider>

        <BandeauReconnexionFlux />

        {statutsFlottants.length > 0 && (
          <div className="max-w-[80%]">
            {statutsFlottants.map((s, i) => (
              <StatutOutil key={i} texte={s.texte} etat={s.etat} />
            ))}
          </div>
        )}

        {confirmation && (
          <div
            ref={carteConfirmationRef}
            style={{ scrollMarginBottom: "calc(var(--hauteur-saisie-chat, 7rem) + 1rem)" }}
          >
            <ConfirmationOutil
              nomLisible={confirmation.nomLisible}
              nomOutil={confirmation.nomOutil}
              agentNom={confirmation.agentNom}
              arguments={confirmation.arguments}
              enAttente={confirmationEnAttente}
              serveurNonSensibles={confirmation.serveurNonSensibles ?? null}
              onConfirmer={(autoriserServeur) => repriseApresConfirmation(true, false, !!autoriserServeur)}
              onToujoursAutoriser={confirmation.cleAutorisation ? (autoriserServeur) => repriseApresConfirmation(true, true, !!autoriserServeur) : undefined}
              onAnnuler={() => repriseApresConfirmation(false)}
            />
          </div>
        )}
        {/* Sur téléphone en chat plein écran, la barre de saisie est posée par-dessus la
            liste : ce repère de fin réserve sa hauteur (mesurée, voir saisieSuperposeeRef),
            donc le défilement vers le bas laisse le dernier message au-dessus de la barre. */}
        <div
          ref={finDesMessagesRef}
          data-fin-messages=""
          className={pleinEcran ? "max-md:h-[var(--hauteur-saisie-chat,7rem)]" : undefined}
        />
      </div>

      {/* Voile du haut (18/10/2026, demande Bourama) : fondu doux et léger flou derrière la
          rangée du modèle, le hamburger, la cloche et le minuteur, sur PC comme sur téléphone.
          Posé après la liste pour passer par-dessus, sous la rangée du modèle (z-20) et sous
          les boutons globaux (z-40). Il ne reçoit aucun clic. */}
      {pleinEcran && !enteteReservee && <div aria-hidden className="voile-chat-haut absolute inset-x-0 top-0 z-10" />}

      {/* Voile du bas (19/10/2026, demande Bourama) : sur téléphone, le texte s'estompe
          doucement en descendant vers la barre de saisie, sans aucun flou. Posé juste avant
          la barre (même niveau, la barre passe donc par-dessus) et sans recevoir de clic ni
          de geste. Masqué sur PC par la feuille de style. */}
      {pleinEcran && <div aria-hidden className="voile-chat-bas absolute inset-x-0 bottom-0 z-10" />}

      {/* pb via var(--safe-bottom) (2026-07-30, durci tâche 4 le
          30/08/2026) : marge pour la barre d'accueil iOS (encoche du bas)
          en plus du pb-6 existant -- s'additionne, ne le remplace pas
          (viewport-fit=cover posé dans app/layout.tsx rend cette variable
          non nulle sur iPhone, et sur Android via l'injection Capacitor,
          voir app/globals.css).
          Correctif (05/09/2026, Bourama : "l'appli deborde en haut et en
          bas") : l'ajout de --cap-native-navigation-bottom (26/08/2026)
          partait d'une hypothèse fausse -- la barre d'onglets native
          (supprimée depuis, le 13/10/2026) était en fait masquée dès que le chat
          passe en plein écran (hidden: etatChat === "plein_ecran"), donc
          rien à réserver pour elle ici, et cette variable y valait de
          toute façon toujours 0px (voir explication complète dans
          app/globals.css). Retiré : --safe-bottom seul couvre le vrai
          besoin (la zone système du bas). */}
      {/* 18/10/2026, demande Bourama : en chat plein écran, sur téléphone seulement, la barre
          est posée par-dessus la liste, collée en bas, comme une carte qui flotte : le texte des
          messages se voit tout autour d'elle et en dessous. Sur PC elle reste sous la liste,
          comme avant. L'enveloppe laisse passer les gestes (le défilement de la liste continue
          sous la zone vide autour de la barre), seule la barre les reçoit. */}
      <div
        ref={saisieSuperposeeRef}
        className={
          "mx-auto w-full max-w-3xl px-4 [padding-bottom:calc(var(--safe-bottom)+0.75rem)]" +
          (pleinEcran ? " max-md:pointer-events-none max-md:absolute max-md:inset-x-0 max-md:bottom-0 max-md:z-10" : "")
        }>
        <BoutonAllerEnBas visible={contenuEnDessous} enCours={genEnCours || affichageEnCours} onAller={allerEnBas} />
        <div className={pleinEcran ? "max-md:pointer-events-auto" : undefined}>
          <BarreDeSaisieMemorisee
            onEnvoyer={envoyerStable}
            desactive={genEnCours || affichageEnCours || accesBloqueMineur}
            genererEnCours={genEnCours}
            onArreter={arreterStable}
            agentId={agentId}
            modelesDisponibles={modelesDisponibles}
            modelesReserveAbonnement={modelesReserveAbonnement}
            modeleSelectionne={modeleSelectionne}
            boutonSansEnseignant={boutonSansEnseignant}
            outilsActifsAgent={outilsActifsAgent}
            conversationId={conversationId}
            onAccesBloqueChange={setAccesBloqueMineur}
            flotteSurListe={pleinEcran}
          />
        </div>
      </div>

      {popupFeedback && (
        <PopupFeedback
          type={popupFeedback.type}
          conversationId={conversationId}
          messageId={popupFeedback.messageId}
          questionMessageId={popupFeedback.questionMessageId}
          agentId={agentId}
          onFerme={() => setPopupFeedback(null)}
          onEnvoye={() => setPopupFeedback(null)}
        />
      )}
    </div>
  );
}
