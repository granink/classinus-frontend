"use client";

import { useEffect, useState } from "react";
import { Clapperboard, Globe, NotebookText } from "lucide-react";
import { OngletsSegment } from "@/components/OngletsSegment";
import type { TypeCreation } from "@/lib/apiCreations";
import { texteCreations } from "@/lib/i18n/textesCreations";
import { ListeCreations } from "./ListeCreations";
import { MesSites } from "./MesSites";

// 10/12/2026, demande de Bourama : un seul espace « Mes créations » dans
// Perso, avec des onglets comme ceux de Configuration (même
// composant OngletsSegment). Rangement automatique : tout ce que l'IA a créé
// dans les conversations est listé, y compris l'ancien (voir
// api/creations.py dans classinus-backend). Une création disparaît avec sa
// conversation.
export function EspaceMesCreations() {
  const [onglet, setOnglet] = useState<TypeCreation | "sites">("animation");

  // La notification d'un nouveau message ouvre directement l'onglet Sites.
  useEffect(() => {
    if (new URLSearchParams(window.location.search).get("onglet") === "sites") setOnglet("sites");
  }, []);

  return (
    <div className="flex flex-col gap-4">
      <OngletsSegment
        ariaLabel={texteCreations("ariaOnglets")}
        valeur={onglet}
        onChange={(v) => setOnglet(v as TypeCreation | "sites")}
        onglets={[
          { valeur: "animation", libelle: texteCreations("onglet.animation"), icone: Clapperboard },
          { valeur: "fiche", libelle: texteCreations("onglet.fiche"), icone: NotebookText },
          { valeur: "sites", libelle: texteCreations("onglet.sites"), icone: Globe },
        ]}
      />
      {onglet === "sites" ? <MesSites /> : <ListeCreations key={onglet} type={onglet} />}
    </div>
  );
}
