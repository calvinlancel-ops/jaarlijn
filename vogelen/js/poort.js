// De poort naar de videokaart. Een nieuw tekenprogramma klaarmaken kost de kaart soms seconden. Vroeg het spel er te vroeg naar, dan stond alles stil: het spel, en ook de app eromheen.
// Daarom: er zijn er nooit meer dan een paar tegelijk onderweg, en wat nog niet klaar is slaan we dat beeld gewoon over. Het verschijnt zodra het kan.
import * as THREE from '../vendor/three.module.min.js';
import { LICHT } from './stand.js';
import { hoekpunten } from './hoekpunt.js';
/** k: tot hoeveel keer zijn eigen straal je iets nog ziet (0: alles tekenen), s: kleinste ding dat schaduw geeft */
export const klein = { k: 0, s: 0 };
const teKlein = (cam, geo, obj) => { const b = geo.boundingSphere; if (!b || obj.isInstancedMesh || obj.isSkinnedMesh || obj.isSprite || obj.isPoints || obj.isLine) return false; const e = obj.matrixWorld.elements, r = b.radius * Math.sqrt(Math.max(e[0] * e[0] + e[1] * e[1] + e[2] * e[2], e[4] * e[4] + e[5] * e[5] + e[6] * e[6], e[8] * e[8] + e[9] * e[9] + e[10] * e[10])); if (!cam.isPerspectiveCamera) return r < klein.s; if (r > 8) return false;
  const c = b.center, p = cam.matrixWorld.elements, x = e[0] * c.x + e[4] * c.y + e[8] * c.z + e[12] - p[12], y = e[1] * c.x + e[5] * c.y + e[9] * c.z + e[13] - p[13], z = e[2] * c.x + e[6] * c.y + e[10] * c.z + e[14] - p[14]; return x * x + y * y + z * z > r * r * klein.k * klein.k; };
const WACHT = { wacht: 1 }, bezig = new Set(); let mag = 1, vrij = 0, klok = 0, MAX = 1, par = false;
export const onderweg = () => bezig.size, ruimte = () => MAX - bezig.size;
/** kijkt welke programma's af zijn en rondt er een paar af. Vaker dan eens per 40 ms heeft geen zin: elke vraag houdt de videokaart even op */
export function kijk(om = 40) { const t = performance.now(); if (t - klok < om) return; klok = t; mag = 1; let n = 0; for (const p of bezig) { if (!p.program) { bezig.delete(p); continue; } if (par ? !p.isReady() : n) continue; p.af = true; vrij++; try { p.getUniforms(); } finally { vrij--; bezig.delete(p); } if (++n > 2) break; } }
export function poort(ren, wereld) {
  hoekpunten(ren); par = !!ren.getContext().getExtension('KHR_parallel_shader_compile'); MAX = par ? Math.max(3, Math.min(8, (navigator.hardwareConcurrency ?? 4) - 1)) : 1; ren.debug.checkShaderErrors = /^(localhost|127\.)/.test(location.hostname);
  const L = ren.info.programs, duw = L.push, echt = ren.renderBufferDirect;
  L.push = function (p) { const haal = p.getUniforms; bezig.add(p); p.getUniforms = function () { if (!vrij) { if (par ? !p.af : !mag) throw WACHT; mag = par ? 1 : 0; } bezig.delete(p); p.getUniforms = haal; return haal.call(p); }; return duw.call(this, p); };
  // de losse vlakken van de nabewerking en kleine hulpbeelden mogen wel wachten: zonder die is er geen beeld
  ren.renderBufferDirect = function (cam, sc, geo, mat, obj, deel) {
    if (sc !== null && sc !== wereld) { vrij++; try { echt.call(this, cam, sc, geo, mat, obj, deel); } finally { vrij--; } return; }
    if (klein.k && teKlein(cam, geo, obj)) return; if (bezig.size >= MAX && !ren.properties.get(mat).currentProgram) return;
    try { echt.call(this, cam, sc, geo, mat, obj, deel); } catch (e) { if (e !== WACHT) throw e; }
  };
}
/** maakt de programma's van een lijst voorwerpen klaar, een paar tegelijk. zeg(deel) meldt hoe ver het is; na ms stopt het wachten, de rest komt vanzelf */
export async function maakKlaar(L, pak, zeg, ms = 25000) {
  const t0 = performance.now(), N = L.length; let i = 0; for (;;) { kijk(10); const t = performance.now(); while (i < N && bezig.size < MAX && performance.now() - t < 50) pak([L[i++]]);
    zeg?.(N ? (i - bezig.size * .8) / N : 1); if (i >= N && !bezig.size || t - t0 > ms) break; await new Promise(r => setTimeout(r, 8)); } return L.slice(i);
}
// ───── wat je niet ziet hoeft ook niet elk beeld doorgerekend ─────
// three rekent van elk voorwerp de plek in de wereld uit, ook van wat ver weg is en uit staat. Dat kostte in het dorp een kwart van alle rekentijd.
const P = THREE.Object3D.prototype, reken = P.updateMatrixWorld; let binnen = false, nr = 0;
P.updateMatrixWorld = function (dwing) { if (binnen && !this.visible && (nr + this.id) % 24) { if (dwing) this.matrixWorldNeedsUpdate = true; return; } if (!binnen || !LICHT || this.isBone || !this.matrixAutoUpdate || !this.matrixWorldAutoUpdate || this.updateMatrixWorld !== vlug) return reken.call(this, dwing);
  const p = this.position, q = this.quaternion, s = this.scale, o = this.wasM ??= new Float64Array(10).fill(NaN); /* wie stil staat houdt zijn matrix: vergelijken kost veel minder dan uitrekenen */
  if (p.x !== o[0] || p.y !== o[1] || p.z !== o[2] || q._x !== o[3] || q._y !== o[4] || q._z !== o[5] || q._w !== o[6] || s.x !== o[7] || s.y !== o[8] || s.z !== o[9]) { o[0] = p.x; o[1] = p.y; o[2] = p.z; o[3] = q._x; o[4] = q._y; o[5] = q._z; o[6] = q._w; o[7] = s.x; o[8] = s.y; o[9] = s.z; this.updateMatrix(); }
  if (this.wasP !== this.parent) { this.wasP = this.parent; this.matrixWorldNeedsUpdate = true; } if (this.matrixWorldNeedsUpdate || dwing) { if (this.parent === null) this.matrixWorld.copy(this.matrix); else this.matrixWorld.multiplyMatrices(this.parent.matrixWorld, this.matrix); this.matrixWorldNeedsUpdate = false; dwing = true; }
  const C = this.children; for (let i = 0, n = C.length; i < n; i++) C[i].updateMatrixWorld(dwing); };
const vlug = P.updateMatrixWorld;
export function spaar(scene) { let n = 0; scene.updateMatrixWorld = function (dwing) { nr++; binnen = n++ > 30; /* de eerste beelden alles, dan staat alles op zijn plek */ try { reken.call(this, dwing); } finally { binnen = false; } }; }
