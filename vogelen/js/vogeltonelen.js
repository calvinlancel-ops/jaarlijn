// Vogels in een eigen toneel: op een vaste plek of op een vast moment gebeurt hier iets wat je elders niet ziet
import * as ransboom from './ransboom.js';
const L = [ransboom];
export function stap(dt) { for (const q of L) q.stap(dt); }
export const test = { ransboom };
