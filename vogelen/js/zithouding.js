// Zithouding: hoe een vogel erbij staat. Een kwikstaart en een gors staan plat over de grond, een vliegenvanger en een tapuit zitten kaarsrecht op hun paaltje, een mees hangt nu eens voorover en zit dan weer als een bolletje.
// Elke soortgroep heeft een laagste en hoogste stand (graden boven waterpas), op de grond en op een tak. Daarbinnen kiest elke vogel om de paar tellen iets anders: laag als hij eet of loopt, recht als hij rondkijkt of zingt, bol als hij rust.
// De heup blijft op zijn plek, de hals en de kop draaien terug: de kop blijft waterpas.
const cl = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, R = Math.PI / 180, rnd = (a, b) => a + Math.random() * (b - a);
// [grond laagst, hoogst, tak laagst, hoogst, hoe vaak bol]
const KL = {
  kwik: [2, 17, 8, 30, .08], pieper: [4, 32, 12, 44, .08], leeuw: [3, 32, 10, 40, .15], gors: [6, 28, 22, 56, .2], vink: [10, 33, 18, 52, .35], mus: [12, 35, 20, 50, .4], mees: [8, 34, 4, 46, .4], staartmees: [8, 30, 6, 48, .45], haan: [6, 30, 0, 36, .3],
  zanger: [8, 34, 8, 46, .15], vlieg: [40, 60, 50, 68, .15], tapuit: [22, 60, 42, 66, .08], start: [22, 52, 38, 62, .1], roodb: [12, 46, 22, 50, .35], hegge: [2, 24, 12, 36, .25], winterk: [6, 30, 12, 42, .35], lijster: [6, 52, 22, 62, .2], spreeuw: [12, 42, 28, 60, .2],
  kraai: [10, 36, 16, 50, .1], ekster: [10, 34, 16, 48, .1], duif: [8, 27, 14, 42, .35], klauw: [30, 54, 36, 64, .15], zwaluw: [12, 32, 36, 62, .3], ijsvogel: [40, 58, 42, 62, .2], hop: [6, 28, 14, 40, .1], koekoek: [0, 18, 0, 24, .1], bijeneter: [34, 56, 42, 64, .1]
};
const ARCH = { scharrelaar: 'bijeneter', draaihals: 'vink', kruiper: 0, klever: 0, specht: 0 }, SOORT = { heggenmus: 'hegge', alpenheggenmus: 'hegge', goudhaan: 'haan', vuurgoudhaan: 'haan', huismus: 'mus', ringmus: 'mus', baardman: 'mees', 'zwarte-roodstaart': 'start', 'gekraagde-roodstaart': 'start', blauwstaart: 'start', halsbandparkiet: 'bijeneter', wielewaal: 'spreeuw', 'grote-karekiet': 'zanger' };
const klas = m => { if (m.zhK !== undefined) return m.zhK; const s = m.kit.sp, k = SOORT[s.id] ?? (/vliegenvanger/.test(s.id) ? 'vlieg' : /gors$/.test(s.id) ? 'gors' : ARCH[s.arch] ?? s.arch); return m.zhK = KL[k] ?? null; };
/** heeft deze vogel een eigen zithouding? dan hoeft fier.js hem niet op te richten */
export const eigen = m => !!klas(m);
let koud = 0; export const weer = k => koud = k; // hoe koud het is (0…1): dan zitten er meer vogels bol
// de punt van de staart (of van de vleugels) ten opzichte van de heup, om te weten hoe steil een vogel op de grond kan staan
function punt(k) { if (k.zhP) return k.zhP; const p = k.zit.attributes.position.array; let x = 9, y = 0; for (let i = 0; i < p.length; i += 3) if (p[i] < x) { x = p[i]; y = p[i + 1]; } const [sx, sy] = k.stp, c = Math.cos(k.hel), s = Math.sin(k.hel); if (x > sx - k.tl * .55) { x = sx - k.tl * c; y = sy - k.tl * s; } return k.zhP = [x, y]; }
function vrij(k, d) { const [px, py] = punt(k), [hx, hy] = k.heup[0], [sx, sy] = k.stp, y = (a, e) => { const c = Math.cos(e), s = Math.sin(e), X = sx + (px - sx) * c + (py - sy) * s - hx, Y = sy - (px - sx) * s + (py - sy) * c - hy; return hy + X * Math.sin(a) + Y * Math.cos(a); }, G = k.voet + .03; let e = 0; while (y(d, e) < G && e < .3) e += .03; while (d > 0 && y(d, e) < G) d -= .03; return [Math.max(0, d), e]; }
function weg(m) { m.zhA = 0; m.zhU = undefined; m.zhR = 0; m.kantel.position.y = 0; if (m.h !== 'stam') m.kantel.position.x = 0; }
const VLOER = new Set(['grond', 'oever', 'slik', 'water', 'vloedlijn', 'rots']);
/** zit hij op een paal, dak of draad? dan mag zijn staart naar beneden hangen */
export const plek = v => { v.m.zhH = !VLOER.has(v.plek?.soort) && !v.naar; };
/** na nekstand: kantelt het lijf om de heup, bolt of strekt de vogel, en houdt de kop waterpas */
export function stand(m, B, rust, dt, zit) {
  const K = klas(m); if (!K) return; const op = m.h === 'tak' || m.h === 'stengel' || m.h === 'grond' && m.zhH; if (!zit || !op && m.h !== 'grond') { if (m.zhA) weg(m); return; }
  const k = m.kit, klein = k.sp.cm < 25, sl = m.slaap > .3, laag = m.liep > 0 || m.buk > .05, wakker = m.opDoel > .1 || m.fierDoel > .9, zingt = m.bek > .12; if (m.liep > 0 && !m.fierAan) m.liep = Math.max(0, m.liep - dt);
  // om de paar tellen een andere houding
  if ((m.zhT = (m.zhT ?? 0) - dt) < 0) { m.zhT = rnd(3, 13) * (klein ? .8 : 1.4); m.zhI ??= rnd(-.14, .14); const q = Math.random(), bol = Math.random() < Math.min(.85, K[4] * (1 + 1.6 * koud)); m.zhu = cl((q < .3 ? rnd(.72, 1) : q < .58 ? rnd(0, .28) : rnd(.2, .8)) + m.zhI); m.zhr = bol ? rnd(.55, 1) : rnd(-.1, .3 + .3 * koud); if (bol) { m.zhu = rnd(.3, .62); m.zhT *= 1.6; } }
  const W = m.zhVast, u = W ? W[0] : sl ? .5 : zingt || wakker ? .95 : laag ? .12 : op ? m.zhu : m.zhu * .9, r = W ? W[1] : sl ? 1 : zingt || wakker ? -.45 : laag ? 0 : m.zhr, nu = m.zhU === undefined, f = nu ? 1 : Math.min(1, dt * (wakker || laag ? 9 : klein ? 4.5 : 2.4));
  const a = m.zhU = nu ? u : m.zhU + (u - m.zhU) * f, b = m.zhR = nu ? r : m.zhR + (r - m.zhR) * f * .6; m.zhA = 1;
  const lo = op ? K[2] : K[0], hi = op ? K[3] : K[1], basis = m.basis; let d = (lo + (hi - lo) * a - k.ar.hel) * R - basis; // zoveel wijkt hij af van hoe hij getekend is
  let op_ = 0; if (!op && d > 0) { [d, op_] = vrij(k, d); if (op_ && B[5]) B[5].rotation.z -= op_; } // op de grond blijft de staart vrij: eerst wipt hij wat op, dan gaat het lijf minder steil
  // om de heup kantelen, en bol door de poten zakken
  const hoek = basis + d - k.buk * m.buk, H = k.heup[0], c = Math.cos(hoek - basis), s = Math.sin(hoek - basis), rnd_ = Math.max(0, b), zak = rnd_ * k.been * .45; m.kantel.rotation.z = hoek; const hx = H[0], hy = H[1], c0 = Math.cos(basis), s0 = Math.sin(basis), X = hx * c0 - hy * s0, Y = hx * s0 + hy * c0; m.kantel.position.x = X - (X * c - Y * s); m.kantel.position.y = Y - (X * s + Y * c) - zak;
  if (!sl) { B[1].rotation.z -= d * .1; B[2].rotation.z -= d * .22; B[3].rotation.z -= d * .62; } m.mZit.scale.x *= 1 - .05 * b; m.mZit.scale.y *= 1 + (b > 0 ? .15 : .06) * b; m.mZit.scale.z *= 1 + (b > 0 ? .2 : .09) * b;
  const L = sl ? 0 : b > 0 ? -.5 * b : -.22 * b; for (const i of [2, 3]) { B[i].position.x += rust[i].x * L * .55; B[i].position.y += rust[i].y * L; } // ineengedoken of juist langgerekt
}
