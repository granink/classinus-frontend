"use client";

import { useContext, useEffect, useRef, useState } from "react";
import { FileText, Globe } from "lucide-react";
import { API_URL } from "@/lib/api";
import { useTheme } from "@/lib/useTheme";
import { idYoutube } from "@/lib/liensVideo";
import { ContexteSourcesConversation } from "./ContexteSourcesConversation";

// Image de chaque source (22/12/2026, demande de Bourama). Page de Documentation : son image claire ou sombre selon
// le thème. Image de la bibliothèque : le fichier lui même. Vidéo YouTube : sa vignette. Autre page web : l'image que
// la page annonce (/api/apercu-lien), demandée seulement quand la source devient visible, jamais avant la réponse.
// Sans image trouvée : une case avec le logo du site, pour que toutes les sources gardent la même forme.

export type SourceAvecImage = {
  url: string;
  type_mime?: string | null;
  image?: string | null;
  image_sombre?: string | null;
};

const imagesTrouvees = new Map<string, Promise<string | null>>();

function imageDeLaPage(url: string): Promise<string | null> {
  let demande = imagesTrouvees.get(url);
  if (!demande) {
    demande = fetch(`${API_URL}/api/apercu-lien?url=${encodeURIComponent(url)}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => (typeof data?.image === "string" ? data.image : null))
      .catch((erreur) => {
        console.warn("Image de source introuvable", erreur);
        imagesTrouvees.delete(url);
        return null;
      });
    imagesTrouvees.set(url, demande);
  }
  return demande;
}

function imageDirecte(source: SourceAvecImage, sombre: boolean): string | null {
  if (source.image) return (sombre && source.image_sombre) || source.image;
  if (source.type_mime?.startsWith("image/")) return source.url;
  const video = idYoutube(source.url);
  return video ? `https://img.youtube.com/vi/${video}/hqdefault.jpg` : null;
}

export function VignetteSource({ source }: { source: SourceAvecImage }) {
  const { resolu } = useTheme();
  const directe = imageDirecte(source, resolu === "sombre");
  const chercher = !directe && !source.type_mime;
  const [trouvee, setTrouvee] = useState<string | null>(null);
  const [cassee, setCassee] = useState<string | null>(null);
  const refCase = useRef<HTMLSpanElement | null>(null);

  useEffect(() => {
    const element = refCase.current;
    if (!chercher || !element) return;
    let annule = false;
    const observateur = new IntersectionObserver((entrees) => {
      if (!entrees.some((e) => e.isIntersecting)) return;
      observateur.disconnect();
      imageDeLaPage(source.url).then((image) => {
        if (!annule) setTrouvee(image);
      });
    });
    observateur.observe(element);
    return () => {
      annule = true;
      observateur.disconnect();
    };
  }, [chercher, source.url]);

  const image = directe ?? trouvee;
  let hote: string | null = null;
  try {
    hote = new URL(source.url).hostname;
  } catch {
    hote = null;
  }

  return (
    <span
      ref={refCase}
      className="flex h-10 w-16 shrink-0 items-center justify-center overflow-hidden rounded-md border border-dj-bordure bg-dj-fond text-dj-texte-muet"
    >
      {image && image !== cassee ? (
        <img src={image} alt="" loading="lazy" className="h-full w-full object-cover" onError={() => setCassee(image)} />
      ) : source.type_mime ? (
        <FileText size={16} />
      ) : hote && cassee !== "logo" ? (
        <img
          src={`https://www.google.com/s2/favicons?sz=64&domain=${hote}`}
          alt=""
          width={20}
          height={20}
          loading="lazy"
          onError={() => setCassee("logo")}
        />
      ) : (
        <Globe size={16} />
      )}
    </span>
  );
}

// Une image de Documentation écrite par Classinus dans sa réponse suit aussi le thème : l'IA écrit l'adresse claire,
// on affiche la sombre en thème sombre.
export function useImageSelonTheme(src: string | undefined): string | undefined {
  const { resolu } = useTheme();
  const sources = useContext(ContexteSourcesConversation) as SourceAvecImage[];
  if (!src || resolu !== "sombre") return src;
  return sources.find((s) => s.image === src)?.image_sombre || src;
}
