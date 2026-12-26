// V87.368 · Pressupost automàtic a partir dels amidaments (encàrrec de l'Héctor del 24/10/2026: «fer-ho automàticament un cop entrats
// els amidaments en Excel o BC3 —el PDF, si no hi ha més remei, revisant-lo bé—; els preus de la construcció de Girona; si hi ha alguna
// partida que no sap interpretar, que la IA busqui el preu amb el descompost en el mateix format que el BC3; i tenir sempre en compte
// l'adreça, els accessos dels materials, els permisos i la logística, que poden abaratir o encarir el pressupost»).
// Funcions pures (es proven sense navegador: tools/proves/preusautounit.mjs):
//   · llegirBancBc3(text)            → un banc de preus en BC3 (BEDEC, TCQ, Presto, CYPE…) amb el descompost de cada partida
//   · taulaDescomp(descomp, pu, nom) → el descompost en el format de l'app (descompostTable)
//   · fesIndex(items) / buscaPreu(partida, index) → el preu d'un amidament: pel codi o per una partida semblant amb la mateixa unitat
//   · partidesLogistica(cond, partides) → la implantació, la logística i els permisos de l'obra segons l'accés
//   · promptPreusIa({…}) / respostaIa(text, codis) → les instruccions per a la IA i la seva resposta (en BC3)

