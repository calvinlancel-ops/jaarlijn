// Vaste paren en gezinnen: ganzen en zwanen blijven bij elkaar, kauwtjes en duiven zitten twee aan twee, eenden zwemmen als koppel
const rnd = (a, b) => b === undefined ? Math.random() * a : a + Math.random() * (b - a), cl = (x, a, b) => Math.min(b, Math.max(a, x)), hoekV = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b));
const TROUW = new Set(['gans', 'zwaan', 'duif', 'ooievaar', 'kraan', 'fuut', 'uil']), KOPPEL = new Set(['kauw', 'raaf', 'zwarte-kraai', 'ekster', 'scholekster', 'grutto', 'kievit', 'meerkoet', 'bergeend', 'putter', 'goudvink', 'staartmees', 'visdief', 'baardman', 'huismus', 'turkse-tortel', 'casarca', 'kluut', 'boerenzwaluw']);
let T; export function start(ctx) { T = ctx; }
export const trouw = s => TROUW.has(s.fam) || TROUW.has(s.arch) || KOPPEL.has(s.id) || s.fam === 'eend';
// Na het neerzetten van een groep: verdeel hem in paren. Ganzen en zwanen hebben buiten het voorjaar hun jongen nog bij zich
export function groep(L) {
  const s = L[0]?.sp; if (!s || L.length < 2 || !trouw(s)) return; const m = T.maand(), gezin = (s.fam === 'gans' || s.fam === 'zwaan') && (m >= 8 || m <= 2), eend = s.fam === 'eend'; if (eend && m > 5 && m < 9) return; const vrij = [...L];
  while (vrij.length > 1) { const a = vrij.shift(), b = vrij.shift(); if (!eend || Math.random() < .8) bind(a, b); if (gezin && vrij.length && Math.random() < .55) for (let n = rnd(1, 4) | 0; n-- > 0 && vrij.length;) { const j = vrij.shift(); j.ouder = Math.random() < .5 ? a : b; if (j.sp.look.j && j.kleed !== 'j') T.kleed(j, 'j'); naast(j, j.ouder, 1.7); } }
}
function bind(a, b) {
  a.maat = b; b.maat = a; const L = a.sp.look; if (L.v) { const r = v => v.kleed === 'r'; if (!r(a) && (a.kleed === 'v' || a.kleed === 'br')) T.kleed(a, T.nu(a.sp)); if (!r(b) && b.kleed !== 'v') T.kleed(b, 'v'); } naast(b, a, 1);
}
const ruimte = v => Math.max(.16, v.r * 2.3);
function naast(b, a, k) { // op een tak pal naast elkaar, op de grond of het water een vogellengte ertussen
  const p = a.plek.soort; if (p !== b.plek.soort || !['grond', 'water', 'boom', 'slik', 'oever', 'vloedlijn', 'dak', 'draad'].includes(p)) return; const h = a.kop + Math.PI / 2 * (Math.random() < .5 ? 1 : -1) + (p === 'boom' ? 0 : rnd(-.7, .7)), d = ruimte(a) * (p === 'boom' ? .62 : 1.1 * k), x = a.pos.x + Math.cos(h) * d, z = a.pos.z - Math.sin(h) * d; if (p === 'boom') { if (a.sp.cm > 50) return; b.kop = a.kop; } else if (!T.vrij(x, z, p)) return; else b.kop = a.kop + rnd(-.5, .5);
  const y = p === 'boom' ? a.pos.y : p === 'water' ? b.pos.y : T.hoogte(x, z); b.pos.set(x, y, z); b.plek = { ...b.plek, ...(p === 'boom' ? { boom: a.plek.boom } : null), pos: b.pos.clone() }; b.basis.copy(b.pos); b.duw();
}
// Elke stap: de een blijft bij de ander in de buurt, ze vliegen samen op en landen samen, en soms zijn ze even lief voor elkaar
export function stap(v, dt) {
  const o = v.ouder ?? v.maat; if (!o) return; if (o.klaar || !o.m.parent) { v.maat = v.ouder = null; return; } if (v.duik > 0 || v.duik < 0 || v.nest || v.kroost || v.jacht) return;
  if (o.st === 'vlieg' && v.st === 'vlieg') { if (o.doel && v.doel && v.samen !== o.doel && (v.ouder || (v.id_ ??= Math.random()) < (o.id_ ??= Math.random()))) { v.samen = o.doel; const h = rnd(6.28), r = ruimte(v) * 1.3, vlak = o.dan === 'zit' && !['boom', 'struik', 'riet', 'stam'].includes(o.plek.soort); v.doel = o.doel.clone(); v.doel.x += Math.cos(h) * (vlak ? r : .5); v.doel.z += Math.sin(h) * (vlak ? r : .5); v.dan = o.dan; v.plek = { ...o.plek, pos: v.doel.clone() }; } return; }
  if (o.st === 'vlieg' && o.doel && v.st === 'zit' && !v.wachtop && (v.volgT = (v.volgT ?? 0) + dt) > .35) { v.volgT = 0; const d = o.doel.clone(), r = ruimte(v) * 1.2, h = rnd(6.28); if (o.dan === 'zit' && !['boom', 'struik', 'riet', 'stam'].includes(o.plek.soort)) { d.x += Math.cos(h) * r; d.z += Math.sin(h) * r; } v.vlucht(d, o.dan); v.plek = { ...o.plek, pos: d }; return; }
  if (v.st !== 'zit' || o.st !== 'zit') return; const dx = o.pos.x - v.pos.x, dz = o.pos.z - v.pos.z, d = Math.hypot(dx, dz), wijk = ruimte(v), h = Math.atan2(-dz, dx), loopt = ['grond', 'water', 'slik', 'oever', 'vloedlijn'].includes(v.plek.soort);
  const volgt = v.ouder || v.kleed !== 'v' && v.sp.fam === 'eend' || v.sp.fam !== 'eend' && (v.id_ ??= Math.random()) < (o.id_ ??= Math.random()); // bij eenden loopt de woerd achter het vrouwtje aan
  if (loopt && volgt && d > wijk * (v.ouder ? 5 : 3.2) && d < 40 && !v.naar && !(v.dut > 0) && !v.eet && !(v.gr0 > 0)) { const k = rnd(1.1, 1.8) * wijk, x = o.pos.x - dx / d * k + rnd(-.3, .3), z = o.pos.z - dz / d * k + rnd(-.3, .3); if (T.vrij(x, z, v.plek.soort)) { v.naar = [x, z]; v.basis.set(x, v.basis.y, z); } }
  if (loopt && d < wijk * .7 && !v.naar) { v.pos.x -= dx / (d || 1) * dt * .2; v.pos.z -= dz / (d || 1) * dt * .2; }
  if (v.ouder || v.afst > 70 || v.onrust || v.dut > 0 || v.poets > 0) { v.lief = 0; return; }
  if (v.lief > 0) { v.lief -= dt; const m = v.m, a = cl(hoekV(h, v.kop), -1.5, 1.5), k = Math.min(1, v.lief * 2, (v.liefT - v.lief) * 2), g = v.sp.fam === 'gans' || v.sp.fam === 'zwaan'; m.draaiDoel = a * k; if (g) { m.nekDoel = 0; m.buk = .16 * k + .07 * k * Math.sin(v.t * 5.5); m.bek = .3 * k; } else m.pik(k * (.1 + .07 * Math.sin(v.t * 9 + (volgt ? 0 : 2)))); if (v.lief <= 0) { m.draaiDoel = 0; m.pik(0); } }
  else if (d < wijk * 1.6 && volgt && !v.naar && !o.naar && !(o.dut > 0) && Math.random() < dt * .035) v.lief = v.liefT = o.lief = o.liefT = rnd(3, 6);
}
