// Een vis die door de hals zakt. Reiger, fuut en aalscholver slikken hun vangst heel door, met de kop naar voren. Je ziet de bobbel onder de keel beginnen en langs de hals naar de borst glijden.
// Elke vogel heeft zijn eigen bobbel: hoe ver die is reist mee in bindMatrix[3][3], bovenop de stand van de oogleden (ooglid.js) en de losse veren (veerkaart.js). Die gebruiken 0 tot 64, de bobbel telt met hele 64-tallen.
const maten = new Map(), cl = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x, TREDEN = 59;
/** hoe dik de bobbel is, in de maat van het model; per soort één getal */
export const slokU = id => { let u = maten.get(id); if (!u) maten.set(id, u = { value: 0 }); return u; };
export const slokmaat = (sp, schaal) => { slokU(sp.id).value = .04 * Math.min(1.1, sp.cm / 85) / schaal; };
// de naad tussen kop en hals ligt op 2,7, de borst op 5; aan de keelkant is de huid slapper dan in de nek
export const SLOK_U = 'uniform float uSlok;\n', SLOK_V = `{ float sk_ = floor((bindMatrix[3][3] - 1.) / 64.); if (sk_ > .5 && uv.x < .6246 && uv.y > .3752) { float gk_ = (sk_ - 1.) / ${TREDEN}., q_ = (uv.x * 12.8 - 2.6 - gk_ * 2.5) / .36, h_ = clamp((uv.y - .375) * 1.6, 0., 1.); transformed += normal * uSlok * exp(-q_ * q_ * (q_ < 0. ? .75 : 1.5)) * mix(1.15, .42, smoothstep(.25, .85, h_)) * smoothstep(0., .08, gk_) * smoothstep(1., .82, gk_); } }`;
/** wat er bij bindMatrix[3][3] op moet. g: 0 niets, daarna van keel (0) tot borst (1) */
export const slokstand = g => g > 0 ? 64 * (1 + Math.round(cl(g) * TREDEN)) : 0;
