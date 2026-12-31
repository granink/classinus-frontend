"use client";

import { CompteurVersions } from "@/components/chat/CompteurVersions";
import { type RessourceUi } from "@/lib/mcpUi";
import { IconeFournisseur } from "./IconeFournisseur";
import { cleElementContexte } from "@/lib/contexteAjoute";
import { IconeElement } from "./contexte/IconeElement";
import { elementContexteOuvrable, ouvrirElementContexte } from "@/lib/ouvertureContexte";
import {
  useEffect,
  useRef,
  useState,
  useMemo,
  useCallback,
  ReactNode,
  memo,
  useContext,
} from "react";
import ReactMarkdown from "react-markdown";
import {
  Copy,
  RotateCw,
  Pencil,
  Volume2,
  ThumbsUp,
  ThumbsDown,
  Check,
  MessageSquareQuote,
  AlertTriangle,
} from "lucide-react";
import { formaterHeure } from "@/lib/formatageHeure";
import { useRevelationContinue } from "@/lib/useRevelationContinue";
import { MenuSignalementCorrection, type ChoixSignalement } from "./MenuSignalementCorrection";
import { IndicateurReflexion } from "@/components/IndicateurReflexion";
import { LigneCubeAttente } from "@/components/chat/CubeAttente";
import { estOutilDeRecherche } from "@/lib/outils";
import { compterBlocsQuestion, composerReponsesGroupees, type EntreeReponseGroupee } from "@/lib/questionsGroupees";
import { TEXTES_QUESTION } from "@/lib/textesQuestionRiche";
import { TEXTES_PANNEAUX_CONTEXTE } from "@/lib/textesPanneauxContexte";
import { IconeLongueVue } from "@/components/icons/IconeLongueVue";
import { useLocale } from "@/lib/i18n/useLocale";
import { VisionneuseImage } from "./VisionneuseImage";
import { LigneApercuPieces, type PieceApercu } from "./LigneApercuPieces";
import { FenetreTexteColle } from "./FenetreTexteColle";
import { FenetreMedia } from "./FenetreMedia";
import { ouvrirDansLecteur } from "@/lib/lecteurLateral";
import { infosFichierJoint } from "./typeMimePieceJointe";
import { RaisonnementBulle } from "./RaisonnementBulle";
import { BoutonSourcesTour } from "./BoutonSourcesTour";
import { RangeeSourcesRecherche } from "./RangeeSourcesRecherche";
import { SignatureModele, type ModeleReponse } from "./SignatureModele";
import { ReponsesModeles } from "./ReponsesModeles";
import { SuggestionsSuivi } from "./SuggestionsSuivi";
import { extraireSuggestionsSuivi, retirerBlocSuivi } from "@/lib/suggestionsSuivi";
import { OutilResultatBulle, OutilEnCours } from "./OutilResultatBulle";
import { CarteDocumentLong } from "./CarteDocumentLong";
import { identifiantsDocumentsLongs } from "@/lib/documentsLongs";
import { ouvrirPosition } from "./visionneurPositionEvenement";
import { COMPOSANTS_MARKDOWN, ContexteRenduBulle, type EtatRenduBulle } from "./composantsMarkdownRiches";
import { ContexteSourcesConversation, sourcesPourMarqueurs } from "./ContexteSourcesConversation";
import { besoinGreffonsRehype, useGreffonsRehypeMessage } from "./pluginsRehypeMessage";
import { normaliserCitations } from "./citations";
import { completerMarques } from "@/lib/versionsDocument";
import { lotsDuTexte } from "@/lib/cartesVersions";
import { CartesVersions } from "./CartesVersions";
import { ContexteCartesVersions } from "./contexteCartesVersions";
import { resultatsDuMessage } from "./resultatsDuMessage";
import { Skeleton } from "../Skeleton";
import { type MessageAffiche, type SegmentMessage } from "./typesMessage";
import {
  nettoyerMarkdownPourLecture,
  masquerFinLienIncomplet,
  PLUGINS_REMARK,
  transformerAdresse,
  normaliserLatex,
} from "./texteMessage";

export { PLUGINS_REMARK, transformerAdresse, texteBrut, normaliserLatex, masquerFinLienIncomplet } from "./texteMessage";
export type { MessageAffiche, VersionAlternative, SegmentMessage } from "./typesMessage";
export { nettoyerMessageHistorique, construireMessagesDepuisHistorique } from "./historiqueMessages";
export type { LigneHistorique } from "./historiqueMessages";

