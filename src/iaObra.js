// V87.458 · La IA de l'app: la funció «aco-ia» de Supabase (supabase/functions/aco-ia/index.ts). Si no està instal·lada, `iaActiva` diu
// false i l'app continua com abans (el text del PDF i, si cal, copiar i enganxar). Les funcions de sota no depenen del navegador.
const FUNCIO = "aco-ia";
let activa = null; // null = encara no se sap

// V87.640 · cada compte pot apagar la IA a Ajustos › Privadesa (aco_ia_apagada_v878640): llavors l'app fa com si no hi fos i no envia res
const apagada = () => { try { return !!window.__acoIaApagada878640?.(); } catch { return false; } };
export const iaCridable = () => !apagada() && !!window.__acoCloud?.callFunction;
// una sola pregunta per sessió; sense connexió no es recorda la resposta
export async function iaActiva() {
  if (window.__acoIaOff878458) return false; // les proves del camí sense funció
  if (apagada()) return false;
  if (activa !== null) return activa;
  if (!iaCridable()) return false;
  try { const r = await window.__acoCloud.callFunction(FUNCIO, { accio: "ping" }); activa = !!r?.ok; return activa; }
  catch (e) { if (e?.status) activa = false; return false; }
}
export const iaSabuda = () => (window.__acoIaOff878458 || apagada() ? false : activa);
// V87.469 · Les lectures d'aquest mes, {limit, usat}; null si la IA no hi és
export async function iaQuota() {
  if (!await iaActiva()) return null;
  try { const r = await iaCrida("ping"); return r?.ok ? { limit: Number(r.limit) || 0, usat: Number(r.usat) || 0 } : null; }
  catch { return null; }
}

// V87.735 · Els errors d'Anthropic arriben en anglès («Your credit balance is too low…»): un missatge clar en lloc seu.
// Crèdit esgotat: l'Héctor (qui el paga) sap on comprar-ne; els altres comptes, només que la IA no hi és ara.
export function iaErrorClar(msg) {
  const s = String(msg || "");
  if (/credit balance|purchase credits|plans & billing/i.test(s)) {
    let hector = false;
    try { hector = sessionStorage.getItem("aco_current_user8779") === "hector"; } catch {}
    return hector
      ? "La IA de l'app està aturada: s'ha acabat el crèdit d'Anthropic (platform.claude.com › Facturación). La resta de l'app funciona."
      : "La IA no està disponible ara mateix. La resta de l'app funciona: torna-ho a provar més tard.";
  }
  if (/overloaded|\((?:503|529)\)/i.test(s)) return "La IA està saturada: torna-ho a provar d'aquí a uns minuts.";
  return s;
}

export async function iaCrida(accio, cos = {}) {
  if (apagada()) throw new Error("La IA està apagada a Ajustos.");
  let r;
  try { r = await window.__acoCloud.callFunction(FUNCIO, { accio, ...cos }); }
  catch (e) { if (e?.status === 404) activa = false; throw e; }
  if (r?.error) throw Object.assign(new Error(iaErrorClar(r.error)), { limit: !!r.limit });
  if (r == null) throw new Error("La IA no ha respost.");
  return r;
}

// foto o PDF d'una dataURL → {tipus, dades}
export function arxiuDeDataUrl(src) {
  const [h, b] = String(src || "").split(",");
  return b ? { tipus: (h.match(/data:([^;]+)/) || [])[1] || "image/jpeg", dades: b } : null;
}
export const arxiuDeFitxer = f => new Promise((ok, ko) => {
  const r = new FileReader();
  r.onload = () => ok({ tipus: f.type || (/\.pdf$/i.test(f.name) ? "application/pdf" : "image/jpeg"), dades: String(r.result).split(",")[1] || "", nom: f.name });
  r.onerror = ko; r.readAsDataURL(f);
});

