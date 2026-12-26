// Slijtage en glans van donkere veren. Geen zwarte vogel is egaal zwart: slagpennen van een merel zijn bruin en hebben lichte, versleten randen, een kraai glimt als satijn, een merel is dof, een zwarte roodstaart roetig.
// soort: [kleur waar de veer naartoe slijt, hoeveel aan de slagpennen, hoeveel aan de rand van de dekveren, matte glans van het lijf (1 = gewoon)]
import * as THREE from '../vendor/three.module.min.js';
const GEWOON = ['2c2720', .4, 0, 1], T = {
  merel: ['46342a', .5, .2, .5], beflijster: ['5a4c3c', .7, .3, .5], spreeuw: ['5a4430', .8, .25, 1], 'zwarte-roodstaart': ['3c3a38', .6, .25, .45], kauw: ['3a3634', .5, .12, .8], roek: ['342c26', .45, .06, 1.1], raaf: ['2e2824', .35, .04, 1.25], 'zwarte-kraai': ['3c3028', .5, .08, 1.1], 'bonte-kraai': ['3c3028', .5, .08, 1.1],
  meerkoet: ['3a342e', .6, .1, .55], waterhoen: ['4a3a28', .7, .2, .6], aalscholver: ['4a3c2c', .7, .1, .9], kuifaalscholver: ['4a3c2c', .6, .1, .9], gierzwaluw: ['4a3e30', .8, .3, .5], alpengierzwaluw: ['5a4a3a', .7, .3, .5], 'zwarte-specht': ['3e2e22', .7, .1, .75], 'zwarte-zee-eend': ['4a4036', .6, .15, .7], 'grote-zee-eend': ['4a4036', .6, .12, .7],
  'zwarte-stern': ['4a4a4c', .4, .1, .5], 'zwarte-ooievaar': ['3a2c26', .5, .06, 1.1], scholekster: ['4a3c30', .6, .16, .6], boerenzwaluw: ['3a342e', .5, .05, 1], huiszwaluw: ['3a342e', .6, .08, .9], zeekoet: ['4a3e34', .6, .2, .5], alk: ['3a332c', .6, .15, .6], 'zwarte-wouw': ['5a4632', .7, .3, .6], ekster: ['2e2a28', .3, .03, 1], kievit: ['3a2e26', .5, .05, 1],
  'kleine-mantelmeeuw': ['4a4440', .6, .08, .7], 'grote-mantelmeeuw': ['4a4038', .6, .1, .6], koekoek: ['5a4c40', .6, .2, .8], houtduif: ['4a4440', .6, .12, .9], 'jan-van-gent': ['4a3a2c', .7, .1, .7], ooievaar: ['3e342c', .6, .08, .8], kokmeeuw: ['3e3834', .4, 0, .9], zilvermeeuw: ['3e3834', .5, 0, .9]
};
export const slijt = id => { const q = T[id] ?? GEWOON, k = new THREE.Color('#' + q[0]); return { uSlijt: { value: new THREE.Vector4(k.r, k.g, k.b, q[1]) }, uSlijt2: { value: new THREE.Vector2(q[2], q[3]) } }; };
export const SLIJT_F = 'uniform vec4 uSlijt; uniform vec2 uSlijt2;\n';
// randen van de dekveren op vleugel en rug: donker hart, bruin versleten zoom (kv, rr en ku komen uit KAART_BEELD)
export const SLIJT_KAART = 'float slk = dkr * uSlijt2.x * step(.625, vMapUv.x) * (.45 + 1.1 * hk(kz * 23.)); kv = mix(kv, uSlijt.rgb, slk * smoothstep(.5, .95, max(rr, ku) + (rf - .5) * .2));';
