// Een zachte schaduw onder elke vogel die op de grond staat. De gewone schaduw van de zon mist kleine vogels: die begint pas een handbreedte onder het lijf, en dan lijkt een merel op het gras geplakt.
// Alles gaat in één tekenopdracht, met twee driehoeken per vogel. Grote vogels krijgen alleen een vlekje bij hun poten, die hebben hun eigen schaduw al.
import * as THREE from '../vendor/three.module.min.js';
import { grond, nat } from './world.js';
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), zw = (a, b, x) => { x = cl((x - a) / (b - a)); return x * x * (3 - 2 * x); }, MAX = 40, VER = 24;
let net = null, kr = null; const M = new THREE.Matrix4(), X = new THREE.Vector3(), Y = new THREE.Vector3(), Z = new THREE.Vector3();
export const test = { n: 0 };
function maak(scene) {
  const g = new THREE.PlaneGeometry(2, 2); g.rotateX(-Math.PI / 2); g.setAttribute('kracht', kr = new THREE.InstancedBufferAttribute(new Float32Array(MAX * 4), 4)); kr.setUsage(THREE.DynamicDrawUsage);
  const mat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4, vertexShader: 'attribute vec4 kracht; varying vec2 vP; varying vec4 vK; void main() { vP = position.xz; vK = kracht; gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.); }', fragmentShader: 'varying vec2 vP; varying vec4 vK; void main() { float r = dot(vP, vP); if (r > 1.) discard; vec2 q = vP - vK.zw; float a = 1. - (1. - vK.x * smoothstep(1., .25, r)) * (1. - vK.y * smoothstep(.34, 0., dot(q, q))); gl_FragColor = vec4(.01, .014, .004, a); }' });
  net = new THREE.InstancedMesh(g, mat, MAX); net.frustumCulled = false; net.count = 0; net.renderOrder = 1; net.castShadow = net.receiveShadow = false; net.name = 'vogelschaduw'; scene.add(net);
}
const plaat = (v, x, z) => { const p = v.vs_ ??= { x: 1e9, z: 1e9 }; if (Math.abs(p.x - x) + Math.abs(p.z - z) > .03) { p.x = x; p.z = z; const y = grond(x, z); p.y = y; p.hx = (grond(x + .25, z) - y) * 4; p.hz = (grond(x, z + .25) - y) * 4; p.nat = nat(x, z); } return p; };
export function stap(vogels, zonr, zon, P, scene) { // zonr wijst naar de zon toe, zon is zijn kracht van 0 tot 1
  if (!net) maak(scene); let n = 0; const e = Math.max(.2, zonr.y), ks = cl(zon) * zw(.04, .2, zonr.y);
  for (const v of vogels) { if (n >= MAX) break; if (v.st !== 'zit' || !v.m?.visible || v.m.leeg) continue; const x = v.pos.x, z = v.pos.z, af = Math.hypot(x - P.x, z - P.z); if (!(af < VER)) continue; const p = plaat(v, x, z); if (p.nat || Math.abs(v.pos.y - p.y) > .1) continue;
    const cm = v.sp.cm / 100, w = zw(.5, .24, cm), hc = cm * .34, k = ks * w, ox = -zonr.x / e * hc * k, oz = -zonr.z / e * hc * k, l = cm * (.42 + .08 * k), b = cm * .27, m = v.m.matrixWorld.elements, h = Math.hypot(m[0], m[2]) || 1, c = m[0] / h, s = m[2] / h, vaag = zw(VER, VER * .7, af);
    X.set(c, c * p.hx + s * p.hz, s).multiplyScalar(l * 1.25); Z.set(-s, -s * p.hx + c * p.hz, c).multiplyScalar(b * 1.4); Y.set(-p.hx, 1, -p.hz);
    M.makeBasis(X, Y, Z).setPosition(x + ox, p.y + ox * p.hx + oz * p.hz + .012, z + oz); net.setMatrixAt(n, M); kr.setXYZW(n++, (.24 + .42 * k) * vaag, .42 * vaag, -(ox * c + oz * s) / (l * 1.25), (ox * s - oz * c) / (b * 1.4)); /* het donkerste vlekje zit bij de poten, de zonneschaduw valt van de zon af */ }
  test.n = net.count = n; net.visible = n > 0; if (n) { net.instanceMatrix.needsUpdate = true; kr.needsUpdate = true; }
}
