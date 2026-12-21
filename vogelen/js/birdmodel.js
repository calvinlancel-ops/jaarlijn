// Bouwt per soort een 3D-vogel: een lijf langs 9 stations, met een geschilderde textuur-atlas.
import * as THREE from '../vendor/three.module.min.js';

// Stations: [x vooruit, y omhoog, straal]
const Z = [[.385,.185,.022],[.355,.195,.068],[.30,.205,.10],[.225,.175,.103],[.165,.115,.112],[.08,.05,.145],[-.04,0,.152],[-.17,-.03,.10],[-.27,-.045,.042]];
const kop = (p, f) => p.map((q, i) => i < 4 ? [q[0], q[1], q[2] * f] : q);
const UIL = [[.02,.475,.02],[.03,.445,.095],[.035,.36,.158],[.03,.26,.156],[.01,.17,.148],[-.005,.05,.168],[-.04,-.09,.152],[-.08,-.21,.1],[-.12,-.31,.05]];
const UILVLUCHT = [[.2,.15,.02],[.205,.13,.085],[.2,.055,.145],[.165,-.015,.142],[.1,-.03,.138],[0,-.02,.15],[-.13,0,.135],[-.25,.01,.09],[-.35,.015,.05]];
const SPECHT = [[.16,.40,.02],[.14,.405,.055],[.09,.41,.082],[.02,.385,.082],[-.015,.29,.08],[-.02,.16,.112],[-.03,0,.12],[-.04,-.16,.08],[-.05,-.27,.04]];
const ARCH = {
  zang:   { p: Z, been: .11, staart: [.29, .07], span: 1.55, koorde: .27, punt: .3, zit: 13 },
  duif:   { p: kop(Z, .66), been: .08, staart: [.3, .11], span: 1.75, koorde: .25, punt: .18, zit: 10 },
  kraai:  { p: kop(Z, .86), been: .13, staart: [.33, .1], span: 1.95, koorde: .32, punt: .45, zit: 12, vingers: 1 },
  zwaluw: { p: kop(Z.map(q => [q[0], q[1] * .7, q[2] * .8]), 1.05), been: .03, staart: [.3, .08], span: 2.1, koorde: .19, punt: .06, zit: 14 },
  ijsvogel:{ p: kop(Z.map(q => [q[0] * .9, q[1], q[2]]), 1.18), been: .04, staart: [.14, .06], span: 1.5, koorde: .26, punt: .3, zit: 42 },
  hoen:   { p: kop([[.40,.30,.02],[.375,.305,.05],[.33,.31,.07],[.27,.28,.07],[.22,.17,.075],[.13,.05,.14],[0,0,.18],[-.16,0,.13],[-.28,.02,.05]], .82), been: .13, staart: [.2, .09], span: 1.5, koorde: .28, punt: .5, zit: 4 },
  eend:   { p: [[.41,.245,.03],[.38,.255,.062],[.325,.262,.077],[.265,.235,.072],[.23,.14,.068],[.14,.03,.128],[-.04,0,.165],[-.24,.02,.118],[-.37,.055,.04]], been: .09, staart: [.12, .08], span: 1.55, koorde: .17, punt: .15, zit: 0, breed: 1.15, water: .4 },
  gans:   { p: [[.445,.41,.024],[.42,.417,.045],[.375,.422,.055],[.325,.39,.049],[.285,.24,.046],[.2,.06,.112],[0,0,.162],[-.22,.02,.112],[-.36,.05,.04]], been: .14, staart: [.12, .1], span: 2.05, koorde: .22, punt: .25, zit: 0, breed: 1.1, water: .35 },
  zwaan:  { p: [[.42,.50,.022],[.40,.51,.035],[.365,.515,.043],[.315,.475,.036],[.30,.25,.034],[.225,.05,.1],[0,0,.165],[-.24,.03,.12],[-.38,.08,.035]], been: .07, staart: [.1, .09], span: 1.6, koorde: .2, punt: .3, zit: 0, breed: 1.1, water: .35 },
  fuut:   { p: [[.38,.40,.018],[.36,.405,.042],[.315,.41,.056],[.265,.375,.05],[.245,.2,.042],[.17,.02,.095],[-.04,-.02,.14],[-.25,-.01,.105],[-.38,.02,.04]], been: .03, staart: [.03, .05], span: 1.55, koorde: .15, punt: .25, zit: 0, breed: 1.1, water: .5 },
  rail:   { p: [[.38,.22,.03],[.355,.225,.055],[.305,.23,.072],[.245,.195,.07],[.2,.12,.082],[.11,.03,.14],[-.05,0,.17],[-.23,0,.12],[-.35,.02,.045]], been: .17, staart: [.09, .06], span: 1.4, koorde: .23, punt: .5, zit: 0, water: .4 },
  stelt:  { p: [[.30,.25,.018],[.275,.256,.046],[.235,.26,.061],[.185,.23,.057],[.15,.155,.058],[.08,.055,.11],[-.05,0,.12],[-.2,-.015,.078],[-.3,-.015,.032]], been: .28, staart: [.13, .08], span: 1.85, koorde: .2, punt: .1, zit: 6 },
  meeuw:  { p: [[.36,.165,.022],[.335,.17,.045],[.295,.175,.062],[.24,.15,.06],[.2,.1,.07],[.11,.025,.108],[-.04,0,.118],[-.2,.005,.075],[-.3,.015,.032]], been: .13, staart: [.17, .09], span: 2.35, koorde: .19, punt: .08, zit: 2, vleugel: 1.25, water: .3 },
  stern:  { p: [[.33,.13,.018],[.305,.135,.042],[.26,.14,.055],[.2,.115,.053],[.16,.07,.06],[.08,.015,.085],[-.05,0,.092],[-.18,.005,.06],[-.27,.012,.028]], been: .06, staart: [.32, .08], span: 2.3, koorde: .16, punt: .04, zit: 0, vleugel: 1.3, water: .3 },
  reiger: { p: [[.35,.55,.014],[.325,.556,.03],[.28,.56,.038],[.225,.52,.032],[.235,.31,.029],[.15,.11,.066],[-.02,0,.112],[-.18,-.07,.078],[-.28,-.11,.034]], been: .42, staart: [.1, .08], span: 1.95, koorde: .3, punt: .5, zit: 0, vingers: 1, sleep: 1 },
  aalscholver: { p: [[.27,.50,.02],[.245,.505,.036],[.20,.51,.045],[.15,.47,.04],[.14,.30,.04],[.1,.1,.09],[-.02,-.05,.115],[-.15,-.17,.08],[-.23,-.24,.036]], been: .09, staart: [.2, .08], span: 1.65, koorde: .22, punt: .4, zit: 0, water: .2 },
  roof:   { p: [[.165,.325,.022],[.15,.34,.055],[.10,.355,.082],[.035,.33,.09],[.005,.24,.105],[-.01,.12,.148],[-.05,-.03,.146],[-.11,-.18,.095],[-.15,-.28,.045]], been: .1, staart: [.3, .1], span: 2.4, koorde: .3, punt: .4, zit: -16, vingers: 1 },
  uil:    { p: UIL, been: .04, staart: [.2, .1], span: 2.4, koorde: .34, punt: .55, zit: 0, oogvoor: 1 },
  specht: { p: SPECHT, been: .05, staart: [.24, .055], span: 1.6, koorde: .28, punt: .45, zit: 0 },
};

