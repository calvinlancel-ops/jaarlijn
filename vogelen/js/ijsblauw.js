// Het blauw van de ijsvogel is geen verf maar bouw: het hangt af van waar het licht vandaan komt. Met de zon in de rug licht de baan over zijn rug op in ijsblauw en zijn de vleugels groen,
// tegen het licht in wordt alles diep kobaltblauw. Elke veer staat net iets anders, dus het verschiet per veer. De zon is hier van een ding: van het oranje blijft het af.
export const ijsU = id => ({ uIjs: { value: id === 'ijsvogel' ? 1 : 0 } });
export const IJS_P = 'uniform float uIjs; ';
export const IJS_F = ` if (uIjs > .5) { float bl_ = max(diffuseColor.g, diffuseColor.b), sa_ = smoothstep(.25, .6, (bl_ - diffuseColor.r) / max(bl_, .002)), fel_ = smoothstep(.16, .5, bl_); vec3 L_ = directionalLights[0].direction, V2_ = normalize(vViewPosition), k3_ = normalize(normal + (fract(vz * vec3(7.3, 13.7, 31.1)) - .5) * .5 * vd);
  float mee_ = dot(V2_, L_) * .5 + .5 + (vz - .5) * .16 * vd, op_ = smoothstep(.3, .85, mee_), gl_n = max(dot(k3_, normalize(V2_ + L_)), 0.); vec3 tint_ = mix(vec3(.5, .74, 1.42), vec3(.92, 1.16, 1.04), op_);
  outgoingLight *= mix(vec3(1.), tint_, sa_); outgoingLight += sa_ * diffuseColor.rgb * (.06 + 1.05 * fel_) * (.3 + .7 * str) * (directionalLights[0].color * vO * (.13 * op_ * max(dot(k3_, L_), 0.) + .2 * pow(gl_n, 9.)) + hem * 3.); }\n`.replaceAll('gl_n', 'gn_');
