// Révélation continue de la réponse en cours d'écriture, effet "encre qui prend" (14/12/2026, choix de
// Bourama) : les mots apparaissent un par un, flous et pâles, puis deviennent nets.
//
// Le texte est découpé en mots par lib/motsEncre.ts. Tant que la zone porte la classe dj-encre-active,
// un mot sans l'attribut data-vu reste invisible (app/globals.css). Ce moteur pose l'attribut dans
// l'ordre du texte, à une vitesse qui change doucement : lente quand peu de mots attendent, plus rapide
// quand beaucoup attendent. La liste des messages descend avec le dernier mot apparu.

// Vitesse, en mots par seconde : les mots en attente divisés par TEMPS_RATTRAPAGE_S, jamais en dessous
// du minimum.
const VITESSE_MIN_MOTS_S = 90;
const TEMPS_RATTRAPAGE_S = 0.15;
// Le changement de vitesse se lisse sur ce temps : pas d'accélération brusque quand du texte arrive.
const LISSAGE_VITESSE_MS = 50;
// Durée de l'animation d'un mot, la même que dj-encre dans app/globals.css.
const DUREE_ENCRE_MS = 150;
// Ce qui apparaît à son tour : les mots, et les éléments qui ne sont pas découpés en mots ou qui ont un
// dessin à eux (puce, bordure, fond).
const UNITES = ".dj-texte-encre :is(.dj-mot, li, tr, hr, img, pre, code, .katex, table, blockquote, a)";
// Ces blocs contiennent d'autres unités : leur bas n'indique pas où en est la lecture.
const BLOCS_CONTENANTS = "li, tr, table, blockquote, a";
// La liste rejoint la position voulue en environ ce temps, avec un ralentissement progressif.
const LISSAGE_DEFILEMENT_MS = 60;
// Marge laissée sous le dernier mot dans la zone visible.
const MARGE_BAS_PX = 28;
// Durée maximale comptée pour une image : au delà, le retard est ignoré plutôt que rattrapé.
const DUREE_IMAGE_MAX_MS = 50;
// Au delà, l'onglet était caché : on affiche tout d'un coup.
const PAUSE_ONGLET_MS = 1000;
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

// Envoyé sur la zone qui défile par le bouton « aller en bas » (ChatIA.tsx) : la liste se remet à suivre
// la réponse qui se découvre, même si la personne avait quitté le bas.
export const EVENEMENT_REPRISE_SUIVI = "dj-reprise-suivi-bas";

// Envoyé sur window quand une réponse a fini de se découvrir (ou est arrêtée) : ChatIA.tsx remesure alors
// la distance au bas pour le bouton « aller en bas », que rien ne met à jour pendant la révélation.
export const EVENEMENT_FIN_REVELATION = "dj-fin-revelation";

