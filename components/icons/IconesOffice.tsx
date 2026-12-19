import { forwardRef, type ReactNode } from "react";
import type { LucideProps } from "lucide-react";

// Logos de Word, Excel et PowerPoint, tirés de la collection Simple Icons (simpleicons.org, domaine public CC0).
// Les marques restent la propriété de Microsoft : les logos servent uniquement à identifier l'application qui
// ouvre le fichier, dans le bouton « Ouvrir avec ... » (components/lecteurs/BoutonOuvrirAvec.tsx) et dans le raccourci
// « Docs » de l'écran vide de la conversation (lib/raccourcisChat.ts).
// Le logo PDF (15/12/2026) n'existe pas dans Simple Icons : c'est un simple document à coin plié dessiné ici, sur
// pastille rouge, dans le même style que les trois autres.
//
// Chaque logo est dessiné en blanc sur une pastille aux couleurs de la marque : il reste lisible sur fond clair
// comme sur fond sombre. color et strokeWidth sont acceptés pour rester interchangeables avec les icônes lucide
// et ignorés.

type PropsLogo = LucideProps & { couleurFond: string; trace: string };

const LogoOffice = forwardRef<SVGSVGElement, PropsLogo>(
  ({ size = 24, color: _color, strokeWidth: _strokeWidth, className, couleurFond, trace, ...reste }, ref) => (
    <svg
      ref={ref}
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      className={className}
      aria-hidden="true"
      {...reste}
    >
      <rect x="0" y="0" width="24" height="24" rx="5.5" fill={couleurFond} />
      <path fill="#FFFFFF" transform="translate(3.6 3.6) scale(0.7)" d={trace} />
    </svg>
  )
);
LogoOffice.displayName = "LogoOffice";

const TRACE_WORD =
  "M23.004 1.5q.41 0 .703.293t.293.703v19.008q0 .41-.293.703t-.703.293H6.996q-.41 0-.703-.293T6 21.504V18H.996q-.41 0-.703-.293T0 17.004V6.996q0-.41.293-.703T.996 6H6V2.496q0-.41.293-.703t.703-.293zM6.035 11.203l1.442 4.735h1.64l1.57-7.876H9.036l-.937 4.653l-1.325-4.5H5.38l-1.406 4.523l-.938-4.675H1.312l1.57 7.874h1.641zM22.5 21v-3h-15v3zm0-4.5v-3.75H12v3.75zm0-5.25V7.5H12v3.75zm0-5.25V3h-15v3Z";
const TRACE_EXCEL =
  "M23 1.5q.41 0 .7.3q.3.29.3.7v19q0 .41-.3.7q-.29.3-.7.3H7q-.41 0-.7-.3q-.3-.29-.3-.7V18H1q-.41 0-.7-.3q-.3-.29-.3-.7V7q0-.41.3-.7Q.58 6 1 6h5V2.5q0-.41.3-.7q.29-.3.7-.3zM6 13.28l1.42 2.66h2.14l-2.38-3.87l2.34-3.8H7.46l-1.3 2.4l-.05.08l-.04.09l-.64-1.28l-.66-1.29H2.59l2.27 3.82l-2.48 3.85h2.16zM14.25 21v-3H7.5v3zm0-4.5v-3.75H12v3.75zm0-5.25V7.5H12v3.75zm0-5.25V3H7.5v3zm8.25 15v-3h-6.75v3zm0-4.5v-3.75h-6.75v3.75zm0-5.25V7.5h-6.75v3.75zm0-5.25V3h-6.75v3Z";
// Page à coin plié avec trois lignes de texte découpées (les lignes tournent dans l'autre sens, donc elles percent la page).
const TRACE_PDF = "M4 2h10l6 6v14H4zM7 12v1.8h10V12zM7 15.5v1.8h10v-1.8zM7 19v1.8h6V19z";

