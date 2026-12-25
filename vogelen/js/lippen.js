// Lippen die passen bij wat iemand zegt. De Nederlandse tekst wordt in klanken geknipt; elke klank heeft een mondstand en een duur: dicht bij m, b en p, tanden op de lip bij f, v en w,
// een tuit bij oe en uu, breed bij ie en ee. De standen lopen in elkaar over, zoals bij echt praten. De stem geeft aan waar hij is (stem.js); zonder geluid loopt de mond op zijn eigen tempo.
const nu = () => performance.now() / 1000;
//            open  rond breed pers tand tuit duur  gewicht
const K = {
  aa: [.74, 0, .12, 0, 0, 0, .135, 1.3], a: [.56, .04, 0, 0, 0, 0, .085, 1], ee: [.28, 0, .62, 0, 0, 0, .135, 1.2], e: [.4, 0, .26, 0, 0, 0, .08, 1], sjwa: [.22, .06, 0, 0, 0, 0, .05, .6], ie: [.15, 0, .8, 0, 0, 0, .1, 1.3], i: [.24, 0, .36, 0, 0, 0, .07, .9],
  oo: [.02, .72, 0, 0, 0, .75, .135, 1.4], o: [.3, .52, 0, 0, 0, .3, .085, 1.1], oe: [-.2, .74, 0, 0, 0, 1.1, .1, 1.5], uu: [-.18, .66, 0, 0, 0, 1, .12, 1.4], u: [.14, .34, 0, 0, 0, .3, .07, .9], eu: [0, .68, 0, 0, 0, .75, .135, 1.3],
  m: [-.1, 0, 0, 1, 0, .05, .07, 5], b: [-.1, 0, 0, 1, 0, 0, .06, 5], p: [-.1, 0, 0, 1, 0, 0, .065, 5], f: [.06, 0, .1, 0, 1, 0, .08, 4], w: [.07, .06, 0, 0, .75, .12, .06, 2.6],
  s: [.06, 0, .38, 0, 0, 0, .085, 1.4], t: [.12, 0, .14, 0, 0, 0, .055, .8], n: [.15, 0, .1, 0, 0, 0, .06, .7], l: [.24, 0, .08, 0, 0, 0, .06, .8], r: [.2, .06, 0, 0, 0, 0, .055, .5], k: [.24, 0, 0, 0, 0, 0, .06, .35], j: [.13, 0, .5, 0, 0, 0, .06, .9], sj: [.08, .34, 0, 0, 0, .55, .09, 1.3],
  stil: [0, 0, 0, 0, 0, 0, .02, .1], komma: [.04, 0, 0, 0, 0, 0, .17, 1], punt: [0, 0, .06, .15, 0, 0, .34, 1.4] };
const LETTERS = [['aai', 'aa', 'ie'], ['ooi', 'oo', 'ie'], ['oei', 'oe', 'ie'], ['eeuw', 'ee', 'oe'], ['ieuw', 'ie', 'oe'], ['uw', 'uu', 'w'], ['sch', 's', 'k'], ['sj', 'sj'], ['tj', 't', 'sj'], ['aa', 'aa'], ['ee', 'ee'], ['oo', 'oo'], ['uu', 'uu'], ['ie', 'ie'], ['oe', 'oe'], ['eu', 'eu'], ['ui', 'a', 'uu'], ['ou', 'a', 'oe'], ['au', 'a', 'oe'], ['ij', 'e', 'i'], ['ei', 'e', 'i'], ['ch', 'k'], ['ng', 'k'], ['ph', 'f'], ['th', 't'], ['qu', 'k', 'w'],
  ['m', 'm'], ['b', 'b'], ['p', 'p'], ['f', 'f'], ['v', 'f'], ['w', 'w'], ['s', 's'], ['z', 's'], ['t', 't'], ['d', 't'], ['n', 'n'], ['l', 'l'], ['r', 'r'], ['j', 'j'], ['y', 'ie'], ['c', 'k'], ['x', 'k', 's']], CIJFER = ['nul', 'een', 'twee', 'drie', 'vier', 'vijf', 'zes', 'zeven', 'acht', 'negen'], KLINKER = /[aeiouy]/;
