"use client";

import { useEffect, useState } from "react";
import { ExternalLink, X } from "lucide-react";
import { urlLecteurYoutube } from "@/lib/lecteurYoutube";

// Lecteur YouTube du chat, partagé par LinkPreview.tsx (lien collé) et CartesVideosBulle.tsx (vidéos trouvées).
// 19/12/2026, demande de Bourama : les vidéos YouTube se chargeaient lentement ou pas du tout. Ce cadre :
//   - montre un indicateur de chargement tant que le lecteur n'a pas répondu (le fond noir seul faisait croire à un
//     blocage) ;
//   - propose "Ouvrir sur YouTube" si rien n'apparaît au bout de 8 secondes, pour ne jamais laisser la personne sans
//     issue ;
//   - passe par la page relais dans l'appli native (voir lib/lecteurYoutube.ts).
const DELAI_SECOURS_MS = 8000;

export function LecteurYoutubeCadre({
  idVideo,
  titre,
  onFermer,
  className = "",
}: {
  idVideo: string;
  titre: string;
  onFermer: () => void;
  className?: string;
}) {
  const [charge, setCharge] = useState(false);
  const [lent, setLent] = useState(false);

  useEffect(() => {
    setCharge(false);
    setLent(false);
    const minuteur = window.setTimeout(() => setLent(true), DELAI_SECOURS_MS);
    return () => window.clearTimeout(minuteur);
  }, [idVideo]);

  return (
    <span className={`relative block aspect-video w-full overflow-hidden bg-black ${className}`}>
      <iframe
        src={urlLecteurYoutube(idVideo)}
        title={titre}
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
        allowFullScreen
        referrerPolicy="strict-origin-when-cross-origin"
        onLoad={() => setCharge(true)}
        className="h-full w-full"
      />
      {!charge && (
        <span aria-hidden className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <span className="h-8 w-8 animate-spin rounded-full border-[3px] border-white/25 border-t-white motion-reduce:animate-none" />
        </span>
      )}
      {lent && !charge && (
        <a
          href={`https://www.youtube.com/watch?v=${idVideo}`}
          target="_blank"
          rel="noopener noreferrer"
          className="absolute bottom-2 left-1/2 flex -translate-x-1/2 items-center gap-1.5 rounded-full bg-black/75 px-3 py-1.5 text-xs text-white transition-colors hover:bg-black/90"
        >
          <ExternalLink size={13} />
          Ouvrir sur YouTube
        </a>
      )}
      <button
        type="button"
        onClick={onFermer}
        aria-label="Fermer la vidéo"
        className="absolute right-2 top-2 flex h-7 w-7 items-center justify-center rounded-full bg-black/70 text-white transition-colors hover:bg-black/90"
      >
        <X size={15} />
      </button>
    </span>
  );
}