// ───── kleine meetkundehulp ─────
class Geo {
  constructor() { this.p = []; this.u = []; this.i = []; }
  // rooster van nu×nv punten; f(a,b) → [x,y,z,u,v]
  grid(nu, nv, f, flip = false) {
    const o = this.p.length / 3;
    for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) { const q = f(i / nu, j / nv); this.p.push(q[0], q[1], q[2]); this.u.push(q[3], q[4]); }
    for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) {
      const a = o + i * (nv + 1) + j, b = a + 1, c = a + nv + 1, d = c + 1;
      flip ? this.i.push(a, b, c, b, d, c) : this.i.push(a, c, b, b, c, d);
    }
  }
  tube(pts, uv, seg = 6) { // pts: [x,y,z,r]
    this.grid(pts.length - 1, seg, (a, b) => {
      const k = Math.round(a * (pts.length - 1)), P = pts[k], Q = pts[Math.min(k + 1, pts.length - 1)], R = pts[Math.max(k - 1, 0)];
      const t = new THREE.Vector3(Q[0] - R[0], Q[1] - R[1], Q[2] - R[2]).normalize();
      const n1 = new THREE.Vector3(0, 0, 1); if (Math.abs(t.z) > .8) n1.set(1, 0, 0);
      const e1 = n1.clone().cross(t).normalize(), e2 = t.clone().cross(e1), h = b * Math.PI * 2;
      const w = P[4] ?? 1; // verbreding in z
      return [P[0] + (e1.x * Math.cos(h) + e2.x * Math.sin(h)) * P[3], P[1] + (e1.y * Math.cos(h) + e2.y * Math.sin(h)) * P[3], P[2] + (e1.z * Math.cos(h) + e2.z * Math.sin(h)) * P[3] * w, ...uv(a, b)];
    }, true);
  }
  ball(x, y, z, r, uv, sx = 1) { this.grid(8, 10, (a, b) => { const t = a * Math.PI, h = b * Math.PI * 2; return [x + Math.sin(t) * Math.cos(h) * r * sx, y + Math.cos(t) * r, z + Math.sin(t) * Math.sin(h) * r, ...uv]; }, true); }
  build() {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(this.u, 2));
    g.setIndex(this.i); g.computeVertexNormals(); return g;
  }
}

