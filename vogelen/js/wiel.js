// Eén wiel met al je spullen: indrukken, schuiven en loslaten. Zonder te schuiven blijft het openstaan, dan kies je met een tweede tik
export function maakWiel({ knop, el, I, items, doe, open: bijOpen }) {
  let open = false, id = null, hier = null, vers = false, raak = false, px = 0, py = 0; const V = new Map(), n = items.length;
  el.innerHTML = '<i class="hart"></i>' + items.map(([k, naam]) => `<button data-g="${k}" aria-label="${naam}">${I[k]}<span>${naam}</span></button>`).join(''); const hart = el.firstChild, B = [...el.querySelectorAll('button')];
  function leg() { // rond het midden van het scherm, net boven de knop, en altijd helemaal in beeld
    const w = innerWidth, h = innerHeight, r = Math.min(118, w / 2 - 42, h / 2 - 44), k = knop.getBoundingClientRect(), cx = Math.min(w - r - 40, Math.max(r + 40, k.x + k.width / 2)), cy = Math.min(h - r - 46, k.y - r - 34 > r + 40 ? k.y - r - 34 : h / 2); el.style.left = cx + 'px'; el.style.top = cy + 'px'; hart.style.width = hart.style.height = r * 2 + 86 + 'px'; V.clear();
    B.forEach((b, i) => { const a = -Math.PI / 2 + i / n * Math.PI * 2, x = Math.cos(a) * r, y = Math.sin(a) * r; b.style.transform = `translate(${x - 33}px,${y - 30}px)`; V.set(b, [cx + x, cy + y]); });
  }
  const licht = b => { if (b === hier) return; hier?.classList.remove('hier'); hier = b; b?.classList.add('hier'); }, bij = e => { let q = null, d = 46; for (const [b, [x, y]] of V) { const l = Math.hypot(e.clientX - x, e.clientY - y); if (l < d) { d = l; q = b; } } return q; };
  const zet = v => { if (v === open) return; open = v; el.hidden = !v; knop.setAttribute('aria-expanded', v); licht(null); if (v) { leg(); bijOpen?.(); } }, kies = b => { zet(false); doe(b.dataset.g); };
  knop.addEventListener('pointerdown', e => { e.preventDefault(); vers = !open; raak = false; px = e.clientX; py = e.clientY; id = e.pointerId; try { knop.setPointerCapture(id); } catch { } zet(true); });
  knop.addEventListener('pointermove', e => { if (e.pointerId === id && open && (raak ||= Math.hypot(e.clientX - px, e.clientY - py) > 16)) licht(bij(e)); });
  for (const s of ['pointerup', 'pointercancel']) knop.addEventListener(s, e => { if (e.pointerId !== id) return; id = null; const b = s === 'pointerup' && raak ? bij(e) : null; if (b) kies(b); else if (!vers || raak) zet(false); });
  knop.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); zet(!open); if (open) B[0].focus(); } });
  el.addEventListener('click', e => { const b = e.target.closest('button') ?? bij(e); if (b) kies(b); else zet(false); }); addEventListener('resize', () => open && leg()); return { zet, knoppen: B, get open() { return open; } };
}
