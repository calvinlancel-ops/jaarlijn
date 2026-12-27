// Geen twee vogels zien er precies zo uit als de plaat in de gids. Twee koolmezen naast elkaar: de ene geler en frisser, de andere wat grijzer, met een vuile buik van het nestgat of de modder.
// Alle vogels van een soort delen één huid en één materiaal. Het eigen nummer van elke vogel reist daarom mee in een ongebruikt hoekje van bindMatrix (zie waterlijn.js): het hele getal is het nummer, de breuk is hoe nat de rug is.
// Nummer 0 is de vogel uit de gids: precies zoals hij hoort. De verschillen blijven klein, zodat een kenmerk altijd een kenmerk blijft.
import * as THREE from '../vendor/three.module.min.js';
// rekent de processor zelf een hoekpunt uit (maat van de vogel, of je hem raakt), dan telt die onderste rij ook daar niet mee
{ const C = THREE.SkinnedMesh.prototype, was = C.applyBoneTransform; C.applyBoneTransform = function (i, v) { const e = this.bindMatrix.elements, a = e[3], b = e[7], c = e[11], d = e[15]; e[3] = e[7] = e[11] = 0; e[15] = 1; was.call(this, i, v); e[3] = a; e[7] = b; e[11] = c; e[15] = d; return v; }; }
export const EK_V = 'vEk = floor(vWl.z); vWl.z -= vEk;', EK_P = 'varying float vEk;\n';
export const EK_F = `if (vEk > .5 && !hoorn) { vec4 ek = fract(vEk * vec4(.6180, .7549, .5698, .4142)); float le_ = dot(outgoingLight, vec3(.3, .59, .11)), mx_ = max(diffuseColor.r, max(diffuseColor.g, diffuseColor.b)), vz_ = 1. - min(diffuseColor.r, min(diffuseColor.g, diffuseColor.b)) / max(mx_, .001), li_ = dot(diffuseColor.rgb, vec3(.3, .59, .11));
  outgoingLight = max(vec3(0.), mix(vec3(le_), outgoingLight, 1. + (ek.x - .56) * .34 * smoothstep(.3, .75, vz_))); /* hoe fel geel, oranje en groen zijn */ outgoingLight *= (1. + (ek.y - .5) * .15) * (1. + (ek.z - .5) * .09 * vec3(1., .1, -1.) * smoothstep(.12, .4, vz_)); /* donkerder of lichter, warmer of grijzer bruin */
  float vu_ = max(0., ek.w - .35) * 1.5; if (lijf && vu_ > 0.) { float hg_ = (vMapUv.y - .375) * 1.6, vk_ = texture2D(tStr, vMapUv * vec2(2.3, 3.1) + ek.xy * 5.).r; outgoingLight *= mix(vec3(1.), vec3(.84, .77, .66), vu_ * smoothstep(.42, .02, hg_) * smoothstep(.18, .75, vk_ + .25 * vu_) * smoothstep(.16, .5, li_)); } } /* vuil op de lichte buik: grond, algen, stof van het nestgat */\n`;
export const nummer = () => 1 + Math.random() * 240 | 0;
/** m is een BirdMesh met een eigen nummer m.ek */
export function merk(m) { m.ekz = m.ek; const w = m.ek + Math.min(.98, m.wlN ?? 0); m.lijf.traverse(o => { if (o.isSkinnedMesh) o.bindMatrix.elements[11] = w; }); }