/** tekst → rij klanken met het letternummer erbij */
export function klanken(tekst) { const t = tekst.toLowerCase().normalize('NFC').replace(/[éèëê]/g, 'e').replace(/[ïî]/g, 'i').replace(/[öô]/g, 'o').replace(/[üû]/g, 'u').replace(/[àáâä]/g, 'a').replace(/ç/g, 's'), uit = [], woord = (w, i0, vast) => { for (let i = 0; i < w.length;) { const p = vast ? i0 : i0 + i, L = LETTERS.find(q => w.startsWith(q[0], i)); if (L) { for (const k of L.slice(1)) uit.push([k, p]); i += L[0].length; while (w[i] === w[i - 1] && !KLINKER.test(w[i] ?? 'a')) i++; continue; }
    const c = w[i]; if (KLINKER.test(c)) { const open = !w[i + 1] || w[i + 1] && !KLINKER.test(w[i + 1]) && KLINKER.test(w[i + 2] ?? ''), eind = c === 'e' && i > 0 && /^(e|en|er|el|es|em|est|ens|ers|els|end|ende|t?je|tjes)$/.test(w.slice(i)); uit.push([eind || c === 'e' && !w[i + 1] ? 'sjwa' : open ? { a: 'aa', e: i === 1 && /^[bg]/.test(w) ? 'sjwa' : 'ee', i: 'ie', o: 'oo', u: 'uu' }[c] : c, p]); } else uit.push(['k', p]); i++; } };
  const R = /[a-z]+|\d|[,;:–—]|[.!?…]+|\s+/g; for (let m; (m = R.exec(t));) { const s = m[0], i = m.index; if (/[a-z]/.test(s)) woord(s, i); else if (/\d/.test(s)) woord(CIJFER[+s], i, 1); else if (/\s/.test(s)) uit.push(['stil', i]); else uit.push([/[,;:–—]/.test(s) ? 'komma' : 'punt', i]); } return uit; }
let leer = 1; // hoe snel de stem van dit toestel praat, vergeleken met de geschatte duur
export class Lippen { constructor(tekst, tempo = 1) { this.L = klanken(tekst); this.n = tekst.length; const T = this.T = new Float32Array(this.L.length + 1); let k = 1; this.L.forEach(([q], i) => { if (q === 'stil') k = .86 + Math.random() * .28; T[i + 1] = T[i] + K[q][6] * (K[q][7] < 2 ? k : 1); }); this.s = leer / tempo; this.u0 = 0; this.t0 = null; this.tempo = tempo; this.k = 0; this.uit = [0, 0, 0, 0, 0, 0]; this.weg = null; }
  begin(t = nu()) { this.t0 = t; this.u0 = 0; this.b0 ??= t; return this; }
  waar(i) { let k = 0; const L = this.L; while (k < L.length && L[k][1] < i) k++; return this.T[k]; }
  /** de stem is bij letter i: vanaf daar verder rekenen */
  merk(i, t = nu()) { const u = this.waar(i); if (this.b0 !== undefined && u > .8 && t - this.b0 > .4) { const s = (t - this.b0) / u; if (s > .4 && s < 2.5) this.s = s; } this.u0 = u; this.t0 = t; this.k = 0; }
  /** vaste tijden per letter, van het gemompel */
  vast(M) { this.M = M.map(([i, t]) => [this.waar(i), t]); this.t0 = M[0]?.[1] ?? nu(); }
  stop(t = nu()) { if (this.b0 !== undefined && !this.M && this.T.at(-1) > 1.5) { const s = (t - this.b0) / this.T.at(-1) * this.tempo; if (s > .5 && s < 2) leer += (s - leer) * .4; } this.weg = t; }
  nu(t = nu()) { if (this.t0 === null) return -1; if (this.M) { const M = this.M; let k = this.mk ?? 0; while (k < M.length - 1 && M[k + 1][1] <= t) k++; this.mk = k; const a = M[k], b = M[k + 1]; if (t < a[1]) return -1; return b ? a[0] + (b[0] - a[0]) * Math.min(1, (t - a[1]) / Math.max(.01, b[1] - a[1])) : a[0] + (t - a[1]); } return this.u0 + (t - this.t0) / this.s; }
  klaar(t = nu()) { return this.weg !== null && t > this.weg + .15 || !this.stemt && this.nu(t) > this.T[this.L.length] + .1; }
  /** mondstand op dit moment: open, rond, breed, lippen op elkaar, tanden op de lip, tuit */
  stand(t = nu()) { const o = this.uit, u = this.nu(t) + .035, L = this.L, T = this.T; o.fill(0); if (u < 0 || !L.length) return o; let k = this.k; if (T[k] > u) k = 0; while (k < L.length - 1 && T[k + 1] < u) k++; this.k = k; let w = .02, wo = .02; for (let i = Math.max(0, k - 4); i < Math.min(L.length, k + 5); i++) { const q = K[L[i][0]], c = (T[i] + T[i + 1]) / 2, d = Math.abs(u - c), h = q[6] * .5, e = q[7] * Math.exp(-((d / (h + .022)) ** 2) * 1.1); if (e < .002) continue; w += e; for (let j = 1; j < 6; j++) o[j] += q[j] * e; wo += e; o[0] += q[0] * e; } for (let j = 1; j < 6; j++) o[j] /= w; o[0] /= wo; const f = this.weg !== null ? Math.max(0, 1 - (t - this.weg) / .15) : Math.min(1, u / .06, (T[L.length] + .1 - u) / .1); if (f < 1) for (let j = 0; j < 6; j++) o[j] *= Math.max(0, f); return o; } }
