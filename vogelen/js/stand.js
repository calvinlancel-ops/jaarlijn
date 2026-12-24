// Wat dit toestel aankan. Op een laptop staat alles hoger: schaduw tot ver weg, gras tot de einder, scherpe spiegeling en een rustig beeld.
export const LAPTOP = !(typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches);
// uFr: tel van het beeld, zodat de korrel in blad en schaduw elk beeld verspringt en over een paar beelden uitdooft (0 = stil)
export const uFr = { value: 0 }, fijnheid = { gras: 1, boom: 1 };
// Trappen van mooi naar licht. s: schaal, mp: hooguit zoveel miljoen beeldpunten, ao: contactschaduw, gl: gloed, sch: schaduw om de zoveel beelden opnieuw,
// sp: scherpte van de spiegeling, ta: beelden over elkaar voor rust, lp: aantal echte lampen, gr en bo: hoe ver gras en bomen helemaal uitgewerkt zijn
export const TRAP = LAPTOP ? [
  { naam: 'ultra', s: 1, mp: 6.4, ao: 1, gl: 1, sch: 1, sp: 1, ta: 1, lp: 24, gr: 1, bo: 1 },
  { naam: 'hoog', s: 1, mp: 3.2, ao: 1, gl: 1, sch: 2, sp: .7, ta: 1, lp: 18, gr: .85, bo: .82 },
  { naam: 'middel', s: .92, mp: 2.1, ao: 1, gl: 1, sch: 2, sp: .5, ta: 1, lp: 12, gr: .68, bo: .68 },
  { naam: 'licht', s: .8, mp: 1.3, ao: 0, gl: 1, sch: 2, sp: .4, ta: 1, lp: 8, gr: .52, bo: .55 },
  { naam: 'zuinig', s: .64, mp: .8, ao: 0, gl: 0, sch: 3, sp: 0, ta: 0, lp: 0, gr: .4, bo: .5 }]
  : [{ s: 1, ao: 1, gl: 1, sch: 2, sp: .3 }, { s: .86, ao: 1, gl: 1, sch: 2, sp: .3 }, { s: .8, ao: 0, gl: 1, sch: 2, sp: .3 }, { s: .68, ao: 0, gl: 1, sch: 3, sp: 0 }, { s: .56, ao: 0, gl: 0, sch: 4, sp: 0 }];
export const KEUZE = LAPTOP ? { ultra: 0, hoog: 1, middel: 2, licht: 3, scherp: 0, soepel: 3 } : { scherp: 0, soepel: 3, ultra: 0, hoog: 0, middel: 1, licht: 3 };
export const BEGIN = LAPTOP ? 1 : 0;
