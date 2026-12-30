// Foto's (gras, blad, schors, huid) laten uitpakken buiten het spel om. Gewoon ingeladen plaatjes pakt de browser pas uit op het moment dat ze voor het eerst in beeld komen, en dan staat alles even stil.
import * as THREE from '../vendor/three.module.min.js';
import { VOL } from './stand.js';
const kan = VOL && typeof createImageBitmap === 'function' && typeof fetch === 'function', OP = new Set(), wacht = new THREE.ImageLoader();
/** laadt een plaat; staand: niet omkeren (voor wie met flipY = false werkt). Lukt het vlotte pad niet, dan gewoon zoals altijd */
export function foto(url, goed, fout, staand = false) {
  const t = new THREE.Texture(); if (staand) t.flipY = false; const zet = i => { t.image = i; t.needsUpdate = true; goed?.(t); }, gewoon = () => wacht.load(url, zet, undefined, () => fout?.()); if (!kan) { gewoon(); return t; }
  fetch(url).then(r => r.ok ? r.blob() : Promise.reject(r.status)).then(b => createImageBitmap(b, { imageOrientation: staand ? 'none' : 'flipY', premultiplyAlpha: 'none', colorSpaceConversion: 'none' })).then(i => { if (!staand) { t.flipY = false; t.om = true; } OP.add(t); t.onUpdate = () => t.op = true; zet(i); }).catch(gewoon); return t;
}
export const fotoP = (url, staand) => new Promise((ja, nee) => foto(url, ja, () => nee(Error('foto')), staand));
/** tekent de plaat rechtop op een doek van b bij h */
export function schets(x, t, b, h) { if (!t.om) { x.drawImage(t.image, 0, 0, b, h); return; } x.save(); x.translate(0, h); x.scale(1, -1); x.drawImage(t.image, 0, 0, b, h); x.restore(); }
/** de videokaart heeft ze nu zelf: het werkgeheugen mag leeg (scheelt zo'n honderd megabyte). houd: deze worden later nog eens gelezen */
export function leegFotos(houd = () => false) { for (const t of OP) { if (!t.op || houd(t)) continue; OP.delete(t); const i = t.image; t.onUpdate = null; t.source.data = { data: null, width: i.width, height: i.height, depth: 1 }; i.close?.(); } }
