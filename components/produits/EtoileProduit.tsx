"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { obtenirProduitPublic } from "@/lib/apiProduits";
import { BoutonEtoile } from "@/components/BoutonEtoile";

// Étoile de la page produit (29/11/2026, demande de Bourama) : une étoile par personne, le nombre affiche le total.
// La page est rendue côté serveur, qui ne connaît pas le compte : le total vient du serveur, et si quelqu'un est
// connecté on relit le produit pour savoir s'il a déjà mis son étoile. Un visiteur sans compte qui clique va se connecter.
// Dans une liste, le parent relit la liste une seule fois avec le compte (monEtoileInitiale) : `lireMonEtoile={false}`
// évite alors une requête par ligne.
export function EtoileProduit({
  produitId,
  etoilesInitiales,
  monEtoileInitiale = false,
  lireMonEtoile = true,
}: {
  produitId: string;
  etoilesInitiales: number;
  monEtoileInitiale?: boolean;
  lireMonEtoile?: boolean;
}) {
  const router = useRouter();
  const [nombre, setNombre] = useState(etoilesInitiales);
  const [active, setActive] = useState(monEtoileInitiale);

  // Le parent peut renvoyer des valeurs plus à jour (liste relue avec le compte connecté).
  useEffect(() => {
    setNombre(etoilesInitiales);
    setActive(monEtoileInitiale);
  }, [etoilesInitiales, monEtoileInitiale]);

  useEffect(() => {
    if (!lireMonEtoile) return;
    let actif = true;
    (async () => {
      try {
        const { data } = await supabase.auth.getSession();
        if (!data.session) return;
        const produit = await obtenirProduitPublic(produitId);
        if (!actif) return;
        setActive(produit.mon_etoile ?? false);
        setNombre(produit.etoiles_count ?? 0);
      } catch {
        // L'étoile reste décochée, le total du serveur reste affiché.
      }
    })();
    return () => {
      actif = false;
    };
  }, [produitId, lireMonEtoile]);

  return (
    <BoutonEtoile
      typeElement="produit"
      elementId={produitId}
      count={nombre}
      active={active}
      onBascule={(etoile, total) => {
        setActive(etoile);
        setNombre(total);
      }}
      surRefus={() => router.push("/connexion")}
    />
  );
}
