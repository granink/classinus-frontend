"use client";

import { useContext, useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { VoletLecteur } from "@/components/chat/VoletLecteur";
import { ContexteChat } from "@/lib/contexteChat";
import { fermerLecteur, useContenuLecteur } from "@/lib/lecteurLateral";

// Lecteur sur les pages de l'app (28/11/2026, demande de Bourama) : un fichier de
// la bibliothèque, ou un fichier généré dans le chat collé à droite, s'ouvre dans
// la zone de la page, juste à gauche du chat. Il prend la place de la page, qui
// reste montée dessous. Sur la page du chat, c'est le volet de ChatSection qui
// s'en charge : ce composant n'y est jamais monté.
//
// À poser dans la colonne de la page (position relative), juste après son
// contenu. Il ne se déclare comme lecteur disponible que si cette colonne est
// assez large pour lire : sinon (téléphone, chat très élargi) les fichiers gardent
// leur affichage d'avant. Un fichier déjà ouvert reste affiché si la colonne
// rétrécit pendant la lecture, pour ne pas disparaître sous le doigt.

// En dessous, une page lisible n'existe plus : le lecteur ne s'annonce pas.
const LARGEUR_PAGE_LECTEUR_MIN = 480;

export function LecteurPage() {
  const pathname = usePathname();
  const cleConversation = useContext(ContexteChat)?.cle;
  const ouvert = useContenuLecteur();
  const sentinelleRef = useRef<HTMLDivElement | null>(null);
  const [assezLarge, setAssezLarge] = useState(false);

  // Mesure la colonne de la page (le parent de ce composant) et la suit quand elle change.
  useEffect(() => {
    const colonne = sentinelleRef.current?.parentElement;
    if (!colonne) return;
    const mesurer = () => setAssezLarge(colonne.clientWidth >= LARGEUR_PAGE_LECTEUR_MIN);
    mesurer();
    const observateur = new ResizeObserver(mesurer);
    observateur.observe(colonne);
    return () => observateur.disconnect();
  }, []);

  // Un autre écran : le fichier ouvert n'a plus rien à faire sur la nouvelle page.
  // Pas au premier rendu : une page qui arrive avec un fichier déjà ouvert (lien
  // direct) ne doit pas le voir se fermer aussitôt.
  const pathnameAffichePrecedent = useRef(pathname);
  useEffect(() => {
    if (pathnameAffichePrecedent.current === pathname) return;
    pathnameAffichePrecedent.current = pathname;
    fermerLecteur();
  }, [pathname]);

  // Une autre conversation : un fichier du chat se ferme avec elle. Un fichier de
  // la bibliothèque n'en dépend pas, il reste ouvert.
  const origineRef = useRef(ouvert?.origine);
  origineRef.current = ouvert?.origine;
  const premiereCleRef = useRef(cleConversation);
  useEffect(() => {
    if (premiereCleRef.current === cleConversation) return;
    premiereCleRef.current = cleConversation;
    if (origineRef.current !== "bibliotheque") fermerLecteur();
  }, [cleConversation]);

  return (
    <>
      <div ref={sentinelleRef} className="hidden" aria-hidden="true" />
      <VoletLecteur emplacement="page" hote={assezLarge || ouvert !== null} />
    </>
  );
}
