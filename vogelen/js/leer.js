// Uitleg op het moment dat je iets nodig hebt. Eén regel tegelijk, de knop zelf licht op, en wat je al kunt leg ik niet meer uit
export function maakLeer({ $, G, L, uit, P, TOUCH, tekst = t => t }) {
  const { spel } = G, S = () => G.S, zicht = id => { const e = $(id); return e && !e.hidden; }, T = (a, b) => TOUCH ? a : b, bijAuto = () => L.voertuigen.some(v => v !== P.voertuig && Math.hypot(v.x - P.x, v.z - P.z) < 7), oog = () => uit.g === 'oog' && !P.voertuig && !P.fiets;
  let x0 = null, z0 = 0, yaw0 = 0, n0 = 0, zoom0 = 0;
  const LES = [ // [naam, tekst, nu nodig?, gelukt?, knop die oplicht]
    ['loop', T('Schuif links met je duim om te lopen', 'Loop met {KeyW} {KeyA} {KeyS} {KeyD}'), oog, () => Math.hypot(P.x - x0, P.z - z0) > 4, 'stick'],
    ['kijk', T('Sleep rechts om rond te kijken', () => document.pointerLockElement ? 'Beweeg je muis om rond te kijken' : 'Klik in beeld en beweeg je muis om rond te kijken'), oog, () => Math.abs(P.yaw - yaw0) > .7],
    ['ring', T('Daar zit een vogel. Tik op het cirkeltje', 'Daar zit een vogel. Klik op het cirkeltje'), () => oog() && [...$('ringen').children].some(e => e.style.display !== 'none') && zicht('ringen'), () => uit.g !== 'oog', 'ringen'],
    ['naam', T('Goed bekeken? Tik op Op naam brengen', 'Goed bekeken? Druk op {KeyE} om hem op naam te brengen'), () => zicht('a-det'), () => G.aantal() > n0, 'a-det'],
    ['zoom', T('Knijp met twee vingers om dichterbij te halen', 'Scrol om dichterbij te halen'), () => ['kijker', 'scope'].includes(uit.g) && G.aantal() > 0, () => Math.abs(uit.zoom - zoom0) > .1 && !uit.auto, 'optiek'],
    ['veeg', T('De kijker volgt de vogel. Veeg weg om los te laten', 'De kijker volgt de vogel. Beweeg je muis om los te laten'), () => !!P.volg && P.volg.st !== 'zit' && uit.g === 'kijker', () => !P.volg],
    ['wiel', T('Houd Spullen vast, schuif naar wat je wilt en laat los', 'Onderin pak je je spullen, of druk op {Digit1} tot {Digit4}'), () => G.aantal() > 0 && uit.g === 'oog' && !P.voertuig, () => S().leer.wielOpen, 'k-wiel'],
    ['gids', 'Al je soorten staan in je vogelboek', () => G.aantal() > 1 && oog(), () => S().leer.gidsOpen, 'k-gids'],
    ['camera', 'Vul het kader met de vogel. Stil en dichtbij geeft meer sterren', () => uit.g === 'camera' && !!G.doelwit, () => S().leer.fotoGemaakt, 'a-foto'],
    ['vraag', T('Een vraagteken: ga erheen en vraag wat er zit', 'Een vraagteken: ga erheen, druk op {KeyE} en vraag wat er zit'), () => oog() && L.tips.kenners.some(k => L.tips.heeftTip(k) && Math.hypot(k.x - P.x, k.z - P.z) < 30), () => S().leer.gevraagd],
    ['kaart', 'Op de kaart kies je waar je heen wilt', () => G.aantal() > 2 && oog(), () => S().leer.kaartOpen, 'k-kaart'],
    ['fiets', T('Nog een eind? Pak de fiets uit je spullen', 'Nog een eind? Druk op {KeyB} voor de fiets'), () => oog() && P.snel > 2 && L.nav.nu && Math.hypot(L.nav.nu.x - P.x, L.nav.nu.z - P.z) > 260, () => P.fiets || P.voertuig, 'k-wiel'],
    ['stap', T('Je kunt hier instappen met de knop rechts', 'Druk op {KeyE} om in te stappen'), () => oog() && bijAuto() && zicht('a-actie') && /^(Stap|Klim)/.test($('a-actie').textContent), () => !!P.voertuig, 'a-actie'],
    ['rij', T('Schuif je duim omhoog voor gas, omlaag om te remmen', '{KeyW} is gas, {KeyS} is remmen'), () => !!P.voertuig && !P.voertuig.vaart, () => !P.voertuig || P.snel > 7, 'stick'],
    ['haal', 'Rijdt er een auto langzaam voor je? Hiermee haal je in', () => zicht('a-haal'), () => (P.voertuig?.inhaal ?? 0) > 0, 'a-haal'],
    ['roep', T('Hoor je hem wel, maar zie je hem niet? Tik op het geluid', 'Hoor je hem wel, maar zie je hem niet? Klik op het geluid'), () => zicht('a-geluid') && uit.g === 'oog', () => S().leer.geluisterd, 'a-geluid'],
    ['sluip', T('Vogels vliegen op als je snel dichtbij komt. Hurken zit bij je spullen', 'Vogels vliegen op als je snel dichtbij komt. Druk op {KeyC} om te hurken'), () => oog() && P.snel > 2 && !P.laag && G.vogels.some(v => v.st === 'zit' && v.afst < 24 && v.sp.flush > 14), () => P.laag || P.snel < .5, 'k-wiel'],
    ...(TOUCH ? [] : [['leun', 'Achter een boom ziet een vogel je niet. Met {KeyZ} en {KeyX} kijk je eromheen', () => oog() && P.gedekt && G.vogels.some(v => v.st === 'zit' && v.afst < 45), () => Math.abs(P.leun ?? 0) > .5], ['fijn', 'Houd {ShiftLeft} vast om fijner te richten', () => ['kijker', 'scope'].includes(uit.g) && G.aantal() > 2 && !P.volg, () => P.fijn], ['vol', 'Met {KeyP} vult het spel je hele scherm', () => G.aantal() > 0 && oog() && !document.fullscreenElement, () => !!document.fullscreenElement]]),
    ['lamp', T('Donker? Je lamp en warmtekijker zitten bij je spullen', 'Donker? {KeyF} is je lamp, {Digit4} je warmtekijker'), () => G.dag < .15 && oog() && !uit.lamp, () => uit.lamp || uit.g === 'warmte', 'k-wiel'],
    ['ver', T('Te ver voor de kijker? De telescoop zit bij je spullen', 'Te ver voor de kijker? Druk op {Digit2} voor de telescoop'), () => uit.g === 'kijker' && G.doelwit?.afst > 75 && !G.gezien(G.doelwit.sp.id), () => uit.g === 'scope', 'k-wiel'],
  ];
  let nu = null, t = 0, rust = 2.5, wacht = 0, kn = null; const el = $('uitleg');
  const dicht = () => { el.hidden = true; kn?.classList.remove('wijs'); kn = null; nu = null; };
  function begin() { const s = S(); if (!s.leer) { s.leer = {}; if ((s.uitleg ?? 0) > 2 || G.aantal() > 4) for (const k of ['loop', 'kijk', 'ring', 'naam', 'zoom', 'gids', 'kaart', 'vraag', 'stap', 'rij', 'camera']) s.leer[k] = 9; } }
  function stap(dt) {
    if (spel.titel || spel.film || !S()) return; begin(); const M = S().leer, stil = spel.pauze || spel.praat || !$('paneel').hidden; x0 ??= (z0 = P.z, yaw0 = P.yaw, P.x);
    if (nu) { t += dt; const [k, , kan, af] = nu; if (af()) { M[k] = 9; dicht(); rust = 5; } else if (stil || t > 9 || t > 2 && !kan()) { M[k] = (M[k] ?? 0) + (t > 4 ? 1 : .5); dicht(); rust = 14; } return; }
    if (stil || (rust -= dt) > 0 || (wacht -= dt) > 0) return; wacht = .4; const q = LES.find(l => (M[l[0]] ?? 0) < 2 && l[2]()); if (!q) return; if (q[0] === 'loop' || q[0] === 'kijk') { x0 = P.x; z0 = P.z; yaw0 = P.yaw; } n0 = G.aantal(); zoom0 = uit.zoom; if (q[3]() && !['loop', 'kijk'].includes(q[0])) { M[q[0]] = 9; return; }
    nu = q; t = 0; el.textContent = tekst(typeof q[1] === 'function' ? q[1]() : q[1]); el.hidden = false; kn = q[4] && $(q[4]); kn?.classList.add('wijs');
  }
  el.onclick = () => { if (nu) S().leer[nu[0]] = 9; dicht(); rust = 10; };
  return { stap, weet: k => { begin(); S().leer[k] = 1; }, opnieuw() { S().leer = {}; S().uitleg = 0; dicht(); rust = 1; } };
}
