// Weer, licht en alles wat het weer achterlaat: één haak voor blad, sporen, schuilende mensen, stormschade, mistslierten, kaatslicht en natte ruiten.
import * as strooi from './strooi.js';
import * as G from './game.js';
import * as blad from './blad.js';
import * as prenten from './prenten.js';
import * as mist from './mist.js';
import * as weerkaats from './weerkaats.js';
import * as ruit from './ruit.js';
import * as storm from './storm.js';
import * as gelaat from './gelaat.js';
import * as praat from './praat.js';
import * as rook from './rook.js';
import * as zeevonk from './zeevonk.js';
import * as molshoop from './molshoop.js';
import * as zandhoop from './zandhoop.js';
import * as schepen from './schepen.js';
import { LAPTOP, LICHT } from './stand.js';
let zode = null, bodem = null, loof = null, onder = null, gras = null; if (LICHT) import('./graslicht.js').then(m => { gras = m; }); if (LAPTOP) { import('./onderwater.js').then(m => { onder = m; }); import('./zode.js').then(m => { zode = m; }); import('./bodem.js').then(m => { bodem = m; }); import('./loof.js').then(m => { loof = m; }); } // gras spriet voor spriet, en wat er op de grond ligt
G.haak.prent = prenten.vogel; if (LAPTOP && G.nabeeld) G.nabeeld.tussen.push(mist.pas); if (G.nabeeld) ruit.koppel(G.nabeeld);
export function stap(dt, verkeer, volk) { blad.stap(dt, verkeer); prenten.stap(dt, verkeer, volk); rook.stap(dt); zeevonk.stap(dt); molshoop.stap(); strooi.stap(); ruit.stap(dt); storm.stap(dt); gelaat.stap(dt, praat.bezig()?.mens); gras?.stap(); zandhoop.stap(); schepen.stap(dt); if (LAPTOP) { mist.stap(dt); weerkaats.stap(dt); zode?.stap(); bodem?.stap(dt); loof?.stap(); onder?.stap(dt); } }
export const actie = () => storm.actie();
export const test = { storm: storm.test, blad: blad.test, prenten: prenten.test, rook: rook.test, zeevonk: zeevonk.test, molshoop: molshoop.test, strooi: strooi.test, mist: mist.test, ruit: ruit.test, weerkaats: weerkaats.test, get zode() { return zode?.test; }, get bodem() { return bodem?.test; }, get loof() { return loof?.test; }, get onder() { return onder?.test; } };
