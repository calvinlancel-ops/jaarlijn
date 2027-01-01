// Elke maand zijn eigen licht: februari laag en blauw, mei helder, augustus stoffig en geel, november zacht en grijs. De zon, de lucht, de einder en de nevel schuiven samen op, van dag tot dag een klein beetje.
// zon, boven (recht omhoog), einder, schaduw (het licht uit de lucht), nevel: kleur maal; kracht: van de zon; ver: hoe ver je kijkt; grijs: hoeveel kleur eruit gaat
const K = {
  1: { zon: [1, .95, .88], boven: [.84, .94, 1.06], einder: [.96, 1, 1.07], schaduw: [.92, .98, 1.1], nevel: [.95, 1, 1.07], kracht: .92, ver: 1.05, grijs: .06 },
  2: { zon: [.96, .97, 1.02], boven: [.76, .92, 1.14], einder: [.82, .95, 1.17], schaduw: [.8, .95, 1.24], nevel: [.82, .94, 1.16], kracht: .88, ver: .98, grijs: .08 },
  3: { zon: [1, .98, .94], boven: [.9, .97, 1.06], einder: [.95, 1, 1.06], schaduw: [.94, .99, 1.07], nevel: [.96, 1, 1.05], kracht: .97, ver: 1.05, grijs: .03 },
  4: { zon: [1.01, 1, .95], boven: [.9, .99, 1.08], einder: [.97, 1.01, 1.03], schaduw: [.97, 1, 1.04], nevel: [.98, 1.01, 1.02], kracht: 1.03, ver: 1.15, grijs: 0 },
  5: { zon: [1.02, 1.01, .97], boven: [.8, .97, 1.13], einder: [.95, 1.02, 1.05], schaduw: [.96, 1.02, 1.04], nevel: [.95, 1.02, 1.05], kracht: 1.1, ver: 1.35, grijs: -.05 },
  6: { zon: [1.03, 1, .92], boven: [.88, .99, 1.08], einder: [1, 1.02, 1], schaduw: [.99, 1.02, .99], nevel: [1, 1.02, .99], kracht: 1.08, ver: 1.15, grijs: -.02 },
  7: { zon: [1.05, .99, .87], boven: [.98, 1, 1], einder: [1.05, 1.02, .94], schaduw: [1.02, 1.01, .94], nevel: [1.04, 1.01, .93], kracht: 1.05, ver: .95, grijs: 0 },
  8: { zon: [1.1, .98, .7], boven: [1.5, 1.16, .84], einder: [1.17, 1.03, .7], schaduw: [1.1, 1.01, .8], nevel: [1.17, 1.02, .68], kracht: 1, ver: .55, grijs: .16 },
  9: { zon: [1.07, .96, .78], boven: [1.06, 1.01, .94], einder: [1.07, 1, .88], schaduw: [1.03, .99, .93], nevel: [1.05, 1, .9], kracht: .98, ver: .85, grijs: 0 },
  10: { zon: [1.08, .93, .7], boven: [.96, .98, 1], einder: [1.05, .98, .9], schaduw: [1, .98, .97], nevel: [1.04, .98, .91], kracht: .95, ver: .9, grijs: 0 },
  11: { zon: [.97, .97, .97], boven: [.85, 1.24, .92], einder: [.97, 1, .99], schaduw: [.99, 1, 1.01], nevel: [.97, .99, 1], kracht: .6, ver: .5, grijs: .55 },
  12: { zon: [1.04, .93, .86], boven: [.94, .95, 1.05], einder: [1.04, .97, 1], schaduw: [.97, .96, 1.07], nevel: [1.01, .97, 1.02], kracht: .8, ver: .85, grijs: .1 } };
const VELD = ['zon', 'boven', 'einder', 'schaduw', 'nevel'], nu = { kracht: 1, ver: 1, grijs: 0 }; for (const v of VELD) nu[v] = [1, 1, 1];
/** m: maand (1 tot en met 12), d: hoe ver in de maand (0 tot 1), sterk: 0 is nacht of warmtekijker */
export function kleur(m, d, sterk = 1) { const a = K[m], b = K[d < .5 ? (m + 10) % 12 + 1 : m % 12 + 1], f = Math.abs(d - .5); /* halverwege is hij op zijn sterkst, aan de randen half bij de buurmaand */ for (const v of VELD) for (let i = 0; i < 3; i++) nu[v][i] = 1 + (a[v][i] + (b[v][i] - a[v][i]) * f - 1) * sterk; for (const v of ['kracht', 'ver']) nu[v] = 1 + (a[v] + (b[v] - a[v]) * f - 1) * sterk; nu.grijs = (a.grijs + (b.grijs - a.grijs) * f) * sterk; return nu; }
const maal = (c, k, g) => { c.r *= k[0]; c.g *= k[1]; c.b *= k[2]; if (g) { const l = c.r * .3 + c.g * .59 + c.b * .11; c.r += (l - c.r) * g; c.g += (l - c.g) * g; c.b += (l - c.b) * g; } };
/** S: dag en uur, u: de lucht, h: hoe hoog de zon staat (0 tot 1), bw: bewolking */
export function pas({ maand, deel, h, bw, u, zon, lucht, mist }) { if (h < .02) return nu; const k = kleur(maand, deel, h), w = 1 - .45 * bw; maal(u.top.value, k.boven.map(v => 1 + (v - 1) * w), k.grijs); maal(u.hor.value, k.einder.map(v => 1 + (v - 1) * w), k.grijs); maal(u.wolk.value, k.einder.map(v => 1 + (v - 1) * .5), 0); maal(zon.color, k.zon, 0); zon.intensity *= k.kracht; maal(lucht.color, k.schaduw, k.grijs * .6); maal(mist.color, k.nevel, k.grijs); const r = mist.far % 1; mist.far = Math.floor(Math.floor(mist.far) * (1 + (k.ver - 1) * (1 - .6 * bw))) + r; return k; }
