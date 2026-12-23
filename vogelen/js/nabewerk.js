// Nabewerking van het beeld: contactschaduw in hoeken en onder voorwerpen, gloed rond fel licht, kleur en contrast, en verscherping.
// De wereld wordt op een eigen formaat getekend (schaal) en scherp op het scherm gezet, zodat een trager toestel wel soepel maar niet wazig wordt.
import * as THREE from '../vendor/three.module.min.js';
export const kan = (() => { try { const g = document.createElement('canvas').getContext('webgl2'); if (!g) return false; const ok = !!(g.getExtension('EXT_color_buffer_float') || g.getExtension('EXT_color_buffer_half_float')); g.getExtension('WEBGL_lose_context')?.loseContext(); return ok; } catch { return false; } })();
// van mooi naar licht. s: schaal, ao: contactschaduw, gl: gloed, sch: schaduw om de zoveel beelden opnieuw
export const TRAP = [{ s: 1, ao: 1, gl: 1, sch: 2 }, { s: .86, ao: 1, gl: 1, sch: 2 }, { s: .8, ao: 0, gl: 1, sch: 2 }, { s: .68, ao: 0, gl: 1, sch: 3 }, { s: .56, ao: 0, gl: 0, sch: 4 }];
const VS = 'varying vec2 u; void main(){ u = uv; gl_Position = vec4(position.xy, 0., 1.); }';
const PAK = 'vec2 pak(float d){ float a = floor(d * 255.); return vec2(a / 255., d * 255. - a); } float los(vec2 p){ return p.x + p.y / 255.; }';
export function maakNabewerk(ren) {
  const cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), sc = new THREE.Scene(), vlak = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); vlak.frustumCulled = false; sc.add(vlak);
  const M = (fs, uniforms) => new THREE.ShaderMaterial({ vertexShader: VS, fragmentShader: 'precision highp float; varying vec2 u;\n' + fs, uniforms, depthTest: false, depthWrite: false }), T = () => ({ value: null }), V2 = () => ({ value: new THREE.Vector2() });
  const mAo = M(`uniform highp sampler2D tD; uniform vec4 uP; uniform vec2 px; ${PAK}
    float ld(vec2 q){ return uP.w / (texture2D(tD, q).r * 2. - 1. + uP.z); } vec3 pos(vec2 q){ float z = ld(q); return vec3((q * 2. - 1.) / uP.xy * z, -z); }
    void main(){ vec2 f0 = floor(gl_FragCoord.xy), u = (f0 * 2. + .5) * px; vec3 p = pos(u); float z = -p.z; if (z > 420.) { gl_FragColor = vec4(1., 1., 1., 1.); return; }
      vec3 a = pos(u + vec2(px.x, 0.)) - p, b = p - pos(u - vec2(px.x, 0.)), c = pos(u + vec2(0., px.y)) - p, d = p - pos(u - vec2(0., px.y));
      vec3 n = normalize(cross(abs(a.z) < abs(b.z) ? a : b, abs(c.z) < abs(d.z) ? c : d)); float half_ = z / uP.y, R = clamp(half_ * .16, .03, 1.1), rs = R / half_ * .5; vec2 as = vec2(uP.x / uP.y, 1.) * rs;
      vec2 b4 = mod(f0, 4.); float ho = fract((b4.x * 4. + b4.y) * .618034), h = ho * 6.2832, o = 0., st = fract((b4.y * 4. + b4.x) * .754878);
      for (int i = 0; i < 9; i++) { float t = (float(i) + .15 + st * .8) / 9., w = h + float(i) * 2.399963; vec3 v = pos(u + vec2(cos(w), sin(w)) * as * t) - p; float vv = dot(v, v), f = max(0., 1. - vv / (R * R)); o += f * f * max(0., dot(v, n) - .012 * R - z * .0006) / (sqrt(vv) + .02 * R); }
      gl_FragColor = vec4(mix(clamp(1. - o / 9. * 3.1, 0., 1.), 1., smoothstep(140., 420., z)), pak(min(.999, log2(1. + z) / 12.)), 1.); }`, { tD: T(), uP: { value: new THREE.Vector4() }, px: V2() });
  const mVeeg = M(`uniform sampler2D tA; uniform vec2 px; ${PAK} void main(){ vec4 c = texture2D(tA, u); float d = los(c.yz), s = 0., w = 0.; for (int i = 0; i < 4; i++) for (int j = 0; j < 4; j++) { vec4 q = texture2D(tA, u + (vec2(float(i), float(j)) - 1.5) * px); float k = max(.001, 1. - abs(los(q.yz) - d) * 160.); s += q.x * k; w += k; } gl_FragColor = vec4(s / w, c.yz, 1.); }`, { tA: T(), px: V2() });
  const mNeer = M('uniform sampler2D t; uniform vec2 px; uniform float eerst; vec3 g(vec2 o){ vec3 c = min(texture2D(t, u + o * px).rgb, vec3(24.)); if (eerst > 0.) { float l = max(c.r, max(c.g, c.b)); c *= smoothstep(1.05, 2.6, l); c /= 1. + l * .12; } return c; } void main(){ gl_FragColor = vec4((g(vec2(-1., -1.)) + g(vec2(1., -1.)) + g(vec2(-1., 1.)) + g(vec2(1., 1.))) * .18 + g(vec2(0.)) * .28, 1.); }', { t: T(), px: V2(), eerst: { value: 0 } });
  const mOp = M('uniform sampler2D t; uniform vec2 px; vec3 g(float a, float b){ return texture2D(t, u + vec2(a, b) * px).rgb; } void main(){ gl_FragColor = vec4((g(-1., -1.) + g(1., -1.) + g(-1., 1.) + g(1., 1.) + 2. * (g(0., -1.) + g(0., 1.) + g(-1., 0.) + g(1., 0.)) + 4. * g(0., 0.)) / 16., .62); }', { t: T(), px: V2() }); mOp.blending = THREE.CustomBlending; mOp.blendSrc = THREE.SrcAlphaFactor; mOp.blendDst = THREE.OneFactor; mOp.transparent = true;
  const mEind = M(`uniform sampler2D tK, tA, tG; uniform vec2 px; uniform float uAo, uGl, uScherp, uStijl, uWarm;
    vec3 s(vec2 o){ return max(texture2D(tK, u + o * px).rgb, 0.); } vec3 r(vec3 c){ return c / (1. + max(c.r, max(c.g, c.b))); }
    void main(){ vec3 c0 = s(vec2(0.)), m = r(c0), a = r(s(vec2(0., 1.))), b = r(s(vec2(0., -1.))), c = r(s(vec2(1., 0.))), d = r(s(vec2(-1., 0.))), lo = min(m, min(min(a, b), min(c, d))), hi = max(m, max(max(a, b), max(c, d)));
      vec3 w = -sqrt(clamp(min(lo, 1. - hi) / max(hi, 1e-4), 0., 1.)) * uScherp, k = clamp((m + (a + b + c + d) * w) / (1. + 4. * w), 0., .985); k = k / (1. - max(k.r, max(k.g, k.b)));
      if (uAo > 0.) { float o = texture2D(tA, u).r; float l = dot(k, vec3(.3, .59, .11)); k *= mix(vec3(1.), mix(vec3(o * .96, o * .98, min(1., o * 1.04)), vec3(1.), smoothstep(1.2, 4., l)), uAo); }
      if (uGl > 0.) k += texture2D(tG, u).rgb * uGl;
      gl_FragColor = vec4(k, 1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      if (uStijl > 0.) { vec3 g = gl_FragColor.rgb; float l = dot(g, vec3(.299, .587, .114)); g = mix(vec3(l), g, mix(1.06, .97, smoothstep(.0, .35, g.g - max(g.r, g.b)))); g = pow(g, vec3(.93)); g = mix(g, g * g * (3. - 2. * g), .24); g += mix(vec3(-.012, .0, .022), vec3(.022, .008, -.02) * (.6 + uWarm), smoothstep(.12, .75, l)) * smoothstep(0., .08, l); vec2 v = u - .5; g *= 1. - dot(v, v) * .34; gl_FragColor.rgb = mix(gl_FragColor.rgb, g, uStijl); }
      gl_FragColor.rgb += (fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715)))) - .5) / 255.; }`, { tK: T(), tA: T(), tG: T(), px: V2(), uAo: { value: 1 }, uGl: { value: 0 }, uScherp: { value: .12 }, uStijl: { value: 1 }, uWarm: { value: 0 } });
  const klein = () => new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, depthBuffer: false }), hoofd = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: 4 }), a1 = new THREE.WebGLRenderTarget(4, 4, { depthBuffer: false, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter }), a2 = new THREE.WebGLRenderTarget(4, 4, { depthBuffer: false }), G = [0, 1, 2, 3].map(klein); hoofd.depthTexture = new THREE.DepthTexture(4, 4, THREE.UnsignedIntType);
  const N = { hoofd, trap: TRAP[0], stijl: 1, warm: 0, w: 4, h: 4 }, maat = new THREE.Vector2(), pas = (m, doel) => { vlak.material = m; ren.setRenderTarget(doel); ren.render(sc, cam); };
  N.maat = () => { ren.getDrawingBufferSize(maat); const w = N.w = Math.max(2, Math.round(maat.x * N.trap.s)), h = N.h = Math.max(2, Math.round(maat.y * N.trap.s)); hoofd.setSize(w, h); a1.setSize(w >> 1, h >> 1); a2.setSize(w >> 1, h >> 1); G.forEach((g, i) => g.setSize(Math.max(2, w >> i + 2), Math.max(2, h >> i + 2))); };
  N.zet = i => { N.trap = TRAP[i]; N.maat(); };
  N.teken = (scene, camera) => {
    const t = N.trap, kaal = !N.stijl, auto = ren.autoClear; ren.setRenderTarget(hoofd); ren.render(scene, camera); const sm = ren.shadowMap.autoUpdate; ren.shadowMap.autoUpdate = false; ren.autoClear = false;
    const e = camera.projectionMatrix.elements, ao = t.ao && !kaal, gl = t.gl && !kaal;
    if (ao) { mAo.uniforms.tD.value = hoofd.depthTexture; mAo.uniforms.uP.value.set(e[0], e[5], e[10], e[14]); mAo.uniforms.px.value.set(1 / N.w, 1 / N.h); pas(mAo, a1); mVeeg.uniforms.tA.value = a1.texture; mVeeg.uniforms.px.value.set(1 / a1.width, 1 / a1.height); pas(mVeeg, a2); }
    if (gl) { let van = hoofd; G.forEach((g, i) => { mNeer.uniforms.t.value = van.texture; mNeer.uniforms.px.value.set(1.2 / van.width, 1.2 / van.height); mNeer.uniforms.eerst.value = i ? 0 : 1; pas(mNeer, g); van = g; }); for (let i = 3; i > 0; i--) { mOp.uniforms.t.value = G[i].texture; mOp.uniforms.px.value.set(1 / G[i].width, 1 / G[i].height); pas(mOp, G[i - 1]); } }
    const u = mEind.uniforms; u.tK.value = hoofd.texture; u.tA.value = a2.texture; u.tG.value = G[0].texture; u.px.value.set(1 / N.w, 1 / N.h); u.uAo.value = ao ? .9 : 0; u.uGl.value = gl ? .34 : 0; u.uStijl.value = N.stijl; u.uWarm.value = N.warm; u.uScherp.value = kaal ? 0 : .125 + (1 - t.s) * .12; pas(mEind, null);
    ren.autoClear = auto; ren.shadowMap.autoUpdate = sm;
  };
  return N;
}
