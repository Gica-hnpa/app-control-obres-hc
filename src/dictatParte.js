// V87.738 · El parte per veu (l'Héctor, 20/12/2026, del comparatiu amb Pillar: «la part de veu»). L'encarregat dicta el dia d'una tirada
// («En Joan i en Pere 8 hores; hem acabat l'alicatat del bany; la regata de l'electricitat, la meitat; 10 sacs de morter de BigMat a 6
// euros; gasoil 40 euros; demà venen els fusters») i l'app en treu les hores de cada persona, la feina de les partides del pressupost
// (acabada, un % o la quantitat d'avui), el material, les altres despeses i la nota. Sense IA de pagament ni servidor: funcions pures,
// català i castellà. Tot el que no s'entén va a la nota; a la pantalla es revisa abans de posar-ho al parte.
import { numeroA, neteja, sense } from "./dictatPartides.js";

// minúscules i sense accents, amb la mateixa llargada (les posicions valen per al text original)
function baix(s) {
  return String(s || "").split("").map(c => { const r = sense(c).toLowerCase(); return r.length === 1 ? r : (c.toLowerCase().length === 1 ? c.toLowerCase() : " "); }).join("");
}
const nrm = s => baix(s).replace(/l[·.]l/g, "ll").replace(/\s+/g, " ").trim();
const majuscula = s => s ? s.charAt(0).toUpperCase() + s.slice(1) : s;
const coma = v => String(Math.round(v * 100) / 100).replace(".", ",");
const lletra = c => /[\p{L}\p{N}]/u.test(c || "");

// abans de res: «mitja hora», «8 hores i mitja», «12 coma 5», «40 €»
function prepara(text) {
  return String(text || "").replace(/\r/g, "")
    .replace(/(\d)\s+(?:coma|con)\s+(\d)/gi, "$1,$2")
    .replace(/(^|[^\p{L}])(?:mitja|media)\s+hora(?![\p{L}])/giu, (m, a) => a + "0,5 hores")
    .replace(/(^|[^\p{L}])(?:una|1)\s+hora\s+(?:i|y)\s+(?:mitja|media)(?![\p{L}])/giu, (m, a) => a + "1,5 hores")
    .replace(/(^|[^\p{L}])una\s+hora(?![\p{L}])/giu, (m, a) => a + "1 hora")
    .replace(/(\S+)\s+(hores|horas|h)\s+(?:i|y)\s+(?:mitja|media)(?![\p{L}])/giu, "$1 i mig $2")
    .replace(/(\d)\s*€/g, "$1 euros").replace(/€\s*(\d+(?:[.,]\d+)?)/g, "$1 euros");
}

// frases: cada pausa del dictat («; »), punt, salt de línia, «i després», «també»…; i, dins d'una frase, abans de «hem…» (el que hem fet)
const SEP = /\s*(?:\n|;|[.!?](?=\s|$)|\s+i\s+despr[eé]s\s+|\s+despr[eé]s\s+|\s+tamb[eé]\s+|\s+a\s+m[eé]s\s+|\s+y\s+luego\s+|\s+luego\s+|\s+adem[aá]s\s+|\s+tambi[eé]n\s+)\s*/i;
function frases(text) {
  return prepara(text).split(SEP).map(s => s.trim()).filter(Boolean)
    .flatMap(f => f.split(/,?\s+(?:(?:i|y)\s+)?(?=(?:hem|hemos|dem[aà]|ma[nñ]ana)\s)/i))
    .map(f => f.replace(/^(?:avui|hoy|aquest mat[ií]|esta ma[nñ]ana|aquesta tarda|esta tarde)[\s,:]+/i, "").replace(/^[\s,:;\-–—]+|[\s,:;\-–—]+$/g, "").trim())
    .filter(f => /\p{L}/u.test(f));
}

