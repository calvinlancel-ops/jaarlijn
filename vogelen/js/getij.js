// Eb en vloed: het zeewater gaat in ruim twaalf uur op en neer. In de riviermond dooft het getij uit, plassen en sloten doen niet mee.
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), ss = (a, b, x) => { const t = cl((x - a) / (b - a)); return t * t * (3 - 2 * t); };
import { zoet, MEER } from './gewest.js';
const DUUR = 12.42, HOOG = .5, FASE = 3.1;
export const getij = { stand: 0, op: false }; export const uGetij = { value: 0 };
const golf = (dag, uur) => Math.cos(((dag * 24 + uur - FASE) / DUUR) * 6.28318);
export function zetGetij(dag, uur) { const a = golf(dag, uur); getij.stand = a * HOOG - .03; getij.op = golf(dag, uur + .1) > a; uGetij.value = getij.stand; }
export const deel = (x, z) => (1 - zoet(x, z)) * Math.max(1 - ss(-1000, -640, x), (1 - ss(-1005, -985, z)) * (1 - ss(640, 760, x))); // 1 = zee, 0 = binnenwater
export const zeepeil = (x, z) => x > -640 && z > -985 ? 0 : getij.stand * deel(x, z);
export const GLSL = `uniform float uGetij; float zeeDeel(vec2 p){ vec2 mr = abs(p - vec2(${MEER.x.toFixed(1)}, ${MEER.z.toFixed(1)})) - vec2(${MEER.a.toFixed(1)}, ${MEER.b.toFixed(1)}); return smoothstep(-24., 24., max(mr.x, mr.y)) * max(1. - smoothstep(-1000., -640., p.x), (1. - smoothstep(-1005., -985., p.y)) * (1. - smoothstep(640., 760., p.x))); }\n`;
// eerstvolgende hoog- of laagwater, in uren vanaf nu
export function volgende(dag, uur, hoog = true) { const t = (dag * 24 + uur - FASE) / DUUR - (hoog ? 0 : .5); return (Math.ceil(t + 1e-6) - t) * DUUR; }
export const klokTijd = u => { const m = Math.round(((u % 24 + 24) % 24) * 60) % 1440; return String(m / 60 | 0).padStart(2, '0') + '.' + String(m % 60).padStart(2, '0'); };
