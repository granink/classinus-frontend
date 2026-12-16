"use client";

import { useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { Maximize2, Scan, X, ZoomIn, ZoomOut } from "lucide-react";
import { BoutonTelechargerImage } from "./BoutonTelechargerImage";
import { PleinEcranApercu } from "./PleinEcranApercu";
import { VisionneusePanZoom, type CommandesVisionneuse } from "./VisionneusePanZoom";
import { telechargerImageElement } from "@/lib/telechargerImageElement";
import { MESSAGES } from "@/lib/erreurs";
import { obtenirLocale } from "@/lib/i18n/locale";
import { textesDiagramme } from "@/lib/textesDiagramme";
import { creerMemoireElements } from "@/lib/memoireElementsRiches";
import { useFermetureAnimee } from "@/lib/useFermetureAnimee";
import { usePisteFondu } from "@/lib/usePisteFondu";
import {
  ECHELLE_LISIBLE_MIN,
  calculerAffichage,
  echelleAjustee,
  lireTailleSvg,
  positionDepart,
  preferer,
  variantHorizontale,
  type TailleSvg,
} from "@/lib/diagrammeLisible";

let compteurMermaid = 0;

type Rendu = {
  svg: string;
  // null quand mermaid ne donne pas de viewBox lisible : le dessin remplit alors la colonne.
  taille: TailleSvg | null;
  depart: "gauche" | "centre" | "droite";
};

// Un diagramme déjà dessiné est gardé : s'il se remonte (changement de page, de
// conversation, retour sur le chat), il réapparaît tout de suite au lieu de
// repartir de zéro. La clé contient les couleurs du thème et la classe de
// largeur, car les deux changent le dessin choisi.
const memoireDiagrammes = creerMemoireElements<Rendu>();

function cleMemoire(definition: string, largeurColonne: number): string {
  const racine = getComputedStyle(document.documentElement);
  const theme = ["--dj-surface-haute", "--dj-texte", "--dj-bordure-forte", "--dj-fond"]
    .map((nom) => racine.getPropertyValue(nom).trim())
    .join("|");
  return `${theme}|${largeurColonne < 520 ? "e" : "l"}|${definition}`;
}

// Mermaid mesure chaque libellé avec la police qu'on lui donne, au moment du
// dessin. Si cette police n'est pas encore chargée, ou si on lui passe une
// référence var(...) qu'il ne sait pas résoudre, la mesure se fait avec une
// autre police et les boîtes sont trop étroites pour le vrai texte : il déborde
// ou se coupe. On donne donc la police réelle (jamais var(...)) et on attend
// qu'elle soit chargée, au plus 1,5 s pour ne jamais bloquer le dessin.
const DELAI_MAX_POLICES_MS = 1500;
const policesPretes = new Map<string, Promise<string>>();

// Police des organigrammes et autres schémas : celle du texte des réponses du
// modèle (variable --font-chat, voir app/polices.css), pour que le schéma et le
// texte autour se lisent d'un seul tenant. Les cartes mentales gardent la police
// d'interface (--font-inter).
const POLICE_SCHEMA = { variable: "--font-chat", secours: "Georgia, serif" };
const POLICE_CARTE_MENTALE = { variable: "--font-inter", secours: "system-ui, sans-serif" };

function estCarteMentale(definition: string): boolean {
  return /^\s*mindmap\b/i.test(definition);
}

function preparerPolice({ variable, secours }: { variable: string; secours: string }): Promise<string> {
  const deja = policesPretes.get(variable);
  if (deja) return deja;
  const famille = getComputedStyle(document.documentElement).getPropertyValue(variable).trim() || secours;
  const premiere = famille.split(",")[0].trim().replace(/^["']|["']$/g, "");
  const charger = document.fonts
    ? Promise.all(["400", "500", "600"].map((graisse) => document.fonts.load(`${graisse} 16px "${premiere}"`)))
        .then(() => undefined)
        .catch(() => undefined)
    : Promise.resolve(undefined);
  const delai = new Promise<undefined>((resolu) => setTimeout(() => resolu(undefined), DELAI_MAX_POLICES_MS));
  const prete = Promise.race([charger, delai]).then(() => famille);
  policesPretes.set(variable, prete);
  return prete;
}

type MoteurMermaid = (typeof import("mermaid"))["default"];

function initialiserMermaid(mermaid: MoteurMermaid, famille: string) {
  // Couleurs RÉSOLUES (pas var(--dj-...)) : le thème "base" de mermaid calcule
  // en interne (via khroma) des couleurs dérivées (survol, bordures de groupe)
  // à partir de celles fournies ici. khroma attend une vraie couleur (hex/rgb)
  // et ne sait pas lire une référence var(), donc lui passer les variables CSS
  // casserait ce calcul. getComputedStyle donne la valeur déjà résolue par le
  // navigateur pour le thème actif.
  const racine = getComputedStyle(document.documentElement);
  const v = (nom: string) => racine.getPropertyValue(nom).trim();
  mermaid.initialize({
    startOnLoad: false,
    theme: "base",
    // Audit de sécurité du 30/07/2026 : sans ce réglage explicite, le niveau de
    // sécurité de mermaid dépend de sa valeur par défaut, qui a changé selon
    // les versions. Le SVG produit est injecté tel quel dans la page : en mode
    // "strict", mermaid nettoie (DOMPurify) tout HTML ou script qu'un diagramme
    // pourrait contenir dans le texte d'un nœud, ce qui compte quand ce texte
    // vient d'un contenu externe lu par l'agent.
    securityLevel: "strict",
    // Sans ça, mermaid ne lève jamais d'exception sur une erreur de syntaxe :
    // render() réussit quand même, avec son propre dessin d'erreur générique.
    // Avec cette option, render() lève une vraie exception.
    suppressErrorRendering: true,
    themeVariables: {
      background: v("--dj-surface"),
      primaryColor: v("--dj-surface-haute"),
      primaryTextColor: v("--dj-texte"),
      primaryBorderColor: v("--dj-bordure-forte"),
      lineColor: v("--dj-texte-muet"),
      secondaryColor: v("--dj-surface"),
      tertiaryColor: v("--dj-fond"),
      textColor: v("--dj-texte"),
    },
    fontFamily: famille,
    // Marge intérieure des cartes mentales : à 20 px, plus aucune boîte n'en
    // recouvre une autre sur une carte chargée (mesuré avec 26 nœuds).
    mindmap: { padding: 20 },
  });
}

async function dessiner(mermaid: MoteurMermaid, definition: string): Promise<Rendu> {
  const { svg } = await mermaid.render(`mermaid-${++compteurMermaid}`, definition);
  return { svg, taille: lireTailleSvg(svg), depart: positionDepart(definition) };
}

// La configuration de mermaid est globale : deux dessins lancés en même temps
// avec deux polices différentes (schéma et carte mentale) se la disputeraient.
// Chaque dessin passe donc à la file, avec sa propre initialisation.
let fileDessin: Promise<unknown> = Promise.resolve();

function dessinerALaFile(mermaid: MoteurMermaid, famille: string, definition: string): Promise<Rendu> {
  const suite = fileDessin.then(() => {
    initialiserMermaid(mermaid, famille);
    return dessiner(mermaid, definition);
  });
  fileDessin = suite.catch(() => undefined);
  return suite;
}

// Rend un diagramme Mermaid (flowchart, séquence, gantt, état, carte mentale...)
// à partir du texte source d'un bloc ```mermaid détecté dans BlocCode.tsx, ou
// d'une carte mentale de fiche (FicheCarteMentale.tsx).
//
// mermaid.js manipule le DOM lui-même et n'est pas conçu pour le rendu serveur :
// import dynamique et rendu uniquement après montage, comme tout composant
// client seul de ce projet. Pendant le dessin, un espace réservé discret
// s'affiche, jamais le texte source brut, et le dessin apparaît en fondu.
//
// Le texte source arrive progressivement pendant le streaming : on ne relance
// le dessin que quand il a fini de changer pendant 400 ms.
//
// Lisibilité (chantier du 16/12/2026) : un diagramme ne rapetisse plus pour
// tenir dans la colonne. Il garde une échelle où son texte reste lisible
// (voir lib/diagrammeLisible.ts) et, s'il est plus large que la colonne, il
// défile de gauche à droite ou s'ouvre en plein écran avec zoom. Un arbre
// vertical trop large est aussi essayé en horizontal, et la meilleure version
// est gardée.
//
// sansCadre : quand le diagramme est déjà dans un cadre parent (carte mentale
// d'une fiche de révision), on ne dessine ni bordure ni marge ici.
// 02/11/2026, décision de Bourama : cet élément s'affiche sans cadre (ni
// bordure ni fond de carte), le contenu repose directement sur le fond du chat.
// Ne jamais remettre de cadre sans que Bourama le demande.
//
// variablesCss : variables propres au dessin, posées sur l'élément qui le porte
// (couleurs choisies par le modèle pour les branches d'une carte mentale).
export function Mermaid({
  definition,
  sansCadre = false,
  variablesCss,
}: {
  definition: string;
  sansCadre?: boolean;
  variablesCss?: CSSProperties;
}) {
  const t = textesDiagramme();
  const [rendu, setRendu] = useState<Rendu | null>(() => {
    if (typeof window === "undefined") return null;
    return memoireDiagrammes.lire(cleMemoire(definition, window.innerWidth < 768 ? 0 : 9999)) ?? null;
  });
  const [erreur, setErreur] = useState<string | null>(null);
  const [sourceAffichee, setSourceAffichee] = useState(false);
  const [largeurColonne, setLargeurColonne] = useState(0);
  const [pleinEcran, setPleinEcran] = useState(false);
  const [pourcent, setPourcent] = useState(100);
  const { enSortie, demarrerFermeture } = useFermetureAnimee();
  // Colonne de texte qui porte le diagramme, mesurée pour choisir l'échelle.
  const zoneRef = useRef<HTMLDivElement>(null);
  // Piste qui défile de gauche à droite quand le dessin est plus large que la colonne.
  const pisteRef = useRef<HTMLDivElement>(null);
  // Zone du diagramme seul (sans les boutons) pour l'export image.
  const zoneDiagrammeRef = useRef<HTMLDivElement>(null);
  const commandesRef = useRef<CommandesVisionneuse>(null);
  // Incrémenté à chaque changement de thème (voir lib/useTheme.ts) pour forcer
  // un nouveau rendu avec les couleurs résolues du nouveau thème : changer les
  // variables CSS ne suffit pas, mermaid a besoin de vraies valeurs.
  const [signalTheme, setSignalTheme] = useState(0);

  useEffect(() => {
    const surChangementTheme = () => setSignalTheme((n) => n + 1);
    window.addEventListener("clovis-theme-change", surChangementTheme);
    return () => window.removeEventListener("clovis-theme-change", surChangementTheme);
  }, []);

  // Largeur de la colonne, suivie quand elle change (rotation, panneau redimensionné).
  useLayoutEffect(() => {
    const el = zoneRef.current;
    if (!el) return;
    const mesurer = () => setLargeurColonne((ancienne) => (el.clientWidth !== ancienne ? el.clientWidth : ancienne));
    mesurer();
    const observateur = new ResizeObserver(mesurer);
    observateur.observe(el);
    return () => observateur.disconnect();
  }, []);

  useEffect(() => {
    let annule = false;
    const delai = setTimeout(async () => {
      try {
        const colonne = zoneRef.current?.clientWidth || Math.max(280, window.innerWidth - 32);
        const cle = cleMemoire(definition, colonne);
        const connu = memoireDiagrammes.lire(cle);
        if (connu) {
          if (!annule) {
            setRendu(connu);
            setErreur(null);
          }
          return;
        }
        // Le moteur et la police se chargent en même temps.
        const [mermaid, famille] = await Promise.all([import("mermaid").then((m) => m.default), preparerPolice(estCarteMentale(definition) ? POLICE_CARTE_MENTALE : POLICE_SCHEMA)]);
        const origine = await dessinerALaFile(mermaid, famille, definition);
        let choisi = origine;
        // Un arbre vertical trop large pour être lisible est essayé en
        // horizontal : il s'allonge vers le bas, ce qui défile avec le chat.
        const variante = variantHorizontale(definition);
        if (variante && origine.taille && echelleAjustee(origine.taille, colonne) < ECHELLE_LISIBLE_MIN) {
          try {
            const alternative = await dessinerALaFile(mermaid, famille, variante);
            if (preferer(origine.taille, alternative.taille, colonne) === "alternative") choisi = alternative;
          } catch {
            // La variante est une simple tentative : en cas d'échec on garde l'origine.
          }
        }
        memoireDiagrammes.ecrire(cle, choisi);
        if (!annule) {
          setRendu(choisi);
          setErreur(null);
        }
      } catch (e) {
        // Mermaid peut refuser une syntaxe invalide ou un diagramme trop
        // complexe. Le détail technique reste dans la console pour aider au
        // diagnostic, mais l'interface explique le problème sans exposer les
        // messages internes du moteur de rendu.
        console.warn("Diagramme Mermaid impossible à afficher dans Classinus :", e);
        if (!annule) {
          setErreur(MESSAGES[obtenirLocale()].AFFICHAGE_DIAGRAMME_INVALIDE);
        }
      }
    }, 400);

    return () => {
      annule = true;
      clearTimeout(delai);
    };
  }, [definition, signalTheme]);

  const affichage = useMemo(
    () => (rendu?.taille && largeurColonne > 0 ? calculerAffichage(rendu.taille, largeurColonne) : null),
    [rendu, largeurColonne]
  );

  usePisteFondu(pisteRef, `${rendu?.svg.length ?? 0}|${affichage?.defile ? 1 : 0}`);

  // Départ du défilement : la racine d'un arbre vertical ou d'une carte mentale
  // est au milieu, celle d'un schéma de gauche à droite est à gauche. Une seule
  // fois par dessin : un redimensionnement ne ramène pas le lecteur au début.
  useLayoutEffect(() => {
    const piste = pisteRef.current;
    if (!piste || !rendu || !affichage?.defile) return;
    const reste = piste.scrollWidth - piste.clientWidth;
    piste.scrollLeft = rendu.depart === "centre" ? reste / 2 : rendu.depart === "droite" ? reste : 0;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rendu, affichage?.defile]);

  function fermerPleinEcran() {
    demarrerFermeture(() => setPleinEcran(false));
  }

  const boutonDiscret =
    "flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[11px] text-dj-texte-muet transition-colors hover:text-dj-texte focus-visible:!opacity-100";

  return (
    <Enveloppe sansCadre={sansCadre} style={variablesCss}>
      <div ref={zoneRef}>
        {rendu ? (
          <>
            <div className="absolute right-0 top-0 z-10 flex items-center justify-end gap-0.5 transition-opacity focus-within:!opacity-100 [@media(hover:hover)]:opacity-0 [@media(hover:hover)]:group-hover/nu:opacity-100">
              {rendu.taille && (
                <button type="button" onClick={() => setPleinEcran(true)} aria-label={t.agrandir} className={boutonDiscret}>
                  <Maximize2 size={12} />
                </button>
              )}
              {!sansCadre && (
                <BoutonTelechargerImage
                  exporter={() => telechargerImageElement(zoneDiagrammeRef.current, "diagramme.png")}
                  libelleAria={t.telechargerLibelle}
                />
              )}
            </div>
            {/* La piste défile seule de gauche à droite quand le dessin garde son
                échelle lisible et dépasse la colonne : jamais la page. Un diagramme
                qui tient dans la colonne est affiché comme avant, centré. */}
            <div ref={pisteRef} className="dj-table-piste animate-dj-fade-in" data-defile={affichage?.defile ? "1" : "0"}>
              <div
                ref={zoneDiagrammeRef}
                onClick={rendu.taille ? () => setPleinEcran(true) : undefined}
                className={
                  affichage
                    ? "mx-auto cursor-zoom-in [&_svg]:block [&_svg]:!h-full [&_svg]:!w-full [&_svg]:!max-w-none"
                    : "[&_svg]:mx-auto [&_svg]:!h-auto [&_svg]:!max-w-full"
                }
                style={affichage ? { width: affichage.largeur, height: affichage.hauteur } : undefined}
                dangerouslySetInnerHTML={{ __html: rendu.svg }}
              />
            </div>
          </>
        ) : erreur ? (
          <div className="space-y-2">
            <p className="text-xs text-dj-texte-muet">
              <span className="text-[var(--dj-code-deletion)]">{t.erreurRendu}</span> {erreur}
            </p>
            <button
              onClick={() => setSourceAffichee((v) => !v)}
              className="text-[11px] text-dj-texte-muet hover:text-dj-texte hover:underline"
            >
              {sourceAffichee ? t.masquerCode : t.voirCode}
            </button>
            {sourceAffichee && (
              <pre className="whitespace-pre-wrap rounded-lg bg-[var(--dj-fond)] px-3 py-2 font-mono text-[12px] text-dj-texte-muet [overflow-wrap:anywhere]">
                {definition}
              </pre>
            )}
          </div>
        ) : (
          <div className="flex items-center gap-2 text-xs text-dj-texte-muet">
            <span className="h-2 w-2 animate-dj-glow rounded-full bg-dj-texte-muet" />
            {t.rendu}...
          </div>
        )}
      </div>

      {pleinEcran && rendu?.taille && (
        <PleinEcranApercu
          titre={t.titrePleinEcran}
          onFerme={fermerPleinEcran}
          enSortie={enSortie}
          entete={
            <div className="flex items-center justify-between gap-2">
              <span className="flex items-baseline gap-2 text-[11px] uppercase tracking-wide text-dj-texte-muet">
                {t.titrePleinEcran}
                <span className="normal-case tabular-nums">{pourcent} %</span>
              </span>
              <div className="flex items-center gap-0.5">
                <button type="button" onClick={() => commandesRef.current?.zoomArriere()} aria-label={t.zoomArriere} className={enteteBouton}>
                  <ZoomOut size={15} />
                </button>
                <button type="button" onClick={() => commandesRef.current?.zoomAvant()} aria-label={t.zoomAvant} className={enteteBouton}>
                  <ZoomIn size={15} />
                </button>
                <button type="button" onClick={() => commandesRef.current?.toutVoir()} aria-label={t.toutVoir} title={t.toutVoir} className={enteteBouton}>
                  <Scan size={15} />
                </button>
                <button type="button" onClick={() => commandesRef.current?.tailleReelle()} aria-label={t.tailleReelle} title={t.tailleReelle} className={`${enteteBouton} text-xs tabular-nums`}>
                  1:1
                </button>
                <button type="button" onClick={fermerPleinEcran} aria-label={t.fermer} className={`${enteteBouton} gap-1.5 text-xs`}>
                  <X size={14} /> {t.fermer}
                </button>
              </div>
            </div>
          }
        >
          <VisionneusePanZoom
            ref={commandesRef}
            svg={rendu.svg}
            taille={rendu.taille}
            libelleAria={t.aideGestes}
            style={variablesCss}
            onEchelle={setPourcent}
          />
        </PleinEcranApercu>
      )}
    </Enveloppe>
  );
}

const enteteBouton =
  "flex items-center justify-center rounded-lg px-2.5 py-1.5 text-dj-texte-muet transition-colors hover:text-dj-texte";

function Enveloppe({ sansCadre, style, children }: { sansCadre: boolean; style?: CSSProperties; children: ReactNode }) {
  if (sansCadre) {
    return (
      <div className="dj-mermaid group/nu relative" style={style}>
        {children}
      </div>
    );
  }
  return (
    <div className="dj-mermaid group/nu relative my-3" style={style}>
      {children}
    </div>
  );
}
