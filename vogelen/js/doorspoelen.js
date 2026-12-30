// Bekende gesprekken doorspoelen: houd spatie (of je vinger) ingedrukt en alles wat je al eens hoorde loopt snel voorbij.
// Bij een zin die nieuw is, en bij elke keuze, stopt het vanzelf. Wat je moet onthouden staat daarna in je boekje.
const SLEUTEL = 'soortenjager-gehoord', MAX = 5000, HOUD = 330; // na een derde tel ingedrukt houden begint het
const som = (naam, t) => { let h = 2166136261; const s = naam + '|' + t; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0).toString(36); };
let gehoord = null, vies = 0; const lees = () => { if (!gehoord) { gehoord = new Set(); try { for (const k of (localStorage.getItem(SLEUTEL) ?? '').split(' ')) if (k) gehoord.add(k); } catch { } } return gehoord; };
/** heb je deze zin al eens helemaal gehoord? */ export const bekend = (naam, t) => lees().has(som(naam, t));
export function hoorde(naam, t) { const L = lees(), k = som(naam, t); if (L.has(k)) return; L.add(k); vies = 1; if (L.size > MAX) L.delete(L.values().next().value); }
/** aan het eind van een gesprek wegschrijven, niet bij elke zin */ export function bewaar() { if (!vies) return; vies = 0; try { localStorage.setItem(SLEUTEL, [...lees()].join(' ')); } catch { } }

// ── ingedrukt houden: een toets, de muisknop of een vinger
let neer = 0, slik = 0; export const druk = () => { neer = performance.now(); }, los = () => { if (neer && performance.now() - neer > HOUD) slik = performance.now(); neer = 0; };
export const houdt = () => neer > 0 && performance.now() - neer > HOUD;
/** de klik die na het loslaten nog komt, telt niet mee */ export const slikt = () => performance.now() - slik < 120;
addEventListener('keyup', los); addEventListener('blur', los); for (const n of ['pointerup', 'pointercancel']) addEventListener(n, los, true);
/** zo lang blijft een bekende zin staan terwijl je spoelt */ export const tempo = t => .2 + Math.min(.42, t.length * .0042);

// ── wat je van elk gesprek moet onthouden, voor in het boekje. Per stap van het verhaal
const ONTHOUD = {
  riet1: ['riet', 'Zestien bladzijden van Kees zitten dicht. Er mag er een open als je de vogel zelf hebt gezien, op de plek die erop staat.'],
  harm1: ['harm', 'Harm maait om de nesten heen. Kees telde hier ooit zestig paar grutto’s, nu zijn het er twaalf. In het riet bij de hut roept iets wat klinkt als een schip in de mist.'],
  riet2: ['riet', 'Kees schreef op wat er verdween en wat er terugkwam. Boswachter Samira in de Blonde Duinen kan in mei hulp gebruiken.'],
  samira1: ['samira', 'In het duin broedt een strandplevier. Alleen Samira en jij weten waar. Ze wil dat je vier soorten van strand en wad bekijkt.'],
  bram1: ['bram', 'Bram heeft 40.000 volgers en wil het nest van de strandplevier filmen.'],
  samira2: ['samira', 'De bruggen over de rivier zijn open. Bij Harm staan landmeters in de polder.'],
  harm2: ['harm', 'In de Gruttopolder moet een distributiecentrum komen. Weidevogels in je boekje, een foto en een uil in de nacht: daar kan de gemeente niet omheen.'],
  ilse1: ['ilse', 'Tegenover de polder staan tweehonderd banen. Aan het eind van de zomer beslist de gemeente.'],
  harm3: ['harm', v => v.k.polder === 'heel' ? 'De Gruttopolder wordt weidevogelreservaat.' : 'De helft van de Gruttopolder blijft nat. Er is plek voor zes paar grutto’s.'],
  riet3: ['riet', 'Bram zegt dat hij een steppearend zag, op de Stuifheide. Op zijn foto staat een zeearend.'],
  bram2: ['bram', 'De vogel van Bram was een zeearend. Alles trekt nu, dus kijk ook omhoog.'],
  riet4: ['riet', 'In de winter van 1987 zag Kees een sneeuwuil op Vlierplaat. Hij had geen foto en niemand geloofde hem. Winston zag er pas iets wits.'],
  evert1: ['evert', 'Evert Kramer lag die dag achter het volgende duin. Hij zag de sneeuwuil ook, en zei niets.'],
  winston1: ['winston', 'Een sneeuwuil wil uitzicht. Op het hoogste duin van Vlierplaat staat een oude strandpaal. Zoek eerst zijn sporen en loop er niet recht op af.'],
};
/** W = het verhaal. Geeft [[naam, wat je moet weten]…], het nieuwste eerst */
export function onthouden(W, max = 5) {
  const s = W.v(), z = W.zijNu(), uit = []; if (z) for (const st of z.stappen.slice(0, s.zij.s)) if (st.onthoud) uit.push([st.wie ?? z.mens, typeof st.onthoud === 'function' ? st.onthoud(s) : st.onthoud]);
  if (!z) for (const id in ONTHOUD) if (W.voorbij(id, s)) { const [wie, t] = ONTHOUD[id]; uit.push([wie, typeof t === 'function' ? t(s) : t]); }
  return uit.reverse().slice(0, max).map(([wie, t]) => [W.MENSEN[wie]?.naam ?? '', t]);
}
