"use client";

import { useEffect, useState, type RefObject } from "react";
import { createPortal } from "react-dom";
import { COUCHE_MAX_APPLICATION } from "@/lib/couchesAgent";

// Fond flou derrière un panneau ancré (FlottantAncre) : le contenu de la page est adouci et légèrement
// assombri pour que le panneau se lise bien. Demande de Bourama, 09/12/2026.
// - Il est posé dans le corps de la page, juste sous les panneaux ancrés (FlottantAncre est à
//   COUCHE_MAX_APPLICATION - 2) et donc toujours sous la couche de l'agent (lib/couchesAgent.ts).
// - Il ne gère aucun clic : les panneaux ferment déjà sur un appui à l'extérieur (mousedown sur le document).
// - Avec `arreterAuHautDe`, le flou s'arrête au bord haut de cet élément (la barre de saisie), pour que le
//   texte que la personne tape pendant que le panneau est ouvert reste net.
const COUCHE_FOND = COUCHE_MAX_APPLICATION - 3;

export function FondFlou({
  sortie = false,
  arreterAuHautDe,
}: {
  /** Le panneau se ferme : le fond s'efface doucement. */
  sortie?: boolean;
  arreterAuHautDe?: RefObject<HTMLElement | null>;
}) {
  const [bas, setBas] = useState(0);

  useEffect(() => {
    const el = arreterAuHautDe?.current;
    if (!el) return;
    const mesurer = () => setBas(Math.max(0, window.innerHeight - el.getBoundingClientRect().top));
    mesurer();
    const vue = window.visualViewport;
    window.addEventListener("resize", mesurer);
    window.addEventListener("scroll", mesurer, true);
    vue?.addEventListener("resize", mesurer);
    const observateur = typeof ResizeObserver !== "undefined" ? new ResizeObserver(mesurer) : null;
    observateur?.observe(el);
    return () => {
      window.removeEventListener("resize", mesurer);
      window.removeEventListener("scroll", mesurer, true);
      vue?.removeEventListener("resize", mesurer);
      observateur?.disconnect();
    };
  }, [arreterAuHautDe]);

  if (typeof document === "undefined") return null;

  return createPortal(
    <div
      aria-hidden="true"
      className={`fixed inset-x-0 top-0 bg-black/25 backdrop-blur-sm ${
        sortie ? "opacity-0 transition-opacity duration-150 ease-in" : "animate-dj-fade-in-rapide"
      }`}
      style={{ zIndex: COUCHE_FOND, bottom: arreterAuHautDe ? bas : 0 }}
    />,
    document.body
  );
}