const cr = (a, b, c, d, t) => .5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t);
function spineAt(P, s) {
  s = Math.max(0, Math.min(P.length - 1.0001, s)); const i = Math.floor(s), t = s - i, g = k => P[Math.max(0, Math.min(P.length - 1, k))];
  return [0, 1, 2].map(k => cr(g(i - 1)[k], g(i)[k], g(i + 1)[k], g(i + 2)[k], t));
}
function frame(P, s) {
  const q = spineAt(P, s), a = spineAt(P, s - .12), b = spineAt(P, s + .12);
  let tx = b[0] - a[0], ty = b[1] - a[1]; const l = Math.hypot(tx, ty) || 1; tx /= l; ty /= l;
  return { x: q[0], y: q[1], r: Math.max(q[2], .004), tx, ty, nx: ty, ny: -tx };
}
// punt op het lijf: station s, hoogte v (0 onder, 1 boven), kant ±1
function skin(P, s, v, side, breed = 1, f = 1) {
  const F = frame(P, s), h = v * Math.PI, c = -Math.cos(h) * F.r * f, z = Math.sin(h) * F.r * f * breed * side;
  return [F.x + F.nx * c, F.y + F.ny * c, z];
}
function straighten(P, sleep) { // vliegend lijf: ruggengraat gestrekt
  const out = []; let x = 0; const y = [0, .01, .012, .008, 0, -.005, 0, .01, .015];
  for (let i = 0; i < P.length; i++) {
    if (i) { let d = Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); if (sleep && (i === 4 || i === 5)) d *= sleep; x -= d; }
    out.push([x, y[i], P[i][2]]);
  }
  const m = (out[5][0] + out[6][0]) / 2; return out.map(q => [q[0] - m, q[1], q[2]]);
}

// ───── schilderen ─────
const A = 512, hex = c => '#' + c;
const REG = { lijf: [0, 0, 512, 256, 8], vleugel: [0, 256, 256, 128, 1], boven: [256, 256, 256, 128, 1], onder: [0, 384, 256, 128, 1], staart: [384, 384, 128, 128, 1] };
const uvR = (n, u, v) => { const [x, y, w, h] = REG[n]; return [(x + 1 + Math.min(1, Math.max(0, u)) * (w - 2)) / A, 1 - (y + 1 + (1 - Math.min(1, Math.max(0, v))) * (h - 2)) / A]; };
const VAK = { snavel: [256, 384, 128, 32], poot: [256, 416, 32, 32], oog: [288, 416, 32, 32], iris: [320, 416, 32, 32], kuif: [352, 416, 32, 32], glans: [256, 448, 32, 32], tak: [288, 448, 32, 32], knob: [320, 448, 32, 32], mond: [352, 448, 32, 32] };
const uvV = (n, u = .5) => { const [x, y, w, h] = VAK[n]; return [(x + 4 + u * (w - 8)) / A, 1 - (y + h / 2) / A]; };

