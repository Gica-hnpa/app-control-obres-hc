// V87.514 · Caixa i bancs (proposta 7, l'Héctor, 5/11/2026: «sí a tot»; tanda 8, punt 22: «control de la caixa de l'empresa amb els bancs, sovint
// més d'un, i els apunts com un programa de comptabilitat de gestoria»). Funcions pures: llegir l'extracte del banc (Norma 43 de l'AEB / CSB o un
// CSV / Excel) i proposar amb quina factura o despesa va cada apunt.

const r2 = x => Math.round((Number(x) || 0) * 100) / 100;

// ───────────── Norma 43 (Quadern 43 de l'AEB) ─────────────
// 11 capçalera del compte · 22 apunt · 23 conceptes de l'apunt · 33 final del compte · 88 final del fitxer. Posicions fixes de 80 caràcters.
const CONCEPTES43 = { "01": "Talons", "02": "Abonaments", "03": "Rebuts", "04": "Transferència", "05": "Amortització", "06": "Remesa d'efectes",
  "07": "Subscripcions", "08": "Dividends", "09": "Valors", "10": "Carburant", "11": "Caixer", "12": "Targeta", "13": "Moneda estrangera",
  "14": "Devolució", "15": "Nòmina", "16": "Timbre", "17": "Interessos", "98": "Anul·lació", "99": "Altres" };
const data43 = s => /^\d{6}$/.test(s) ? `20${s.slice(0, 2)}-${s.slice(2, 4)}-${s.slice(4, 6)}` : "";
const imp43 = (clau, s) => { const n = parseInt(String(s).trim() || "0", 10); return Number.isFinite(n) ? (clau === "1" ? -1 : 1) * n / 100 : 0; };
export function esNorma43(text = "") {
  const ls = String(text).split(/\r?\n/).filter(l => l.trim());
  return ls.length > 1 && /^11\d{18}/.test(ls[0]) && ls.some(l => /^22/.test(l));
}
export function llegirNorma43(text = "") {
  const comptes = []; let c = null, ap = null;
  for (const l0 of String(text).split(/\r?\n/)) {
    const l = l0.replace(/\s+$/, "").padEnd(80, " "), tipus = l.slice(0, 2);
    if (tipus === "11") {
      c = { entitat: l.slice(2, 6), oficina: l.slice(6, 10), compte: l.slice(10, 20), dataIni: data43(l.slice(20, 26)), dataFi: data43(l.slice(26, 32)),
        saldoIni: imp43(l[32], l.slice(33, 47)), divisa: l.slice(47, 50), nom: l.slice(51, 77).trim(), saldoFi: null, apunts: [] };
      comptes.push(c); ap = null;
    } else if (tipus === "22" && c) {
      const comu = l.slice(22, 24);
      ap = { data: data43(l.slice(10, 16)), valor: data43(l.slice(16, 22)), concepteComu: comu, import: imp43(l[27], l.slice(28, 42)),
        document: l.slice(42, 52).trim(), ref1: l.slice(52, 64).trim(), ref2: l.slice(64, 80).trim(), concepte: "", tipus: CONCEPTES43[comu] || "" };
      c.apunts.push(ap);
    } else if (tipus === "23" && ap) {
      const txt = [l.slice(4, 42), l.slice(42, 80)].map(x => x.trim()).filter(Boolean).join(" ");
      if (txt) ap.concepte = [ap.concepte, txt].filter(Boolean).join(" ");
    } else if (tipus === "33" && c) {
      c.saldoFi = imp43(l[58], l.slice(59, 73)); ap = null;
    }
  }
  for (const k of comptes) for (const a of k.apunts) if (!a.concepte) a.concepte = [a.tipus, a.ref2 || a.ref1].filter(Boolean).join(" · ") || "Apunt";
  return { comptes, avisos: comptes.length ? [] : ["No és un fitxer de la Norma 43"] };
}

