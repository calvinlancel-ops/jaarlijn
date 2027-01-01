// Gaat er in één onderdeel iets mis, dan mag de rest van het spel daar niets van merken. Elk onderdeel loopt daarom apart bewaakt: een fout slaat alleen dat stukje van dit beeld over.
// Gebeurt het vaker achter elkaar, dan staat dat onderdeel even stil en begint het daarna opnieuw, met steeds een langere pauze. De fout zelf gaat door naar de meting en naar de toets "klopt niet", zodat hij later op te lossen is.
const S = new Map(); /** per onderdeel: hoe vaak mis, tot wanneer het stilstaat */ export const stuk = S;
const keren = new Map(); function melden(naam, e) { const k = naam + '|' + (e?.message ?? e), n = (keren.get(k) ?? 0) + 1; keren.set(k, n); if (n !== 1 && n !== 20 && n !== 400) return; /* dezelfde fout zestig keer per seconde melden maakt het spel juist traag */ try { if (typeof reportError === 'function') reportError(e); else console.error(naam, e); } catch { } }
export function mis(naam, e, herstel) { const t = performance.now(), s = S.get(naam) ?? { n: 0, tot: 0, rij: 0, t: 0, pauze: 2500 }; S.set(naam, s); s.n++; s.rij = t - s.t < 400 ? s.rij + 1 : 1; s.t = t; melden(naam, e); if (s.rij >= 3) { s.rij = 0; s.tot = t + s.pauze; s.pauze = Math.min(120000, s.pauze * 2); try { herstel?.(); } catch { } } }
/** f uitvoeren; gaat het mis, dan komt er niets terug */
export function pas(naam, f, a, b, c, d, e, g) { if (!f) return undefined; const s = S.get(naam); if (s !== undefined && s.tot > performance.now()) return undefined; try { return f(a, b, c, d, e, g); } catch (x) { mis(naam, x); return undefined; } }
/** een onderdeel dat elk beeld loopt, bewaakt */
export const deel = (naam, f, herstel) => dt => { const s = S.get(naam); if (s !== undefined && s.tot > performance.now()) return; try { f(dt); } catch (x) { mis(naam, x, herstel); } };
/** een rij onderdelen als één groep */
export const groep = (...L) => dt => { for (let i = 0; i < L.length; i++) L[i](dt); };
