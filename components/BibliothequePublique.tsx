"use client";

import {
  Suspense,
  useEffect,
  useRef,
  useState,
} from "react";
import { useSearchParams } from "next/navigation";
import {
  Search,
  Plus,
  Trash2,
  Flag,
  X,
  Loader2,
  Download,
  SlidersHorizontal,
  Move,
  FolderMinus,
  Bell,
  Share2,
  Activity,
  Pencil,
  MessageSquare,
} from "lucide-react";
import {
  listerBibliothequePublique,
  modifierFiltresDossierCataloguePublic,
  filtresDossierVides,
  filtresDossierDepuis,
  listerListesFiltresBibliothequePublique,
  obtenirContenuDossierCataloguePublic,
  analytiqueCatalogueEnLot,
  type EntreeBibliothequePublique,
  type DossierCataloguePublic,
  type DemandeDossierCataloguePublic,
  type ListesFiltresBibliothequePublique,
  type FiltresDossierCataloguePublic,
  type ContenuDossierPublic,
  type CompteursCatalogue,
  type TypeElementCataloguePublic,
} from "@/lib/api";
import { useDossiersCataloguePublic } from "@/lib/contexteDossiersCataloguePublic";
import { messageErreur } from "@/lib/erreurs";
import { SynchroUrlElement } from "@/components/SynchroUrlElement";
import { PARAMETRES_OUVERTURE } from "@/lib/ouvertureParUrl";
import { ROUTES_BIBLIOTHEQUE } from "@/lib/routesBibliotheque";
import { CTACompteRequis } from "@/components/CTACompteRequis";
import { CompteRequisModal } from "@/components/CompteRequisModal";
import { useCompteRequis } from "@/lib/useCompteRequis";
import { SignalerContenuModal } from "@/components/SignalerContenuModal";
import { DeplacerVersModal } from "@/components/DeplacerVersModal";
import { GererDossiersFichierModal } from "@/components/GererDossiersFichierModal";
import { EditionFiltresFichierModal } from "@/components/EditionFiltresFichierModal";
import { EditionFiltresDossierModal } from "@/components/EditionFiltresDossierModal";
import { ModifierEntreePubliqueModal } from "@/components/ModifierEntreePubliqueModal";
import { ModifierDossierPubliqueModal } from "@/components/ModifierDossierPubliqueModal";
import { VisionneuseBibliotheque } from "@/components/VisionneuseBibliotheque";
import { telecharger } from "@/lib/telecharger";
import { TelechargerCopierModal } from "@/components/TelechargerCopierModal";
import { lienPartage, partagerOuCopierLien } from "./ButtonPartager";
import { ProfilPublicModal } from "@/components/ProfilPublicModal";
import { PopupProposerProfilPublic } from "@/components/PopupProposerProfilPublic";
import { usePremierePublicationCatalogue } from "@/lib/usePremierePublicationCatalogue";
import { useOuvrirChatAvecTexte } from "@/lib/contexteChat";
import { useSelectionMultiple } from "@/lib/useSelectionMultiple";
import { useGlissementFermeture } from "@/lib/useGlissementFermeture";
import {
  type CibleDeplacement,
  type TypeBiblioPublique,
  typeDe,
  TYPES_BIBLIO_PUBLIQUE,
} from "./bibliothequePubliqueOutils";
import { OngletDossiersPublics } from "./bibliothequePublique/OngletDossiersPublics";
import { ListeFichiersPublics } from "./bibliothequePublique/ListeFichiersPublics";
import { PanneauDemandesPubliques } from "./bibliothequePublique/PanneauDemandesPubliques";
import { MenuAjoutPublic } from "./bibliothequePublique/MenuAjoutPublic";
import { ModaleFichiersPublics } from "./bibliothequePublique/ModaleFichiersPublics";
import { ModaleAjoutPublic } from "./bibliothequePublique/ModaleAjoutPublic";
import { PanneauFiltresPublics } from "./bibliothequePublique/PanneauFiltresPublics";
import { BarreSelectionPublique } from "./bibliothequePublique/BarreSelectionPublique";
import { useDemandesEtVectorisationPublique } from "./bibliothequePublique/useDemandesEtVectorisationPublique";
import { useEnvoiEtOuverturePublique } from "./bibliothequePublique/useEnvoiEtOuverturePublique";
import { useActionsCataloguePublic } from "./bibliothequePublique/useActionsCataloguePublic";

