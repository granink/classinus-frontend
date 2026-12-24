"use client";

import { useCallback, useContext, useEffect, useLayoutEffect, useRef, useState } from "react";
import { activerConversationContexte, avecBlocContexte, versPayloadContexte, type ElementContexte, type ModeleQuestion } from "@/lib/contexteAjoute";
import { modeleReponseDuModeleReel } from "@/lib/modeleReponse";
import Image from "next/image";
import { createPortal } from "react-dom";
import { appelerApi, appelerApiStream, lireEtatTourEnCours, signalerPedagogique, suivreTourEnCours } from "@/lib/api";
import { useMasquage } from "@/lib/useMasquage";
import { RAISON_DEMONTAGE, demontageDemande } from "@/lib/repriseFluxChat";
import { fermerControleurTour, ouvrirControleurTour } from "@/lib/controleurTourChat";
import { dernierIdEnregistre, versionsAvecActiveMiseAJour, versionsExistantesPour } from "@/lib/versionsConversation";
import { useNotificationsPush, proposerNotificationsPushUneFois } from "@/lib/useNotificationsPush";
import { BulleMessage, MessageAffiche, SegmentMessage } from "./BulleMessage";
import { ContexteSourcesConversation, useSourcesConversation } from "./ContexteSourcesConversation";
import { useOuvertureAutoReponse } from "./useOuvertureAutoReponse";
import type { OutilEnCours } from "./OutilResultatBulle";
import { BarreDeSaisie, LongueurReponse, LocalisationJointe } from "./BarreDeSaisie";
import { PopupFeedback } from "./PopupFeedback";
import { StatutOutil, EtatStatut } from "./StatutOutil";
import { ConfirmationOutil } from "./ConfirmationOutil";
import { BoutonRepriseAgent } from "./BoutonRepriseAgent";
import { arreterToutLocalEtServeur, mettreAJourSourceTache, retirerSourceTache } from "@/lib/tacheCanal";
import { adresseLocaleDe, traiterFichiersJoints, typeDeFichier } from "@/lib/preparerPiecesJointes";
import { choisirModele, modeleActifProchainMessage, useModeleActif } from "@/lib/modeleActif";
import { lireModeleVitrineChoisi } from "@/lib/modeleVitrineChoisi";
import { SelecteurModeleHaut } from "./SelecteurModeleHaut";
import type { FiltresModeles } from "@/lib/filtresModeles";
import { lireReglagesProchainMessage, consommerReglagesUniquesProchainMessage } from "@/lib/reglagesProchainMessage";
import { BandeauReponseInterrompue } from "./BandeauReponseInterrompue";
import { BandeauErreurReponse } from "./BandeauErreurReponse";
import { codeDepuisException, codeErreurValide } from "@/lib/erreurTour";
import { fermerSessionSiRefusee } from "@/lib/sessionRefusee";
import { BandeauReconnexionFlux } from "./BandeauReconnexionFlux";
import { RaccourcisChat } from "./RaccourcisChat";
import { marquerTitreAccueilRevele, titreAccueilDejaRevele } from "@/lib/revelationTitreAccueil";
import { messageErreur } from "@/lib/erreurs";
import { ContexteChat, type DemandeVoixEnAttente } from "@/lib/contexteChat";
import { ContexteCanalEnDirect } from "@/lib/contexteCanalEnDirect";
import { ContexteVoixDirecte } from "@/lib/contexteVoixDirecte";
import { ecrireEtatDepuisChat } from "@/lib/conversationPartagee";
import { ContexteMinuteurs } from "@/lib/contexteMinuteurs";
import { texteMessageAutomatique } from "@/lib/minuteurs";
import { emettreDonneesModifieesPourOutil } from "@/lib/evenementsDonnees";
import { listeDomaines } from "@/lib/logosSites";
import { lireLangage } from "@/lib/logosLangages";
import { IconeGenerique } from "@/components/icones/IconeGenerique";
import { obtenirLectureEditeurPourChat } from "@/lib/pontEditeurAgent";
import { detecterLangageCode } from "@/lib/texteColle";
import { estTexteEchecOuAnnulation, obtenirLocale } from "@/lib/i18n/locale";
import { finPremierParagraphe, finSurDeTexte } from "@/lib/paragrapheStream";
import { EVENEMENT_FIN_REVELATION, EVENEMENT_REPRISE_SUIVI, revelationActive } from "@/lib/revelationContinue";
import { BoutonAllerEnBas } from "./BoutonAllerEnBas";
import { useQuestionEnHaut } from "./useQuestionEnHaut";
import { useContenuSousLEcran } from "./useContenuSousLEcran";
import type { ModeleDisponible } from "./barre/reglagesReponse";
import type { ContexteVideoMontage } from "@/lib/videoMontage";

// Lecture à voix haute par paragraphes pendant que la réponse s'écrit : un
// paragraphe n'est confié à la voix qu'une fois qu'au moins ce nombre de
// caractères attend d'être lu, pour éviter une suite de tout petits morceaux
// (titres, phrases d'une ligne) qui hacheraient la voix.
const CARACTERES_MIN_PARAGRAPHE_VOIX = 200;

// Temps laissé au serveur pour renvoyer l'état de reprise après un clic sur Arrêter.
const DELAI_ATTENTE_ARRET_MS = 2500;

// Délai entre deux affichages de paragraphe, et délai de vérification quand le
// paragraphe en cours n'est pas encore complet.
const DELAI_PARAGRAPHE_MS = 16;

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
// Une réponse coupée avant d'avoir écrit quoi que ce soit n'est pas envoyée au serveur comme
// historique : un message d'assistant vide serait refusé par certains fournisseurs.
function garderDansHistorique(m: MessageAffiche) {
  return !((m.erreurTour || m.interrompue) && !m.content.trim());
}

// Ce qui a été ajouté au texte affiché d'une question avant son envoi (textes collés et blocs
// des pièces jointes avec leur lien réel). Sert à renvoyer la même question sans perdre ses fichiers.
function blocsJoints(m: MessageAffiche) {
  return m.contenuEnvoye?.startsWith(m.content) ? m.contenuEnvoye.slice(m.content.length) : "";
}

// Ce que le modèle doit revoir d'un message assistant au tour suivant : pour chaque outil, son résultat
// et, quand ils existent, les arguments de l'appel et le résultat complet (celui qui est affiché à
// l'écran est coupé). Sans eux, le modèle ne sait plus ce qu'il a lancé et le refait.
// Borné aux plafonds du modèle de requête api/chat.py : au delà de 50 outils par message, ou avec des
// libellés trop longs, le serveur refuse tout l'envoi en 422 et la conversation reste bloquée pour
// toujours, puisque tout l'historique est renvoyé à chaque message. On garde les outils les plus
// récents et on tronque les libellés. L'affichage local et les données enregistrées ne changent pas.
const PLAFOND_OUTILS_PAR_MESSAGE_API = 50;
const PLAFOND_NOM_OUTIL_API = 120;
const PLAFOND_NOM_LISIBLE_OUTIL_API = 160;

function outilsPourHistorique(m: MessageAffiche) {
  if (m.role !== "assistant" || !m.outilsResultats || m.outilsResultats.length === 0) return undefined;
  return m.outilsResultats.slice(-PLAFOND_OUTILS_PAR_MESSAGE_API).map((r) => ({
    nomOutil: r.nomOutil.slice(0, PLAFOND_NOM_OUTIL_API),
    nomLisible: r.nomLisible.slice(0, PLAFOND_NOM_LISIBLE_OUTIL_API),
    resultat: r.resultat,
    ...(r.resultatComplet ? { resultatComplet: r.resultatComplet } : {}),
    ...(r.arguments ? { arguments: r.arguments } : {}),
  }));
}

