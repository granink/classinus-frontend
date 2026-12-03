"use client";

// Créé le 03/12/2026, demande de Bourama : refonte de l'interface de la dictée
// de la barre de saisie (zone d'enregistrement avec onde et chrono, boutons
// annuler et valider séparés, état de transcription, erreurs affichées dans la
// barre au lieu d'une alerte du navigateur).
//
// Ce hook porte toute la logique de la dictée de BarreDeSaisie.tsx : micro,
// enregistrement, niveau sonore pour l'onde, annulation, envoi à Whisper
// (transcrireAudioChat) et erreurs. Il ne touche pas à lib/useDicteeVocale.ts,
// qui sert le canal en direct (ControlesInteractionCanal.tsx).
//
// Le niveau sonore n'est PAS lu ici : le hook expose seulement l'AnalyserNode.
// C'est ZoneDictee.tsx qui le lit environ 14 fois par seconde dans son propre
// état, pour que la barre de saisie (un fichier de plus de 2000 lignes) ne soit
// pas redessinée à chaque mesure.

import { useCallback, useEffect, useRef, useState } from "react";
import { transcrireAudioChat } from "@/lib/api";
import { messageErreur } from "@/lib/erreurs";
import { obtenirLocale } from "@/lib/i18n/locale";
import { textesDictee } from "@/lib/textesDictee";

export type EtatDictee = "repos" | "ecoute" | "transcription";

// Durée d'affichage d'une erreur avant qu'elle se referme toute seule.
const DUREE_ERREUR_MS = 6000;

type Options = {
  // Reçoit le texte transcrit, déjà nettoyé des espaces de début et de fin.
  surTexte: (texte: string) => void;
};

function messagePourErreurMicro(e: unknown): string {
  const textes = textesDictee(obtenirLocale());
  const nom = e && typeof e === "object" && "name" in e ? String((e as { name: unknown }).name) : "";
  if (nom === "NotAllowedError" || nom === "PermissionDeniedError" || nom === "SecurityError") {
    return textes.microRefuse;
  }
  if (nom === "NotFoundError" || nom === "DevicesNotFoundError") return textes.microIntrouvable;
  return textes.microIndisponible;
}

