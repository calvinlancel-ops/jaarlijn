// Hoe lang doet de videochip zelf over een beeld? Om de zoveel beelden één keer gemeten; het antwoord komt een paar beelden later, zodat niemand hoeft te wachten.
// Zonder dit weten we alleen dat een beeld lang duurde, niet of het aan het rekenen of aan het tekenen lag.
let gl = null, X = null, q = null, open = false, nr = 0, wacht = 0; const L = [];
/** ms: hoe lang de chip er de laatste tijd over doet (0: onbekend), n: hoe vaak gemeten */
export const chip = { ms: 0, n: 0, som: 0 };
export function start(ren) { try { gl = ren.getContext(); X = gl.getExtension('EXT_disjoint_timer_query_webgl2'); } catch { X = null; } }
export function begin() { if (!X || q || ++nr % 20) return; q = gl.createQuery(); gl.beginQuery(X.TIME_ELAPSED_EXT, q); open = true; wacht = 0; }
export function eind() { if (!q) return; if (open) { gl.endQuery(X.TIME_ELAPSED_EXT); open = false; return; } if (++wacht % 3) return; if (wacht > 300 || gl.isContextLost()) { q = null; return; } if (!gl.getQueryParameter(q, gl.QUERY_RESULT_AVAILABLE)) return;
  const ms = gl.getQueryParameter(q, gl.QUERY_RESULT) / 1e6, raar = gl.getParameter(X.GPU_DISJOINT_EXT); gl.deleteQuery(q); q = null; if (raar || !(ms > 0 && ms < 2000)) return; L.push(ms); if (L.length > 5) L.shift(); chip.ms = [...L].sort((a, b) => a - b)[L.length >> 1]; chip.n++; chip.som += ms; }
/** na een andere maat van het beeld tellen de oude antwoorden niet meer */
export const opnieuw = () => { L.length = 0; chip.ms = 0; };