// El text d'un pressupost llarg es llegeix a trossos (cada crida al servidor té 6 minuts). Dos trossos seguits es toquen unes línies,
// perquè una partida partida entre tots dos no es perdi; la repetida es treu a partidesDeIa.
export function trossosText(text, max = 30000, solapa = 20) {
  const ls = String(text || "").split("\n"), out = [];
  let ini = 0;
  while (ini < ls.length) {
    let mida = 0, j = ini;
    while (j < ls.length && (j === ini || mida + ls[j].length + 1 <= max)) { mida += ls[j].length + 1; j++; }
    out.push(ls.slice(ini, j).join("\n"));
    if (j >= ls.length) break;
    ini = Math.max(ini + 1, j - solapa);
  }
  return out.filter(x => x.trim());
}

const netU = u => String(u || "ut").trim().replace(/^m\.?2$/i, "m²").replace(/^m\.?3$/i, "m³") || "ut";
const nomCap = (nom, i) => { const s = String(nom || "").trim(); return /^\d{1,3}(?:\.\d+)?\s/.test(s) ? s : `${String(i + 1).padStart(2, "0")} ${s || "Partides"}`; };
// respostes de «pressupost» o «partides» (una per tros) → les files de revisió; el mateix capítol en dos trossos s'ajunta
export function partidesDeIa(respostes) {
  const llista = Array.isArray(respostes) ? respostes : [respostes];
  const ordre = [], per = {}; const avisos = []; let total = 0;
  const clauNom = n => String(n || "").toLowerCase().replace(/^\s*\d+(?:\.\d+)?[\s.\-–]*/, "").trim();
  for (const r of llista) {
    for (const c of r?.capitols || []) {
      const k = clauNom(c.nom) || `_${ordre.length}`;
      if (!per[k]) { per[k] = { nom: c.nom, partides: [] }; ordre.push(k); }
      per[k].partides.push(...(c.partides || []));
    }
    if (Number(r?.total) > total) total = Number(r.total);
    avisos.push(...(r?.avisos || []).map(String));
  }
  const vistes = new Set(), partides = [];
  ordre.forEach((k, i) => {
    const cap = nomCap(per[k].nom, i); let n = 0;
    for (const p of per[k].partides) {
      const concepte = String(p.concepte || "").trim(); if (!concepte) continue;
      const q = Number(p.q) || 0, pu = Number(p.pu) || 0;
      const clau = p.codi ? `${p.codi}|${concepte.toLowerCase()}` : `${cap}|${concepte.toLowerCase()}|${q}`;
      if (vistes.has(clau)) continue; vistes.add(clau);
      n++;
      partides.push({ codi: String(p.codi || "").trim() || `${cap.split(" ")[0]}.${String(n).padStart(2, "0")}`, cap, ut: netU(p.ut), concepte, desc: String(p.descripcio || "").trim(), q, pu, imp: Math.round(q * pu * 100) / 100, revisar: p.revisar ? "Revisa-la: la IA no n'està segura" : "" });
    }
  });
  return { partides, total, avisos };
}

// V87.478 · Com han de ser les partides d'un pressupost fet amb la IA. Va amb la petició, abans del text dels arxius.
export function reglesPartides(caps = []) {
  const ja = caps.map(c => String(c).trim()).filter(Boolean).slice(0, 40);
  return [
    "Com han de ser les partides (això mana sobre qualsevol altra indicació):",
    "- Cada feina que et diuen és UNA sola partida, amb tot el que porta a dins: materials, armadures, cèrcols, mà d'obra, mitjans i la runa d'aquella feina. Escriu-ho a la descripció de la partida; no en facis partides a part si no t'ho demanen.",
    "- No afegeixis cap partida que no t'hagin dit, encara que sigui habitual. Si creus que falta alguna cosa, digues-ho a avisos.",
    "- Només si et diuen una obra general sense concretar (per exemple «reformar un bany») o et passen plànols o arxius, desglossa-la, per feines i mai per materials.",
    "- Fes els mínims capítols: les feines de la mateixa mena van al mateix capítol (tot el que és estructura, a ESTRUCTURA).",
    ...(ja.length ? [`- Capítols que ja té el pressupost: ${ja.join(" · ")}. Si una partida hi encaixa, posa-la en aquell capítol, amb el mateix nom.`] : []),
    "- El text pot venir d'un dictat: una paraula sense sentit pot ser una paraula mal entesa, sobretot un castellanisme de l'ofici (bovedilla, ferralla, mallazo…). Entén-la pel context i, si l'has canviat, digues-ho a avisos.",
  ].join("\n");
}

