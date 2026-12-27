// Borst, buik, hals en flank zijn glad. Op een foto vloeien de kleine lijfveertjes daar in elkaar over; alleen de grote schouderveren, dekveren en tertials hebben een rand die je ziet.
// Eerst had elk borstveertje een donkere wortel, een lichte punt en een eigen tint: dan staat er een vis met schubben in de wei. Heel dichtbij blijft er een zweem van de losse veertjes over.
const zw = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
// Een flauwe lichte zoom (f tot .6) zonder donker hart eromheen is op de onderkant geen schubbentekening. Echt geschubde vogels hebben er een c bij (ganzenflank) of een sterkere f (patrijs, jonge meeuw)
export const flauw = z => z.s === 'f' && z.w <= .6;
export const zoom = (f, c, v) => { if (!f || c || !flauw(f)) return f; const k = zw(.54, .72, v); return k < .04 ? null : k > .98 ? f : { ...f, w: f.w * k }; };
// tot hier (in v, 0 = buik en 1 = rug) tekent het vel de flauwe zoom niet
export const VANAF = .62;
// hoe zacht de veren van hals, borst en buik in elkaar overlopen (1 = als fluweel, 0 = elke veer afgetekend). Veren met een eigen tekening houden hun rand
export const ZACHT_KAART = `float zv_ = (vMapUv.y - .375) / .625, zb_ = lijf ? (1. - smoothstep(.58, .76, zv_)) * smoothstep(.16, .27, vMapUv.x) * mix(.8, .95, smoothstep(.004, .016, fwidth(ku))) : 0.; if (lijf) zb_ = max(zb_, .8 * (1. - uSlijt2.z)); zb_ *= 1. - smoothstep(.12, .5, max(vKp.x, vKp.y));`;
