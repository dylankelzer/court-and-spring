#!/usr/bin/env node
/* Draws the PNG icons and favicon.ico from tools/icon.mjs with a headless browser (Playwright's Chromium):

     node tools/make-icons.mjs [--out <folder>]

   Run it when the icon or the colours change, then run tools/build.mjs so the service worker's version
   includes the new files. */
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import { iconSvg } from "./icon.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const at = process.argv.indexOf("--out");
const OUT = path.resolve(at > 0 && process.argv[at + 1] ? process.argv[at + 1] : path.join(HERE, ".."));
const { chromium } = createRequire(import.meta.url)("playwright");

const browser = await chromium.launch();
async function png(size, opts, transparent) {
  const page = await browser.newPage({ viewport: { width: size, height: size }, deviceScaleFactor: 1 });
  await page.setContent('<!doctype html><html><body style="margin:0;background:transparent">' + iconSvg(Object.assign({ size: size }, opts)).replace("<svg ", '<svg style="display:block" ') + "</body></html>");
  const buf = await page.screenshot({ type: "png", omitBackground: !!transparent, clip: { x: 0, y: 0, width: size, height: size } });
  await page.close();
  return buf;
}
/* An .ico file holding PNG images: a 6-byte header, a 16-byte entry per image, then the images. */
function ico(images) {
  const head = Buffer.alloc(6 + 16 * images.length);
  head.writeUInt16LE(0, 0); head.writeUInt16LE(1, 2); head.writeUInt16LE(images.length, 4);
  let offset = head.length;
  images.forEach((im, i) => {
    const e = 6 + 16 * i;
    head.writeUInt8(im.size >= 256 ? 0 : im.size, e); head.writeUInt8(im.size >= 256 ? 0 : im.size, e + 1);
    head.writeUInt8(0, e + 2); head.writeUInt8(0, e + 3);
    head.writeUInt16LE(1, e + 4); head.writeUInt16LE(32, e + 6);
    head.writeUInt32LE(im.data.length, e + 8); head.writeUInt32LE(offset, e + 12);
    offset += im.data.length;
  });
  return Buffer.concat([head].concat(images.map((im) => im.data)));
}
const save = (name, buf) => { fs.writeFileSync(path.join(OUT, name), buf); console.log("  " + name + " " + buf.length + " bytes"); };
fs.mkdirSync(OUT, { recursive: true });
save("icon-192.png", await png(192, {}, true));
save("icon-512.png", await png(512, {}, true));
save("icon-maskable-512.png", await png(512, { square: true, scale: 0.76 }, false));
save("apple-touch-icon.png", await png(180, { square: true, scale: 0.9 }, false));
const fav = [];
for (const s of [16, 32, 48]) fav.push({ size: s, data: await png(s, {}, true) });
save("favicon.ico", ico(fav));
await browser.close();
