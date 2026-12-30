// Eigen toetsen. Elke actie heeft in het spel een vaste code; de toets die jij kiest wordt daarnaar vertaald, en de juiste letter komt in beeld.
import * as G from './game.js';
export const ACTIES = [
  ['Lopen', [['KeyW', 'Vooruit'], ['KeyS', 'Achteruit'], ['KeyA', 'Naar links'], ['KeyD', 'Naar rechts'], ['ShiftLeft', 'Rennen, of fijner richten door de kijker'], ['KeyC', 'Hurken en liggen'], ['KeyZ', 'Links om de hoek kijken, in de auto de vorige zender'], ['KeyX', 'Rechts om de hoek kijken, in de auto de volgende zender'], ['KeyR', 'Omdraaien'], ['KeyT', 'Vanzelf doorlopen']]],
  ['Vogels', [['Digit1', 'Kijker'], ['Digit2', 'Telescoop'], ['Digit3', 'Camera'], ['Digit4', 'Warmtekijker'], ['Digit5', 'Nachtkijker'], ['Digit6', 'Macrolens'], ['KeyE', 'Op naam brengen, praten, openen, instappen'], ['Space', 'Foto maken, vogel bekijken, handrem'], ['KeyQ', 'Geluid herkennen'], ['KeyO', 'Geluid opnemen'], ['KeyF', 'Zaklamp'], ['KeyY', 'Paraplu, als het regent'], ['KeyL', 'Terugkijken in slow motion'], ['KeyK', 'Speldje zetten of weghalen, waar je kijkt'], ['KeyJ', 'In het donker fluiten als een uil']]],
  ['Onderweg', [['KeyB', 'Fiets'], ['KeyH', 'Claxon of fietsbel'], ['KeyV', 'Jezelf van achteren zien, of een selfie'], ['KeyU', 'Op een bankje: de uren laten lopen']]],
  ['Schermen', [['Enter', 'Wat moet ik doen?'], ['KeyG', 'Vogelboek'], ['KeyM', 'Kaart'], ['KeyN', 'Tijd en seizoen'], ['KeyI', 'Telefoon'], ['KeyP', 'Volledig scherm'], ['Digit0', 'Er klopt iets niet: leg vast wat je ziet']]],
];
const ALLE = ACTIES.flatMap(g => g[1].map(a => a[0])), VASTE = new Set(['Escape', 'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Tab', 'F5', 'F11', 'F12', 'MetaLeft', 'MetaRight', 'ControlLeft', 'ControlRight', 'AltLeft', 'AltRight', 'CapsLock']);
const eigen = () => G.S?.opties.toets ?? {};
export const van = a => eigen()[a] ?? a;
export function naar(c) { const m = eigen(); for (const a in m) if (m[a] === c) return a; return m[c] ? '' : c; }
const NAAM = { Space: 'Spatie', ShiftLeft: 'Shift', ShiftRight: 'Shift rechts', Tab: 'Tab', Enter: 'Enter', Backspace: 'Backspace', Escape: 'Esc', Comma: ',', Period: '.', Slash: '/', Semicolon: ';', Quote: "'", BracketLeft: '[', BracketRight: ']', Minus: '-', Equal: '=', Backquote: '`', Backslash: '\\', IntlBackslash: '<', Muis1: 'Muiswiel', Muis3: 'Muis terug', Muis4: 'Muis vooruit' };
let indeling = null; navigator.keyboard?.getLayoutMap?.().then(m => { indeling = m; }).catch(() => { }); // op een azerty-toetsenbord heet dezelfde plek anders
export const naamVan = c => { const q = indeling?.get(c); return NAAM[c] ?? (q && q.trim() ? q.toUpperCase() : c.replace(/^Key|^Digit/, '').replace(/^Numpad/, 'Num ')); };
export const letter = a => naamVan(van(a));
export const tekst = t => t.replace(/\{(\w+)\}/g, (h, a) => ALLE.includes(a) ? letter(a) : h);
export function kies(a, c) { if (VASTE.has(c)) return false; const m = { ...eigen() }, oud = van(a), b = ALLE.find(q => q !== a && van(q) === c); m[a] = c; if (b) m[b] = oud; /* was die toets al bezet, dan ruilen ze */ for (const k in m) if (m[k] === k) delete m[k]; G.S.opties.toets = m; G.bewaar(); return b ?? true; }
export const herstel = () => { delete G.S.opties.toets; G.bewaar(); };
export const veranderd = () => Object.keys(eigen()).length > 0;

// Het instelscherm: klik op een toets en druk de nieuwe in
export function lijst(el, { esc, klaar }) {
  let wacht = null, melding = ''; const teken = () => { el.innerHTML = `<p class="klein" aria-live="polite">${melding || 'Klik op een toets en druk dan de nieuwe in. De knoppen aan je muis mogen ook.'}</p><div class="toetsen">${ACTIES.map(([n, L]) => `<section><h3>${n}</h3>${L.map(([a, t]) => `<div><span>${t}</span><button data-a="${a}" class="${wacht === a ? 'wacht' : ''}" aria-label="${t}, nu ${esc(letter(a))}">${wacht === a ? 'Druk nu' : esc(letter(a))}</button></div>`).join('')}</section>`).join('')}</div><div class="rij" style="margin-top:14px"><button class="lijn" id="t-terug">Terug naar het menu</button>${veranderd() ? '<button class="lijn" id="t-herstel">Alles zoals het was</button>' : ''}</div>`;
    el.querySelectorAll('[data-a]').forEach(b => b.onclick = () => { wacht = b.dataset.a; melding = ''; teken(); }); el.querySelector('#t-terug').onclick = () => { weg(); klaar(); }; const h = el.querySelector('#t-herstel'); if (h) h.onclick = () => { herstel(); melding = 'Alle toetsen staan weer zoals in het begin.'; teken(); }; };
  const zet = c => { const a = wacht, wat = q => ACTIES.flatMap(g => g[1]).find(x => x[0] === q)[1].toLowerCase(); wacht = null; if (c === 'Escape') { melding = ''; teken(); return; } const r = kies(a, c); melding = r === false ? `${esc(naamVan(c))} kan niet, die heeft al een vaste taak.` : r === true ? '' : `Geruild: ${esc(wat(r))} zit nu op ${esc(letter(r))}.`; teken(); };
  const druk = e => { if (!el.isConnected) { weg(); return; } if (!wacht) return; e.preventDefault(); e.stopImmediatePropagation(); zet(e.code); }, muis = e => { if (!el.isConnected) { weg(); return; } if (!wacht || ![1, 3, 4].includes(e.button)) return; e.preventDefault(); e.stopImmediatePropagation(); zet('Muis' + e.button); }, weg = () => { removeEventListener('keydown', druk, true); removeEventListener('mousedown', muis, true); };
  addEventListener('keydown', druk, true); addEventListener('mousedown', muis, true); teken();
}
