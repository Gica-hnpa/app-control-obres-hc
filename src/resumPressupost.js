// V87.672 · «Resum del pressupost» (l'Héctor, 29/11/2026: «el veia més com un llistat a l'hora d'anar a comprar, que em dona una orientació del
// cost que havia previst segons pressupost; el detall ja el puc anar a buscar al descompost»). Abans («Mà d'obra i materials») tot anava per
// famílies fetes amb paraules i sortia mal ordenat: amb Llafranc, 88.715 € de «Preu pendent d'oferta / validació» a «Maquinària», la mà d'obra
// en 30 files (una per activitat: «Oficial 1a paleta: ajudes, regates…») i els industrials com «Oferta ENERMAT · ref. 13.01» sense la partida.
//
// resumPressupost(partides, {partsOf, num}) → {total, G, hores, empreses, pendents, ma, mat, alt, sensePreu, nSense, nAmb}
//   partsOf(r) = el descompost de la partida per unitat ({grups:[{k:'ma'|'mat'|'alt'|'ind', linies}], pcts:[{nom, imp}], preu}) o null
//   G = imports per grup: ind (industrials), pend (pendent d'oferta), ma, mat, alt (maquinària, runa i mitjans auxiliars), pct (CI, DGE, BI…),
//       sense (partides sense descompost), ajust (diferència entre el preu de la partida i el del seu descompost)

const norm = s => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[·'’.,;:()/-]+/g, ' ').replace(/\s+/g, ' ').trim();
const n0 = v => { const x = typeof v === 'number' ? v : parseFloat(String(v ?? '').replace(/\./g, '').replace(',', '.')); return Number.isFinite(x) ? x : 0; };

// les línies que esperen el preu d'un industrial («Preu pendent d'oferta / validació», «pendent de pressupost»…)
export const esPendent = c => /pendent d.?(oferta|pressupost|preu|validaci)|preu pendent|a falta d.?oferta|pendiente de oferta/i.test(String(c || ''));
// partida alçada: la quantitat del descompost no diu res (89,52 p.a. sumats d'obres diferents)
export const esAlcat = u => /^(p\s*a|pa|u\s*a|ua|pla|partida|global|glob|ta)$/.test(norm(u));

// la categoria de la mà d'obra, sense l'activitat («Oficial 1a paleta: ajudes, regates i arquetes» → «Oficial 1a»)
export function categoriaMa(c) {
  const s = norm(c);
  if (/encarregat|capatac|encargado/.test(s)) return 'Encarregat';
  if (/oficial\s*(2|segona|segunda)/.test(s)) return 'Oficial 2a';
  if (/oficial|official/.test(s)) return 'Oficial 1a';
  if (/\bpeo\b|\bpeon\b|manobre|ajudant|ayudante|aprenent/.test(s)) return 'Peó';
  const t = String(c || '').split(':')[0].trim();
  return t ? t.charAt(0).toUpperCase() + t.slice(1) : 'Mà d’obra';
}

// l'empresa d'una línia d'industrial («Oferta ENERMAT · ref. 13.01» → «ENERMAT»)
export function empresaInd(c) {
  const s = String(c || '').trim();
  let m = s.match(/^oferta\s+(?:de\s+)?(.+?)(?:\s*[·|]\s*ref\b.*)?$/i); if (m) return m[1].trim();
  m = s.match(/^(.+?)\s*[·|]\s*ref\b/i); if (m) return m[1].trim();
  return '';
}

function afegeix(map, key, x, q, codi) {
  const e = map.get(key) || { concepte: x.concepte, ut: x.ut, q: 0, imp: 0, alcat: x.alcat, min: null, max: null, cods: [] };
  e.q += x.q * q; e.imp += x.imp * q;
  if (x.pu > 0) { e.min = e.min == null ? x.pu : Math.min(e.min, x.pu); e.max = e.max == null ? x.pu : Math.max(e.max, x.pu); }
  if (codi && !e.cods.includes(codi)) e.cods.push(codi);
  map.set(key, e);
}

export function resumPressupost(partides = [], { partsOf = () => null, num = n0 } = {}) {
  const G = { ind: 0, pend: 0, ma: 0, mat: 0, alt: 0, pct: 0, sense: 0, ajust: 0 };
  let total = 0, hores = 0, nSense = 0, nAmb = 0;
  const sensePreu = [], pendents = [], emp = new Map(), ma = new Map(), mat = new Map(), alt = new Map(), pcts = {};
  for (const r of partides || []) {
    if (!r) continue;
    const q = num(r.q), pu = num(r.pu), imp = q * pu; total += imp;
    if (!q) continue;
    if (!pu) { if (String(r.concepte || '').trim()) sensePreu.push(r.codi || r.concepte || '—'); continue; }
    const pp = partsOf(r);
    if (!pp || !pp.grups?.length) { G.sense += imp; if (Math.abs(imp) > 0.004) nSense++; continue; }
    nAmb++;
    const codi = String(r.codi || '').trim(), nomP = String(r.concepte || '').trim();
    for (const g of pp.grups) for (const l of g.linies || []) {
      const lq = num(l.q), lt = num(l.total), lpu = num(l.pu);
      if (Math.abs(lt) < 0.0005) continue;
      const x = { concepte: String(l.concepte || '—').trim(), ut: String(l.ut || '').trim(), q: lq, imp: lt, pu: lpu, alcat: esAlcat(l.ut) };
      if (esPendent(x.concepte)) { G.pend += lt * q; pendents.push({ codi, concepte: nomP, imp: lt * q }); continue; }
      if (g.k === 'ind') {
        G.ind += lt * q; const e = empresaInd(x.concepte) || 'Altres';
        const v = emp.get(e) || { nom: e, imp: 0, partides: [] }; v.imp += lt * q; v.partides.push({ codi, concepte: nomP || x.concepte, imp: lt * q }); emp.set(e, v);
        continue;
      }
      if (g.k === 'ma') {
        G.ma += lt * q; const h = /^h/i.test(x.ut) ? lq * q : 0; hores += h;
        const cat = categoriaMa(x.concepte), v = ma.get(cat) || { cat, h: 0, imp: 0 }; v.h += h; v.imp += lt * q; ma.set(cat, v);
        continue;
      }
      const key = norm(x.concepte) + '|' + (x.alcat ? 'pa' : norm(x.ut));
      if (g.k === 'mat') { G.mat += lt * q; afegeix(mat, key, x, q, codi); }
      else { G.alt += lt * q; afegeix(alt, key, x, q, codi); }
    }
    for (const p of pp.pcts || []) { G.pct += num(p.imp) * q; pcts[p.nom] = (pcts[p.nom] || 0) + num(p.imp) * q; }
    G.ajust += imp - num(pp.preu) * q;
  }
  const ordena = m => [...m.values()].filter(x => Math.abs(x.imp) > 0.004).sort((a, b) => b.imp - a.imp);
  return {
    total, G, hores, nSense, nAmb, sensePreu, pcts,
    empreses: ordena(emp).map(e => ({ ...e, partides: e.partides.sort((a, b) => b.imp - a.imp) })),
    pendents: pendents.sort((a, b) => b.imp - a.imp),
    ma: ordena(ma).map(x => ({ ...x, preu: x.h > 0 ? x.imp / x.h : 0 })),
    mat: ordena(mat), alt: ordena(alt),
  };
}