// Onglet "Bibliothèque publique" (21/08/2026, demande Bourama : "un
// bibliothèque publique dans la section bibliothèque, tout le monde
// peut y ajouter des documents, juste en le décrivant et en donnant un
// nom"). CORRECTION le même jour (malentendu de ma part sur cette
// phrase) : "nom" et "description" accompagnent un VRAI fichier
// uploadé, ce n'est pas un catalogue de simples liens/notes. Voir
// api/bibliotheque_publique.py côté backend.
//
// REFONTE 28/08/2026 (demande Bourama : "le bouton + doit être comme
// en privé, pour un fichier nom/description optionnels, même pour un
// dossier") : bouton flottant unique (Fichier(s) / Texte / Lien /
// Nouveau dossier), même principe que EspaceBibliotheque.tsx. Dossiers
// du catalogue public : statut "contribution_libre" (tout le monde
// peut y ranger un document) ou "privee" (seul le créateur), choisi à
// la création, voir core/dossiers_catalogue_public.py.
//
// Multi-fichiers (28/08/2026 bis, demande Bourama : "on ne peut pas
// ajouter plusieurs fichiers en un coup") : input file `multiple`.
// 1 fichier -> nom/description modifiables (optionnels). Plusieurs
// fichiers -> nom auto par fichier, pas de description, même choix que
// EspaceBibliotheque.tsx pour le cas multi (ajouterFichiersABibliothequePublique
// dans lib/api.ts, boucle séquentielle).
export function BibliothequePublique({ dossiersInitiaux }: { dossiersInitiaux?: DossierCataloguePublic[] } = {}) {
  const searchParams = useSearchParams();
  const ouvrirChatAvecTexte = useOuvrirChatAvecTexte();
  const [liste, setListe] = useState<EntreeBibliothequePublique[] | undefined>(undefined);
  // 19/09/2026, correctif Bourama ("le skeleton se recharge à chaque
  // fois") : charger() (plus bas) remettait TOUJOURS `liste` à undefined
  // avant de refaire la requête, y compris en rouvrant un dossier déjà
  // visité dans la session, le skeleton réapparaissait donc à chaque
  // navigation, jamais seulement au tout premier chargement. Ce cache
  // garde le dernier résultat par combinaison exacte (dossier + filtres +
  // recherche, voir cleListeCourante) : s'il existe déjà, il s'affiche
  // tout de suite (aucun skeleton), pendant qu'une requête fraîche part
  // quand même en arrière-plan pour rester à jour, même principe que le
  // "rafraîchissement silencieux, jamais de nouveau skeleton" déjà en
  // place juste au-dessus pour les dossiers (lib/contexteDossiersCatalogue
  // Public.tsx). Vidé nulle part explicitement : vit seulement pour la
  // durée du montage de ce composant, comme `liste` elle-même.
  const cacheListeRef = useRef<Map<string, EntreeBibliothequePublique[]>>(new Map());
  // 09/09/2026 : dossiers + dossiers attachés viennent désormais d'un
  // contexte partagé, préchargé dès l'ouverture de l'app par AppShell.tsx
  // (voir lib/contexteDossiersCataloguePublic.tsx), ce composant n'en
  // est plus seul propriétaire, il ne fait plus que les lire et déclencher
  // un rafraîchissement (silencieux, jamais de nouveau skeleton) à son
  // propre montage et après ses propres actions.
  const { dossiers: dossiersContexte, setDossiers, dossiersAttachesIds, setDossiersAttachesIds, rafraichirDossiers, rafraichirDossiersAttaches } =
    useDossiersCataloguePublic();
  // 28/11/2026, demande Bourama (correction de l'audit SEO) : tant que la liste du contexte n'est pas arrivée,
  // on affiche celle que la page a déjà lue côté serveur (lib/amorceCatalogue.ts), pour que les dossiers soient
  // présents dans le HTML initial. Dès que le contexte a sa liste, c'est elle qui prime : même remplacement en
  // douceur qu'avant, et jamais de skeleton quand l'amorce existe.
  const dossiers = dossiersContexte ?? dossiersInitiaux;
  const [attacheEnCours, setAttacheEnCours] = useState<string | null>(null);
  // Navigation par dossier avec fil d'ariane (corrigé 01/09/2026, bug
  // signalé par Bourama : "dans ses dossier on ne peut ajouter des
  // dossier donc pas d'arborescence"), avant ce correctif un seul
  // niveau de dossier était possible : aucun moyen de créer un
  // sous-dossier depuis l'intérieur d'un dossier, et ses éventuels
  // sous-dossiers n'étaient de toute façon jamais affichés. Repris du
  // même mécanisme que EspaceBibliotheque.tsx (bibliothèque privée) :
  // pile du fil d'ariane, tableau vide = racine.
  const [pileDossiers, setPileDossiers] = useState<{ id: string; nom: string }[]>([]);
  const dossierCourantId = pileDossiers.length > 0 ? pileDossiers[pileDossiers.length - 1].id : null;
  // 16/09/2026, demande Bourama : compte de contenu du dossier ouvert
  // (fichiers/liens/sous-dossiers), affiché dans le fil d'ariane, voir
  // le useEffect plus bas qui le recharge à chaque changement de dossier.
  const [contenuDossierActuel, setContenuDossierActuel] = useState<ContenuDossierPublic | null>(null);
  const [recherche, setRecherche] = useState("");
  const [envoi, setEnvoi] = useState(false);
  const [erreur, setErreur] = useState<string | null>(null);
  const [erreursEnvoi, setErreursEnvoi] = useState<{ nom: string; erreur: string }[]>([]);
  const [sansCompte, setSansCompte] = useState(false);
  const [entreeSignalee, setEntreeSignalee] = useState<EntreeBibliothequePublique | null>(null);
  // 18/09/2026, chantier "profil contributeur bibliotheque publique",
  // étapes 8/9 : id du contributeur dont le profil est ouvert (popup),
  // et compteurs analytiques par élément affiché (clé "type:id"),
  // chargés en un seul appel par lot (voir l'effet plus bas).
  // 19/09/2026 (correctif, demande Bourama) : porte maintenant aussi les
  // compteurs analytiques de l'élément d'où la modale a été ouverte, pour
  // que ProfilPublicModal affiche les deux ensemble (voir ProfilPublicModal.tsx).
  const [profilOuvert, setProfilOuvert] = useState<{
    userId?: string;
    compteurs?: CompteursCatalogue;
    element: { typeElement: TypeElementCataloguePublic; elementId: string };
  } | null>(null);
  // 18/09/2026, chantier "profil contributeur bibliotheque publique",
  // étape 11 : voir lib/usePremierePublicationCatalogue.ts.
  const {
    popupOuverte: popupProfilPublicOuverte,
    fermerPopup: fermerPopupProfilPublic,
    signalerPublication: signalerPublicationCatalogue,
  } = usePremierePublicationCatalogue();
  const [analytiqueCatalogue, setAnalytiqueCatalogue] = useState<Record<string, CompteursCatalogue>>({});
  const [entreeOuverte, setEntreeOuverte] = useState<EntreeBibliothequePublique | null>(null);
  // 18/10/2026, demande Bourama : ouverture d'un fichier ou d'un dossier
  // depuis l'adresse (lien de partage, bouton retour du navigateur), voir
  // SynchroUrlElement.tsx et lib/ouvertureParUrl.ts. Le message s'affiche
  // quand l'élément du lien n'existe plus ou ne peut pas s'ouvrir.
  const [avisOuvertureUrl, setAvisOuvertureUrl] = useState<string | null>(null);
  const numeroFichierUrlRef = useRef(0);
  const numeroDossierUrlRef = useRef(0);
  const [compteRequisPourCopie, setCompteRequisPourCopie] = useState(false);
  const { exiger, fenetre } = useCompteRequis();
  // 13/09/2026, demande Bourama : "Copier dans ma bibliothèque" et
  // "Télécharger" avaient la même icône, remplacés par un bouton
  // unique (TelechargerCopierModal). entreeModalTelechargement porte
  // l'entrée ciblée depuis la carte d'un fichier ; modalMultiOuverte
  // couvre la barre de sélection multiple (entreesSelectionnees déjà
  // disponible plus bas, pas besoin de dupliquer l'état).
  const [entreeModalTelechargement, setEntreeModalTelechargement] = useState<EntreeBibliothequePublique | null>(null);
  const [modalMultiOuverte, setModalMultiOuverte] = useState(false);

  // 09/09/2026, demande Bourama ("confirmation contributeurs") : modale
  // de choix de destination (fichier ou sous-dossier) + panneau des
  // demandes que JE dois confirmer/refuser (dossiers dont je suis le
  // créateur concerné).
  const [cibleDeplacement, setCibleDeplacement] = useState<CibleDeplacement | null>(null);
  // 15/09/2026, demande Bourama (modifier les filtres après publication) :
  const [fichierEditionFiltres, setFichierEditionFiltres] = useState<EntreeBibliothequePublique | null>(null);
  // 20/09/2026, demande Bourama ("beaucoup de paramètres ne sont pas
  // éditables aujourd'hui") : nom/description, distinct des filtres
  // ci-dessus (modale séparée, voir ModifierEntreePubliqueModal.tsx).
  const [fichierEnEdition, setFichierEnEdition] = useState<EntreeBibliothequePublique | null>(null);
  const [demandesEnAttente, setDemandesEnAttente] = useState<DemandeDossierCataloguePublic[]>([]);
  const [panneauDemandesOuvert, setPanneauDemandesOuvert] = useState(false);
  const refGlissementDemandes = useGlissementFermeture<HTMLDivElement>(() => setPanneauDemandesOuvert(false));
  const [demandeEnCoursId, setDemandeEnCoursId] = useState<string | null>(null);
  const [messageDemandeEnvoyee, setMessageDemandeEnvoyee] = useState<string | null>(null);

  // Sélecteur flottant "+" (même principe que EspaceBibliotheque.tsx).
  const [menuAjoutOuvert, setMenuAjoutOuvert] = useState(false);
  const [modaleFichierOuverte, setModaleFichierOuverte] = useState(false);
  const [modaleAjout, setModaleAjout] = useState<"texte" | "lien" | null>(null);
  const [fichiers, setFichiers] = useState<File[]>([]);
  const [nom, setNom] = useState("");
  const [description, setDescription] = useState("");
  const [texteOuLien, setTexteOuLien] = useState("");
  const inputFichierRef = useRef<HTMLInputElement>(null);

  const [creationDossierOuverte, setCreationDossierOuverte] = useState(false);
  const [nouveauNomDossier, setNouveauNomDossier] = useState("");
  // 13/09/2026, demande Bourama : les 5 filtres d'un dossier n'étaient
  // modifiables nulle part, panneau d'édition dédié, ouvert pour un
  // seul dossier à la fois, pré-rempli avec ses valeurs et réglages
  // d'héritage actuels (voir filtresDossierDepuis dans lib/api.ts).
  const [dossierEditionFiltres, setDossierEditionFiltres] = useState<DossierCataloguePublic | null>(null);
  // 20/09/2026, demande Bourama : nom/description, distinct des filtres
  // ci-dessus (modale séparée, voir ModifierDossierPubliqueModal.tsx).
  const [dossierEnEdition, setDossierEnEdition] = useState<DossierCataloguePublic | null>(null);
  const [editionFiltres, setEditionFiltres] = useState<FiltresDossierCataloguePublic>(filtresDossierVides());
  const [enregistrementFiltresEnCours, setEnregistrementFiltresEnCours] = useState(false);

  function ouvrirEditionFiltres(d: DossierCataloguePublic) {
    setDossierEditionFiltres(d);
    setEditionFiltres(filtresDossierDepuis(d));
  }

  async function enregistrerEditionFiltres() {
    if (!dossierEditionFiltres) return;
    setEnregistrementFiltresEnCours(true);
    try {
      await modifierFiltresDossierCataloguePublic(dossierEditionFiltres.id, editionFiltres);
      setDossierEditionFiltres(null);
      chargerDossiers();
    } catch (e) {
      window.alert(messageErreur(e));
    } finally {
      setEnregistrementFiltresEnCours(false);
    }
  }

  // 08/09/2026, demande Bourama : les dossiers (et sous-dossiers) suivent
  // la même logique que les fichiers, description optionnelle en plus
  // du nom.
  const [nouvelleDescriptionDossier, setNouvelleDescriptionDossier] = useState("");
  const [nouveauStatutDossier, setNouveauStatutDossier] = useState<"contribution_libre" | "privee">("contribution_libre");

  // 03/09/2026, demande Bourama : 3 filtres cochables au moment de
  // publier (fichier, lien, texte, dossier, pas pour l'ajout multi-
  // fichiers ni l'import d'un dossier entier, "pas la peine, on
  // trouvera un moyen de filtrer plus tard"). Champs optionnels,
  // partagés par les 3 modales de publication (une seule ouverte à la
  // fois, même principe que nom/description). Valeur libre : si elle
  // n'existe pas encore dans la liste, le serveur l'ajoute tout seul
  // (voir core/listes_bibliotheque_publique.py), pas de bouton
  // "Autre" séparé, on tape simplement une nouvelle valeur.
  // 15/09/2026, demande Bourama : un fichier peut désormais recevoir
  // plusieurs valeurs par filtre, même principe que les dossiers depuis
  // le 13/09/2026 : chaque état passe de string à string[].
  const [champPays, setChampPays] = useState<string[]>([]);
  const [champNiveau, setChampNiveau] = useState<string[]>([]);
  const [champCategorie, setChampCategorie] = useState<string[]>([]);
  // 04/09/2026, demande Bourama : 2 filtres supplémentaires, même principe.
  const [champClasse, setChampClasse] = useState<string[]>([]);
  const [champSpecialite, setChampSpecialite] = useState<string[]>([]);
  // 13/09/2026, demande Bourama : un DOSSIER accepte plusieurs valeurs
  // par filtre AVEC héritage (descendants). Un fichier (state
  // ci-dessus, mis à jour le 15/09/2026) accepte aussi plusieurs
  // valeurs mais n'a jamais de descendants, donc pas d'héritage. État
  // séparé, propre au formulaire de création de dossier.
  const [filtresDossierCreation, setFiltresDossierCreation] = useState<FiltresDossierCataloguePublic>(filtresDossierVides());
  const [listesFiltres, setListesFiltres] = useState<ListesFiltresBibliothequePublique>({
    pays: [], niveaux: [], categories: [], classes: [], specialites: [],
  });

  function chargerListesFiltres() {
    listerListesFiltresBibliothequePublique()
      .then(setListesFiltres)
      .catch((erreurIgnoree) => { console.debug("BibliothequePublique : erreur ignorée", erreurIgnoree); }); // simple suggestions/menus, un échec ici ne doit jamais bloquer la publication ou la recherche
  }

  function reinitialiserChampsFiltragePublication() {
    setChampPays([]);
    setChampNiveau([]);
    setChampCategorie([]);
    setChampClasse([]);
    setChampSpecialite([]);
  }

  function reinitialiserFiltresDossier() {
    setFiltresDossierCreation(filtresDossierVides());
  }

  // Filtres de recherche/parcours (même demande) : le type est filtré
  // côté app sur la liste déjà chargée (comme en privé, voir typeDe
  // ci-dessus) ; pays/niveau/catégorie sont envoyés au serveur (voir
  // GET /api/bibliotheque-publique côté backend). "" = pas de filtre.
  const [filtreType, setFiltreType] = useState<TypeBiblioPublique>("tous");
  const [filtrePays, setFiltrePays] = useState("");
  const [filtreNiveau, setFiltreNiveau] = useState("");
  const [filtreCategorie, setFiltreCategorie] = useState("");
  // 04/09/2026, demande Bourama : 2 filtres supplémentaires, même principe.
  const [filtreClasse, setFiltreClasse] = useState("");
  const [filtreSpecialite, setFiltreSpecialite] = useState("");
  const [panneauFiltreOuvert, setPanneauFiltreOuvert] = useState(false);

  function reinitialiserFiltres() {
    setFiltreType("tous");
    setFiltrePays("");
    setFiltreNiveau("");
    setFiltreCategorie("");
    setFiltreClasse("");
    setFiltreSpecialite("");
  }

  // 29/08/2026, demande Bourama : upload d'un dossier entier (comme en
  // privé, voir envoyerDossierDirect dans EspaceBibliotheque.tsx),
  // arborescence exacte recréée via webkitRelativePath, un segment de
  // chemin = un dossier créé une seule fois. Différence avec le privé :
  // les dossiers publics ont un statut (libre/privée), donc on le
  // demande une fois avant de lancer l'envoi et on l'applique à tous
  // les dossiers créés pour cet import.
  const inputDossierRef = useRef<HTMLInputElement>(null);
  const [uploadDossierEnCours, setUploadDossierEnCours] = useState(false);
  const [dossierEnAttenteStatut, setDossierEnAttenteStatut] = useState<File[] | null>(null);

  // 29/08/2026, demande Bourama : ligne d'onglets "Tous" / "Dossiers",
  // le filtre de statut et la liste des dossiers ne s'affichent que
  // dans l'onglet "Dossiers". Le parcours (entrer dans un dossier, en
  // créer) reste inchangé une fois dedans.
  // 08/09/2026, demande Bourama : onglets inversés, les dossiers sont
  // présentés en premier (bouton affiché avant "Tous" plus bas, et
  // onglet actif par défaut à l'ouverture de la bibliothèque publique).
  const [ongletBiblioPublique, setOngletBiblioPublique] = useState<"tous" | "dossiers">("dossiers");
  const [filtreStatutDossier, setFiltreStatutDossier] = useState<"tous" | "contribution_libre" | "privee">("tous");

  // 29/08/2026, demande Bourama : même mécanisme que EspaceBibliotheque.tsx
  // voir ses commentaires détaillés pour le raisonnement complet
  // (lotVectorisation ne suit que CE qui a été ajouté pendant cette
  // session, pas tout le catalogue public).
  const [lotVectorisation, setLotVectorisation] = useState<{ total: number; enAttente: Set<string> } | null>(null);
  const [badgeInfoId, setBadgeInfoId] = useState<string | null>(null);
  // 03/09/2026, bouton "Réessayer", voir EspaceBibliotheque.tsx pour le
  // même mécanisme et son raisonnement détaillé.
  const [reessaiEnCoursId, setReessaiEnCoursId] = useState<string | null>(null);

  // 29/08/2026 bis, demande Bourama : progression réelle de l'ENVOI
  // lui-même (stockage), distincte de la vectorisation qui vient après
  // voir EspaceBibliotheque.tsx pour le même mécanisme et son
  // raisonnement détaillé.
  const [progressionEnvoi, setProgressionEnvoi] = useState<{ total: number; envoyes: number } | null>(null);

  // 04/09/2026, demande Bourama : scroll infini façon réseau social
  // (charge les premiers, puis charge la suite quand le scroll y
  // arrive, ou quand on cherche/filtre), remplace l'ancien plafond
  // fixe côté serveur (limit(200)) qui cachait silencieusement les
  // fichiers les plus anciens dès que le catalogue dépassait 200
  // entrées (592 fichiers publiés au moment du diagnostic, seuls les
  // 200 plus récents remontaient jamais).
  const TAILLE_PAGE_BIBLIO_PUBLIQUE = 30;
  const [decalage, setDecalage] = useState(0);
  const [plusDeResultats, setPlusDeResultats] = useState(true);
  const [chargementPage, setChargementPage] = useState(false);
  const sentinelleRef = useRef<HTMLDivElement>(null);

  const { suivreVectorisation, reessayerVectorisation, confirmerDemande, refuserDemande, retirerDuDossier, deplacerDossierVers } = useDemandesEtVectorisationPublique({ charger, dossierCourantId, liste, lotVectorisation, messageDemandeEnvoyee, rafraichirDossiers, rafraichirStatuts, recherche, searchParams, setBadgeInfoId, setDemandeEnCoursId, setDemandesEnAttente, setListe, setLotVectorisation, setMessageDemandeEnvoyee, setPanneauDemandesOuvert, setReessaiEnCoursId });

  // Garde-fou contre les réponses qui arrivent dans le désordre (bug
  // remonté par Bourama, 08/09/2026 : changer vite de dossier public
  // pouvait faire réapparaître le contenu d'un dossier précédent si sa
  // requête, partie avant, répondait après celle du dossier ouvert
  // ensuite, aucune des fonctions ci-dessous n'ignorait une réponse
  // devenue obsolète). Un seul compteur pour les trois: charger,
  // chargerPlus et rafraichirStatuts se disputent le même `liste`.
  const requeteListeRef = useRef(0);

  // Recharge depuis le début (recherche/filtre/dossier changé, ou ajout/
  // suppression d'une entrée), réinitialise la pagination.
  function cleListeCourante(q?: string) {
    return JSON.stringify({
      q: q ?? "",
      dossierCourantId,
      filtrePays,
      filtreNiveau,
      filtreCategorie,
      filtreClasse,
      filtreSpecialite,
    });
  }

  function charger(q?: string) {
    const idAppel = ++requeteListeRef.current;
    // Correctif 19/09/2026 (voir cacheListeRef plus haut) : un résultat
    // déjà en cache pour cette combinaison exacte s'affiche tout de
    // suite, sans passer par le skeleton, la requête fraîche plus bas
    // s'exécute quand même, pour ne jamais rester sur une version
    // périmée.
    const cle = cleListeCourante(q);
    const enCache = cacheListeRef.current.get(cle);
    if (enCache) {
      setListe(enCache);
      setDecalage(enCache.length);
      setPlusDeResultats(enCache.length === TAILLE_PAGE_BIBLIO_PUBLIQUE);
    } else {
      setListe(undefined);
      setDecalage(0);
      setPlusDeResultats(true);
    }
    listerBibliothequePublique(q, {
      pays: filtrePays,
      niveau: filtreNiveau,
      categorie: filtreCategorie,
      classe: filtreClasse,
      specialite: filtreSpecialite,
      dossierId: dossierCourantId ?? undefined,
      decalage: 0,
      limite: TAILLE_PAGE_BIBLIO_PUBLIQUE,
    })
      .then((resultat) => {
        if (requeteListeRef.current !== idAppel) return;
        cacheListeRef.current.set(cle, resultat);
        setListe(resultat);
        setDecalage(resultat.length);
        setPlusDeResultats(resultat.length === TAILLE_PAGE_BIBLIO_PUBLIQUE);
      })
      .catch(() => {
        if (requeteListeRef.current !== idAppel) return;
        if (!enCache) {
          setListe([]);
          setPlusDeResultats(false);
        }
      });
  }

  // Charge le lot suivant quand la sentinelle en bas de liste devient
  // visible, ajoute à la liste déjà affichée, ne réinitialise rien.
  function chargerPlus() {
    if (chargementPage || !plusDeResultats) return;
    const idAppel = requeteListeRef.current;
    setChargementPage(true);
    listerBibliothequePublique(recherche, {
      pays: filtrePays,
      niveau: filtreNiveau,
      categorie: filtreCategorie,
      classe: filtreClasse,
      specialite: filtreSpecialite,
      dossierId: dossierCourantId ?? undefined,
      decalage,
      limite: TAILLE_PAGE_BIBLIO_PUBLIQUE,
    })
      .then((resultat) => {
        if (requeteListeRef.current !== idAppel) return;
        setListe((precedent) => (precedent ?? []).concat(resultat));
        setDecalage((d) => d + resultat.length);
        setPlusDeResultats(resultat.length === TAILLE_PAGE_BIBLIO_PUBLIQUE);
      })
      .catch(() => {
        if (requeteListeRef.current === idAppel) setPlusDeResultats(false);
      })
      .finally(() => setChargementPage(false));
  }

  // Pendant du polling de vectorisation (voir plus bas) : ne rafraîchit
  // que ce qui est déjà affiché (0 -> decalage actuel), pour mettre à
  // jour les statuts sans faire sauter le scroll ni relancer la
  // pagination depuis le début.
  function rafraichirStatuts() {
    if (!liste || liste.length === 0) return;
    const idAppel = requeteListeRef.current;
    listerBibliothequePublique(recherche, {
      pays: filtrePays,
      niveau: filtreNiveau,
      categorie: filtreCategorie,
      classe: filtreClasse,
      specialite: filtreSpecialite,
      dossierId: dossierCourantId ?? undefined,
      decalage: 0,
      limite: liste.length,
    })
      .then((resultat) => {
        if (requeteListeRef.current === idAppel) setListe(resultat);
      })
      .catch((erreurIgnoree) => { console.debug("BibliothequePublique : erreur ignorée", erreurIgnoree); });
  }

  // 09/09/2026 : ces deux fonctions ne font plus leur propre fetch,
  // elles délèguent au contexte partagé (lib/contexteDossiersCatalogue
  // Public.tsx), déjà préchargé par AppShell.tsx dès l'ouverture de
  // l'app. Gardées sous ces noms pour ne rien changer aux appels
  // existants (après création/suppression/attachement d'un dossier)
  // plus bas dans ce fichier.
  const chargerDossiers = rafraichirDossiers;
  const chargerDossiersAttaches = rafraichirDossiersAttaches;

  // 08/09/2026, correctif (Bourama : "on sent le chargement et le
  // réarrangement des fichiers, au lieu que ce dossier contienne déjà
  // ce fichier") : cet effet de montage appelait charger() en plus de
  // l'effet debounce juste en dessous, qui se déclenche AUSSI au
  // montage (dossierCourantId etc. changent de "rien" à leur valeur
  // initiale), deux requêtes de liste partaient donc à chaque
  // ouverture de l'écran, la seconde effaçant puis remplaçant le
  // résultat déjà affiché par la première 250ms plus tard. Cet effet ne
  // s'occupe plus que des dossiers/filtres, qui n'ont pas ce doublon.
  // 09/09/2026 : chargerDossiers()/chargerDossiersAttaches() ici ne
  // sont donc plus le PREMIER chargement (déjà fait par AppShell à
  // l'ouverture de l'app) mais un rafraîchissement silencieux à
  // l'ouverture de cette section, demande confirmée par Bourama : le
  // préchargement s'affiche instantanément, la version à jour le
  // remplace en douceur si elle diffère.
  useEffect(() => {
    chargerDossiers();
    chargerDossiersAttaches();
    chargerListesFiltres();
  }, []);

  // 03/09/2026 : recharge aussi quand un des 3 filtres serveur change,
  // pas seulement la recherche texte, même debounce (évite une
  // requête à chaque frappe si jamais recherche change en même temps).
  // 04/09/2026 : + dossierCourantId, depuis le passage au chargement
  // par lots côté serveur, entrer/sortir d'un dossier doit relancer une
  // vraie requête (avant, le contenu d'un dossier était juste filtré
  // depuis la liste déjà en mémoire, donc pas besoin de recharger).
  useEffect(() => {
    const id = setTimeout(() => charger(recherche), 250);
    return () => clearTimeout(id);
    // Relancé seulement quand l'une des 7 valeurs de la liste change : les autres valeurs lues par l'effet ne doivent pas le relancer.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [recherche, filtrePays, filtreNiveau, filtreCategorie, filtreClasse, filtreSpecialite, dossierCourantId]);

  // 16/09/2026, demande Bourama : compte de contenu du dossier ouvert
  // (fichiers/liens/sous-dossiers), affiché dans le fil d'ariane, une
  // requête dédiée par dossier ouvert (voir compter_contenu_dossier côté
  // backend), remis à zéro à la racine ou en sortant du dossier.
  useEffect(() => {
    if (!dossierCourantId) {
      setContenuDossierActuel(null);
      return;
    }
    let annule = false;
    obtenirContenuDossierCataloguePublic(dossierCourantId)
      .then((c) => {
        if (!annule) setContenuDossierActuel(c);
      })
      .catch(() => {
        if (!annule) setContenuDossierActuel(null);
      });
    return () => {
      annule = true;
    };
  }, [dossierCourantId]);

  // Scroll infini : observe la sentinelle en bas de la liste affichée,
  // charge le lot suivant dès qu'elle devient visible.
  useEffect(() => {
    const cible = sentinelleRef.current;
    if (!cible) return;
    const observateur = new IntersectionObserver(
      (entrees) => {
        if (entrees[0]?.isIntersecting) chargerPlus();
      },
      { rootMargin: "200px" },
    );
    observateur.observe(cible);
    return () => observateur.disconnect();
    // Relancé seulement quand l'une des 10 valeurs de la liste change : les autres valeurs lues par l'effet ne doivent pas le relancer.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [liste, dossierCourantId, recherche, filtrePays, filtreNiveau, filtreCategorie, filtreClasse, filtreSpecialite, plusDeResultats, ongletBiblioPublique]);

  const { choisirFichiers, envoyerDossierDirect, retirerFichier, ajouterFichier, envoyerTexteOuLien, ouvrirFichierDepuisUrl, ouvrirDossierDepuisUrl } = useEnvoiEtOuverturePublique({ champCategorie, champClasse, champNiveau, champPays, champSpecialite, charger, chargerDossiers, chargerListesFiltres, description, dossierCourantId, dossiers, fichiers, liste, modaleAjout, nom, numeroDossierUrlRef, numeroFichierUrlRef, recherche, reinitialiserChampsFiltragePublication, setAvisOuvertureUrl, setDescription, setEntreeOuverte, setEnvoi, setErreur, setErreursEnvoi, setFichiers, setModaleAjout, setModaleFichierOuverte, setNom, setPileDossiers, setProgressionEnvoi, setSansCompte, setTexteOuLien, setUploadDossierEnCours, signalerPublicationCatalogue, suivreVectorisation, texteOuLien });

  function actionsPourEntree(entree: EntreeBibliothequePublique) {
    return [
      {
        cle: "discuter-ia",
        label: "Discuter avec l'IA",
        icone: <MessageSquare size={14} />,
        onClick: () =>
          ouvrirChatAvecTexte(
            `Je veux discuter du fichier id ${entree.id}. ` +
              `Utilise l'outil gerer_document_bibliotheque (action "lire_catalogue_public") avec cet id pour voir de quoi il s'agit, ` +
              `puis discutons-en ensemble.`
          ),
      },
      ...(entree.url_publique
        ? [
            {
              cle: "telecharger",
              label: "Télécharger",
              icone: <Download size={14} />,
              onClick: () => setEntreeModalTelechargement(entree),
            },
          ]
        : []),
      {
        cle: "partager",
        label: "Partager",
        icone: <Share2 size={14} />,
        onClick: () =>
          partagerOuCopierLien(lienPartage("fichier-public", entree.id), entree.nom, {
            typeElement: "fichier",
            elementId: entree.id,
          }),
      },
      // 18/09/2026, chantier "profil contributeur bibliotheque publique",
      // étape 8 : ouvre le profil du contributeur (voir ProfilPublicModal.tsx).
      // 19/09/2026 (correctif, demande Bourama) : regroupe aussi les 4
      // analytiques (plus affichées directement sur la carte) et les
      // commentaires (SectionCommentairesCatalogue, étape 10), toujours
      // affiché désormais (plus conditionné à ajoute_par/compteurs) car les
      // commentaires restent consultables même sans contributeur connu ou
      // avant que le lot d'analytiques ait chargé.
      {
        cle: "details",
        label: "Activité",
        icone: <Activity size={14} />,
        onClick: () =>
          setProfilOuvert({
            userId: entree.ajoute_par as string | undefined,
            compteurs: analytiqueCatalogue[`fichier:${entree.id}`],
            element: { typeElement: "fichier", elementId: entree.id },
          }),
      },
      {
        cle: "signaler",
        label: "Signaler ce contenu",
        icone: <Flag size={14} />,
        onClick: () => setEntreeSignalee(entree),
      },
      ...(entree.est_a_moi
        ? [
            {
              cle: "modifier",
              label: "Modifier (nom, description)",
              icone: <Pencil size={14} />,
              onClick: () => setFichierEnEdition(entree),
            },
            {
              cle: "modifier-filtres",
              label: "Modifier les filtres",
              icone: <SlidersHorizontal size={14} />,
              onClick: () => setFichierEditionFiltres(entree),
            },
          ]
        : []),
      ...(dossierCourantId
        ? [
            {
              cle: "deplacer",
              label: "Gérer les dossiers de ce fichier",
              icone: <Move size={14} />,
              onClick: () =>
                setCibleDeplacement({ type: "fichier", entree, dossierSourceId: dossierCourantId }),
            },
            {
              cle: "retirer",
              label: "Retirer de ce dossier",
              icone: <FolderMinus size={14} />,
              onClick: () => retirerDuDossier(entree),
            },
          ]
        : []),
      {
        cle: "supprimer",
        label: "Retirer (uniquement si c'est toi qui l'as ajouté)",
        icone: <Trash2 size={14} />,
        onClick: () => supprimer(entree.id, entree.nom),
        destructif: true,
      },
    ];
  }

  

  if (sansCompte) {
    return <CTACompteRequis texte="Crée un compte pour ajouter un document à la bibliothèque publique." />;
  }

  // Sous-dossiers du niveau actuellement affiché (racine si
  // dossierCourantId est null), corrigé 01/09/2026, remplace
  // l'ancien "dossiersRacine" qui ne regardait jamais que le niveau 0
  // et empêchait donc toute arborescence.
  // 08/09/2026, demande Bourama : les dossiers filtrables par pays/
  // niveau/catégorie/classe/spécialité, même principe que les fichiers
  // (mêmes états filtrePays/filtreNiveau/etc, filtrage côté app, la
  // liste des dossiers est déjà chargée intégralement, pas de scroll
  // infini côté dossiers contrairement aux fichiers).
  // 13/09/2026, demande Bourama (héritage des filtres) : un dossier
  // "voit" aussi les valeurs que ses ancêtres font descendre à leurs
  // sous-dossiers (à n'importe quelle profondeur, en plus de ses
  // propres valeurs), calculé ici côté app puisque la liste complète
  // des dossiers est déjà chargée intégralement (pas de pagination).
  const dossiersParId = new Map((dossiers ?? []).map((d) => [d.id, d]));
  function valeursEffectivesDossier(d: DossierCataloguePublic, cle: "pays" | "niveau" | "categorie" | "classe" | "specialite"): string[] {
    const ensemble = new Set(d[cle] || []);
    let courant: DossierCataloguePublic | undefined = d;
    while (courant?.dossier_parent_id) {
      const parent = dossiersParId.get(courant.dossier_parent_id);
      if (!parent) break;
      const heritees = (parent[`${cle}_heritage_sous_dossiers` as keyof DossierCataloguePublic] as string[] | null | undefined) || [];
      heritees.forEach((v) => ensemble.add(v));
      courant = parent;
    }
    return Array.from(ensemble);
  }

  const sousDossiersAffiches = (dossiers ?? [])
    .filter((d) => (d.dossier_parent_id ?? null) === dossierCourantId)
    .filter((d) => filtreStatutDossier === "tous" || d.statut === filtreStatutDossier)
    // 15/09/2026, correction bug Bourama : la recherche texte ne
    // filtrait jamais les dossiers (seuls les fichiers étaient
    // filtrés côté serveur via `q`), même logique que le ilike
    // backend sur nom/description des fichiers, appliquée ici côté
    // app puisque la liste des dossiers est déjà chargée intégralement.
    .filter((d) => {
      const terme = recherche.trim().toLowerCase();
      if (!terme) return true;
      return d.nom.toLowerCase().includes(terme) || (d.description ?? "").toLowerCase().includes(terme);
    })
    // 13/09/2026 : un dossier peut désormais avoir plusieurs valeurs par
    // filtre, on garde le choix d'UNE seule valeur à la fois côté
    // recherche (inchangé), mais on vérifie qu'elle fait partie de la
    // liste du dossier (ou héritée d'un ancêtre) au lieu d'une égalité
    // stricte.
    .filter((d) => !filtrePays || valeursEffectivesDossier(d, "pays").includes(filtrePays))
    .filter((d) => !filtreNiveau || valeursEffectivesDossier(d, "niveau").includes(filtreNiveau))
    .filter((d) => !filtreCategorie || valeursEffectivesDossier(d, "categorie").includes(filtreCategorie))
    .filter((d) => !filtreClasse || valeursEffectivesDossier(d, "classe").includes(filtreClasse))
    .filter((d) => !filtreSpecialite || valeursEffectivesDossier(d, "specialite").includes(filtreSpecialite));
  const dossierActuel = dossierCourantId ? (dossiers ?? []).find((d) => d.id === dossierCourantId) : null;
  // 04/09/2026 : le filtrage par dossier se fait désormais côté serveur
  // (voir charger()/chargerPlus(), paramètre dossier_id) pour que le
  // scroll infini fonctionne aussi à l'intérieur d'un dossier, `liste`
  // contient déjà exactement le bon sous-ensemble, plus besoin de le
  // refiltrer ici avec dossierActuel.fichier_ids.
  // 03/09/2026, demande Bourama : filtre par type appliqué côté app
  // (comme en privé), sur "Tous" ET à l'intérieur d'un dossier ouvert,
  // pays/niveau/catégorie sont déjà filtrés côté serveur (voir charger()).
  const listeAffichee = liste?.filter((e) => filtreType === "tous" || typeDe(e) === filtreType);
  // 08/09/2026 : vrai quand une liste de FICHIERS est affichée à l'écran
  // (onglet "Tous", ou à l'intérieur d'un dossier ouvert où fichiers ET
  // sous-dossiers apparaissent ensemble), sert à savoir si le filtre
  // "Type" (qui n'a pas de sens pour un dossier) doit apparaître dans le
  // panneau.
  const listeFichiersVisible = ongletBiblioPublique === "tous" || !!dossierCourantId;

  // 18/09/2026, chantier "profil contributeur bibliotheque publique",
  // étape 9 : un seul appel pour toute la page affichée (note
  // performance de l'étape 7), jamais un appel par carte. Dépendance
  // sur une clé texte stable (pas les tableaux eux-mêmes, recréés à
  // chaque rendu par les .filter()/.map() ci-dessus) pour ne relancer
  // l'appel que quand le contenu réellement affiché change.
  const idsAnalytiqueCatalogue = [
    ...(listeAffichee ?? []).map((e) => `fichier:${e.id}`),
    ...sousDossiersAffiches.map((d) => `dossier:${d.id}`),
  ].join(",");

  useEffect(() => {
    if (!idsAnalytiqueCatalogue) return;
    const elements = idsAnalytiqueCatalogue.split(",").map((cle) => {
      const [typeElement, id] = cle.split(":") as ["fichier" | "dossier", string];
      return { typeElement, id };
    });
    analytiqueCatalogueEnLot(elements)
      .then((res) => setAnalytiqueCatalogue((prev) => ({ ...prev, ...res })))
      .catch((erreurIgnoree) => { console.debug("BibliothequePublique : erreur ignorée", erreurIgnoree); });
    // Relancé seulement quand idsAnalytiqueCatalogue change : les autres valeurs lues par l'effet ne doivent pas le relancer.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [idsAnalytiqueCatalogue]);

  // 12/09/2026, demande Bourama : sélection multiple, même principe que
  // EspaceBibliotheque.tsx, idsElementsAffiches reflète ce qui est
  // réellement visible (donc après filtre/recherche), condition pour que
  // "Tout sélectionner" et la sélection par plage (Shift) restent justes.
  const idsElementsAffiches = [
    ...sousDossiersAffiches.map((d) => d.id),
    ...(listeFichiersVisible ? (listeAffichee ?? []).map((e) => e.id) : []),
  ];
  const selectionMultiple = useSelectionMultiple(idsElementsAffiches);
  const idsDossiersSelectionnes = sousDossiersAffiches
    .filter((d) => selectionMultiple.selection.has(d.id))
    .map((d) => d.id);
  const entreesSelectionnees = (listeAffichee ?? []).filter((e) => selectionMultiple.selection.has(e.id));
  // 08/09/2026 : "Type" ne compte dans le badge que là où il s'applique réellement (voir listeFichiersVisible ci-dessus).
  const nombreFiltresActifs = [
    filtreType !== "tous" && listeFichiersVisible, !!filtrePays, !!filtreNiveau, !!filtreCategorie, !!filtreClasse, !!filtreSpecialite,
  ].filter(Boolean).length;

  // Description fixe (+ rappel légal CGU/copyright) remplacée par le
  // bouton "i" du titre de page (géré par le parent EspaceBibliotheque.tsx
  // selon l'onglet ouvert, voir lib/aideSections.tsx, rubrique
  // "bibliotheque-publique"), correctif 02/09/2026, suite audit
  // Bourama. Texte et liens repris tels quels, aucune reformulation du
  // rappel légal.
  const { creerDossier, basculerAttache, supprimerDossier, copierIdVersBiblioPerso, supprimer, supprimerSelection, partagerSelection, copierSelectionVersBiblioPerso, attacherSelection, telechargerSelection, retirerDuDossierSelection, cibleGroupeOuverte, setCibleGroupeOuverte, deplacerSelectionVers } = useActionsCataloguePublic({ charger, chargerDossiers, chargerListesFiltres, dossierCourantId, dossiersAttachesIds, entreesSelectionnees, exiger, filtresDossierCreation, idsDossiersSelectionnes, nouveauNomDossier, nouveauStatutDossier, nouvelleDescriptionDossier, pileDossiers, recherche, reinitialiserFiltresDossier, selectionMultiple, setAttacheEnCours, setCompteRequisPourCopie, setCreationDossierOuverte, setDossiersAttachesIds, setMessageDemandeEnvoyee, setNouveauNomDossier, setNouvelleDescriptionDossier, setPileDossiers, signalerPublicationCatalogue, sousDossiersAffiches });

  return (
    <div className="flex animate-dj-fade-in-rapide flex-col gap-4">
      {/* 18/10/2026, demande Bourama : l'adresse suit le fichier et le
          dossier ouverts, et ouvrir une adresse de partage refait le même
          aperçu (voir SynchroUrlElement.tsx). */}
      <Suspense fallback={null}>
        <SynchroUrlElement
          parametre={PARAMETRES_OUVERTURE.fichier}
          route={ROUTES_BIBLIOTHEQUE.publique}
          idActuel={entreeOuverte?.id ?? null}
          onChangementUrl={ouvrirFichierDepuisUrl}
        />
        <SynchroUrlElement
          parametre={PARAMETRES_OUVERTURE.dossier}
          route={ROUTES_BIBLIOTHEQUE.publique}
          idActuel={dossierCourantId}
          onChangementUrl={ouvrirDossierDepuisUrl}
          mode="navigation"
        />
      </Suspense>

      {avisOuvertureUrl && (
        <div
          role="status"
          className="flex animate-dj-fade-in-rapide items-start justify-between gap-2 rounded-cgpt-bouton border border-dashed border-dj-bordure px-3 py-2 text-xs text-dj-texte-muet"
        >
          <p className="min-w-0">{avisOuvertureUrl}</p>
          <button
            onClick={() => setAvisOuvertureUrl(null)}
            aria-label="Fermer ce message"
            className="flex-shrink-0 text-dj-texte-muet transition-colors hover:text-dj-texte"
          >
            <X size={14} />
          </button>
        </div>
      )}

      <div className="relative">
        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-dj-texte-muet" />
        <input
          value={recherche}
          onChange={(e) => setRecherche(e.target.value)}
          placeholder="Rechercher dans la bibliothèque publique..."
          className="w-full rounded-cgpt-bouton border border-dj-bordure bg-dj-surface py-2 pl-9 pr-3 text-sm text-dj-texte outline-none focus:border-dj-bordure-forte"
        />
      </div>

      {demandesEnAttente.length > 0 && (
        <button
          onClick={() => setPanneauDemandesOuvert(true)}
          className="flex items-center gap-2 rounded-cgpt-bouton border border-dj-accent-1 bg-dj-accent-1-conteneur px-3 py-2 text-left text-xs font-semibold text-dj-accent-1-texte"
        >
          <Bell size={14} className="flex-shrink-0" />
          {demandesEnAttente.length === 1
            ? "1 demande attend ta confirmation"
            : `${demandesEnAttente.length} demandes attendent ta confirmation`}
        </button>
      )}

      <div className="flex items-center justify-between gap-2 text-xs">
        {/* 08/09/2026, demande Bourama : dossiers présentés en premier, onglet avant "Tous". */}
        <div className="flex items-center gap-1">
          <button
            onClick={() => setOngletBiblioPublique("dossiers")}
            className={`rounded-cgpt-bouton px-2 py-1 font-semibold transition-colors ${
              ongletBiblioPublique === "dossiers" ? "bg-dj-surface-haute text-dj-texte" : "text-dj-texte-muet hover:text-dj-texte"
            }`}
          >
            Dossiers
          </button>
          <button
            onClick={() => {
              setOngletBiblioPublique("tous");
              setPileDossiers([]);
            }}
            className={`rounded-cgpt-bouton px-2 py-1 font-semibold transition-colors ${
              ongletBiblioPublique === "tous" ? "bg-dj-surface-haute text-dj-texte" : "text-dj-texte-muet hover:text-dj-texte"
            }`}
          >
            Tous
          </button>
        </div>
        {/* 08/09/2026, demande Bourama : le bouton Filtre est désormais
            toujours visible (avant, absent sur l'écran racine de l'onglet
            Dossiers), il filtre soit les fichiers (Tous / dans un
            dossier ouvert), soit les dossiers eux-mêmes par pays/niveau/
            catégorie/classe/spécialité (racine de l'onglet Dossiers), les
            deux listes utilisant les mêmes champs, comme demandé. */}
        <button
          type="button"
          onClick={() => setPanneauFiltreOuvert(true)}
          className={`flex flex-shrink-0 items-center gap-1 rounded-cgpt-bouton border px-3 py-1.5 font-semibold transition-colors ${
            nombreFiltresActifs > 0
              ? "border-dj-choisi-bordure bg-dj-choisi text-dj-texte"
              : "border-dj-bordure text-dj-texte-muet hover:text-dj-texte"
          }`}
        >
          <SlidersHorizontal size={13} />
          Filtre
          {nombreFiltresActifs > 0 && (
            <span className="rounded-full bg-dj-accent-1 px-1.5 py-0.5 text-[10px] leading-none text-white">
              {nombreFiltresActifs}
            </span>
          )}
        </button>
      </div>

      {/* Étiquettes des filtres actifs (03/09/2026), "filter feedback
          bar", chaque filtre reste visible et retirable individuellement
          sans rouvrir le panneau. */}
      {nombreFiltresActifs > 0 && (
        <div className="flex flex-wrap items-center gap-1.5 text-xs">
          {filtreType !== "tous" && listeFichiersVisible && (
            <span className="flex items-center gap-1 rounded-full border border-dj-bordure bg-dj-surface px-2.5 py-1 text-dj-texte">
              {TYPES_BIBLIO_PUBLIQUE.find((t) => t.id === filtreType)?.label}
              <button onClick={() => setFiltreType("tous")} aria-label="Retirer le filtre de type" className="text-dj-texte-muet hover:text-dj-texte">
                <X size={11} />
              </button>
            </span>
          )}
          {filtrePays && (
            <span className="flex items-center gap-1 rounded-full border border-dj-bordure bg-dj-surface px-2.5 py-1 text-dj-texte">
              {filtrePays}
              <button onClick={() => setFiltrePays("")} aria-label="Retirer le filtre de pays" className="text-dj-texte-muet hover:text-dj-texte">
                <X size={11} />
              </button>
            </span>
          )}
          {filtreNiveau && (
            <span className="flex items-center gap-1 rounded-full border border-dj-bordure bg-dj-surface px-2.5 py-1 text-dj-texte">
              {filtreNiveau}
              <button onClick={() => setFiltreNiveau("")} aria-label="Retirer le filtre de niveau" className="text-dj-texte-muet hover:text-dj-texte">
                <X size={11} />
              </button>
            </span>
          )}
          {filtreCategorie && (
            <span className="flex items-center gap-1 rounded-full border border-dj-bordure bg-dj-surface px-2.5 py-1 text-dj-texte">
              {filtreCategorie}
              <button onClick={() => setFiltreCategorie("")} aria-label="Retirer le filtre de catégorie" className="text-dj-texte-muet hover:text-dj-texte">
                <X size={11} />
              </button>
            </span>
          )}
          {filtreClasse && (
            <span className="flex items-center gap-1 rounded-full border border-dj-bordure bg-dj-surface px-2.5 py-1 text-dj-texte">
              {filtreClasse}
              <button onClick={() => setFiltreClasse("")} aria-label="Retirer le filtre de classe" className="text-dj-texte-muet hover:text-dj-texte">
                <X size={11} />
              </button>
            </span>
          )}
          {filtreSpecialite && (
            <span className="flex items-center gap-1 rounded-full border border-dj-bordure bg-dj-surface px-2.5 py-1 text-dj-texte">
              {filtreSpecialite}
              <button onClick={() => setFiltreSpecialite("")} aria-label="Retirer le filtre de spécialité" className="text-dj-texte-muet hover:text-dj-texte">
                <X size={11} />
              </button>
            </span>
          )}
          {nombreFiltresActifs > 1 && (
            <button onClick={reinitialiserFiltres} className="text-dj-texte-muet underline-offset-2 hover:text-dj-texte hover:underline">
              Tout effacer
            </button>
          )}
        </div>
      )}

      <OngletDossiersPublics analytiqueCatalogue={analytiqueCatalogue} attacheEnCours={attacheEnCours} basculerAttache={basculerAttache} contenuDossierActuel={contenuDossierActuel} creationDossierOuverte={creationDossierOuverte} creerDossier={creerDossier} dossierActuel={dossierActuel} dossierCourantId={dossierCourantId} dossierEnAttenteStatut={dossierEnAttenteStatut} dossiers={dossiers} dossiersAttachesIds={dossiersAttachesIds} envoyerDossierDirect={envoyerDossierDirect} filtresDossierCreation={filtresDossierCreation} filtreStatutDossier={filtreStatutDossier} inputDossierRef={inputDossierRef} listesFiltres={listesFiltres} nouveauNomDossier={nouveauNomDossier} nouveauStatutDossier={nouveauStatutDossier} nouvelleDescriptionDossier={nouvelleDescriptionDossier} ongletBiblioPublique={ongletBiblioPublique} ouvrirChatAvecTexte={ouvrirChatAvecTexte} ouvrirEditionFiltres={ouvrirEditionFiltres} progressionEnvoi={progressionEnvoi} reinitialiserFiltresDossier={reinitialiserFiltresDossier} selectionMultiple={selectionMultiple} setCibleDeplacement={setCibleDeplacement} setCreationDossierOuverte={setCreationDossierOuverte} setDossierEnAttenteStatut={setDossierEnAttenteStatut} setDossierEnEdition={setDossierEnEdition} setDossiers={setDossiers} setFiltresDossierCreation={setFiltresDossierCreation} setFiltreStatutDossier={setFiltreStatutDossier} setNouveauNomDossier={setNouveauNomDossier} setNouveauStatutDossier={setNouveauStatutDossier} setNouvelleDescriptionDossier={setNouvelleDescriptionDossier} setPileDossiers={setPileDossiers} setProfilOuvert={setProfilOuvert} sousDossiersAffiches={sousDossiersAffiches} supprimerDossier={supprimerDossier} uploadDossierEnCours={uploadDossierEnCours} />

      {erreursEnvoi.length > 0 && (
        <div className="flex items-start gap-2 rounded-cgpt-carte border border-[var(--dj-erreur)] bg-dj-surface p-3 text-xs text-[var(--dj-erreur)]">
          <div className="flex flex-1 flex-col gap-1">
            {erreursEnvoi.map((e, i) => (
              <p key={i}>« {e.nom} » : {e.erreur}</p>
            ))}
          </div>
          <button
            type="button"
            onClick={() => setErreursEnvoi([])}
            className="shrink-0 text-[var(--dj-erreur)]/70 hover:text-[var(--dj-erreur)]"
            aria-label="Fermer"
          >
            <X size={14} />
          </button>
        </div>
      )}

      <ListeFichiersPublics actionsPourEntree={actionsPourEntree} badgeInfoId={badgeInfoId} chargementPage={chargementPage} dossierCourantId={dossierCourantId} liste={liste} listeAffichee={listeAffichee} ongletBiblioPublique={ongletBiblioPublique} plusDeResultats={plusDeResultats} recherche={recherche} reessaiEnCoursId={reessaiEnCoursId} reessayerVectorisation={reessayerVectorisation} selectionMultiple={selectionMultiple} sentinelleRef={sentinelleRef} setBadgeInfoId={setBadgeInfoId} setEntreeOuverte={setEntreeOuverte} setListe={setListe} />

      {entreeSignalee && (
        <SignalerContenuModal
          cible={{
            typeSignalement: "bibliotheque_publique",
            bibliothequePubliqueId: entreeSignalee.id,
            libelle: entreeSignalee.nom,
          }}
          onFermer={() => setEntreeSignalee(null)}
        />
      )}

      {profilOuvert && (
        <ProfilPublicModal
          userId={profilOuvert.userId}
          compteurs={profilOuvert.compteurs}
          element={profilOuvert.element}
          onFermer={() => setProfilOuvert(null)}
        />
      )}

      {popupProfilPublicOuverte && <PopupProposerProfilPublic onFermer={fermerPopupProfilPublic} />}

      {cibleDeplacement && cibleDeplacement.type === "fichier" && (
        <GererDossiersFichierModal
          titre="Gérer les dossiers de ce fichier"
          fichierId={cibleDeplacement.entree.id}
          dossiers={dossiers ?? []}
          onTermine={(messageDemande) => {
            if (messageDemande) setMessageDemandeEnvoyee(messageDemande);
            charger(recherche);
            chargerDossiers();
          }}
          onFermer={() => setCibleDeplacement(null)}
        />
      )}

      {cibleDeplacement && cibleDeplacement.type === "dossier" && (
        <DeplacerVersModal
          titre="Déplacer ce sous-dossier vers…"
          dossiers={dossiers ?? []}
          destinationActuelleId={cibleDeplacement.dossier.id}
          onChoisir={async (dossierDestinationId) => {
            await deplacerDossierVers(cibleDeplacement.dossier, dossierDestinationId);
          }}
          onFermer={() => setCibleDeplacement(null)}
        />
      )}

      {fichierEnEdition && (
        <ModifierEntreePubliqueModal
          entree={fichierEnEdition}
          onModifie={(entreeModifiee) => {
            setListe((precedent) => (precedent ?? []).map((e) => (e.id === entreeModifiee.id ? entreeModifiee : e)));
          }}
          onFermer={() => setFichierEnEdition(null)}
        />
      )}

      {fichierEditionFiltres && (
        <EditionFiltresFichierModal
          entree={fichierEditionFiltres}
          listes={listesFiltres}
          onEnregistre={(entreeModifiee) => {
            setListe((precedent) => (precedent ?? []).map((e) => (e.id === entreeModifiee.id ? entreeModifiee : e)));
          }}
          onFermer={() => setFichierEditionFiltres(null)}
        />
      )}

      {dossierEnEdition && (
        <ModifierDossierPubliqueModal
          dossier={dossierEnEdition}
          onModifie={(nom, description) => {
            setDossiers((prev) => prev?.map((x) => (x.id === dossierEnEdition.id ? { ...x, nom, description } : x)));
          }}
          onFermer={() => setDossierEnEdition(null)}
        />
      )}

      {dossierEditionFiltres && (
        <EditionFiltresDossierModal
          nomDossier={dossierEditionFiltres.nom}
          valeurs={editionFiltres}
          onChange={setEditionFiltres}
          listes={listesFiltres}
          enregistrementEnCours={enregistrementFiltresEnCours}
          onEnregistrer={enregistrerEditionFiltres}
          onFermer={() => setDossierEditionFiltres(null)}
        />
      )}

      {messageDemandeEnvoyee && (
        <div className="fixed bottom-20 left-1/2 z-50 -translate-x-1/2 rounded-cgpt-bouton border border-dj-bordure bg-dj-surface px-4 py-2 text-sm text-dj-texte shadow-xl animate-dj-fade-in-rapide sm:bottom-6">
          {messageDemandeEnvoyee}
        </div>
      )}

      <PanneauDemandesPubliques confirmerDemande={confirmerDemande} demandeEnCoursId={demandeEnCoursId} demandesEnAttente={demandesEnAttente} dossiers={dossiers} panneauDemandesOuvert={panneauDemandesOuvert} refGlissementDemandes={refGlissementDemandes} refuserDemande={refuserDemande} setPanneauDemandesOuvert={setPanneauDemandesOuvert} />

      <VisionneuseBibliotheque
        fichier={
          entreeOuverte && entreeOuverte.url_publique
            ? {
                id: entreeOuverte.id,
                nom_fichier: entreeOuverte.nom_fichier || entreeOuverte.nom,
                type_mime: entreeOuverte.type_mime || "application/octet-stream",
                description: entreeOuverte.description || entreeOuverte.nom,
                url_publique: entreeOuverte.url_publique,
                created_at: entreeOuverte.created_at,
              }
            : null
        }
        onFermer={() => setEntreeOuverte(null)}
        onCopierVersBibliotheque={copierIdVersBiblioPerso}
        actions={entreeOuverte ? actionsPourEntree(entreeOuverte) : undefined}
      />

      {entreeModalTelechargement && entreeModalTelechargement.url_publique && (
        <TelechargerCopierModal
          titre={entreeModalTelechargement.nom}
          surCopie={() => copierIdVersBiblioPerso(entreeModalTelechargement.id)}
          surTelechargement={() => telecharger(entreeModalTelechargement.url_publique!, entreeModalTelechargement.nom)}
          onFermer={() => setEntreeModalTelechargement(null)}
        />
      )}

      {modalMultiOuverte && (
        <TelechargerCopierModal
          titre={entreesSelectionnees.length > 1 ? `${entreesSelectionnees.length} fichiers` : entreesSelectionnees[0]?.nom || "Fichier"}
          surCopie={copierSelectionVersBiblioPerso}
          surTelechargement={telechargerSelection}
          onFermer={() => setModalMultiOuverte(false)}
        />
      )}

      {fenetre}

      {compteRequisPourCopie && (
        <CompteRequisModal
          texte="Crée un compte pour copier ce document dans ta bibliothèque."
          onFerme={() => setCompteRequisPourCopie(false)}
        />
      )}

      {/* 28/08/2026, refonte "Ajouter" (demande Bourama : "le bouton +
          doit être comme en privé") : bouton flottant unique, même
          principe que EspaceBibliotheque.tsx, Fichier(s) / Texte /
          Lien. MISE À JOUR (29/08/2026) : "Nouveau dossier" ajouté ici
          aussi, en plus du bouton déjà présent dans l'onglet Dossiers,
          ouvre directement cet onglet avec le formulaire de création
          prêt, à la racine. */}
      <input
        ref={inputFichierRef}
        type="file"
        multiple
        className="hidden"
        onChange={(e) => {
          if (e.target.files) choisirFichiers(e.target.files);
          e.target.value = "";
          setMenuAjoutOuvert(false);
        }}
      />

      {menuAjoutOuvert && (
        <div className="fixed inset-0 z-40" onClick={() => setMenuAjoutOuvert(false)} />
      )}

      {/* Popup de progression de l'ENVOI (stockage) lui-même, distinct de
          l'indexation plus bas, 29/08/2026 ter, demande Bourama :
          "flottant pour pouvoir faire autre chose en attendant". Tourne
          dans l'onglet du navigateur (pas côté serveur comme
          l'indexation) : fermer l'app interromprait les fichiers pas
          encore envoyés, d'où l'avertissement, mais on peut naviguer
          ailleurs dans l'app pendant ce temps, le popup reste visible. */}
      {(envoi || uploadDossierEnCours) && progressionEnvoi && progressionEnvoi.total > 1 && (
        <div className="fixed bottom-[calc(8.25rem+var(--dj-barre-onglets-web,0px))] right-[calc(1.25rem+var(--dj-chat-lateral,0px))] dj-decale-chat z-40 flex flex-col gap-1 rounded-cgpt-bouton border border-dj-bordure bg-dj-surface px-3 py-2 text-xs text-dj-texte shadow-xl animate-dj-fade-in-rapide">
          <div className="flex items-center gap-2">
            <Loader2 size={14} className="animate-spin" />
            <span>
              Envoi : {progressionEnvoi.envoyes}/{progressionEnvoi.total} ({Math.round((progressionEnvoi.envoyes / progressionEnvoi.total) * 100)}%)
            </span>
          </div>
          <p className="text-[10px] text-dj-texte-muet">Ne ferme pas l&apos;app tant que l&apos;envoi n&apos;est pas fini.</p>
        </div>
      )}

      {/* Popup de vectorisation en arrière-plan (29/08/2026), voir
          EspaceBibliotheque.tsx pour le raisonnement complet, même
          mécanisme ici. Décalé au-dessus du popup d'envoi ci-dessus
          s'ils sont visibles en même temps. */}
      {lotVectorisation && lotVectorisation.enAttente.size > 0 && (
        <div
          className={`fixed right-[calc(1.25rem+var(--dj-chat-lateral,0px))] dj-decale-chat z-40 flex flex-col gap-1 rounded-cgpt-bouton border border-dj-bordure bg-dj-surface px-3 py-2 text-xs text-dj-texte shadow-xl animate-dj-fade-in-rapide ${
            (envoi || uploadDossierEnCours) && progressionEnvoi && progressionEnvoi.total > 1
              ? "bottom-[calc(11.5rem+var(--dj-barre-onglets-web,0px))]"
              : "bottom-[calc(8.25rem+var(--dj-barre-onglets-web,0px))]"
          }`}
        >
          <div className="flex items-center gap-2">
            <Loader2 size={14} className="animate-spin text-dj-accent-1-texte" />
            <span>
              Indexation : {lotVectorisation.total - lotVectorisation.enAttente.size}/{lotVectorisation.total} (
              {Math.round(((lotVectorisation.total - lotVectorisation.enAttente.size) / lotVectorisation.total) * 100)}%)
            </span>
          </div>
          <p className="text-[10px] text-dj-texte-muet">
            Les fichiers sont déjà disponibles. Tu peux fermer l&apos;app, ça continue côté serveur.
          </p>
        </div>
      )}

      <MenuAjoutPublic idsElementsAffiches={idsElementsAffiches} inputDossierRef={inputDossierRef} inputFichierRef={inputFichierRef} menuAjoutOuvert={menuAjoutOuvert} selectionMultiple={selectionMultiple} setCreationDossierOuverte={setCreationDossierOuverte} setMenuAjoutOuvert={setMenuAjoutOuvert} setModaleAjout={setModaleAjout} setOngletBiblioPublique={setOngletBiblioPublique} />
      {!selectionMultiple.actif && (
      <button
        onClick={async () => {
          if (await exiger()) setMenuAjoutOuvert((v) => !v);
        }}
        aria-label={menuAjoutOuvert ? "Fermer le menu d'ajout" : "Ajouter"}
        className="fixed bottom-[calc(5rem+var(--dj-barre-onglets-web,0px))] right-[calc(1.25rem+var(--dj-chat-lateral,0px))] dj-decale-chat z-40 flex h-10 w-10 items-center justify-center rounded-cgpt-bouton bg-dj-accent-1 text-white shadow-[0_4px_20px_rgba(0,0,0,0.35)] transition-transform hover:bg-dj-accent-2"
      >
        <Plus size={18} className={`transition-transform ${menuAjoutOuvert ? "rotate-45" : ""}`} />
      </button>
      )}

      <ModaleFichiersPublics ajouterFichier={ajouterFichier} champCategorie={champCategorie} champClasse={champClasse} champNiveau={champNiveau} champPays={champPays} champSpecialite={champSpecialite} description={description} envoi={envoi} erreur={erreur} fichiers={fichiers} listesFiltres={listesFiltres} modaleFichierOuverte={modaleFichierOuverte} nom={nom} progressionEnvoi={progressionEnvoi} reinitialiserChampsFiltragePublication={reinitialiserChampsFiltragePublication} retirerFichier={retirerFichier} setChampCategorie={setChampCategorie} setChampClasse={setChampClasse} setChampNiveau={setChampNiveau} setChampPays={setChampPays} setChampSpecialite={setChampSpecialite} setDescription={setDescription} setFichiers={setFichiers} setModaleFichierOuverte={setModaleFichierOuverte} setNom={setNom} />

      <ModaleAjoutPublic champCategorie={champCategorie} champClasse={champClasse} champNiveau={champNiveau} champPays={champPays} champSpecialite={champSpecialite} description={description} envoi={envoi} envoyerTexteOuLien={envoyerTexteOuLien} erreur={erreur} listesFiltres={listesFiltres} modaleAjout={modaleAjout} nom={nom} reinitialiserChampsFiltragePublication={reinitialiserChampsFiltragePublication} setChampCategorie={setChampCategorie} setChampClasse={setChampClasse} setChampNiveau={setChampNiveau} setChampPays={setChampPays} setChampSpecialite={setChampSpecialite} setDescription={setDescription} setModaleAjout={setModaleAjout} setNom={setNom} setTexteOuLien={setTexteOuLien} texteOuLien={texteOuLien} />

      {/* 03/09/2026, demande Bourama : panneau des 4 filtres (type +
          pays/niveau/catégorie), norme "un seul bouton Filtre + panneau"
          (Airbnb/Amazon/Material Design) plutôt que 4 menus séparés qui
          prendraient toute la largeur sur mobile. Chaque select
          applique son filtre immédiatement (pas de bouton "Appliquer"
          séparé), donc "Fermer" suffit. */}
      <PanneauFiltresPublics filtreCategorie={filtreCategorie} filtreClasse={filtreClasse} filtreNiveau={filtreNiveau} filtrePays={filtrePays} filtreSpecialite={filtreSpecialite} filtreType={filtreType} listeFichiersVisible={listeFichiersVisible} listesFiltres={listesFiltres} nombreFiltresActifs={nombreFiltresActifs} panneauFiltreOuvert={panneauFiltreOuvert} reinitialiserFiltres={reinitialiserFiltres} setFiltreCategorie={setFiltreCategorie} setFiltreClasse={setFiltreClasse} setFiltreNiveau={setFiltreNiveau} setFiltrePays={setFiltrePays} setFiltreSpecialite={setFiltreSpecialite} setFiltreType={setFiltreType} setPanneauFiltreOuvert={setPanneauFiltreOuvert} />

      {cibleGroupeOuverte && (
        <DeplacerVersModal
          titre="Déplacer vers…"
          dossiers={(dossiers ?? []).filter((d) => !idsDossiersSelectionnes.includes(d.id))}
          destinationActuelleId={null}
          onChoisir={deplacerSelectionVers}
          onFermer={() => setCibleGroupeOuverte(false)}
        />
      )}

      <BarreSelectionPublique attacherSelection={attacherSelection} dossierCourantId={dossierCourantId} entreesSelectionnees={entreesSelectionnees} idsDossiersSelectionnes={idsDossiersSelectionnes} partagerSelection={partagerSelection} retirerDuDossierSelection={retirerDuDossierSelection} selectionMultiple={selectionMultiple} setCibleGroupeOuverte={setCibleGroupeOuverte} setModalMultiOuverte={setModalMultiOuverte} supprimerSelection={supprimerSelection} />
    </div>
  );
}