// Vrai quand personne ne regarde l'écran : onglet masqué, ou fenêtre de
// l'appli PC passée derrière une autre application. Dans ce cas le navigateur
// ralentit fortement les minuteries, donc l'écriture mot par mot ne doit pas
// être utilisée : le texte et les outils s'affichent tout de suite, dans
// l'ordre exact où ils arrivent (20/11/2026, demande Bourama : les outils
// partaient à la fin de la réponse quand il était dans une autre fenêtre).
function ecranCache(): boolean {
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
  const fileOutilsEnAttenteRef = useRef<Array<{ type: string; evenement: any }>>([]);
  // Lignes "écriture en cours" déjà affichées : la suite de leur texte s'applique tout de suite.
  const idsEcritureAffichesRef = useRef<Set<string>>(new Set());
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

  function majMessages(fabriqueSuivant: (prec: MessageAffiche[]) => MessageAffiche[]) {
    setMessages((prec) => {
      const suivant = fabriqueSuivant(prec);
      onMessagesChange?.(suivant.length);
      onMessagesSync?.(suivant);
      return suivant;
    });
  }

  // Timeline en direct (05/09/2026, demande Bourama) : construit
  // MessageAffiche.segments au fil des événements SSE, EN PLUS des champs
  // existants (content/raisonnement/outilsResultats), sans y toucher --
  // l'historique rechargé continue de dépendre uniquement de ces derniers.
  // "raisonnement"/"texte" fusionnent dans le dernier segment s'il est de
  // même nature (plusieurs événements consécutifs = un seul bloc visuel) ;
  // un "outil" démarre toujours un nouveau segment, jamais fusionné.
  function segmentsAvecTexteFusionne(
    segments: SegmentMessage[] | undefined,
    type: "raisonnement" | "texte",
    morceau: string,
  ): SegmentMessage[] {
    const copie = segments ? [...segments] : [];
    const iDernier = copie.length - 1;
    const dernier = copie[iDernier];
    if (dernier && dernier.type === type) {
      copie[iDernier] = { ...dernier, texte: dernier.texte + morceau };
    } else {
      copie.push({ type, texte: morceau });
    }
    return copie;
  }

  function tickAffichage() {
    const buffer = bufferAffichageRef.current;
    if (buffer.length === 0) {
      tickerActifRef.current = false;
      setAffichageEnCours(false);
      viderFileOutilsEnAttente();
      if (!genEnCoursRef.current && !tickerActifRef.current) setRaisonnementEnCours(false);
      return;
    }
    // Le texte s'affiche au fur et à mesure, et c'est la révélation continue (lib/revelationContinue.ts)
    // qui le découvre. Un paragraphe fragile (gras, code, formule, lien ou tableau pas encore fermé)
    // attend sa fin. Tout est affiché tout de suite quand la réponse est terminée, ou quand un outil
    // attend son tour dans la file : sans cela l'outil resterait bloqué derrière un texte qui n'a pas de fin.
    const fin = finPremierParagraphe(buffer);
    const toutAfficher = fin === -1 && (!genEnCoursRef.current || fileOutilsEnAttenteRef.current.length > 0);
    // Un paragraphe pas encore fini s'affiche quand même mot après mot tant qu'il est sûr de le faire
    // (finSurDeTexte), pour que le texte avance sans s'arrêter à chaque fin de paragraphe.
    let coupe = fin;
    if (fin === -1 && !toutAfficher) {
      coupe = finSurDeTexte(debutParagrapheRef.current, buffer);
      if (coupe <= 0) {
        tickerIdRef.current = setTimeout(tickAffichage, DELAI_PARAGRAPHE_MS);
        return;
      }
    }
    const morceau = toutAfficher ? buffer : buffer.slice(0, coupe);
    const reste = toutAfficher ? "" : buffer.slice(coupe);
    bufferAffichageRef.current = reste;
    debutParagrapheRef.current = toutAfficher || fin !== -1 ? "" : debutParagrapheRef.current + morceau;
    majMessages((prec) => {
      const copie = [...prec];
      const dernier = copie[copie.length - 1];
      copie[copie.length - 1] = {
        ...dernier,
        content: dernier.content + morceau,
        segments: segmentsAvecTexteFusionne(dernier.segments, "texte", morceau),
      };
      return copie;
    });
    tickerIdRef.current = setTimeout(tickAffichage, DELAI_PARAGRAPHE_MS);
  }

  // Ajoute un morceau de texte d'un seul coup au dernier message, sans
  // écriture mot par mot.
  function ecrireTexteDirect(texte: string) {
    if (!texte) return;
    majMessages((prec) => {
      const copie = [...prec];
      const dernier = copie[copie.length - 1];
      copie[copie.length - 1] = {
        ...dernier,
        content: dernier.content + texte,
        segments: segmentsAvecTexteFusionne(dernier.segments, "texte", texte),
      };
      return copie;
    });
  }

  function demarrerAffichageTexte(texte: string) {
    bufferAffichageRef.current += texte;
    setAffichageEnCours(true);
    if (tickerActifRef.current) return;
    tickerActifRef.current = true;
    tickerIdRef.current = setTimeout(tickAffichage, DELAI_PARAGRAPHE_MS);
  }

  // Le texte qui arrive après un outil déjà mis en attente passe lui aussi dans
  // la file, pour que chaque outil garde sa vraie place entre les morceaux de
  // texte. Si l'écran est caché, tout s'affiche tout de suite.
  function pousserTexteAffichage(texte: string) {
    if (ecranCache()) {
      viderToutImmediatement();
      ecrireTexteDirect(texte);
      return;
    }
    if (fileOutilsEnAttenteRef.current.length > 0) {
      fileOutilsEnAttenteRef.current.push({ type: "texte", evenement: { texte } });
      return;
    }
    demarrerAffichageTexte(texte);
  }

  // Écrit d'un coup le texte encore en attente puis applique la file dans
  // l'ordre d'arrivée (texte et outils mélangés).
  function viderToutImmediatement() {
    if (tickerIdRef.current) clearTimeout(tickerIdRef.current);
    tickerActifRef.current = false;
    const restant = bufferAffichageRef.current;
    bufferAffichageRef.current = "";
    debutParagrapheRef.current = "";
    setAffichageEnCours(false);
    ecrireTexteDirect(restant);
    viderFileOutilsEnAttente(true);
  }

  const viderToutRef = useRef<() => void>(() => {});
  viderToutRef.current = viderToutImmediatement;
  useEffect(() => {
    const surChangement = () => {
      if (ecranCache()) viderToutRef.current();
    };
    document.addEventListener("visibilitychange", surChangement);
    window.addEventListener("blur", surChangement);
    return () => {
      document.removeEventListener("visibilitychange", surChangement);
      window.removeEventListener("blur", surChangement);
    };
  }, []);

  function reinitialiserAffichageControle() {
    if (tickerIdRef.current) clearTimeout(tickerIdRef.current);
    tickerActifRef.current = false;
    bufferAffichageRef.current = "";
    debutParagrapheRef.current = "";
    setAffichageEnCours(false);
    setSauvegardeRecue(false);
    fileOutilsEnAttenteRef.current = [];
    idsEcritureAffichesRef.current = new Set();
  }

  // Ajouté 04/09/2026 (bug de cascade signalé par Bourama) : quand le
  // backend bascule sur un autre modèle après avoir déjà streamé du
  // texte "reponse" pour ce message (voir core/main.py, événement SSE
  // "reponse_annulee"), ce texte doit disparaître proprement avant que
  // la vraie tentative suivante ne commence à écrire, plutôt que de
  // s'empiler dessus.
  //
  // repliEnAttenteRef reste vrai entre l'événement "reponse_annulee" et
  // le TOUT PREMIER événement "reponse"/"raisonnement" qui suit -- c'est
  // cet événement suivant (pas un délai arbitraire) qui vide vraiment le
  // contenu, juste avant d'appliquer son propre texte. Volontairement
  // pas de setTimeout ici : un délai fixe pourrait effacer du texte déjà
  // légitimement arrivé du modèle suivant si celui-ci se met à répondre
  // avant l'expiration du délai (l'inférence peut démarrer très vite) --
  // se caler sur l'événement réel élimine ce risque de course.
  // enRepli, lui, passe à true immédiatement pour lancer l'animation de
  // repli (voir BulleMessage.tsx) : le contenu (donc invisible pendant
  // le repli) n'a besoin d'être effacé qu'au moment où du nouveau texte
  // doit apparaître.
  const repliEnAttenteRef = useRef(false);

  function annulerReponseAffichee() {
    reinitialiserAffichageControle();
    repliEnAttenteRef.current = true;
    majMessages((prec) => {
      const copie = [...prec];
      copie[copie.length - 1] = { ...copie[copie.length - 1], enRepli: true };
      return copie;
    });
  }

  useEffect(() => {
    return () => {
      if (tickerIdRef.current) clearTimeout(tickerIdRef.current);
    };
  }, []);

  // Applique réellement un événement outil (statut / statut_termine /
  // outil_resultat / sources / images) -- code IDENTIQUE à ce qui existait
  // avant le correctif du 09/09/2026, juste extrait ici pour pouvoir être
  // appelé soit tout de suite (texte pas en cours d'affichage), soit plus
  // tard via viderFileOutilsEnAttente() (texte encore en cours).
  function appliquerEvenementOutil(item: { type: string; evenement: any }) {
    const evenement = item.evenement;
    if (item.type === "statut") {
      const nouveauStatut = {
        id: evenement.id_appel,
        nomOutil: evenement.nom_outil,
        nomLisible: evenement.nom_lisible,
        action: evenement.action,
        domaines: listeDomaines(evenement.domaines),
        langage: lireLangage(evenement.langage),
        texte: evenement.texte,
        etat: "en_cours" as EtatStatut,
        // Phrase écrite par l'IA (23/10/2026) : le texte peut contenir n'importe quel mot,
        // il ne faut jamais la lire comme un échec ou une annulation.
        libelleIa: !!evenement.libelle_ia,
      };
      setStatuts((prec) => {
        // La ligne existe déjà quand le modèle vient d'écrire la requête (événements
        // "outil_ecriture") : on la complète au lieu d'en ajouter une deuxième, en gardant le
        // texte de la requête déjà reçu.
        const i = evenement.id_appel ? prec.findIndex((s) => s.id === evenement.id_appel) : -1;
        if (i === -1) return [...prec, nouveauStatut];
        const copie = [...prec];
        copie[i] = { ...copie[i], ...nouveauStatut, requete: copie[i].requete, ecriture: false };
        return copie;
      });
    } else if (item.type === "outil_ecriture") {
      // Le modèle écrit la requête d'un outil (core/ecriture_outils.py) : la ligne apparaît dès le
      // premier morceau, avec un crayon, et le texte arrive au fil de l'eau (masqué côté serveur).
      const idAppel = typeof evenement.id_appel === "string" ? evenement.id_appel : "";
      if (!idAppel) return;
      setStatuts((prec) => {
        const i = prec.findIndex((s) => s.id === idAppel);
        if (evenement.debut) {
          if (i !== -1) return prec;
          idsEcritureAffichesRef.current.add(idAppel);
          const nom = typeof evenement.nom_lisible === "string" && evenement.nom_lisible ? evenement.nom_lisible : (evenement.nom_outil as string | undefined) ?? "";
          return [
            ...prec,
            {
              id: idAppel,
              nomOutil: evenement.nom_outil,
              nomLisible: nom,
              texte: obtenirLocale() === "en" ? `${nom}, writing...` : `${nom}, écriture en cours...`,
              etat: "en_cours" as EtatStatut,
              requete: "",
              ecriture: true,
            },
          ];
        }
        if (i === -1) return prec;
        const copie = [...prec];
        const courant = copie[i];
        if (evenement.fin) {
          copie[i] = { ...courant, ecriture: false, texte: courant.nomLisible ? `${courant.nomLisible}...` : courant.texte };
          return copie;
        }
        const requete =
          typeof evenement.remplace === "string"
            ? evenement.remplace
            : (courant.requete ?? "") + (typeof evenement.ajout === "string" ? evenement.ajout : "");
        copie[i] = { ...courant, requete };
        return copie;
      });
    } else if (item.type === "statut_termine") {
      setStatuts((prec) => {
        const copie = [...prec];
        // Corrélation par id_appel (fiable même si plusieurs outils
        // finissent dans le désordre) -- repli sur "le dernier en_cours"
        // uniquement si aucun id n'est fourni des deux côtés (chemins
        // anciens/rares, toujours séquentiels -- voir le commentaire sur
        // le state `statuts` plus haut).
        const iParId = evenement.id_appel
          ? copie.findIndex((s) => s.id === evenement.id_appel && s.etat === "en_cours")
          : -1;
        const i =
          iParId !== -1
            ? iParId
            : (() => {
                const iDernierEnCours = [...copie].reverse().findIndex((s) => s.etat === "en_cours");
                return iDernierEnCours === -1 ? -1 : copie.length - 1 - iDernierEnCours;
              })();
        // "a échoué" traité comme "annulée" (18/09/2026) : une ligne d'outil
        // ne doit jamais afficher de coche verte pour un échec.
        const estEchecOuAnnulation = !evenement.libelle_ia && estTexteEchecOuAnnulation(evenement.texte);
        if (i === -1) {
          copie.push({ texte: evenement.texte, etat: "termine", libelleIa: !!evenement.libelle_ia });
        } else {
          copie[i] = { ...copie[i], texte: evenement.texte, etat: estEchecOuAnnulation ? "annule" : "termine" };
        }
        return copie;
      });
      if (evenement.id_appel && (evenement.libelle_ia || !estTexteEchecOuAnnulation(evenement.texte))) {
        textesTermineRef.current.set(evenement.id_appel, evenement.texte);
      }
    } else if (item.type === "sources") {
      majMessages((prec) => {
        const copie = [...prec];
        const dernier = copie[copie.length - 1];
        const outils = dernier.outilsResultats || [];
        if (!outils.length) return prec;
        const iDernierOutil = outils.length - 1;
        const existantes = outils[iDernierOutil].sources || [];
        const cle = (s: { url: string; url_extrait?: string }) => s.url_extrait || s.url;
        const clesExistantes = new Set(existantes.map(cle));
        const nouvelles = (evenement.sources || []).filter(
          (s: { url: string; url_extrait?: string }) => !clesExistantes.has(cle(s)),
        );
        if (!nouvelles.length) return prec;
        const outilsCopie = [...outils];
        outilsCopie[iDernierOutil] = { ...outilsCopie[iDernierOutil], sources: [...existantes, ...nouvelles] };
        const segments = dernier.segments ? [...dernier.segments] : [];
        const iDernierSegmentOutil = [...segments].reverse().findIndex((s) => s.type === "outil");
        if (iDernierSegmentOutil !== -1) {
          const i = segments.length - 1 - iDernierSegmentOutil;
          const segmentOutil = segments[i] as Extract<SegmentMessage, { type: "outil" }>;
          segments[i] = { ...segmentOutil, sources: [...(segmentOutil.sources || []), ...nouvelles] };
        }
        copie[copie.length - 1] = { ...dernier, outilsResultats: outilsCopie, segments };
        return copie;
      });
    } else if (item.type === "images") {
      majMessages((prec) => {
        const copie = [...prec];
        const dernier = copie[copie.length - 1];
        const outils = dernier.outilsResultats || [];
        if (!outils.length) return prec;
        if (!evenement.images || !evenement.images.length) return prec;
        const iDernierOutil = outils.length - 1;
        const outilsCopie = [...outils];
        outilsCopie[iDernierOutil] = { ...outilsCopie[iDernierOutil], images: evenement.images };
        const segments = dernier.segments ? [...dernier.segments] : [];
        const iDernierSegmentOutil = [...segments].reverse().findIndex((s) => s.type === "outil");
        if (iDernierSegmentOutil !== -1) {
          const i = segments.length - 1 - iDernierSegmentOutil;
          const segmentOutil = segments[i] as Extract<SegmentMessage, { type: "outil" }>;
          segments[i] = { ...segmentOutil, images: evenement.images };
        }
        copie[copie.length - 1] = { ...dernier, outilsResultats: outilsCopie, segments };
        return copie;
      });
    } else if (item.type === "videos") {
      majMessages((prec) => {
        const copie = [...prec];
        const dernier = copie[copie.length - 1];
        const outils = dernier.outilsResultats || [];
        if (!outils.length) return prec;
        if (!evenement.videos || !evenement.videos.length) return prec;
        const iDernierOutil = outils.length - 1;
        const outilsCopie = [...outils];
        outilsCopie[iDernierOutil] = { ...outilsCopie[iDernierOutil], videos: evenement.videos };
        const segments = dernier.segments ? [...dernier.segments] : [];
        const iDernierSegmentOutil = [...segments].reverse().findIndex((s) => s.type === "outil");
        if (iDernierSegmentOutil !== -1) {
          const i = segments.length - 1 - iDernierSegmentOutil;
          const segmentOutil = segments[i] as Extract<SegmentMessage, { type: "outil" }>;
          segments[i] = { ...segmentOutil, videos: evenement.videos };
        }
        copie[copie.length - 1] = { ...dernier, outilsResultats: outilsCopie, segments };
        return copie;
      });
    } else if (item.type === "ressources_ui") {
      // Widgets MCP-UI (04/11/2026) : rattachés à l'outil par son id d'appel (plusieurs outils
      // peuvent finir en parallèle), à défaut au dernier. Voir components/chat/WidgetMcpUi.tsx.
      majMessages((prec) => {
        const copie = [...prec];
        const dernier = copie[copie.length - 1];
        const outils = dernier.outilsResultats || [];
        if (!outils.length) return prec;
        if (!evenement.ressources || !evenement.ressources.length) return prec;
        const iParId = evenement.id_appel ? outils.findIndex((o) => o.idAppel === evenement.id_appel) : -1;
        const iOutil = iParId !== -1 ? iParId : outils.length - 1;
        const outilsCopie = [...outils];
        outilsCopie[iOutil] = { ...outilsCopie[iOutil], ressourcesUi: evenement.ressources };
        const segments = dernier.segments ? [...dernier.segments] : [];
        let iSegment = evenement.id_appel
          ? segments.findIndex((sg) => sg.type === "outil" && sg.idAppel === evenement.id_appel)
          : -1;
        if (iSegment === -1) {
          const depuisFin = [...segments].reverse().findIndex((sg) => sg.type === "outil");
          iSegment = depuisFin === -1 ? -1 : segments.length - 1 - depuisFin;
        }
        if (iSegment !== -1) {
          const segmentOutil = segments[iSegment] as Extract<SegmentMessage, { type: "outil" }>;
          segments[iSegment] = { ...segmentOutil, ressourcesUi: evenement.ressources };
        }
        copie[copie.length - 1] = { ...dernier, outilsResultats: outilsCopie, segments };
        return copie;
      });
    } else if (item.type === "outil_resultat") {
      emettreDonneesModifieesPourOutil(evenement.nom_outil);
      // Retire l'entrée "en_cours" correspondante dès que le vrai résultat
      // arrive (15/09/2026, demande Bourama) -- filet de sécurité : si
      // "statut_termine" pour ce même id n'arrivait pas ou arrivait après
      // (ordre non garanti en vrai parallèle, voir core/execution_outils.py),
      // l'entrée resterait sinon affichée "en cours" indéfiniment à côté
      // de son propre résultat déjà affiché juste au-dessus.
      // Texte "effectuée" du même appel, lu ICI (hors du updater de
      // majMessages, qui peut être appelé deux fois en mode dev) puis vidé.
      const texteTermine = evenement.id_appel ? textesTermineRef.current.get(evenement.id_appel) : undefined;
      if (evenement.id_appel) {
        textesTermineRef.current.delete(evenement.id_appel);
        setStatuts((prec) => prec.filter((s) => s.id !== evenement.id_appel));
      }
      majMessages((prec) => {
        const copie = [...prec];
        const dernier = copie[copie.length - 1];
        const existants = dernier.outilsResultats || [];
        const nouvelEntree = {
          nomOutil: evenement.nom_outil,
          nomLisible: evenement.nom_lisible,
          action: (evenement.action as string | undefined) || undefined,
          domaines: listeDomaines(evenement.domaines),
          langage: lireLangage(evenement.langage),
          resultat: evenement.resultat,
          idAppel: evenement.id_appel as string | undefined,
          texteTermine,
          // Bloc Requête / Résultat de la ligne d'outil : la requête a ses champs sensibles masqués
          // (arguments_affiches) quand il y en avait, sinon ce sont les arguments tels quels.
          requete:
            typeof evenement.arguments_affiches === "string" && evenement.arguments_affiches
              ? evenement.arguments_affiches
              : typeof evenement.arguments === "string" && evenement.arguments
                ? evenement.arguments
                : undefined,
          resultatComplet:
            typeof evenement.resultat_complet === "string" && evenement.resultat_complet ? evenement.resultat_complet : undefined,
          resultatTaille: typeof evenement.resultat_taille === "number" ? evenement.resultat_taille : undefined,
        };
        // Arguments de l'appel et résultat complet : gardés dans outilsResultats seulement (renvoyés au
        // modèle au tour suivant), pas dans les segments d'affichage.
        const entreeAvecHistorique = {
          ...nouvelEntree,
          arguments: typeof evenement.arguments === "string" && evenement.arguments ? evenement.arguments : undefined,
          resultatComplet:
            typeof evenement.resultat_complet === "string" && evenement.resultat_complet ? evenement.resultat_complet : undefined,
        };
        copie[copie.length - 1] = {
          ...dernier,
          outilsResultats: [...existants, entreeAvecHistorique],
          segments: [...(dernier.segments || []), { type: "outil" as const, ...nouvelEntree }],
        };
        return copie;
      });
    } else if (item.type === "commentaire") {
      // Note de l'IA entre deux outils (25/11/2026, demande Bourama) : une ligne de la
      // timeline avec un point, jamais un outil. Passe par la même file d'attente que les
      // outils (le texte en cours finit de s'afficher avant), et reste dans l'ordre réel
      // des segments. Voir core/boucle_agent.py (événement "commentaire").
      const texteNote = typeof evenement.texte === "string" ? evenement.texte.trim() : "";
      if (texteNote) {
        majMessages((prec) => {
          const copie = [...prec];
          const dernier = copie[copie.length - 1];
          copie[copie.length - 1] = {
            ...dernier,
            segments: [...(dernier.segments || []), { type: "commentaire" as const, texte: texteNote }],
          };
          return copie;
        });
      }
    } else if (item.type === "raisonnement") {
      // Correctif 12/09/2026 (Bourama : une ligne de raisonnement pouvait
      // couper la réponse en plein centre) -- même cause que le correctif
      // du 09/09 sur statut/outil_resultat/etc juste au-dessus : un
      // raisonnement qui arrive (2e round d'outils, cascade de modèles...)
      // pendant que le texte d'un round précédent est encore en train de
      // s'afficher mot par mot. Cette application réelle est désormais
      // appelée soit tout de suite, soit via viderFileOutilsEnAttente(),
      // selon traiterEvenement() -- logique interne inchangée.
      if (genEnCoursRef.current) setRaisonnementEnCours(true);
      const premierApresRepli = repliEnAttenteRef.current;
      if (premierApresRepli) repliEnAttenteRef.current = false;
      majMessages((prec) => {
        const copie = [...prec];
        const dernier = copie[copie.length - 1];
        const segmentsBase = premierApresRepli ? [] : dernier.segments;
        copie[copie.length - 1] = {
          ...dernier,
          content: premierApresRepli ? "" : dernier.content,
          enRepli: premierApresRepli ? false : dernier.enRepli,
          raisonnement: (premierApresRepli ? "" : dernier.raisonnement || "") + evenement.texte,
          segments: segmentsAvecTexteFusionne(segmentsBase, "raisonnement", evenement.texte),
        };
        return copie;
      });
    }
  }

  // Vide la file d'attente d'événements outils constituée pendant que du
  // texte était encore en cours d'affichage (voir fileOutilsEnAttenteRef).
  // Règle demandée par Bourama : un "statut" (bulle "en cours") ne doit
  // JAMAIS s'afficher si l'outil qu'il annonce a déjà fini d'être exécuté
  // au moment où le texte rattrape son retard -- dans ce cas on saute
  // direct au badge final (outil_resultat), sans montrer le spinner ni la
  // coche verte. S'il reste des outils encore en cours à ce moment-là
  // (aucun outil_resultat ne les a résolus dans cette file), leur statut
  // s'affiche alors normalement, comme aujourd'hui.
  //
  // Les événements SSE ne portant pas d'identifiant d'appel, on associe
  // les N premiers "statut"/"statut_termine" (dans l'ordre d'arrivée) aux
  // N "outil_resultat" présents dans cette même file -- la meilleure
  // approximation possible avec les informations disponibles.
  function viderFileOutilsEnAttente(toutDAuCoup = false) {
    const file = fileOutilsEnAttenteRef.current;
    if (file.length === 0) return;
    fileOutilsEnAttenteRef.current = [];
    let debut = 0;
    while (debut < file.length) {
      let fin = debut;
      while (fin < file.length && file[fin].type !== "texte") fin++;
      appliquerSegmentOutils(file.slice(debut, fin));
      if (fin >= file.length) break;
      const texte = file[fin].evenement.texte as string;
      // Le texte reprend la parole : la réflexion est terminée.
      setRaisonnementEnCours(false);
      if (toutDAuCoup) {
        ecrireTexteDirect(texte);
        debut = fin + 1;
        continue;
      }
      // Le texte suivant s'écrit mot par mot ; ce qui vient après lui reste en
      // attente jusqu'à ce qu'il soit entièrement affiché.
      fileOutilsEnAttenteRef.current = file.slice(fin + 1);
      demarrerAffichageTexte(texte);
      return;
    }
  }

  function appliquerSegmentOutils(file: Array<{ type: string; evenement: any }>) {
    if (file.length === 0) return;
    const nbResultats = file.filter((e) => e.type === "outil_resultat").length;
    let indexStatut = 0;
    let indexStatutTermine = 0;
    for (const item of file) {
      if (item.type === "statut") {
        const ignorer = indexStatut < nbResultats;
        indexStatut++;
        if (ignorer) continue;
      } else if (item.type === "statut_termine") {
        const ignorer = indexStatutTermine < nbResultats;
        indexStatutTermine++;
        if (ignorer) continue;
      }
      appliquerEvenementOutil(item);
    }
  }

  // Partagé entre l'envoi normal (envoyerMessage) et la reprise après
  // confirmation (repriseApresConfirmation) -- même flux d'événements SSE
  // dans les deux cas (voir core/main.py:chat(), docstring).
  // Voix en direct : la voix n'attend plus la fin de la réponse écrite pour
  // commencer à lire. Dès qu'un saut de paragraphe est reçu (jamais à
  // l'intérieur d'un bloc de code ouvert) et qu'assez de texte attend, ce qui
  // est déjà écrit part vers la voix ; le reste suit au fil de l'écriture, et
  // ce qui manque encore à la fin part à la fin du tour (voir envoyerMessage).
  function libererParagraphesVoix() {
    const texte = texteTourVoixRef.current;
    const debut = positionVoixRef.current;
    let fin = -1;
    let saut = texte.indexOf("\n\n", debut);
    while (saut !== -1) {
      const blocsOuverts = (texte.slice(0, saut).match(/```/g) || []).length % 2 === 1;
      if (!blocsOuverts) fin = saut;
      saut = texte.indexOf("\n\n", saut + 2);
    }
    if (fin === -1 || fin - debut < CARACTERES_MIN_PARAGRAPHE_VOIX) return;
    voixDirecte?.annoncerReponse(conversationId, texte.slice(debut, fin));
    positionVoixRef.current = fin + 2;
  }

  // Lecture du flux de /api/chat, commune aux cinq envois. Un arrêt demandé par l'utilisateur se
  // termine toujours comme une coupure de connexion (AbortError), que le serveur ait fermé le
  // flux de lui-même ou que le délai d'attente soit écoulé.
  async function lireFluxChat(
    corps: Parameters<typeof appelerApiStream>[1],
    surEvenement: (evenement: any) => void,
    signal: AbortSignal,
    // Rattachement à un tour déjà en cours côté serveur (retour sur la conversation) : rejoue le
    // tour au lieu d'envoyer un message. `corps` est alors ignoré.
    idTourARejoindre?: string
  ) {
    try {
      // Arrêt cliqué avant même l'ouverture du flux (envoi de fichiers en cours) : rien à lire.
      if (arretDemandeeRef.current) throw new DOMException("Arrêt demandé", "AbortError");
      if (idTourARejoindre) await suivreTourEnCours(idTourARejoindre, surEvenement, signal);
      else await appelerApiStream("/api/chat", corps, surEvenement, signal);
      if (arretDemandeeRef.current) throw new DOMException("Arrêt demandé", "AbortError");
    } finally {
      if (delaiArretRef.current !== null) {
        clearTimeout(delaiArretRef.current);
        delaiArretRef.current = null;
      }
      arretDemandeeRef.current = false;
      setArretEnCours(false);
      // setTimeout : laisse d'abord l'envoi arrêté finir son propre rangement.
      attentesFinFluxRef.current.splice(0).forEach((resoudre) => setTimeout(resoudre, 0));
    }
  }

  // Modifier ou Réessayer pendant qu'une réponse est en cours : l'ancien travail (outils compris)
  // est arrêté comme avec le bouton Arrêter, et on attend sa fin avant de repartir, pour qu'il ne
  // continue pas à côté ni n'écrive dans la nouvelle réponse.
  // Rend false si un remplacement est déjà en route (double clic) : le second est ignoré.
  async function arreterTourAvantNouveau(): Promise<boolean> {
    if (remplacementRef.current) return false;
    if (!controleurAbandonRef.current) return true;
    const finFlux = new Promise<void>((resoudre) => attentesFinFluxRef.current.push(resoudre));
    remplacementRef.current = true;
    // Réponse déjà reçue en entier (seul l'affichage finit) : rien à arrêter ni à marquer.
    const dejaRecue = sauvegardeRecue;
    let demandeArret: Promise<void> | undefined;
    viderToutImmediatement();
    if (dejaRecue) controleurAbandonRef.current.abort();
    else demandeArret = arreterGeneration();
    // La demande d'arrêt doit être arrivée au serveur avant le nouvel envoi, sinon elle
    // l'arrêterait lui aussi. Délai maximum pour ne jamais rester bloqué hors ligne.
    await Promise.all([
      finFlux,
      Promise.race([demandeArret, new Promise<void>((resoudre) => setTimeout(resoudre, DELAI_ATTENTE_ARRET_MS))]),
    ]);
    remplacementRef.current = false;
    if (dejaRecue) {
      majMessages((prec) => prec.map((m, i) => (i === prec.length - 1 && m.interrompue ? { ...m, interrompue: false } : m)));
      await new Promise<void>((resoudre) => setTimeout(resoudre, 0));
    }
    return true;
  }

  function traiterEvenement(evenement: any) {
    // Arrêt demandé : plus rien ne s'écrit à l'écran. L'état de reprise envoyé par le serveur
    // (événement arret_tour) est gardé, puis la connexion est coupée sans attendre le délai.
    if (arretDemandeeRef.current) {
      if (evenement.type === "arret_tour") {
        if (evenement.etat_reprise) {
          majMessages((prec) => {
            const copie = [...prec];
            copie[copie.length - 1] = {
              ...copie[copie.length - 1],
              repriseDisponible: { type: "arret", etatReprise: evenement.etat_reprise },
            };
            return copie;
          });
        }
        // Pendant un remplacement on laisse le flux finir : les identifiants arrivent après.
        if (!remplacementRef.current) controleurAbandonRef.current?.abort();
      }
      if (!(remplacementRef.current && evenement.type === "meta")) return;
    }
    // Voix en direct (02/10/2026) : pendant un tour demandé par la voix, on
    // garde le texte écrit de la réponse pour le lui renvoyer, sans rien
    // changer à l'affichage du chat ci-dessous.
    if (voixEnCoursRef.current || tourEcritSuiviRef.current) {
      if (evenement.type === "reponse" && typeof evenement.texte === "string") texteTourVoixRef.current += evenement.texte;
      else if (evenement.type === "reponse_annulee") {
        texteTourVoixRef.current = "";
        positionVoixRef.current = 0;
      }
    }
    if (tourEcritSuiviRef.current && evenement.type === "reponse" && typeof evenement.texte === "string" && evenement.texte.includes("\n")) {
      libererParagraphesVoix();
    }
    if (evenement.type === "reponse") {
      // Le texte de la réponse arrive : la phase "outils" est terminée,
      // on efface les indicateurs de statut plutôt que de les laisser
      // traîner sous la réponse qui commence à s'afficher. Le raisonnement
      // (s'il y en a eu) se fige/replie ici plutôt que d'être effacé --
      // voir RaisonnementBulle.tsx.
      setStatuts([]);
      setRaisonnementEnCours(false);
      // Relais de cascade juste avant (voir "reponse_annulee" plus haut) :
      // ce texte est le premier du modèle qui prend le relais, et lui
      // n'a émis aucun raisonnement avant -- on vide donc ici le contenu
      // ET le raisonnement du modèle précédent (retiré), et on referme
      // le repli visuel juste avant que ce nouveau texte ne commence à
      // s'écrire.
      if (repliEnAttenteRef.current) {
        repliEnAttenteRef.current = false;
        majMessages((prec) => {
          const copie = [...prec];
          copie[copie.length - 1] = { ...copie[copie.length - 1], content: "", raisonnement: "", segments: [], enRepli: false };
          return copie;
        });
      }
      pousserTexteAffichage(evenement.texte);
    } else if (evenement.type === "reponse_annulee") {
      annulerReponseAffichee();
    } else if (evenement.type === "meta") {
      setSauvegardeRecue(true);
      majMessages((prec) => {
        const copie = [...prec];
        const iAssistant = copie.length - 1;
        const iUser = copie.length - 2;
        copie[iAssistant] = {
          ...copie[iAssistant],
          id: evenement.message_id_assistant ?? copie[iAssistant].id,
          created_at: evenement.created_at_assistant ?? copie[iAssistant].created_at,
          qualiteReduite: evenement.modele_qualite_reduite === true,
          modele: evenement.modele ?? null,
          modeleReel: evenement.modele_reel ?? null,
        };
        if (iUser >= 0 && copie[iUser]?.role === "user" && evenement.message_id_user) copie[iUser] = { ...copie[iUser], id: evenement.message_id_user };
        return copie;
      });
    } else if (
      evenement.type === "statut" ||
      evenement.type === "outil_ecriture" ||
      evenement.type === "statut_termine" ||
      evenement.type === "sources" ||
      evenement.type === "images" ||
      evenement.type === "videos" ||
      evenement.type === "ressources_ui" ||
      evenement.type === "outil_resultat" ||
      evenement.type === "commentaire" ||
      evenement.type === "raisonnement"
    ) {
      // Correctif 09/09/2026 (Bourama : un outil qui finit pendant que le
      // texte est encore en train de s'afficher coupait la phrase en
      // cours) : tant que le buffer de texte n'est pas complètement
      // révélé à l'écran (tickerActifRef), ces événements sont mis en
      // attente -- voir viderFileOutilsEnAttente(), appelée dès que
      // l'affichage du texte rattrape son retard. Sinon (aucun texte en
      // cours de révélation), comportement inchangé : application immédiate.
      // "raisonnement" ajouté le 12/09/2026 (même cause : un raisonnement
      // qui arrive pendant qu'un texte précédent s'affiche encore coupait
      // la réponse en plein centre) -- voir appliquerEvenementOutil.
      const idSuiteEcriture =
        evenement.type === "outil_ecriture" && !evenement.debut && typeof evenement.id_appel === "string" ? evenement.id_appel : "";
      const suiteEcritureImmediate =
        idSuiteEcriture !== "" &&
        idsEcritureAffichesRef.current.has(idSuiteEcriture) &&
        !fileOutilsEnAttenteRef.current.some((e) => e.type === "outil_ecriture" && e.evenement?.id_appel === idSuiteEcriture);
      if (tickerActifRef.current && !suiteEcritureImmediate) {
        fileOutilsEnAttenteRef.current.push({ type: evenement.type, evenement });
      } else {
        appliquerEvenementOutil({ type: evenement.type, evenement });
      }
    } else if (evenement.type === "fichiers_generes") {
      // Bloc "Fichier(s) généré(s)" retiré (04/09/2026, demande Bourama) :
      // évènement toujours émis côté backend mais volontairement ignoré
      // ici -- seul le lien que le modèle écrit lui-même dans sa réponse
      // (rendu par BulleMessage.tsx) est affiché désormais.
    } else if (evenement.type === "confirmation_requise") {
      setConfirmation({
        nomLisible: evenement.nom_lisible,
        // Nom montré dans les détails : le vrai nom de l'outil, sans préfixe ni code interne.
        nomOutil: evenement.nom_outil_affiche ?? evenement.nom_outil,
        agentNom: evenement.agent_nom,
        arguments: evenement.arguments || {},
        etatReprise: evenement.etat_reprise,
        cleAutorisation: evenement.cle_autorisation ?? null,
        serveurNonSensibles: typeof evenement.serveur_non_sensibles === "string" ? evenement.serveur_non_sensibles : null,
      });
    } else if (evenement.type === "erreur_tour") {
      // Jeton refusé par le serveur : la session locale est refermée si Supabase la refuse aussi.
      if (evenement.code === "session") void fermerSessionSiRefusee();
      // Le serveur a échoué en plein tour (voir classinus-backend core/erreur_tour.py). Le texte
      // déjà reçu reste affiché ; avec un état de reprise (des outils avaient déjà tourné),
      // « Continuer » reprend avec leurs résultats au lieu de repartir de la question.
      majMessages((prec) => {
        const copie = [...prec];
        copie[copie.length - 1] = {
          ...copie[copie.length - 1],
          erreurTour: { code: codeErreurValide(evenement.code) },
          repriseDisponible: evenement.etat_reprise
            ? { type: "erreur", etatReprise: evenement.etat_reprise }
            : copie[copie.length - 1].repriseDisponible,
        };
        return copie;
      });
    } else if (evenement.type === "limite_outils_atteinte" || evenement.type === "repetition_detectee") {
      // Ajouté 02/09/2026 (voir core/main.py:_agent_groq, docstring de
      // chat()) : le texte expliquant la situation a déjà été streamé
      // dans CE message via les événements "reponse" juste avant --
      // on y attache juste l'état de reprise pour afficher le bon
      // bouton (voir BoutonRepriseAgent).
      majMessages((prec) => {
        const copie = [...prec];
        copie[copie.length - 1] = {
          ...copie[copie.length - 1],
          repriseDisponible: {
            type: evenement.type === "repetition_detectee" ? "repetition" : "limite",
            etatReprise: evenement.etat_reprise,
          },
        };
        return copie;
      });
    }
  }

  // Ajouté 02/09/2026 : reprend un tour arrêté sur limite_outils_atteinte
  // ou repetition_detectee (bouton sous le message concerné). Contrairement
  // à repriseApresConfirmation, aucun outil en attente à finir/annuler --
  // on relance directement l'agent avec un budget neuf ; messages_agent
  // (côté backend) garde déjà tous les résultats d'outils obtenus jusque-là,
  // donc rien n'est perdu ni rejoué. La continuation s'affiche comme un
  // NOUVEAU message assistant (pas ajoutée au précédent), même logique que
  // le bouton "Continuer" de Claude.
  //
  // `messageUtilisateur` optionnel (correction 02/09/2026, signalée par
  // Bourama) : le bouton "Continuer" n'est qu'un raccourci pour éviter de
  // taper ce mot -- si l'utilisateur tape autre chose à la place (un
  // ajustement, "j'arrête"...) PENDANT que ce bouton est affiché, CE texte
  // doit passer par ce même chemin (voir envoyerMessage plus bas, qui
  // redirige ici s'il détecte un état de reprise en attente), pour que le
  // modèle garde tout le contexte déjà accumulé plutôt que de repartir sur
  // une conversation vierge. C'est au modèle de décider quoi faire de ce
  // message (continuer, s'arrêter, s'ajuster), pas au frontend de trancher
  // en amont en effaçant l'état.
  async function reprendreAgent(indexMessage: number, messageUtilisateur?: string) {
    const message = messages[indexMessage];
    const reprise = message?.repriseDisponible;
    if (!reprise) return;

    // Rattachement à la conversation (31/10/2026, correctif bouton Continuer) : la reprise doit
    // partir avec la conversation et l'agent, sinon le backend la traite hors fil et ne la
    // sauvegarde pas. parent_id chaine la suite : le message tapé (s'il y en a un) se rattache
    // à la réponse interrompue, la continuation sans texte à la question d'origine.
    const idQuestionOrigine = messages[indexMessage - 1]?.id ?? null;
    const parentIdReprise = messageUtilisateur ? (message.id ?? idQuestionOrigine) : idQuestionOrigine;

    if (avantEnvoi && !avantEnvoi()) {
      return;
    }

    // L'état devient obsolète dès qu'on l'utilise -- évite un double-clic
    // (ou un double-envoi) qui relancerait deux fois le même état.
    majMessages((prec) => {
      const copie = [...prec];
      copie[indexMessage] = { ...copie[indexMessage], repriseDisponible: null, erreurTour: null, interrompue: false };
      const suite: MessageAffiche[] = messageUtilisateur
        ? [
            { id: null, role: "user", content: messageUtilisateur, created_at: new Date().toISOString() },
            { id: null, role: "assistant", content: "", segments: [] },
          ]
        : [{ id: null, role: "assistant", content: "", segments: [] }];
      return copie.concat(suite);
    });
    reinitialiserAffichageControle();
    setGenEnCours(true);
    setStatuts([]);
    textesTermineRef.current.clear();
    setRaisonnementEnCours(false);

    const controleur = ouvrirControleurTour(controleurAbandonRef);
    try {
      await lireFluxChat(
        {
          conversation_id: conversationId,
          agent_id: agentId,
          parent_id: parentIdReprise,
          // La suite rejoint la réponse affichée, même si ce n'est pas la dernière version.
          ...(message.id != null ? { suite_de: message.id } : {}),
          erreurs_typees: true,
          reprise: {
            etat_reprise: reprise.etatReprise,
            type: "continuer_agent",
            message_utilisateur: messageUtilisateur || null,
          },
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
        // Correctif 31/10/2026 (bouton Continuer qui cassait la conversation) : si la reprise
        // échoue, l'état ne doit JAMAIS être perdu. On le restaure sur le message d'origine
        // (son bouton Continuer/Réessayer réapparaît) ET on le pose sur le nouveau message en
        // erreur, pour que son bandeau propose Continuer avec ce même contexte.
        // Exception (même jour, conversation bloquée sur « modifie ton message ») : quand le
        // serveur refuse la demande elle-même (code "requete" : 400/413/422), renvoyer cet
        // état à l'identique échouera toujours -- le restaurer faisait boucler Continuer et
        // chaque nouveau message tapé (détourné ici par envoyerMessage) sur la même erreur,
        // indéfiniment. Dans ce seul cas, on ne le restaure pas : le prochain message part
        // en envoi normal, avec l'historique affiché.
        const reprisePerimee = codeDepuisException(e) === "requete";
        majMessages((prec) => {
          const copie = [...prec];
          if (!reprisePerimee && copie[indexMessage]) {
            copie[indexMessage] = { ...copie[indexMessage], repriseDisponible: reprise };
          }
          copie[copie.length - 1] = {
            ...copie[copie.length - 1],
            erreurTour: { code: codeDepuisException(e) },
            repriseDisponible: reprisePerimee ? null : reprise,
          };
          return copie;
        });
      }
    } finally {
      fermerControleurTour(controleurAbandonRef, controleur);
      setGenEnCours(false);
      // Même filet que dans les autres finally de fin de génération (voir
      // envoyerMessage plus bas) : évite que la bulle de raisonnement
      // reste bloquée si le tout dernier événement était un raisonnement
      // mis en file.
      setRaisonnementEnCours(false);
    }
  }

  // Canal en direct (19/09/2026) : un message ecrit ou dicte pendant qu'aucun
  // tour de Clovis n'etait en cours part ici comme un vrai message du chat,
  // des que le chat est libre (voir lib/contexteChat.tsx, file de messages
  // en attente). Un seul message a la fois, le suivant attend la fin de la
  // reponse.
  // Voix en direct : demande de la voix en cours de traitement et texte écrit
  // de la réponse de Clovis pour ce tour (voir l'effet plus bas).
  const voixEnCoursRef = useRef<DemandeVoixEnAttente | null>(null);
  const texteTourVoixRef = useRef("");
  // Client annoncé au serveur pendant un tour demandé par la voix bambara (champ client de /api/chat),
  // gardé le temps du tour, reprises après confirmation comprises.
  const clientTourRef = useRef<string | null>(null);
  // Tour déclenché par un message tapé (pas par la voix) : on garde aussi le
  // texte de la réponse pour que la voix, si elle est active, en dise l'essentiel.
  const tourEcritSuiviRef = useRef(false);
  // Nombre de caractères de texteTourVoixRef déjà confiés à la voix pendant
  // que la réponse s'écrit (voir libererParagraphesVoix).
  const positionVoixRef = useRef(0);
  const voixDirecte = useContext(ContexteVoixDirecte);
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

  async function envoyerMessage(
    texte: string,
    longueur: LongueurReponse,
    fichiers: File[],
    localisation: LocalisationJointe = null,
    textesColles: string[] = [],
    rechercheForcee: boolean = false,
    sansEnseignant: boolean = false,
    // Minuteurs du chat (20/09/2026) : true quand l'appli, et non
    // l'étudiant, réveille Clovis (fin d'un minuteur). Le message part et
    // est enregistré comme les autres mais n'est jamais affiché comme une
    // bulle de l'étudiant, ni maintenant ni au rechargement.
    automatique: boolean = false,
    // Atelier vidéo contextuel : absent pour les messages classiques.
    contexteVideo?: ContexteVideoMontage,
    // Question déjà envoyée qu'on renvoie : ses pièces jointes repartent avec elle.
    questionRenvoyee?: MessageAffiche,
    // Éléments ajoutés au message avec le panneau "/" de la barre de saisie (05/12/2026) : skills, fichiers de la
    // bibliothèque, connecteurs, ressources. Seuls des identifiants partent, le serveur les résout en parallèle.
    contexteAjoute: readonly ElementContexte[] = [],
    // Modèle choisi avec le "@" pour cette question seulement : il prend la place du modèle du sélecteur du haut,
    // sans le changer (lib/contexteAjoute.ts). Une question renvoyée reprend le sien.
    modeleQuestion: ModeleQuestion | null = null,
    // Bouton « Recherche approfondie » du menu + (17/12/2026) : le modèle lance tavily_research une fois pour ce message.
    rechercheApprofondie: boolean = false
  ) {
    // Doit être le tout premier test de la fonction : si le parent
    // bloque (limite invité atteinte), on sort avant de toucher à quoi
    // que ce soit -- pas de message ajouté, pas d'appel réseau, pas de
    // proposition de notifications push.
    // Modèle en vitrine choisi en haut (17/12/2026) : aucune question ne part (lib/modeleVitrineChoisi.ts).
    if (!automatique && lireModeleVitrineChoisi()) {
      return;
    }

    if (!automatique && avantEnvoi && !avantEnvoi()) {
      return;
    }

    // Correction 02/09/2026 (signalée par Bourama) : si un bouton
    // Continuer/Réessayer est affiché sous le dernier message (limite
    // d'étapes atteinte ou répétition détectée) et que l'utilisateur tape
    // un message texte à la place de cliquer dessus, ce message doit
    // repartir dans le MÊME contexte complet (tous les résultats d'outils
    // déjà obtenus), pas sur une conversation vierge reconstruite depuis
    // l'historique affiché -- c'est au modèle de décider quoi en faire
    // (continuer, s'arrêter, s'ajuster). Limité au cas simple (texte
    // seul, sans fichier joint) : reprendreAgent ne gère pas encore
    // l'upload de fichiers sur ce chemin, voir sa docstring.
    const dernierMessage = messages[messages.length - 1];
    if (!automatique && dernierMessage?.repriseDisponible && fichiers.length === 0 && textesColles.length === 0 && contexteAjoute.length === 0) {
      await reprendreAgent(messages.length - 1, texte);
      return;
    }

    // Demande de Bourama (2026-07-22) : proposer l'activation des
    // notifications push dès la première vraie action (envoyer un
    // message = utiliser l'IA), pas au chargement de la page -- voir
    // proposerNotificationsPushUneFois pour le garde-fou "une seule
    // fois par appareil, jamais si déjà répondu avant".
    if (!automatique) proposerNotificationsPushUneFois(activerNotificationsPush);

    // Les éléments de ce message ; une question renvoyée reprend les siens.
    const contexteEffectif = contexteAjoute.length > 0 ? contexteAjoute : questionRenvoyee?.contexteAjoute ?? [];
    const modeleEffectif = modeleQuestion ?? questionRenvoyee?.modeleQuestion ?? null;
    // Recherche approfondie : elle reste sur la question (bulle, historique) comme le modèle du "@", et une
    // question renvoyée la reprend.
    const approfondieEffective = rechercheApprofondie || questionRenvoyee?.rechercheApprofondie === true;
    const messageUtilisateur: MessageAffiche = {
      id: null,
      role: "user",
      content: texte,
      contexteAjoute: contexteEffectif.length > 0 ? contexteEffectif : undefined,
      modeleQuestion: modeleEffectif ?? undefined,
      rechercheApprofondie: approfondieEffective || undefined,
      created_at: new Date().toISOString(),
      automatique: automatique || undefined,
      // Le texte collé reste visible dans le message après l'envoi, comme une
      // pièce jointe de type "texte" (ligne défilable, ouverture en lecture
      // seule), au lieu de disparaître une fois parti avec le message.
      piecesJointes:
        fichiers.length || textesColles.length
          ? [
              ...fichiers.map((f) => ({ nom: f.name, type: typeDeFichier(f), previewUrl: adresseLocaleDe(f) })),
              ...textesColles.map((contenu) => ({
                nom: "Texte collé",
                type: "texte" as const,
                contenu,
                langage: detecterLangageCode(contenu),
              })),
            ]
          : questionRenvoyee?.piecesJointes ?? null,
    };
    // Ajouté 15/09/2026 (demande Bourama) : avant, seul le texte final
    // (role/content) partait au backend -- tout résultat d'outil obtenu à
    // un tour précédent (bibliothèque, skill, recherche web...) restait
    // affiché à l'écran mais devenait invisible pour le modèle dès le
    // message suivant. `outilsResultats` porte déjà cette donnée (en
    // direct ET rechargé depuis meta.outils, voir BulleMessage.tsx) --
    // simplifié ici aux seuls champs utiles au modèle (nomOutil/
    // nomLisible/resultat, sans sources/images qui ne servent qu'à
    // l'affichage). Voir core/historique_outils.py côté backend pour la
    // réinjection effective.
    const historiquePourApi = messages.filter(garderDansHistorique).map((m) => ({
      role: m.role,
      content: m.contenuEnvoye ?? m.content,
      outils: outilsPourHistorique(m),
    }));

    // L'éditeur ne dépend plus du WebSocket pour être visible par le modèle
    // sur CE tour. On capture son état exact juste avant l'appel HTTP ;
    // ainsi une reconnexion du canal, un délai de synchronisation ou sa
    // fermeture ne peut plus faire perdre l'éditeur au modèle.
    const etatEditeurPourChat = obtenirLectureEditeurPourChat();

    // Corrige un bug signalé par Bourama le 18/09/2026 : "Historique" ne
    // montrait une nouvelle conversation qu'après rechargement de la page
    // (liste chargée une seule fois, voir lib/contexteChat.tsx). `messages`
    // vide ici = c'est le tout premier message de cette conversation ->
    // même règle de titre que côté serveur (api/historique.py,
    // LONGUEUR_MAX_TITRE = 42), pour que le titre affiché tout de suite
    // soit identique à celui qu'un rechargement afficherait.
    if (messages.length === 0 && !automatique) {
      const LONGUEUR_MAX_TITRE = 42;
      const brut = texte.trim();
      const titre =
        brut.length > LONGUEUR_MAX_TITRE ? brut.slice(0, LONGUEUR_MAX_TITRE).trimEnd() + "…" : brut || "Conversation sans titre";
      onNouvelleConversationDemarree?.({ conversationId, titre });
    }

    // Si on arrive ici, soit il n'y avait pas d'état de reprise en
    // attente, soit on est dans le cas de secours (fichier joint,
    // intercepté plus haut) qui bypass le contexte enrichi -- dans les
    // deux cas, on nettoie les éventuels vieux boutons Continuer/Réessayer
    // restants pour ne pas laisser un bouton obsolète affiché.
    // Versions navigables (20/09/2026) : parent_id du NOUVEAU tour = id du
    // dernier message actuellement affiché (avant l'ajout ci-dessous),
    // capturé maintenant car `messages` va changer juste en dessous.
    // Dernier message reellement enregistre : une reponse en echec n'a pas
    // d'id, et y rattacher la suite en ferait une racine orpheline.
    const parentIdPourEnvoi = dernierIdEnregistre(messages);
    majMessages((prec) => [
      ...prec.map((m) =>
        m.repriseDisponible || m.interrompue || m.erreurTour ? { ...m, repriseDisponible: null, interrompue: false, erreurTour: null } : m
      ),
      messageUtilisateur,
      { id: null, role: "assistant", content: "", segments: [] },
    ]);
    reinitialiserAffichageControle();
    setGenEnCours(true);
    setStatuts([]);
    textesTermineRef.current.clear();
    setRaisonnementEnCours(false);
    setConfirmation(null);

    // Upload/traitement des fichiers AVANT le message texte, EN PARALLÈLE
    // (17/08, demande Bourama : "permet l'upload de plusieurs fichiers" --
    // jusque-là un seul fichier possible par message) :
    // - image -> /api/chat a besoin de l'URL finale dans image_url/
    //   image_urls (voir api/chat.py + core/main.py:chat(), branche
    //   image_url -- routage direct vers Gemini, seul modèle multimodal
    //   de la cascade).
    // - PDF/Word/Excel -> texte extrait côté backend (voir
    //   api/uploads.py:uploader_document_chat) et injecté APRÈS le texte
    //   de l'étudiant, jamais à la place -- le cascade Groq habituel le
    //   traite comme du texte normal, aucun changement de modèle requis.
    // - vidéo et audio (26/10/2026) -> pas lus à l'envoi : seul un bloc avec
    //   leurs informations et leur lien réel est ajouté, le modèle décide de
    //   les lire avec l'outil lire_media_conversation (voir
    //   api/uploads.py:uploader_media_chat).
    //
    // Chaque fichier est indépendant (Promise.allSettled, pas Promise.all) :
    // demande explicite de Bourama, "les autres partent, erreur juste pour
    // celui qui échoue" -- un PDF scanné sans texte, par exemple, ne doit
    // plus faire échouer tout le message si une image valide l'accompagne.
    const imageUrls: string[] = [];
    let texteEnrichi = texte + textesColles.map((contenu) => `\n\n[Texte collé joint]\n${contenu}`).join("");
    if (questionRenvoyee) texteEnrichi += blocsJoints(questionRenvoyee);

    if (fichiers.length) {
      // Envoi et préparation de chaque fichier : lib/preparerPiecesJointes.ts (partagé
      // avec le canal en direct). Les commentaires détaillés sont restés là bas.
      const resultats = await traiterFichiersJoints(fichiers);

      const echecs: { nom: string; typeFichier: "image" | "document" | "video" | "audio" | "zip"; detail: string }[] = [];
      resultats.forEach((resultat, index) => {
        const fichier = fichiers[index];
        if (resultat.status === "fulfilled") {
          texteEnrichi += resultat.value.texteBloc;
          if (resultat.value.imageUrl) imageUrls.push(resultat.value.imageUrl);
        } else {
          // Même correction que pour la dictée vocale (2026-07-20) : le
          // message générique masquait la vraie cause (format refusé,
          // fichier trop lourd, erreur serveur précise...) derrière un seul
          // texte, impossible à diagnostiquer depuis le retour utilisateur.
          echecs.push({ nom: fichier.name, typeFichier: typeDeFichier(fichier), detail: messageErreur(resultat.reason) || "erreur inconnue" });
        }
      });

      if (echecs.length) {
        // Marque en erreur, dans la bulle utilisateur déjà affichée, juste
        // les pièces jointes qui ont échoué -- les autres gardent leur
        // aperçu normal, rien n'est retiré silencieusement.
        majMessages((prec) =>
          prec.map((m) =>
            m === messageUtilisateur
              ? {
                  ...m,
                  piecesJointes:
                    m.piecesJointes?.map((p) => {
                      const echec = echecs.find((e) => e.nom === p.nom);
                      return echec ? { ...p, erreur: echec.detail } : p;
                    }) ?? null,
                }
              : m
          )
        );
      }

      if (echecs.length === fichiers.length && !texte.trim() && textesColles.length === 0) {
        // Cas limite : absolument aucun fichier n'a pu être traité, et pas
        // de texte à côté pour porter le message quand même -- rien
        // d'utile à envoyer au modèle.
        majMessages((prec) => {
          const copie = [...prec];
          copie[copie.length - 1] = {
            ...copie[copie.length - 1],
            content: "Aucun des fichiers joints n'a pu être traité, réessaie.",
          };
          return copie;
        });
        setGenEnCours(false);
        return;
      }
    }

    // Le texte parti au serveur (avec les blocs des pièces jointes : nom, lien réel)
    // est gardé sur le message, à côté de son texte affiché. C'est lui qui refait
    // l'historique des tours suivants, identique à ce qui est enregistré en base :
    // sans ça le modèle ne retrouvait plus le document dès le message d'après.
    // Repéré par sa position (le message de la personne est juste avant la réponse
    // vide), car l'objet a pu être remplacé plus haut par une copie.
    texteEnrichi = avecBlocContexte(texteEnrichi, contexteEffectif, modeleEffectif, approfondieEffective);

    if (texteEnrichi !== texte) {
      majMessages((prec) => {
        const indexMessage = prec.length - 2;
        if (indexMessage < 0 || prec[indexMessage].role !== "user") return prec;
        const copie = [...prec];
        copie[indexMessage] = { ...copie[indexMessage], contenuEnvoye: texteEnrichi };
        return copie;
      });
    }

    // Les messages automatiques (fin d'un minuteur) sont suivis eux aussi :
    // sans ça, la réponse de Classinus s'écrivait dans le chat mais la voix
    // ne la lisait jamais. Voix éteinte, annoncerReponse ne fait rien.
    if (!voixEnCoursRef.current) {
      texteTourVoixRef.current = "";
      positionVoixRef.current = 0;
      tourEcritSuiviRef.current = true;
    }

    const controleur = ouvrirControleurTour(controleurAbandonRef);
    try {
      await lireFluxChat(
        {
          erreurs_typees: true,
          message: texteEnrichi,
          agent_id: agentId,
          historique: historiquePourApi,
          conversation_id: conversationId,
          parent_id: parentIdPourEnvoi,
          longueur_reponse: longueur,
          image_url: null,
          image_urls: imageUrls.length ? imageUrls : null,
          // Contexte de sélection de l'atelier vidéo. Aucun chemin de fichier
          // n'est accepté ici : l'API résout la source par identifiant opaque,
          // utilisateur connecté et conversation.
          contexte_video: contexteVideo ?? null,
          ...(contexteEffectif.length > 0 ? { contexte_ajoute: versPayloadContexte(contexteEffectif) } : {}),
          localisation,
          // Fuseau du navigateur, pas une valeur figée côté code -- voir
          // core/main.py:chat(), paramètre fuseau_horaire.
          fuseau_horaire: Intl.DateTimeFormat().resolvedOptions().timeZone,
          // outil_force / ignorer_suggestion_outils : toujours []/false
          // pour clovis (2026-08-20, nettoyage) -- le menu manuel Outils
          // et le bouton "Aucun" ont été retirés du frontend (morts
          // depuis le kill-switch AFFICHER_BOUTON_OUTILS du 13/08 et le
          // passage de l'agent clovis en routeur_outils_auto=true côté
          // backend). Champs gardés car l'API core/mcp_tools.py:
          // lister_tous_les_outils les attend toujours pour d'autres
          // agents (ex. nucleos) qui utilisent un autre frontend.
          outil_force: [],
          ignorer_suggestion_outils: false,
          // Bouton "Sans enseignant" (06/08/2026, demande Bourama) --
          // uniquement pour les agents à contenu dynamique par matière
          // (Classinus) : force le prompt généraliste pour CE message
          // précis, sans passer par le routeur de matière ni utiliser le
          // contenu d'aucun enseignant, même si l'étudiant a des
          // matières débloquées. Voir core/contenu_dynamique_matiere.py.
          sans_enseignant: sansEnseignant,
          // Forcer une recherche web (07/12/2026) : le serveur lance lui même la recherche avant
          // la réponse. Sans ce champ, le bouton n'avait aucun effet.
          recherche_forcee: rechercheForcee,
          // Recherche approfondie (17/12/2026) : le serveur vérifie le quota du mois avant de lancer le tour.
          recherche_approfondie: approfondieEffective || undefined,
          // Appli installée (04/09/2026) -- voir prop `natif` ci-dessus.
          natif,
          // Canal en direct (19/09/2026) -- voir ctxCanalEnDirect
          // ci-dessus : force les outils de clic côté backend tant que
          // le canal est actif, sur ce message comme sur tous les
          // autres pendant ce temps.
          canal_en_direct: canalEnDirectActif,
          ...(clientTourRef.current ? { client: clientTourRef.current } : {}),
          // Source de vérité pour l'éditeur pendant CE tour. Le WebSocket
          // reste utilisé pour les actions interactives, mais n'est plus
          // requis pour que le modèle voie le code courant.
          etat_editeur: etatEditeurPourChat,
          // Minuteurs du chat (20/09/2026) : voir le paramètre `automatique`
          // de envoyerMessage, et message_automatique dans api/chat.py.
          message_automatique: automatique,
          // Selecteur de modele premium (02/08/2026) -- null tant que
          // l'agent n'a rien debloque ou que l'utilisateur n'a pas
          // change le defaut, voir modeleSelectionne plus haut. Revalide
          // cote backend avant d'etre honore (api/chat.py:_resoudre_modele_force).
          modele: modeleEffectif?.modele_id ?? modeleActifProchainMessage() ?? modeleSelectionne,
          // Reglage Effort (04/10/2026) : effort de reflexion de DeepSeek, lu au
          // moment de l'envoi. Revalide cote backend (none, low, high, max).
          effort_reflexion: lireReglagesProchainMessage().effort,
        },
        (evenement) => traiterEvenement(evenement),
        controleur.signal
      );
      if (tourEcritSuiviRef.current && !demontageDemande(controleur.signal)) voixDirecte?.annoncerReponse(conversationId, texteTourVoixRef.current.slice(positionVoixRef.current));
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
      setGenEnCours(false);
      if (tourEcritSuiviRef.current) {
        tourEcritSuiviRef.current = false;
        texteTourVoixRef.current = "";
        positionVoixRef.current = 0;
      }
      // Correctif 12/09/2026 (voir appliquerEvenementOutil, cas
      // "raisonnement") : si le tout dernier événement de la génération
      // était un raisonnement mis en file (texte précédent encore en
      // cours d'affichage), rien d'autre ne remet ce flag à false --
      // sans ce filet, la bulle resterait bloquée sur "en train de
      // réfléchir" indéfiniment.
      setRaisonnementEnCours(false);
    }
  }

  // Chantier "versions navigables" (20/09/2026, demande Bourama : tout en
  // une fois, réessayer/modifier partout dans la conversation, versions
  // persistées). Réécrit entièrement le 20/09 : au lieu de tronquer
  // `messages` et de perdre l'ancienne réponse, on la range dans
  // `versions` (voir MessageAffiche.versions) avant de lancer la
  // nouvelle. Court-circuite envoyerMessage (trop de logique fichiers/
  // enrichissement hors sujet ici) au profit d'un appel direct à
  // appelerApiStream, même structure que les 3 sites d'envoyerMessage.tsx.
  async function regenererDepuis(index: number) {
    if (!(await arreterTourAvantNouveau())) return;
    // Lu après l'arrêt : la liste connaît alors l'ancienne réponse telle qu'elle a été laissée.
    const messages = messagesRef.current;
    let messageUtilisateur = messages[index - 1];
    const ancienneReponse = messages[index];
    if (!messageUtilisateur || !ancienneReponse) return;
    // Sinon la question serait renvoyée comme un nouvel envoi et apparaîtrait deux fois.
    if (messageUtilisateur.id == null && conversationId) {
      const id = await idQuestionEnregistree(messageUtilisateur.contenuEnvoye ?? messageUtilisateur.content);
      if (id !== null) messageUtilisateur = { ...messageUtilisateur, id };
    }
    // La question n'a pas d'id quand la tentative d'avant a echoue avant
    // de tout enregistrer : on la renvoie alors comme un envoi normal (le
    // serveur l'enregistre), rattachee au dernier message qui existe vraiment.
    const questionEnregistree = messageUtilisateur.id !== null && messageUtilisateur.id !== undefined;
    const parentIdPourApi = questionEnregistree
      ? messageUtilisateur.id
      : dernierIdEnregistre(messages.slice(0, index - 1));
    const versionsExistantes = versionsExistantesPour(ancienneReponse, messages.slice(index + 1));
    const nouvelIndex = versionsExistantes.length;
    const historiquePourApi = messages.slice(0, index - 1).filter(garderDansHistorique).map((m) => ({
      role: m.role,
      content: m.contenuEnvoye ?? m.content,
      outils: outilsPourHistorique(m),
    }));

    majMessages((prec) => [
      ...prec.slice(0, index - 1),
      { ...prec[index - 1], id: messageUtilisateur.id },
      {
        id: null,
        role: "assistant",
        content: "",
        segments: [],
        versions: [...versionsExistantes, { message: { id: null, role: "assistant", content: "", segments: [] }, suite: [] }],
        versionActive: nouvelIndex,
      },
    ]);
    reinitialiserAffichageControle();
    setGenEnCours(true);

    const controleur = ouvrirControleurTour(controleurAbandonRef);
    try {
      await lireFluxChat(
        {
          erreurs_typees: true,
          message: messageUtilisateur.contenuEnvoye ?? messageUtilisateur.content,
          agent_id: agentId,
          historique: historiquePourApi,
          conversation_id: conversationId,
          parent_id: parentIdPourApi,
          regenerer: questionEnregistree,
          longueur_reponse: lireReglagesProchainMessage().longueur,
          sans_enseignant: false,
          // Champs ajoutés côté main pendant que cette branche vivait à part
          // (minuteurs, canal en direct, appli installée) : repris ici pour
          // qu'une régénération se comporte comme un envoi normal sur ces
          // trois points, au lieu de retomber silencieusement sur leurs
          // valeurs par défaut.
          natif,
          canal_en_direct: canalEnDirectActif,
          ...(clientTourRef.current ? { client: clientTourRef.current } : {}),
          message_automatique: messageUtilisateur.automatique === true,
          ...((messageUtilisateur.contexteAjoute ?? []).length
            ? { contexte_ajoute: versPayloadContexte((messageUtilisateur.contexteAjoute ?? [])) }
            : {}),
          ...(messageUtilisateur.rechercheApprofondie ? { recherche_approfondie: true } : {}),
          modele: messageUtilisateur.modeleQuestion?.modele_id ?? modeleActifProchainMessage() ?? modeleSelectionne,
          // Reglage Effort (04/10/2026) : meme principe que l'envoi principal plus haut.
          effort_reflexion: lireReglagesProchainMessage().effort,
        },
        (evenement) => traiterEvenement(evenement),
        controleur.signal
      );
      // La copie de cette version dans `versions` est prise au moment de
      // quitter la version (voir naviguerVersion), pas ici : le texte
      // s'affiche mot par mot et n'est pas encore complet a la fin du flux.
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
          const dernier = copie[copie.length - 1];
          copie[copie.length - 1] = {
            ...dernier,
            erreurTour: { code: codeDepuisException(e) },
            // La tentative echouee n'existe pas en base : elle ne reste pas
            // comptee comme une version (compteur et fleches).
            versions: dernier.versions?.filter((_, i) => i !== dernier.versionActive),
            versionActive: undefined,
          };
          return copie;
        });
      }
    } finally {
      fermerControleurTour(controleurAbandonRef, controleur);
      setGenEnCours(false);
      setRaisonnementEnCours(false);
    }
  }

  // Identifiant d'une question déjà enregistrée par le serveur mais que l'écran ne connaît pas
  // encore (réponse arrêtée avant la fin). null si introuvable ou hors ligne.
  async function idQuestionEnregistree(texte: string): Promise<number | null> {
    try {
      const lignes: { id: number; role: string; content: string }[] = await appelerApi(
        `/api/historique/${agentId}/conversations/${conversationId}`,
      );
      return [...lignes].reverse().find((l) => l.role === "user" && l.content.startsWith(texte))?.id ?? null;
    } catch {
      return null;
    }
  }

  // Même principe que regenererDepuis ci-dessus, côté message UTILISATEUR
  // cette fois : la branche point est le message édité lui-même (pas
  // celui d'après), et une nouvelle ligne "user" est bien créée cette
  // fois (pas de `regenerer: true`, voir core/main.py:chat()).
  async function editerMessage(index: number, nouveauTexte: string) {
    if (!(await arreterTourAvantNouveau())) return;
    // Lu après l'arrêt : la liste connaît alors l'ancienne réponse telle qu'elle a été laissée.
    const messages = messagesRef.current;
    let ancienMessage = messages[index];
    if (!ancienMessage) return;
    // Arrêtée avant d'avoir reçu son identifiant : la question est déjà enregistrée, on le relit,
    // sinon la nouvelle version ne prendrait pas sa place dans la discussion rouverte.
    if (ancienMessage.id == null && conversationId) {
      const id = await idQuestionEnregistree(ancienMessage.contenuEnvoye ?? ancienMessage.content);
      if (id !== null) ancienMessage = { ...ancienMessage, id };
    }
    const parentIdPourNouvelle = dernierIdEnregistre(messages.slice(0, index));
    // La suite complete (reponse et tout ce qui suit) est rangee avec l'ancienne
    // version de la question : en revenant dessus, sa reponse reapparait.
    const versionsExistantes = versionsExistantesPour(ancienMessage, messages.slice(index + 1));
    const nouvelIndex = versionsExistantes.length;
    const historiquePourApi = messages.slice(0, index).filter(garderDansHistorique).map((m) => ({
      role: m.role,
      content: m.contenuEnvoye ?? m.content,
      outils: outilsPourHistorique(m),
    }));
    // Seul le texte est modifiable : les pièces jointes de la question restent avec elle.
    const blocs = blocsJoints(ancienMessage);
    const texteEnvoye = avecBlocContexte(nouveauTexte + blocs, [], null, ancienMessage.rechercheApprofondie === true);
    const questionModifiee: MessageAffiche = {
      id: null,
      role: "user",
      content: nouveauTexte,
      contenuEnvoye: texteEnvoye !== nouveauTexte ? texteEnvoye : undefined,
      piecesJointes: ancienMessage.piecesJointes,
      contexteAjoute: ancienMessage.contexteAjoute,
      modeleQuestion: ancienMessage.modeleQuestion,
      rechercheApprofondie: ancienMessage.rechercheApprofondie,
    };

    majMessages((prec) => [
      ...prec.slice(0, index),
      {
        ...questionModifiee,
        versions: [...versionsExistantes, { message: questionModifiee, suite: [] }],
        versionActive: nouvelIndex,
      },
      { id: null, role: "assistant", content: "", segments: [] },
    ]);
    reinitialiserAffichageControle();
    setGenEnCours(true);

    const controleur = ouvrirControleurTour(controleurAbandonRef);
    try {
      await lireFluxChat(
        {
          erreurs_typees: true,
          message: texteEnvoye,
          agent_id: agentId,
          historique: historiquePourApi,
          conversation_id: conversationId,
          parent_id: parentIdPourNouvelle,
          // La nouvelle version prend la place de l'ancienne dans la discussion enregistrée.
          ...(ancienMessage.id != null ? { version_de: ancienMessage.id } : {}),
          longueur_reponse: lireReglagesProchainMessage().longueur,
          sans_enseignant: false,
          // Même raison que dans regenererDepuis ci-dessus.
          natif,
          canal_en_direct: canalEnDirectActif,
          ...(clientTourRef.current ? { client: clientTourRef.current } : {}),
          ...((ancienMessage.contexteAjoute ?? []).length
            ? { contexte_ajoute: versPayloadContexte((ancienMessage.contexteAjoute ?? [])) }
            : {}),
          ...(ancienMessage.rechercheApprofondie ? { recherche_approfondie: true } : {}),
          modele: ancienMessage.modeleQuestion?.modele_id ?? modeleActifProchainMessage() ?? modeleSelectionne,
          // Reglage Effort (04/10/2026) : meme principe que l'envoi principal plus haut.
          effort_reflexion: lireReglagesProchainMessage().effort,
        },
        (evenement) => traiterEvenement(evenement),
        controleur.signal
      );
      // La copie de cette version et de sa suite est prise au moment de
      // quitter la version (voir naviguerVersion), quand le texte est complet.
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
      setGenEnCours(false);
      setRaisonnementEnCours(false);
    }
  }

  // Flèches gauche/droite de BulleMessage.tsx (voir onNaviguerVersion) :
  // remplace `messages.slice(0, index)` + la version choisie + SA suite
  // stockée, ne touche jamais aux autres branches, ni aux versions
  // situées plus loin dans la conversation.
  function naviguerVersion(index: number, direction: -1 | 1) {
    // Seule une reponse que le modele est encore en train d'ecrire bloque la
    // navigation (les fleches sont alors grisees, voir navigationVersionsBloquee).
    // Des que la reponse est recue en entier, la navigation est immediate :
    // elle n'attend ni la fin de l'affichage mot par mot, ni l'enregistrement.
    if (genEnCours && !sauvegardeRecue) return;
    const message = messages[index];
    if (!message?.versions || message.versionActive === undefined) return;
    const idChoisi = message.versions[message.versionActive + direction]?.message.id;

    // Le texte encore en attente d'affichage est ecrit d'un coup, pour que la
    // version quittee soit rangee complete.
    viderToutImmediatement();

    majMessages((prec) => {
      const base = prec;
      const courant = base[index];
      if (!courant?.versions || courant.versionActive === undefined) return base;
      const nouvelIndex = courant.versionActive + direction;
      // Avant de quitter la version affichee, on range son etat reel (texte
      // complet, id, et tout ce qui a ete ecrit apres elle dans cette branche),
      // sinon elle reapparaitrait vide ou tronquee au retour.
      const versions = versionsAvecActiveMiseAJour(courant, base.slice(index + 1)) ?? courant.versions;
      const cible = versions[nouvelIndex];
      if (!cible) return base;
      return [
        ...base.slice(0, index),
        { ...cible.message, versions, versionActive: nouvelIndex },
        ...cible.suite,
      ];
    });
    // Retient ce choix cote serveur pour qu'un rechargement affiche la meme
    // version. Sans effet visible si ca echoue (invite, ou fil pas encore
    // enregistre) : l'affichage actuel ne depend pas de cette ecriture.
    if (idChoisi !== null && idChoisi !== undefined) {
      appelerApi(`/api/historique/${agentId}/conversations/${conversationId}/version-active`, {
        method: "POST",
        body: JSON.stringify({ message_id: idChoisi }),
      }).catch((erreurIgnoree) => { console.debug("ChatIA : erreur ignorée", erreurIgnoree); });
    }
  }

  function expliquerSelection(texteSelectionne: string) {
    // Signal non textuel (sélection de souris/tactile dans une réponse
    // assistant) converti en message texte classique -- pas de nouveau
    // champ backend, juste un prompt construit côté frontend.
    envoyerMessage(`Peux-tu expliquer ce passage : "${texteSelectionne}"`, lireReglagesProchainMessage().longueur, []);
  }

  // Ajouté 20/09/2026 (demande Bourama : "les boutons pour l'arrêter, là
  // il est ininterrompable", jusque-là aucun mécanisme n'existait du
  // tout, le bouton d'envoi se contentait de se désactiver pendant la
  // génération). Coupe la requête /api/chat en cours via l'AbortController
  // créé au démarrage de la génération (voir controleurAbandonRef,
  // reprendreAgent/envoyerMessage/repriseApresConfirmation plus haut).
  // Décision Bourama : le texte déjà affiché reste tel quel, il fait
  // partie de la conversation, on ne l'efface jamais, on marque juste
  // le message `interrompue: true` (voir le catch AbortError de chacune
  // des trois fonctions ci-dessus) pour afficher le bandeau "Réponse
  // interrompue" (BandeauReponseInterrompue.tsx). Rien à faire ici pour
  // CE marquage : .abort() déclenche l'AbortError qui, lui, s'en charge
  // dans le catch de la fonction en cours.
  //
  // 12/10/2026, demande Bourama (« arrêter c'est arrêter ») : couper la requête ne suffisait pas.
  // Le serveur reçoit maintenant la demande d'arrêt (outils et boucle d'agent), la voix et la
  // frappe du canal se coupent, et les outils encore « en cours » passent en « annulée » (leur
  // ligne ne doit pas continuer de tourner à l'écran).
  function arreterGeneration(): Promise<void> {
    const enAnglais = obtenirLocale() === "en";
    setStatuts((prec) =>
      prec.some((s) => s.etat === "en_cours")
        ? prec.map((s) =>
            s.etat === "en_cours"
              ? {
                  ...s,
                  // Une phrase écrite par l'IA reste telle quelle (« annulée » collé derrière
                  // ferait une phrase bancale, et l'icône suffit à montrer l'arrêt).
                  texte: s.libelleIa ? s.texte.replace(/(\.{3}|…)$/, "").trim() : `${(s.nomLisible || s.texte.replace(/\.{3}$/, "")).trim()} ${enAnglais ? "canceled" : "annulée"}`,
                  etat: "annule" as EtatStatut,
                }
              : s
          )
        : prec
    );
    // Pas de génération en cours : rien à attendre, on arrête seulement ce qui tourne à côté.
    if (!controleurAbandonRef.current || arretDemandeeRef.current) {
      return arreterToutLocalEtServeur(conversationId);
    }
    // Retour immédiat : le message passe en « interrompue » tout de suite, même si le serveur met
    // un instant à fermer le flux (voir lireFluxChat).
    arretDemandeeRef.current = true;
    setArretEnCours(true);
    majMessages((prec) => {
      const copie = [...prec];
      const dernier = copie.length - 1;
      if (dernier >= 0 && copie[dernier].role === "assistant") copie[dernier] = { ...copie[dernier], interrompue: true };
      return copie;
    });
    const demande = arreterToutLocalEtServeur(conversationId);
    delaiArretRef.current = setTimeout(() => controleurAbandonRef.current?.abort(), DELAI_ATTENTE_ARRET_MS);
    return demande;
  }

  // Le travail continue sur le serveur quand on quitte la conversation (28/10/2026, demande de
  // Bourama : changer de conversation ou recharger ne doit plus tout arrêter). Ici on coupe
  // seulement la lecture locale, avec une raison qui la distingue d'un arrêt voulu : aucun
  // bandeau « interrompue », et le serveur n'est pas prévenu.
  useEffect(
    () => () => {
      controleurAbandonRef.current?.abort(RAISON_DEMONTAGE);
    },
    []
  );

  // Dernier état des messages, lu par le rattachement ci dessous sans le rejouer à chaque rendu.
  const messagesRef = useRef(messages);
  messagesRef.current = messages;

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
          <SelecteurModeleHaut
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
          (pleinEcran && !enteteReservee ? " pt-[calc(var(--safe-top)+var(--dj-hamburger-espace))]" : "") +
          // PC (15/12/2026) : la colonne du chat remonte sous l'entête translucide, la marge du haut
          // remet l'écran d'accueil à la place qu'il avait quand l'entête était une ligne à part.
          (pleinEcran && enteteReservee ? " pt-[var(--dj-entete-chat-pc)]" : "")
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
            <SelecteurModeleHaut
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
            <BarreDeSaisie
              onEnvoyer={envoyerMessage}
              desactive={genEnCours || affichageEnCours || accesBloqueMineur}
              genererEnCours={genEnCours}
              onArreter={arreterGeneration}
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
          <SelecteurModeleHaut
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
          <BarreDeSaisie
            onEnvoyer={envoyerMessage}
            desactive={genEnCours || affichageEnCours || accesBloqueMineur}
            genererEnCours={genEnCours}
            onArreter={arreterGeneration}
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
