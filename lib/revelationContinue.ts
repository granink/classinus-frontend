// Révélation continue de la réponse en cours d'écriture (14/12/2026, demande de Bourama : le balayage
// bloc par bloc s'arrêtait et repartait à chaque paragraphe, et la liste sautait au lieu de glisser).
//
// Un seul mouvement pour toute la réponse : un front descend sur le texte, un masque dégradé cache ce
// qui est en dessous (classe dj-revelation, variable --dj-front dans app/globals.css). Le front a une
// vitesse qui change doucement, jamais d'un coup : lente quand peu de texte attend, plus rapide quand
// beaucoup de texte attend, pour rattraper sans à-coup. La liste des messages descend avec le front, au
// même rythme, de sorte que le bas de l'écran suit exactement la ligne qui se découvre.

// Vitesse du front, en pixels par seconde : la vitesse voulue est le texte qui attend divisé par
// TEMPS_RATTRAPAGE_S (donc plus de texte en attente veut plus de vitesse), jamais en dessous du minimum.
const VITESSE_MIN_PX_S = 160;
const TEMPS_RATTRAPAGE_S = 0.55;
// Le changement de vitesse se lisse sur ce temps : pas d'accélération brusque quand du texte arrive.
const LISSAGE_VITESSE_MS = 180;
// La liste rejoint la position voulue en environ ce temps, avec un ralentissement progressif.
const LISSAGE_DEFILEMENT_MS = 260;
// Marge laissée sous le front dans la zone visible.
const MARGE_BAS_PX = 28;
// Durée maximale comptée pour une image : au delà, le retard est ignoré plutôt que rattrapé.
const DUREE_IMAGE_MAX_MS = 50;
// Au delà, l'onglet était caché : on affiche tout d'un coup.
const PAUSE_ONGLET_MS = 1000;
// Distance du bas en dessous de laquelle la liste suit le front dès le départ.
const DISTANCE_SUIVI_PX = 200;

let moteursActifs = 0;

/** Vrai tant qu'une réponse se découvre : la liste descend alors toute seule avec le front. */
export function revelationActive(): boolean {
  return moteursActifs > 0;
}

export interface RevelationContinue {
  /** Le texte s'écrit encore (ou reprend après un outil). */
  texteEnCours: () => void;
  /** Plus de texte à venir : la révélation se termine quand le front a tout découvert. */
  texteTermine: () => void;
  /** Arrêt immédiat, tout est montré. */
  arreter: () => void;
}

export function creerRevelationContinue(zone: HTMLElement, auFin: () => void): RevelationContinue {
  const defilement = zone.closest<HTMLElement>("[data-zone-chat]");
  const reduit =
    typeof window !== "undefined" && !!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

  let front = zone.scrollHeight;
  let vitesse = VITESSE_MIN_PX_S;
  let dernierePosition = 0;
  let texteFini = false;
  let termine = false;
  let image = 0;
  let suivre =
    !!defilement && defilement.scrollHeight - defilement.scrollTop - defilement.clientHeight < DISTANCE_SUIVI_PX;

  // Une personne qui fait défiler elle-même la liste reprend la main : on ne la ramène plus en bas.
  function personneDefile() {
    suivre = false;
  }
  defilement?.addEventListener("wheel", personneDefile, { passive: true });
  defilement?.addEventListener("touchmove", personneDefile, { passive: true });

  moteursActifs += 1;
  if (!reduit) {
    zone.classList.add("dj-revelation");
    zone.style.setProperty("--dj-front", `${front}px`);
  }

  function nettoyer() {
    defilement?.removeEventListener("wheel", personneDefile);
    defilement?.removeEventListener("touchmove", personneDefile);
    zone.classList.remove("dj-revelation");
    zone.style.removeProperty("--dj-front");
    moteursActifs = Math.max(0, moteursActifs - 1);
  }

  function finir() {
    if (termine) return;
    termine = true;
    if (image) cancelAnimationFrame(image);
    image = 0;
    nettoyer();
    if (suivre && defilement) {
      defilement.scrollTo({ top: defilement.scrollHeight, behavior: reduit ? "auto" : "smooth" });
    }
    auFin();
  }

  function pas(maintenant: number) {
    if (termine) return;
    const ecoule = dernierePosition === 0 ? 16 : maintenant - dernierePosition;
    dernierePosition = maintenant;
    const cible = zone.scrollHeight;

    if (reduit || ecoule > PAUSE_ONGLET_MS) {
      front = cible;
    } else {
      // Une image très en retard (écran occupé) ne doit pas faire sauter le front : le mouvement reprend
      // au même rythme au lieu de rattraper d'un coup le temps perdu.
      const duree = Math.min(ecoule, DUREE_IMAGE_MAX_MS);
      const attente = Math.max(0, cible - front);
      const voulue = Math.max(VITESSE_MIN_PX_S, attente / TEMPS_RATTRAPAGE_S);
      vitesse += (voulue - vitesse) * Math.min(1, duree / LISSAGE_VITESSE_MS);
      front = Math.min(cible, front + (vitesse * duree) / 1000);
    }
    zone.style.setProperty("--dj-front", `${front}px`);

    if (suivre && defilement) {
      const hautZone =
        zone.getBoundingClientRect().top - defilement.getBoundingClientRect().top + defilement.scrollTop;
      const voulu = hautZone + front - defilement.clientHeight + MARGE_BAS_PX;
      // La liste glisse vers la position voulue en ralentissant doucement, au lieu de la suivre d'un
      // coup : le texte arrive ligne après ligne, et sans cela la liste avancerait par à-coups.
      const ecart = voulu - defilement.scrollTop;
      if (ecart > 0) {
        const part = 1 - Math.exp(-Math.min(ecoule, DUREE_IMAGE_MAX_MS) / LISSAGE_DEFILEMENT_MS);
        defilement.scrollTop += ecart < 1 ? ecart : ecart * part;
      }
    }

    if (texteFini && front >= cible - 0.5) {
      finir();
      return;
    }
    image = requestAnimationFrame(pas);
  }
  image = requestAnimationFrame(pas);

  return {
    texteEnCours: () => {
      texteFini = false;
    },
    texteTermine: () => {
      texteFini = true;
    },
    arreter: () => {
      if (termine) return;
      termine = true;
      if (image) cancelAnimationFrame(image);
      image = 0;
      nettoyer();
    },
  };
}
