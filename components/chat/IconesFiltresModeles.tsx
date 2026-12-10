import { Bot, Code, Palette, PenLine, Search, Sigma, Sparkles, Star, Zap, type LucideIcon } from "lucide-react";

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

// Couleur de l'étoile de puissance (09/12/2026, demande de Bourama : une étoile, une couleur par niveau), du plus puissant
// au plus léger : or, violet, bleu, vert, gris. Ce sont des couleurs de signification (niveau), pas du thème : elles restent
// lisibles en clair et en sombre. Avec un autre nombre de niveaux que cinq, le niveau est ramené sur cette échelle.
const COULEURS_PUISSANCE = ["#F5B301", "#A855F7", "#3B82F6", "#22C55E", "#9CA3AF"];

export function couleurPuissance(groupe: number, niveaux: number): string {
  const dernier = COULEURS_PUISSANCE.length - 1;
  const total = Math.max(1, niveaux);
  const rang = total === 1 ? 0 : Math.round(((Math.min(total, Math.max(1, groupe)) - 1) * dernier) / (total - 1));
  return COULEURS_PUISSANCE[rang];
}

/**
 * Icône de puissance : une étoile pleine dont la couleur donne le niveau (couleurPuissance). Le groupe 1 (le plus
 * puissant) est or, le dernier groupe est gris. Le nombre de niveaux suit le catalogue, il n'est jamais écrit en dur.
 * `titre` est le nom de la puissance : nom accessible de l'icône, jamais affiché en texte.
 */
export function IconePuissance({ groupe, niveaux, taille = 15, titre = "" }: { groupe: number; niveaux: number; taille?: number; titre?: string }) {
  const couleur = couleurPuissance(groupe, niveaux);
  return (
    <Star
      size={taille}
      role={titre ? "img" : undefined}
      aria-label={titre || undefined}
      aria-hidden={titre ? undefined : true}
      className="flex-shrink-0"
      style={{ color: couleur, fill: couleur }}
    />
  );
}
