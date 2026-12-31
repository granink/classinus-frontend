"use client";

import {
  type ComponentProps,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { clesRequetes } from "@/lib/clesRequetes";
import {
  FolderOpen as IconDossierOuvert,
  Pencil,
  Trash2,
  Share2,
  Download,
  MessageSquare,
} from "lucide-react";
import {
  appelerApi,
  ajouterFichierBibliothequePersonnelle,
  ajouterLienBibliothequePersonnelle,
  ajouterTexteBibliothequePersonnelle,
  reessayerVectorisationBibliothequePersonnelle,
  listerDossiersBibliotheque,
  creerDossierBibliotheque,
  renommerDossierBibliotheque,
  supprimerDossierBibliotheque,
  rangerFichierDansDossier,
  retirerFichierDuDossier,
  resumerUploadBibliotheque,
  libelleErreurZip,
  type DossierBibliotheque,
} from "@/lib/api";
import { messageErreur, ErreurApi } from "@/lib/erreurs";
import { CTACompteRequis } from "./CTACompteRequis";
import { telecharger } from "@/lib/telecharger";
import { useInfoSection } from "./SectionPage";
import { lienPartage, partagerOuCopierLien } from "./ButtonPartager";
import { BarreActionsSelection, type ActionSelection } from "./BarreActionsSelection";
import { useSelectionMultiple } from "@/lib/useSelectionMultiple";
import { nomAffichageFichier } from "@/lib/nomFichierBibliotheque";
import { useMasquage } from "@/lib/useMasquage";
import { useOuvrirChatAvecTexte } from "@/lib/contexteChat";
import { ReserveAuxComptes } from "@/components/ReserveAuxComptes";
import {
  ORIGINE_ONGLETS_TOUS,
  type SousOngletBiblio,
  type OrigineOnglet,
  type FichierBiblio,
  origineDe,
  typeDe,
  URL_REGEX,
} from "./espaceBibliothequeOutils";
import { ContenuOngletBibliotheque } from "./espaceBibliotheque/ContenuOngletBibliotheque";

// `sansOnglets` (19/09/2026, demande Bourama : la Bibliothèque fonctionne
// comme Personnaliser Clovis) : sur la vraie page /bibliotheque/fichiers, le
// choix entre Perso, Publique et Dossiers du téléphone se fait désormais
// par de vraies pages voisines (voir lib/sectionsBibliotheque.tsx), donc
// la rangée d'onglets interne n'a plus à s'afficher et le composant reste
// sur la vue Perso. Absent (fenêtre flottante du chat, Mes codes) : le
// comportement d'avant est inchangé, onglets internes compris.
function EspaceBibliothequeContenu({
  dossierInitialId,
  sansOnglets = false,
}: { dossierInitialId?: string; sansOnglets?: boolean } = {}) {
  // 02/12/2026 : l'onglet « Depuis un code » et les codes d'un dossier reviennent avec le Mode pédagogique.
  const masquage = useMasquage();
  const origineOnglets = ORIGINE_ONGLETS_TOUS.filter((o) => !(masquage.codes && o.id === "code_partage"));
  // 21/08/2026, demande Bourama : "un bibliothèque publique dans la
  // section bibliothèque", bascule entre la bibliothèque perso
  // (comportement par défaut, inchangé ci-dessous) et le catalogue
  // public (nouveau composant BibliothequePublique.tsx).
  const [vue, setVue] = useState<"perso" | "publique" | "dossiers">("perso");

  // Description fixe remplacée par le bouton "i" du titre de page,
  // différente selon l'onglet ouvert (voir lib/aideSections.tsx,
  // rubriques "bibliotheque-perso" / "bibliotheque-publique" /
  // "bibliotheque-telephone"), correctif 02/09/2026, suite audit
  // Bourama. Rubrique "bibliotheque-telephone" ajoutée le 26/09/2026,
  // chantier SEO/AEO (demande Bourama) : cet onglet n'avait jusqu'ici
  // aucune bulle d'info du tout.
  useInfoSection(
    vue === "publique" ? "bibliotheque-publique" : vue === "perso" ? "bibliotheque-perso" : "bibliotheque-telephone",
  );
  const [sousOnglet, setSousOnglet] = useState<SousOngletBiblio>("tous");
  // 02/09/2026, demande Bourama : origine = nouvel onglet principal de la
  // vue Perso, "tous/documents/images/..." (SOUS_ONGLETS) passe dans un
  // bouton Filtre séparé, voir filtreOuvert, les deux filtres se
  // combinent (une origine ET un type à la fois).
  const [origineOnglet, setOrigineOnglet] = useState<OrigineOnglet>("privee");
  const [filtreOuvert, setFiltreOuvert] = useState(false);
  // 17/09/2026 (chantier persistance/cache, demande Bourama) :
  // `fichiers`/`dossiers` viennent maintenant de React Query au lieu
  // d'un useState local, la donnée est partagée entre TOUTES les
  // instances de ce composant (donc entre deux visites successives de
  // la section, même après démontage), mise en cache, et survit à un
  // rafraîchissement de page via la persistance sessionStorage (voir
  // lib/reactQuery.tsx). `chargerFichiers`/`chargerDossiers` plus bas
  // restent des fonctions de ce nom (invalidation du cache) pour ne pas
  // devoir toucher chacun de leurs nombreux points d'appel dans ce
  // fichier, seul CE QU'ELLES FONT change, pas leur signature.
  const queryClient = useQueryClient();
  const { data: fichiers } = useQuery({
    queryKey: clesRequetes.bibliothequeFichiers,
    queryFn: async () => {
      try {
        return (await appelerApi("/api/bibliotheque")) as FichierBiblio[];
      } catch (e) {
        if (e instanceof ErreurApi && e.statusCode === 401) setSansCompte(true);
        return [] as FichierBiblio[];
      }
    },
  });
  const { data: dossiers } = useQuery({
    queryKey: clesRequetes.bibliothequeDossiers,
    queryFn: async () => {
      try {
        return await listerDossiersBibliotheque();
      } catch {
        return [] as DossierBibliotheque[];
      }
    },
  });
  const [texteOuLien, setTexteOuLien] = useState("");
  const [envoi, setEnvoi] = useState(false);
  const [erreursEnvoi, setErreursEnvoi] = useState<{ nom: string; erreur: string }[]>([]);
  // 27/08/2026, refonte "Ajouter" (demande Bourama : la carte d'ajout
  // fixe prenait toute la place), remplacée par un bouton flottant
  // unique (voir JSX en bas) qui ouvre un petit menu (Importer / Texte /
  // Lien). Fichiers et dossier partagent la même entrée "Importer" (pas
  // de catégorie séparée pour dossier, demande explicite) ; Texte/Lien
  // ouvrent une mini-modale avec un champ Titre (optionnel, l'API le
  // supportait déjà côté backend mais n'était jamais exposé côté UI).
  const [menuAjoutOuvert, setMenuAjoutOuvert] = useState(false);
  const [modaleAjout, setModaleAjout] = useState<"texte" | "lien" | null>(null);
  const [titreAjout, setTitreAjout] = useState("");
  // Upload de dossier (webkitdirectory) : fonctionne sur PC et navigateur
  // mobile, PAS dans l'app native Capacitor (limite de la plateforme,
  // pas du code, pas de plugin natif dédié pour l'instant, décision de
  // Bourama). L'arborescence exacte du dossier importé (sous-dossiers
  // compris) est recréée dans Classinus, voir envoyerDossierDirect plus
  // bas pour le détail et son historique de correctifs.
  //
  // 30/08/2026, audit navigation web mobile vs natif, étape 3 : le bouton
  // s'affichait pourtant sans condition, y compris dans l'app, où
  // `webkitdirectory` ouvre un sélecteur qui ne permet PAS de choisir un
  // dossier entier (juste un tas de fichiers plats, sans arborescence),
  // ce n'est pas juste inutile, ça casse silencieusement la promesse du
  // bouton. `natifDetecte` (simple détection, pas de plugin à
  // enregistrer ici, voir BoutonFlottantTelecharger.tsx pour le même
  // schéma léger) permet de verrouiller ce cas précis sans toucher au
  // reste de l'écran.
  const [natifDetecte, setNatifDetecte] = useState(false);
  const [uploadDossierEnCours, setUploadDossierEnCours] = useState(false);
  // Visiteur sans compte (refonte "Mon espace = l'app"), section
  // auparavant inatteignable sans compte, même détection que
  // MesComportements.tsx : 401 -> CTA plutôt qu'une liste vide.
  const [sansCompte, setSansCompte] = useState(false);
  // Fenêtre de prévisualisation (17/08, Bourama : "rien pour ouvrir
  // chaque type dans l'app"), remplace l'ouverture en nouvel onglet.
  const [fichierOuvert, setFichierOuvert] = useState<FichierBiblio | null>(null);

  // Navigation par dossier : pile du fil d'ariane, null = racine.
  const [pileDossiers, setPileDossiers] = useState<{ id: string; nom: string }[]>([]);
  const dossierCourantId = pileDossiers.length > 0 ? pileDossiers[pileDossiers.length - 1].id : null;

  // 12/09/2026, chantier "Mes codes = un vrai éditeur" (demande Bourama) :
  // `dossierInitialId`, fourni par un appelant qui monte cette vue depuis
  // "Mes codes" (voir MesCodes.tsx), fait s'ouvrir directement sur ce
  // dossier au lieu de la racine, même vue Bibliothèque, pas une copie
  // réduite. N'applique qu'une fois (ref, pas de re-navigation forcée si
  // l'utilisateur remonte ensuite lui-même dans l'arborescence).
  const dossierInitialApplique = useRef(false);
  useEffect(() => {
    if (!dossierInitialId || dossierInitialApplique.current || !dossiers) return;
    dossierInitialApplique.current = true;
    const chemin: { id: string; nom: string }[] = [];
    let curseurId: string | null = dossierInitialId;
    while (curseurId) {
      const d: DossierBibliotheque | undefined = dossiers.find((x) => x.id === curseurId);
      if (!d) break;
      chemin.unshift({ id: d.id, nom: d.nom });
      curseurId = d.dossier_parent_id;
    }
    if (chemin.length > 0) {
      setVue("perso");
      setPileDossiers(chemin);
    }
  }, [dossierInitialId, dossiers]);

  const [nouveauNomDossier, setNouveauNomDossier] = useState("");
  const [creationDossierOuverte, setCreationDossierOuverte] = useState(false);
  const [dossierEnRenommage, setDossierEnRenommage] = useState<string | null>(null);
  const [fichierARanger, setFichierARanger] = useState<FichierBiblio | null>(null);
  // 25/08/2026, demande Bourama : depuis l'INTÉRIEUR d'un dossier
  // (jusque-là aucune action possible une fois dedans), pouvoir y faire
  // entrer directement des fichiers déjà existants ailleurs dans la
  // bibliothèque, même mécanique many-to-many que fichierARanger,
  // juste vue depuis l'autre sens (un dossier, plusieurs fichiers) au
  // lieu d'un fichier, plusieurs dossiers.
  const [pickerFichiersOuvert, setPickerFichiersOuvert] = useState(false);
  const [uploadDansPickerEnCours, setUploadDansPickerEnCours] = useState(false);
  // 25/08/2026, demande Bourama : "pour les fichiers existants recherche
  // qui sait il peut en voir plusieurs", filtre simple par nom, la
  // liste pouvant vite devenir longue au fur et à mesure des uploads.
  const [rechercheFichiersExistants, setRechercheFichiersExistants] = useState("");
  // 25/08/2026, demande Bourama : "pourquoi on peut glisser pousser dans
  // un dossier aussi", glisser-déposer un fichier directement sur la
  // carte d'un dossier pour l'y ranger, en plus de l'icône dossier déjà
  // sur chaque ligne (qui reste l'équivalent tactile/clavier, le
  // drag-and-drop étant inutilisable au doigt sur mobile). dossierSurvole
  // pilote juste le style de survol pendant le glisser.
  const [dossierSurvole, setDossierSurvole] = useState<string | null>(null);

  // 29/08/2026, demande Bourama : "il faut stocker puis vectoriser en
  // arrière-plan, et une barre de progression qui bouge vraiment". Le
  // fichier est désormais stocké et disponible immédiatement (voir
  // envoyerFichiersDirect etc.) ; sa vectorisation tourne à part côté
  // serveur (voir core/file_attente_vectorisation.py). `lotVectorisation`
  // suit UNIQUEMENT les fichiers ajoutés PENDANT cette session (pas tout
  // l'historique, sinon un lot de 3 fichiers noyé dans 500 déjà
  // vectorisés afficherait toujours ~100%) : `total` ne diminue jamais,
  // `enAttente` se vide au fur et à mesure (voir l'useEffect plus bas qui
  // le confronte à `fichiers` après chaque rechargement), le popup
  // disparaît de lui-même une fois `enAttente` vide.
  const [lotVectorisation, setLotVectorisation] = useState<{ total: number; enAttente: Set<string> } | null>(null);
  // Badge par fichier (en_attente/en_cours/echec) : info-bulle ouverte au
  // clic OU au survol, id du fichier concerné, null si aucune.
  const [badgeInfoId, setBadgeInfoId] = useState<string | null>(null);
  // 03/09/2026, bouton "Réessayer" (demande Bourama : un fichier en échec
  // de vectorisation restait affiché indéfiniment), id du fichier dont
  // le réessai est en cours d'appel, pour désactiver le bouton le temps
  // de la requête et éviter un double-clic.
  const [reessaiEnCoursId, setReessaiEnCoursId] = useState<string | null>(null);

  // 29/08/2026 bis, demande Bourama : "uploader 100 PDF prend quand même
  // un peu de temps", l'ENVOI lui-même (stockage, boucle séquentielle
  // fichier par fichier) a aussi besoin d'une vraie progression, pas
  // seulement la vectorisation qui vient après. progressionEnvoi suit
  // "combien de fichiers sont déjà passés" sur le lot en cours d'envoi
  // (succès + échecs confondus, un échec fait quand même avancer la
  // barre, il ne bloque pas les suivants) ; réinitialisé à null une fois
  // l'envoi terminé (voir finally de chaque fonction d'envoi).
  const [progressionEnvoi, setProgressionEnvoi] = useState<{ total: number; envoyes: number } | null>(null);

  function suivreVectorisation(ids: string[]) {
    if (ids.length === 0) return;
    setLotVectorisation((precedent) => {
      const enAttente = new Set(precedent?.enAttente ?? []);
      ids.forEach((id) => enAttente.add(id));
      return { total: (precedent?.total ?? 0) + ids.length, enAttente };
    });
  }

  // 03/09/2026, bouton "Réessayer" (demande Bourama, voir badge plus bas
  // dans le rendu) : relance immédiatement la vectorisation d'un fichier
  // "echec" (voir api/bibliotheque_utilisateur.py:reessayer_vectorisation).
  // Mise à jour optimiste du statut local à "en_attente" pour que le
  // point rouge redevienne aussitôt le spinner (en_attente/en_cours),
  // sans attendre le prochain rechargement de la liste, suivreVectorisation
  // le raccroche au popup de progression comme un fichier normalement en
  // cours de traitement.
  async function reessayerVectorisation(f: FichierBiblio) {
    setReessaiEnCoursId(f.id);
    try {
      await reessayerVectorisationBibliothequePersonnelle(f.id);
      queryClient.setQueryData<FichierBiblio[]>(clesRequetes.bibliothequeFichiers, (precedent) =>
        precedent?.map((ligne) =>
          ligne.id === f.id ? { ...ligne, statut_vectorisation: "en_attente" } : ligne
        ) ?? precedent
      );
      suivreVectorisation([f.id]);
      setBadgeInfoId(null);
    } catch (e) {
      alert(messageErreur(e));
    } finally {
      setReessaiEnCoursId(null);
    }
  }

  // 30/08/2026, étape 3 (voir commentaire sur natifDetecte plus haut) :
  // détection légère au montage, jamais mise à jour ensuite (pas besoin,
  // la plateforme ne change pas en cours de session).
  useEffect(() => {
    let annule = false;
    import("@capacitor/core").then(({ Capacitor }) => {
      if (!annule && Capacitor.isNativePlatform()) setNatifDetecte(true);
    });
    return () => {
      annule = true;
    };
  }, []);

  // Retire du lot suivi tout fichier qui n'est plus "en_attente"/"en_cours"
  // dès qu'un rechargement de `fichiers` le confirme, popup à jour sans
  // jamais avoir besoin d'actualiser la page.
  useEffect(() => {
    if (!fichiers || !lotVectorisation || lotVectorisation.enAttente.size === 0) return;
    const enAttenteSuivant = new Set(lotVectorisation.enAttente);
    let modifie = false;
    for (const f of fichiers) {
      if (
        enAttenteSuivant.has(f.id) &&
        f.statut_vectorisation !== "en_attente" &&
        f.statut_vectorisation !== "en_cours"
      ) {
        enAttenteSuivant.delete(f.id);
        modifie = true;
      }
    }
    if (modifie) setLotVectorisation({ total: lotVectorisation.total, enAttente: enAttenteSuivant });
    // Relancé seulement quand fichiers change : les autres valeurs lues par l'effet ne doivent pas le relancer.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fichiers]);

  // Tant qu'il reste des fichiers en attente/en cours, on réinterroge le
  // serveur régulièrement (le plus simple à maintenir, cf. décision du
  // 29/08), jamais de rechargement de PAGE, juste un nouvel appel API.
  useEffect(() => {
    if (!lotVectorisation || lotVectorisation.enAttente.size === 0) return;
    const intervalle = setInterval(() => chargerFichiers(), 3000);
    return () => clearInterval(intervalle);
    // Relancé seulement quand lotVectorisation?.enAttente.size change : les autres valeurs lues par l'effet ne doivent pas le relancer.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lotVectorisation?.enAttente.size]);

  async function deposerFichierDansDossier(dossierId: string, fichierId: string) {
    setDossierSurvole(null);
    try {
      await rangerFichierDansDossier(dossierId, fichierId);
      chargerDossiers();
    } catch (e) {
      window.alert(messageErreur(e));
    }
  }

  // Le chargement initial est désormais entièrement porté par les deux
  // useQuery plus haut (React Query charge seul au montage, et sert le
  // cache existant sans reguêter si une autre section l'a déjà rempli
  // récemment), l'ancien useEffect(() => { chargerFichiers();
  // chargerDossiers(); }, []) est donc retiré, il ferait sinon doublon.
  //
  // chargerFichiers/chargerDossiers restent des fonctions de ce nom
  // uniquement pour ne pas devoir toucher chacun de leurs nombreux
  // points d'appel dans ce fichier (upload, suppression, renommage...) :
  // avant, elles refaisaient l'appel API et réécrivaient l'état local ;
  // maintenant, elles invalident la clé de cache correspondante, ce qui
  // déclenche automatiquement un nouveau fetch en arrière-plan et met à
  // jour toute instance de ce composant qui l'observe, y compris une
  // autre section ouverte ailleurs qui dépendrait de la même donnée.
  function chargerFichiers() {
    queryClient.invalidateQueries({ queryKey: clesRequetes.bibliothequeFichiers });
  }

  function chargerDossiers() {
    queryClient.invalidateQueries({ queryKey: clesRequetes.bibliothequeDossiers });
  }

  const fichiersParId = useMemo(() => {
    const m = new Map<string, FichierBiblio>();
    (fichiers ?? []).forEach((f) => m.set(f.id, f));
    return m;
  }, [fichiers]);

  // Un fichier est "libre" s'il n'est rangé dans aucun dossier : il
  // n'apparaît alors qu'à la racine, jamais dans un dossier.
  const idsFichiersRanges = useMemo(() => {
    const s = new Set<string>();
    (dossiers ?? []).forEach((d) => d.fichier_ids.forEach((id) => s.add(id)));
    return s;
  }, [dossiers]);

  const enfantsDe = useMemo(() => {
    const m = new Map<string | null, DossierBibliotheque[]>();
    (dossiers ?? []).forEach((d) => {
      const cle = d.dossier_parent_id;
      if (!m.has(cle)) m.set(cle, []);
      m.get(cle)!.push(d);
    });
    return m;
  }, [dossiers]);

  // Un dossier contient un fichier du type/origine filtrés s'il en a un
  // directement, OU si un de ses sous-dossiers (récursivement) en a un.
  // CORRECTIF 02/09/2026 : combine maintenant origine (onglet principal)
  // ET type (bouton Filtre), c'est ce qui fait apparaître les dossiers
  // publics attachés (mirroir, voir core/dossiers_publics_attaches.py) au
  // bon endroit, dans l'onglet "Depuis public" et nulle part ailleurs,
  // sans rien coder de spécifique aux dossiers publics : ils sont juste
  // des dossiers normaux dont les fichiers ont origine="publique".
  // CORRECTIF 11/09/2026 : un dossier reçu via un code (d.recu_de, mirroir
  // voir api/dossiers_bibliotheque.py::lister) appartient exclusivement
  // à l'onglet "Depuis code", qu'il ait des fichiers ou non et quel que
  // soit leur type, il n'apparaît nulle part ailleurs. Remplace l'ancien
  // regroupement "Depuis un code" affiché en double à l'intérieur de
  // chaque onglet (ajouté le 07/09, faisait doublon avec ce système
  // d'onglets par origine qui existait déjà depuis le 04/09).
  function dossierContientType(dossierId: string, type: SousOngletBiblio, origine: OrigineOnglet): boolean {
    const dossier = (dossiers ?? []).find((d) => d.id === dossierId);
    if (!dossier) return false;
    if (dossier.recu_de) return origine === "code_partage";
    const aUnFichierCorrespondant = dossier.fichier_ids.some((fid) => {
      const f = fichiersParId.get(fid);
      if (!f || origineDe(f) !== origine) return false;
      return type === "tous" || typeDe(f) === type;
    });
    if (aUnFichierCorrespondant) return true;
    const enfants = enfantsDe.get(dossierId) ?? [];
    return enfants.some((e) => dossierContientType(e.id, type, origine));
  }

  // Un dossier est entièrement vide s'il n'a aucun fichier, ni lui ni
  // aucun de ses sous-dossiers à aucun niveau, ce cas reste toujours
  // affiché, même dans un onglet/filtre qui ne matcherait normalement
  // rien (demande Bourama, 11/09/2026). Ne s'applique jamais à un dossier
  // reçu via un code (d.recu_de) : celui-ci suit uniquement la règle
  // d'origine ci-dessus, sinon il réapparaîtrait à tort dans tous les
  // onglets dès qu'il est vide.
  function dossierEstVide(dossierId: string): boolean {
    const dossier = (dossiers ?? []).find((d) => d.id === dossierId);
    if (!dossier) return true;
    if (dossier.recu_de) return false;
    if (dossier.fichier_ids.length > 0) return false;
    const enfants = enfantsDe.get(dossierId) ?? [];
    return enfants.every((e) => dossierEstVide(e.id));
  }

  const sousDossiersAffiches = useMemo(() => {
    const enfants = enfantsDe.get(dossierCourantId) ?? [];
    return enfants.filter((d) => dossierEstVide(d.id) || dossierContientType(d.id, sousOnglet, origineOnglet));
    // Relancé seulement quand l'une des 5 valeurs de la liste change : les autres valeurs lues par l'effet ne doivent pas le relancer.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [enfantsDe, dossierCourantId, sousOnglet, origineOnglet, fichiersParId]);

  const fichiersAffiches = useMemo(() => {
    // CORRECTIF 2026-08-27 (bug remonté par Bourama : "d'abord liste
    // plate, ensuite ça se range"), fichiers et dossiers se chargent
    // en parallèle (deux appels API séparés, voir useEffect plus haut).
    // Si `fichiers` arrive avant `dossiers`, idsFichiersRanges est
    // encore vide (basé sur `dossiers ?? []`) : TOUS les fichiers
    // semblent "libres" un court instant, d'où le flash à plat avant
    // que le rangement ne s'applique une fois `dossiers` arrivé. On
    // attend maintenant que les DEUX soient chargés avant de calculer
    // quoi que ce soit (voir le Skeleton affiché plus bas tant que
    // fichiersAffiches est null).
    if (!fichiers || !dossiers) return null;
    let base: FichierBiblio[];
    if (dossierCourantId === null) {
      base = fichiers.filter((f) => !idsFichiersRanges.has(f.id));
    } else {
      const dossier = dossiers.find((d) => d.id === dossierCourantId);
      const ids = new Set(dossier?.fichier_ids ?? []);
      base = fichiers.filter((f) => ids.has(f.id));
    }
    base = base.filter((f) => origineDe(f) === origineOnglet);
    if (sousOnglet === "tous") return base;
    return base.filter((f) => typeDe(f) === sousOnglet);
  }, [fichiers, dossiers, dossierCourantId, idsFichiersRanges, sousOnglet, origineOnglet]);

  // 12/09/2026, demande Bourama : sélection multiple, disponible partout
  // dans la Bibliothèque et après filtre/recherche, idsElementsAffiches
  // reflète toujours ce qui est réellement visible à l'écran (dossiers
  // avant fichiers, même ordre que le rendu plus bas), condition pour que
  // "Tout sélectionner" et la sélection par plage (Shift) restent correctes
  // une fois un filtre ou une recherche appliqués.
  const idsElementsAffiches = useMemo(
    () => [...sousDossiersAffiches.map((d) => d.id), ...(fichiersAffiches ?? []).map((f) => f.id)],
    [sousDossiersAffiches, fichiersAffiches]
  );
  const selectionMultiple = useSelectionMultiple(idsElementsAffiches);
  const ouvrirChatAvecTexte = useOuvrirChatAvecTexte();
  const idsDossiersSelectionnes = sousDossiersAffiches
    .filter((d) => selectionMultiple.selection.has(d.id))
    .map((d) => d.id);
  const fichiersSelectionnes = (fichiersAffiches ?? []).filter((f) => selectionMultiple.selection.has(f.id));

  // Chantier agent applicatif : le POC de câblage manuel (16/09/2026) a
  // été retiré (17/09/2026, voir plan-scan-generique-agent-applicatif.md)
  // le scan générique (lib/scanElementsInteractifs.ts) détecte
  // maintenant automatiquement ces boutons, sans déclaration à la main.

  // 25/08/2026, demande Bourama ("le dossier est juste là et point") :
// tant qu'on est DANS un dossier, un ajout (fichier, texte, lien) doit y
// atterrir directement, avant ce correctif, ajouter() ignorait
// totalement dossierCourantId, tout finissait "libre" à la racine, et il
// fallait sortir du dossier pour aller "ranger" le fichier après coup.
async function envoyerFichiersDirect(fichiersChoisis: FileList | File[]) {
    const liste = Array.from(fichiersChoisis);
    if (liste.length === 0) return;
    setEnvoi(true);
    setErreursEnvoi([]);
    setProgressionEnvoi({ total: liste.length, envoyes: 0 });
    const erreurs: { nom: string; erreur: string }[] = [];
    const idsAVectoriser: string[] = [];
    try {
      for (const fichier of liste) {
        try {
          const ligne = await ajouterFichierBibliothequePersonnelle(fichier, "", "", dossierCourantId ?? undefined);
          const resume = resumerUploadBibliotheque(ligne);
          idsAVectoriser.push(...resume.idsAVectoriser);
          if (resume.estZip) {
            for (const e of resume.erreurs ?? []) erreurs.push({ nom: `${fichier.name} › ${e.nom}`, erreur: libelleErreurZip(e.raison) });
          } else if (dossierCourantId && (ligne as { id?: string })?.id) {
            await rangerFichierDansDossier(dossierCourantId, (ligne as { id: string }).id);
          }
        } catch (e) {
          erreurs.push({ nom: fichier.name, erreur: messageErreur(e) });
        }
        setProgressionEnvoi((p) => (p ? { total: p.total, envoyes: p.envoyes + 1 } : p));
      }
      setErreursEnvoi(erreurs);
      suivreVectorisation(idsAVectoriser);
      chargerFichiers();
      chargerDossiers();
    } finally {
      setEnvoi(false);
      setProgressionEnvoi(null);
    }
  }

  // 27/08/2026, demande Bourama : upload d'un dossier entier depuis
  // l'appareil (voir champ webkitdirectory sur l'input plus bas). Web/PC
  // + navigateur mobile uniquement (voir commentaire sur
  // uploadDossierEnCours plus haut).
  // CORRECTIF (27/08, même jour) : la première version mettait tous les
  // fichiers à plat dans un seul dossier, Bourama veut l'arborescence
  // EXACTE (sous-dossiers compris), comme sur son PC. webkitRelativePath
  // donne le chemin complet par fichier (ex: "Cours/Chimie/td1.pdf") ; on
  // recrée chaque segment de dossier une seule fois (cache par chemin),
  // récursivement du parent vers l'enfant, avant d'y ranger le fichier.
  // CORRECTIF 2 (27/08, retour Bourama : "des sous-dossiers toujours pas
  // traités, ça reste à plat") : si la création d'UN segment de dossier
  // échouait (aléa réseau, session, etc.), l'ancien code renvoyait
  // `undefined` pour ce chemin, indiscernable du cas "à la racine,
  // c'est normal", et continuait quand même à uploader tous les
  // fichiers de ce sous-dossier (et de ses propres sous-dossiers), qui
  // finissaient donc "libres" à la racine, à plat, avec pour seul indice
  // une ligne d'erreur unique sur le DOSSIER (jamais sur les fichiers
  // eux-mêmes, invisible si on n'a pas fait défiler). Un dossier créé
  // avec succès mémorise maintenant son id ; un dossier en échec
  // mémorise un échec explicite et le fait REMONTER (throw) à tous ses
  // descendants, un fichier n'est donc plus jamais envoyé "au cas où"
  // dans le mauvais endroit : soit il part au bon endroit, soit il ne
  // part pas du tout, avec une erreur claire et complète (chemin entier,
  // pas juste le nom du fichier) dans erreursEnvoi.
  async function envoyerDossierDirect(fichiersChoisis: FileList | File[]) {
    const liste = Array.from(fichiersChoisis) as (File & { webkitRelativePath?: string })[];
    if (liste.length === 0) return;
    setUploadDossierEnCours(true);
    setErreursEnvoi([]);
    setProgressionEnvoi({ total: liste.length, envoyes: 0 });
    const erreurs: { nom: string; erreur: string }[] = [];
    const idsAVectoriser: string[] = [];
    const dossiersCrees = new Map<string, string | null>();

    async function obtenirDossierPourChemin(segments: string[]): Promise<string | undefined> {
      if (segments.length === 0) return dossierCourantId ?? undefined;
      const chemin = segments.join("/");
      if (dossiersCrees.has(chemin)) {
        const id = dossiersCrees.get(chemin);
        if (id === null) throw new Error(`Le dossier « ${segments[segments.length - 1]} » n'a pas pu être créé`);
        return id;
      }
      // Propage naturellement une éventuelle erreur du parent, on ne
      // tente jamais de créer un sous-dossier sous un parent en échec.
      const parentId = await obtenirDossierPourChemin(segments.slice(0, -1));
      const nom = segments[segments.length - 1];
      let id: string | undefined;
      try {
        const dossier = await creerDossierBibliotheque(nom, parentId);
        id = dossier?.id;
      } catch {
        id = undefined;
      }
      dossiersCrees.set(chemin, id ?? null);
      if (!id) throw new Error(`Le dossier « ${nom} » n'a pas pu être créé`);
      return id;
    }

    try {
      for (const fichier of liste) {
        const chemin = fichier.webkitRelativePath || fichier.name;
        try {
          const segmentsDossier = chemin.split("/").slice(0, -1);
          const dossierId = await obtenirDossierPourChemin(segmentsDossier);
          const ligne = await ajouterFichierBibliothequePersonnelle(fichier, "", "", dossierId ?? undefined);
          const resume = resumerUploadBibliotheque(ligne);
          idsAVectoriser.push(...resume.idsAVectoriser);
          if (resume.estZip) {
            for (const e of resume.erreurs ?? []) erreurs.push({ nom: `${chemin} › ${e.nom}`, erreur: libelleErreurZip(e.raison) });
          } else if ((ligne as { id?: string })?.id && dossierId) {
            // Léger réessai (26/08, aléa réseau ponctuel observé sur
            // de longs envois séquentiels) : un fichier déjà envoyé ne
            // doit pas finir orphelin (non rangé, donc "à plat") pour
            // un simple blip, 1 nouvelle tentative avant d'abandonner.
            try {
              await rangerFichierDansDossier(dossierId, (ligne as { id: string }).id);
            } catch {
              await rangerFichierDansDossier(dossierId, (ligne as { id: string }).id);
            }
          }
        } catch (e) {
          erreurs.push({ nom: chemin, erreur: messageErreur(e) });
        }
        setProgressionEnvoi((p) => (p ? { total: p.total, envoyes: p.envoyes + 1 } : p));
      }
      setErreursEnvoi(erreurs);
      suivreVectorisation(idsAVectoriser);
      chargerFichiers();
      chargerDossiers();
    } catch (e) {
      window.alert(messageErreur(e));
    } finally {
      setUploadDossierEnCours(false);
      setProgressionEnvoi(null);
    }
  }

  // 27/08/2026, demande Bourama : champ Titre exposé pour texte/lien
  // (déjà supporté côté API, jamais branché côté UI). Le type
  // (texte/lien) vient désormais du bouton cliqué dans le menu du FAB
  // (modaleAjout), plus besoin de deviner via URL_REGEX, gardé en
  // repli si jamais modaleAjout est null.
  async function envoyerTexteOuLien() {
    const contenu = texteOuLien.trim();
    if (!contenu) return;
    const titre = titreAjout.trim();
    setEnvoi(true);
    setErreursEnvoi([]);
    try {
      const estLien = modaleAjout === "lien" || (modaleAjout === null && URL_REGEX.test(contenu));
      const ligne = estLien
        ? await ajouterLienBibliothequePersonnelle(contenu, titre || undefined)
        : await ajouterTexteBibliothequePersonnelle(contenu, titre || undefined);
      if (dossierCourantId && ligne?.id) {
        await rangerFichierDansDossier(dossierCourantId, ligne.id);
      }
      if (ligne?.statut_vectorisation === "en_attente" && ligne.id) suivreVectorisation([ligne.id]);
      setTexteOuLien("");
      setTitreAjout("");
      setModaleAjout(null);
      chargerFichiers();
      chargerDossiers();
    } catch (e) {
      setErreursEnvoi([{ nom: titre || contenu, erreur: messageErreur(e) }]);
    } finally {
      setEnvoi(false);
    }
  }

  async function supprimer(id: string, nom: string) {
    if (!window.confirm(`Supprimer « ${nom} » de ta bibliothèque ?`)) return;
    try {
      await appelerApi(`/api/bibliotheque/${id}`, { method: "DELETE" });
      chargerFichiers();
      chargerDossiers();
    } catch (e) {
      window.alert(messageErreur(e));
    }
  }

  // 17/09/2026, demande Bourama : un CTA "avec l'IA" sur chaque fichier,
  // sur la carte ET dans l'aperçu une fois ouvert (même liste d'actions
  // passée aux deux, voir <VisionneuseBibliotheque actions=...> plus bas
  // avant cet ajout, l'aperçu perso n'avait AUCUN menu d'actions,
  // contrairement à la bibliothèque publique).
  function actionsPourFichier(f: FichierBiblio) {
    return [
      {
        cle: "discuter-ia",
        label: "Discuter avec l'IA",
        icone: <MessageSquare size={14} />,
        onClick: () =>
          ouvrirChatAvecTexte(
            `Je veux discuter du fichier id ${f.id}. ` +
              `Utilise l'outil gerer_document_bibliotheque (action "lire_entier") avec cet id pour voir de quoi il s'agit, ` +
              `puis discutons-en ensemble.`
          ),
      },
      {
        cle: "partager",
        label: "Partager",
        icone: <Share2 size={14} />,
        onClick: () => partagerOuCopierLien(lienPartage("fichier-perso", f.id), nomAffichageFichier(f)),
      },
      {
        cle: "ranger",
        label: "Ranger dans un dossier",
        icone: <IconDossierOuvert size={14} />,
        onClick: () => setFichierARanger(f),
      },
      {
        cle: "supprimer",
        label: "Supprimer",
        icone: <Trash2 size={14} />,
        onClick: () => supprimer(f.id, nomAffichageFichier(f)),
        destructif: true,
      },
    ];
  }

  async function creerDossier() {
    // Nom optionnel (28/08, demande Bourama, retrofit depuis le catalogue public), l'API se rabat sur "Nouveau dossier" si vide.
    const nom = nouveauNomDossier.trim();
    try {
      await creerDossierBibliotheque(nom, dossierCourantId ?? undefined);
      setNouveauNomDossier("");
      setCreationDossierOuverte(false);
      chargerDossiers();
    } catch (e) {
      window.alert(messageErreur(e));
    }
  }

  async function renommerDossier(dossierId: string, nom: string) {
    const nouveauNom = nom.trim();
    if (!nouveauNom) return;
    try {
      await renommerDossierBibliotheque(dossierId, nouveauNom);
      setDossierEnRenommage(null);
      chargerDossiers();
    } catch (e) {
      window.alert(messageErreur(e));
    }
  }

  async function supprimerDossier(dossierId: string, nom: string) {
    if (
      !window.confirm(
        `Supprimer le dossier « ${nom} » ? Les fichiers qu'il contient et qui ne sont dans aucun autre dossier seront supprimés avec lui.`
      )
    )
      return;
    try {
      await supprimerDossierBibliotheque(dossierId);
      if (pileDossiers.some((d) => d.id === dossierId)) {
        setPileDossiers((p) => p.slice(0, p.findIndex((d) => d.id === dossierId)));
      }
      chargerDossiers();
      chargerFichiers();
    } catch (e) {
      window.alert(messageErreur(e));
    }
  }

  async function basculerRangement(dossierId: string, dejaRange: boolean) {
    if (!fichierARanger) return;
    try {
      if (dejaRange) {
        await retirerFichierDuDossier(dossierId, fichierARanger.id);
      } else {
        await rangerFichierDansDossier(dossierId, fichierARanger.id);
      }
      chargerDossiers();
    } catch (e) {
      window.alert(messageErreur(e));
    }
  }

  // 12/09/2026, sélection multiple (demande Bourama) : Supprimer et
  // Partager restent valables quel que soit le mélange fichiers/dossiers
  // coché, Ranger uniquement si des fichiers sont cochés (voir barre
  // d'actions plus bas qui construit la liste selon ce qui est coché).
  async function supprimerSelection() {
    const total = idsDossiersSelectionnes.length + fichiersSelectionnes.length;
    if (total === 0) return;
    if (!window.confirm(`Supprimer ${total} élément${total > 1 ? "s" : ""} sélectionné${total > 1 ? "s" : ""} ?`)) return;
    try {
      for (const dossierId of idsDossiersSelectionnes) {
        await supprimerDossierBibliotheque(dossierId);
      }
      for (const f of fichiersSelectionnes) {
        await appelerApi(`/api/bibliotheque/${f.id}`, { method: "DELETE" });
      }
      selectionMultiple.desactiver();
      chargerFichiers();
      chargerDossiers();
    } catch (e) {
      window.alert(messageErreur(e));
    }
  }

  async function partagerSelection() {
    const liens = [
      ...idsDossiersSelectionnes.map((id) => lienPartage("dossier-perso", id)),
      ...fichiersSelectionnes.map((f) => lienPartage("fichier-perso", f.id)),
    ];
    if (liens.length === 0) return;
    if (liens.length === 1 && typeof navigator !== "undefined" && navigator.share) {
      try {
        await navigator.share({ url: liens[0] });
        return;
      } catch {
        return;
      }
    }
    try {
      await navigator.clipboard.writeText(liens.join("\n"));
      window.alert(`${liens.length} lien${liens.length > 1 ? "s" : ""} copié${liens.length > 1 ? "s" : ""}.`);
    } catch {
      window.prompt("Copie ces liens :", liens.join("\n"));
    }
  }

  async function telechargerSelection() {
    for (const f of fichiersSelectionnes) {
      telecharger(f.url_publique, f.nom_fichier);
    }
  }

  // "Ranger" en groupe (12/09/2026) : à la différence du rangement d'un
  // seul fichier (fichierARanger, cases à cocher par dossier), choisir un
  // dossier ici l'ajoute pour TOUS les fichiers cochés d'un coup, pas de
  // retrait en groupe, la notion "déjà dans ce dossier" n'étant pas la
  // même pour chaque fichier sélectionné.
  const [rangerEnGroupeOuvert, setRangerEnGroupeOuvert] = useState(false);
  async function rangerSelectionDans(dossierId: string) {
    try {
      for (const f of fichiersSelectionnes) {
        await rangerFichierDansDossier(dossierId, f.id);
      }
      setRangerEnGroupeOuvert(false);
      selectionMultiple.desactiver();
      chargerDossiers();
    } catch (e) {
      window.alert(messageErreur(e));
    }
  }

  // 25/08/2026, demande Bourama : "ajouter des fichiers ici doit aussi
  // avoir upload direct, pas obligatoirement choisir", le picker
  // n'offrait jusque-là que des fichiers DÉJÀ existants ailleurs dans la
  // bibliothèque. Upload direct depuis ce même panneau, rangé
  // immédiatement dans le dossier ouvert (identique à ajouter() plus
  // haut quand on est dans un dossier), sans fermer le picker pour
  // pouvoir enchaîner plusieurs fichiers.
  async function uploaderDirectementDansDossier(fichiersChoisis: FileList | File[]) {
    if (dossierCourantId === null) return;
    setUploadDansPickerEnCours(true);
    const liste = Array.from(fichiersChoisis);
    setProgressionEnvoi({ total: liste.length, envoyes: 0 });
    const idsAVectoriser: string[] = [];
    try {
      for (const fichier of liste) {
        try {
          const ligne = await ajouterFichierBibliothequePersonnelle(fichier, "", "", dossierCourantId);
          const resume = resumerUploadBibliotheque(ligne);
          idsAVectoriser.push(...resume.idsAVectoriser);
          if (resume.estZip) {
            for (const e of resume.erreurs ?? []) window.alert(`${fichier.name} › ${e.nom} : ${libelleErreurZip(e.raison)}`);
          } else if ((ligne as { id?: string })?.id) {
            await rangerFichierDansDossier(dossierCourantId, (ligne as { id: string }).id);
          }
        } catch (e) {
          window.alert(`${fichier.name} : ${messageErreur(e)}`);
        }
        setProgressionEnvoi((p) => (p ? { total: p.total, envoyes: p.envoyes + 1 } : p));
      }
      suivreVectorisation(idsAVectoriser);
      chargerFichiers();
      chargerDossiers();
    } finally {
      setUploadDansPickerEnCours(false);
      setProgressionEnvoi(null);
    }
  }

  if (sansCompte && vue === "perso") {
    return <CTACompteRequis texte="Crée un compte pour avoir ta propre bibliothèque de documents." />;
  }

  return (
    <div className="flex flex-col gap-4">
      {/* Onglets Perso/Publique/Dossiers, passés en composant partagé
          OngletsSegment le 31/08/2026 (fini le pattern soulignement web),
          voir OngletsSegment.tsx pour le détail. Fusion Dossiers du
          téléphone (26/08/2026, décision Bourama) : même plugin natif que
          la bibliothèque perso/publique mais source différente (SAF
          système, pas les fichiers Classinus), voir /areas/clovis.md. Le
          composant lui-même gère déjà son état "disponible seulement sur
          mobile" (usePluginNatif), donc pas de logique conditionnelle à
          dupliquer ici. */}
      {/* Rangée Perso/Publique/Dossiers : doublon avec les pastilles
          fixes de SectionPage (voir lib/sectionsBibliotheque.tsx) -> retirée.
          Les pastilles de la grande barre font le même travail, sans bouger. */}

      <ContenuOngletBibliotheque actionsPourFichier={actionsPourFichier} badgeInfoId={badgeInfoId} basculerRangement={basculerRangement} chargerDossiers={chargerDossiers} creationDossierOuverte={creationDossierOuverte} creerDossier={creerDossier} deposerFichierDansDossier={deposerFichierDansDossier} dossierCourantId={dossierCourantId} dossierEnRenommage={dossierEnRenommage} dossiers={dossiers} dossierSurvole={dossierSurvole} envoi={envoi} envoyerDossierDirect={envoyerDossierDirect} envoyerFichiersDirect={envoyerFichiersDirect} envoyerTexteOuLien={envoyerTexteOuLien} erreursEnvoi={erreursEnvoi} fichierARanger={fichierARanger} fichierOuvert={fichierOuvert} fichiers={fichiers} fichiersAffiches={fichiersAffiches} fichiersSelectionnes={fichiersSelectionnes} filtreOuvert={filtreOuvert} idsElementsAffiches={idsElementsAffiches} lotVectorisation={lotVectorisation} masquage={masquage} menuAjoutOuvert={menuAjoutOuvert} modaleAjout={modaleAjout} natifDetecte={natifDetecte} nouveauNomDossier={nouveauNomDossier} origineOnglet={origineOnglet} origineOnglets={origineOnglets} pickerFichiersOuvert={pickerFichiersOuvert} pileDossiers={pileDossiers} progressionEnvoi={progressionEnvoi} rangerEnGroupeOuvert={rangerEnGroupeOuvert} rangerSelectionDans={rangerSelectionDans} rechercheFichiersExistants={rechercheFichiersExistants} reessaiEnCoursId={reessaiEnCoursId} reessayerVectorisation={reessayerVectorisation} renommerDossier={renommerDossier} selectionMultiple={selectionMultiple} setBadgeInfoId={setBadgeInfoId} setCreationDossierOuverte={setCreationDossierOuverte} setDossierEnRenommage={setDossierEnRenommage} setDossierSurvole={setDossierSurvole} setErreursEnvoi={setErreursEnvoi} setFichierARanger={setFichierARanger} setFichierOuvert={setFichierOuvert} setFiltreOuvert={setFiltreOuvert} setMenuAjoutOuvert={setMenuAjoutOuvert} setModaleAjout={setModaleAjout} setNouveauNomDossier={setNouveauNomDossier} setOrigineOnglet={setOrigineOnglet} setPickerFichiersOuvert={setPickerFichiersOuvert} setPileDossiers={setPileDossiers} setRangerEnGroupeOuvert={setRangerEnGroupeOuvert} setRechercheFichiersExistants={setRechercheFichiersExistants} setSousOnglet={setSousOnglet} setTexteOuLien={setTexteOuLien} setTitreAjout={setTitreAjout} sousDossiersAffiches={sousDossiersAffiches} sousOnglet={sousOnglet} supprimerDossier={supprimerDossier} texteOuLien={texteOuLien} titreAjout={titreAjout} uploadDansPickerEnCours={uploadDansPickerEnCours} uploadDossierEnCours={uploadDossierEnCours} uploaderDirectementDansDossier={uploaderDirectementDansDossier} vue={vue} />

      {selectionMultiple.actif && selectionMultiple.nombreSelectionne > 0 && (
        <BarreActionsSelection
          nombreSelectionne={selectionMultiple.nombreSelectionne}
          toutEstSelectionne={selectionMultiple.toutEstSelectionne}
          onToutSelectionner={selectionMultiple.toutSelectionner}
          onToutDeselectionner={selectionMultiple.toutDeselectionner}
          onFermer={selectionMultiple.desactiver}
          actions={(() => {
            // 12/09/2026, demande Bourama : classement explicite par
            // composition de la sélection, que des fichiers -> toutes
            // les actions fichier ; que des dossiers -> toutes les
            // actions dossier ; mélange -> seulement les actions
            // communes aux deux (Partager, Supprimer). Renommer reste à
            // part : jamais en groupe, seulement 1 seul dossier coché.
            const queDesFichiers = fichiersSelectionnes.length > 0 && idsDossiersSelectionnes.length === 0;
            const queDesDossiers = idsDossiersSelectionnes.length > 0 && fichiersSelectionnes.length === 0;
            const liste: ActionSelection[] = [];
            liste.push({ cle: "partager", label: "Partager", icone: <Share2 size={14} />, onClick: partagerSelection });
            if (queDesFichiers) {
              liste.push({
                cle: "ranger",
                label: "Ranger dans un dossier",
                icone: <IconDossierOuvert size={14} />,
                onClick: () => setRangerEnGroupeOuvert(true),
              });
              liste.push({
                cle: "telecharger",
                label: "Télécharger",
                icone: <Download size={14} />,
                onClick: telechargerSelection,
              });
            }
            if (queDesDossiers && idsDossiersSelectionnes.length === 1) {
              const dossier = sousDossiersAffiches.find((d) => d.id === idsDossiersSelectionnes[0]);
              if (dossier) {
                liste.push({
                  cle: "renommer",
                  label: "Renommer",
                  icone: <Pencil size={14} />,
                  onClick: () => {
                    setDossierEnRenommage(dossier.id);
                    selectionMultiple.desactiver();
                  },
                });
              }
            }
            liste.push({
              cle: "supprimer",
              label: "Supprimer",
              icone: <Trash2 size={14} />,
              onClick: supprimerSelection,
              destructif: true,
            });
            return liste;
          })()}
        />
      )}
    </div>
  );
}

// Réservé aux comptes : sans session, le contenu n'est pas monté, donc aucune requête refusée et
// aucun bouton d'action n'apparaît.
export function EspaceBibliotheque(props: ComponentProps<typeof EspaceBibliothequeContenu>) {
  return (
    <ReserveAuxComptes>
      <EspaceBibliothequeContenu {...props} />
    </ReserveAuxComptes>
  );
}
