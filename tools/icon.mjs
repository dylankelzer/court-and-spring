/* The Court & Spring icon: a tennis ball on a coiled spring, in the app's colours. One drawing serves every
   size; make-icons.mjs turns it into the PNG files and favicon.ico. */
import { turn } from "./theme.mjs";

export const ICON_FILES = ["apple-touch-icon.png", "icon-192.png", "icon-512.png", "icon-maskable-512.png", "favicon.ico"];
const C = { bg: turn("#ecf1ef"), ink: turn("#0f1f1c"), spring: turn("#0a6a5d"), ball: "#c6d82b", seam: turn("#fafcfb") };

/* square: no rounded corners (the phone rounds it). scale: the drawing's size inside the square; a maskable
   icon keeps it inside the middle 80%. */
export function iconSvg(opts) {
  const o = Object.assign({ size: 512, square: false, scale: 1 }, opts);
  const body =
    '<path d="M 152 436 H 360" fill="none" stroke="' + C.ink + '" stroke-width="30" stroke-linecap="round"/>' +
    '<path d="M 178 406 L 334 384 L 178 350 L 334 328 L 178 294 L 306 276" fill="none" stroke="' + C.spring + '" stroke-width="27" stroke-linecap="round" stroke-linejoin="round"/>' +
    '<circle cx="256" cy="166" r="108" fill="' + C.ball + '"/>' +
    '<g clip-path="url(#ball)" fill="none" stroke="' + C.seam + '" stroke-width="17" stroke-linecap="round">' +
    '<path d="M 178 91 A 112 112 0 0 1 178 241"/><path d="M 334 91 A 112 112 0 0 0 334 241"/></g>';
  return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="' + o.size + '" height="' + o.size + '">' +
    '<rect width="512" height="512"' + (o.square ? "" : ' rx="115.2"') + ' fill="' + C.bg + '"/>' +
    '<defs><clipPath id="ball"><circle cx="256" cy="166" r="107"/></clipPath></defs>' +
    (o.scale === 1 ? body : '<g transform="translate(256 256) scale(' + o.scale + ') translate(-256 -256)">' + body + "</g>") + "</svg>\n";
}