// ───────────── CSV o Excel ─────────────
// files: [[cel·la…]…] (la primera fila amb títols reconeguts mana). Columnes: data, concepte, import (o càrrec i abonament), saldo.
const net = s => String(s ?? "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/\s+/g, " ").trim();
const COLS = {
  data: /^(f\.?\s*)?(data|fecha)( (d.)?operaci[oó]n?| contable| moviment| movimiento)?$|^date$|^fecha oper/,
  valor: /^(f\.?\s*)?(data|fecha) (de )?valor$|^valor$/,
  concepte: /^(concepte|concepto|descripci[oó]n?|moviment|movimiento|detall|detalle|observacions|observaciones)$/,
  import: /^(import|importe|quantitat|cantidad|amount|import \(eur\)|importe \(eur\)|importe eur|import eur)$/,
  carrec: /^(carrec|cargo|cargos|debe|deure|reintegro|disposicion)$/,
  abonament: /^(abonament|abono|abonos|haber|ingres|ingreso)$/,
  saldo: /^(saldo|saldo \(eur\)|saldo eur|disponible)$/,
};
export function numBanc(v) {
  if (typeof v === "number") return Number.isFinite(v) ? v : null;
  let s = String(v ?? "").replace(/[€\s]/g, "").replace(/EUR/i, "");
  if (!s) return null;
  const neg = /^\(.*\)$/.test(s) || /-$/.test(s); s = s.replace(/[()]/g, "").replace(/-$/, "");
  if (s.includes(",") && s.includes(".")) s = s.lastIndexOf(",") > s.lastIndexOf(".") ? s.replace(/\./g, "").replace(",", ".") : s.replace(/,/g, "");
  else if (s.includes(",")) s = s.replace(",", ".");
  const n = Number(s); return Number.isFinite(n) ? (neg ? -Math.abs(n) : n) : null;
}
export function dataBanc(v) {
  if (typeof v === "number" && v > 20000 && v < 80000) { const d = new Date(Date.UTC(1899, 11, 30) + v * 864e5); return d.toISOString().slice(0, 10); }
  const s = String(v ?? "").trim(); let m;
  if ((m = s.match(/^(\d{4})-(\d{2})-(\d{2})/))) return `${m[1]}-${m[2]}-${m[3]}`;
  if ((m = s.match(/^(\d{1,2})[/.-](\d{1,2})[/.-](\d{2,4})$/))) { const a = m[3].length === 2 ? "20" + m[3] : m[3]; return `${a}-${m[2].padStart(2, "0")}-${m[1].padStart(2, "0")}`; }
  return "";
}
export function llegirFilesBanc(files = []) {
  let cap = -1, idx = null;
  for (let i = 0; i < Math.min(files.length, 30); i++) {
    const f = (files[i] || []).map(net), x = {};
    for (const [k, re] of Object.entries(COLS)) { const j = f.findIndex(c => re.test(c)); if (j >= 0) x[k] = j; }
    if (x.data != null && x.concepte != null && (x.import != null || x.carrec != null || x.abonament != null)) { cap = i; idx = x; break; }
  }
  if (cap < 0) return { apunts: [], avisos: ["No s’hi han trobat les columnes de data, concepte i import"] };
  const apunts = [];
  for (const f of files.slice(cap + 1)) {
    if (!f || !f.length) continue;
    const data = dataBanc(f[idx.data]); if (!data) continue;
    let imp = idx.import != null ? numBanc(f[idx.import]) : null;
    if (imp == null) { const c = idx.carrec != null ? numBanc(f[idx.carrec]) : null, a = idx.abonament != null ? numBanc(f[idx.abonament]) : null; if (c == null && a == null) continue; imp = (a || 0) - Math.abs(c || 0); }
    if (imp == null || Math.abs(imp) < 0.005) continue;
    apunts.push({ data, valor: idx.valor != null ? dataBanc(f[idx.valor]) || data : data, concepte: String(f[idx.concepte] ?? "").trim() || "Apunt", import: r2(imp),
      saldo: idx.saldo != null ? numBanc(f[idx.saldo]) : null });
  }
  return { apunts, avisos: apunts.length ? [] : ["No s’hi ha trobat cap apunt"] };
}

// ───────────── Aparellar ─────────────
// Un apunt amb el mateix import que una factura emesa pendent de cobrar (abonament) o que una despesa sense pagar (càrrec), i amb una data
// que s'hi pot correspondre (no abans de la factura, com a molt «dies» després). La clau de cada document, perquè no s'aparelli dues vegades.
export const clauApunt = a => [a.data, r2(a.import).toFixed(2), String(a.concepte || "").trim().toLowerCase().slice(0, 60), a.document || "", a.ref1 || ""].join("|");
const dies = (a, b) => (new Date(a + "T12:00:00") - new Date(b + "T12:00:00")) / 864e5;
export function candidats(apunt, { factures = [], despeses = [], usats = new Set(), marge = 0.01, maxDies = 180 } = {}) {
  const imp = r2(apunt.import), out = [];
  const llista = imp > 0 ? factures.map(x => ({ ...x, tipus: "factura" })) : despeses.map(x => ({ ...x, tipus: "despesa" }));
  for (const x of llista) {
    if (usats.has(x.clau)) continue;
    if (Math.abs(r2(x.total) - Math.abs(imp)) > marge) continue;
    const d = x.data ? dies(apunt.data, x.data) : 0;
    if (x.data && (d < -5 || d > maxDies)) continue;
    out.push({ ...x, dies: Math.round(d) });
  }
  return out.sort((a, b) => Math.abs(a.dies) - Math.abs(b.dies));
}
// automàtic: només quan un apunt té un sol candidat i aquest candidat no el vol cap altre apunt
export function aparellaSols(apunts = [], docs = {}) {
  const usats = new Set(docs.usats || []), proposta = new Map(), perDoc = new Map();
  for (const a of apunts) {
    if (a.aparellat) continue;
    const c = candidats(a, { ...docs, usats });
    if (c.length === 1) { proposta.set(a.id, c[0]); perDoc.set(c[0].clau, (perDoc.get(c[0].clau) || 0) + 1); }
  }
  const out = [];
  for (const [id, c] of proposta) if (perDoc.get(c.clau) === 1) out.push({ apunt: id, doc: c });
  return out;
}
// ───────────── V87.743 · moviments sense factura ─────────────
// (l'Héctor, 23/12/2026: «Sí, fes la fase 1» de la proposta de Caixa i bancs). Nòmines, Seguretat Social, comissions… no tenen cap factura ni
// cap despesa: es reconeixen pel text del banc (la primera vegada, una proposta; quan l'usuari l'accepta, una regla i la propera vegada, sol).
// signe: -1 només càrrecs, 1 només abonaments, 0 tots dos. sol: es posa sol la primera vegada (les comissions del banc, sense dubte).
export const MOVS = [
  { k: "comissions", nom: "Comissions del banc", signe: -1, sol: true, re: /comissi|comisi|\bcom\.? ?mant|manteniment|mantenimiento|quota (de )?(la )?(targeta|tarjeta)|cuota (de )?(la )?tarjeta|despeses bancaries|gastos bancarios/ },
  { k: "nomines", nom: "Nòmines", signe: -1, re: /\bnomin|\bsalari|\bsueldo/ },
  { k: "ss", nom: "Seguretat Social", signe: -1, re: /\btgss\b|seguretat social|seguridad social|\bseg\.? soc/ },
  { k: "impostos", nom: "Impostos", signe: -1, re: /\baeat\b|agencia tributaria|agencia estatal|hisenda|hacienda|\bimpost|\bimpuesto|\bmodel[o]? ?\d{3}\b|\bibi\b|\biae\b|\batc\b/ },
  { k: "prestec", nom: "Préstec", signe: 0, re: /prestec|prestamo|amortitzaci|amortizaci|hipoteca|leasing|renting/ },
  { k: "traspas", nom: "Traspàs entre comptes", signe: 0, re: /traspas|traspaso|entre comptes|entre cuentas/ },
  { k: "provisio", nom: "Provisió de fons d’un client", signe: 1, obra: true, re: /provisi|bestreta|anticip/ },
];
export const movPerK = k => MOVS.find(m => m.k === k) || null;
const signeOk = (m, imp) => !m.signe || (m.signe < 0 ? imp < 0 : imp > 0);
// el tipus pel text (o pel concepte comú 15 de la Norma 43, «Nòmina»)
export function tipusMov(a = {}) {
  const imp = r2(a.import), s = net(a.concepte);
  if (a.concepteComu === "15" && imp < 0) return movPerK("nomines");
  return MOVS.find(m => signeOk(m, imp) && m.re.test(s)) || null;
}
// la clau del text per aprendre: sense números, mesos ni signes («NOMINA DESEMBRE» i «NOMINA GENER» → «nomina»)
const MESOS = /\b(gener|febrer|marc|abril|maig|juny|juliol|agost|setembre|octubre|novembre|desembre|enero|febrero|marzo|mayo|junio|julio|agosto|septiembre|setiembre|noviembre|diciembre|gen|feb|febr|mar|abr|jun|jul|ago|set|sep|oct|nov|des|dic)\b/g;
export function clauText(concepte = "") {
  return net(concepte).replace(/[^a-z ]/g, " ").replace(MESOS, " ").split(" ").filter(w => w.length > 1).slice(0, 4).join(" ");
}
// una regla apresa ({clau, mov, signe}) que val per a aquest apunt
export function reglaPer(a = {}, regles = []) {
  const k = clauText(a.concepte), sg = r2(a.import) < 0 ? -1 : 1;
  if (!k) return null;
  return regles.find(r => r && r.clau && r.signe === sg && (k === r.clau || k.startsWith(r.clau + " "))) || null;
}
// la proposta per a un apunt per revisar: una regla apresa, un sol document amb el mateix import o un tipus pel text
export function proposta(a = {}, { factures = [], despeses = [], usats = new Set(), regles = [] } = {}) {
  const r = reglaPer(a, regles);
  if (r && movPerK(r.mov)) return { kind: "regla", mov: r.mov };
  const c = candidats(a, { factures, despeses, usats });
  if (c.length) return { kind: "doc", doc: c[0], n: c.length };
  const m = tipusMov(a);
  if (m) return { kind: "tipus", mov: m.k, sol: !!m.sol };
  return null;
}
// en importar: el que es pot fer sol (una regla, un sol document que cap altre apunt vol, o una comissió del banc)
export function fetsSols(nous = [], docs = {}) {
  const regles = docs.regles || [], out = new Map();
  for (const a of nous) { if (a.aparellat) continue; const r = reglaPer(a, regles); if (r && movPerK(r.mov)) out.set(a.id, { mov: r.mov }); }
  for (const x of aparellaSols(nous.filter(a => !out.has(a.id)), docs)) out.set(x.apunt, { doc: x.doc });
  for (const a of nous) { if (a.aparellat || out.has(a.id)) continue; if (candidats(a, docs).length) continue; const m = tipusMov(a); if (m && m.sol) out.set(a.id, { mov: m.k }); }
  return out;
}

// ───────────── V87.743 · «Cada mes pagues…» ─────────────
// Els pagaments que es repeteixen cada mes, trets del banc: les nòmines i la Seguretat Social (ja amb un sol mes) i qualsevol altre càrrec amb
// el mateix text en dos mesos o més i un import semblant (±15 %). L'import és el del mes més recent; el dia, el de l'últim. Només el que s'ha
// vist els últims 45 dies; no proposa el que ja és a «Pagaments fixos» (clau o mateix nom) ni el que s'ha dit que no.
export function fixosDelBanc(apunts = [], { avui, fixos = [], no = [], regles = [] } = {}) {
  const des = sumaD(avui, -120), recent = sumaD(avui, -45), G = new Map();
  for (const a of apunts) {
    const imp = r2(a.import); if (!(imp < 0) || !a.data || a.data < des || a.data > avui) continue;
    if (a.aparellat && a.aparellat.tipus !== "mov" && a.aparellat.tipus !== "cap") continue;
    let mk = a.aparellat?.tipus === "mov" ? a.aparellat.mov : null;
    if (!mk && !a.aparellat) { const r = reglaPer(a, regles); mk = r ? r.mov : (tipusMov(a)?.k || null); }
    const clau = mk === "nomines" || mk === "ss" || mk === "prestec" ? "t:" + mk : (mk === "comissions" || mk === "impostos" || mk === "traspas" ? "" : "c:" + clauText(a.concepte));
    if (!clau || clau === "c:") continue;
    const g = G.get(clau) || { clau, mov: mk, nom: a.concepte, mesos: new Map(), ult: "" };
    const m = a.data.slice(0, 7); g.mesos.set(m, r2((g.mesos.get(m) || 0) - imp));
    if (a.data >= g.ult) { g.ult = a.data; if (clau.startsWith("c:")) g.nom = a.concepte; }
    G.set(clau, g);
  }
  const noms = new Set(fixos.map(f => net(f.concepte))), claus = new Set(fixos.map(f => f.clau743).filter(Boolean)), out = [];
  for (const g of G.values()) {
    if (g.ult < recent || claus.has(g.clau) || no.includes(g.clau)) continue;
    const ms = [...g.mesos.keys()].sort(), imp = g.mesos.get(ms[ms.length - 1]);
    if (g.clau.startsWith("c:")) {
      if (ms.length < 2) continue;
      const vals = ms.map(m => g.mesos.get(m)), mx = Math.max(...vals), mn = Math.min(...vals);
      if (mn <= 0 || (mx - mn) / mx > 0.15) continue;
    }
    const nom = g.mov ? (movPerK(g.mov)?.nom || g.nom) : String(g.nom || "").trim();
    if (noms.has(net(nom))) continue;
    out.push({ clau: g.clau, mov: g.mov || "", concepte: nom, import: Math.round(imp), dia: +g.ult.slice(8, 10) || 1 });
  }
  return out.sort((a, b) => b.import - a.import);
}
function sumaD(s, n) { const d = new Date(String(s || "").slice(0, 10) + "T12:00:00"); if (isNaN(d)) return ""; d.setDate(d.getDate() + n); const p = x => String(x).padStart(2, "0"); return d.getFullYear() + "-" + p(d.getMonth() + 1) + "-" + p(d.getDate()); }

// el saldo de cada compte: el saldo inicial i els apunts des d'aquell dia
export function saldoCompte(c = {}, apunts = []) {
  const des = c.dataIni || "";
  return r2((Number(c.saldoIni) || 0) + apunts.filter(a => a.compte === c.id && (!des || a.data >= des)).reduce((s, a) => s + (Number(a.import) || 0), 0));
}
