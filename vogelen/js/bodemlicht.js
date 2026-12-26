// Licht dat van de grond terugkaatst onder tegen een vogel: warm en sterk boven zand, groen boven gras, koel boven water, fel wit boven sneeuw. Zonder dat licht is elke buik overal even blauwgrijs, en hoort de vogel niet bij de plek waar hij staat.
// Eén kleur voor alle vogels samen, gekozen bij de vogel waar je naar kijkt, die zacht meeloopt als je verder kijkt. In het boekje is hij zwart: daar valt gelijkmatig licht.
import * as THREE from '../vendor/three.module.min.js';
export const uBodem = { value: new THREE.Color(0) };
// hoeveel licht de grond terugkaatst (lineair)
const GROND = { strand: [.42, .35, .25], duin: [.3, .27, .17], wad: [.2, .18, .145], weiland: [.075, .115, .035], akker: [.14, .11, .065], heide: [.09, .075, .05], bos: [.045, .045, .022], naald: [.05, .038, .02], veen: [.06, .055, .03], dorp: [.13, .125, .11], stad: [.17, .165, .155], haven: [.18, .175, .165], plas: [.045, .06, .065], zee: [.05, .07, .08], riet: [.08, .08, .035], rivier: [.075, .1, .04], park: [.075, .1, .035], heuvel: [.08, .11, .04], zuiden: [.28, .22, .14] };
const WEG = [.17, .165, .155], WATER = [.045, .06, .07], doel = new THREE.Color(), nu = new THREE.Color(), kl = new THREE.Color();
export function zetBodem(sp, zonr, zon, lucht, wit, dt) { // sp: { zone, nat, weg } op de plek van de vogel · zon en lucht: de lichten van het spel
  const g = sp.nat ? WATER : sp.weg ? WEG : GROND[sp.zone] ?? GROND.weiland, w = sp.nat ? 0 : Math.min(1, wit ?? 0), e = Math.max(0, zonr.y), s = zon.castShadow === false ? .7 : 1;
  kl.copy(zon.color).multiplyScalar(zon.intensity * e * s).add(doel.copy(lucht.color).multiplyScalar(lucht.intensity)); // al het licht dat op de grond valt
  doel.setRGB(g[0] + (.75 - g[0]) * w, g[1] + (.78 - g[1]) * w, g[2] + (.82 - g[2]) * w).multiply(kl).multiplyScalar(1 / Math.PI); nu.lerp(doel, Math.min(1, dt * 3)); uBodem.value.copy(nu);
}
// n: normaal in de wereld. Van opzij komt er ook nog wat; pal naar boven niets
export const BODEM_F = `{ float bo_ = clamp(.5 - .62 * inverseTransformDirection(normal, viewMatrix).y, 0., 1.); outgoingLight += diffuseColor.rgb * uBodem * bo_ * bo_ * mix(.72, .5, wk) * clamp(vO + .25, 0., 1.); }\n`;
