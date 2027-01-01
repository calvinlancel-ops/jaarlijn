// Werk dat één keer gebeurt en te lang duurt voor één beeld: een trekker bouwen, mensen in het café zetten, een prikbord tekenen. Het staat hier in de rij en gaat in kleine stukjes, een paar duizendsten per beeld.
// Wat je straks waarschijnlijk nodig hebt (nog een bus, een andere fiets) maken we vast als je toch stilstaat, een scherm open hebt of onderweg bent.
import { mag, op } from './pot.js';
const RIJ = [], RUST = []; let nu = null, tel = 0; const bij = new Set();
/** g: een lopende function*. Komt zo snel mogelijk aan de beurt, in volgorde */
export const werk = g => { RIJ.push(g); };
/** maak dit onder deze naam, hooguit één keer. Waar: het is al af */
export const vraag = (k, g) => { if (bij.has(k)) return bij.has(k + '!'); bij.add(k); RIJ.push((function* () { yield* g(); bij.add(k + '!'); })()); return false; };
/** alvast maken als er tijd over is */
export const straks = g => { RUST.push(g); };
export const nog = () => RIJ.length + RUST.length + (nu ? 1 : 0);
const loop = ms => { const t0 = performance.now(); do { if (!nu) nu = RIJ.shift(); if (!nu) return; try { if (nu.next().done) nu = null; } catch (e) { nu = null; throw e; } } while (performance.now() - t0 < ms); };
/** elk beeld. rust: 0 je loopt, 1 je staat even stil, 2 niemand kijkt naar de wereld (beginscherm, een open scherm, op reis) */
export function stap(rust) {
  tel++; if (!nu && !RIJ.length) { if (!RUST.length || !rust || rust === 1 && tel % 9) return; const g = RUST[0], t0 = performance.now(); do { const r = g.next(); if (r.done) { RUST.shift(); break; } if (r.value === 'wacht') break; } while (rust === 2 && performance.now() - t0 < 10); op(performance.now() - t0); return; }
  const m = mag('werk', rust === 2 ? 12 : 2.5); if (!m) return; const t0 = performance.now(); loop(m); op(performance.now() - t0);
}
/** alles wat in de rij staat meteen afmaken, voor een foto of een proef */
export const alles = () => loop(1e9);
