// Een dichte bladwand voor de heggen, gemaakt uit de takjes van de bladplaat.
// De videokaart tekent ze één keer per seizoen; daarna kost het niet meer dan de gewone plaat.
import * as THREE from '../vendor/three.module.min.js';
const mix = (a, b, t) => a + (b - a) * t, cl = (x, a, b) => Math.min(b, Math.max(a, x));
function doek(b, h) { const r = new THREE.WebGLRenderTarget(b, h, { generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false, anisotropy: 4, colorSpace: THREE.SRGBColorSpace }); return r; }
class Stapel { // twijgen op volgorde van achter naar voren
  constructor() { this.p = []; this.u = []; this.c = []; this.i = []; }
  twijg(x, y, s, h, cel, k, spiegel) { const o = this.p.length / 3, c = Math.cos(h), q = Math.sin(h), [cx, cy] = cel, e = .006; for (const [a, b] of [[-.5, 0], [.5, 0], [.5, 1], [-.5, 1]]) { const X = a * s, Y = (b - .5) * s; this.p.push(x + X * c - Y * q, y + X * q + Y * c, 0); this.u.push((cx + e + (spiegel ? .5 - a : a + .5) * (1 - 2 * e)) / 4, 1 - (cy + 1 - e - b * (1 - 2 * e)) / 4); this.c.push(...k); } this.i.push(o, o + 1, o + 2, o, o + 2, o + 3); }
  vorm() { const g = new THREE.BufferGeometry(), f = (n, a, k) => g.setAttribute(n, new THREE.Float32BufferAttribute(a, k)); f('position', this.p, 3); f('uv', this.u, 2); f('color', this.c, 4); g.setIndex(this.i); return g; }
}
function teken(ren, rt, stukken, kleur, mat) { // stukken: [vorm, x, y, b, h] in beeldpunten
  const oud = { rt: ren.getRenderTarget(), auto: ren.autoClear, k: ren.getClearColor(new THREE.Color()), a: ren.getClearAlpha(), s: ren.shadowMap.enabled }, sc = new THREE.Scene(), cm = new THREE.OrthographicCamera(0, 1, 1, 0, -1, 1), m = new THREE.Mesh(undefined, mat); m.frustumCulled = false; sc.add(m); ren.shadowMap.enabled = false; ren.autoClear = false; rt.texture.generateMipmaps = false; rt.scissorTest = false; rt.viewport.set(0, 0, rt.width, rt.height); ren.setRenderTarget(rt); ren.state.buffers.color.setClear(kleur.r, kleur.g, kleur.b, 0, false); ren.clear(true, false, false); rt.scissorTest = true;
  stukken.forEach(([g, x, y, b, h], i) => { rt.viewport.set(x, y, b, h); rt.scissor.set(x, y, b, h); if (i === stukken.length - 1) rt.texture.generateMipmaps = true; ren.setRenderTarget(rt); m.geometry = g; ren.render(sc, cm); g.dispose(); }); ren.setRenderTarget(oud.rt); ren.setClearColor(oud.k, oud.a); ren.autoClear = oud.auto; ren.shadowMap.enabled = oud.s; mat.dispose(); return rt.texture;
}
let rtW = null;
export function bladwand(ren, t, kleur, laag, cel = [0, 0]) { // naadloos vlak van 1,25 m vol blad; in de dekking zit hoe ver elk blad naar voren steekt
  const B = laag ? 512 : 1024; rtW ??= doek(B, B); let s = 90001; const R = () => (s = (s * 16807) % 2147483647) / 2147483647, S = new Stapel(), LG = 6, N = 15; for (let j = 0; j < LG; j++) for (let i = 0; i < N; i++) { const x = (i * .618034 + j * .37 + R() * .1) % 1, y = ((i + .5) / N + j * .13 + R() * .06) % 1, sc = mix(.36, .5, R()), h = (R() - .5) * 2.6, f = (j + R() * .8) / LG, l = mix(.3, 1.5, f ** 1.25), w = (R() - .5) * .06, sp = R() < .5; for (const dx of [-1, 0, 1]) for (const dy of [-1, 0, 1]) { if (x + dx < -.36 || x + dx > 1.36 || y + dy < -.36 || y + dy > 1.36) continue; S.twijg(x + dx, y + dy, sc, h, cel, [l * (1 + w), l, l * (1 - w), .12 + .88 * f], sp); } }
  rtW.texture.wrapS = rtW.texture.wrapT = THREE.RepeatWrapping; const m = new THREE.MeshBasicMaterial({ map: t, vertexColors: true, toneMapped: false, side: THREE.DoubleSide, alphaTest: .5, depthTest: false, depthWrite: false, blending: THREE.NoBlending }); m.onBeforeCompile = q => { q.fragmentShader = q.fragmentShader.replace('#include <color_fragment>', 'diffuseColor.rgb *= vColor.rgb;').replace('#include <opaque_fragment>', 'gl_FragColor = vec4(outgoingLight, vColor.a);'); }; m.customProgramCacheKey = () => 'bladwand';
  return teken(ren, rtW, [[S.vorm(), 0, 0, B, B]], kleur.clone().multiplyScalar(.12), m);
}
