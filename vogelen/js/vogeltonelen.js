// Vogels in een eigen toneel: op een vaste plek of op een vast moment gebeurt hier iets wat je elders niet ziet
import * as ransboom from './ransboom.js';
import * as visroof from './visroof.js';
import * as draadzwaluw from './draadzwaluw.js';
import * as plukplaats from './plukplaats.js';
const L = [ransboom, visroof, draadzwaluw, plukplaats];
export function stap(dt) { for (const q of L) q.stap(dt); }
export const test = { ransboom, visroof, draadzwaluw, plukplaats };
