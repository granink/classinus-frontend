"use client";

import { useEffect, useState } from "react";
import { Atom, Feather, Lightbulb, Orbit, Sparkle, Waypoints, type LucideIcon } from "lucide-react";
import { DUREES_ATTENTE_MS, tirerAutre } from "@/lib/messageAttente";

// Icône de la réflexion (27/11/2026, demande Bourama, remplace le cerveau).
// Pendant que le modèle réfléchit, elle change à un rythme irrégulier parmi sept
// icônes animées. Une fois la réflexion finie, c'est le petit point des notes du modèle qui reste (09/12/2026,
// demande Bourama, remplace l'ampoule), le même que celui de LigneCommentaire et de la roue.

type Variante = { Icone: LucideIcon | null; animation: string };

// `Icone: null` désigne les trois points, qui s'animent chacun leur tour.
const VARIANTES: readonly Variante[] = [
  { Icone: Sparkle, animation: "animate-dj-icone-etincelle" },
  { Icone: Lightbulb, animation: "animate-dj-icone-lueur" },
  { Icone: Atom, animation: "animate-dj-icone-tour" },
  { Icone: Orbit, animation: "animate-dj-icone-tour" },
  { Icone: Waypoints, animation: "animate-dj-icone-tour" },
  { Icone: Feather, animation: "animate-dj-icone-plume" },
  { Icone: null, animation: "" },
];

// Sans les trois points : pour le bouton « aller en bas » (BoutonAllerEnBas.tsx), qui ne doit pas ressembler
// aux trois points de claude.ai (16/12/2026, demande de Bourama).
const VARIANTES_SANS_POINTS: readonly Variante[] = VARIANTES.filter((variante) => variante.Icone);

const DELAI_POINT_MS = 150;

// Sac d'animations (16/12/2026, demande de Bourama : certaines ne sortaient presque jamais, le tirage
// au hasard simple les laissait de côté). Chaque animation est montrée une fois, dans un ordre mélangé,
// avant que l'une d'elles revienne ; la première d'un nouveau tour n'est jamais la dernière montrée.
// Le sac reste en mémoire d'une réflexion à l'autre (chaque ligne de réflexion est un composant neuf),
// et chaque liste (avec ou sans les trois points) a le sien.
const sacs = new Map<readonly Variante[], Variante[]>();
const dernieres = new Map<readonly Variante[], Variante>();

function varianteSuivante(liste: readonly Variante[]): Variante {
  let sac = sacs.get(liste) ?? [];
  if (sac.length === 0) {
    sac = [...liste];
    for (let i = sac.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [sac[i], sac[j]] = [sac[j], sac[i]];
    }
    const derniere = dernieres.get(liste);
    if (sac.length > 1 && sac[0] === derniere) [sac[0], sac[sac.length - 1]] = [sac[sac.length - 1], sac[0]];
  }
  const choisie = sac.shift() as Variante;
  sacs.set(liste, sac);
  dernieres.set(liste, choisie);
  return choisie;
}

function TroisPoints({ taille }: { taille: number }) {
  return (
    <svg width={taille} height={taille} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className="overflow-visible">
      {[4, 12, 20].map((x, rang) => (
        <circle
          key={x}
          cx={x}
          cy={14}
          r={2.6}
          className="animate-cgpt-point-reflexion motion-reduce:animate-none"
          style={{ animationDelay: `${rang * DELAI_POINT_MS}ms` }}
        />
      ))}
    </svg>
  );
}

// Le point des notes du modèle : même dessin que dans LigneCommentaire.tsx et RoueOutils.tsx.
function PointCommentaire() {
  return <span className="h-1.5 w-1.5 rounded-full bg-dj-texte-muet" aria-hidden />;
}

export function IconeReflexion({
  enCours,
  taille = 13,
  sansPoints = false,
}: {
  enCours: boolean;
  taille?: number;
  sansPoints?: boolean;
}) {
  const liste = sansPoints ? VARIANTES_SANS_POINTS : VARIANTES;
  const [courante, setCourante] = useState<Variante>(() => varianteSuivante(liste));

  useEffect(() => {
    if (!enCours) return;
    const minuteur = window.setTimeout(
      () => setCourante(() => varianteSuivante(liste)),
      tirerAutre<number>(DUREES_ATTENTE_MS)
    );
    return () => window.clearTimeout(minuteur);
  }, [enCours, courante, liste]);

  const { Icone, animation } = courante;

  return (
    // La clé relance le fondu à chaque changement d'icône.
    <span
      key={enCours ? liste.indexOf(courante) : "finie"}
      className="flex animate-dj-fade-in-rapide items-center justify-center text-dj-texte motion-reduce:animate-none"
    >
      {enCours ? (
        <span className={`flex ${animation} motion-reduce:animate-none`}>
          {Icone ? <Icone size={taille} /> : <TroisPoints taille={taille} />}
        </span>
      ) : (
        <PointCommentaire />
      )}
    </span>
  );
}
