// Ruis van een plaatje. Bijna elk materiaal rekent per beeldpunt een paar keer (het wegdek zelfs veertig keer) dezelfde soort ruis uit: vier willekeurige getallen op de hoeken van een vakje, met een zachte overgang ertussen.
// Hier staan die vier getallen al klaar in één plaatje: één keer kijken in plaats van vier keer rekenen. Het verloop zelf blijft gewoon uitgerekend, dus ook van dichtbij is het glad.
// Dat scheelt niet alleen per beeldpunt. Windows vertaalt elk tekenprogramma eerst zelf, en dat gaat hierdoor de helft vlugger.
const N2 = /float (\w+)\(vec2 (\w+)\)\s*\{\s*vec2 i ?= ?floor\(\2\), ?f ?= ?(?:\2 - i|fract\(\2\)); ?f ?(?:=|\*=) ?[^;]*; ?return mix\(mix\([^;]*;\s*\}/g, N3 = /float (\w+)\(vec3 (\w+)\)\s*\{\s*vec3 i ?= ?floor\(\2\), ?f ?= ?(?:\2 - i|fract\(\2\)); ?f ?(?:=|\*=) ?[^;]*; ?return mix\(mix\(mix\([^;]*;\s*\}/g;
const HAAL = 'mix(mix(k.x, k.y, f.x), mix(k.z, k.w, f.x), f.y)', BIJ = 'precision highp float;\nuniform highp sampler2D tKorrel;';
/** vervangt in de tekst van een programma elke uitgerekende ruis door het plaatje */
export function korrel(t) {
  let n = 0; if (!t.includes('return mix(mix(')) return t; const a = t.replace(N2, (h, naam) => naam === 'nq' /* deze heeft een eigen zaad */ ? h : (n++, `float ${naam}(vec2 p) { vec2 i = floor(p), f = p - i; f = f * f * (3. - 2. * f); vec4 k = texelFetch(tKorrel, ivec2(i) & 255, 0); return ${HAAL}; }`))
    .replace(N3, (h, naam) => (n++, `float ${naam}(vec3 p) { vec3 i = floor(p), f = p - i; f = f * f * (3. - 2. * f); ivec2 j = ivec2(i.xy) + ivec2(37, 17) * int(i.z); vec4 k = mix(texelFetch(tKorrel, j & 255, 0), texelFetch(tKorrel, (j + ivec2(37, 17)) & 255, 0), f.z); return ${HAAL}; }`));
  return n && a.includes('precision highp float;') ? a.replace('precision highp float;', BIJ) : t;
}
// het plaatje hangt op de op één na laatste plek van de videokaart: three gebruikt de eerste zestien voor materialen en de allerlaatste als kladplek, dus hier blijft het hangen
let plek = 0; function hang(gl) {
  const M = 256, v = new Uint8Array(M * M), D = new Uint8Array(M * M * 4); let s = 90210; for (let i = 0; i < v.length; i++) { s = Math.imul(s ^ s >>> 15, 1 | s); s = s + Math.imul(s ^ s >>> 7, 61 | s) ^ s; v[i] = (s ^ s >>> 14) >>> 24; s = s + 0x6D2B79F5 | 0; }
  for (let y = 0; y < M; y++) for (let x = 0; x < M; x++) { const o = (y * M + x) * 4, x1 = x + 1 & 255, y1 = (y + 1 & 255) * M; D[o] = v[y * M + x]; D[o + 1] = v[y * M + x1]; D[o + 2] = v[y1 + x]; D[o + 3] = v[y1 + x1]; }
  const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + plek); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, M, M, 0, gl.RGBA, gl.UNSIGNED_BYTE, D);
  for (const [a, b] of [[gl.TEXTURE_MIN_FILTER, gl.NEAREST], [gl.TEXTURE_MAG_FILTER, gl.NEAREST], [gl.TEXTURE_WRAP_S, gl.REPEAT], [gl.TEXTURE_WRAP_T, gl.REPEAT]]) gl.texParameteri(gl.TEXTURE_2D, a, b); gl.activeTexture(gl.TEXTURE0);
}
/** sluit het aan op een tekenaar: vanaf nu gaat elk programma langs korrel() */
export function sluitKorrel(ren) {
  const gl = ren.getContext(), bron = gl.shaderSource; plek = gl.getParameter(gl.MAX_COMBINED_TEXTURE_IMAGE_UNITS) - 2; if (plek < 16) return; hang(gl); ren.domElement.addEventListener('webglcontextrestored', () => hang(gl)); gl.shaderSource = (s, t) => bron.call(gl, s, korrel(t));
}
/** een programma dat net af is, weten laten waar het plaatje hangt */
export function wijs(ren, p) { if (plek < 16) return; const gl = ren.getContext(), l = gl.getUniformLocation(p.program, 'tKorrel'); if (!l) return; const nu = gl.getParameter(gl.CURRENT_PROGRAM); gl.useProgram(p.program); gl.uniform1i(l, plek); if (ren.info.programs.some(q => q.program === nu)) gl.useProgram(nu); /* het vorige kan net opgeruimd zijn */ }
