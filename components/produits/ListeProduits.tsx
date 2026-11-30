"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Plus, Search, SlidersHorizontal, X } from "lucide-react";
import {
  PRODUITS_PAR_PAGE,
  TYPES_PRODUIT,
  lireFiltresProduits,
  listerProduitsPublics,
  type FiltresProduits,
  type ProduitPublic,
  type TypeProduit,
} from "@/lib/apiProduits";
import { messageErreur } from "@/lib/erreurs";
import { supabase } from "@/lib/supabase";
import { ROUTES_PRODUITS } from "@/lib/routesProduits";
import { INFOS_TYPE_PRODUIT } from "@/lib/typesProduit";
import { LigneProduit } from "@/components/produits/LigneProduit";
import { PanneauFiltresProduits, classeBoutonFiltre } from "@/components/produits/PanneauFiltresProduits";
import { SkeletonListeProduits } from "@/components/produits/SkeletonProduits";
import { CLASSE_BOUTON_PRIMAIRE, CLASSE_BOUTON_SECONDAIRE } from "@/components/produits/champsProduit";

// Liste publique des produits : recherche, filtre par type, bouton Filtres (étiquettes et pays), chargement de la suite.
// La première page arrive déjà rendue par le serveur (donc lisible par Google) ; les recherches suivantes
// passent par l'API. Un changement de recherche ou de filtre ne coupe jamais la liste d'un coup : elle
// s'estompe pendant le chargement puis se remplit. Lignes à nu comme la Bibliothèque publique (LigneProduit).
export function ListeProduits({ produitsInitiaux }: { produitsInitiaux: ProduitPublic[] }) {
  const [recherche, setRecherche] = useState("");
  const [type, setType] = useState<TypeProduit | "">("");
  const [etiquettes, setEtiquettes] = useState<string[]>([]);
  const [pays, setPays] = useState<string[]>([]);
  const [panneauOuvert, setPanneauOuvert] = useState(false);
  const [filtres, setFiltres] = useState<FiltresProduits | null>(null);
  const [chargementFiltres, setChargementFiltres] = useState(false);
  const [erreurFiltres, setErreurFiltres] = useState(false);
  const [produits, setProduits] = useState<ProduitPublic[]>(produitsInitiaux);
  const [reste, setReste] = useState(produitsInitiaux.length >= PRODUITS_PAR_PAGE);
  const [chargement, setChargement] = useState(false);
  const [chargementSuite, setChargementSuite] = useState(false);
  const [erreur, setErreur] = useState<string | null>(null);
  const premierPassage = useRef(true);
  const numeroRequete = useRef(0);

  // La liste reçue du serveur est celle d'un visiteur : si quelqu'un est connecté, on la relit une fois avec son compte
  // pour cocher les étoiles qu'il a déjà mises (une seule requête pour toute la liste).
  useEffect(() => {
    let actif = true;
    (async () => {
      try {
        const { data } = await supabase.auth.getSession();
        if (!data.session) return;
        const page = await listerProduitsPublics({ limite: Math.max(produitsInitiaux.length, 1) });
        if (!actif) return;
        const miennes = new Map(page.map((p) => [p.id, p]));
        setProduits((courants) => courants.map((p) => (miennes.has(p.id) ? { ...p, etoiles_count: miennes.get(p.id)!.etoiles_count, mon_etoile: miennes.get(p.id)!.mon_etoile } : p)));
      } catch {
        // Les étoiles restent décochées, le reste de la liste n'est pas touché.
      }
    })();
    return () => {
      actif = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (premierPassage.current) {
      premierPassage.current = false;
      return;
    }
    const numero = ++numeroRequete.current;
    const minuteur = setTimeout(async () => {
      setChargement(true);
      setErreur(null);
      try {
        const page = await listerProduitsPublics({ q: recherche, type, etiquettes, pays });
        if (numero !== numeroRequete.current) return;
        setProduits(page);
        setReste(page.length >= PRODUITS_PAR_PAGE);
      } catch (e) {
        if (numero === numeroRequete.current) setErreur(messageErreur(e));
      } finally {
        if (numero === numeroRequete.current) setChargement(false);
      }
    }, 300);
    return () => clearTimeout(minuteur);
  }, [recherche, type, etiquettes, pays]);

  async function chargerLaSuite() {
    setChargementSuite(true);
    setErreur(null);
    try {
      const page = await listerProduitsPublics({ q: recherche, type, etiquettes, pays, decalage: produits.length });
      setProduits((courants) => [...courants, ...page.filter((p) => !courants.some((c) => c.id === p.id))]);
      setReste(page.length >= PRODUITS_PAR_PAGE);
    } catch (e) {
      setErreur(messageErreur(e));
    } finally {
      setChargementSuite(false);
    }
  }

  // Les listes d'étiquettes et de pays sont relues à chaque ouverture du panneau : une étiquette ajoutée
  // entre-temps par quelqu'un apparaît (le serveur les garde en mémoire une minute au plus).
  const chargerFiltres = useCallback(async () => {
    setChargementFiltres(true);
    setErreurFiltres(false);
    try {
      setFiltres(await lireFiltresProduits());
    } catch {
      setErreurFiltres(true);
    } finally {
      setChargementFiltres(false);
    }
  }, []);

  function basculerPanneau() {
    const ouvrir = !panneauOuvert;
    setPanneauOuvert(ouvrir);
    if (ouvrir) void chargerFiltres();
  }

  const basculer = (liste: string[], nom: string) => (liste.includes(nom) ? liste.filter((x) => x !== nom) : [...liste, nom]);
  const nombreFiltres = etiquettes.length + pays.length;
  const filtreActif = recherche.trim() !== "" || type !== "" || nombreFiltres > 0;

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
        <label className="relative block flex-1">
          <span className="sr-only">Rechercher un produit</span>
          <Search size={16} aria-hidden className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-dj-texte-muet" />
          <input
            type="search"
            value={recherche}
            onChange={(e) => setRecherche(e.target.value)}
            placeholder="Rechercher un produit"
            className="w-full rounded-cgpt-bouton border border-dj-bordure bg-dj-surface py-2 pl-9 pr-3 text-sm text-dj-texte outline-none transition-colors placeholder:text-dj-texte-muet focus:border-dj-bordure-forte"
          />
        </label>
        <Link
          href={ROUTES_PRODUITS.mesProduits}
          className={CLASSE_BOUTON_PRIMAIRE}
        >
          <Plus size={14} aria-hidden />
          Publier mon produit
        </Link>
      </div>

      <div className="flex items-center justify-between gap-2 text-xs">
        <div role="group" aria-label="Filtrer par type" className="flex flex-wrap items-center gap-1">
          {[{ id: "" as const, libelle: "Tous" }, ...TYPES_PRODUIT.map((t) => ({ id: t, libelle: INFOS_TYPE_PRODUIT[t].libelle }))].map((o) => (
            <button
              key={o.id || "tous"}
              type="button"
              aria-pressed={type === o.id}
              onClick={() => setType(o.id)}
              className={`rounded-cgpt-bouton px-2 py-1 font-semibold transition-colors ${
                type === o.id ? "bg-dj-surface-haute text-dj-texte" : "text-dj-texte-muet hover:text-dj-texte"
              }`}
            >
              {o.libelle}
            </button>
          ))}
        </div>
        <button
          type="button"
          aria-expanded={panneauOuvert}
          aria-controls="panneau-filtres-produits"
          onClick={basculerPanneau}
          className={classeBoutonFiltre(panneauOuvert || nombreFiltres > 0)}
        >
          <SlidersHorizontal size={13} aria-hidden />
          Filtres
          {nombreFiltres > 0 ? <span className="rounded-full bg-dj-accent-1 px-1.5 py-0.5 text-[10px] leading-none text-[#1A0D02]">{nombreFiltres}</span> : null}
        </button>
      </div>

      <PanneauFiltresProduits
        id="panneau-filtres-produits"
        ouvert={panneauOuvert}
        filtres={filtres}
        chargement={chargementFiltres}
        erreur={erreurFiltres}
        etiquettes={etiquettes}
        pays={pays}
        onEtiquette={(nom) => setEtiquettes((c) => basculer(c, nom))}
        onPays={(nom) => setPays((c) => basculer(c, nom))}
        onEffacer={() => {
          setEtiquettes([]);
          setPays([]);
        }}
      />

      {nombreFiltres > 0 ? (
        <ul className="flex flex-wrap gap-2" aria-label="Filtres choisis">
          {[...etiquettes.map((nom) => ({ nom, genre: "e" as const })), ...pays.map((nom) => ({ nom, genre: "p" as const }))].map((f) => (
            <li key={`${f.genre}-${f.nom}`}>
              <button
                type="button"
                onClick={() => (f.genre === "e" ? setEtiquettes((c) => c.filter((x) => x !== f.nom)) : setPays((c) => c.filter((x) => x !== f.nom)))}
                className="inline-flex items-center gap-1 rounded-full border border-dj-bordure-forte py-1 pl-2.5 pr-1.5 text-xs text-dj-texte transition-colors hover:bg-dj-surface-haute"
              >
                {f.nom}
                <X size={12} aria-hidden />
              </button>
            </li>
          ))}
        </ul>
      ) : null}

      {erreur ? <p className="text-sm text-[var(--dj-erreur)]">{erreur}</p> : null}

      {chargement && produits.length === 0 ? (
        <SkeletonListeProduits />
      ) : produits.length === 0 && !erreur ? (
        <div className="px-4 py-10 text-center">
          <p className="text-sm font-semibold text-dj-texte">{filtreActif ? "Aucun produit ne correspond" : "Aucun produit publié pour le moment"}</p>
          <p className="mt-1 text-sm text-dj-texte-muet">
            {filtreActif ? "Essaie un autre mot, un autre type ou retire un filtre." : "Sois le premier à présenter ton site, ton appli ou ta plateforme."}
          </p>
        </div>
      ) : (
        <div className={`flex flex-col transition-opacity duration-200 ${chargement ? "opacity-50" : "opacity-100"}`}>
          {produits.map((p) => (
            <LigneProduit key={p.id} produit={p} />
          ))}
        </div>
      )}

      {reste && produits.length > 0 ? (
        <div className="flex justify-center pt-1">
          <button
            type="button"
            onClick={chargerLaSuite}
            disabled={chargementSuite}
            className={CLASSE_BOUTON_SECONDAIRE}
          >
            {chargementSuite ? "Chargement..." : "Voir plus de produits"}
          </button>
        </div>
      ) : null}
    </div>
  );
}
