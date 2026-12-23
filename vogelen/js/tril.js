// Een kort tikje in je hand. Android trilt gewoon; op de iPhone geeft alleen een schakelaar een tikje, dus die zetten we onzichtbaar om
let mag = () => true, s = null; export const zetTril = f => { mag = f; };
function schakel() { if (!s) { s = document.createElement('label'); s.setAttribute('aria-hidden', 'true'); s.style.cssText = 'position:fixed;left:-99px;top:0;opacity:0;pointer-events:none'; s.innerHTML = '<input type="checkbox" switch tabindex="-1">'; document.body.append(s); } s.click(); }
export function tril(n = 1) { // onder de 1: heel licht, 1: foto, 2: nieuwe soort, 3: zeldzaam
  if (!mag()) return; try { if (navigator.vibrate) { navigator.vibrate(n < 1 ? 8 : n === 1 ? 22 : n === 2 ? [22, 60, 34] : [22, 50, 28, 50, 60]); return; } for (let i = 0; i < Math.ceil(n); i++) i ? setTimeout(schakel, i * 95) : schakel(); } catch { }
}
