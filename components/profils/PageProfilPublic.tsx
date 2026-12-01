import Link from "next/link";
import { Linkedin, Mail, MessageCircle } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import type { PageProfilPublique } from "@/lib/apiProfilsPublics";
import { ROUTES_PROFILS } from "@/lib/routesProfils";
import { IconeGithub } from "@/components/icons/IconeGithub";
import { LigneProduit } from "@/components/produits/LigneProduit";

// Page publique d'un profil (30/11/2026, demande de Bourama), rendue côté serveur : un moteur de recherche ou une
// IA y lit le nom, la bio, les contacts et les produits sans exécuter de JavaScript. Seul ce que la personne a
// rempli apparaît, rien n'est obligatoire. Le conteneur (largeur, marges) vient de SectionPage.
// Les textes sont écrits en français : le traducteur global les passe en anglais selon la langue choisie.
// À garder synchronisé avec app/(app)/[slug]/loading.tsx.
//
// Les liens sortants portent nofollow, ugc : leur contenu est écrit par les comptes, et ils ne doivent pas servir
// à faire gagner du référencement à un site (spam).
const REL_EXTERNE = "nofollow ugc noopener noreferrer";

type LienContact = { cle: string; libelle: string; valeur: string; href: string; Icone: LucideIcon | typeof IconeGithub; externe: boolean };

function lienLisible(adresse: string): string {
  return adresse.replace(/^https?:\/\/(www\.)?/, "");
}

function contactsDe(page: PageProfilPublique): LienContact[] {
  const contacts: Array<LienContact | null> = [
    page.github_url && page.github_login
      ? { cle: "github", libelle: "GitHub", valeur: `@${page.github_login}`, href: page.github_url, Icone: IconeGithub, externe: true }
      : null,
    page.linkedin_url
      ? { cle: "linkedin", libelle: "LinkedIn", valeur: lienLisible(page.linkedin_url), href: page.linkedin_url, Icone: Linkedin, externe: true }
      : null,
    page.whatsapp && page.whatsapp_url
      ? { cle: "whatsapp", libelle: "WhatsApp", valeur: page.whatsapp, href: page.whatsapp_url, Icone: MessageCircle, externe: true }
      : null,
    page.email ? { cle: "email", libelle: "Email", valeur: page.email, href: `mailto:${page.email}`, Icone: Mail, externe: false } : null,
  ];
  return contacts.filter((c): c is LienContact => c !== null);
}

export function PageProfilPublic({ page }: { page: PageProfilPublique }) {
  const contacts = contactsDe(page);
  return (
    <article className="space-y-8 pt-4">
      <header className="flex items-center gap-4">
        {page.avatar_url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={page.avatar_url}
            alt=""
            width={72}
            height={72}
            decoding="async"
            className="h-[72px] w-[72px] flex-shrink-0 rounded-full border border-dj-bordure bg-dj-surface object-cover"
          />
        ) : (
          <span
            aria-hidden
            className="inline-flex h-[72px] w-[72px] flex-shrink-0 items-center justify-center rounded-full border border-dj-bordure bg-dj-surface-haute font-display text-2xl font-bold text-dj-texte"
          >
            {page.nom_affiche.charAt(0).toUpperCase() || "?"}
          </span>
        )}
        <h1 className="min-w-0 break-words font-display text-2xl font-bold text-dj-texte">{page.nom_affiche}</h1>
      </header>

      {page.bio ? (
        <section aria-label="Bio">
          <p className="whitespace-pre-line break-words text-sm leading-relaxed text-dj-texte">{page.bio}</p>
        </section>
      ) : null}

      {contacts.length > 0 ? (
        <section aria-label="Contacts">
          <dl className="divide-y divide-dj-bordure text-sm">
            {contacts.map(({ cle, libelle, valeur, href, Icone, externe }) => (
              <div key={cle} className="flex items-center justify-between gap-4 py-3">
                <dt className="inline-flex flex-shrink-0 items-center gap-2 text-xs font-semibold text-dj-texte-muet">
                  <Icone size={14} strokeWidth={2.5} aria-hidden className="flex-shrink-0" />
                  {libelle}
                </dt>
                <dd className="min-w-0 break-all text-right">
                  <a
                    href={href}
                    {...(externe ? { target: "_blank", rel: REL_EXTERNE } : {})}
                    className="text-dj-texte underline-offset-2 hover:underline"
                  >
                    {valeur}
                  </a>
                </dd>
              </div>
            ))}
          </dl>
        </section>
      ) : null}

      {page.produits.length > 0 ? (
        <section aria-label="Produits" className="space-y-1">
          <h2 className="px-4 text-sm font-bold text-dj-texte">Produits</h2>
          <div className="flex flex-col">
            {page.produits.map((p) => (
              <LigneProduit key={p.id} produit={p} />
            ))}
          </div>
        </section>
      ) : null}

      <div className="flex justify-end">
        <Link href={ROUTES_PROFILS.reglages} className="text-sm text-dj-texte-muet underline-offset-2 hover:text-dj-texte hover:underline">
          Créer ma page profil
        </Link>
      </div>
    </article>
  );
}