function rng(seed) { let a = 0; for (const c of seed) a = (a * 31 + c.charCodeAt(0)) | 0; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

function paint(ctx, reg, marks, R) {
  if (!marks) return;
  const [X, Y, W, H, U] = REG[reg]; ctx.save(); ctx.beginPath(); ctx.rect(X, Y, W, H); ctx.clip();
  const x = s => X + s / U * W, y = v => Y + (1 - v) * H;
  for (const m of marks.split(';')) {
    const t = m.trim().split(/\s+/); if (t.length < 3) continue; const n = t.slice(1).map(Number);
    if (t[0] === 'e') { ctx.fillStyle = hex(t[5]); ctx.beginPath(); ctx.ellipse(x(n[0]), y(n[1]), n[2] / U * W, n[3] * H, 0, 0, 7); ctx.fill(); continue; }
    if (t[0] === 'l') { ctx.strokeStyle = hex(t[6]); ctx.lineWidth = n[4] * H; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x(n[0]), y(n[1])); ctx.lineTo(x(n[2]), y(n[3])); ctx.stroke(); continue; }
    const c = hex(t[5]), k = n[5] || 10, x0 = x(n[0]), x1 = x(n[1]), y0 = y(n[3]), y1 = y(n[2]), w = x1 - x0, h = y1 - y0;
    ctx.fillStyle = c; ctx.strokeStyle = c;
    if (t[0] === 'r') { // vlak met licht rafelige rand
      ctx.beginPath(); const e = Math.min(5, w * .08), st = 14;
      for (let i = 0; i <= st; i++) ctx.lineTo(x0 + w * i / st, y0 + (y0 <= Y + 1 ? 0 : (R() - .5) * 5));
      for (let i = 0; i <= st; i++) ctx.lineTo(x1 + (n[1] >= U ? 0 : (R() - .5) * e), y0 + h * i / st);
      for (let i = st; i >= 0; i--) ctx.lineTo(x0 + w * i / st, y1 + (y1 >= Y + H - 1 ? 0 : (R() - .5) * 5));
      for (let i = st; i >= 0; i--) ctx.lineTo(x0 + (n[0] <= 0 ? 0 : (R() - .5) * e), y0 + h * i / st);
      ctx.fill();
    } else if (t[0] === 's') { // lengtestrepen
      for (let i = 0; i < k * 2.2; i++) { const L = w * (.12 + R() * .16), a = x0 + R() * (w - L), b = y0 + h * ((i % k + .5) / k); ctx.lineWidth = 1.6 + R() * 2; ctx.beginPath(); ctx.moveTo(a, b); ctx.lineTo(a + L, b + (R() - .5) * 3); ctx.stroke(); }
    } else if (t[0] === 'b') { // dwarsbanden
      for (let i = 0; i < k; i++) { const a = x0 + w * (i + .5) / k; ctx.lineWidth = Math.max(1.5, w / k * .4); ctx.beginPath(); ctx.moveTo(a + (R() - .5) * 3, y0); ctx.quadraticCurveTo(a + 4, y0 + h / 2, a + (R() - .5) * 3, y1); ctx.stroke(); }
    } else if (t[0] === 'd') { // stippen
      for (let i = 0; i < k; i++) { const s = 1.6 + R() * 2.2; ctx.beginPath(); ctx.ellipse(x0 + R() * w, y0 + R() * h, s * 1.3, s, 0, 0, 7); ctx.fill(); }
    }
  }
  ctx.restore();
}
function feathers(ctx, reg, R, a = .07) { // fijne veerstructuur
  const [X, Y, W, H] = REG[reg]; ctx.save(); ctx.beginPath(); ctx.rect(X, Y, W, H); ctx.clip();
  for (let i = 0; i < W * H / 70; i++) { ctx.strokeStyle = R() < .5 ? `rgba(0,0,0,${a})` : `rgba(255,255,255,${a})`; ctx.lineWidth = 1; const x = X + R() * W, y = Y + R() * H, l = 4 + R() * 8; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + l, y + (R() - .5) * 2); ctx.stroke(); }
  ctx.restore();
}
function atlas(sp) {
  const L = sp.look, R = rng(sp.id), c = document.createElement('canvas'); c.width = c.height = A; const x = c.getContext('2d');
  const fill = (r, col) => { x.fillStyle = hex(col); x.fillRect(r[0], r[1], r[2], r[3]); };
  // lijf
  fill(REG.lijf, L.b); const vb = L.vb ?? .45; paint(x, 'lijf', `r 0 8 0 ${vb} ${L.u}`, R);
  const g = x.createLinearGradient(0, 256 * (1 - vb) - 16, 0, 256 * (1 - vb) + 16); // zachte overgang
  g.addColorStop(0, hex(L.b)); g.addColorStop(1, hex(L.u)); x.fillStyle = g; x.fillRect(0, 256 * (1 - vb) - 16, 512, 32);
  feathers(x, 'lijf', R); paint(x, 'lijf', sp.arch === 'uil' ? L.m.replace(/r 0 1\.\d+ 0 1 (\w+)/, `e 1.95 0 1.12 .43 ${L.rand ?? '4a3018'};e 1.95 0 1.02 .39 $1`) : L.m, R); feathers(x, 'lijf', R, .035);
  // gevouwen vleugel, met pennen
  fill(REG.vleugel, L.w ?? L.b); paint(x, 'vleugel', L.wm, R); pens(x, REG.vleugel);
  const [fb, fo, fp] = (L.fly ?? `${L.w ?? L.b} ${L.u} 3a3632`).split(' ');
  fill(REG.boven, fb); paint(x, 'boven', `r .66 1 0 1 ${fp}`, R); paint(x, 'boven', L.fm, R); pens(x, REG.boven, 1);
  fill(REG.onder, fo); paint(x, 'onder', `r .86 1 0 1 ${fp};r .5 1 0 .16 ${fp}`, R); paint(x, 'onder', L.fu, R); pens(x, REG.onder, 1);
  // staart: s = lengte, v = 0 rand … 1 midden
  fill(REG.staart, L.t ?? L.b); paint(x, 'staart', L.tm, R); if (L.tt) paint(x, 'staart', `r .7 1 0 1 ${L.tt}`, R); if (L.to) paint(x, 'staart', `r .1 1 0 .2 ${L.to}`, R); if (L.tb) paint(x, 'staart', `r 0 .5 0 .8 ${L.tb}`, R); pens(x, REG.staart, 0, 1);
  // losse vlakjes
  const [s1, s2] = (L.bill?.[2] ?? '333').split('/'), sn = VAK.snavel; const gg = x.createLinearGradient(sn[0], 0, sn[0] + sn[2], 0);
  gg.addColorStop(0, hex(s1)); gg.addColorStop(.55, hex(s1)); gg.addColorStop(.72, hex(s2 ?? s1)); gg.addColorStop(1, hex(s2 ?? s1)); x.fillStyle = gg; x.fillRect(...sn);
  fill(VAK.poot, L.leg?.[1] ?? '6a5a4c'); fill(VAK.oog, '0a0908'); fill(VAK.iris, L.eye ?? L.oogring ?? '1c1410'); fill(VAK.kuif, L.k?.[2] ?? L.b); fill(VAK.glans, 'ffffff'); fill(VAK.tak, '5a4634'); fill(VAK.knob, L.knob ?? '111');
  return c;
}
function pens(x, [X, Y, W, H], vlieg = 0, staart = 0) {
  x.save(); x.beginPath(); x.rect(X, Y, W, H); x.clip(); x.lineWidth = 1.3;
  const n = staart ? 6 : vlieg ? 20 : 9;
  for (let i = 1; i < n; i++) {
    for (const [d, col] of [[0, 'rgba(0,0,0,.28)'], [1.3, 'rgba(255,255,255,.13)']]) {
      x.strokeStyle = col; x.beginPath();
      if (vlieg) { const a = X + W * i / n; x.moveTo(a + d - 8, Y + H * .42); x.lineTo(a + d, Y + H); }
      else { const b = Y + H * i / n; x.moveTo(X + W * (staart ? 0 : .22), b + d); x.lineTo(X + W, b + d); }
      x.stroke();
    }
  }
  if (!staart && !vlieg) for (let r = 0; r < 3; r++) for (let i = 0; i < 12; i++) { x.strokeStyle = 'rgba(0,0,0,.16)'; x.beginPath(); x.arc(X + W * (.06 + r * .13), Y + H * (i + .5) / 12, H / 24, -1.4, 1.4); x.stroke(); }
  x.restore();
}