const BABBEL = ['nou, dat is toch wat moois, zeg.', 'ik was er gisteren ook al even.', 'en toen vlogen ze zo over ons heen!', 'moet je horen, wat een mooie dag.', 'ja, precies, bij de brug.', 'hij komt vanmiddag wel even langs.', 'dat meen je niet, echt waar?', 'we gaan zo koffie drinken, denk ik.', 'nee, volgende week pas, geloof ik.', 'mooi weer om buiten te zijn, hoor.', 'heb je die foto al bekeken?', 'mijn buurman heeft een boot gekocht.'];
/** mensen die op straat met elkaar staan te praten: je hoort de woorden niet, de mond maakt ze wel */
export const babbel = () => new Lippen(BABBEL[Math.random() * BABBEL.length | 0], .92 + Math.random() * .2).begin(nu() + Math.random() * .5);
// ───── fijne lipstanden voor wie er tegen je praat (in mimiek() van gelaat.js) ─────
export const uLip = { value: null };
export const LIPTEKST = `uniform vec4 uLip;
  vec3 lipstand(vec3 p) { float x = abs(p.x), y = p.y - uGez.y + .001, on = smoothstep(.0012, -.0012, y), dw = exp(-pow(x / .025, 4.)), sx = sign(p.x); vec3 d = vec3(0.);
    float bl = dw * exp(-pow((y - .005) / .0065, 2.)) * (1. - on), ol = dw * exp(-pow((y + .006) / .0075, 2.)) * on;
    d += uLip.x * (bl * vec3(0., -.0011, -.0016) + ol * vec3(0., .0019, -.0017));
    float ow = dw * exp(-pow((y + .010) / .012, 2.)) * on; d += uLip.y * (vec3(0., .0032 * max(ol, ow), .0005 * ow - .0011 * exp(-pow((y + .003) / .0035, 2.)) * dw) + bl * vec3(0., .0012, .0006));
    d += uLip.z * exp(-pow(x / .032, 2.) - pow(y / .026, 2.)) * vec3(-p.x * .3, 0., .0042) + uLip.z * (bl * vec3(0., -.0017, 0.) + ol * vec3(0., .0014, 0.));
    vec2 h = vec2(x - .026, y); d += uLip.w * (exp(-dot(h, h) / .00016) * vec3(sx * .0032, .0006, -.0014) - (bl - ol) * vec3(0., .0007, 0.)); return d; }\n`;
