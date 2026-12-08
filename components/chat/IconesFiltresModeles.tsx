import { Bot, Code, Palette, PenLine, Search, Sigma, Sparkles, Zap, type LucideIcon } from "lucide-react";

// Icônes des filtres du panneau des modèles (08/12/2026, demande de Bourama). Chaque spécialité et chaque niveau de
// puissance a la sienne ; "Tous" et "Disponible" n'en ont pas. L'icône de puissance d'un filtre est aussi celle qui
// s'affiche devant chaque modèle à la place du nom de sa puissance (le nom reste en infobulle et pour les lecteurs d'écran).
//
// Les noms viennent de Supabase ; ici on ne choisit que le dessin, par identifiant de spécialité. Une spécialité ajoutée
// plus tard dans Supabase, sans dessin ici, prend l'icône de repli au lieu de casser l'affichage.
const ICONES_SPECIALITES: Record<string, LucideIcon> = {
  code: Code,
  design: Palette,
  redaction: PenLine,
  recherche: Search,
  maths: Sigma,
  rapide: Zap,
  agents: Bot,
};

export function IconeSpecialite({ id, taille = 15 }: { id: string; taille?: number }) {
  const Icone = ICONES_SPECIALITES[id] ?? Sparkles;
  return <Icone size={taille} aria-hidden="true" className="flex-shrink-0" />;
}

/**
 * Icône de puissance : des barres de plus en plus hautes, comme un indicateur de signal. Le groupe 1 (le plus puissant)
 * les remplit toutes, le dernier groupe n'en remplit qu'une ; les autres restent estompées. Le nombre de barres suit
 * le catalogue (nombre de niveaux), il n'est jamais écrit en dur. Elle prend la couleur du texte qui l'entoure.
 * `titre` est le nom de la puissance : nom accessible de l'icône, jamais affiché en texte.
 */
export function IconePuissance({ groupe, niveaux, taille = 15, titre = "" }: { groupe: number; niveaux: number; taille?: number; titre?: string }) {
  const total = Math.max(1, niveaux);
  const rempli = Math.min(total, Math.max(1, total - groupe + 1));
  const ecart = 1;
  const largeurBarre = (16 - (total - 1) * ecart) / total;
  const barres = Array.from({ length: total }, (_, i) => {
    const hauteur = total === 1 ? 16 : 5 + (i * 11) / (total - 1);
    return { x: i * (largeurBarre + ecart), hauteur, plein: i < rempli };
  });
  return (
    <svg
      width={taille}
      height={taille}
      viewBox="0 0 16 16"
      role={titre ? "img" : undefined}
      aria-label={titre || undefined}
      aria-hidden={titre ? undefined : true}
      className="flex-shrink-0 fill-current">
      {barres.map((b, i) => (
        <rect key={i} x={b.x} y={16 - b.hauteur} width={largeurBarre} height={b.hauteur} rx={0.6} opacity={b.plein ? 1 : 0.25} />
      ))}
    </svg>
  );
}
