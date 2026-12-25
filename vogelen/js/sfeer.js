// Weer, licht en alles wat het weer achterlaat: één haak voor blad, sporen, schuilende mensen, stormschade, mistslierten, kaatslicht en natte ruiten.
import * as G from './game.js';
import * as blad from './blad.js';
import * as prenten from './prenten.js';
import * as mist from './mist.js';
import * as weerkaats from './weerkaats.js';
import * as ruit from './ruit.js';
import * as storm from './storm.js';
import * as gelaat from './gelaat.js';
import * as praat from './praat.js';
import { LAPTOP } from './stand.js';
G.haak.prent = prenten.vogel; if (LAPTOP && G.nabeeld) G.nabeeld.tussen.push(mist.pas); if (G.nabeeld) ruit.koppel(G.nabeeld);
export function stap(dt, verkeer, volk) { blad.stap(dt, verkeer); prenten.stap(dt, verkeer, volk); ruit.stap(dt); storm.stap(dt); gelaat.stap(dt, praat.bezig()?.mens); if (LAPTOP) { mist.stap(dt); weerkaats.stap(dt); } }
export const actie = () => storm.actie();
export const test = { storm: storm.test, blad: blad.test, prenten: prenten.test, mist: mist.test, ruit: ruit.test, weerkaats: weerkaats.test };
