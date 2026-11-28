"use client";

import { useContext, useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { VoletLecteur } from "@/components/chat/VoletLecteur";
import { ContexteChat } from "@/lib/contexteChat";
import { pageAccepteChatLateral, useGrandEcranChat } from "@/lib/chatLateral";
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
  const contexteChat = useContext(ContexteChat);
  const cleConversation = contexteChat?.cle;
  const ouvert = useContenuLecteur();
  const grandEcran = useGrandEcranChat();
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

  // Le lecteur s'ouvre à gauche du chat : si le chat est fermé quand un fichier
  // s'ouvre, il s'ouvre aussi, collé à droite (28/11/2026, demande de Bourama),
  // au lieu de laisser le lecteur seul sur toute la page. Une seule fois par
  // fichier ouvert : si la personne ferme ensuite le chat, il ne se rouvre pas
  // tout seul. Sur téléphone ou fenêtre étroite, le chat ne se colle pas : rien ne change.
  const etatChatRef = useRef(contexteChat?.etat);
  etatChatRef.current = contexteChat?.etat;
  const definirEtatChatRef = useRef(contexteChat?.setEtat);
  definirEtatChatRef.current = contexteChat?.setEtat;
  const idOuvert = ouvert?.id ?? null;
  useEffect(() => {
    if (idOuvert === null || !grandEcran || !pageAccepteChatLateral(pathname)) return;
    if (etatChatRef.current === "fermee") definirEtatChatRef.current?.("mini");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [idOuvert]);

  return (
    <>
      <div ref={sentinelleRef} className="hidden" aria-hidden="true" />
      <VoletLecteur emplacement="page" hote={assezLarge || ouvert !== null} />
    </>
  );
}
