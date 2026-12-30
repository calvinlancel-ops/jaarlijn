// Schermen gaan rustig open en dicht: de kaart en de krant vouwen open, de gids slaat open als een boekje, de rest schuift zacht in beeld.
// Het spel wacht hier nooit op. Een scherm is meteen open of meteen dicht, dit is alleen wat je ziet. Alles loopt via transform en opacity, dus een drukke rekenkern houdt het niet op.
const $ = i => document.getElementById(i), stil = matchMedia('(prefers-reduced-motion:reduce)');
let loopt = [], vlap = null, tot = 0, klok = 0, wat = '';
// hoe lang gaat het openen nog door? Tekenwerk dat kan wachten, wacht daarop
export const nog = () => Math.max(0, tot - performance.now());
const soort = () => { const B = $('inhoud'); return B.querySelector(':scope>.kaart') ? 'kaart' : B.querySelector(':scope>.krant') ? 'krant' : B.querySelector('#g-zoek') ? 'gids' : ''; };
const pas = () => { const B = $('inhoud'), s = vlap.style; s.left = B.offsetLeft + 'px'; s.top = B.offsetTop + 'px'; s.width = B.offsetWidth + 'px'; s.height = B.offsetHeight + 'px'; };
const klaar = () => { clearTimeout(klok); klok = 0; for (const a of loopt) a.cancel(); loopt = []; if (vlap) vlap.hidden = true; $('paneel').classList.remove('uit'); $('paneel').inert = false; };
// met het toetsenbord: Tab blijft binnen het scherm, pijltjes en Page Down schuiven meteen. Wissel je van tabblad, dan sta je op het nieuwe
export function pak(tab) { const B = $('inhoud'); $('paneel').inert = false; $('hud').inert = $('meldbalk').inert = true; B.tabIndex = -1; (tab && B.querySelector('.tabs [aria-selected=true]') || B).focus({ preventScroll: true }); }
// net gevuld en in beeld gezet: speel het openen af
export function open() {
  klaar(); const P = $('paneel'), B = $('inhoud'); wat = ''; tot = 0; if (stil.matches || document.hidden) return; wat = soort(); const T = wat ? 230 : 180; tot = performance.now() + T;
  loopt = [P.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 140, easing: 'ease-out', pseudoElement: '::before' }), B.animate(wat ? [{ opacity: 0, transform: 'scale(.97)' }, { opacity: 1, offset: .3 }, { opacity: 1, transform: 'none' }] : [{ opacity: 0, transform: B.classList.contains('pas') ? 'translateX(26px)' : 'translateY(14px)' }, { opacity: 1, transform: 'none' }], { duration: T, easing: 'cubic-bezier(.2,.75,.3,1)' })];
  if (!wat) return; if (!vlap) { vlap = document.createElement('div'); vlap.id = 'vlap'; vlap.ariaHidden = 'true'; vlap.innerHTML = '<i></i><i></i>'; } if (vlap.parentNode !== P) P.append(vlap); vlap.className = 'v-' + wat; vlap.hidden = false; queueMicrotask(pas); /* de lijst eronder wordt in dezelfde tel nog gevuld: meet daarna */
  const om = (g, k) => [{ opacity: 0, transform: `rotateY(0) scale(.97)` }, { opacity: 1, transform: `rotateY(${k * g * .12}deg)`, offset: .16 }, { opacity: 1, transform: `rotateY(${k * g * .72}deg)`, offset: .62 }, { opacity: 0, transform: `rotateY(${k * g}deg)` }]; [...vlap.children].forEach((e, i) => { if (wat === 'gids' && i) return; loopt.push(e.animate(om(wat === 'gids' ? 116 : 104, i ? 1 : -1), { duration: T, easing: 'cubic-bezier(.4,.1,.5,1)', fill: 'forwards' })); });
}
// dicht: hetzelfde achteruit, wat sneller. Halverwege omkeren kan altijd. Pas daarna gaat de oude bladzijde weg
export function dicht(leeg) {
  const P = $('paneel'); clearTimeout(klok); tot = 0; $('hud').inert = $('meldbalk').inert = false; if (P.contains(document.activeElement)) document.activeElement.blur(); if (!loopt.length || stil.matches || document.hidden || $('inhoud').classList.contains('pas')) { klaar(); leeg(); return; }
  P.classList.add('uit'); P.inert = true; if (wat) pas(); for (const a of loopt) { a.effect.updateTiming({ fill: 'both' }); a.playbackRate = 1.45; a.reverse(); } klok = setTimeout(() => { klaar(); leeg(); }, 175);
}
