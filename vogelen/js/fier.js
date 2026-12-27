// Fier: een vogel op de grond staat niet altijd plat. Meeuwen, lijsters, plevieren, duiven en hoenders richten zich op als ze rondkijken: het lijf schuin omhoog, de hals lang, de kop waterpas.
// [hoeveel het lijf kantelt, hoeveel de hals langer wordt, hoe vaak ze zo staan]
import { eigen } from './zithouding.js';
const F = { meeuw: [.2, .5, .45], kleinm: [.17, .4, .4], jager: [.14, .3, .3], stern: [.05, .22, .2], lijster: [.3, .3, .6], plevier: [.24, .42, .55], kievit: [.2, .45, .5], hoen: [.3, .7, .35], kwartel: [.2, .4, .3], kraai: [.13, .22, .35], ekster: [.13, .2, .35], duif: [.15, .42, .35], spreeuw: [.12, .25, .35], leeuw: [.24, .4, .4], pieper: [.22, .35, .45], kwik: [.08, .2, .3], roodb: [.16, .18, .45] };
const SOORT = { tapuit: [.36, .3, .7], paapje: [.2, .2, .5], roodborsttapuit: [.2, .2, .5], griel: [.16, .4, .4], beflijster: [.32, .32, .6], roodborst: [.2, .2, .55], koekoek: [0, .1, .2], fazant: [.18, .8, .4], patrijs: [.34, .8, .4], korhoen: [.22, .7, .3], strandleeuwerik: [.18, .3, .4], 'grote-lijster': [.42, .4, .7], kramsvogel: [.36, .34, .65] };
const van = m => m.fierF ??= (SOORT[m.kit.sp.id] ?? F[m.kit.sp.arch] ?? null) || [0, 0, 0];
/** bij elke nieuwe blik: hoe rechtop staat hij nu? */
export const kies = (m, schrik) => { const f = van(m); m.fierDoel = !f[0] ? 0 : schrik ? 1 : Math.random() < f[2] ? .45 + Math.random() * .5 : 0; };
/** na nekstand: kantelt het lijf en rekt de hals, terwijl de kop waterpas blijft */
export function stand(m, B, R, dt, zit) {
  const f = van(m); if (!f[0] || eigen(m)) return; m.liep = Math.max(0, (m.liep ?? 0) - dt); const vrij = zit && m.h === 'grond' && m.buk < .05 && m.slaap < .3 && !((m.eenpoot ?? 0) > .3) && !(m.nl > 0), w = vrij ? (m.fierDoel ?? 0) * (m.liep > 0 ? .15 : 1) : 0;
  const a = m.fier = (m.fier ?? 0) + (w - (m.fier ?? 0)) * Math.min(1, dt * (w < .05 && m.buk > .05 ? 14 : 5)); if (a < .004) { if (m.fierAan) { m.fierAan = 0; m.fier = 0; if (zit) m.kantel.rotation.z = m.basis - m.kit.buk * m.buk; } return; }
  if (!zit) return; m.fierAan = 1; const k = a * a * (3 - 2 * a), h = f[0] * k; m.kantel.rotation.z = m.basis - m.kit.buk * m.buk + h; B[1].rotation.z += h * .35; B[2].rotation.z += h * .1; B[3].rotation.z -= h * 1.32; for (const i of [2, 3]) { const L = 1 + f[1] * k * (i === 2 ? .8 : 1.1); B[i].position.x += R[i].x * (L - 1) * .55; B[i].position.y += R[i].y * (L - 1); }
}
