"use client";

import { useState, type ReactNode } from "react";
import { EditorContent, useEditor, type Editor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Link from "@tiptap/extension-link";
import Image from "@tiptap/extension-image";
import Table from "@tiptap/extension-table";
import TableRow from "@tiptap/extension-table-row";
import TableCell from "@tiptap/extension-table-cell";
import TableHeader from "@tiptap/extension-table-header";
import { Markdown } from "tiptap-markdown";
import { BarreOutilsDescription, type BoutonBarre } from "@/components/produits/BarreOutilsDescription";
import { ChampLienDescription } from "@/components/produits/ChampLienDescription";

// Mode Visuel de la description d'un produit (30/11/2026, demande de Bourama). Le texte vit toujours en markdown :
// l'éditeur le lit à l'ouverture et le rend à chaque frappe. Un texte markdown collé est converti tout seul en
// texte mis en forme (transformPastedText). Les tableaux n'ont pas de bouton, mais ils sont reconnus pour qu'un
// tableau écrit en mode Markdown ne perde rien quand on passe en Visuel. Le HTML brut n'est jamais accepté.
// Ce fichier est chargé à la demande (next/dynamic) : l'éditeur ne pèse que sur la page du formulaire.
const CLASSES_ZONE =
  "dj-markdown min-h-[11rem] max-h-[28rem] overflow-y-auto break-words px-3 py-2 text-sm leading-relaxed text-dj-texte outline-none " +
  "[&_ul]:list-disc [&_ul]:pl-5 [&_ol]:list-decimal [&_ol]:pl-5 [&_p]:mb-2 [&_hr]:my-4 [&_hr]:border-dj-bordure [&_strong]:font-semibold " +
  "[&_h1]:mt-3 [&_h1]:mb-1.5 [&_h1]:text-base [&_h1]:font-semibold [&_h2]:mt-3 [&_h2]:mb-1.5 [&_h2]:text-base [&_h2]:font-semibold [&_h3]:mt-2 [&_h3]:mb-1 [&_h3]:text-sm [&_h3]:font-semibold " +
  "[&_a]:underline [&_a]:underline-offset-2 [&_code]:rounded [&_code]:bg-dj-surface-haute [&_code]:px-1 [&_code]:font-mono [&_code]:text-[0.875em] " +
  "[&_img]:my-3 [&_img]:h-auto [&_img]:max-w-full [&_img]:rounded-cgpt-bouton [&_pre]:my-2 [&_pre]:overflow-x-auto [&_pre]:rounded-cgpt-bouton [&_pre]:bg-dj-surface-haute [&_pre]:p-3 [&_pre_code]:bg-transparent [&_pre_code]:p-0 " +
  "[&_table]:my-2 [&_table]:border-collapse [&_td]:border [&_td]:border-dj-bordure [&_td]:px-2 [&_td]:py-1 [&_th]:border [&_th]:border-dj-bordure [&_th]:px-2 [&_th]:py-1 [&_th]:text-left [&_th]:font-semibold";

function lireMarkdown(editor: Editor): string {
  return (editor.storage.markdown as { getMarkdown: () => string }).getMarkdown();
}

// 30/11/2026 : avec `boutonImage` (éditeur d'article), un bouton Image est ajouté à la barre et les images du texte sont
// reconnues. Sans lui (description d'un produit), rien ne change.
export function ChampVisuelDescription({ valeur, onChange, boutonImage }: { valeur: string; onChange: (markdown: string) => void; boutonImage?: (inserer: (url: string, alt: string) => void) => ReactNode }) {
  const [lienOuvert, setLienOuvert] = useState(false);

  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit.configure({ heading: { levels: [1, 2, 3, 4] } }),
      Link.configure({ openOnClick: false, autolink: true, linkOnPaste: true, HTMLAttributes: { rel: "nofollow ugc noopener noreferrer", target: "_blank" } }),
      Table,
      TableRow,
      TableHeader,
      TableCell,
      ...(boutonImage ? [Image.configure({ inline: false, allowBase64: false })] : []),
      Markdown.configure({ html: false, tightLists: true, bulletListMarker: "-", linkify: true, breaks: false, transformPastedText: true, transformCopiedText: false }),
    ],
    content: valeur,
    editorProps: { attributes: { class: CLASSES_ZONE, "aria-label": "Description" } },
    onUpdate: ({ editor: e }) => onChange(lireMarkdown(e)),
  });

  if (!editor) return null;

  function agir(bouton: BoutonBarre) {
    const chaine = editor!.chain().focus();
    switch (bouton) {
      case "gras":
        chaine.toggleBold().run();
        break;
      case "italique":
        chaine.toggleItalic().run();
        break;
      case "code":
        chaine.toggleCode().run();
        break;
      case "titre":
        chaine.toggleHeading({ level: 2 }).run();
        break;
      case "puces":
        chaine.toggleBulletList().run();
        break;
      case "numerotee":
        chaine.toggleOrderedList().run();
        break;
      case "citation":
        chaine.toggleBlockquote().run();
        break;
      case "separateur":
        chaine.setHorizontalRule().run();
        break;
      case "lien":
        setLienOuvert((o) => !o);
        break;
    }
  }

  function estActif(bouton: BoutonBarre): boolean {
    switch (bouton) {
      case "gras":
        return editor!.isActive("bold");
      case "italique":
        return editor!.isActive("italic");
      case "code":
        return editor!.isActive("code");
      case "titre":
        return editor!.isActive("heading");
      case "puces":
        return editor!.isActive("bulletList");
      case "numerotee":
        return editor!.isActive("orderedList");
      case "citation":
        return editor!.isActive("blockquote");
      case "lien":
        return lienOuvert || editor!.isActive("link");
      default:
        return false;
    }
  }

  function poserLien(adresse: string) {
    const { empty } = editor!.state.selection;
    if (empty && !editor!.isActive("link")) {
      editor!.chain().focus().insertContent({ type: "text", text: adresse, marks: [{ type: "link", attrs: { href: adresse } }] }).run();
    } else {
      editor!.chain().focus().extendMarkRange("link").setLink({ href: adresse }).run();
    }
    setLienOuvert(false);
  }

  function retirerLien() {
    editor!.chain().focus().extendMarkRange("link").unsetLink().run();
    setLienOuvert(false);
  }

  const lienActuel = (editor.getAttributes("link").href as string | undefined) ?? "";

  return (
    <div>
      <BarreOutilsDescription
        onAction={agir}
        estActif={estActif}
        extra={boutonImage?.((url, alt) => editor.chain().focus().setImage({ src: url, alt }).run())}
      />
      {lienOuvert ? (
        <ChampLienDescription
          valeurInitiale={lienActuel}
          onValider={poserLien}
          onRetirer={lienActuel ? retirerLien : undefined}
          onFermer={() => {
            setLienOuvert(false);
            editor.commands.focus();
          }}
        />
      ) : null}
      <div className="border-t border-dj-bordure">
        <EditorContent editor={editor} />
      </div>
    </div>
  );
}