// Un pressupost o uns amidaments en PDF: el text a trossos o, si és escanejat, l'arxiu sencer
const MAX_ARXIU = 14 * 1024 * 1024;
export async function pressupostDeIa(file, text, onPas) {
  const resp = [];
  if (String(text || "").trim().length > 200) {
    const trossos = trossosText(text);
    for (let i = 0; i < trossos.length; i++) {
      onPas?.(i + 1, trossos.length);
      const ultim = resp[resp.length - 1]?.capitols?.slice(-1)[0]?.nom;
      const context = trossos.length > 1 ? `Tros ${i + 1} de ${trossos.length} del document.${ultim ? ` L'últim capítol del tros anterior era «${ultim}»: si el text comença sense títol de capítol, les partides són d'aquest capítol.` : ""}` : "";
      resp.push(await iaCrida("pressupost", { text: trossos[i], context }));
    }
  } else {
    if (file.size > MAX_ARXIU) throw new Error("El PDF escanejat fa més de 14 MB: no es pot llegir amb la IA.");
    onPas?.(1, 1);
    resp.push(await iaCrida("pressupost", { arxius: [await arxiuDeFitxer(file)] }));
  }
  return partidesDeIa(resp);
}

// V87.705 · Les dates dels documents d'aquí són dia-mes-any. L'Héctor, 10/12/2026 (factura de MARBRES TRAMUNTANA amb «Fecha 25-11-26»):
// la IA l'havia llegit com any-mes-dia (2025-11-26). Si el text del document porta la data, es mira quina és: si la IA l'ha girada, la del text.
const DATA_TXT = /(?<!\d)(\d{1,2})[\/.\-](\d{1,2})[\/.\-](\d{4}|\d{2})(?!\d)/g;
const isoOk = (y, m, d) => {
  const Y = +y, M = +m, D = +d;
  if (!(M >= 1 && M <= 12 && D >= 1 && D <= 31)) return "";
  const dt = new Date(Date.UTC(Y, M - 1, D));
  return dt.getUTCMonth() === M - 1 ? `${String(Y).padStart(4, "0")}-${String(M).padStart(2, "0")}-${String(D).padStart(2, "0")}` : "";
};
export function dataDelText(iso, text) {
  const v = String(iso || "").slice(0, 10);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(v) || !text) return iso;
  const dmy = [], girades = [];
  for (const m of String(text).matchAll(DATA_TXT)) {
    const any = m[3].length === 2 ? "20" + m[3] : m[3];
    const bona = isoOk(any, m[2], m[1]);
    if (!bona) continue;
    dmy.push(bona);
    // la mateixa data llegida al revés: «25-11-26» → 2025-11-26
    if (m[3].length === 2 && m[1].length === 2) { const g = isoOk("20" + m[1], m[2], m[3]); if (g) girades.push([g, bona]); }
  }
  if (dmy.includes(v)) return iso;
  const g = girades.find(([x]) => x === v);
  return g ? g[1] : iso;
}
// Resposta de «despesa» → el que espera fillAlbara878259, amb el tipus de despesa de l'app
export function despesaDeIa(r, text) {
  const dates = r && text ? { data: dataDelText(r.data, text), venciment: dataDelText(r.venciment, text) } : {};
  return { ...r, ...dates, tipusApp: r?.tipus === "factura" ? "Material" : r?.tipus === "albara" ? "Albarà" : "" };
}
// Els albarans que una factura diu que inclou (la seva llista d'albarans de la mateixa obra sense factura): pel número, sense espais ni guions
export function albaransDeFactura(nums, candidats) {
  const net = s => String(s || "").toLowerCase().replace(/[^a-z0-9]/g, "");
  const llista = (nums || []).map(net).filter(x => x.length >= 2);
  return (candidats || []).filter(c => { const n = net(c.numero); return n && llista.some(x => x === n || x.endsWith(n) || n.endsWith(x)); }).map(c => c.id);
}

