// Défilement automatique vers le bas pendant l'écriture d'une réponse
// (14/12/2026, demande de Bourama : la liste sautait d'un coup jusqu'en bas à
// chaque nouveau paragraphe, au lieu de glisser avec le balayage du texte).
// Le glissement dure autant que le balayage du bloc qui vient d'apparaître. Le
// bas est relu à chaque image : si la liste grandit en route, on y arrive quand
// même, exactement à la fin.

export function creerDefilementFluide(obtenirConteneur: () => HTMLElement | null) {
  let image = 0;

  function arreter() {
    if (image) cancelAnimationFrame(image);
    image = 0;
  }

  function glisser(dureeMs: number) {
    const el = obtenirConteneur();
    if (!el) return;
    arreter();
    const reduit =
      typeof window !== "undefined" && !!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    const bas = el.scrollHeight - el.clientHeight;
    if (reduit || dureeMs <= 0 || bas - el.scrollTop < 1) {
      el.scrollTop = bas;
      return;
    }
    const depart = el.scrollTop;
    const debut = performance.now();
    const pas = (maintenant: number) => {
      const courant = obtenirConteneur();
      if (!courant) {
        image = 0;
        return;
      }
      const progression = Math.min(1, (maintenant - debut) / dureeMs);
      const cible = courant.scrollHeight - courant.clientHeight;
      courant.scrollTop = depart + (cible - depart) * progression;
      image = progression < 1 ? requestAnimationFrame(pas) : 0;
    };
    image = requestAnimationFrame(pas);
  }

  return { glisser, arreter, estActif: () => image !== 0 };
}
