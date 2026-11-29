import Link from "next/link";
import { ExternalLink } from "lucide-react";
import { domaineDe, type ProduitPublic } from "@/lib/apiProduits";
import { ROUTES_PRODUITS, adresseProduit } from "@/lib/routesProduits";
import { INFOS_TYPE_PRODUIT } from "@/lib/typesProduit";
import { GalerieProduit } from "@/components/produits/GalerieProduit";
import { BoutonSignalerProduit } from "@/components/produits/BoutonSignalerProduit";
import { CarteProduit } from "@/components/produits/CarteProduit";
import { VignetteLogoProduit } from "@/components/produits/VignetteLogoProduit";

// Page publique d'un produit (28/11/2026, demande de Bourama), rendue côté serveur : un moteur de recherche
// ou une IA y lit le nom, l'accroche, la description et les images sans exécuter de JavaScript.
// Les textes sont écrits en français et en anglais (la langue du visiteur n'est pas connue côté serveur),
// comme components/PagePubliqueBibliotheque.tsx. Le conteneur (largeur, marges) vient de SectionPage. À garder synchronisé avec app/(app)/produits/[id]/loading.tsx.
//
// Le lien vers le produit porte nofollow, ugc : le contenu est écrit par les comptes, et ce lien ne doit pas
// servir à faire gagner du référencement à un site (spam).
const CLASSE_BOUTON =
  "inline-flex items-center justify-center gap-1.5 rounded-full bg-dj-accent-1 px-5 py-2.5 text-sm font-medium text-[#1A0D02] transition-colors hover:bg-dj-accent-2";

export function PageProduitPublique({ produit, autres }: { produit: ProduitPublic; autres: ProduitPublic[] }) {
  const info = INFOS_TYPE_PRODUIT[produit.type_produit];
  const domaine = domaineDe(produit.url);
  const date = produit.publie_le ? produit.publie_le.slice(0, 10) : null;
  const lienVisiter = (
    <a href={produit.url} target="_blank" rel="nofollow ugc noopener noreferrer" className={CLASSE_BOUTON}>
      Visiter / Visit {domaine}
      <ExternalLink size={15} aria-hidden />
    </a>
  );

  return (
    <article className="space-y-6 pt-4">
      <nav className="text-sm text-dj-texte-muet">
        <Link href="/" className="hover:text-dj-texte">Classinus</Link>
        <span aria-hidden> / </span>
        <Link href={ROUTES_PRODUITS.accueil} className="hover:text-dj-texte">Produits / Products</Link>
      </nav>

      <header className="flex flex-col gap-4 sm:flex-row sm:items-center">
        <div className="flex min-w-0 flex-1 items-center gap-4">
          <VignetteLogoProduit nom={produit.nom} logoUrl={produit.logo_url} taille={64} />
          <div className="min-w-0">
            <h1 className="break-words text-2xl font-semibold text-dj-texte">{produit.nom}</h1>
            <p className="mt-1 break-words text-sm text-dj-texte-muet">{produit.accroche}</p>
          </div>
        </div>
        <div className="flex-shrink-0">{lienVisiter}</div>
      </header>

      <GalerieProduit images={produit.images} nomProduit={produit.nom} domaine={domaine} />

      {produit.description ? (
        <section aria-label="Description">
          <h2 className="mb-2 text-sm font-semibold text-dj-texte">À propos / About</h2>
          <p className="whitespace-pre-line break-words text-sm leading-relaxed text-dj-texte">{produit.description}</p>
        </section>
      ) : null}

      <section aria-label="Informations / Details" className="rounded-cgpt-carte border border-dj-bordure bg-dj-surface p-5">
        <dl className="grid gap-x-6 gap-y-3 text-sm sm:grid-cols-2">
          <div>
            <dt className="text-xs text-dj-texte-muet">Type</dt>
            <dd className="mt-0.5 inline-flex items-center gap-1.5 text-dj-texte">
              <info.Icone size={14} aria-hidden />
              {info.fr} / {info.en}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-dj-texte-muet">Adresse / Address</dt>
            <dd className="mt-0.5 break-all text-dj-texte">{domaine}</dd>
          </div>
          {produit.createur_nom ? (
            <div>
              <dt className="text-xs text-dj-texte-muet">Créateur / Creator</dt>
              <dd className="mt-0.5 break-words text-dj-texte">{produit.createur_nom}</dd>
            </div>
          ) : null}
          {produit.pays.length > 0 ? (
            <div>
              <dt className="text-xs text-dj-texte-muet">Pays / Country</dt>
              <dd className="mt-0.5 break-words text-dj-texte">{produit.pays.join(", ")}</dd>
            </div>
          ) : null}
          {date ? (
            <div>
              <dt className="text-xs text-dj-texte-muet">Publié le / Published</dt>
              <dd className="mt-0.5 text-dj-texte">
                <time dateTime={date}>{date}</time>
              </dd>
            </div>
          ) : null}
        </dl>
        {produit.etiquettes.length > 0 ? (
          <ul className="mt-4 flex flex-wrap gap-1.5" aria-label="Étiquettes / Tags">
            {produit.etiquettes.map((e) => (
              <li key={e} className="rounded-full border border-dj-bordure px-2.5 py-1 text-xs text-dj-texte-muet">
                {e}
              </li>
            ))}
          </ul>
        ) : null}
      </section>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <BoutonSignalerProduit produitId={produit.id} nomProduit={produit.nom} adressePage={adresseProduit(produit.id)} />
        <Link href={ROUTES_PRODUITS.mesProduits} className="text-sm text-dj-texte-muet underline-offset-2 hover:text-dj-texte hover:underline">
          Publier mon produit / Publish my product
        </Link>
      </div>

      {autres.length > 0 ? (
        <section aria-label="Autres produits / More products" className="space-y-3 pt-2">
          <h2 className="text-sm font-semibold text-dj-texte">Autres produits / More products</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            {autres.map((p) => (
              <CarteProduit key={p.id} produit={p} />
            ))}
          </div>
        </section>
      ) : null}
    </article>
  );
}