// un número (xifres o lletres; «un», «una» davant d'una unitat)
function numA(low, i, ambUn = false) {
  if (i > 0 && lletra(low[i - 1])) return null;
  const n = numeroA(low, i); if (n) return n;
  if (ambUn) { const m = low.slice(i).match(/^(?:un|una|uno)(?=\s)/); if (m) return { v: 1, fi: i + m[0].length, paraula: true }; }
  return null;
}
const RE_HORES = /^\s*(?:hores|hora|horas|h)(?![a-z])/;
const RE_EUROS = /^\s*(?:euros?|eur)(?![a-z])/;
const RE_PCT = /^\s*(?:%|per\s*cent|por\s*ciento)/;
// les unitats del material (la forma dita → la de l'app)
const UT_MAT = [
  [/^(?:sacs?|sacos?)(?![a-z])/, "sac"], [/^(?:palets?|pales?|palles?)(?![a-z])/, "palet"], [/^(?:bosses?|bossa|bolsas?)(?![a-z])/, "bossa"],
  [/^(?:caixes|caixa|cajas?)(?![a-z])/, "caixa"], [/^(?:rotlles?|rotllos?|rollos?)(?![a-z])/, "rotlle"], [/^(?:cubells?|cubos?)(?![a-z])/, "cubell"],
  [/^(?:litres?|litros?|l)(?![a-z0-9])/, "l"], [/^(?:peces|peca|piezas?)(?![a-z])/, "u"], [/^(?:barres|barra|barras)(?![a-z])/, "barra"],
  [/^(?:bidons?|bidones|bido|bidon)(?![a-z])/, "bidó"], [/^(?:pots?|botes?)(?![a-z])/, "pot"], [/^(?:quilos?|kilos?|kg)(?![a-z0-9])/, "kg"],
  [/^(?:tones|tonelades|toneladas|t)(?![a-z0-9])/, "t"]
];
// les unitats de la feina (com les del pressupost)
const UT_FEINA = [
  [/^(?:metres?|metros?)\s+(?:quadrats?|cuadrados?)(?![a-z])/, "m2"], [/^(?:metres?|metros?)\s+(?:cubics?|cubicos?)(?![a-z])/, "m3"],
  [/^(?:metres?|metros?)\s+(?:lineals?|lineales?)(?![a-z])/, "ml"], [/^(?:m2|m²)(?![a-z0-9])/, "m2"], [/^(?:m3|m³)(?![a-z0-9])/, "m3"],
  [/^ml(?![a-z0-9])/, "ml"], [/^(?:quadrats?|cuadrados?)(?![a-z])/, "m2"], [/^(?:unitats?|unidades?|uts?|uds?|u)(?![a-z0-9])/, "u"],
  [/^(?:punts?|puntos?)(?![a-z])/, "u"], [/^(?:metres?|metros?|m)(?![a-z0-9²³])/, "m"]
];
function unitat(low, fi, llista) {
  const rest = low.slice(fi).replace(/^\s+/, ""), salt = low.length - fi - rest.length;
  for (const [re, ut] of llista) { const m = rest.match(re); if (m) return { ut, fi: fi + salt + m[0].length }; }
  return null;
}
// tots els números de la frase amb el que ve al darrere
function numeros(low) {
  const out = [];
  for (let i = 0; i < low.length; i++) {
    const n = numA(low, i, true); if (!n) continue;
    const r = low.slice(n.fi);
    let tipus = "nu", fi = n.fi, ut = "";
    if (RE_HORES.test(r)) { tipus = "h"; fi = n.fi + r.match(RE_HORES)[0].length; }
    else if (RE_EUROS.test(r)) { tipus = "eur"; fi = n.fi + r.match(RE_EUROS)[0].length; }
    else if (RE_PCT.test(r)) { tipus = "pct"; fi = n.fi + r.match(RE_PCT)[0].length; }
    else { const um = unitat(low, n.fi, UT_MAT), uf = unitat(low, n.fi, UT_FEINA);
      if (um) { tipus = "mat"; fi = um.fi; ut = um.ut; } else if (uf) { tipus = "obra"; fi = uf.fi; ut = uf.ut; } }
    // «un», «una» i els números en lletres sense res al darrere no compten («radiador nou», «una paret»)
    if (n.paraula && tipus === "nu") { i = n.fi - 1; continue; }
    out.push({ ini: i, fi, v: n.v, tipus, ut }); i = fi - 1;
  }
  return out;
}

