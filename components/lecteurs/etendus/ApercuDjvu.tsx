"use client";

import { useState } from "react";
import type { ProprietesApercu } from "./ApercuEtendu";
import { ErreurFichier, SqueletteFichier, useFichierBinaire } from "./CadreApercu";
import { PdfConverti } from "./PdfConverti";

export function ApercuDjvu({ href, titre }: ProprietesApercu) {
  const { tampon, erreur, reessayer } = useFichierBinaire(href, 50);
  const [echec, setEchec] = useState(false);

  if (erreur || echec) return <ErreurFichier cause={erreur ?? "conversion"} href={href} titre={titre} reessayer={erreur ? reessayer : () => setEchec(false)} />;
  if (!tampon) return <SqueletteFichier />;
  return <PdfConverti route="convertir-djvu" tampon={tampon} nom={titre} onEchec={() => setEchec(true)} />;
}