// ───── onderdelen ─────
function body(G, P, breed) {
  const M = 26, N = 44;
  G.grid(N, M, (a, b) => {
    const s = a * 8, v = b <= .5 ? b * 2 : 2 - b * 2, side = b <= .5 ? 1 : -1, br = s > 4.5 ? breed : 1;
    return [...skin(P, s, v, side, 1 + (br - 1) * Math.min(1, (s - 4.5) / 1)), ...uvR('lijf', a, v)];
  }, true);
  const F = frame(P, 0); // kapje voorop
  G.grid(1, M, (a, b) => { const v = b <= .5 ? b * 2 : 2 - b * 2, q = skin(P, 0, v, b <= .5 ? 1 : -1); return a === 0 ? [F.x + F.r * .25, F.y, 0, ...uvR('lijf', 0, v)] : [...q, ...uvR('lijf', .02, v)]; }, true);
}
function foldedWing(G, P, ar, L) {
  const end = 8 + ((ar.vleugel ?? 1) - .82) * 4, st = 4.9, breed = ar.breed ?? 1;
  for (const side of [1, -1]) G.grid(16, 8, (a, b) => {
    const s = st + a * (end - st), vorm = Math.pow(Math.sin(Math.PI * Math.min(1, .1 + .9 * Math.pow(a, .75))), .55) * (1 - a * .3), mid = .6 + a * .12, half = .25 * vorm;
    const v = mid + (b * 2 - 1) * half, rand = Math.max(Math.abs(b * 2 - 1), a < .12 ? 1 - a / .12 : 0), f = 1.13 - .16 * rand ** 3;
    let q; if (s <= 7.6) q = skin(P, s, v, side, breed, f);
    else { const F = frame(P, 7.6), e = (s - 7.6) * .1, r = F.r * f * (1 - Math.min(.55, e * 1.6)), h = v * Math.PI, c = -Math.cos(h) * r; q = [F.x + F.tx * e + F.nx * c, F.y + F.ty * e + F.ny * c, Math.sin(h) * r * breed * side]; }
    return [...q, ...uvR('vleugel', a, b)];
  }, side > 0);
}
function tail(G, P, len, w, L, dx = null) {
  const F = frame(P, 7.6), tx = dx ? dx[0] : F.tx, ty = dx ? dx[1] : F.ty, nx = ty, ny = -tx, vork = L.vork ?? 0;
  const f = (hoog) => (a, b) => {
    const z = b * 2 - 1, W = (.03 + (w - .03) * Math.min(1, a * 1.6)) * (len > .45 && !vork ? 1 - a * .55 : 1);
    const l = len * a * (vork ? 1 - vork * .5 * (1 - Math.abs(z) ** 1.5) * (vork > 1 ? 1.2 : 1) : 1 - .1 * z * z), y = hoog - Math.abs(z) * .012, WW = vork > 1 ? W * (1 - .75 * a) + Math.abs(z) * a * .05 : W;
    return [F.x + tx * l + nx * y, F.y + ty * l + ny * y, z * WW, ...uvR('staart', a, 1 - Math.abs(z))];
  };
  const wip = L.wip;
  if (wip) { const h = 1.1, t2 = [tx * Math.cos(h) - -ty * -Math.sin(h), Math.sin(h)]; if (!dx) return tail(G, P, len, w, { ...L, wip: 0 }, t2); }
  G.grid(6, 8, f(.003), false); G.grid(6, 8, f(-.001), true);
}
function head(G, P, ar, L) {
  let F = frame(P, 0); if (ar.oogvoor) { const q = skin(P, 2.15, 0, 1); F = { x: q[0], y: q[1] + .012, r: .02 }; } const [bl, bt, , bc = 0, vorm] = L.bill ?? [.06, .03, '333'];
  // snavel
  const x0 = F.x - .012, y0 = F.y - .004, down = ar === ARCH.reiger || ar === ARCH.aalscholver ? -.12 : -.06;
  const pts = []; for (let i = 0; i <= 9; i++) {
    const t = i / 9; let r = bt * .62 * (1 - t) ** .8 + .0025, w = .8;
    if (vorm === 'plat') { r = bt * .5 * (1 - t * .75); w = 1 + t * 1.6; } if (vorm === 'lepel') { r = bt * (.5 - t * .33); w = 1 + (t > .6 ? (t - .6) * 11 : t * .7); if (i === 9) w = 1.5; }
    pts.push([x0 + bl * t, y0 + bl * t * down + bc * bl * t * t * .75, 0, r, w]);
  }
  G.tube(pts, a => uvV('snavel', a), 8);
  if (L.knob) G.ball(x0 + bl * .15, y0 + bt * .5, 0, bt * .42, uvV('knob'));
  // ogen
  const hr = frame(P, 1.8).r, groot = L.kopgroot || ar.oogvoor ? 1.5 : 1;
  for (const side of [1, -1]) {
    let q, d; const r = hr * (ar.oogvoor ? .21 : .155) * (hr < .05 ? 1.15 : 1) * (L.kopgroot ? 1.5 : 1);
    if (ar.oogvoor) { q = skin(P, 1.8, .21, side, 1, .9); d = [.86, .02, side * .5]; }
    else { q = skin(P, 1.45, .6, side, 1, .93); d = [.28, .12, side * .95]; }
    G.ball(q[0], q[1], q[2], r * 1.22, uvV('iris'));
    G.ball(q[0] + d[0] * r * .42, q[1] + d[1] * r * .42, q[2] + d[2] * r * .42, r * (ar.oogvoor && L.eye !== '0c0a08' ? .92 : 1.0), uvV('oog'));
    G.ball(q[0] + d[0] * r * 1.2 + r * .2, q[1] + d[1] * r * 1.2 + r * .5, q[2] + d[2] * r * 1.2, r * .24, uvV('glans'));
  }
  // kuif of oorpluimen
  if (L.k) {
    const [t, l] = L.k, uv = () => uvV('kuif'), B = (s, v, side = 1) => skin(P, s, v, side, 1, .85);
    if (t === 'kuif') { const b = B(2.9, 1); G.tube([[b[0] + .03, b[1], 0, hr * .5], [b[0] - l * .4, b[1] - l * .08, 0, hr * .3], [b[0] - l, b[1] - l * .4, 0, .003]], uv); }
    if (t === 'op') { const b = B(2.3, 1); G.tube([[b[0] + .03, b[1] - .01, 0, hr * .45], [b[0] - l * .5, b[1] + l * .32, 0, hr * .2], [b[0] - l * .95, b[1] + l * .95, 0, .003]], uv); }
    if (t === 'oor') for (const s of [1, -1]) { const b = B(ar.oogvoor ? .95 : 2.7, ar.oogvoor ? .5 : .82, s); G.tube([[b[0], b[1] - .015, b[2], hr * .22], [b[0] - l * .12, b[1] + l * .55, b[2] + s * l * .12, hr * .15], [b[0] - l * .2, b[1] + l, b[2] + s * l * .22, .003]], uv); }
    if (t === 'waaier') for (let i = 0; i < 7; i++) { const h = .5 + i * .33, b = B(1.2 + i * .28, 1); G.tube([[b[0], b[1] - .01, 0, .018], [b[0] + Math.cos(h) * l * .8, b[1] + Math.sin(h) * l * .8, 0, .016], [b[0] + Math.cos(h) * l, b[1] + Math.sin(h) * l, 0, .008]], a => a > .7 ? uvV('oog') : uvV('kuif')); }
  }
}
function legs(G, P, ar, L, len) {
  const F = frame(P, ar === ARCH.roof || ar === ARCH.uil ? 6.8 : 6.1), y0 = F.y - F.r * .75, yb = Math.min(...[5, 6, 7].map(s => { const q = frame(P, s); return q.y - q.r; })) - len;
  const r = Math.max(.007, .016 - len * .015) * (ar === ARCH.roof || ar === ARCH.uil ? 1.15 : 1), uv = () => uvV('poot');
  for (const s of [1, -1]) {
    const z = s * F.r * .42, kx = F.x - len * .12, ky = yb + len * .5;
    G.tube([[F.x, y0, z, r * 2.2], [F.x - .005, yb + len * .92, z, r * 1.5], [kx, ky, z, r * 1.1], [F.x + .005, yb + .008, z, r]], uv, 5);
    for (const h of [-.5, 0, .5, Math.PI]) { const l = h > 3 ? .028 : .055 + len * .06; G.tube([[F.x, yb + .008, z, r * .9], [F.x + Math.cos(h) * l, yb + .004, z + Math.sin(h) * l, r * .5]], uv, 4); }
  }
  return yb;
}
// Vliegvleugel: binnen- of buitenhelft (deel 0/1), kant ±1
function flyWing(half, side, ar, L) {
  const G = new Geo(), breed = L.breed ?? 1, S = half * .46, c0 = ar.koorde * breed, punt = L.spits ?? ar.punt;
  const vorm = p => { // p 0..1 over de hele vleugel → voorrand x, koorde
    const lead = c0 * (.42 + .22 * Math.sin(Math.min(1, p / .85) * Math.PI) - (punt < .2 ? .85 : .35) * Math.max(0, p - .5) ** 1.4 * 2);
    const k = c0 * (p < .45 ? 1 - p * .12 : (.946 * (1 - ((p - .45) / .55) ** (punt > .35 ? 3.2 : 1.35) * (1 - punt)))); return [lead, k * (p > .985 ? .75 : 1)];
  };
  return [0, 1].map(deel => {
    const g = new Geo(), N = deel ? 20 : 8;
    const f = (hoog, reg) => (a, b) => {
      const p = deel * .46 + a * (deel ? .54 : .46), [le, k] = vorm(p); let ko = k;
      if (ar.vingers && deel && a > .35 && b > .5) { const t = (a - .35) / .65 * 5; ko *= 1 - .42 * Math.abs(Math.sin(t * Math.PI)) ** 1.5 * (b - .5) * 2 * a; }
      return [le - ko * b, hoog - (b - .35) ** 2 * c0 * .22, side * (p - deel * .46) * half, ...uvR(reg, p, 1 - b)];
    };
    g.grid(N, 6, f(.006, 'boven'), side > 0); g.grid(N, 6, f(-.004, 'onder'), side < 0);
    return g.build();
  });
}

