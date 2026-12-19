import { forwardRef, type ReactNode } from "react";
import type { LucideProps } from "lucide-react";

// Logos de Word, Excel et PowerPoint : dessin maison (pas les logos officiels de Microsoft). Une feuille à coin plié,
// tracée avec la couleur du texte autour (elle suit donc le thème clair ou sombre), avec une ligne de couleur qui
// désigne l'application : bleu pour Word, vert pour Excel, rouge pour PowerPoint. Aucun fond derrière la feuille.
// Ils servent dans le bouton « Ouvrir avec ... » (components/lecteurs/BoutonOuvrirAvec.tsx), l'aperçu d'un fichier
// partagé (components/partage/LecteurFichierPartage.tsx) et le raccourci « Docs » de l'écran vide de la conversation
// (lib/raccourcisChat.ts). color et strokeWidth sont acceptés pour rester interchangeables avec les icônes lucide et
// ignorés.
//
// Le logo PDF n'existe pas dans Simple Icons (collection CC0) : c'est un simple document à coin plié dessiné ici, en
// blanc sur une pastille rouge (composant LogoOffice ci-dessous), lisible sur fond clair comme sur fond sombre.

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

const ACCENT_WORD = "#2F6FDE";
const ACCENT_EXCEL = "#1E9E5A";
const ACCENT_POWERPOINT = "#E0452B";

// Page à coin plié avec trois lignes de texte découpées (les lignes tournent dans l'autre sens, donc elles percent la page).
const TRACE_PDF = "M4 2h10l6 6v14H4zM7 12v1.8h10V12zM7 15.5v1.8h10v-1.8zM7 19v1.8h6V19z";

export const IconeWord = forwardRef<SVGSVGElement, LucideProps>((props, ref) => (
  <FeuilleOffice ref={ref} accent={ACCENT_WORD} contenu={<path d="M8.5 15.5h7M8.5 18.5h4" />} {...props} />
));
IconeWord.displayName = "IconeWord";

export const IconeExcel = forwardRef<SVGSVGElement, LucideProps>((props, ref) => (
  <FeuilleOffice ref={ref} accent={ACCENT_EXCEL} contenu={<path d="M8.5 15.5h7M8.5 18.5h7M12 12.5v6" />} {...props} />
));
IconeExcel.displayName = "IconeExcel";

export const IconePowerPoint = forwardRef<SVGSVGElement, LucideProps>((props, ref) => (
  <FeuilleOffice
    ref={ref}
    accent={ACCENT_POWERPOINT}
    contenu={<rect x="8.5" y="14.5" width="7" height="4" rx="0.8" />}
    {...props}
  />
));
IconePowerPoint.displayName = "IconePowerPoint";

export const IconePdf = forwardRef<SVGSVGElement, LucideProps>((props, ref) => (
  <LogoOffice ref={ref} couleurFond="#D93831" trace={TRACE_PDF} {...props} />
));
IconePdf.displayName = "IconePdf";
