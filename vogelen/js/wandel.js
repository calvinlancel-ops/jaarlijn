// Alles in de wereld nalopen, maar in stukjes: zoveel dingen per keer. Vijftienduizend dingen in één beeld geeft een schokje, tweehonderd merk je niet.
/** geeft een functie die per aanroep `per` dingen bekijkt en waar teruggeeft als alles is geweest */
export function wandel(wortel, doe, per = 500) { const st = [wortel]; return () => { for (let n = 0; n < per; n++) { const o = st.pop(); if (!o) return true; doe(o); const C = o.children; for (let i = C.length; i--;) st.push(C[i]); } return st.length === 0; }; }