// ── Les persones ─────────────────────────────────────────────────────────────────────────────────────────────────────────────────
const NO_NOMS = new Set(("avui hoy hem hemos ha han he tots totes todos todas els les los las el la en na jo yo nosaltres nosotros dema manana ahir ayer " +
  "material gasoil gasoli combustible peatge peaje dinar comida bany cuina pis casa obra partida capitol capitulo hores horas").split(" "));
function claus(treballadors) {
  const perNom = {};
  treballadors.forEach(w => { const p = nrm(w.nom).split(" ").filter(Boolean); if (p[0]) (perNom[p[0]] ??= []).push(w.id); });
  const out = [];
  treballadors.forEach(w => {
    const p = nrm(w.nom).split(" ").filter(Boolean); if (!p.length) return;
    const ks = new Set([p.join(" ")]);
    if (p.length > 1) ks.add(p.slice(0, 2).join(" "));
    if (perNom[p[0]].length === 1) ks.add(p[0]);
    ks.forEach(k => { if (k.length >= 3) out.push({ k, id: w.id, nom: w.nom }); });
    if (perNom[p[0]].length > 1) out.push({ k: p[0], id: "", nom: majuscula(p[0]), dubte: perNom[p[0]] });
  });
  return out.sort((a, b) => b.k.length - a.k.length);
}
function mencions(orig, low, cl, provs) {
  const out = [], tapa = (a, b) => out.some(m => a < m.fi && b > m.ini);
  for (const c of cl) {
    let i = -1;
    while ((i = low.indexOf(c.k, i + 1)) >= 0) {
      const fi = i + c.k.length;
      if (lletra(low[i - 1]) || lletra(low[fi]) || tapa(i, fi)) continue;
      out.push({ ini: i, fi, id: c.id, nom: c.nom, dubte: c.dubte || null });
    }
  }
  // noms que no són a la llista: «en Marc», «na Laia», «la Maria» o un nom amb majúscula just davant de les hores
  const prov = new Set(provs.map(p => nrm(p).split(" ")[0]));
  const nou = (ini, nom) => {
    const k = nrm(nom), fi = ini + nom.length;
    if (NO_NOMS.has(k.split(" ")[0]) || prov.has(k.split(" ")[0]) || tapa(ini, fi)) return;
    out.push({ ini, fi, id: "", nom, nou: true });
  };
  const NOM = "[A-ZÀ-ÝÇ][a-zà-ÿç·'-]+(?:\\s+[A-ZÀ-ÝÇ][a-zà-ÿç·'-]+)?";
  for (const m of orig.matchAll(new RegExp(`(?:^|[\\s,;])(?:[Ee]n|[Nn]a|[Ll]a|[Ee]l)\\s+(${NOM})`, "g"))) nou(m.index + m[0].length - m[1].length, m[1]);
  for (const m of orig.matchAll(new RegExp(`(?:^|[,;]\\s*|\\s(?:i|y)\\s+)(${NOM})(?=\\s+(?:(?:ha|han)\\s+(?:fet|estat|treballat|hecho|estado|trabajado)\\s+)?(?:\\d|[a-zà-ÿ]+\\s+(?:hores|horas|h)(?![a-z])))`, "g"))) nou(m.index + m[0].length - m[1].length, m[1]);
  return out.sort((a, b) => a.ini - b.ini);
}
const NOMES_ENLLAC = s => !nrm(s).replace(/[,\s]+/g, " ").split(" ").filter(w => w && !/^(?:i|y|amb|con|en|na|la|el|tambe|tambien)$/.test(w)).length;
const POQUES = (s, n) => nrm(s).split(" ").filter(Boolean).length <= n;
function horesDe(f, cl, jornada, provs) {
  const low = baix(f), nums = numeros(low).filter(n => n.tipus === "h" || n.tipus === "nu");
  const RJ = /(tot el dia|tota la jornada|jornada sencera|jornada completa|todo el dia|toda la jornada|jornada entera|mitja jornada|media jornada|mig dia|medio dia)/g;
  for (const m of low.matchAll(RJ)) nums.push({ ini: m.index, fi: m.index + m[0].length, v: /mitja|media|mig|medio/.test(m[1]) ? jornada / 2 : jornada, tipus: "h" });
  nums.sort((a, b) => a.ini - b.ini);
  const ambHores = nums.some(n => n.tipus === "h");
  if (!ambHores) return null;
  const ms = mencions(f, low, cl, provs);
  if (!ms.length) return null;
  // grups de noms seguits («en Joan i en Pere 8 hores»)
  const grups = [];
  ms.forEach(m => { const g = grups[grups.length - 1]; if (g && NOMES_ENLLAC(f.slice(g[g.length - 1].fi, m.ini))) g.push(m); else grups.push([m]); });
  const out = [], usats = [];
  grups.forEach((g, gi) => {
    const fi = g[g.length - 1].fi, seg = grups[gi + 1]?.[0]?.ini ?? Infinity;
    let n = nums.find(x => x.ini >= fi && x.ini < seg && !usats.includes(x) && POQUES(f.slice(fi, x.ini), 4));
    if (!n) { const ant = [...nums].reverse().find(x => x.fi <= g[0].ini && x.tipus === "h" && !usats.includes(x) && POQUES(f.slice(x.fi, g[0].ini), 2)); n = ant; }
    if (!n) return;
    usats.push(n);
    g.forEach(m => out.push({ ...m, hores: n.v }));
  });
  if (!out.length) return null;
  // el que queda de la frase sense els noms ni les hores («fent l'alicatat del bany»)
  let resta = "", ult = 0;
  [...out.map(m => [m.ini, m.fi]), ...usats.map(n => [n.ini, n.fi])].sort((a, b) => a[0] - b[0]).forEach(([a, b]) => { if (a > ult) resta += f.slice(ult, a) + " "; ult = Math.max(ult, b); });
  resta += f.slice(ult);
  resta = neteja(resta.replace(/\b(?:cadascun|cadascuna|cada un|cada uno|cada una|tots dos|totes dues|los dos|las dos|ha fet|han fet|ha estat|han estat|ha treballat|han treballat|ha hecho|han hecho|ha estado|han estado)\b/gi, " ").replace(/(^|\s)(?:i|y|en|na|,)(?=\s|$)/gi, " "));
  return { persones: out, resta: resta.split(/\s+/).length >= 2 ? majuscula(resta) : "" };
}