export function useDicteeBarre({ surTexte }: Options) {
  const [etat, setEtat] = useState<EtatDictee>("repos");
  const [erreur, setErreur] = useState<string | null>(null);
  const [analyseur, setAnalyseur] = useState<AnalyserNode | null>(null);

  const etatRef = useRef<EtatDictee>("repos");
  const demarrageEnCoursRef = useRef(false);
  const enregistreurRef = useRef<MediaRecorder | null>(null);
  const morceauxRef = useRef<BlobPart[]>([]);
  const fluxRef = useRef<MediaStream | null>(null);
  const contexteAudioRef = useRef<AudioContext | null>(null);
  const annuleRef = useRef(false);
  const monteRef = useRef(false);

  // Callback lu via une ref : les gestionnaires posés au démarrage de la
  // dictée voient toujours la dernière version, sans recréer le micro.
  const surTexteRef = useRef(surTexte);
  useEffect(() => {
    surTexteRef.current = surTexte;
  }, [surTexte]);

  const changerEtat = useCallback((suivant: EtatDictee) => {
    etatRef.current = suivant;
    setEtat(suivant);
  }, []);

  const libererAudio = useCallback(() => {
    fluxRef.current?.getTracks().forEach((piste) => piste.stop());
    fluxRef.current = null;
    const contexte = contexteAudioRef.current;
    contexteAudioRef.current = null;
    if (contexte && contexte.state !== "closed") void contexte.close().catch(() => {});
    setAnalyseur(null);
  }, []);

  const demarrer = useCallback(async () => {
    if (etatRef.current !== "repos" || demarrageEnCoursRef.current) return;
    demarrageEnCoursRef.current = true;
    setErreur(null);
    try {
      const flux = await navigator.mediaDevices.getUserMedia({ audio: true });
      fluxRef.current = flux;
      const enregistreur = new MediaRecorder(flux);
      morceauxRef.current = [];
      annuleRef.current = false;

      enregistreur.ondataavailable = (e) => {
        if (e.data.size > 0) morceauxRef.current.push(e.data);
      };

      enregistreur.onstop = async () => {
        libererAudio();
        enregistreurRef.current = null;
        if (annuleRef.current) {
          changerEtat("repos");
          return;
        }
        const blob = new Blob(morceauxRef.current, { type: enregistreur.mimeType || "audio/webm" });
        changerEtat("transcription");
        try {
          const fichierAudio = new File([blob], "dictee.webm", { type: blob.type });
          const { texte } = await transcrireAudioChat(fichierAudio);
          if (monteRef.current && texte.trim()) surTexteRef.current(texte.trim());
        } catch (e) {
          // Le serveur distingue non connecté, audio vide, rien compris et
          // vraie panne : messageErreur renvoie la vraie cause, dans la langue
          // choisie, sans jamais montrer de texte technique.
          if (monteRef.current) setErreur(messageErreur(e));
        } finally {
          if (monteRef.current) changerEtat("repos");
        }
      };

      // L'onde est un confort visuel : si l'AudioContext n'existe pas ou
      // échoue, la dictée continue sans elle (la zone affiche alors des barres
      // plates et le point d'enregistrement).
      try {
        const Contexte =
          window.AudioContext ??
          (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
        if (Contexte) {
          const contexte = new Contexte();
          void contexte.resume().catch(() => {});
          const source = contexte.createMediaStreamSource(flux);
          const noeudAnalyse = contexte.createAnalyser();
          noeudAnalyse.fftSize = 256;
          source.connect(noeudAnalyse);
          contexteAudioRef.current = contexte;
          setAnalyseur(noeudAnalyse);
        }
      } catch {
        /* onde indisponible, sans conséquence sur l'enregistrement */
      }

      enregistreur.start();
      enregistreurRef.current = enregistreur;
      changerEtat("ecoute");
    } catch (e) {
      libererAudio();
      setErreur(messagePourErreurMicro(e));
    } finally {
      demarrageEnCoursRef.current = false;
    }
  }, [changerEtat, libererAudio]);

  // Arrête l'écoute et envoie ce qui a été capté à la transcription.
  const valider = useCallback(() => {
    if (etatRef.current !== "ecoute") return;
    const enregistreur = enregistreurRef.current;
    if (!enregistreur || enregistreur.state === "inactive") return;
    annuleRef.current = false;
    enregistreur.stop();
  }, []);

  // Arrête l'écoute et jette ce qui a été capté, sans rien transcrire.
  const annuler = useCallback(() => {
    if (etatRef.current !== "ecoute") return;
    annuleRef.current = true;
    const enregistreur = enregistreurRef.current;
    if (enregistreur && enregistreur.state !== "inactive") {
      enregistreur.stop();
    } else {
      libererAudio();
      changerEtat("repos");
    }
  }, [changerEtat, libererAudio]);

  const fermerErreur = useCallback(() => setErreur(null), []);

  // Une erreur se referme toute seule après quelques secondes.
  useEffect(() => {
    if (!erreur) return;
    const minuterie = setTimeout(() => setErreur(null), DUREE_ERREUR_MS);
    return () => clearTimeout(minuterie);
  }, [erreur]);

  // Démontage (changement de page, fermeture du chat) : le micro est rendu et
  // la dictée en cours est jetée.
  useEffect(() => {
    monteRef.current = true;
    return () => {
      monteRef.current = false;
      annuleRef.current = true;
      const enregistreur = enregistreurRef.current;
      if (enregistreur && enregistreur.state !== "inactive") enregistreur.stop();
      libererAudio();
    };
  }, [libererAudio]);

  return { etat, erreur, analyseur, demarrer, valider, annuler, fermerErreur };
}
