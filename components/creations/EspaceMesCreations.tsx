"use client";

import { useEffect, useState } from "react";
import { Clapperboard, Globe, NotebookText } from "lucide-react";
import { OngletsSegment } from "@/components/OngletsSegment";
import { listerIndexCreations, type ElementIndexCreation, type TypeCreation } from "@/lib/apiCreations";
import { texteCreations } from "@/lib/i18n/textesCreations";
import { ListeCreations } from "./ListeCreations";
import { MesSites } from "./MesSites";
import { PanneauNoms } from "./PanneauNoms";

// 10/12/2026, demande de Bourama : un seul espace « Mes créations » dans
// Perso, avec des onglets comme ceux de Configuration (même
// composant OngletsSegment). Rangement automatique : tout ce que l'IA a créé
// dans les conversations est listé, y compris l'ancien (voir
// api/creations.py dans classinus-backend). Une création disparaît avec sa
// conversation.
//
// 21/12/2026, demande de Bourama : barre de recherche à droite et toujours en haut, pour les trois
// onglets ; colonne des noms à droite sur ordinateur et bouton Noms sur téléphone pour les
// animations et les fiches (voir PanneauNoms.tsx).
export function EspaceMesCreations() {
  const [onglet, setOnglet] = useState<TypeCreation | "sites">("animation");
  const [recherche, setRecherche] = useState("");
  const [index, setIndex] = useState<Partial<Record<TypeCreation, ElementIndexCreation[]>>>({});
  const [aller, setAller] = useState<{ id: string; n: number } | null>(null);

  // La notification d'un nouveau message ouvre directement l'onglet Sites.
  useEffect(() => {
    if (new URLSearchParams(window.location.search).get("onglet") === "sites") setOnglet("sites");
  }, []);

  // La liste des noms d'un onglet est lue une fois, à la première ouverture de l'onglet.
  useEffect(() => {
    if (onglet === "sites" || index[onglet]) return;
    let annule = false;
    listerIndexCreations(onglet)
      .then((r) => {
        if (!annule) setIndex((avant) => ({ ...avant, [onglet]: r.elements }));
      })
      .catch(() => {
        // Sans liste des noms, la page marche comme avant : seule la colonne des noms est vide.
        if (!annule) setIndex((avant) => ({ ...avant, [onglet]: [] }));
      });
    return () => {
      annule = true;
    };
    // index n'est lu que pour savoir si l'onglet est déjà en mémoire.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [onglet]);

  function changerOnglet(v: string) {
    setOnglet(v as TypeCreation | "sites");
    setRecherche("");
    setAller(null);
  }

  return (
    <div className="flex flex-col gap-4">
      <OngletsSegment
        ariaLabel={texteCreations("ariaOnglets")}
        valeur={onglet}
        onChange={changerOnglet}
        onglets={[
          { valeur: "animation", libelle: texteCreations("onglet.animation"), icone: Clapperboard },
          { valeur: "fiche", libelle: texteCreations("onglet.fiche"), icone: NotebookText },
          { valeur: "sites", libelle: texteCreations("onglet.sites"), icone: Globe },
        ]}
      />
      <div className="flex flex-col lg:grid lg:grid-cols-[minmax(0,1fr)_16rem] lg:gap-8">
        <div className="order-2 min-w-0 lg:order-1">
          {onglet === "sites" ? <MesSites recherche={recherche} /> : <ListeCreations key={onglet} type={onglet} aller={aller} />}
        </div>
        <div className="order-1 lg:order-2">
          <PanneauNoms
            noms={onglet === "sites" ? null : (index[onglet] ?? [])}
            recherche={recherche}
            onRecherche={setRecherche}
            onAller={(id) => setAller((avant) => ({ id, n: (avant?.n ?? 0) + 1 }))}
          />
        </div>
      </div>
    </div>
  );
}