const cache = new Map();
export const maat = cm => 1.42 * Math.pow(cm / 100, .8); // kleine vogels iets vergroot, voor de speelbaarheid

export function birdKit(sp) {
  let k = cache.get(sp.id); if (k) return k;
  const L = sp.look, ar = ARCH[sp.arch] ?? ARCH.zang; let P = ar.p; if (L.kop) P = kop(P, L.kop); if (L.dik) P = P.map((q, i) => [q[0], q[1], q[2] * (i > 3 && i < 8 ? L.dik : L.dik > 1 ? 1 : 1)]);
  if (L.rechtnek) P = P.map((q, i) => i === 4 ? [q[0] - .03, q[1], q[2]] : i < 4 ? [q[0] - .03, q[1], q[2]] : q);
  const breed = ar.breed ?? 1, [tl, tw] = L.tail ?? ar.staart, been = L.leg?.[0] ?? ar.been;
  const zit = new Geo(); body(zit, P, breed); foldedWing(zit, P, ar, L); tail(zit, P, tl, tw, L); head(zit, P, ar, L);
  if (L.k?.[0] === 'krul') { const F = frame(P, 7.8); zit.tube([[F.x, F.y + .02, 0, .012], [F.x - .03, F.y + .07, 0, .01], [F.x + .005, F.y + .085, 0, .006]], () => uvV('kuif')); }
  const poot = new Geo(), yb = legs(poot, P, ar, L, been);
  const Q = ar.oogvoor ? UILVLUCHT : straighten(P, ar.sleep && !L.dik ? .35 : ar.sleep ? .95 : 0), vl = new Geo(); body(vl, Q, breed); tail(vl, Q, tl, tw * 1.5, { ...L, wip: 0 }, [-1, 0]); head(vl, Q, ar, L);
  if (been > .24) { const F = frame(Q, 7); for (const s of [1, -1]) vl.tube([[F.x, F.y - F.r * .6, s * .03, .012], [F.x - been * 1.1, F.y - F.r * .6, s * .02, .009]], () => uvV('poot'), 5); }
  const span = (L.span ?? ar.span) / 2;
  const tex = new THREE.CanvasTexture(atlas(sp)); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
  const mat = new THREE.MeshLambertMaterial({ map: tex });
  k = { sp, ar, schaal: maat(sp.cm), zit: zit.build(), poot: poot.build(), vlieg: vl.build(), R: flyWing(span, 1, ar, L), Li: flyWing(span, -1, ar, L), half: span, mat, tex, voet: yb, water: -(ar.water ?? .35) * P[6][2] * 1.05 + P[6][1], schouder: [frame(Q, 5.2).x + .02, frame(Q, 5.4).r * .55, frame(Q, 5.4).r * .5], n: 0 };
  k.zithoek = (L.recht ? 0 : ar.zit) * Math.PI / 180;
  cache.set(sp.id, k); return k;
}
export function dropKit(sp) { const k = cache.get(sp.id); if (!k || k.n > 0) return; for (const g of [k.zit, k.poot, k.vlieg, ...k.R, ...k.Li]) g.dispose(); k.tex.dispose(); k.mat.dispose(); cache.delete(sp.id); }

