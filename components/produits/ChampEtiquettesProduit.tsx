"use client";

import { useState } from "react";
import { X } from "lucide-react";
import { LIMITES_PRODUIT } from "@/lib/apiProduits";
import { CLASSE_CHAMP } from "@/components/produits/champsProduit";

// Étiquettes d'un produit : Entrée ou virgule pour ajouter, croix pour retirer.
export function ChampEtiquettesProduit({ valeur, onChange }: { valeur: string[]; onChange: (v: string[]) => void }) {
  const [saisie, setSaisie] = useState("");
  const complet = valeur.length >= LIMITES_PRODUIT.etiquettesMax;

  function ajouter(texte: string = saisie) {
    const t = texte.trim().replace(/^#/, "").slice(0, LIMITES_PRODUIT.etiquetteMax);
    setSaisie("");
    if (!t || complet || valeur.some((e) => e.toLowerCase() === t.toLowerCase())) return;
    onChange([...valeur, t]);
  }

  return (
    <div className="space-y-2">
      {valeur.length > 0 ? (
        <ul className="flex flex-wrap gap-1.5">
          {valeur.map((e) => (
            <li key={e} className="inline-flex items-center gap-1 rounded-full border border-dj-bordure py-1 pl-2.5 pr-1.5 text-xs text-dj-texte">
              {e}
              <button type="button" aria-label={`Retirer ${e}`} onClick={() => onChange(valeur.filter((x) => x !== e))} className="text-dj-texte-muet hover:text-dj-texte">
                <X size={12} aria-hidden />
              </button>
            </li>
          ))}
        </ul>
      ) : null}
      <input
        value={saisie}
        disabled={complet}
        maxLength={LIMITES_PRODUIT.etiquetteMax}
        onChange={(e) => (e.target.value.includes(",") ? ajouter(e.target.value.replace(/,/g, "")) : setSaisie(e.target.value))}
        onKeyDown={(e) => {
          if (e.key === "Enter") {
            e.preventDefault();
            ajouter();
          }
        }}
        onBlur={() => ajouter()}
        placeholder={complet ? "5 étiquettes au maximum" : "Ajoute une étiquette puis Entrée"}
        className={CLASSE_CHAMP}
      />
    </div>
  );
}