// ── Els diners, el proveïdor i el material ───────────────────────────────────────────────────────────────────────────────────────
const CATS = [
  ["Combustible", /\b(?:gasoil|gasoli|gasoleo|combustible|benzina|gasolina|diesel)\b/],
  ["Peatges i aparcament", /\b(?:peatges?|peajes?|autopista|aparcament|parking|parquing|aparcamiento|zona blava|zona azul)\b/],
  ["Dietes", /\b(?:dinars?|esmorzars?|sopars?|dietes|dieta|menus?|comidas?|almuerzos?|desayunos?|cenas?)\b/],
  ["Lloguer de maquinària", /\b(?:lloguer|llogat|llogada|llogar|alquiler|alquilad[oa]|alquilar)\b/],
  ["Transport", /\b(?:transports?|transportes?)\b/]
];
const VERB_MAT = /^(?:(?:hem|he|han|hemos|s'ha|s'han|se ha|se han|ha|nos han)\s+)?(?:gastat|comprat|portat|fet servir|utilitzat|fet anar|rebut|arribat|vingut|pagat|gastado|comprado|traido|usado|utilizado|recibido|llegado|venido|pagado|posat|puesto)\s+/;
const RE_VERB_MAT = /\b(?:gastat|comprat|portat|fet servir|utilitzat|rebut|arribat|gastado|comprado|traido|usado|utilizado|recibido|llegado|material)\b/;
function proveidorDe(f, provs) {
  const low = nrm(f);
  let millor = null;
  for (const p of provs) {
    const k = nrm(p), w = k.split(" ").filter(x => x.length >= 4)[0];
    const i = low.indexOf(k) >= 0 ? low.indexOf(k) : (w ? low.search(new RegExp(`(^|[^a-z])${w}([^a-z]|$)`)) : -1);
    if (i >= 0 && (!millor || k.length > millor.k.length)) millor = { nom: p, k, w: low.indexOf(k) >= 0 ? k : w };
  }
  if (millor) return { nom: millor.nom, treu: new RegExp(`(?:\\s+(?:de|a|al|del|a cal|en|d'|de la|a la)\\s*)?${millor.w.split(" ").map(x => x.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("\\s+")}`, "i") };
  const m = f.match(/\s(?:de|a|al|del|a cal|en|d'|a la|de la)\s*([A-ZÀ-ÝÇ][\wà-ÿç·'-]+(?:\s+[A-ZÀ-ÝÇ][\wà-ÿç·'-]+)?)\s*$/);
  if (m && !NO_NOMS.has(nrm(m[1]).split(" ")[0])) return { nom: m[1], treu: new RegExp(`\\s(?:de|a|al|del|a cal|en|d'|a la|de la)\\s*${m[1].replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\s*$`) };
  return null;
}
// els diners d'un tros: preu per unitat («a 6 euros», «6 euros el sac») o import («per 60 euros», «60 euros»)
function diners(t) {
  const low = baix(t), ns = numeros(low).filter(n => n.tipus === "eur");
  let pu = null, imp = null, txt = t;
  for (const n of [...ns].reverse()) {
    const abans = low.slice(0, n.ini), despres = low.slice(n.fi);
    const dUnit = despres.match(/^\s*(?:el|la|cada|per|por|la unitat|la unidad)\s+[a-z]+/);
    const esPu = /(?:^|\s)(?:a|al preu de|a rao de|a razon de|al precio de)\s*$/.test(abans) || !!dUnit;
    if (esPu) pu = n.v; else imp = n.v;
    const ini = n.ini - (abans.match(/(?:\s(?:a|per|por|al preu de|al precio de|de|que (?:ha|han) costat|que (?:ha|han) costado|ha costat|han costat|total|en total))+\s*$/)?.[0].length || 0);
    txt = txt.slice(0, ini) + " " + txt.slice(n.fi + (dUnit ? dUnit[0].length : 0));
  }
  return { pu, imp, txt: txt.replace(/\s+/g, " ").trim(), hiHa: ns.length > 0 };
}
function materialDe(f, provs) {
  // «10 sacs de morter i 2 palets de maó»: un tros per material (els que no tenen cap quantitat van amb l'anterior)
  const parts = f.split(/,\s+|\s+(?:i|y)\s+/), trossos = [];
  let davant = "";
  parts.forEach(p => { const n = numeros(baix(p)).length || /\d|euros?/.test(baix(p)); if (!n) { if (trossos.length) trossos[trossos.length - 1] += " i " + p; else davant += (davant ? " i " : "") + p; } else { trossos.push(davant ? davant + " i " + p : p); davant = ""; } });
  if (davant) trossos.push(davant);
  const out = [];
  for (let tr of trossos) {
    { const vm = baix(tr).match(VERB_MAT); if (vm) tr = tr.slice(vm[0].length); const mm = baix(tr).match(/^(?:de\s+)?material(?:\s*:)?\s+/); if (mm) tr = tr.slice(mm[0].length); }
    const d = diners(tr); tr = d.txt;
    const pv = proveidorDe(tr, provs); if (pv) tr = tr.replace(pv.treu, " ").replace(/\s+/g, " ").trim();
    const low = baix(tr), q = numeros(low).find(n => n.tipus === "mat" || n.tipus === "obra" || n.tipus === "nu");
    if (!q && d.pu == null && d.imp == null) continue;
    let conc = q ? `${neteja(tr.slice(0, q.ini))} ${neteja(tr.slice(q.fi))}` : tr;
    conc = majuscula(neteja(conc.replace(/\s+/g, " ")));
    if (!conc) continue;
    const qv = q ? q.v : null, imp = d.imp != null ? d.imp : (d.pu != null && qv ? Math.round(d.pu * qv * 100) / 100 : null);
    out.push({ concepte: conc, q: qv != null ? coma(qv) : "", ut: q ? (q.ut || "u") : "", pu: d.pu != null ? coma(d.pu) : "", import: imp != null ? coma(imp) : "", proveidor: pv?.nom || "" });
  }
  return out;
}
function altraDe(f, provs) {
  const low = nrm(f), cat = CATS.find(([, re]) => re.test(low));
  if (!cat) return null;
  const d = diners(f); if (d.imp == null && d.pu == null) return null;
  let tr = d.txt; { const vm = baix(tr).match(VERB_MAT); if (vm) tr = tr.slice(vm[0].length); }
  const pv = proveidorDe(tr, provs); if (pv) tr = tr.replace(pv.treu, " ");
  const conc = majuscula(neteja(tr.replace(/\s+/g, " ")));
  return { cat: cat[0], concepte: conc, proveidor: pv?.nom || "", import: coma(d.imp != null ? d.imp : d.pu) };
}

// ── La feina de les partides ─────────────────────────────────────────────────────────────────────────────────────────────────────
const BUIDES = new Set(("de del dels la el els les los las lo al als amb con per por una uns unes uno unos que ens nos mes mas tot tota tots totes todo toda todos " +
  "todas hem hemos han fet feta fets fetes hecho hecha acabat acabada acabats acabades acabado acabados terminado terminada terminados enllestit enllestida " +
  "finalitzat finalitzada finalizado finalizada completat completada completado completada meitat mitat mitad quart quarts cuarto cuartos terc tercio terços " +
  "part parte partida avui hoy dia ahir ayer metres metros quadrats cuadrados lineals lineales cubics cubicos cent ciento sobre cap capitol capitulo " +
  "estat estado posat puesto col·locat collocat colocado tres dos dues tambe tambien ara ahora sencer sencera entera entero").split(" "));
const arrel = w => { let x = w; if (x.length > 5) x = x.replace(/es$/, ""); if (x.length > 4) x = x.replace(/s$/, ""); return x.slice(0, 5); };
const paraules = s => nrm(s).replace(/[^a-z0-9]+/g, " ").split(" ").filter(w => w.length >= 3 && !BUIDES.has(w) && !/^\d+$/.test(w)).map(arrel);
function indexPartides(partides) {
  const N = partides.length || 1, df = {};
  const ps = partides.map(p => { const c = new Set(paraules(p.concepte)), k = new Set(paraules(p.cap)); new Set([...c, ...k]).forEach(w => { df[w] = (df[w] || 0) + 1; }); return { ...p, c, k, codiN: String(p.codi || "").replace(/^0+/, "").replace(/\.0+/g, ".") }; });
  return { ps, idf: w => df[w] ? Math.log(1 + N / df[w]) : 0, df };
}
function busca(f, ix) {
  // un codi dit («la 3.09», «la partida 03.09»)
  const codi = (f.match(/\b(\d{1,3}[.,]\d{1,3}(?:[.,]\d{1,3})?)\b/) || [])[1];
  if (codi) { const c = codi.replace(",", ".").replace(/^0+/, "").replace(/\.0+/g, "."); const p = ix.ps.find(x => x.codiN && x.codiN === c); if (p) return { pid: p.pid, score: 2, cand: [p.pid] }; }
  const q = [...new Set(paraules(f))];
  if (!q.length) return null;
  const pes = q.reduce((s, w) => s + (ix.df[w] ? ix.idf(w) : 0.5), 0);
  const sc = ix.ps.map(p => { let s = 0; q.forEach(w => { if (p.c.has(w)) s += ix.idf(w); else if (p.k.has(w)) s += 0.6 * ix.idf(w); }); return { p, s: pes ? s / pes * (p.acabada ? 0.9 : 1) : 0 }; })
    .filter(x => x.s > 0.1).sort((a, b) => b.s - a.s);
  if (!sc.length) return null;
  return { pid: sc[0].s >= 0.45 ? sc[0].p.pid : "", score: sc[0].s, cand: sc.slice(0, 6).map(x => x.p.pid) };
}
const RE_FET = /\b(?:acabat|acabada|acabats|acabades|enllestit|enllestida|enllestits|finalitzat|finalitzada|terminad[oa]s?|acabad[oa]s?|finalizad[oa]s?|completat|completada|completad[oa])\b/;
function feinaDe(f, ix) {
  const low = nrm(f);
  let mode = "", val = "";
  const ns = numeros(baix(f));
  const pc = ns.find(n => n.tipus === "pct");
  if (pc) { mode = "pct"; val = coma(Math.min(100, pc.v)); }
  else if (/\b(?:la meitat|la mitat|la mitad|meitat|mitat|mitad)\b/.test(low)) { mode = "pct"; val = "50"; }
  else if (/\btres (?:quarts|cuartos)\b/.test(low)) { mode = "pct"; val = "75"; }
  else if (/\bun (?:quart|cuarto)\b/.test(low)) { mode = "pct"; val = "25"; }
  else if (/\bdos (?:terc|tercos|tercios)\b/.test(low)) { mode = "pct"; val = "66,67"; }
  else if (/\bun (?:terc|tercio)\b/.test(low)) { mode = "pct"; val = "33,33"; }
  else if (RE_FET.test(low)) { mode = "fet"; }
  else { const q = ns.find(n => n.tipus === "obra"); if (q) { mode = "avui"; val = coma(q.v); } }
  if (!mode) return null;
  const b = busca(f.replace(/\d+(?:[.,]\d+)?\s*(?:%|per\s*cent|por\s*ciento)/gi, " "), ix);
  if (!b || !b.pid) return null;
  return { pid: b.pid, mode, val, cand: b.cand };
}

// text → {hores, feina, material, altres, nota}. treballadors [{id, nom}]; partides [{pid, codi, concepte, cap, acabada}]; proveidors [nom];
// jornada: les hores de «tot el dia»
export function llegirParte(text = "", { treballadors = [], partides = [], proveidors = [], jornada = 8 } = {}) {
  const cl = claus(treballadors), ix = indexPartides(partides);
  const res = { hores: [], feina: [], material: [], altres: [], nota: [] };
  for (const f of frases(text)) {
    const h = horesDe(f, cl, jornada, proveidors);
    if (h) {
      h.persones.forEach(m => {
        const it = { treballadorId: m.id, nom: m.nom, hores: coma(m.hores), nou: !!m.nou, dubte: m.dubte || null };
        const ja = res.hores.findIndex(x => (it.treballadorId && x.treballadorId === it.treballadorId) || (!it.treballadorId && !x.treballadorId && nrm(x.nom) === nrm(it.nom)));
        if (ja >= 0) res.hores[ja] = it; else res.hores.push(it);
      });
      if (h.resta) { const fe = feinaDe(h.resta, ix); if (fe) res.feina.push(fe); else res.nota.push(h.resta); }
      continue;
    }
    const low = nrm(f);
    if (RE_VERB_MAT.test(low) && !CATS.some(([, re]) => re.test(low))) { const m = materialDe(f, proveidors); if (m.length) { res.material.push(...m); continue; } }
    const a = altraDe(f, proveidors); if (a) { res.altres.push(a); continue; }
    const fe = feinaDe(f, ix); if (fe) { res.feina.push(fe); continue; }
    const ns = numeros(baix(f));
    if (ns.some(n => n.tipus === "mat" || n.tipus === "eur")) { const m = materialDe(f, proveidors); if (m.length) { res.material.push(...m); continue; } }
    res.nota.push(majuscula(f));
  }
  // una mateixa partida dues vegades: la darrera
  res.feina = res.feina.filter((x, i, l) => !l.slice(i + 1).some(y => y.pid === x.pid));
  return { ...res, nota: res.nota.map(s => /[.!?]$/.test(s) ? s : s + ".").join(" ") };
}
