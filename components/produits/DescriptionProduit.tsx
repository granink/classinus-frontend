"use client";

import { useEffect, useRef, useState } from "react";

// Description d'un produit (30/11/2026, demande de Bourama) : jamais affichée en entier d'office, elle est repliée sur
// quelques lignes avec « Voir plus ». Le texte complet reste dans la page (repli par la mise en forme seulement), donc
// Google le lit en entier. Le bouton n'apparaît que si le texte dépasse vraiment les lignes visibles.
export function DescriptionProduit({ texte }: { texte: string }) {
  const [ouvert, setOuvert] = useState(false);
  const [depasse, setDepasse] = useState(false);
  const ref = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    const mesurer = () => {
      const el = ref.current;
      if (el && !ouvert) setDepasse(el.scrollHeight > el.clientHeight + 1);
    };
    mesurer();
    window.addEventListener("resize", mesurer);
    return () => window.removeEventListener("resize", mesurer);
  }, [texte, ouvert]);

  return (
    <div>
      <p ref={ref} className={`whitespace-pre-line break-words text-sm leading-relaxed text-dj-texte ${ouvert ? "" : "line-clamp-4"}`}>
        {texte}
      </p>
      {depasse || ouvert ? (
        <button
          type="button"
          onClick={() => setOuvert((v) => !v)}
          aria-expanded={ouvert}
          className="mt-1 text-sm font-semibold text-dj-texte-muet transition-colors hover:text-dj-texte"
        >
          {ouvert ? "Voir moins" : "Voir plus"}
        </button>
      ) : null}
    </div>
  );
}
