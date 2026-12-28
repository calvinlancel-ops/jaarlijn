// Hoe vlug rekent deze browser?
import { LICHT } from './stand.js';
const tijdVan = f => { let b = 1e9; for (let i = 0; i < 4; i++) { const a = performance.now(); f(); b = Math.min(b, performance.now() - a); } return b; };
/** Zet deze browser het spel om in snelle machinetaal? Sommige (Edge met extra beveiliging) doen dat niet, en dan is alles vijf keer zo traag. Vergelijkt gewoon rekenwerk met sorteren, dat altijd snel is: onder de 1 is goed */
let vlugT = null; export const remt = () => vlugT ??= (() => { const A = new Int32Array(256), F = new Float64Array(60000); let y = 7; const reken = () => { let x = y | 1; for (let i = 0; i < 3e5; i++) { x ^= x << 13; x ^= x >>> 17; x ^= x << 5; A[i & 255] += x; } y = x; }; const js = tijdVan(reken); tijdVan(() => { let x = 7; for (let i = 0; i < 60000; i++) F[i] = x = x * 16807 % 2147483647; const t = performance.now(); F.sort(); vastT = Math.min(vastT, performance.now() - t); }); return { js: +js.toFixed(1), vast: +vastT.toFixed(1), deel: +(js / Math.max(.2, vastT)).toFixed(2) }; })(); let vastT = 1e9;
/** zet de browser het snelle rekenen uit, dan houden we het rustiger: minder vogels, mensen en verkeer tegelijk. De rest blijft zoals het is */
export const ZUIN = LICHT && typeof document !== 'undefined' && remt().deel > 1.2, rustig = (vol, weinig) => ZUIN ? weinig : vol;
