// Adresse du lecteur YouTube à intégrer, selon l'endroit où tourne Classinus (19/12/2026, demande de Bourama :
// les vidéos YouTube se chargeaient lentement ou pas du tout, partout).
//
// YouTube exige que tout lecteur intégré s'identifie par l'en-tête Referer, sinon il affiche l'erreur 153.
// Trois situations :
//   - le site web : adresse https normale, le Referer part tout seul, lecteur direct ;
//   - l'appli PC (capacitor-electron://) : le Referer est ajouté par electron/refererYoutube.ts, lecteur direct ;
//   - l'appli Android et iOS (https://localhost ou capacitor://localhost) et les iframes isolées des sites et des
//     widgets (srcdoc, origine opaque) : aucun Referer valable, on passe par la page relais public/lecteur-youtube.html,
//     hébergée sur le vrai domaine de Classinus.

export const ORIGINE_RELAIS_YOUTUBE = "https://classinus.com";
const CHEMIN_RELAIS_YOUTUBE = "/lecteur-youtube.html";

const MOTIF_ID = /^[\w-]{11}$/;

export function estIdYoutubeValide(id: string): boolean {
  return MOTIF_ID.test(id);
}

/** Vrai dans l'appli native Android ou iOS (Capacitor), où le lecteur direct n'a pas de Referer valable. */
export function estApplicationNative(): boolean {
  if (typeof window === "undefined") return false;
  return Boolean((window as unknown as { Capacitor?: { isNativePlatform?: () => boolean } }).Capacitor?.isNativePlatform?.());
}

export function urlRelaisYoutube(idVideo: string, reglages: Record<string, string> = {}): string {
  const q = new URLSearchParams({ v: idVideo, ...reglages });
  return `${ORIGINE_RELAIS_YOUTUBE}${CHEMIN_RELAIS_YOUTUBE}?${q.toString()}`;
}

/** Adresse de l'iframe du lecteur YouTube pour une lecture lancée par un clic. */
export function urlLecteurYoutube(idVideo: string): string {
  if (estApplicationNative()) return urlRelaisYoutube(idVideo, { autoplay: "1" });
  return `https://www.youtube.com/embed/${idVideo}?autoplay=1&playsinline=1&rel=0`;
}

// Réglages d'une iframe YouTube écrite par un site, repris tels quels par le relais.
const MOTIF_IFRAME_YOUTUBE = /<iframe\b[^>]*>/gi;
const MOTIF_SRC = /\bsrc\s*=\s*(?:"([^"]*)"|'([^']*)')/i;
const MOTIF_EMBED = /^(?:https?:)?\/\/(?:www\.)?youtube(?:-nocookie)?\.com\/embed\/([\w-]{11})(?:[/?#]|$)/i;

/** Adresse relais équivalente à une adresse d'intégration YouTube, ou null si ce n'en est pas une. */
export function relaisDepuisAdresseYoutube(adresse: string): string | null {
  const nette = adresse.trim().replace(/&amp;/g, "&");
  const trouve = MOTIF_EMBED.exec(nette);
  if (!trouve) return null;
  let reglages: Record<string, string> = {};
  try {
    const url = new URL(nette.startsWith("//") ? `https:${nette}` : nette);
    reglages = Object.fromEntries(url.searchParams.entries());
    delete reglages.v;
  } catch {
    reglages = {};
  }
  return urlRelaisYoutube(trouve[1], reglages);
}

/**
 * Remplace, dans le code HTML d'un site ou d'un widget, chaque iframe YouTube par la page relais
 * (voir l'explication en haut du fichier). Le reste du code n'est pas touché.
 */
export function relayerYoutubeDansHtml(html: string): string {
  return html.replace(MOTIF_IFRAME_YOUTUBE, (balise) => {
    const src = MOTIF_SRC.exec(balise);
    if (!src) return balise;
    const adresse = src[1] ?? src[2] ?? "";
    const relais = relaisDepuisAdresseYoutube(adresse);
    if (!relais) return balise;
    return balise.replace(MOTIF_SRC, `src="${relais.replace(/&/g, "&amp;")}"`);
  });
}

// Script ajouté aux sites : les iframes YouTube créées après coup (par le code de la page) passent aussi par le relais.
// Il est écrit en texte (il tourne dans l'iframe du site) et reprend exactement relaisDepuisAdresseYoutube.
export const SCRIPT_RELAIS_YOUTUBE = `(function(){
var ORIGINE=${JSON.stringify(ORIGINE_RELAIS_YOUTUBE + CHEMIN_RELAIS_YOUTUBE)};
var EMBED=/^(?:https?:)?\\/\\/(?:www\\.)?youtube(?:-nocookie)?\\.com\\/embed\\/([\\w-]{11})(?:[\\/?#]|$)/i;
function r(f){try{var s=f.getAttribute("src")||"";var m=EMBED.exec(s.trim());if(!m)return;
var u=new URL(s.trim().indexOf("//")===0?"https:"+s.trim():s.trim());var q=new URLSearchParams(u.search);q.delete("v");
var n=new URLSearchParams();n.set("v",m[1]);q.forEach(function(v,k){n.set(k,v)});f.setAttribute("src",ORIGINE+"?"+n.toString());}catch(e){}}
function t(n){if(n&&n.nodeType===1){if(n.tagName==="IFRAME")r(n);else if(n.querySelectorAll){var l=n.querySelectorAll("iframe");for(var i=0;i<l.length;i++)r(l[i]);}}}
try{new MutationObserver(function(a){for(var i=0;i<a.length;i++){var x=a[i];if(x.type==="attributes")t(x.target);else for(var j=0;j<x.addedNodes.length;j++)t(x.addedNodes[j]);}}).observe(document.documentElement,{childList:true,subtree:true,attributes:true,attributeFilter:["src"]});}catch(e){}
})();`;
