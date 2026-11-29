"use client";

import { useState } from "react";
import { Flag } from "lucide-react";
import { SignalerProduitModal } from "@/components/produits/SignalerProduitModal";

// Bouton « Signaler » de la page publique d'un produit. Seule partie interactive de la page, qui reste
// rendue côté serveur. Le signalement est accessible sans compte ; un administrateur le traite ensuite
// (retrait depuis la file des signalements).
export function BoutonSignalerProduit({ produitId, nomProduit, adressePage }: { produitId: string; nomProduit: string; adressePage: string }) {
  const [ouvert, setOuvert] = useState(false);
  return (
    <>
      <button
        type="button"
        onClick={() => setOuvert(true)}
        className="inline-flex items-center gap-1.5 rounded-full border border-dj-bordure px-3.5 py-1.5 text-xs text-dj-texte-muet transition-colors hover:bg-dj-surface-haute hover:text-dj-texte"
      >
        <Flag size={13} aria-hidden />
        Signaler ce produit
      </button>
      {ouvert ? <SignalerProduitModal produitId={produitId} nomProduit={nomProduit} adressePage={adressePage} onFermer={() => setOuvert(false)} /> : null}
    </>
  );
}
