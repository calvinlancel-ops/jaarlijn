// Waar de wind vandaan komt. Meestal uit het zuidwesten of westen; soms een paar dagen oost of noord. Per speldag vast, met een kleine zwaai door de dag.
import { hash } from './world.js';
import { waterU } from './water.js';
const NAAM = ['het noorden', 'het noordoosten', 'het oosten', 'het zuidoosten', 'het zuiden', 'het zuidwesten', 'het westen', 'het noordwesten'], KEUS = [5, 6, 5, 6, 7, 2, 5, 1, 6, 4, 2, 6, 0, 5];
// hoek in radialen vanaf het noorden, met de klok mee, van de kant waar hij vandaan komt
export function windUit(dag, uur = 12) { const blok = Math.floor((dag + 1) / 2), k = Math.floor((dag - 1) / 2) % 12 === 10 ? 2 : KEUS[Math.floor(hash(blok, 77) * KEUS.length)]; /* januari: strenge vorst komt met oostenwind */ return k * Math.PI / 4 + (hash(blok, 5) - .5) * .5 + Math.sin(uur / 24 * 6.283 + blok) * .12; }
export const windNaar = (dag, uur) => { const a = windUit(dag, uur); return [-Math.sin(a), Math.cos(a)]; }; // richting op de kaart waar hij heen waait: [x, z]
export const windNaam = dag => { const a = windUit(dag, 12) / (Math.PI / 4); return NAAM[((Math.round(a) % 8) + 8) % 8]; };
let vorig = ''; export function stapWind(S, kracht) { const k = S.dag + ':' + Math.round(S.uur * 4); if (k !== vorig) { vorig = k; const [x, z] = windNaar(S.dag, S.uur); waterU.uLuw.value.set(x, z, 0); } waterU.uLuw.value.z = Math.min(1, .15 + kracht * 1.1); }
