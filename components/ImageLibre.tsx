import { forwardRef, type ImgHTMLAttributes } from "react";

// Image dont l'adresse est dynamique : fichier généré, aperçu externe, image décodée en mémoire,
// adresse blob ou data. Le composant image de Next ne peut pas optimiser ces sources, donc on garde
// une balise img simple. Tous les écrans passent par ce composant, pour qu'une seule désactivation
// du contrôle de Next porte la raison, au lieu d'une par écran. Le chargement est différé par défaut,
// et l'écran qui affiche l'image dès l'ouverture passe loading="eager".
const ImageLibre = forwardRef<HTMLImageElement, ImgHTMLAttributes<HTMLImageElement>>(function ImageLibre(props, ref) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img loading="lazy" decoding="async" ref={ref} {...props} />;
});

export default ImageLibre;
