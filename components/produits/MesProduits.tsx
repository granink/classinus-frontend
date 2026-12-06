"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { ExternalLink, Pencil, Plus, Trash2 } from "lucide-react";
import { domaineDe, listerMesProduits, supprimerProduit, type ProduitPublic } from "@/lib/apiProduits";
import { clesRequetes } from "@/lib/clesRequetes";
import { messageErreur } from "@/lib/erreurs";
import { useIdentifiantCompte } from "@/lib/useIdentifiantCompte";
import { adresseProduit } from "@/lib/routesProduits";
import { FormulaireProduit } from "@/components/produits/FormulaireProduit";
import { SkeletonMesProduits } from "@/components/produits/SkeletonProduits";
import { LIGNE_TRAIT_LOGO_40 } from "@/lib/styleLignes";
import { VignetteLogoProduit } from "@/components/produits/VignetteLogoProduit";
import { CLASSE_BOUTON_PRIMAIRE, CLASSE_BOUTON_SECONDAIRE } from "@/components/produits/champsProduit";

// Mes produits (28/11/2026) : liste des produits du compte, publication, modification, suppression.
// Sans compte, une invitation à créer un compte ou à se connecter (jamais une erreur).
export function MesProduits() {
  const compte = useIdentifiantCompte();
  const router = useRouter();
  const queryClient = useQueryClient();
  const [edition, setEdition] = useState<{ produit: ProduitPublic | null } | null>(null);
  const [aSupprimer, setASupprimer] = useState<string | null>(null);
  const [suppressionEnCours, setSuppressionEnCours] = useState(false);
  const [erreur, setErreur] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  const { data: produits, error: erreurLecture } = useQuery({
    queryKey: clesRequetes.mesProduits(compte ?? ""),
    queryFn: listerMesProduits,
    enabled: !!compte,
    retry: false,
  });

  if (compte === undefined) return <SkeletonMesProduits />;

  if (compte === null) {
    return (
      <div className="px-4 py-10 text-center">
        <p className="text-sm font-semibold text-dj-texte">Crée un compte pour publier ton produit</p>
        <p className="mt-1 text-sm text-dj-texte-muet">C&apos;est gratuit, et ton produit est visible tout de suite.</p>
        <div className="mt-4 flex flex-wrap justify-center gap-3">
          <button type="button" onClick={() => router.push("/inscription")} className={CLASSE_BOUTON_PRIMAIRE}>
            Créer un compte
          </button>
          <button type="button" onClick={() => router.push("/connexion")} className={CLASSE_BOUTON_SECONDAIRE}>
            Me connecter
          </button>
        </div>
      </div>
    );
  }

  const cle = clesRequetes.mesProduits(compte);

  if (edition) {
    return (
      <FormulaireProduit
        produit={edition.produit}
        onAnnuler={() => setEdition(null)}
        onTermine={() => {
          queryClient.invalidateQueries({ queryKey: cle });
          // Vide la mémoire de navigation de Next.js : la page publique du produit se recharge au prochain affichage.
          router.refresh();
          setEdition(null);
          setMessage(edition.produit ? "Modifications enregistrées." : "Ton produit est publié.");
        }}
      />
    );
  }

  async function supprimer(id: string) {
    setSuppressionEnCours(true);
    setErreur(null);
    try {
      await supprimerProduit(id);
      queryClient.setQueryData<ProduitPublic[]>(cle, (l) => (l ?? []).filter((p) => p.id !== id));
      setASupprimer(null);
      router.refresh();
      setMessage("Produit supprimé.");
    } catch (e) {
      setErreur(messageErreur(e));
    } finally {
      setSuppressionEnCours(false);
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-dj-texte-muet">Tes produits publiés. Ils sont visibles par tout le monde.</p>
        <button
          type="button"
          onClick={() => {
            setMessage(null);
            setEdition({ produit: null });
          }}
          className={CLASSE_BOUTON_PRIMAIRE}
        >
          <Plus size={14} aria-hidden /> Publier un produit
        </button>
      </div>
      {message ? <p className="text-sm text-dj-texte">{message}</p> : null}
      {erreur || erreurLecture ? <p className="text-sm text-[var(--dj-erreur)]">{erreur ?? messageErreur(erreurLecture)}</p> : null}

      {produits === undefined && !erreurLecture ? (
        <SkeletonMesProduits />
      ) : produits && produits.length === 0 ? (
        <div className="px-4 py-10 text-center">
          <p className="text-sm font-semibold text-dj-texte">Tu n&apos;as pas encore publié de produit</p>
          <p className="mt-1 text-sm text-dj-texte-muet">Présente ton site, ton appli ou ta plateforme avec des images et une description.</p>
        </div>
      ) : (
        <ul className="flex flex-col">
          {(produits ?? []).map((p) => (
            <li key={p.id} className={LIGNE_TRAIT_LOGO_40}>
              <div className="flex flex-wrap items-center gap-3 px-4 py-4">
                <VignetteLogoProduit nom={p.nom} logoUrl={p.logo_url} taille={40} />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-dj-texte">{p.nom}</p>
                  <a href={p.url} target="_blank" rel="noopener noreferrer" className="inline-flex max-w-full items-center gap-1 truncate text-xs text-dj-texte-muet hover:text-dj-texte">
                    {domaineDe(p.url)} <ExternalLink size={11} aria-hidden />
                  </a>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Link href={adresseProduit(p)} className={CLASSE_BOUTON_SECONDAIRE}>
                    Voir la page
                  </Link>
                  <button
                    type="button"
                    onClick={() => {
                      setMessage(null);
                      setEdition({ produit: p });
                    }}
                    className={CLASSE_BOUTON_SECONDAIRE}
                  >
                    <Pencil size={13} aria-hidden /> Modifier
                  </button>
                  <button type="button" aria-label={`Supprimer le produit « ${p.nom} »`} onClick={() => setASupprimer(p.id)} className={CLASSE_BOUTON_SECONDAIRE}>
                    <Trash2 size={13} aria-hidden />
                  </button>
                </div>
              </div>
              {aSupprimer === p.id ? (
                <div className="flex animate-dj-fade-in-rapide flex-wrap items-center gap-3 pb-4 pl-[68px] pr-4">
                  <p className="flex-1 text-sm text-dj-texte">Supprimer ce produit pour toujours ? Sa page publique disparaîtra.</p>
                  <button type="button" disabled={suppressionEnCours} onClick={() => supprimer(p.id)} className={CLASSE_BOUTON_PRIMAIRE}>
                    {suppressionEnCours ? "Suppression..." : "Oui, supprimer"}
                  </button>
                  <button type="button" disabled={suppressionEnCours} onClick={() => setASupprimer(null)} className={CLASSE_BOUTON_SECONDAIRE}>
                    Non
                  </button>
                </div>
              ) : null}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