const HEET = new THREE.MeshBasicMaterial({ color: 0xffffff, fog: false });
const takGeo = new THREE.CylinderGeometry(.5, .8, 1, 5), takMat = new THREE.MeshLambertMaterial({ color: 0x5a4634 }), rietMat = new THREE.MeshLambertMaterial({ color: 0xa8955a });

export class BirdMesh extends THREE.Group {
  constructor(sp) {
    super(); const k = this.kit = birdKit(sp); k.n++;
    this.lijf = new THREE.Group(); this.add(this.lijf); this.lijf.scale.setScalar(k.schaal);
    this.zit = new THREE.Group(); this.kantel = new THREE.Group(); this.zit.add(this.kantel);
    this.kantel.add(this.mZit = new THREE.Mesh(k.zit, k.mat)); this.zit.add(this.mPoot = new THREE.Mesh(k.poot, k.mat));
    this.vl = new THREE.Group(); this.vl.add(new THREE.Mesh(k.vlieg, k.mat)); this.vleugels = [];
    for (const [side, W] of [[1, k.R], [-1, k.Li]]) {
      const s = new THREE.Group(), e = new THREE.Group(); s.position.set(k.schouder[0], k.schouder[1], side * k.schouder[2]);
      s.add(new THREE.Mesh(W[0], k.mat)); e.position.z = side * k.half * .46; e.add(new THREE.Mesh(W[1], k.mat)); s.add(e); this.vl.add(s); this.vleugels.push([s, e, side]);
    }
    this.lijf.add(this.zit, this.vl); this.traverse(o => { if (o.isMesh) o.castShadow = true; });
    this.houding('grond');
  }
  // grond · water · tak · stengel · stam · vlucht
  houding(h) {
    if (this.h === h) return; this.h = h; const k = this.kit, v = h === 'vlucht'; this.vl.visible = v; this.zit.visible = !v; this.mPoot.visible = h !== 'water';
    this.kantel.rotation.z = h === 'water' ? 0 : k.zithoek * (h === 'tak' || h === 'stengel' ? 1.25 : 1); this.zit.rotation.z = h === 'stam' ? .12 : 0;
    this.zit.position.y = v ? 0 : h === 'water' ? -k.water : -k.voet; if (h === 'stam') this.zit.position.y = 0;
    if (this.tak) { this.remove(this.tak); this.tak = null; }
    if (h === 'tak' || h === 'stengel') {
      const m = this.tak = new THREE.Mesh(takGeo, h === 'tak' ? takMat : rietMat), s = k.schaal, d = h === 'tak' ? .06 : .035;
      m.scale.set(d * Math.max(.35, s), h === 'tak' ? .9 : 1.5, d * Math.max(.35, s)); if (h === 'tak') { m.rotation.x = Math.PI / 2 - .12; m.position.y = -.02 * s; } else m.position.y = -.72; this.add(m);
    }
  }
  klap(t, kracht = 1, zweef = 0) { // vleugelslag, fase t
    const a = Math.sin(t) * .75 * kracht + .12 + zweef, b = Math.sin(t - .9) * .55 * kracht - .08 + zweef * .3;
    for (const [s, e, side] of this.vleugels) { s.rotation.x = -side * a; e.rotation.x = -side * b; e.rotation.y = -side * -.1; }
  }
  pik(a) { this.kantel.rotation.z = this.kit.zithoek - a; }
  heet(aan) { this.traverse(o => { if (o.isMesh && o !== this.tak) o.material = aan ? HEET : this.kit.mat; }); }
  weg() { this.removeFromParent(); this.kit.n--; if (!this.kit.n) dropKit(this.kit.sp); }
}

