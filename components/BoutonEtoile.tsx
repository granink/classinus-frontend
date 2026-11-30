"use client";

import { useState } from "react";
import { Star } from "lucide-react";
import { basculerEtoileCatalogue, type TypeElementCataloguePublic } from "@/lib/api";

// 17/09/2026, demande Bourama : "comme sur GitHub, une étoile par
// personne, seul le nombre compte" -- bouton partagé entre
// BibliothequePublique.tsx (fichiers + dossiers) et
// ComportementsPublics.tsx (skills), pour ne pas dupliquer la logique
// de toggle + petite animation. `onBascule` reçoit le nouvel état
// renvoyé par le serveur (jamais deviné côté client) pour que l'appelant
// mette à jour sa liste localement, sans tout recharger.
export function BoutonEtoile({
  typeElement,
  elementId,
  count,
  active,
  onBascule,
  surRefus,
}: {
  typeElement: TypeElementCataloguePublic;
  elementId: string;
  count: number;
  active: boolean;
  onBascule: (etoile: boolean, etoilesCount: number) => void;
  /** Appelée si le serveur refuse (par exemple visiteur sans compte). Sans elle, l'échec reste silencieux. */
  surRefus?: () => void;
}) {
  const [enCours, setEnCours] = useState(false);
  const [pop, setPop] = useState(false);

  async function cliquer(e: React.MouseEvent) {
    e.stopPropagation();
    if (enCours) return;
    setEnCours(true);
    try {
      const resultat = await basculerEtoileCatalogue(typeElement, elementId);
      onBascule(resultat.etoile, resultat.etoiles_count);
      setPop(true);
      setTimeout(() => setPop(false), 200);
    } catch {
      // L'état affiché ne bouge pas, l'utilisateur peut simplement recliquer.
      // Silencieux par défaut, sauf si l'appelant prévoit une réaction.
      surRefus?.();
    } finally {
      setEnCours(false);
    }
  }

  // 29/11/2026, demande de Bourama : bouton avec bordure comme sur GitHub, l'étoile d'un côté et le nombre dans une
  // pastille séparée, sans le mot « Étoile ». Couleurs du thème seulement.
  return (
    <button
      type="button"
      onClick={cliquer}
      disabled={enCours}
      title={active ? "Retirer mon étoile" : "Mettre une étoile"}
      aria-pressed={active}
      className="inline-flex flex-shrink-0 items-stretch overflow-hidden rounded-cgpt-bouton border border-dj-bordure text-xs font-semibold text-dj-texte transition-colors hover:border-dj-bordure-forte disabled:cursor-not-allowed"
    >
      <span className="flex items-center px-2 py-1 transition-colors hover:bg-dj-surface-haute">
        <Star
          className={`h-3.5 w-3.5 transition-transform duration-200 ${pop ? "scale-125" : "scale-100"} ${active ? "text-dj-accent-1" : "text-dj-texte-muet"}`}
          fill={active ? "currentColor" : "none"}
          aria-hidden
        />
      </span>
      <span className="flex items-center border-l border-dj-bordure bg-dj-surface-haute px-2 py-1">{count}</span>
    </button>
  );
}
