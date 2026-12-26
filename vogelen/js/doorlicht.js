// Zon die door de vleugels schijnt. Een slagpen is één dun laagje: tegen de zon in licht hij op in zijn eigen kleur. Zwarte veren houden het licht tegen, witte laten bijna alles door.
// Waar twee pennen over elkaar liggen is het donkerder, langs de schacht ook, en de arm met zijn rijen dekveren is een dichte, donkere balk. Zo krijgt een buizerd zijn lichte ramen en een meeuw zijn gloeiende achterrand.
// Hoe rechter je tegen de zon in kijkt, hoe feller. Is het bewolkt, dan komt er zacht licht uit de lucht doorheen.
// open: hoeveel licht dit punt doorlaat, 1 = één vlag, 0 = dicht · andere: kleur van de andere kant van dezelfde veer
export const DOOR_V = `float open_ = .16; vec3 andere_ = vec3(0.);\n`;
// binnen een slagpen (penvel.PEN_BEELD): enkel is .35 waar de buurpen eroverheen ligt en 1.25 waar hij vrij is; sw de halve breedte van de schacht
export const DOOR_PEN = `{ andere_ = texture2D(tPen, vec2(vP.x + clamp(vV.x, -1.2, 1.2) * uPen.x, vV.y * uPen.y + (gl_FrontFacing ? .502 : .002))).rgb; float o1 = smoothstep(-.05, .05, vV.x - vP.y) * smoothstep(-.05, .05, vP.z - vV.x), as_ = abs(vV.x), sw_ = mix(.11, .035, vV.y), px_ = fwidth(vV.x) + 1e-4; open_ = mix(.27, 1., o1) * (1. - .8 * clamp((sw_ - as_) / px_ + .5, 0., 1.) * min(1., sw_ / px_)) * smoothstep(.06, .4, vV.y); }`;
export const DOOR_DEK = `open_ = mix(.02, .3, smoothstep(.55, 1.02, vP.z));`; // dekveren: naar de voorrand toe steeds meer lagen, met het bot erin
export const DOOR_LICHT = `if (vDi < .5) {
  vec3 Vk_ = normalize(vViewPosition), k1_ = diffuseColor.rgb, k2_ = andere_.r + andere_.g > 0. ? andere_ : k1_, kd_ = mix(min(k1_, k2_), max(k1_, k2_), .62); float ld_ = dot(kd_, vec3(.3, .59, .11));
  vec3 T_ = mix(vec3(ld_), kd_, 1.25) * smoothstep(.012, .34, ld_) * vec3(1.03, 1., .91) * open_; T_ = max(T_, vec3(0.)); // zwart laat niets door, bruin een beetje warm licht, wit het meest
  #if NUM_DIR_LIGHTS > 0
  { vec3 Lz_ = directionalLights[0].direction; float ac_ = max(0., -dot(nonPerturbedNormal, Lz_)), tg_ = max(0., -dot(Vk_, Lz_)), t2_ = tg_ * tg_, t8_ = t2_ * t2_ * t2_ * t2_; // achter: de zon staat aan de andere kant van de veer
    float dicht_ = (1. - .5 * min(1., open_ * 1.6)) * smoothstep(.0, .3, ac_) * (.3 * t2_ + .3 * t8_) * min(1., dot(directionalLights[0].color, vec3(.4))); outgoingLight *= 1. - dicht_; // tegen de zon in worden de dichte delen een schaduw
    outgoingLight += T_ * directionalLights[0].color * (.35 + .65 * ac_) * smoothstep(0., .12, ac_) * vO * (.2 + .2 * t2_ + .42 * t8_); }
  #endif
  #if NUM_HEMI_LIGHTS > 0
  { float bo_ = -inverseTransformDirection(nonPerturbedNormal, viewMatrix).y; outgoingLight += T_ * mix(hemisphereLights[0].groundColor, hemisphereLights[0].skyColor, .5 + .5 * bo_) * max(0., bo_) * .3 * vO; }
  #endif
}`;
// losse dekveren op de vleugel (veerkaart.js): de grote onderste rij laat aan zijn punt nog iets door, de kleine liggen in lagen op het bot
export const DOOR_KAART = `if (vMapUv.x > .625 && vMapUv.y < .625 || vMapUv.x < .25 && vMapUv.y < .375) { float open_ = .025 + .2 * smoothstep(.35, .75, vZt) * smoothstep(.35, 1., vV.y); vec3 andere_ = vec3(0.); ` + DOOR_LICHT + ' }\n';
// Tegenlicht langs de rand van het lijf: het dons aan de omtrek vangt de zon
export const RAND_LICHT = `
  #if NUM_DIR_LIGHTS > 0
  if (vDi < 1.5) { float tr_ = max(0., -dot(normalize(vViewPosition), directionalLights[0].direction)); outgoingLight *= 1. - .3 * tr_ * tr_ * (1. - rnd); outgoingLight += (diffuseColor.rgb * .8 + .03) * directionalLights[0].color * tr_ * tr_ * rnd * rnd * rnd * rnd * vO * .5; }
  #endif
`;