const net = s => String(s ?? "").replace(/\s+/g, " ").trim();
const r2 = n => Math.round((Number(n) || 0) * 100) / 100;
const r4 = n => Math.round((Number(n) || 0) * 10000) / 10000;
const numBc3 = s => { const t = String(s ?? "").trim(); if (!t) return null; const n = Number(t.replace(",", ".")); return Number.isFinite(n) ? n : null; };
const sense = c => String(c || "").replace(/#+$/, "").trim();
export const normUt = u => {
  const x = net(u).replace(/\.$/, "").toLowerCase().replace("²", "2").replace("³", "3");
  if (/^m2$/.test(x)) return "m²"; if (/^m3$/.test(x)) return "m³"; if (/^(ml|m)$/.test(x)) return "m";
  if (/^(u|ud|uds|un|und|uts|ut|unitat|unidad|pza|pieza|peca)$/.test(x)) return "ut";
  if (/^(p\.?a|pa|partida)$/.test(x)) return "pa"; if (/^(kg|kgs)$/.test(x)) return "kg"; if (/^(h|hora|hores)$/.test(x)) return "h";
  return x;
};
const fmt = (n, d = 2) => (Math.round((Number(n) || 0) * 10 ** d) / 10 ** d).toFixed(d).replace(".", ",");

// ───────────── Banc de preus en BC3 ─────────────
// Al FIEBDC-3, el tipus del ~C diu què és: 0 partida, 1 mà d'obra, 2 maquinària, 3 material; els codis que comencen per «%» són
// percentatges (mitjans auxiliars, costos indirectes). Els capítols acaben en «#». El preu del ~C de la partida és el bo: el
// descompost serveix per veure com es fa (si no quadra al cèntim, la diferència va a una línia de percentatge).
const TIPUS = { "1": "MO", "2": "MAQ", "3": "MAT" };
export function llegirBancBc3(text) {
  const regs = String(text || "").replace(/\r/g, "").split(/(?:^|\n)~(?=[A-Z]\|)/).filter(Boolean);
  const C = new Map(), D = new Map(), T = new Map(), anys = new Map();
  let nom = "", anyV = null;
  const anyDe = d => { const t = String(d || "").replace(/\D/g, ""); if (t.length === 8) return +t.slice(4); if (t.length === 6) return 2000 + +t.slice(4); return null; };
  for (const reg of regs) {
    const tipus = reg[0], f = reg.slice(2).replace(/\n$/, "").split("|");
    if (tipus === "C") {
      const codis = f[0].split("\\").filter(Boolean); if (!codis.length) continue;
      const raw = codis[0].trim(), k = sense(raw);
      const preus = String(f[3] || "").split("\\").map(numBc3).filter(x => x !== null);
      C.set(k, { raw, ut: normUt(f[1]), resum: net(f[2]), pu: preus.length ? preus[0] : null, tipus: net(f[5]), cap: /#$/.test(raw) });
      if (/##$/.test(raw) && !nom) nom = net(f[2]);
      const a = anyDe(String(f[4] || "").split("\\")[0]); if (a && a > 1990 && a < 2100) anys.set(a, (anys.get(a) || 0) + 1);
    } else if (tipus === "V") {
      const m = String(f[1] || "").match(/\\(\d{6,8})/); if (m) { const a = anyDe(m[1]); if (a && a > 1990 && a < 2100) anyV = a; }
    } else if (tipus === "D") {
      const p = String(f[1] || "").split("\\"), out = [];
      for (let i = 0; i < p.length; i += 3) { if (!p[i] || !p[i].trim()) continue; out.push({ k: sense(p[i]), factor: numBc3(p[i + 1]) ?? 1, rend: numBc3(p[i + 2]) ?? 1 }); }
      D.set(sense(f[0]), out);
    } else if (tipus === "T") T.set(sense(f[0]), String(f[1] || "").trim());
  }
  // V87.533 · els capítols: el ~D d'un capítol diu què hi ha a dins (subcapítols i partides); el capítol arrel («##») no compta
  const pare = new Map(), arrel = k => /##$/.test(C.get(k)?.raw || "");
  for (const [k, fills] of D) { if (!C.get(k)?.cap) continue; for (const fl of fills) if (!pare.has(fl.k)) pare.set(fl.k, k); }
  const pareDe = k => { const p = pare.get(k); return p && !arrel(p) ? p : ""; };
  const caps = {};
  for (const [k, c] of C) if (c.cap && !arrel(k)) caps[k] = { nom: c.resum || k, pare: pareDe(k) };
  const partides = [];
  for (const [k, c] of C) {
    if (c.cap || k.startsWith("%")) continue;
    const fills = D.get(k) || [];
    const elemental = ["1", "2", "3"].includes(c.tipus) && !fills.length;
    if (elemental) continue;                       // un recurs sol (mà d'obra, material…) no és una partida
    if (!fills.length && c.pu == null) continue;
    const descomp = fills.map(fl => {
      const e = C.get(fl.k) || {};
      if (fl.k.startsWith("%")) return { codi: fl.k, tipus: "%", concepte: e.resum || "Mitjans auxiliars", ut: "%", rend: r4(fl.factor * fl.rend), pu: e.pu };
      return { codi: fl.k, tipus: TIPUS[e.tipus] || (D.has(fl.k) ? "ALT" : "ALT"), concepte: e.resum || fl.k, ut: e.ut || "", rend: r4(fl.factor * fl.rend), pu: e.pu ?? 0 };
    });
    const directe = descomp.filter(x => x.tipus !== "%").reduce((s, x) => s + x.rend * (x.pu || 0), 0);
    const pu = c.pu != null ? c.pu : r2(directe);
    partides.push({ codi: k, ut: c.ut, concepte: c.resum || k, desc: T.get(k) || "", pu: r2(pu), descomp, cap: pareDe(k) });
  }
  // l'any dels preus: el del nom del banc si en porta («… GIRONA 2023 v2»: les dates de l'arxiu són de quan es va editar), si no el més
  // repetit a les dates dels conceptes, si no el del ~V
  const anyNom = +(String(nom).match(/\b(199\d|20\d\d)\b/) || [])[1] || null;
  const any = anyNom || [...anys.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] || anyV || null;
  return { font: "BC3", nom, any, partides, caps, avisos: partides.length ? [] : ["No s’hi ha trobat cap partida amb preu"] };
}
// V87.372 · actualitzar els preus d'un banc vell (l'Héctor: «els tinc del 2023: caldria un ajust de l'IPC»): tot el descompost × factor
export const escalaDescomp = (descomp = [], f = 1) => descomp.map(x => x.tipus === "%" ? x : { ...x, pu: Math.round((Number(x.pu) || 0) * f * 10000) / 10000 });

// el descompost en el format de l'app (el mateix que fan servir la fitxa de la partida i el resum del pressupost): seccions,
// recursos amb rendiment (q) i preu (pu), un percentatge (ut «%») per als mitjans auxiliars i la diferència fins al preu del banc,
// i el «PREU UNITARI FINAL». Els números van amb coma, com la resta de descompostos de l'app.
const SECCIONS = [["MO", "MÀ D’OBRA"], ["MAQ", "MAQUINÀRIA"], ["MAT", "MATERIALS"], ["ALT", "ALTRES"]];
export function taulaDescomp(descomp = [], pu = 0, titol = "", origen = "Banc de preus") {
  const st = Date.now().toString(36), rows = []; let i = 0;
  for (const [t, nom] of SECCIONS) {
    const ls = descomp.filter(x => x.tipus === t); if (!ls.length) continue;
    rows.push({ id: `s-${t}-${st}`, isSection: true, concepte: nom });
    for (const x of ls) rows.push({ id: `r${++i}-${st}`, codi: x.codi || "", concepte: x.concepte, ut: x.ut || "", q: fmt(x.rend, 4), pu: fmt(x.pu || 0, 2) });
  }
  const directe = descomp.filter(x => x.tipus !== "%").reduce((s, x) => s + x.rend * (x.pu || 0), 0);
  if (directe > 0 && pu > 0 && Math.abs(pu - directe) >= 0.005) {
    const pct = (pu / directe - 1) * 100;
    rows.push({ id: `s-pct-${st}`, isSection: true, concepte: "PERCENTATGES" });
    const noms = descomp.filter(x => x.tipus === "%").map(x => x.concepte).filter(Boolean);
    rows.push({ id: `pct-${st}`, concepte: noms.length ? noms.join(" · ") : "Mitjans auxiliars i arrodoniment", ut: "%", q: fmt(pct, 4) });
  }
  rows.push({ id: `fi-${st}`, concepte: "PREU UNITARI FINAL", ut: "u", q: "1,00" });
  return { source: origen, title: titol, rows };
}

// ───────────── Buscar el preu d'un amidament ─────────────
const STOP = new Set("de del dels la les el els lo los las amb per i a en d l un una uns unes al als o y con para por sin sobre segun segons fins hasta que tipus tipo mitjancant mediante inclos incluido inclou incluye formada format formado".split(" "));
const tokens = s => net(s).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[’'`]/g, " ").replace(/[^a-z0-9ñç]+/g, " ")
  .split(" ").filter(w => w.length > 2 && !STOP.has(w) && !/^\d+$/.test(w))
  .map(w => w.replace(/s$/, "").replace(/[aeio]$/, "").slice(0, 7)); // «rases» i «rasa», «pous» i «pou»: el mateix mot
const codiNet = c => String(c || "").toUpperCase().replace(/[\s.\-_]/g, "");

// ───────────── V87.749 · Dues partides, són la mateixa feina? ─────────────
// L'Héctor, 25/12/2026: «no pot ser que surtin els avisos… el pressupost que surt un i ja està» i «ha de treballar com si fos un despatx tècnic».
// Mesurat amb 916 partides seves: amb les paraules soles, del 8 al 20 % dels preus «semblants» eren tres vegades més alts o més baixos (una
// provisió de fons d'una altra obra, una paret amb el preu d'enderrocar-la, una balconera de 520 cm amb el d'una de 158). Un preu sense avís ha de
// ser de la mateixa feina: mateixa acció (treure, reparar, només col·locar, només subministrar), mides que no es contradiguin i prou paraules.
const nrmF = x => net(x).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[’'`]/g, " ");
const TREURE = /\b(enderroc|demoli|arrenc|desmunt|desmont|retirad|retirar|extracc|repicat|picat de|tret de|treure|derrib|levantad|arranque|quitar|picado)/;
const REPARAR = /\b(repar|restaur|rehabilit|substitu|sustitu|repas|neteja|limpieza)/;
const NOMES_COL = /\b(nomes (la )?col.?locacio|sense (el )?(material|subministrament)|solo colocacion|sin material|ma d obra)\b/;
const NOMES_SUB = /\b(nomes (el )?subministrament|sense col.?locacio|solo suministro|sin colocacion)\b/;
const accio = c => { const x = nrmF(c), ini = x.split(" ").slice(0, 6).join(" "); return (TREURE.test(ini) ? "treure" : REPARAR.test(ini) ? "reparar" : "fer") + (NOMES_COL.test(x) ? "-col" : "") + (NOMES_SUB.test(x) ? "-sub" : ""); };
// les mides en cm: «520 x 218 cm», «1,20x2,00 m», «de 14 cm», «15+48+15», «DN 50», «de 80 l»
const aNum = t => Number(String(t).replace(",", "."));
function midesDe(c) {
  const x = nrmF(c), dues = [], una = {};
  for (const m of x.matchAll(/(\d+(?:[.,]\d+)?)\s*(mm|cm|m)?\s*[x×]\s*(\d+(?:[.,]\d+)?)\s*(mm|cms?|m)?\b/g)) {
    const u = (m[4] || m[2] || "").replace("cms", "cm"); let a = aNum(m[1]), b = aNum(m[3]);
    const f = u === "mm" ? 0.1 : u === "cm" ? 1 : u === "m" ? 100 : Math.max(a, b) < 12 ? 100 : Math.min(a, b) > 1000 ? 0.1 : 1;
    dues.push([a * f, b * f].sort((p, q) => p - q));
  }
  const y = x.replace(/(\d+(?:[.,]\d+)?)\s*(mm|cm|m)?\s*[x×]\s*(\d+(?:[.,]\d+)?)(\s*[x×]\s*\d+(?:[.,]\d+)?)*\s*(mm|cms?|m)?\b/g, " ");
  for (const m of y.matchAll(/(\d+(?:[.,]\d+)?)\s*(mm|cms?|m|l|litres|kw|w|kg|mpa|n\/mm2)\b(?!\s*2|\s*3|²|³)/g)) { const u = m[2].replace("cms", "cm").replace("litres", "l"); const k = u === "mm" || u === "cm" || u === "m" ? "cm" : u; const v = aNum(m[1]) * (u === "mm" ? 0.1 : u === "m" ? 100 : 1); (una[k] ??= []).push(v); }
  for (const m of y.matchAll(/(\d+(?:[.,]\d+)?)\s*m(?:3|³)(?!\d)/g)) (una.m3 ??= []).push(aNum(m[1]));   // «contenidor de 6 m³»
  for (const m of y.matchAll(/\b(?:dn|diametre|ø|d)\s*=?\s*(\d{2,3})\b/g)) (una.dn ??= []).push(aNum(m[1]));
  return { dues, una };
}
const aprop = (a, b, tol) => Math.abs(a - b) <= tol * Math.max(a, b);
function midesQuadren(A, B) {
  if (A.dues.length && B.dues.length && !A.dues.some(p => B.dues.some(q => aprop(p[0], q[0], 0.15) && aprop(p[1], q[1], 0.15)))) return false;
  for (const k of Object.keys(A.una)) if (B.una[k] && !A.una[k].some(v => B.una[k].some(w => aprop(v, w, 0.2)))) return false;
  return true;
}
// una partida alçada (o una provisió) és un preu fet per a aquella obra: no val per a una altra
const globalObra = p => normUt(p.ut) === "pa" || /\b(provisi|fons|imprevist|a justificar)/.test(nrmF(p.concepte));
const FEINA = Symbol("feina");
const feinaDe = p => {
  if (p[FEINA]) return p[FEINA];
  const x = { global: globalObra(p), acc: accio(p.concepte), t: new Set(tokens(p.concepte)), m: midesDe(`${p.concepte} ${String(p.desc || "").slice(0, 160)}`) };
  try { Object.defineProperty(p, FEINA, { value: x, enumerable: false }); } catch {}
  return x;
};
export function mateixaFeina(p = {}, it = {}) {
  const A = feinaDe(p), B = feinaDe(it);
  if (A.global || B.global || A.acc !== B.acc) return false;
  const a = A.t, b = B.t;
  let comu = 0; for (const w of a) if (b.has(w)) comu++;
  const mn = Math.min(a.size, b.size), mx = Math.max(a.size, b.size);
  if (mn < 3 && !(comu === mn && mx - mn <= 1)) return false;   // «Safates», «Premarcs»: una paraula sola no diu quina feina és
  if (comu < Math.min(2, mn)) return false;
  return midesQuadren(A.m, B.m);
}

// items: [{codi, ut, concepte, desc, pu, descomp?, descompostTable?, font}] (font: «llibreria» o «banc»)
// el mateix nom amb alguna paraula de més: «Arrebossat de morter de ciment» i «… a la caixa d'escala» són la mateixa feina en un altre lloc.
// Mesurat amb les obres de l'Héctor: 17 preus més, tots a menys de la meitat o el doble del bo.
export function mateixNom(p = {}, it = {}) {
  const a = new Set(tokens(p.concepte)), b = new Set(tokens(it.concepte)), mn = Math.min(a.size, b.size), mx = Math.max(a.size, b.size);
  let comu = 0; for (const w of a) if (b.has(w)) comu++;
  return mn >= 3 && comu === mn && mx - mn <= 3;
}

export function fesIndex(items = []) {
  const perCodi = new Map(), perMot = new Map(), llista = [];
  for (const it of items) {
    if (!it || !(Number(it.pu) > 0)) continue;
    const e = { ...it, _ut: normUt(it.ut), _t: new Set(tokens(`${it.concepte} ${String(it.desc || "").slice(0, 160)}`)), _tc: new Set(tokens(it.concepte)) };
    const n = llista.push(e) - 1;
    const c = codiNet(it.codi); if (c && c.length >= 3 && !perCodi.has(c)) perCodi.set(c, n);
    for (const w of e._t) { if (!perMot.has(w)) perMot.set(w, []); perMot.get(w).push(n); }
  }
  return { perCodi, perMot, llista };
}

// torna {item, com:"codi"|"semblant", nota} o null. «semblant» vol dir que s'ha de revisar. estricte (V87.749, el pressupost simple): només la mateixa feina
export function buscaPreu(p = {}, index, { minim = 0.5, estricte = false } = {}) {
  if (!index || !index.llista.length) return null;
  const ut = normUt(p.ut);
  const c = codiNet(p.codi);
  if (c && c.length >= 3 && index.perCodi.has(c)) {
    const it = index.llista[index.perCodi.get(c)];
    // V87.749 · «01.01» és el número d'ordre d'un pressupost, no el codi d'una base: només val si, a més, és la mateixa feina
    const deBase = !estricte || !/^\d{1,6}$/.test(c) || (mateixaFeina(p, it) && [...feinaDe(p).t].filter(w => feinaDe(it).t.has(w)).length * 2 >= 0.6 * (feinaDe(p).t.size + feinaDe(it).t.size));
    if (deBase && (!ut || !it._ut || it._ut === ut)) return { item: it, com: "codi", nota: "Mateix codi" };
  }
  const tp = new Set(tokens(`${p.concepte} ${String(p.desc || "").slice(0, 160)}`)), tc = new Set(tokens(p.concepte));
  if (!tp.size) return null;
  const vots = new Map();
  for (const w of tp) for (const n of index.perMot.get(w) || []) vots.set(n, (vots.get(n) || 0) + 1);
  let millor = null, nota = 0;
  for (const [n, v] of vots) {
    const it = index.llista[n];
    if (ut && it._ut && it._ut !== ut) continue;   // una partida en m² no pot tenir el preu d'una en m³
    let comuC = 0; for (const w of tc) if (it._tc.has(w)) comuC++;
    const dice = 2 * v / (tp.size + it._t.size);
    const diceC = tc.size && it._tc.size ? 2 * comuC / (tc.size + it._tc.size) : 0;
    const s = Math.max(dice, diceC * 0.95);
    if (s > nota && s >= minim && (!estricte || mateixaFeina(p, it))) { nota = s; millor = it; }
  }
  if (!millor || nota < minim) return null;
  return { item: millor, com: "semblant", nota: `Semblant (${Math.round(nota * 100)} %)`, puntuacio: nota };
}

// V87.749 · les partides de la base que s'hi assemblen més (mateixa unitat i mateixa acció), perquè la IA digui si n'hi ha cap que sigui la mateixa
// feina: el preu i el descompost els posa la base, no la IA
export function candidats(p = {}, index, { n = 5, minim = 0.22 } = {}) {
  if (!index || !index.llista.length || globalObra(p)) return [];
  const ut = normUt(p.ut), acc = feinaDe(p).acc, tc = new Set(tokens(p.concepte)), td = tokens(String(p.desc || "").slice(0, 160)).filter(w => !tc.has(w));
  const N = index.llista.length, vots = new Map(); let max = 0;
  // una paraula rara («mampara») diu més que una de corrent («paret»); les del concepte, més que les de la descripció
  const suma = (w, f) => { const l = index.perMot.get(w) || [], pes = f * Math.log(1 + N / (1 + l.length)); if (l.length) max += pes; for (const k of l) vots.set(k, (vots.get(k) || 0) + pes * (index.llista[k]._tc.has(w) ? 1 : 0.6)); };
  tc.forEach(w => suma(w, 1)); new Set(td).forEach(w => suma(w, 0.25));
  if (!max) return [];
  const ord = [...vots].map(([k, v]) => ({ it: index.llista[k], v: v / max - 0.008 * index.llista[k]._tc.size })).filter(x => x.v >= minim && (!ut || !x.it._ut || x.it._ut === ut)).sort((a, b) => b.v - a.v);
  const out = [];
  for (const x of ord) { if (out.length >= n || (out.length && x.v < ord[0].v * 0.5)) break; const F = feinaDe(x.it); if (F.acc === acc && !F.global) out.push(x.it); }
  return out;
}

// V87.372 · Preus de les obres anteriors (l'Héctor: «que la app llegeixi els preus dels diferents pressupostos, desats o no a la
// llibreria, i si una partida semblant en dues obres tenia un preu un pèl diferent, que en calculi la mitjana i posi un preu»).
// index = fesIndex(partides de les altres obres, cada una amb obraId i obraNom). Torna {pu (mitjana), min, max, n (obres), millor, items}
// o null. Per obra, només la partida que s'hi assembla més; s'agafen les que són a prop de la millor (fins a 0,15 menys).
export function preuObres(p = {}, index, { minim = 0.6, minimNom = minim, estricte = false } = {}) {
  if (!index || !index.llista.length) return null;
  const ut = normUt(p.ut);
  const tp = new Set(tokens(`${p.concepte} ${String(p.desc || "").slice(0, 160)}`)), tc = new Set(tokens(p.concepte));
  if (!tp.size) return null;
  const vots = new Map();
  for (const w of tp) for (const n of index.perMot.get(w) || []) vots.set(n, (vots.get(n) || 0) + 1);
  const cands = [];
  for (const [n, v] of vots) {
    const it = index.llista[n];
    if (!ut || !it._ut || it._ut !== ut) continue;
    // compta més que hi siguin totes les paraules buscades que no pas que la partida en tingui de més: «pintura plàstica en
    // parets i sostres» s'assembla més a «… en parets i sostres, dues mans» que a «… en sostres»
    const sc = 0.65 * (v / tp.size) + 0.35 * (v / it._t.size);
    if ((sc >= minim || (estricte && sc >= minimNom && mateixNom(p, it))) && (!estricte || mateixaFeina(p, it))) cands.push({ it, sc });
  }
  if (!cands.length) return null;
  const top = Math.max(...cands.map(c => c.sc));
  const perObra = new Map();
  for (const c of cands.filter(c => c.sc >= top - 0.15)) { const k = c.it.obraId || c.it.obraNom || ""; const a = perObra.get(k); if (!a || c.sc > a.sc) perObra.set(k, c); }
  const items = [...perObra.values()].sort((a, b) => b.sc - a.sc);
  const pus = items.map(c => Number(c.it.pu));
  const pu = r2(pus.reduce((a, b) => a + b, 0) / pus.length);
  return { pu, min: r2(Math.min(...pus)), max: r2(Math.max(...pus)), n: items.length, millor: items[0].it, items: items.map(c => ({ obraNom: c.it.obraNom, codi: c.it.codi, pu: Number(c.it.pu), puntuacio: Math.round(c.sc * 100) / 100 })) };
}

// ───────────── Implantació, logística i permisos ─────────────
// cond: {acces:"facil"|"limitat"|"dificil", carrer:"normal"|"estret"|"vianants", contenidor:"obra"|"via"|"sacs", planta:0…,
//        ascensor:bool, elevacio:"no"|"muntacarregues"|"grua", abocadorKm, horari:bool, ocupat:bool, llicencia:"no"|"comunicacio"|"llicencia",
//        tallCarrer:bool, setmanes}
// Les quantitats surten dels amidaments quan es pot (runes en m³ d'enderrocs i excavacions); els preus, del banc o de la llibreria
// (es busquen igual que les altres partides) o de la IA. Tot queda «a revisar».
const RUNA = /enderroc|demolici|derrib|runa|escombro|excavaci|desmunt|desmont|arrencad|arranque|picat|picado|repicat|buidat|vaciado/i;
export const COND_DEFECTE = { acces: "facil", carrer: "normal", contenidor: "via", planta: 0, ascensor: true, elevacio: "no", abocadorKm: "", horari: false, ocupat: false, llicencia: "comunicacio", tallCarrer: false, setmanes: "" };
export function partidesLogistica(cond = {}, partides = []) {
  const k = { ...COND_DEFECTE, ...cond };
  const out = [], add = (codi, ut, concepte, q, nota) => out.push({ codi, cap: "00 Implantació, logística i permisos", ut, concepte, desc: "", q: r2(q), pu: null, logistica: true, nota });
  const m3 = partides.filter(p => normUt(p.ut) === "m³" && RUNA.test(`${p.concepte} ${p.desc || ""}`)).reduce((s, p) => s + (Number(p.q) || 0), 0);
  const runa = r2(m3 * 1.3);                          // esponjament
  const setm = Number(k.setmanes) || 0;
  if (k.contenidor === "sacs") add("L.01", "ut", "Sac de runa (big bag) d’1 m³, col·locació, recollida i transport a abocador autoritzat", Math.max(1, Math.ceil(runa || 1)), runa ? `${fmt(runa)} m³ de runa (amb esponjament)` : "Sense amidaments de runa: 1 de mínim");
  else add("L.01", "ut", `Contenidor de 6 m³ per a runes, ${k.contenidor === "via" ? "a la via pública, " : "dins de l’obra, "}col·locació, recollida i transport a abocador autoritzat`, Math.max(1, Math.ceil((runa || 6) / 6)), runa ? `${fmt(runa)} m³ de runa (amb esponjament)` : "Sense amidaments de runa: 1 de mínim");
  if (k.contenidor === "via" || k.carrer !== "normal") add("L.02", "ut", "Permís d’ocupació de la via pública (taxa municipal) per a contenidor, aplec de materials o bastida", 1, "Segons les ordenances del municipi");
  if (k.tallCarrer) add("L.03", "ut", "Permís i senyalització de tall de carrer per a càrrega i descàrrega, amb personal de senyalització", 1, "");
  if (k.llicencia === "llicencia") add("L.04", "ut", "Tramitació de la llicència d’obres (taxa i impost de construccions a part)", 1, "La taxa i l’ICIO depenen del municipi i del pressupost");
  else if (k.llicencia === "comunicacio") add("L.04", "ut", "Tramitació de la comunicació prèvia d’obres a l’ajuntament", 1, "");
  const planta = Number(k.planta) || 0;
  if (k.elevacio === "muntacarregues") add("L.05", "set", "Lloguer de muntacàrregues per a materials, muntatge i desmuntatge", setm || 1, setm ? "" : "Posar les setmanes d’obra");
  if (k.elevacio === "grua") add("L.05", "dia", "Camió grua per a la pujada de materials", Math.max(1, Math.ceil((setm || 1) / 2)), "");
  if (planta >= 1 && !k.ascensor && k.elevacio === "no") add("L.06", "pa", `Pujada i baixada manual de materials i runes a la planta ${planta} sense ascensor`, 1, "Es pot valorar en hores d’ajudant");
  if (k.acces !== "facil" || k.carrer === "vianants") add("L.07", "pa", `Transport intern de materials per accés ${k.acces === "dificil" || k.carrer === "vianants" ? "difícil (sense arribar-hi el camió)" : "limitat"}: descàrrega i trasllat amb carretó fins a l’obra`, 1, "");
  if (k.ocupat) add("L.08", "pa", "Protecció de l’habitatge ocupat: tancaments provisionals, protecció de terres i mobles, i neteja diària", 1, "");
  if (k.horari) add("L.09", "pa", "Sobrecost per horari restringit de càrrega i descàrrega", 1, "");
  add("L.10", "pa", "Neteja final d’obra i retirada de mitjans auxiliars", 1, "");
  return out;
}
// el % de més a la mà d'obra quan l'accés és difícil (es fa servir a les instruccions de la IA i a l'avís del resum)
export const pctAcces = cond => { const k = { ...COND_DEFECTE, ...cond }; let p = 0; if (k.acces === "limitat") p += 3; if (k.acces === "dificil") p += 8; if (k.carrer === "vianants") p += 3; if ((Number(k.planta) || 0) >= 2 && !k.ascensor) p += 4; return p; };

// nomesDit: si ningú ha dit com és l’accés, la planta…, no es diu res (abans la IA rebia «Planta baixa» encara que fos un quart pis)
export function resumCondicions(cond = {}, obra = {}, nomesDit = false) {
  const k = { ...COND_DEFECTE, ...cond }, L = [];
  const adr = net([obra.adreca, obra.poblacio].filter(x => x && !(nomesDit && /^(pendent|pendiente|xx+|-+)\.?$/i.test(String(x).trim()))).join(", "));
  if (adr) L.push(`Adreça de l’obra: ${adr}`);
  if (nomesDit && !Object.keys(cond || {}).length) return L;
  L.push(`Accés de camions: ${{ facil: "fàcil, el camió arriba a peu d’obra", limitat: "limitat (camió petit o descàrrega a distància)", dificil: "difícil, el camió no hi arriba" }[k.acces] || k.acces}`);
  L.push(`Carrer: ${{ normal: "normal", estret: "estret o casc antic", vianants: "zona de vianants" }[k.carrer] || k.carrer}`);
  L.push(`Runes: ${{ obra: "contenidor dins de l’obra", via: "contenidor a la via pública (cal permís)", sacs: "sacs (no hi cap contenidor)" }[k.contenidor] || k.contenidor}`);
  const planta = Number(k.planta) || 0;
  L.push(planta ? `Planta ${planta}, ${k.ascensor ? "amb ascensor" : "sense ascensor"}` : "Planta baixa");
  if (k.elevacio !== "no") L.push(`Elevació de materials: ${k.elevacio === "grua" ? "camió grua" : "muntacàrregues"}`);
  if (k.abocadorKm) L.push(`Abocador a ${k.abocadorKm} km`);
  if (k.horari) L.push("Horari restringit de càrrega i descàrrega");
  if (k.ocupat) L.push("Habitatge ocupat durant l’obra");
  if (k.tallCarrer) L.push("Cal tallar el carrer per a la càrrega i descàrrega");
  L.push(`Tràmit: ${{ no: "cap", comunicacio: "comunicació prèvia", llicencia: "llicència d’obres" }[k.llicencia] || k.llicencia}`);
  if (k.setmanes) L.push(`Durada prevista: ${k.setmanes} setmanes`);
  return L;
}

// ───────────── IA: instruccions i resposta ─────────────
// La IA respon en BC3 (FIEBDC-3) perquè l'app ja el sap llegir i el descompost queda igual que el d'un banc de preus.
const num = v => { const n = Number(String(v ?? "").replace(/\s/g, "").replace(/\.(?=\d{3}(\D|$))/g, "").replace(",", ".")); return Number.isFinite(n) && n > 0 ? n : 0; };
export function promptPreusIa({ obra = {}, cond = {}, partides = [], provincia = "Girona", any = new Date().getFullYear(), ambPlanols = false, mo = {}, unPreu = false, llista = [], acabats = "" } = {}) {
  const of = num(mo.of), aj = num(mo.aj);
  const ctx = resumCondicions(cond, obra, unPreu), pct = pctAcces(cond);
  const linies = partides.flatMap(p => [`${p.codi} | ${p.ut || "?"} | ${net(p.concepte)}${p.desc ? " — " + net(p.desc).slice(0, 400) : ""} | quantitat ${fmt(p.q, 2)}`,
    ...(p.cands || []).map(c => `    · BASE ${c.codi} · ${c.ut || "?"} · ${net(c.concepte).slice(0, 110)} · ${fmt(c.pu, 2)} €`)]);
  const ambBase = partides.some(p => p.cands?.length);
  return [
    `Ets un tècnic de pressupostos d’obra de la província de ${provincia}${unPreu ? " i treballes com un despatx tècnic" : ""}. Fes el preu unitari de cada partida de la llista amb el seu descompost, amb preus de mercat de ${any} per a ${provincia} (com el BEDEC de l’ITeC o el generador de preus de CYPE de la zona).`,
    ``,
    `OBRA: ${net(obra.nom || "")}${obra.tipus ? " · " + obra.tipus : ""}`,
    ...ctx.map(x => "- " + x),
    pct ? `- Per l’accés i la logística, la mà d’obra rendeix menys: compta-hi un ${pct} % de temps de més.` : "",
    (of || aj) ? `- Mà d’obra: fes servir el cost real de l’empresa (per hora, amb el sou i la Seguretat Social inclosos, sense despeses generals ni benefici)${of ? `: oficial 1a ${fmt(of, 2)} €/h` : ""}${aj ? `${of ? "," : ":"} ajudant o peó ${fmt(aj, 2)} €/h` : ""}. Els oficis especialitzats (lampista, electricista…), si no són de l’empresa, a preu de mercat.` : "",
    ambPlanols ? `- Et passo els plànols de l’obra: fes-los servir per entendre com és i per revisar les quantitats.` : "",
    ``,
    ...(!unPreu ? [] : [`COM HO HAS DE FER:`,
    `- Abans de posar cap preu, llegeix tota la llista i entén l’obra en l’ordre en què es fa: enderrocs i runes, estructura i paleteria, instal·lacions, revestiments i paviments, fusteria, pintura i neteja.`,
    `- Cada preu porta tot el que cal per deixar aquella feina acabada. El que ja és en una altra partida de la llista (la runa, la bastida, l’arrebossat…) no el comptis dues vegades.`,
    `- El preu és el cost de fer la feina (materials, mà d’obra, maquinària i mitjans auxiliars), sense despeses generals, benefici industrial ni IVA: el marge l’hi posa l’empresa.`,
    `- Mira la quantitat: una feina petita surt més cara per unitat que una de gran.`,
    llista.length > partides.length ? `- Aquesta és la llista sencera de l’obra, només per entendre-la (els preus, únicament de les PARTIDES de sota): ${llista.map(x => net(x).slice(0, 70)).join(" · ").slice(0, 9000)}` : "",
    ambBase ? `- Sota d’algunes partides hi ha feines de la base de preus de l’empresa («BASE codi · unitat · descripció · preu»). Si una és la mateixa feina, amb les mateixes mides i materials, no en facis el preu ni el descompost: respon només \`~C|<codi de la partida>|<unitat>||0||0|\` i \`~T|<codi de la partida>|BASE <codi de la base>|\`. Si és la mateixa feina però canvien les mides o el material, parteix d’aquells preus i ajusta’ls. Si cap no ho és, no en facis cas.` : "",
    acabats ? `- Acabats de qualitat ${acabats}.` : "",
    unPreu ? `- Un sol preu per partida, sense forquilles ni dubtes. Si falta una dada (la qualitat, la mida…), suposa el més habitual en una obra com aquesta i digues-ho en poques paraules al ~T. Cap partida no pot quedar sense preu, llevat que no s’entengui què és.` : ""]),
    unPreu ? `` : "",
    `PARTIDES (codi | unitat | descripció | quantitat):`,
    ...linies,
    ``,
    `RESPON NOMÉS AMB UN ARXIU BC3 (FIEBDC-3), sense cap text abans ni després, amb aquest format exacte:`,
    `~C|<codi de la partida>|<unitat>|<resum curt>|<preu unitari>||0|`,
    `~D|<codi de la partida>|<codi recurs>\\1\\<rendiment>\\<codi recurs>\\1\\<rendiment>\\|`,
    `~C|<codi recurs>|<unitat>|<nom del recurs>|<preu del recurs>||<tipus: 1 mà d’obra, 2 maquinària, 3 material>|`,
    `~T|<codi de la partida>|<d’on surt el preu i què cal revisar>|`,
    `Normes:`,
    `- Fes servir exactament els codis de partida de la llista. Els recursos poden tenir codis propis (p. ex. MO.OF1, MAT.CIM…).`,
    `- Números amb punt decimal i sense símbol de moneda. El preu de la partida ha de ser la suma de rendiment × preu dels recursos (pots afegir un recurs «%MA» de tipus 0 amb el % de mitjans auxiliars).`,
    unPreu ? `- El preu de cada partida ha d’incloure tot el que diu la seva descripció (materials, armadures, mà d’obra i mitjans) i la runa, si no és en una altra partida de la llista.` : `- El preu de cada partida ha d’incloure tot el que diu la seva descripció (materials, armadures, mà d’obra, mitjans i runa).`,
    `- No t’inventis una partida que no entenguis: posa-hi preu 0 i, al ~T, «A CONFIRMAR» i el motiu.`,
    `- Si la llista és llarga, pots dividir la resposta en parts; acaba cada part amb la línia «CONTINUARÀ» i espera que et digui «continua».`,
  ].filter(x => x !== "").join("\n");
}

// llegeix la resposta (pot venir en diverses parts, amb text de més o dins d'un bloc de codi) i torna, per a cada codi demanat,
// {pu, descomp, nota, confirmar}. Els codis que no hi són, no hi surten.
export function respostaIa(text = "", codis = []) {
  const net0 = String(text || "").replace(/```[a-z0-9]*\n?/gi, "").replace(/^\s*CONTINUARÀ\s*$/gim, "");
  const linies = net0.split(/\r?\n/).map(l => l.trim()).filter(l => /^~[CDTKV]\|/.test(l));
  if (!linies.length) return { preus: {}, avisos: ["La resposta no porta cap línia de BC3 (~C, ~D…)"] };
  const banc = llegirBancBc3(linies.join("\n"));
  const perCodi = new Map(banc.partides.map(p => [codiNet(p.codi), p]));
  const textos = new Map(); for (const l of linies) if (l.startsWith("~T|")) { const f = l.split("|"); textos.set(codiNet(f[1]), net(f[2])); }
  const preus = {}, falten = [];
  for (const c of codis) {
    const p = perCodi.get(codiNet(c)), nota = textos.get(codiNet(c)) || "";
    // V87.749 · la IA diu que és una partida de la base: el preu i el descompost els posa la base
    const mb = nota.match(/^\s*BASE\s+([^\s·|,;]+)/i);
    if (mb) { preus[c] = { pu: p?.pu || 0, descomp: p?.descomp || null, nota: nota.slice(0, 160), confirmar: false, base: mb[1] }; continue; }
    if (!p) { falten.push(c); continue; }
    preus[c] = { pu: p.pu, descomp: p.descomp, nota, confirmar: !(p.pu > 0) || /a confirmar/i.test(nota) };
  }
  const avisos = falten.length ? [`La IA no ha tornat el preu de: ${falten.join(", ")}`] : [];
  return { preus, avisos };
}

// ───────────── V87.676.3 · La mà d'obra de l'empresa a les partides del banc ─────────────
// L'Héctor, 1/12/2026: «posa els preus de mà d'obra de l'empresa i si no estan els del banc de preus». El descompost de les partides del banc
// portava els preus del banc (mo020 Oficial 1a 24,83 €/h…) i l'editor del descompost, els de l'empresa (cost mitjà dels treballadors de cada
// ofici). Les categories de l'app (Encarregat, Oficial 1a, Oficial 2a, Peó, Aprenent) es troben per la descripció del recurs; els oficis que no
// són d'obra general (electricista, lampista, pintor, fuster…) es queden amb el preu del banc.
const nrmMa = s => String(s || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9ªº]+/g, " ").trim();
const OFICIS_A_PART = /\b(electric|lampist|fontaner|pintor|fuster|carpinter|serraller|cerrajer|vidrier|cristaler|jardiner|instal|montador|muntador|calefac|climatit|soldador|gruista|maquinista|conductor|camioner|xofer|chofer|topograf|tecnic|enginyer|ingenier|parquet|moqueter|impermeabil|marbrist|marmolist|terrazz|guixaire|yeser|escaiol|ferrallist|encofrador|alicatador|solador|aplacador|calorifug|aislador|aillador|antenist|ascensor|telecomunic)/;
export function catMa(concepte = "") {
  const c = nrmMa(concepte);
  if (!c || OFICIS_A_PART.test(c)) return "";
  if (/\b(encarregat|encargado|capata[cz]|cap d obra|jefe de (obra|equipo))\b/.test(c)) return "Encarregat";
  if (/\boficial\b.*\b(1|1a|1ª|1º|primera|primer|1er)\b/.test(c)) return "Oficial 1a";
  if (/\boficial\b.*\b(2|2a|2ª|2º|segona|segunda|segon)\b/.test(c)) return "Oficial 2a";
  if (/\b(peo|peon|peons|peones|manobre|bracer)\b/.test(c)) return "Peó";
  if (/\b(aprenent|aprendiz)\b/.test(c)) return "Aprenent";
  return "";
}
const esHora = ut => /^(h|hr|hora|hores|horas)\.?$/i.test(String(ut || "").trim());
// descomp del banc [{tipus:"MO"|…, concepte, ut, rend, pu}] i el preu de la partida → amb els preus de l'empresa (tarifes {categoria: €/h}).
// El preu es refà amb la mateixa proporció que tenia sobre el cost directe (els % del banc: mitjans auxiliars, CI…).
export function ambMaEmpresa(descomp = [], pu = 0, tarifes = {}) {
  if (!Array.isArray(descomp) || !descomp.length) return { descomp, pu, n: 0 };
  let n = 0;
  const directe = ds => ds.filter(x => x.tipus !== "%").reduce((s, x) => s + (Number(x.rend) || 0) * (Number(x.pu) || 0), 0);
  const nou = descomp.map(x => {
    if (x.tipus !== "MO" || (x.ut && !esHora(x.ut))) return x;
    const t = Number(tarifes[catMa(x.concepte)]) || 0;
    if (!(t > 0) || Math.abs(t - (Number(x.pu) || 0)) < 0.005) return x;
    n++; return { ...x, pu: Math.round(t * 10000) / 10000, puBanc: x.pu };
  });
  if (!n) return { descomp, pu, n: 0 };
  const d0 = directe(descomp), d1 = directe(nou), k = d0 > 0 && pu > 0 ? pu / d0 : 1;
  return { descomp: nou, pu: r2(d1 * k), n };
}
// les files d'un descompost de l'app (seccions i recursos amb q i pu en text): la mà d'obra per hores, amb els preus de l'empresa
export function filesAmbMaEmpresa(rows = [], tarifes = {}) {
  let sec = "", n = 0; const canvis = [];
  const out = (rows || []).map(r => {
    if (r.isSection) { sec = String(r.concepte || ""); return r; }
    if (!/M[ÀA] D.OBRA|MANO DE OBRA/i.test(sec) || !esHora(r.ut)) return r;
    const cat = catMa(r.concepte), t = Number(tarifes[cat]) || 0, pu = num(r.pu);
    if (!(t > 0) || Math.abs(t - pu) < 0.005) return r;
    n++; canvis.push({ concepte: r.concepte, cat, abans: pu, ara: t });
    return { ...r, pu: fmt(t, 2), ...(r.puBanc == null ? { puBanc: r.pu } : {}) };
  });
  return { rows: out, n, canvis };
}