// V87.749 · Pressupost des d'un plànol (l'Héctor, 25/12/2026: «s'ha de dir molt clar a la IA que ha de treballar com si fos un despatx tècnic i
// analitzi les partides seguint un procés constructiu normal i coherent»). Els preus no els fa aquí: els posen la base de l'empresa i, el que
// falta, la IA dels preus.
export function reglesPlanol(acabats = "mitjana") {
  return [
    "COM HO HAS DE FER (això mana sobre qualsevol altra indicació):",
    "Treballes com un despatx d'arquitectura tècnica que fa el pressupost d'execució d'una obra per a una constructora, a partir del plànol i del que es vol fer.",
    "1. Llegeix tot el plànol abans d'escriure res: l'escala, les cotes, les estances i les seves superfícies, les portes i finestres, els aparells i la llegenda. Si hi ha estat actual i proposta, compara'ls: el que desapareix és enderroc; el que surt nou, obra nova.",
    "2. Recorre l'obra en l'ordre en què es fa i, a cada pas, pregunta't què cal per deixar-la acabada: treballs previs i proteccions; enderrocs i desmuntatges; moviment de terres, fonaments i estructura; cobertes; paleteria i ajudes; aïllaments i impermeabilitzacions; fontaneria i desguassos; electricitat i il·luminació; clima, ventilació i gas; falsos sostres i envans de guix; paviments i enrajolats; fusteria interior i exterior i vidres; sanitaris, aixetes i mobles; pintura; runa i residus; seguretat i neteja final. Fes només els capítols que hi calguin, amb aquest ordre.",
    "3. Que sigui coherent: el que s'enderroca i s'ha de refer, es refà; una zona de dutxa porta impermeabilització; un paviment nou, la seva base; un aparell nou, l'aigua, el desguàs i la llum que necessita; tota la runa que surt, es carrega i es porta a l'abocador. No deixis cap feina necessària ni en comptis cap dues vegades. Si una cosa ja va dins d'una partida (el sifó, el bastiment de la porta…), no la repeteixis en una altra.",
    "4. Cada partida és una sola feina, amb el material i la col·locació junts i la unitat amb què es mesura (m2, m, m3, u). Partida alçada (pa), només el que no es pot mesurar. No facis partides per materials ni afegeixis obra que no té a veure amb el que es demana. El que no surt al plànol però cal per poder acabar i fer servir el que es demana, posa-ho; el que és un extra, no.",
    "5. Calcula cada quantitat amb les cotes del plànol i escriu-ne el càlcul a la descripció («Parets del bany: (2,40 + 1,80) × 2 × 2,50 − porta 0,80 × 2,10 = 19,32 m2»). La descripció també diu el material, el gruix o el model, com en un pressupost d'obra.",
    `6. No facis preguntes. Si falta una dada (l'alçada, el material, el gruix…), fes servir el que és més habitual en una obra així, amb acabats de qualitat ${acabats}, i digues-ho en poques paraules a la descripció («alçada suposada de 2,50 m»).`,
    "7. Concepte curt i clar. Nom del capítol sense número. pu 0, codi buit. revisar, sempre false. A avisos, res, llevat que el plànol no es pugui llegir.",
  ].join("\n");
}
