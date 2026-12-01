import type { ReactNode } from "react";
import ReactMarkdown, { type Components } from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeSanitize from "rehype-sanitize";
import { adresseImageAbsolue } from "@/lib/apiProduits";
import { imageArticleAutorisee } from "@/lib/markdownArticle";

// Texte markdown d'un article rendu (30/11/2026, demande de Bourama). Composant serveur, sans état : la page reste
// lisible par Google et par les IA sans exécuter de JavaScript. Même sécurité que MarkdownProduit (le texte est écrit
// par n'importe quel compte) : pas de HTML brut, adresses dangereuses retirées, liens sortants en nofollow ugc.
// Différence : les images sont rendues, mais seulement celles du dossier d'images d'articles (imageArticleAutorisee) ;
// une image d'un autre site disparaît. Titres : la page a déjà un h1 (le titre de l'article), les titres du texte sont
// rendus en h2, h3 et h4.
const TITRE = "mt-6 mb-2 font-semibold tracking-[-0.01em] text-dj-texte";

const COMPOSANTS: Components = {
  h1: ({ children }: { children?: ReactNode }) => <h2 className={`${TITRE} text-xl`}>{children}</h2>,
  h2: ({ children }: { children?: ReactNode }) => <h2 className={`${TITRE} text-xl`}>{children}</h2>,
  h3: ({ children }: { children?: ReactNode }) => <h3 className={`${TITRE} text-lg`}>{children}</h3>,
  h4: ({ children }: { children?: ReactNode }) => <h4 className={`${TITRE} text-base`}>{children}</h4>,
  h5: ({ children }: { children?: ReactNode }) => <h4 className={`${TITRE} text-base`}>{children}</h4>,
  h6: ({ children }: { children?: ReactNode }) => <h4 className={`${TITRE} text-base`}>{children}</h4>,
  a: ({ href, children }: { href?: string; children?: ReactNode }) => (
    <a href={href} target="_blank" rel="nofollow ugc noopener noreferrer" className="text-dj-texte underline underline-offset-2 hover:text-dj-texte-muet">
      {children}
    </a>
  ),
  img: ({ src, alt }: { src?: string | Blob; alt?: string }) => {
    const autorisee = typeof src === "string" ? imageArticleAutorisee(src) : null;
    if (!autorisee) return null;
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={adresseImageAbsolue(autorisee) ?? autorisee} alt={alt ?? ""} loading="lazy" decoding="async" className="my-4 h-auto max-w-full rounded-cgpt-bouton" />;
  },
  blockquote: ({ children }: { children?: ReactNode }) => <blockquote className="my-3 border-l-2 border-dj-bordure-forte pl-4 text-dj-texte-muet">{children}</blockquote>,
  table: ({ children }: { children?: ReactNode }) => (
    <div className="my-3 overflow-x-auto">
      <table className="w-full border-collapse text-left text-sm">{children}</table>
    </div>
  ),
  th: ({ children }: { children?: ReactNode }) => <th className="border border-dj-bordure px-2 py-1 font-semibold">{children}</th>,
  td: ({ children }: { children?: ReactNode }) => <td className="border border-dj-bordure px-2 py-1">{children}</td>,
  code: ({ children }: { children?: ReactNode }) => <code className="rounded bg-dj-surface-haute px-1 py-0.5 font-mono text-[0.875em]">{children}</code>,
  pre: ({ children }: { children?: ReactNode }) => <pre className="my-3 overflow-x-auto rounded-cgpt-bouton bg-dj-surface-haute p-3 font-mono text-xs [&_code]:bg-transparent [&_code]:p-0">{children}</pre>,
};

export function MarkdownArticle({ markdown }: { markdown: string }) {
  return (
    <div className="dj-markdown break-words text-base leading-relaxed text-dj-texte [&_ul]:list-disc [&_ul]:pl-6 [&_ol]:list-decimal [&_ol]:pl-6 [&_p]:mb-4 [&_hr]:my-6 [&_hr]:border-dj-bordure [&_strong]:font-semibold last:[&_p]:mb-0 [&>:first-child]:mt-0">
      <ReactMarkdown remarkPlugins={[remarkGfm]} rehypePlugins={[rehypeSanitize]} components={COMPOSANTS}>
        {markdown}
      </ReactMarkdown>
    </div>
  );
}