export function creerRevelationContinue(zone: HTMLElement, auFin: () => void): RevelationContinue {
  const defilement = zone.closest<HTMLElement>("[data-zone-chat]");
  const reduit =
    typeof window !== "undefined" && !!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

  const unites = () => zone.querySelectorAll<HTMLElement>(UNITES);
  // Le texte déjà à l'écran (réponse que l'on continue) ne réapparaît pas.
  let apparus = unites().length;
  unites().forEach((u) => u.setAttribute("data-vu", "vu"));
  let part = 0;
  let front = 0;
  let dernierMot = 0;
  let vitesse = VITESSE_MIN_MOTS_S;
  let dernierePosition = 0;
  let texteFini = false;
  let termine = false;
  let image = 0;
  // La liste suit toujours la réponse, sauf si la personne a quitté le bas : ChatIA.tsx le note dans
  // data-quitte-bas et l'efface à chaque nouvel envoi. La distance au bas ne peut pas servir ici : avec
  // une question un peu longue, elle est déjà grande avant le premier mot.
  let suivre = !!defilement && !defilement.dataset.quitteBas;
  // Sur téléphone, la barre de saisie recouvre le bas de la liste, à la hauteur de ce repère.
  const repereFin = defilement?.querySelector<HTMLElement>("[data-fin-messages]");

  // Une personne qui fait défiler elle-même la liste reprend la main : on ne la ramène plus en bas.
  function personneDefile() {
    suivre = false;
    if (defilement) defilement.dataset.quitteBas = "1";
  }
  function reprendreSuivi() {
    suivre = true;
  }
  defilement?.addEventListener(EVENEMENT_REPRISE_SUIVI, reprendreSuivi);
  defilement?.addEventListener("wheel", personneDefile, { passive: true });
  defilement?.addEventListener("touchmove", personneDefile, { passive: true });

  moteursActifs += 1;
  if (!reduit) zone.classList.add("dj-encre-active");

  function nettoyer() {
    defilement?.removeEventListener(EVENEMENT_REPRISE_SUIVI, reprendreSuivi);
    defilement?.removeEventListener("wheel", personneDefile);
    defilement?.removeEventListener("touchmove", personneDefile);
    zone.classList.remove("dj-encre-active");
    // Sans cela, une réponse que l'on continue rejouerait l'animation des mots déjà là.
    zone.querySelectorAll('[data-vu="encre"]').forEach((u) => u.setAttribute("data-vu", "vu"));
    moteursActifs = Math.max(0, moteursActifs - 1);
    if (typeof window !== "undefined") window.dispatchEvent(new Event(EVENEMENT_FIN_REVELATION));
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
    const liste = unites();
    const toutMontrer = reduit || ecoule > PAUSE_ONGLET_MS;
    // Une image très en retard (écran occupé) ne doit pas faire apparaître un paquet de mots d'un coup.
    const duree = Math.min(ecoule, DUREE_IMAGE_MAX_MS);

    // Un élément recréé par l'affichage (un paragraphe qui devient une liste) reste visible.
    for (let i = 0; i < Math.min(apparus, liste.length); i++) {
      if (!liste[i].hasAttribute("data-vu")) liste[i].setAttribute("data-vu", "vu");
    }

    const attente = Math.max(0, liste.length - apparus);
    const voulue = Math.max(VITESSE_MIN_MOTS_S, attente / TEMPS_RATTRAPAGE_S);
    vitesse += (voulue - vitesse) * Math.min(1, duree / LISSAGE_VITESSE_MS);
    part = attente > 0 ? part + (vitesse * duree) / 1000 : 0;
    const nombre = toutMontrer ? attente : Math.min(attente, Math.floor(part));

    let dernierLu: HTMLElement | null = null;
    for (let i = 0; i < nombre; i++) {
      const unite = liste[apparus + i];
      unite.setAttribute("data-vu", toutMontrer ? "vu" : "encre");
      if (!unite.matches(BLOCS_CONTENANTS)) dernierLu = unite;
    }
    if (nombre > 0) {
      part = Math.max(0, part - nombre);
      apparus += nombre;
      dernierMot = maintenant;
    }
    if (dernierLu) {
      front = Math.max(front, dernierLu.getBoundingClientRect().bottom - zone.getBoundingClientRect().top);
    }

    // Plus rien à dévoiler (réflexion, outil en cours, bloc entier) : on suit le bas de la réponse.
    if (apparus >= liste.length) front = Math.max(front, zone.getBoundingClientRect().height);

    if (suivre && defilement) {
      const hautZone =
        zone.getBoundingClientRect().top - defilement.getBoundingClientRect().top + defilement.scrollTop;
      const marge = (repereFin?.offsetHeight ?? 0) + MARGE_BAS_PX;
      const voulu = hautZone + front - defilement.clientHeight + marge;
      // La liste glisse vers la position voulue en ralentissant doucement, au lieu de la suivre d'un
      // coup : le texte arrive ligne après ligne, et sans cela la liste avancerait par à-coups.
      const ecart = voulu - defilement.scrollTop;
      if (ecart > 0) {
        const fraction = 1 - Math.exp(-Math.min(ecoule, DUREE_IMAGE_MAX_MS) / LISSAGE_DEFILEMENT_MS);
        defilement.scrollTop += ecart < 1 ? ecart : ecart * fraction;
      }
    }

    // La fin attend que le dernier mot soit devenu net.
    if (texteFini && apparus >= liste.length && (toutMontrer || maintenant - dernierMot >= DUREE_ENCRE_MS)) {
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
