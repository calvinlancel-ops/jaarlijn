// Tweeëndertig gezichten uit acht hoofden: kaak, kin, neus, wangen, jukbeenderen, lippen, ogen en oren krijgen per persoon een andere maat.
// De vervorming gaat vloeiend door de ruimte rond de vaste punten van het gezicht en wordt op de videokaart gedaan, dus lachen, praten en knipperen blijven kloppen en er komt geen enkele vorm bij.
import * as THREE from '../vendor/three.module.min.js';
// maten in millimeters, per kant. kaak: breder · kin: langer · kinz: naar voren · kinb: breder · juk · wang: voller · brauw: wenkbrauwboog · brug: bult op de neus · neusl: langer · neusb: breder · neusz: verder uitstekend · neusop: wipneus
// lip: dikker · mond: breder · hoek: mondhoek omhoog · filt: mond lager · oor: groter (deel) · oorx: afstaand · voor: hoger voorhoofd · helling: wijkend voorhoofd · oog: verder uit elkaar · oogy: hoger · scheef · wenk: dikkere wenkbrauw (deel) · wenky: hoger
// kruin: dun haar op de kruin (deel) · slaap: grijs aan de slapen (deel)
// dicht: oogleden (deel) · hv: haarvolume · hl: lengte van lang haar · knip: lang haar afgeknipt, meters onder het oog · kaal: 1 helemaal, .5 alleen bovenop · inham: haargrens naar achteren · kop: breedte, hoogte, diepte · h: haarkleuren · t: huidtinten · sp: sproeten · oud: rimpels · buik · b: breedte van het lijf · l: lengte
const F = [
  [ // 0 · man van veertig
    { h: [0, 2, 9, 5], t: [0, 1, 2], kap: ['zijkort', 'scheiding', 'kort', 'achterover'], slaap: .5 },
    { kap: ['kort', 'zijkort', 'achterover'], kaak: 5.5, kin: 3, kinb: 3, juk: 1.5, wang: -1, brauw: 2.6, brug: 1.8, neusl: 2.5, neusb: 1.6, neusz: 1.5, lip: -.8, mond: 2, oor: .1, wenk: .5, dicht: .12, hv: .55, inham: 9, kruin: .45, slaap: .8, h: [4, 6, 9], t: [2, 4], oud: .35, l: 1.03, b: 1.05 },
    { kap: ['krul', 'warrig', 'scheiding'], kaak: -4, kin: 5, kinz: -2, kinb: -2.5, juk: -1, wang: -2.6, neusl: 4, neusb: -1.4, neusz: 2.8, brug: 2.4, lip: -.6, mond: -1.5, oor: .14, oorx: 3, voor: 5, oog: -1.2, h: [8, 5, 3], t: [1, 3], sp: .7, kop: [.95, 1.03, 1], hv: 1.15, l: 1.05, b: .94 },
    { kaak: 3, kin: -3, kinb: 1, wang: 4.5, juk: 1, neusl: -1.5, neusb: 2.6, neusz: -1, neusop: 1.4, lip: 1, mond: .5, oog: 1.2, dicht: .08, kaal: 1, h: [0, 2, 6], t: [0, 1], oud: .3, kop: [1.05, .98, 1.02], buik: 75, b: 1.09, l: .99 },
  ],
  [ // 1 · man van vijfenzestig
    { kap: ['kort', 'achterover', 'kort', 'scheiding'], inham: 6.5, kruin: 1, h: [0, 1, 2], t: [0, 1, 2] },
    { kaak: 4, kin: -2, wang: 4, juk: 1.5, neusl: 1, neusb: 3.4, neusz: 1.5, lip: .4, mond: 1, oor: .16, oorx: 1.5, oog: .8, kaal: .5, kap: ['krans'], wenk: .4, h: [1, 2], t: [1, 0], oud: .7, kop: [1.05, .98, 1.02], buik: 90, b: 1.09, l: .98 },
    { kaak: -3.5, kin: 3, kinz: 1.5, wang: -3, juk: 1.5, neusl: 3, neusb: -1, neusz: 3.4, brug: 3, lip: -1, mond: -1, oor: .2, voor: 4, helling: 3, oog: -1, kaal: 1, h: [1, 2], t: [2, 4], oud: .8, kop: [.95, 1.02, 1.01], b: .93, l: 1.02 },
    { kaak: 2, kin: 2, kinb: 2, juk: 2, neusl: -1, neusb: 2.2, neusz: .5, lip: 1.4, mond: 2, filt: 1, hoek: .8, oor: .06, dicht: .1, kap: ['kort', 'stoppel'], hv: .5, inham: 12, wenk: .3, h: [1], t: [6, 5], oud: .55, l: 1, b: 1.04 },
  ],
  [ // 2 · man van vijfentwintig
    { h: [0, 9, 4, 6], t: [0, 1, 2, 3], kap: ['warrig', 'zijkort', 'scheiding', 'kort'] },
    { kap: ['zijkort', 'krul', 'stoppel', 'kort'], kaak: 4.5, kin: 2, kinz: 1.5, kinb: 3, juk: 2.2, wang: -1.6, brauw: 2, neusl: 1, neusb: 1.2, neusz: .6, lip: .9, mond: 2, oog: 1, wenk: .55, dicht: .06, hv: .45, h: [4, 6], t: [5, 4], l: 1.02, b: 1.03 },
    { kap: ['krul', 'warrig', 'krul'], kaak: -3.5, kin: -3, kinz: -2, kinb: -2, wang: 1, neusl: -2, neusb: -1.4, neusop: 1.6, lip: .6, mond: -1, oog: 1.8, oogy: -1, oor: .12, oorx: 3.5, voor: 3, h: [8, 9, 3], t: [3, 1], sp: 1, kop: [.98, .98, .99], hv: 1.2, l: .97, b: .93 },
    { kap: ['krul', 'achterover', 'los'], kaak: 1, kin: 4.5, kinb: .5, juk: -1, wang: 2.4, brug: 2, neusl: 3.2, neusb: 1.8, neusz: 2, neusop: -1, lip: 1.4, mond: 1.2, oog: -1.2, wenk: .7, wenky: -1, dicht: .1, h: [4, 6], t: [2, 7], kop: [.98, 1.03, 1.02], hv: .85, l: 1.03, b: 1.01, buik: 30 },
  ],
  [ // 3 · man van vijfendertig, donker
    { h: [0, 4], t: [0, 1, 2], kap: ['krul', 'kroes', 'rijtjes', 'stoppel'] },
    { kap: ['kroes', 'rijtjes', 'krul'], kaak: -3, kin: 3, juk: 2.4, wang: -2, neusl: 2, neusb: -2.2, neusz: 1.8, brug: 1.2, lip: -1, mond: -.8, oog: -.8, kop: [.95, 1.03, 1], hv: .35, h: [4, 0], t: [8], l: 1.04, b: .95 },
    { kaak: 4, kin: -2, kinb: 3, wang: 3.6, neusb: 2, neusz: -.6, lip: 1.2, mond: 1.6, oog: 1.4, oor: -.08, kaal: 1, kop: [1.05, .98, 1.01], h: [0, 4], t: [0, 9], buik: 60, b: 1.08, l: 1 },
    { kap: ['stoppel', 'krul'], kaak: 1.5, kin: 1.5, kinz: -1, juk: 1, brug: -1, neusl: -1.5, neusb: 1, neusop: 1, lip: .4, voor: 4, helling: 2, oog: .4, dicht: .1, inham: 10, hv: .7, h: [2, 0], t: [9, 8], oud: .5, l: .99 },
  ],
  [ // 4 · vrouw van vijfentwintig, haar naar achteren
    { h: [0, 9, 5, 7], t: [0, 1, 2, 3], kap: ['staart', 'knot', 'vlecht', 'bob', 'los'] },
    { kap: ['krullos', 'vlechten', 'staart', 'rijtjes'], kaak: 3, kin: -2, kinb: 1.5, juk: 2.6, wang: 2.4, neusl: -1, neusb: 1.6, neusz: -.8, neusop: 1.2, lip: 1.6, mond: 1.8, oog: 1.8, dicht: .05, h: [4, 6], t: [5, 7], wenk: .2, l: .98, b: 1.03 },
    { kap: ['los', 'vlecht', 'staart', 'knot'], kaak: -3, kin: 3.5, kinb: -1.6, wang: -2, juk: .6, neusl: 2.6, neusb: -.8, neusz: 2.4, brug: 1.6, lip: -.6, mond: .6, oog: -1, voor: 4, h: [8, 5], t: [3, 1], sp: 1, kop: [.96, 1.02, 1], l: 1.04, b: .95 },
    { kap: ['kroes', 'krullos', 'knot'], kaak: 1.5, kin: 1, kinz: 1.4, juk: -.6, wang: 3.2, neusl: 1, neusb: 2, neusz: .8, lip: .9, mond: 1, hoek: .6, oog: .4, oor: .08, wenk: .35, h: [4, 6, 0], t: [4, 2], kop: [1.04, .99, 1.01], buik: 25, b: 1.07, l: .99 },
  ],
  [ // 5 · vrouw van veertig, pony
    { h: [0, 9, 6, 5], t: [0, 1, 2], kap: ['pony', 'bob', 'knot', 'pixie'] },
    { kap: ['pixie', 'bob', 'los'], kaak: 3.5, kin: 1.5, kinb: 2.4, wang: 1.5, juk: 1, neusl: 1.8, neusb: 1.2, neusz: 1.4, lip: -.6, mond: 1.6, hoek: -.5, dicht: .1, hl: .72, h: [2, 1, 5], t: [1, 0], oud: .6, b: 1.06, buik: 30 },
    { kap: ['pony', 'vlecht', 'los'], kaak: -3, kin: -1.5, kinb: -1.5, juk: 2.6, wang: -.8, neusl: -1.6, neusb: .8, neusz: -1.6, neusop: .8, brug: -1.6, lip: 1.4, mond: -.4, oog: 1.6, dicht: .16, hl: 1.18, h: [4], t: [7, 2], l: .96, b: .95 },
    { kap: ['krullos', 'staart', 'bob'], kaak: -1, kin: 4, kinz: 1, wang: -2.2, juk: 1.2, brug: 2.2, neusl: 3, neusz: 2.4, neusop: -.8, lip: .4, mond: 1.8, oog: -.8, wenk: .3, hv: 1.1, h: [4, 6, 9], t: [4, 2], kop: [.96, 1.03, 1], oud: .3, l: 1.03 },
  ],
  [ // 6 · vrouw van vijfenzestig, grijs
    { h: [0, 1, 2], t: [0, 1, 2], kap: ['pixie', 'krul', 'bob', 'knot'] },
    { kap: ['krul', 'pixie'], kaak: 3.5, kin: -2, wang: 4.5, juk: 1.5, neusl: -.6, neusb: 2.2, neusop: .8, lip: .6, mond: .8, hoek: .9, hl: .42, hv: 1.12, h: [1, 2], t: [1, 3], oud: .5, kop: [1.05, .98, 1.02], buik: 55, b: 1.09, l: .97 },
    { kap: ['knot', 'pixie', 'bob'], kaak: -3.5, kin: 2.6, kinz: 1.5, wang: -2.6, juk: 2, neusl: 3, neusz: 3, brug: 2.6, lip: -.8, mond: -.8, oor: .12, oog: -.8, hl: .3, hv: .8, h: [1, 0], t: [2, 0], oud: .85, kop: [.95, 1.02, 1], b: .92, l: .99 },
    { kap: ['pixie', 'bob', 'krul'], kaak: 1, kin: 1, juk: 2.4, wang: 1, neusl: 1, neusb: 2.8, neusz: .4, lip: 1.8, mond: 2, oog: 1, hl: .55, h: [6, 1, 4], t: [6, 5], oud: .45, b: 1.05 },
  ],
  [ // 7 · vrouw van vijfendertig, lang haar
    { h: [0, 4, 6], t: [0, 2], kap: ['los', 'staart', 'vlecht', 'knot', 'pony'] },
    { kap: ['los', 'krullos', 'bob'], kaak: 2.5, kin: 2, kinb: 1.4, juk: -.6, wang: .6, brug: 1.6, neusl: 2.4, neusb: -1.2, neusz: 2.6, lip: -.8, mond: 1, oog: -1.2, dicht: -.02, knip: .15, h: [7, 8], t: [3, 1], sp: .6, l: 1.03 },
    { kap: ['pony', 'los', 'staart'], kaak: -2.4, kin: 2.4, kinb: -1, juk: 2, wang: -2, brauw: .8, brug: 2, neusl: 2, neusz: 2, neusb: .4, lip: 1.2, mond: 1.4, oog: .4, knip: .34, h: [6, 4], t: [4, 5], wenk: .35, kop: [.96, 1.02, 1], b: .96 },
    { kap: ['bob', 'krul', 'knot'], kaak: 3.6, kin: -2.4, wang: 4, juk: 1.2, neusb: 1.6, neusop: 1, lip: .4, mond: -.4, oog: 1.4, knip: .2, hv: 1.08, h: [9, 3, 5], t: [1, 0], kop: [1.05, .98, 1.01], buik: 40, b: 1.09, l: .97 },
  ],
];
F.forEach((L, nr) => L.forEach((f, k) => { f.id = nr + '.' + k; f.k = k; }));
export const AANTAL = F.reduce((n, L) => n + L.length, 0), lijst = nr => F[nr];
/** kiest een gezicht: k is de keus (nummer binnen het hoofd) of een eigen gezicht met maten, anders loot r */
export const gezicht = (nr, k, r = Math.random) => k && typeof k === 'object' ? k : F[nr][k ?? (r() * F[nr].length | 0)];
// een kind is geen kleine volwassene: kleine kaak en kin, korte wipneus, bolle wangen en een hoog, rond voorhoofd. k 4 en 5 zijn kinderen, 6 en 7 al bijna groot
const KIND = [{ kaak: -4.5, kin: -6, kinz: -2.4, kinb: -2.4, juk: -1.4, wang: 5, brauw: -2.6, brug: -2.4, neusl: -4.4, neusb: -1.5, neusz: -4, neusop: 1.8, lip: .7, mond: -3, hoek: .7, filt: -1.4, voor: 6, helling: -3, oog: .6, oor: .06, oorx: 1.5, wenk: -.35, dicht: -.05, sp: 0, hv: 1.02, kop: [1.03, .95, 1.04] }, { kaak: -5.5, kin: -4.5, kinz: -1.6, kinb: -3, juk: -.6, wang: 3.4, brauw: -2.2, brug: -1.8, neusl: -3.6, neusb: -.9, neusz: -3.2, neusop: 1.2, lip: 0, mond: -2, hoek: .5, filt: -1, voor: 5, helling: -2, oog: 0, oor: .12, oorx: 3, wenk: -.25, dicht: -.04, sp: .8, hv: 1.05, kop: [1, .97, 1.02] }], KKAP = [['warrig', 'kort', 'zijkort', 'pony'], ['kort', 'warrig'], ['warrig', 'kort', 'krul', 'zijkort'], ['krul', 'kroes', 'rijtjes', 'stoppel'], ['staart', 'vlechten', 'los', 'pony', 'bob', 'vlecht'], ['pony', 'bob', 'vlechten', 'staart'], ['bob', 'staart'], ['los', 'vlechten', 'staart', 'pony']], kbak = new Map();
export function kindgezicht(nr, maat, r = Math.random) { const i = r() < .5 ? 0 : 1, groot = maat > .82 ? 1 : 0, k = 4 + i + groot * 2, id = nr + '.' + k; let f = kbak.get(id); if (!f) { const d = groot ? (nr < 4 ? .7 : .5) : 1, B = nr === 2 || nr === 0 ? { ...KIND[i], kaak: -7, kin: -6.5, neusb: -3.4, neusl: -5, neusz: -5, juk: -2.6, wang: KIND[i].wang + 1.2, wenk: .05 } : KIND[i], M0 = F[nr][0]; f = { h: nr === 3 ? [0, 4] : [0, 5, 9, 3, 6], t: M0.t, kap: KKAP[nr].filter(q => q !== 'pony' || nr > 3), id, k, glad: .85 - .3 * groot }; for (const q in B) f[q] = q === 'kop' ? B[q].map(x => 1 + (x - 1) * d) : q === 'hv' || q === 'sp' ? B[q] : B[q] * d; kbak.set(id, f); } return f; }
export const kaal = f => f?.kaal === 1, haarweg = f => (f?.kaal ?? 0) > 0;
const V4 = (...q) => ({ value: new THREE.Vector4(...q) }), m = .001;
// f leeg of het eerste gezicht: niets aan de hand (uVn 0). E: maat om de schedel van dit hoofd, voor het haar
export function vormU(f, M, E) {
  f ??= {}; const n = Object.keys(f).some(k => !['h', 't', 'id', 'k', 'l', 'b', 'kap'].includes(k)), g = k => (f[k] ?? 0) * m, P = M.kop[M.I.og_l];
  return { uVn: { value: n ? 1 : 0 }, uVe0: { value: new THREE.Vector3(P.x, P.y, P.z) }, uVy: { value: new THREE.Vector2(M.neusy ??= neuspunt(M), P.y - M.kop[M.I.heup].y) }, uVa: V4(g('kaak'), g('kin'), g('kinz'), g('kinb')), uVb: V4(g('juk'), g('wang'), g('brauw'), g('brug')), uVc: V4(g('neusl'), g('neusb'), g('neusz'), g('neusop')), uVd: V4(g('lip'), g('mond'), g('hoek'), g('filt')), uVe: V4(f.oor ?? 0, g('oorx'), g('voor'), g('helling')), uVo: V4(g('oog'), g('oogy'), f.wenk ?? 0, g('wenky')), uHv: V4(f.hv ?? 1, f.hl ?? 1, f.kaal ?? 0, g('inham')), uVk: { value: new THREE.Vector3(E[0], E[1], E[2]) }, uVr: { value: new THREE.Vector3(E[3], E[4], E[5]) }, uVl: { value: new THREE.Vector4(g('buik') * Math.max(0, 1 - Math.max(0, M.N?.buik ?? 0) / .07) /* niet twee buiken op elkaar */, f.kruin ?? 0, f.slaap ?? 0, f.glad ?? 0) }, uSpr: { value: f.sp ?? 0 }, uKn: { value: f.knip ?? 0 }, uHn: { value: f.id ? 1 / Math.max(.02, M.haark.r * .3 + M.haark.g * .59 + M.haark.b * .11) : 0 }, uVv: { value: M.voorhoofd ??= voorhoofd(M) } };
}
const neuspunt = M => { const P = M.geo[0].attributes.position, D = M.geo[0].attributes.aX, e = M.kop[M.I.og_l]; let z = -9, y = -.043; for (let i = 0; i < P.count; i++) { if (D.getX(i) > .5 || Math.abs(P.getX(i)) > .012) continue; const h = P.getY(i) - e.y; if (h < -.015 && h > -.06 && P.getZ(i) > z) { z = P.getZ(i); y = h; } } return y; };
const voorhoofd = M => { const P = M.geo[0].attributes.position, D = M.geo[0].attributes.aX, U = M.geo[0].attributes.uv, e = M.kop[M.I.og_l]; let b = 9, uit = new THREE.Vector2(); for (let i = 0; i < P.count; i++) { if (D.getX(i) > .5) continue; const d = Math.abs(P.getX(i) - .042) + Math.abs(P.getY(i) - e.y + .032) + Math.max(0, e.z - .03 - P.getZ(i)); if (d < b) { b = d; uit.set(U.getX(i), U.getY(i)); } } return uit; }; // plek op de huidfoto midden op de wang: schone huid, die kleur krijgt een kale kruin
/** hoeveel de oogbol verschuift; de rest van het oog gaat in het plaatje mee */
export const oogschuif = f => [(f?.oog ?? 0) * m, (f?.oogy ?? 0) * m];
/* waar het haar bij een hoge haargrens begint: twee inhammen, een punt in het midden, en nooit een rechte streep */
export const GRENS = 'float grens(float x) { float a = abs(x); return .004 - uHv.w - uHv.w * 2.2 * smoothstep(.012, .042, a) * smoothstep(.075, .05, a) + uHv.w * .2 * (sin(x * 190. + uHv.w * 900.) + .6 * sin(x * 430. + 2.)); }\n' /* de dunne plek achter op het hoofd */ + 'float kruin(vec3 p) { vec3 k = normalize((p - uVk) / uVr); return smoothstep(.7, .95, dot(k, vec3(.06, .8, -.597))) * uVl.y; }\n';
export const KOPTEKST = 'uniform float uVn; uniform vec3 uVe0, uVk, uVr; uniform vec2 uVy; uniform vec4 uVl, uVa, uVb, uVc, uVd, uVe, uVo, uHv;\n' + GRENS + `float g2(float x) { return exp(-x * x); }
float krans(float z) { return mix(.046, .078, smoothstep(-.07, -.17, z)) - .1 * smoothstep(-.075, -.05, z); } /* tot hoe hoog het haar bij een kale kruin nog zit */
vec3 vervorm(vec3 p, float soort) {
  if (soort > 4.5 && soort < 5.5) return p; /* de oogbol verschuift met zijn bot */
  vec3 q = vec3(abs(p.x), p.y - uVe0.y, p.z - uVe0.z), d = vec3(0.); float s = p.x < 0. ? -1. : 1.;
  if (q.y < -.2) { if (uVl.x > 0. && q.x < .24 && soort > .5 && soort < 3.5) { float h = (p.y - (uVe0.y - uVy.y) - .07) / .16; float hb = p.y - (uVe0.y - uVy.y) - .1, trui = step(1.5, soort) * step(soort, 2.5); p.z += uVl.x * (1. - .16 * trui) * g2(hb / (hb > 0. ? .2 : mix(.13, .24, trui))) * smoothstep(-.03, .1, p.z) * g2(q.x / .155); /* boven loopt een buik geleidelijk op, eronder hangt de trui recht naar beneden */ p.x += s * uVl.x * .3 * g2(h) * smoothstep(.05, .14, q.x) * smoothstep(.24, .17, q.x); } }
  float voor = smoothstep(-.075, -.02, q.z), nek = smoothstep(-.19, -.135, q.y), ny = uVy.x, my = uGez.y - uVe0.y;
  if (soort > 3.5 && soort < 4.5) {
    if (uHv.z > .75) return uVk; vec3 k = (p - uVk) / uVr; float l = length(k), hoog = smoothstep(-.35, .15, k.y); if (uHv.z > .25) { float c = krans(q.z) - q.y; if (c < -.02) return uVk; if (l > 1.) { p = uVk + k / l * (1. + (l - 1.) * mix(.15, .75, smoothstep(.0, .035, c))) * uVr; k = (p - uVk) / uVr; l = length(k); } }
    if (l > 1.) p += (k / l * (1. + (l - 1.) * uHv.x) - k) * uVr * hoog; float y0 = -.05; if (q.y < y0) { float t = (1. - uHv.y) * smoothstep(-.06, -.32, q.y); p.y += (y0 - q.y) * (1. - uHv.y); if (t > 0.) { p.z = mix(p.z, max(p.z, uVe0.z - .165), min(1., t * 1.6)); p.x *= 1. - .3 * t; } }
    if (uHv.w > 0. && q.y > .0) { float z0 = grens(p.x), c = smoothstep(-.004, -.055, q.z - z0); k = (p - uVk) / uVr; l = length(k); if (l > 1.) p = uVk + k / l * (1. + (l - 1.) * mix(.12, 1., c)) * uVr; } if (uVl.y > 0.) { k = (p - uVk) / uVr; l = length(k); if (l > 1.) p = uVk + k / l * (1. + (l - 1.) * mix(1., .1, kruin(p))) * uVr; } q = vec3(abs(p.x), p.y - uVe0.y, p.z - uVe0.z); }
  if (q.y < -.2) return p;
  d.x += uVa.x * q.x / .055 * g2((q.y + .088) / .036) * smoothstep(-.125, -.05, q.z) * nek;
  d.y -= uVa.y * smoothstep(-.055, -.112, q.y) * nek * smoothstep(-.08, -.02, q.z);
  d.z += uVa.z * g2(q.x / .032) * g2((q.y + .108) / .023) * smoothstep(-.035, .0, q.z);
  d.x += uVa.w * q.x / .02 * g2(q.x / .03) * g2((q.y + .106) / .018) * voor;
  { vec3 a = (q - vec3(.06, -.03, -.028)) / vec3(.024, .021, .036), b = (q - vec3(.046, -.068, -.012)) / vec3(.023, .025, .036); d += vec3(.85, 0., .5) * uVb.x * exp(-dot(a, a)) + vec3(.75, -.1, .6) * uVb.y * exp(-dot(b, b)); }
  d.z += uVb.z * g2((q.x - .025) / .024) * g2((q.y - .017) / .0105) * voor;
  { float nz = smoothstep(-.008, .014, q.z), punt = smoothstep(.01, .032, q.z); d.z += uVb.w * g2(q.x / .0105) * g2((q.y - ny * .45) / .012) * nz;
    d.y -= uVc.x * smoothstep(.0, ny, q.y) * smoothstep(ny - .021, ny - .008, q.y) * g2(q.x / .018) * nz; d.x += uVc.y * q.x / .013 * g2((q.x - .011) / .011) * g2((q.y - ny + .002) / .0125) * nz;
    d.z += uVc.z * g2(q.x / .015) * g2((q.y - ny) / .0145) * punt; d.y += uVc.w * g2(q.x / .011) * g2((q.y - ny - .003) / .0095) * punt; }
  { float l = (q.y - my) / .0085, x4 = q.x / .026, lm = exp(-l * l * .6 - x4 * x4 * x4 * x4) * voor; d.y += uVd.x * l * lm; d.z += uVd.x * .7 * lm; d.x += uVd.y * q.x / .024 * g2((q.x - .02) / .018) * g2((q.y - my) / .013) * voor; d.y += (uVd.z * g2((q.x - .025) / .009) * g2((q.y - my) / .01) - uVd.w * exp(-x4 * x4 * x4 * x4 * .3) * g2((q.y - my) / .017)) * voor; }
  if (soort < .5) { float o = smoothstep(.067, .075, q.x) * smoothstep(-.062, -.045, q.y) * smoothstep(.048, .03, q.y) * smoothstep(-.052, -.07, q.z) * smoothstep(-.14, -.122, q.z); d += o * ((q - vec3(.068, -.012, -.085)) * uVe.x + vec3(uVe.y, 0., 0.)); }
  d.y += uVe.z * smoothstep(.025, .095, q.y); d.z -= uVe.w * smoothstep(.02, .1, q.y) * smoothstep(-.06, .0, q.z);
  { vec2 o = (q.xy - vec2(uVe0.x, 0.)) / vec2(1., .85); float r = dot(o, o), dicht = exp(-r * r / 7.4e-8) * voor; d *= 1. - dicht; d.xy += uVo.xy * exp(-r * r / 4.6e-7) * smoothstep(.0, .012, q.x) * voor; if (uVl.w > 0.) d += (q - vec3(uVe0.x, 0., 0.)) * uVl.w * .17 * exp(-r * r / 3.2e-7) * voor; /* een kind heeft naar verhouding grotere ogen */ }
  if (soort > 5.5 && soort < 6.5 && q.y > .006) d.y += (q.y - .0135) * uVo.z + uVo.w;
  return p + vec3(s * d.x, d.y, d.z);
}
vec3 vervormN(vec3 p, vec3 n, float soort) { vec3 a = normalize(cross(n, abs(n.y) < .9 ? vec3(0., 1., 0.) : vec3(1., 0., 0.))), b = cross(n, a), o = vervorm(p, soort); return normalize(cross(vervorm(p + a * .0015, soort) - o, vervorm(p + b * .0015, soort) - o)); }\n`;