const TRACE_POWERPOINT =
  "M13.5 1.5q1.453 0 2.795.375t2.508 1.06t2.12 1.641q.956.955 1.641 2.121q.686 1.166 1.061 2.508T24 12t-.375 2.795t-1.06 2.508q-.686 1.166-1.641 2.12q-.955.956-2.121 1.641q-1.166.686-2.508 1.061T13.5 22.5q-1.29 0-2.52-.305q-1.23-.304-2.337-.884T6.58 19.893Q5.625 19.055 4.887 18H.997q-.411 0-.704-.293T0 17.004V6.996q0-.41.293-.703T.996 6h3.89q.739-1.055 1.694-1.893q.955-.837 2.063-1.418q1.107-.58 2.337-.884T13.5 1.5m.75 1.535v8.215h8.215q-.14-1.64-.826-3.076t-1.782-2.531q-1.095-1.096-2.537-1.782t-3.07-.826m-5.262 7.57q0-.68-.228-1.166q-.229-.486-.627-.79q-.399-.305-.938-.446q-.539-.14-1.172-.14H2.848v7.863h1.84v-2.742H5.93q.574 0 1.119-.17t.978-.493q.434-.322.698-.802t.263-1.114M13.5 21q1.172 0 2.262-.287t2.056-.82t1.776-1.278q.808-.744 1.418-1.664t.984-1.986q.375-1.067.469-2.227h-9.703V3.035q-1.735.14-3.27.908T6.797 6h4.207q.41 0 .703.293t.293.703v10.008q0 .41-.293.703t-.703.293H6.797q.644.715 1.412 1.271q.768.557 1.623.944t1.781.586T13.5 21M5.812 9.598q.575 0 .915.228q.34.229.34.838q0 .27-.124.44q-.123.17-.31.275q-.188.105-.422.146t-.445.041H4.687V9.598Z";

export const IconeWord = forwardRef<SVGSVGElement, LucideProps>((props, ref) => (
  <LogoOffice ref={ref} couleurFond="#2B579A" trace={TRACE_WORD} {...props} />
));
IconeWord.displayName = "IconeWord";

export const IconeExcel = forwardRef<SVGSVGElement, LucideProps>((props, ref) => (
  <LogoOffice ref={ref} couleurFond="#217346" trace={TRACE_EXCEL} {...props} />
));
IconeExcel.displayName = "IconeExcel";

export const IconePowerPoint = forwardRef<SVGSVGElement, LucideProps>((props, ref) => (
  <LogoOffice ref={ref} couleurFond="#B7472A" trace={TRACE_POWERPOINT} {...props} />
));
IconePowerPoint.displayName = "IconePowerPoint";

export const IconePdf = forwardRef<SVGSVGElement, LucideProps>((props, ref) => (
  <LogoOffice ref={ref} couleurFond="#D93831" trace={TRACE_PDF} {...props} />
));
IconePdf.displayName = "IconePdf";

// Variante dessinée pour les cartes de fichiers du chat (components/chat/FichierChip.tsx) : une feuille à coin plié tracée
// avec la couleur du texte, sans fond, et une ligne de couleur qui désigne l'application (bleu Word, vert Excel, rouge
// PowerPoint). Ce ne sont pas les logos officiels. Les logos de pastille ci-dessus restent ceux des lecteurs
// (« Ouvrir avec », aperçu d'un fichier partagé, raccourci Docs).
type PropsFeuille = LucideProps & { accent: string; contenu: ReactNode };

const FeuilleOffice = forwardRef<SVGSVGElement, PropsFeuille>(
  ({ size = 24, color: _color, strokeWidth: _strokeWidth, className, accent, contenu, ...reste }, ref) => (
    <svg
      ref={ref}
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.6}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
      {...reste}
    >
      <path d="M7 3h7l5 5v11a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z" />
      <path d="M14 3v5h5" />
      <path d="M8.5 12h7" stroke={accent} strokeWidth={2.4} />
      {contenu}
    </svg>
  )
);
FeuilleOffice.displayName = "FeuilleOffice";

export const IconeWordCarte = forwardRef<SVGSVGElement, LucideProps>((props, ref) => (
  <FeuilleOffice ref={ref} accent="#2F6FDE" contenu={<path d="M8.5 15.5h7M8.5 18.5h4" />} {...props} />
));
IconeWordCarte.displayName = "IconeWordCarte";

export const IconeExcelCarte = forwardRef<SVGSVGElement, LucideProps>((props, ref) => (
  <FeuilleOffice ref={ref} accent="#1E9E5A" contenu={<path d="M8.5 15.5h7M8.5 18.5h7M12 12.5v6" />} {...props} />
));
IconeExcelCarte.displayName = "IconeExcelCarte";

export const IconePowerPointCarte = forwardRef<SVGSVGElement, LucideProps>((props, ref) => (
  <FeuilleOffice
    ref={ref}
    accent="#E0452B"
    contenu={<rect x="8.5" y="14.5" width="7" height="4" rx="0.8" />}
    {...props}
  />
));
IconePowerPointCarte.displayName = "IconePowerPointCarte";