// - heure affichée sous le message UTILISATEUR uniquement
// - boutons différents selon le rôle
function BulleMessageInterne({
  message,
  modeleReponse,
  onRegenerer,
  onEditer,
  onLike,
  onDislike,
  onSignalerCorrection,
  onExpliquerSelection,
  nomAgent,
  enAttente,
  estEnCoursDeGeneration,
  travailEnCours,
  attenteAutorisation,
  raisonnement,
  raisonnementEnCours,
  outilsResultats,
  // Outils encore en train de s'exécuter pour CE message précis
  // (15/09/2026, chantier "ligne connectrice") -- transmis UNIQUEMENT
  // pour le dernier message assistant en cours de génération (voir
  // ChatIA.tsx), jamais persisté sur le message lui-même (contrairement à
  // outilsResultats/segments) puisqu'un outil "en cours" n'a par
  // définition pas encore de résultat à sauvegarder.
  outilsEnCours,
  conversationId,
  onRepondreQuestion,
  questionDejaRepondue,
  declencherEdition,
  onNaviguerVersion,
  navigationVersionsBloquee,
  versionsReponseSurQuestion,
  onNaviguerVersionReponse,
  masquerCompteurVersions,
  modelesConnus = [],
  onChoisirReponse,
  peutSuggererSuivi,
  onChoisirSuggestion,
}: {
  message: MessageAffiche;
  modeleReponse?: ModeleReponse;
  onRegenerer?: () => void;
  onEditer?: (nouveauTexte: string) => void;
  // Ajouté 20/09/2026 (chantier "versions navigables") : appelé avec
  // -1 (précédente) ou +1 (suivante) quand l'étudiant clique une des
  // deux flèches, rendu uniquement si message.versions a plus d'une
  // entrée (voir MessageAffiche.versions). ChatIA.tsx:naviguerVersion
  // fait le remplacement réel dans le tableau `messages`.
  onNaviguerVersion?: (direction: -1 | 1) => void;
  // Vrai uniquement tant que le modele ecrit encore une reponse qui n'est pas
  // recue en entier : les fleches sont alors grisees. Faux des que la reponse
  // est complete, la navigation est immediate (voir ChatIA.tsx:naviguerVersion).
  navigationVersionsBloquee?: boolean;
  // 15/12/2026, demande de Bourama : un "Renvoyer" ou une modification est une version de la QUESTION,
  // le compteur ne doit donc jamais apparaitre sous la reponse de l'assistant. Sous une question, ces
  // deux props portent le compteur des versions de la reponse qui la suit (les fleches agissent sur
  // cette reponse). `masquerCompteurVersions` retire le compteur sous la reponse, ChatIA.tsx le calcule.
  versionsReponseSurQuestion?: { actif: number; total: number };
  onNaviguerVersionReponse?: (direction: -1 | 1) => void;
  masquerCompteurVersions?: boolean;
  // Comparaison de modèles : les noms des ronds et le clic sur l'un d'eux.
  modelesConnus?: readonly ModeleReponse[];
  onChoisirReponse?: (index: number) => void;
  // 05/12/2026 : vrai seulement pour la DERNIERE reponse d'un tour termine (calcule dans ChatIA.tsx).
  // Les questions de suite du bloc ```suivi sont alors affichees sous la reponse ; sinon le bloc reste invisible.
  peutSuggererSuivi?: boolean;
  // Un clic sur une suggestion envoie la question.
  onChoisirSuggestion?: (question: string) => void;
  // Ajouté 20/09/2026 (demande Bourama, bouton "Modifier" du bandeau
  // "Réponse interrompue" sur le message ASSISTANT suivant, voir
  // BandeauReponseInterrompue.tsx et ChatIA.tsx:modifierApresInterruption)
  // : déclencheur externe pour ouvrir le mode édition de CE message
  // utilisateur précis, depuis un composant frère (donc en dehors de ce
  // composant-ci, qui gère enEdition en state local). Un simple booléen
  // ne suffit pas, deux clics de suite sur "Modifier" avec le même
  // index ne redéclencheraient rien puisque la prop resterait à `true`
  // sans jamais redevenir `false` entre les deux, donc un NOMBRE qui
  // change à chaque demande (peu importe sa valeur), comparé à la
  // dernière valeur traitée dans un ref ci-dessous.
  declencherEdition?: number;
  onLike?: () => void;
  onDislike?: () => void;
  // Refonte du 10/09/2026 : undefined tant que le message n'a pas d'id
  // persisté (même garde que onLike/onDislike côté ChatIA.tsx), le
  // détail de ce qui est partagé vient DU CHOIX fait dans
  // MenuSignalementCorrection.
  onSignalerCorrection?: (choix: ChoixSignalement) => Promise<void>;
  onExpliquerSelection?: (texteSelectionne: string) => void;
  // Ajouté 24/07 (retour Bourama : la bulle "réfléchit"/le raisonnement
  // apparaissaient trop loin du message, comme un bloc séparé en bas de
  // la liste au lieu d'être rattachés à CE message assistant précis).
  // raisonnement/outilsResultats viennent directement du message concerné
  // (persistent pour tous les messages, pas seulement le dernier -- voir
  // MessageAffiche) ; raisonnementEnCours reste le seul flag transitoire,
  // vrai uniquement pour le dernier message en cours de génération.
  nomAgent?: string;
  enAttente?: boolean;
  // Ajouté (demande Bourama) : vrai uniquement pour le dernier message
  // assistant pendant que son affichage (voir ChatIA.tsx : buffer +
  // ticker mot par mot, affichageEnCours) est encore en train de
  // rattraper le texte déjà reçu. Sert à masquer la fin d'un lien encore
  // incomplet (masquerFinLienIncomplet) UNIQUEMENT pour ce message.
  estEnCoursDeGeneration?: boolean;
  // Vrai tant que la réponse de ce message n'est pas finie, y compris entre deux outils ou
  // pendant une confirmation (26/11/2026). Pilote la ligne des outils, voir OutilResultatBulle.tsx.
  travailEnCours?: boolean;
  /** Une carte d'autorisation attend la réponse de l'utilisateur : rien ne se cherche. */
  attenteAutorisation?: boolean;
  raisonnement?: string;
  raisonnementEnCours?: boolean;
  outilsResultats?: { nomOutil: string; nomLisible: string; resultat: string; arguments?: string; argumentsAffiches?: string; resultatComplet?: string; resultatTaille?: number; action?: string; domaines?: string[]; langage?: string; idAppel?: string; texteTermine?: string; sources?: { numero: number; titre: string; url: string; extrait?: string; url_extrait?: string; reperage?: string; position_type?: "page" | "timestamp"; position_valeur?: number; type_mime?: string | null }[]; images?: { titre: string; url: string; miniature: string; credit?: string | null }[]; videos?: { titre: string; url: string; miniature?: string | null; chaine?: string | null; duree?: string | null; id_video?: string | null }[]; ressourcesUi?: RessourceUi[] }[];
  outilsEnCours?: OutilEnCours[];
  // Persona pédagogique / jonction "QCM complet" (14/09/2026) : transmis
  // tel quel à QCMInteractif (voir le case "qcm" du switch plus bas) --
  // best-effort, aucun de ces deux blocs ne dépend de sa présence pour
  // s'afficher correctement.
  conversationId?: string;
  // Lot 3 (chantier "question riche dans le chat", voir
  // specs-question-riche.md) : branchés uniquement pour le bloc
  // ```question``` (case "question" plus bas), transmis tels quels à
  // QuestionInteractive. onRepondreQuestion envoie la réponse choisie
  // comme un vrai message (ChatIA.tsx/envoyerMessage) ;
  // questionDejaRepondue verrouille l'affichage si l'historique montre
  // qu'un message utilisateur répond déjà à ce message-ci.
  onRepondreQuestion?: (texteFinal: string) => void;
  questionDejaRepondue?: boolean;
}) {
  const [copie, setCopie] = useState(false);
  const [pieceJointeOuverteIndex, setPieceJointeOuverteIndex] = useState<number | null>(null);
  const [texteColleOuvertIndex, setTexteColleOuvertIndex] = useState<number | null>(null);
  const [mediaOuvertIndex, setMediaOuvertIndex] = useState<number | null>(null);
  const [enEdition, setEnEdition] = useState(false);
  // Voir le commentaire sur la prop declencherEdition plus haut : ce ref
  // garde la dernière valeur déjà traitée pour ignorer les re-rendus où
  // la prop n'a pas changé (elle est recréée à chaque rendu de ChatIA.tsx
  // pour les AUTRES messages, mais garde la même valeur tant que ce
  // message précis n'est pas visé).
  const declencherEditionTraiteRef = useRef<number | undefined>(undefined);
  useEffect(() => {
    if (declencherEdition !== undefined && declencherEdition !== declencherEditionTraiteRef.current) {
      declencherEditionTraiteRef.current = declencherEdition;
      setEnEdition(true);
    }
  }, [declencherEdition]);

  // Citations inline dans le texte (26/08, demande Bourama : les sources
  // doivent apparaître à la fois AU FIL DU TEXTE, là où le modèle les
  // utilise, ET dans la liste complète en bas -- pas l'un OU l'autre).
  // Chaque source porte son propre `numero` (attribué une fois pour
  // toutes côté backend, voir core/main.py) : le modèle est instruit de
  // placer un marqueur [[n]] dans sa propre réponse -- voir
  // normaliserCitations plus haut et a() plus bas, qui résolvent
  // "citation:n" contre cette liste PAR NUMÉRO (pas par position) pour
  // ouvrir la bonne source au clic, sans jamais afficher le gros aperçu
  // LinkPreview réservé aux vrais liens externes.
  const sourcesAplaties = useMemo(() => {
    const toutes: {
      numero: number;
      titre: string;
      url: string;
      extrait?: string;
      url_extrait?: string;
      reperage?: string;
      position_type?: "page" | "timestamp";
      position_valeur?: number;
      type_mime?: string | null;
    }[] = [];
    for (const r of outilsResultats ?? []) {
      for (const s of r.sources ?? []) toutes.push(s);
    }
    return toutes;
  }, [outilsResultats]);
  // Les marqueurs [[n]] de ce message peuvent aussi désigner des sources trouvées dans un
  // message précédent (numérotation sur toute la conversation).
  const sourcesConversation = useContext(ContexteSourcesConversation);
  const sourcesDesMarqueurs = useMemo(
    () => sourcesPourMarqueurs(sourcesAplaties, sourcesConversation),
    [sourcesAplaties, sourcesConversation],
  );
  // Marques des liens perdues par le modèle (choix de version, couleurs), reprises des résultats d'outils.
  const { segments: segmentsDuMessage } = message;
  const resultats = useMemo(
    () => resultatsDuMessage({ segments: segmentsDuMessage, outilsResultats }),
    [segmentsDuMessage, outilsResultats],
  );
  const avecMarques = (texte: string) => completerMarques(texte, resultats);
  // Versions au choix d'un document : montrées en cartes côte à côte une fois la réponse écrite.
  const lotsVersions =
    message.role === "user" || travailEnCours
      ? []
      : lotsDuTexte(
          avecMarques(
            segmentsDuMessage?.length
              ? segmentsDuMessage.map((segment) => (segment.type === "texte" ? segment.texte : "")).join("\n")
              : message.content,
          ),
        );
  const lotsEnCartes = new Set(lotsVersions.map((l) => l.lot));
  const documentsLongs = useMemo(
    () => identifiantsDocumentsLongs([
      ...(segmentsDuMessage ?? []).flatMap((segment) => (segment.type === "outil" ? [segment] : [])),
      ...(outilsResultats ?? []),
    ]),
    [segmentsDuMessage, outilsResultats],
  );
  const numerosConnus = useMemo(() => new Set(sourcesDesMarqueurs.map((s) => s.numero)), [sourcesDesMarqueurs]);
  const [texteEdition, setTexteEdition] = useState(message.content);
  // 24/09/2026 (bug remonté par Bourama : le champ "Modifier le message" restait
  // sur quelques lignes, plus petit que le message affiché) : la zone grandit
  // avec son contenu, comme la saisie normale (voir BarreDeSaisie.tsx,
  // ajusterHauteurTexte), avec un plafond au delà duquel elle défile.
  const zoneEditionRef = useRef<HTMLTextAreaElement>(null);
  useEffect(() => {
    const el = zoneEditionRef.current;
    if (!enEdition || !el) return;
    el.style.height = "auto";
    el.style.height = `${el.scrollHeight}px`;
  }, [enEdition, texteEdition]);
  const [enLecture, setEnLecture] = useState(false);
  const estUtilisateur = message.role === "user";



  // Sélection de texte -> "expliquer ce passage" (2026-07-20). Signal
  // utilisateur non textuel : on capte la sélection native du navigateur
  // dans la bulle assistant, pas un nouveau composant de sélection custom.
  const conteneurRef = useRef<HTMLDivElement>(null);
  // Vrai tant que la réponse se découvre à l'écran : les boutons du bas attendent la dernière ligne.
  const revelationEnCours = useRevelationContinue(conteneurRef, !estUtilisateur && !!travailEnCours);
  // Une réponse écrite en direct garde son découpage en mots : le retirer à la fin recréerait le texte.
  const motsDecoupesRef = useRef(false);
  const greffonsRehype = useGreffonsRehypeMessage();
  if (!estUtilisateur && travailEnCours) motsDecoupesRef.current = true;
  const [selection, setSelection] = useState<{ texte: string; x: number; y: number } | null>(null);

  // Réponses groupées aux questions (18/09/2026, demande Bourama : quand
  // l'IA pose plusieurs questions dans un même tour, chacune envoyait sa
  // réponse toute seule et la première bloquait toutes les autres). Dès que
  // le message contient au moins deux blocs question ET que l'envoi est
  // branché (onRepondreQuestion), rien ne part au clic : chaque question
  // mémorise sa réponse dans cette ref (pas un state, pour ne pas refaire
  // tout le rendu à chaque lettre tapée) et le bouton "Valider mes
  // réponses" en bas du message envoie tout en un seul message, répondu
  // ou non. Voir lib/questionsGroupees.ts.
  const reponsesGroupeesRef = useRef<Map<string, EntreeReponseGroupee>>(new Map());
  const [reponsesGroupeesEnvoyees, setReponsesGroupeesEnvoyees] = useState(false);
  const textesQuestionBulle = TEXTES_QUESTION[useLocale()];
  const textesContexteBulle = TEXTES_PANNEAUX_CONTEXTE[useLocale()];
  const modeQuestionsGroupees = !estUtilisateur && !!onRepondreQuestion && compterBlocsQuestion(message.content) >= 2;

  // useCallback : identité stable, transmise aux questions interactives par
  // le contexte (voir composantsMarkdownRiches.tsx). Ne dépend que d'un ref
  // (reponsesGroupeesRef), donc jamais besoin d'être recréée.
  const enregistrerReponseGroupee = useCallback((code: string, entree: EntreeReponseGroupee | null) => {
    if (entree) reponsesGroupeesRef.current.set(code, entree);
    else reponsesGroupeesRef.current.delete(code);
  }, []);

  function validerReponsesGroupees() {
    const texte = composerReponsesGroupees(message.content, reponsesGroupeesRef.current);
    if (!texte.trim()) return;
    setReponsesGroupeesEnvoyees(true);
    onRepondreQuestion?.(texte);
  }

  function gererFinSelection() {
    if (!onExpliquerSelection || estUtilisateur) return;
    const sel = window.getSelection();
    const texte = sel?.toString().trim();
    if (!sel || !texte || sel.rangeCount === 0 || !conteneurRef.current?.contains(sel.anchorNode)) {
      setSelection(null);
      return;
    }
    const rect = sel.getRangeAt(0).getBoundingClientRect();
    setSelection({ texte, x: rect.left + rect.width / 2, y: rect.top });
  }

  // Correctif du 20/09/2026 (signalé par Bourama : le bouton "Expliquer"
  // ne disparaissait jamais tant qu'on ne cliquait pas dessus, même en
  // passant à autre chose). gererFinSelection ne se déclenche QUE sur un
  // mouseup dans cette bulle précise, rien n'écoutait la disparition de
  // la sélection (clic ailleurs, sélection démarrée dans une autre bulle,
  // touche Echap...). selectionchange est un évenement document, déclenché
  // partout où la sélection change sur la page : si elle est vide/repliée,
  // ou si elle ne pointe plus dans CETTE bulle, on referme son bouton.
  useEffect(() => {
    if (!onExpliquerSelection || estUtilisateur) return;
    function gererChangementSelection() {
      const sel = window.getSelection();
      if (!sel || sel.isCollapsed || !conteneurRef.current?.contains(sel.anchorNode)) {
        setSelection(null);
      }
    }
    document.addEventListener("selectionchange", gererChangementSelection);
    return () => document.removeEventListener("selectionchange", gererChangementSelection);
  }, [onExpliquerSelection, estUtilisateur]);

  function copier() {
    navigator.clipboard.writeText(retirerBlocSuivi(message.content)).then(() => {
      setCopie(true);
      setTimeout(() => setCopie(false), 1500);
    });
  }

  // Lecture à voix haute (2026-07-23, bouton jusqu'ici un placeholder) --
  // Web Speech API native du navigateur, pas de clé/coût/backend. Toggle :
  // cliquer pendant la lecture l'arrête (speechSynthesis.cancel()) plutôt
  // que de relancer une deuxième lecture par-dessus.
  function lireAVoixHaute() {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) {
      alert("La lecture à voix haute n'est pas prise en charge par ce navigateur.");
      return;
    }
    if (enLecture) {
      window.speechSynthesis.cancel();
      setEnLecture(false);
      return;
    }
    // Un seul message lu à la fois sur toute la page -- annule toute
    // lecture en cours (y compris d'un autre message) avant de démarrer.
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(nettoyerMarkdownPourLecture(retirerBlocSuivi(message.content)));
    utterance.lang = "fr-FR";
    utterance.onend = () => setEnLecture(false);
    utterance.onerror = () => setEnLecture(false);
    setEnLecture(true);
    window.speechSynthesis.speak(utterance);
  }

  // Coupe la lecture si la bulle disparaît pendant qu'elle parle (ex:
  // régénération de la réponse, changement de conversation).
  useEffect(() => {
    return () => {
      if (enLecture && typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Les questions de suite ne se lisent que quand elles sont affichables : jamais pendant l'arrivee du texte.
  const suggestionsSuivi = useMemo(
    () => (peutSuggererSuivi && !estUtilisateur ? extraireSuggestionsSuivi(message.content) : null),
    [peutSuggererSuivi, estUtilisateur, message.content]
  );

  if (enEdition) {
    return (
      <div className="ml-auto max-w-[80%] rounded-cgpt-carte bg-dj-surface p-3">
        <textarea
          ref={zoneEditionRef}
          value={texteEdition}
          onChange={(e) => setTexteEdition(e.target.value)}
          className="max-h-[60vh] w-full resize-none overflow-y-auto rounded-lg bg-transparent text-sm text-dj-texte outline-none"
          rows={3}
          autoFocus
        />
        <div className="mt-2 flex justify-end gap-2 text-xs">
          <button
            onClick={() => setEnEdition(false)}
            className="rounded-md px-3 py-1.5 text-dj-texte-muet hover:text-dj-texte"
          >
            Annuler
          </button>
          <button
            onClick={() => {
              setEnEdition(false);
              onEditer?.(texteEdition);
            }}
            className="rounded-md bg-dj-accent-1 px-3 py-1.5 font-semibold text-white"
          >
            Renvoyer
          </button>
        </div>
      </div>
    );
  }

  // Extrait le 05/09/2026 (chantier timeline chronologique, demande
  // Bourama) : identique au rendu d'origine, juste paramétré sur `texte` et
  // `avecFade` au lieu d'être câblé en dur sur message.content et
  // estEnCoursDeGeneration. Pour chaque segment "texte" de la timeline,
  // avecFade n'est activé QUE pour le dernier segment (celui qui grandit
  // encore), et sert à masquer un lien pas encore complet.
  // Correctif du 23/09/2026 (bug remonté par Bourama : pendant la génération,
  // tout élément riche disparaissait et réapparaissait, perdant réponse
  // cochée, aperçu ouvert, chargement). Les composants qui affichent ces
  // éléments sont maintenant fixes pour toute la vie de l'appli (voir
  // composantsMarkdownRiches.tsx) ; ce qui varie leur arrive par ce contexte.
  const etatRendu: EtatRenduBulle = {
    conversationId,
    onRepondreQuestion,
    questionDejaRepondue,
    reponsesGroupeesEnvoyees,
    modeQuestionsGroupees,
    enregistrerReponseGroupee,
    sourcesAplaties: sourcesDesMarqueurs,
    estUtilisateur,
  };

  function rendreMarkdown(texteBrut: string, avecFade: boolean) {
    // avecFade n'est vrai que pour le texte encore en train d'arriver : on y masque un lien
    // pas encore complet (voir masquerFinLienIncomplet).
    const texte = avecFade ? masquerFinLienIncomplet(texteBrut) : texteBrut;
    // Formules et HTML brut : les greffons se chargent à la demande (pluginsRehypeMessage.ts).
    if (!greffonsRehype.pret && besoinGreffonsRehype(texte)) return <Skeleton className="h-4 w-3/4 rounded" />;
    return (
      <ContexteRenduBulle.Provider value={etatRendu}>
        <div className="dj-texte-encre contents">
          <ReactMarkdown
            remarkPlugins={PLUGINS_REMARK}
            urlTransform={transformerAdresse}
            rehypePlugins={motsDecoupesRef.current ? greffonsRehype.listeEncre : greffonsRehype.liste}
            components={COMPOSANTS_MARKDOWN}
          >
            {texte}
          </ReactMarkdown>
        </div>
      </ContexteRenduBulle.Provider>
    );
  }

  // Un message avec des outils encore "en cours" (15/09/2026, chantier
  // "ligne connectrice") doit basculer sur l'affichage timeline même
  // AVANT que le tout premier segment n'existe -- ex. le tout premier
  // outil appelé par le modèle : ChatIA.tsx ne pousse un segment dans
  // message.segments qu'à la réception du RÉSULTAT (voir
  // appliquerEvenementOutil, "outil_resultat"), jamais pour un simple
  // "en cours". Sans ce cas, ce tout premier outil retomberait sur
  // l'ancien affichage groupé (raisonnement en haut / outils en bas) le
  // temps qu'il se termine, ce qui romprait la timeline en plein milieu.
  const enTimeline = !!(message.segments && message.segments.length > 0) || !!(outilsEnCours && outilsEnCours.length > 0);
  // La recherche dure tant que Classinus travaille sans écrire sa réponse : un outil tourne, ou la
  // dernière chose arrivée n'est pas du texte.
  const rechercheEnCours =
    !estUtilisateur &&
    !!travailEnCours &&
    !attenteAutorisation &&
    (!!outilsEnCours?.length ||
      (message.segments?.length ? message.segments[message.segments.length - 1].type !== "texte" : !message.content));

  // La rangée d'icônes des sources ne tourne que pendant qu'un outil de recherche tourne vraiment
  // (16/12/2026, demande de Bourama : elle continuait après la fin de la ligne de recherche, pendant que
  // Classinus réfléchissait ou lançait un autre outil, et ne s'arrêtait pas). Elle s'arrête donc en même
  // temps que la recherche. Le bouton des sources sous la réponse garde la condition plus large ci dessus.
  const rangeeSourcesActive =
    !estUtilisateur &&
    !!travailEnCours &&
    !attenteAutorisation &&
    !!outilsEnCours?.some((o) => o.etat !== "termine" && estOutilDeRecherche(o.nomOutil));

  return (
    <div className={`group flex flex-col ${estUtilisateur ? "items-end" : "items-start"}`}>
      {/* Raisonnement tout en haut, avant le contenu de la réponse (31/07,
          demande Bourama) -- avant, ce bloc s'affichait après le texte de
          la réponse, ce qui ne reflétait pas l'ordre réel "le modèle
          réfléchit D'ABORD, répond ENSUITE". */}
      {!estUtilisateur && !enTimeline && raisonnement && (
        <RaisonnementBulle nomAgent={nomAgent ?? "Classinus"} texte={raisonnement} enCours={!!raisonnementEnCours} />
      )}
      <div
        className={
          estUtilisateur
            ? "max-w-[80%] break-words rounded-cgpt-carte bg-dj-surface px-4 py-2.5 font-chat text-[15px] text-dj-texte"
            : // 2026-09-02 (demande Bourama) : sur mobile/natif Capacitor
              // (webview embarquee, meme largeur de viewport qu'un navigateur
              // mobile -- meme convention que md:hidden ailleurs dans ce
              // projet), le texte assistant n'a pas de bulle visuelle et
              // n'a donc pas besoin d'etre plafonne a 80% en plus du
              // conteneur de chat (max-w-3xl) : max-w-full jusqu'a md,
              // Sur ordinateur, depuis le 21/12/2026 : largeurs dans .dj-reponse (globals.css).
              "max-w-full break-words px-1 py-1 font-chat text-[16px] leading-relaxed text-dj-texte md:w-full dj-reponse"
        }
      >
        {message.role === "user" && (message.contexteAjoute || message.modeleQuestion || message.rechercheApprofondie) && (
          <div className="mb-2 flex flex-wrap gap-1">
            {message.rechercheApprofondie && (
              <span
                title={textesContexteBulle.rechercheApprofondie}
                className="inline-flex max-w-full items-center gap-1.5 rounded-md bg-dj-surface-haute px-1.5 py-0.5 font-sans text-[13px] font-medium">
                <IconeLongueVue size={14} className="flex-shrink-0" />
                <span className="truncate">{textesContexteBulle.rechercheApprofondie}</span>
              </span>
            )}
            {message.modeleQuestion && (
              <span
                title={message.modeleQuestion.label}
                className="inline-flex max-w-full items-center gap-1.5 rounded-md bg-dj-surface-haute px-1.5 py-0.5 font-sans text-[13px] font-medium">
                <span aria-hidden className="text-dj-texte-muet">
                  @
                </span>
                <IconeFournisseur distributeur={message.modeleQuestion.distributeur} taille={14} />
                <span className="truncate">{message.modeleQuestion.label}</span>
              </span>
            )}
            {(message.contexteAjoute ?? []).map((element) => {
              const contenu = (
                <>
                  <IconeElement element={element} taille={14} />
                  <span className="truncate">{element.nom}</span>
                </>
              );
              const classe = "inline-flex max-w-full items-center gap-1.5 rounded-md bg-dj-surface-haute px-1.5 py-0.5 font-sans text-[13px] font-medium";
              return elementContexteOuvrable(element) ? (
                <button
                  key={cleElementContexte(element)}
                  type="button"
                  title={element.nom}
                  onClick={() => ouvrirElementContexte(element)}
                  className={classe + " cursor-pointer hover:underline"}>
                  {contenu}
                </button>
              ) : (
                <span key={cleElementContexte(element)} title={element.nom} className={classe}>
                  {contenu}
                </span>
              );
            })}
          </div>
        )}
        {message.piecesJointes && message.piecesJointes.length > 0 && (
          // Même ligne défilable que dans la barre de saisie (voir
          // LigneApercuPieces.tsx), sans croix de retrait. Un fichier qui a
          // échoué à l'upload (17/08) s'affiche en erreur sans bloquer les
          // autres pièces jointes ni le message.
          <div className="mb-2">
            <LigneApercuPieces
              pieces={message.piecesJointes.map(
                (piece, index): PieceApercu => ({
                  id: String(index),
                  nom: piece.nom,
                  genre: piece.type,
                  url: piece.previewUrl,
                  erreur: piece.erreur,
                  contenu: piece.contenu,
                  langage: piece.langage,
                })
              )}
              taille="envoye"
              onOuvrir={(pieceOuverte) => {
                const index = Number(pieceOuverte.id);
                const piece = message.piecesJointes?.[index];
                if (!piece) return;
                // 27/11/2026 : sur la page du chat, images et médias joints s'ouvrent dans
                // le lecteur à côté de la conversation (lib/lecteurLateral.ts). Ailleurs
                // (chat flottant), les fenêtres d'avant restent.
                if (piece.type === "image") {
                  const images = (message.piecesJointes ?? [])
                    .map((p, i) => ({ p, i }))
                    .filter(({ p }) => p.type === "image" && p.previewUrl);
                  const auVolet = ouvrirDansLecteur({
                    genre: "images",
                    id: `images:${images.map(({ p }) => p.previewUrl).join("|")}`,
                    liste: images.map(({ p }) => ({ src: p.previewUrl!, alt: p.nom })),
                    index: Math.max(0, images.findIndex(({ i }) => i === index)),
                  });
                  if (!auVolet) setPieceJointeOuverteIndex(index);
                } else if (piece.type === "texte") setTexteColleOuvertIndex(index);
                else if (piece.type === "video" || piece.type === "audio") {
                  const auVolet =
                    !!piece.previewUrl &&
                    ouvrirDansLecteur({
                      genre: "media",
                      id: `media:${piece.previewUrl}`,
                      titre: piece.nom,
                      url: piece.previewUrl,
                      media: piece.type,
                    });
                  if (!auVolet) setMediaOuvertIndex(index);
                }
                else if (piece.previewUrl) {
                  // 04/09/2026, demande Bourama : jamais de nouvel onglet,
                  // même visionneur interne que pour un fichier reçu.
                  ouvrirPosition({ url: piece.previewUrl, titre: piece.nom, ...infosFichierJoint(piece.nom, piece.previewUrl) });
                }
              }}
            />
          </div>
        )}
        {/* Repli du texte déjà affiché quand la cascade bascule sur un
            autre modèle après avoir déjà streamé (04/09/2026, bug signalé
            par Bourama) -- message.enRepli est mis à true par ChatIA.tsx
            juste avant de vider content, le temps de cette transition.
            Grille 1fr -> 0fr : replie n'importe quelle hauteur de
            contenu sans avoir besoin de la mesurer en JS (contenu texte
            variable). Clip sur l'intérieur uniquement, pour ne jamais
            rogner une éventuelle ombre/bordure du conteneur extérieur.
            11/09/2026 (bug rail sticky figé, PDF ET Markdown) : c'était
            overflow-hidden avant -- remplacé par clip-path (même rendu
            visuel de découpe pendant l'animation) car overflow-hidden,
            même sans jamais scroller lui-même, devient malgré tout le
            conteneur de référence pour tout `position: sticky` à
            l'intérieur (le rail d'icônes de BlocExpansible.tsx, entre
            autres) -- il ne voyait donc jamais le vrai scroll du fil de
            messages (ChatIA.tsx) et restait figé. clip-path ne crée pas
            ce problème (pur découpage visuel, pas une boîte de scroll),
            tout en gardant exactement le même effet de repli. */}
        {!estUtilisateur && (
          <ReponsesModeles message={message} modeles={modelesConnus} enCours={travailEnCours} onChoisir={onChoisirReponse} />
        )}
        <div
          className="grid transition-[grid-template-rows] duration-300 ease-in-out"
          style={{ gridTemplateRows: message.enRepli || message.comparaison?.affiche ? "0fr" : "1fr" }}
        >
          {/* 20/09/2026, bug signalé par Bourama (blocs larges, retirés
              depuis) : ce découpage rognait aussi les côtés, donc
              tout tableau ou bloc élargi hors de la colonne de texte était
              coupé (colonne de gauche invisible). inset(0 -100vw) ne
              découpe plus que le haut et le bas, ce qui suffit à l'animation
              de repli (verticale).
              min-w-0 : sans lui, la largeur d'un bloc élargi imposait sa
              largeur minimale à cette cellule de grille, et le texte du
              message se serait élargi avec lui au lieu de rester en place. */}
          <div className="min-h-0 min-w-0 [clip-path:inset(0_-100vw)]">
            {/* Rendu Markdown unique et cohérent (gras/liens/tableaux/listes en
                une seule fois) : ceci règle définitivement le bug hérité de
                Streamlit (bloc HTML brut qui empêchait toute transformation
                Markdown). Couleur des liens fixée sur l'accent de la charte,
                jamais bleu. */}
            <ContexteCartesVersions.Provider value={lotsEnCartes}>
            <div
              ref={conteneurRef}
              onMouseUp={gererFinSelection}
              className="dj-markdown [&_ul]:list-disc [&_ul]:pl-5 [&_ol]:list-decimal [&_ol]:pl-5 [&_p]:mb-2 last:[&_p]:mb-0 [&_h1]:font-chat [&_h1]:font-semibold [&_h1]:tracking-[-0.01em] [&_h1]:text-dj-texte [&_h1]:text-xl max-md:[&_h1]:text-[1.4rem] [&_h1]:mb-2 [&_h1]:mt-3 [&_h2]:font-chat [&_h2]:font-semibold [&_h2]:tracking-[-0.01em] [&_h2]:text-dj-texte [&_h2]:text-lg max-md:[&_h2]:text-[1.25rem] [&_h2]:mb-2 [&_h2]:mt-3 [&_h3]:font-chat [&_h3]:font-semibold [&_h3]:tracking-[-0.01em] [&_h3]:text-dj-texte [&_h3]:text-base [&_h3]:mb-1.5 [&_h3]:mt-2"
            >
              {/* remarkGfm (tableaux/gras/liens) + PLUGINS_FORMULES (remark-math et
                  règle du dollar) + rehypeKatex (LaTeX) tournent dans LA MÊME passe de parsing -- c'est ça
                  qui évite le jeu de whack-a-mole où corriger le gras/les
                  tableaux à la main cassait le LaTeX (ou l'inverse) : un seul
                  moteur, cohérent, jamais de manipulation du texte brut à
                  part la normalisation des délimiteurs ci-dessus. */}
              {!estUtilisateur && enTimeline ? (
                // Timeline chronologique (05/09/2026, demande Bourama) :
                // réflexion/texte/outil dans l'ordre réel où ils se sont
                // produits, au lieu du regroupement par catégorie
                // ci-dessous. Pour un message généré dans la session en
                // cours (voir MessageAffiche.segments) OU qui a encore des
                // outils en cours (outilsEnCours, voir enTimeline
                // ci-dessus) -- un message rechargé depuis l'historique
                // antérieur au chantier "ligne connectrice" (15/09/2026)
                // n'a ni l'un ni l'autre et retombe donc sur le rendu
                // groupé normal, inchangé.
                <div className="flex flex-col gap-1.5">
                  {/* Chaque phase de réflexion du modèle est une ligne de la
                      timeline des outils (26/11/2026, demande Bourama), à sa
                      place réelle entre les outils et les notes : plus de
                      bulle unique en haut. Voir OutilResultatBulle (roue) et
                      lib/titreReflexion.ts (titre). Seuls les messages sans
                      segments gardent l'ancienne bulle RaisonnementBulle. */}
                  {(() => {
                    const segments = message.segments ?? [];
                    // Numéro de la réflexion dans le message : choisit le mot de son titre.
                    let numeroReflexion = 0;

                    // Regroupement des outils consécutifs (demande Bourama,
                    // 12/09/2026) : un "run" est une suite ininterrompue de
                    // segments "outil", "commentaire" et "raisonnement" :
                    // seul un segment "texte" le coupe. Tous les éléments d'un
                    // même run s'affichent en UNE SEULE ligne repliable
                    // (la roue, puis "X outils utilisés") dès qu'il y en a 2 ou
                    // plus (voir OutilResultatBulle, prop `groupe`) ; un run
                    // d'un seul élément garde l'affichage simple actuel.
                    const elements: ReactNode[] = [];
                    let i = 0;
                    let enCoursAttache = false;
                    while (i < segments.length) {
                      const segment = segments[i];

                      if (segment.type === "texte") {
                        elements.push(
                          <div key={i}>
                            {rendreMarkdown(
                              normaliserCitations(normaliserLatex(avecMarques(segment.texte)), numerosConnus),
                              !!estEnCoursDeGeneration && i === segments.length - 1,
                            )}
                          </div>,
                        );
                        i += 1;
                        continue;
                      }

                      // Début d'un run outil/raisonnement : on avance jusqu'au
                      // prochain segment "texte" (ou la fin), en collectant
                      // les outils rencontrés au passage.
                      const debutRun = i;
                      const outilsDuRun: Extract<SegmentMessage, { type: "outil" }>[] = [];
                      // Notes de l'IA et réflexions du run (25/11/2026, 26/11/2026) : `apres` = nombre
                      // d'outils terminés qui les précèdent dans le run, pour les remettre à leur place
                      // dans l'ordre réel.
                      const commentairesDuRun: { texte: string; apres: number; reflexion?: { numero: number; enCours: boolean } }[] = [];
                      while (i < segments.length && segments[i].type !== "texte") {
                        const segmentRun = segments[i];
                        if (segmentRun.type === "outil") {
                          outilsDuRun.push(segmentRun);
                        } else if (segmentRun.type === "commentaire") {
                          commentairesDuRun.push({ texte: segmentRun.texte, apres: outilsDuRun.length });
                        } else if (segmentRun.type === "raisonnement" && segmentRun.texte.trim()) {
                          commentairesDuRun.push({
                            texte: segmentRun.texte,
                            apres: outilsDuRun.length,
                            reflexion: {
                              numero: numeroReflexion++,
                              enCours: !!raisonnementEnCours && i === segments.length - 1,
                            },
                          });
                        }
                        i += 1;
                      }

                      // Ce run est-il le DERNIER de la timeline (rien après,
                      // pas même un segment "texte") ? Si oui, et si des
                      // outils tournent encore pour ce message, ils
                      // appartiennent au même run -- une seule colonne
                      // icône/ligne continue entre les outils déjà finis de
                      // ce run et ceux encore en cours (15/09/2026, demande
                      // Bourama : la ligne doit relier les deux, quel que
                      // soit le mélange d'états).
                      const dernierRun = i === segments.length;
                      const enCoursDuRun = dernierRun ? outilsEnCours : undefined;
                      if (enCoursDuRun && enCoursDuRun.length > 0) enCoursAttache = true;

                      // Clé identique que le run ait 1 outil ou plusieurs
                      // (18/09/2026, demande Bourama : statut d'outil
                      // incohérent) : avant, "outil-N" pour un seul outil
                      // et "outils-N" pour un groupe, donc React démontait
                      // tout le bloc au passage du 1er au 2e outil (repli,
                      // ouverture et animations remis à zéro). Le repli
                      // automatique du groupe n'a lieu que si du texte
                      // suit ce run, ou si ce message n'est plus le
                      // message en cours (outilsEnCours absent).
                      const total = outilsDuRun.length + commentairesDuRun.length + (enCoursDuRun?.length ?? 0);
                      if (total >= 1) {
                        elements.push(
                          <OutilResultatBulle
                            key={`outils-${debutRun}`}
                            resultats={outilsDuRun.length ? outilsDuRun : undefined}
                            commentaires={commentairesDuRun.length ? commentairesDuRun : undefined}
                            enCours={enCoursDuRun}
                            groupe={total > 1}
                            // Un groupe suivi de texte est terminé dès que l'IA reprend la parole,
                            // seul le dernier groupe attend la fin de la réponse.
                            travailFini={!travailEnCours || !dernierRun}
                            dureeEnregistree={segments[debutRun].type === "texte" ? undefined : segments[debutRun].duree}
                            texteMessage={message.content}
                            reponseTerminee={!estEnCoursDeGeneration}
                          />,
                        );
                      }
                    }

                    // Aucun run n'a pu accueillir les outils en cours (la
                    // timeline se termine sur un segment "texte", ou est
                    // encore complètement vide pour le tout premier outil
                    // du message) -- on les affiche quand même, dans leur
                    // propre colonne icône/ligne, à la toute fin. La clé est
                    // celle que le run aura quand son premier segment
                    // arrivera (segments.length), pour que le bloc reste le
                    // même élément quand le résultat vient s'y attacher.
                    if (!enCoursAttache && outilsEnCours && outilsEnCours.length > 0) {
                      elements.push(
                        <OutilResultatBulle
                          key={`outils-${segments.length}`}
                          enCours={outilsEnCours}
                          groupe={outilsEnCours.length > 1}
                          travailFini={!travailEnCours}
                        />,
                      );
                    }

                    return elements;
                  })()}
                </div>
              ) : (
                rendreMarkdown(normaliserCitations(normaliserLatex(avecMarques(message.content)), numerosConnus), !!estEnCoursDeGeneration)
              )}
            </div>
            </ContexteCartesVersions.Provider>
            <CartesVersions lots={lotsVersions} />
            {modeQuestionsGroupees && !estEnCoursDeGeneration && !questionDejaRepondue && !reponsesGroupeesEnvoyees && (
              <button
                type="button"
                onClick={validerReponsesGroupees}
                className="mt-2 animate-dj-fade-in-rapide rounded-lg bg-dj-accent-1 px-2.5 dj-btn text-sm font-medium text-white"
              >
                {textesQuestionBulle.validerReponses}
              </button>
            )}
          </div>
        </div>

        {/* Bulle flottante "Expliquer" -- apparaît uniquement sur une
            sélection de texte dans une réponse assistant. position:fixed,
            calée sur la sélection native du navigateur. */}
        {selection && (
          <button
            onClick={() => {
              onExpliquerSelection?.(selection.texte);
              setSelection(null);
              window.getSelection()?.removeAllRanges();
            }}
            style={{ left: selection.x, top: selection.y - 40 }}
            className="fixed z-20 -translate-x-1/2 flex items-center gap-1.5 rounded-cgpt-bouton bg-dj-accent-1 px-3 py-1.5 text-xs font-semibold text-white shadow-lg"
          >
            <MessageSquareQuote size={13} />
            Expliquer
          </button>
        )}
      </div>

      {!estUtilisateur && !enTimeline && outilsResultats && outilsResultats.length > 0 && (
        <OutilResultatBulle resultats={outilsResultats} texteMessage={message.content} reponseTerminee={!estEnCoursDeGeneration} />
      )}
      {!estUtilisateur && documentsLongs.map((id) => <CarteDocumentLong key={id} id={id} />)}
      {/* Bloc "Fichier(s) généré(s)" retiré (04/09/2026, demande Bourama) :
          ne reste plus que le lien que le modèle écrit lui-même dans sa
          réponse (rendu ci-dessus par le composant `a` custom, qui bascule
          déjà vers FichierChip/LinkPreview selon l'extension). */}

      {!estUtilisateur && message.qualiteReduite && (
        <div className="my-1.5 flex w-fit items-start gap-2 rounded-lg border border-dj-accent-2/40 bg-dj-accent-2/10 px-3 py-2 text-[13px] text-dj-texte">
          <AlertTriangle size={16} className="mt-0.5 shrink-0 text-dj-accent-2" />
          <span>
            <strong>Réponse un peu plus lente à arriver</strong> (forte demande en ce moment). La
            qualité peut être légèrement différente de d&apos;habitude.
          </span>
        </div>
      )}


      {/* Sous une réponse : compteur des versions (sous une question, il est dans sa rangée d'actions). */}
      {!estUtilisateur && message.versions && message.versions.length > 1 && !masquerCompteurVersions && (
        <CompteurVersions
          actif={message.versionActive ?? 0}
          total={message.versions.length}
          bloque={navigationVersionsBloquee}
          onNaviguer={(direction) => onNaviguerVersion?.(direction)}
        />
      )}

      {!estUtilisateur && <RangeeSourcesRecherche sources={sourcesAplaties} visible={rangeeSourcesActive} />}

      {/* Cube d'attente : présent tant que la réponse n'est pas finie, caché pendant qu'on attend
          une autorisation de la personne. */}
      {!estUtilisateur && !attenteAutorisation && (enAttente || travailEnCours || revelationEnCours) && (
        <LigneCubeAttente>{enAttente ? <IndicateurReflexion /> : null}</LigneCubeAttente>
      )}

      {/* Boutons d'action (31/07, demande Bourama) : pour l'assistant,
          n'apparaissent qu'une fois la génération VRAIMENT terminée --
          message.id reste null tant que la réponse est en cours de
          streaming (voir le commentaire sur ce champ plus haut) et n'est
          rempli qu'après coup par l'événement "meta", que le backend
          n'émet qu'APRÈS avoir sauvegardé la réponse complète (voir
          core/main.py:chat()). Avant, ces boutons (copier, régénérer...)
          étaient cliquables pendant que le texte s'écrivait encore.
          Sous une réponse, ils restent toujours visibles (08/12/2026),
          avec le bouton des sources, mais seulement une fois le texte
          entièrement découvert (14/12/2026, demande de Bourama : le signal
          "meta" arrive avant la fin de l'écriture à l'écran, les boutons
          apparaissaient donc sous un texte encore en train de s'écrire).
          Sous un message envoyé, ils apparaissent au survol. */}
      {(estUtilisateur || (message.id !== null && !travailEnCours && !revelationEnCours) || message.erreurTour || (!travailEnCours && sourcesAplaties.length > 0)) && (
        <div
          className={`flex max-w-full items-center gap-1 ${
            estUtilisateur ? "whitespace-nowrap opacity-0 transition-opacity group-hover:opacity-100" : "mt-1 animate-dj-fade-in-rapide flex-wrap @[34rem]:flex-nowrap"
          }`}
        >
          {/* Sous une question, tout est sur une ligne, au survol ; les compteurs, pas toujours là, tout à gauche (demandes de Bourama). */}
          {estUtilisateur && message.versions && message.versions.length > 1 && !masquerCompteurVersions && (
            <CompteurVersions actif={message.versionActive ?? 0} total={message.versions.length} bloque={navigationVersionsBloquee} onNaviguer={(d) => onNaviguerVersion?.(d)} />
          )}
          {estUtilisateur && versionsReponseSurQuestion && !(message.versions && message.versions.length > 1) && (
            <CompteurVersions actif={versionsReponseSurQuestion.actif} total={versionsReponseSurQuestion.total} bloque={navigationVersionsBloquee} onNaviguer={(d) => onNaviguerVersionReponse?.(d)} />
          )}
          {estUtilisateur && message.created_at && <span className="text-[11px] text-dj-inactif">{formaterHeure(message.created_at)}</span>}
          {/* Chat étroit (09/12/2026, demande de Bourama) : la rangée passe sur deux lignes, les
              boutons d'action en haut, puis le logo et le nom du modèle avec le bouton des sources
              dessous. Dès que le chat est assez large (34rem), tout reste sur une seule ligne. */}
          {!estUtilisateur && modeleReponse && (
            <SignatureModele modele={modeleReponse} className="max-w-[calc(100%-8rem)] @[34rem]:max-w-none" />
          )}
          {(estUtilisateur || message.id !== null || message.erreurTour) && (
          <div
            className={
              estUtilisateur
                ? "contents"
                : "order-first flex basis-full items-center gap-1 @[34rem]:order-none @[34rem]:basis-auto"
            }
          >
          <button onClick={copier} aria-label="Copier" className="rounded-md p-1.5 text-dj-texte-muet hover:text-dj-texte">
            {copie ? <Check size={14} /> : <Copy size={14} />}
          </button>

          {estUtilisateur ? (
            <>
              <button onClick={onRegenerer} aria-label="Renvoyer" className="rounded-md p-1.5 text-dj-texte-muet hover:text-dj-texte">
                <RotateCw size={14} />
              </button>
              <button
                onClick={() => setEnEdition(true)}
                aria-label="Éditer"
                className="rounded-md p-1.5 text-dj-texte-muet hover:text-dj-texte"
              >
                <Pencil size={14} />
              </button>
            </>
          ) : (
            <>
              <button
                onClick={lireAVoixHaute}
                aria-label={enLecture ? "Arrêter la lecture" : "Lire à voix haute"}
                className={`rounded-md p-1.5 hover:text-dj-texte ${enLecture ? "text-dj-accent-1-texte" : "text-dj-texte-muet"}`}
              >
                <Volume2 size={14} />
              </button>
              <button onClick={onLike} aria-label="Retour positif" className="rounded-md p-1.5 text-dj-texte-muet hover:text-dj-texte">
                <ThumbsUp size={14} />
              </button>
              <button onClick={onDislike} aria-label="Retour négatif" className="rounded-md p-1.5 text-dj-texte-muet hover:text-dj-texte">
                <ThumbsDown size={14} />
              </button>
              {onSignalerCorrection && <MenuSignalementCorrection onSignaler={onSignalerCorrection} />}
              <button onClick={onRegenerer} aria-label="Régénérer" className="rounded-md p-1.5 text-dj-texte-muet hover:text-dj-texte">
                <RotateCw size={14} />
              </button>
            </>
          )}
          </div>
          )}
          {!estUtilisateur && !rechercheEnCours && <BoutonSourcesTour sources={sourcesAplaties} />}
        </div>
      )}

      {suggestionsSuivi && onChoisirSuggestion && (
        <SuggestionsSuivi questions={suggestionsSuivi} onChoisir={onChoisirSuggestion} />
      )}

      {texteColleOuvertIndex !== null && message.piecesJointes?.[texteColleOuvertIndex]?.contenu !== undefined && (
        <FenetreTexteColle
          texte={message.piecesJointes[texteColleOuvertIndex].contenu ?? ""}
          langage={message.piecesJointes[texteColleOuvertIndex].langage ?? null}
          onFermer={() => setTexteColleOuvertIndex(null)}
        />
      )}
      {mediaOuvertIndex !== null && message.piecesJointes?.[mediaOuvertIndex]?.previewUrl && (
        <FenetreMedia
          href={message.piecesJointes[mediaOuvertIndex].previewUrl ?? ""}
          nom={message.piecesJointes[mediaOuvertIndex].nom}
          type={message.piecesJointes[mediaOuvertIndex].type === "video" ? "video" : "audio"}
          onFermer={() => setMediaOuvertIndex(null)}
        />
      )}
      {pieceJointeOuverteIndex !== null && message.piecesJointes?.[pieceJointeOuverteIndex]?.previewUrl && (
        // Consolidé (audit 25/08/2026) dans VisionneuseImage.tsx -- corrige
        // au passage le bouton "Fermer" qui n'avait aucun onClick propre.
        <VisionneuseImage
          src={message.piecesJointes[pieceJointeOuverteIndex].previewUrl!}
          onFermer={() => setPieceJointeOuverteIndex(null)}
        />
      )}
    </div>
  );
}

// Perf (10/08, demande Bourama : accélérer le rendu du chat) : sans ça,
// CHAQUE bulle de la conversation entière se re-rendait -- et reparsait
// tout son markdown (remark-gfm/remark-math + rehype-raw/sanitize/katex,
// pas gratuit) -- à CHAQUE morceau de texte reçu en streaming pour le
// DERNIER message, simplement parce que ChatIA.tsx re-render fait
// tourner .map() sur toute la liste. Pour tous les messages SAUF celui
// en cours de génération, `message` garde la même référence d'un rendu
// à l'autre (voir majMessages dans ChatIA.tsx : seul le dernier élément
// est remplacé pendant le streaming, les autres sont juste recopiés
// tels quels) -- donc comparer `message` par référence suffit à savoir
// si CETTE bulle a vraiment quelque chose de nouveau à afficher.
//
// Les callbacks (onRegenerer, onEditer, onLike...) sont volontairement
// EXCLUS de cette comparaison : ChatIA.tsx les recrée en fonctions
// inline à chaque rendu (une par position dans la liste), donc leur
// référence change tout le temps même quand rien de visible n'a changé
// pour cette bulle précise -- les comparer aurait annulé tout le
// bénéfice du memo. Sans risque : ils ferment sur `index`/`message.id`
// pour CETTE position, qui ne varie pas indépendamment de `message`.
function memeApparence(
  precedent: Parameters<typeof BulleMessageInterne>[0],
  suivant: Parameters<typeof BulleMessageInterne>[0]
) {
  return (
    precedent.message === suivant.message &&
    precedent.modeleReponse === suivant.modeleReponse &&
    precedent.nomAgent === suivant.nomAgent &&
    precedent.enAttente === suivant.enAttente &&
    precedent.estEnCoursDeGeneration === suivant.estEnCoursDeGeneration &&
    precedent.travailEnCours === suivant.travailEnCours &&
    precedent.attenteAutorisation === suivant.attenteAutorisation &&
    precedent.raisonnement === suivant.raisonnement &&
    precedent.raisonnementEnCours === suivant.raisonnementEnCours &&
    precedent.outilsResultats === suivant.outilsResultats &&
    precedent.outilsEnCours === suivant.outilsEnCours &&
    precedent.conversationId === suivant.conversationId &&
    precedent.questionDejaRepondue === suivant.questionDejaRepondue &&
    precedent.declencherEdition === suivant.declencherEdition &&
    precedent.navigationVersionsBloquee === suivant.navigationVersionsBloquee &&
    precedent.versionsReponseSurQuestion?.actif === suivant.versionsReponseSurQuestion?.actif &&
    precedent.versionsReponseSurQuestion?.total === suivant.versionsReponseSurQuestion?.total &&
    precedent.masquerCompteurVersions === suivant.masquerCompteurVersions &&
    precedent.peutSuggererSuivi === suivant.peutSuggererSuivi
  );
}

export const BulleMessage = memo(BulleMessageInterne, memeApparence);
