// Vogels die elkaar nadoen: een spreeuw fluit een wulp, een gaai miauwt als een buizerd, een bosrietzanger plakt alles aan elkaar.
import { BY_ID } from './species.js';
const rnd = (a, b) => a + Math.random() * (b - a), kies1 = L => L[Math.random() * L.length | 0];
// kans per zinnetje (z zang, r roep) en wie ze nadoen; [soort, zang of roep]
const REP = {
  spreeuw: { z: .42, r: .06, L: [['wulp', 'z'], ['wulp', 'r'], ['grutto', 'r'], ['kievit', 'r'], ['buizerd', 'r'], ['scholekster', 'r'], ['wielewaal', 'z'], ['tureluur', 'r'], ['merel', 'z'], ['meerkoet', 'r']] },
  gaai: { z: .4, r: .34, L: [['buizerd', 'r'], ['buizerd', 'r'], ['havik', 'r'], ['bosuil', 'r']] },
  bosrietzanger: { z: .55, r: 0, L: [['boerenzwaluw', 'r'], ['huismus', 'r'], ['koolmees', 'r'], ['merel', 'r'], ['spreeuw', 'r'], ['putter', 'r'], ['grasmus', 'z'], ['tureluur', 'r']] },
};
export const REPERTOIRE = REP; let dwing = null; export const test = { dwing: id => { dwing = id; } };
let verbod = () => false, dag = -1, wie = null; export const zetVerbod = f => verbod = f; // één vogel per dag mag je voor de gek houden
export function kies(v, soort) { // welke soort speelt hij nu, of null: zijn eigen stem. Hij zit altijd: wie schrikt, roept als zichzelf
  const R = REP[v.sp.id]; if (!R || v.kleed?.[0] === 'j' || v.st !== 'zit' || v.onrust) return null; if (v.naKeus) return v.naKeus; if (!dwing && T && dag === T.S.dag && wie !== v) return null; // de opname wordt nog geladen
  if (!dwing && (v.naEigen || Math.random() > R[soort])) { v.naEigen = 0; return null; } const [id, s] = dwing ? [dwing, 'r'] : (v.naLijst ??= [kies1(R.L), kies1(R.L), kies1(R.L)])[Math.random() * 3 | 0]; if (!dwing && verbod(id)) return null; if (T) { dag = T.S.dag; wie = v; } return BY_ID[id] ? v.naKeus = [BY_ID[id], s] : null; // elke vogel heeft een eigen klein repertoire
}
export function gezongen(v, na, t, duur) { v.naKeus = null; v.naEigen = 1; v.nadoet = { sp: na, tot: t + duur + 9 }; return Object.create(v, { sp: { value: na }, nep: { value: v.sp }, echt: { value: v } }); } // het scherm hoort de vogel die hij nadoet
let T, hT = 0; export function start(ctx) { T = ctx; }
export function stap(dt, t) { // kijk je naar de zanger, dan valt hij door de mand
  if ((hT -= dt) > 0 || !T) return; hT = .3; for (const v of T.vogels) { const n = v.nadoet; if (!n) continue; if (n.tot < t || v.st !== 'zit') { v.nadoet = null; continue; } const s = v.scherm; if (!v.m.visible || !s?.voor || Math.abs(s.x) > .4 || Math.abs(s.y) > .5 || v.afst > (T.uit.g === 'oog' ? 24 : 95)) continue; v.nadoet = null; onthul(v, n.sp); return; }
}
const lid = s => ['wulp', 'grutto', 'kievit', 'buizerd', 'scholekster', 'wielewaal', 'tureluur', 'merel', 'meerkoet', 'havik', 'bosuil', 'boerenzwaluw', 'huismus', 'koolmees', 'spreeuw', 'putter', 'grasmus'].includes(s.id) ? 'een ' + s.naam.toLowerCase() : s.naam.toLowerCase();
const UITLEG = { spreeuw: 'Spreeuwen vlechten geluiden uit hun omgeving door hun zang.', gaai: 'Gaaien doen vooral roofvogels na, en niemand weet precies waarom.', bosrietzanger: 'Een bosrietzanger kent er tientallen, ook van vogels uit Afrika.' };
function onthul(v, na) { const S = T.S, B = S.nadoen ??= {}, k = v.sp.id + '>' + na.id; if (B[k]) return; B[k] = S.dag; const n = Object.keys(B).length, wie = v.sp.naam.toLowerCase(); T.meld('toast', `<b>Erin getrapt?</b>Dit is geen ${na.naam.toLowerCase()} maar een ${wie} die ${lid(na)} nadoet. ${UITLEG[v.sp.id]}`, 'goed', 7500); T.meld('dagboek', n === 1 ? `Bijna ${lid(na)} opgeschreven. Het was een ${wie}.` : `Weer ${lid(na)} die geen ${na.naam.toLowerCase()} was, maar een ${wie}.`); }
