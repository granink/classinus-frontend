import type { ReactNode } from "react";
import Link from "next/link";
import { Logo } from "@/components/Logo";
import { EcranAutonome } from "@/components/EcranAutonome";
import { ROUTES_BLOG } from "@/lib/routesBlog";

// 02/12/2026, demande de Bourama : blog public de Classinus (classinus.com/blog). Hors du groupe (app), comme /cgu
// et /decouvrir : lisible sans compte ni menu de l'appli, par un visiteur ou un moteur de recherche.
// EcranAutonome : sans lui, la barre système du téléphone peut recouvrir le contenu dans l'appli native.
// Le logo ramène à l'accueil de Classinus, le mot Blog à la liste des articles.
export default function LayoutBlog({ children }: { children: ReactNode }) {
  return (
    <EcranAutonome className="min-h-screen bg-dj-fond">
      <div className="mx-auto w-full max-w-5xl px-4 pb-20 pt-8">
        <header className="flex items-center justify-between gap-3">
          <Link href="/" className="flex items-center gap-2.5">
            <Logo taille={28} sansFond alt="Classinus" />
            <span aria-hidden="true" className="font-display text-base font-bold tracking-tight text-dj-texte">
              Classinus
            </span>
          </Link>
          <Link href={ROUTES_BLOG.accueil} className="text-sm text-dj-texte-muet transition-colors hover:text-dj-texte">
            Blog
          </Link>
        </header>
        <div className="mt-10 animate-dj-fade-up">{children}</div>
      </div>
    </EcranAutonome>
  );
}