// ───── plaatjes voor de gids ─────
let R2, sc2, cam2, plaat = new Map();
export function plaatje(sp, vlucht = false) {
  const key = sp.id + (vlucht ? '~' : ''); if (plaat.has(key)) return plaat.get(key);
  if (!R2) {
    R2 = new THREE.WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true }); R2.setSize(360, 270, false);
    sc2 = new THREE.Scene(); sc2.add(new THREE.HemisphereLight(0xffffff, 0xb0a890, 2.1)); const d = new THREE.DirectionalLight(0xfff4e0, 2.2); d.position.set(2, 4, 4); sc2.add(d);
    cam2 = new THREE.PerspectiveCamera(18, 4 / 3, .1, 50);
  }
  const m = new BirdMesh(sp); m.lijf.scale.setScalar(1); m.houding(vlucht ? 'vlucht' : m.kit.ar.water && sp.plek.includes('/water') ? 'water' : 'grond');
  if (vlucht) { m.klap(.3, .5); m.rotation.set(.9, .5, 0); } else m.rotation.y = -.42; // schuin van opzij
  sc2.add(m); m.updateMatrixWorld(true); const bx = new THREE.Box3().setFromObject(m), c = bx.getCenter(new THREE.Vector3()), s = bx.getSize(new THREE.Vector3());
  const d = Math.max(s.y * 1.1, s.x * .8, .3) / 2 / Math.tan(9 * Math.PI / 180) + s.z / 2; cam2.position.set(c.x, c.y + d * .06, c.z + d); cam2.lookAt(c); R2.render(sc2, cam2);
  const u = R2.domElement.toDataURL('image/webp', .85); m.weg(); plaat.set(key, u); return u;
}
