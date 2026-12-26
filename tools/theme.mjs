/* Court & Spring colours. The baseline's theme is court green; this one is hard-court blue. Every colour of the
   green family in the stylesheet's theme variables keeps its lightness and colourfulness (OKLCH L and C) and
   only turns its hue, so the contrast between any two of them stays what the baseline had. The gym-session
   colour, blue in the baseline, takes the green in exchange so that it still stands apart from the accent. */

const toLin = (c) => (c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4));
const toGam = (c) => (c <= 0.0031308 ? 12.92 * c : 1.055 * Math.pow(c, 1 / 2.4) - 0.055);

export function hexToRgb(hex) {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => v / 255);
}
export function rgbToHex(rgb) {
  return "#" + rgb.map((v) => Math.round(Math.min(1, Math.max(0, v)) * 255).toString(16).padStart(2, "0")).join("");
}
function rgbToOklab(rgb) {
  const [r, g, b] = rgb.map(toLin);
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s];
}
function oklabToRgb([L, a, b]) {
  const l = Math.pow(L + 0.3963377774 * a + 0.2158037573 * b, 3);
  const m = Math.pow(L - 0.1055613458 * a - 0.0638541728 * b, 3);
  const s = Math.pow(L - 0.0894841775 * a - 1.291485548 * b, 3);
  return [4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s, -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s].map(toGam);
}
export function hexToOklch(hex) {
  const [L, a, b] = rgbToOklab(hexToRgb(hex));
  return { L: L, C: Math.hypot(a, b), h: (Math.atan2(b, a) * 180 / Math.PI + 360) % 360 };
}
/* The colour at this lightness and hue, with as much of the asked colourfulness as sRGB can show. */
export function oklchToHex(L, C, h) {
  const at = (c) => oklabToRgb([L, c * Math.cos(h * Math.PI / 180), c * Math.sin(h * Math.PI / 180)]);
  const fits = (rgb) => rgb.every((v) => v >= -0.0005 && v <= 1.0005);
  if (fits(at(C))) return rgbToHex(at(C));
  let lo = 0; let hi = C;
  for (let i = 0; i < 24; i++) { const mid = (lo + hi) / 2; if (fits(at(mid))) lo = mid; else hi = mid; }
  return rgbToHex(at(lo));
}
/* WCAG contrast ratio of two colours. */
export function contrast(a, b) {
  const lum = (hex) => { const [r, g, b2] = hexToRgb(hex).map(toLin); return 0.2126 * r + 0.7152 * g + 0.0722 * b2; };
  const x = lum(a); const y = lum(b);
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
}

export const BLUE = 256;    /* hard-court blue */
export const GREEN = 172;   /* the baseline's court green, now the gym-session colour */
const BOOST = 1.4;          /* a blue reads greyer than a green of the same colourfulness */
const inGreen = (h) => h >= 163 && h <= 206;

/* One colour of the theme: the green family turns blue. */
export function turn(hex) {
  const c = hexToOklch(hex.toLowerCase());
  if (c.C < 0.002 || !inGreen(c.h)) return hex;
  return oklchToHex(c.L, c.C * BOOST, BLUE);
}
/* The stylesheet's theme variables (the :root blocks, light and dark), recoloured. */
export function retheme(css) {
  const lines = css.split("\n");
  let n = 0;
  const out = lines.map((line) => {
    if (!/^\s*--[A-Za-z0-9-]+:/.test(line)) return line;
    return line.replace(/(--[A-Za-z0-9-]+):\s*(#[0-9a-fA-F]{6})\b/g, (all, name, hex) => {
      let to;
      if (/^--t-lift/.test(name)) { const c = hexToOklch(hex); to = c.C < 0.002 ? hex : oklchToHex(c.L, c.C, GREEN); }
      else if (/^--(st-ok|pl-)/.test(name)) to = hex;
      else to = turn(hex);
      if (to !== hex) n++;
      return name + ": " + to;
    });
  });
  return { css: out.join("\n"), changed: n };
}
