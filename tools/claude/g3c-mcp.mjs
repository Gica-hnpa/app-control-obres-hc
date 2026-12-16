// G3C · Connector per al teu Claude (16/12/2026). L'Héctor: «una opció perquè un client com jo pugui entrar a la IA que tingui,
// en el meu cas Claude, i treballar directament des de la meva sessió: des d'aquí em porto el que vull o faig la consulta que vull».
//
// És un servidor MCP local (stdio, sense dependències) per a Claude Desktop i Claude Code. Entra al núvol de G3C amb el TEU compte i
// només LLEGEIX les teves obres (les regles del núvol no li deixen veure res més). No escriu mai al núvol: el que Claude prepara per portar
// a l'app (partides) ho desa en un fitxer BC3 a Documents\G3C-Claude, que s'importa a l'app com qualsevol altre BC3.
//
//   node tools/claude/g3c-mcp.mjs --configurar   (una sola vegada: usuari i contrasenya; la contrasenya es desa xifrada amb Windows)
//   node tools/claude/g3c-mcp.mjs --prova        (comprova que entra i diu quantes obres veu)
//   (Claude Desktop / Claude Code l'engeguen sols: vegeu LLEGEIX-ME.md)
//
// Configuració fora del projecte: %USERPROFILE%\.aco-claude\config.json (ACO_CLAUDE_CONFIG per a les proves).
import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import readline from "node:readline";
import { execFileSync } from "node:child_process";
import { escriuBc3 } from "../../src/bc3Escriu.js";

const VERSIO = "1.0";
const CONFIG = process.env.ACO_CLAUDE_CONFIG || path.join(os.homedir(), ".aco-claude", "config.json");
const DEFAULTS = {
  url: "https://bdjendguvbevyowghzfh.supabase.co",
  clau: "sb_publishable_-cl67_lhiPrWZBkbwTFA-Q__8iLboS9", // la clau pública de src/cloudConfig.js
  carpeta: path.join(os.homedir(), "Documents", "G3C-Claude"),
};
const log = (...a) => process.stderr.write("[g3c] " + a.join(" ") + "\n"); // stdout és només per al protocol

// ---------- configuració ----------
function readConfig() {
  let c = {};
  try { c = JSON.parse(fs.readFileSync(CONFIG, "utf8")); } catch (e) { if (e.code !== "ENOENT") throw new Error(`No es pot llegir ${CONFIG}: ${e.message}`); }
  return { ...DEFAULTS, ...c };
}
const ps = (script, input) => execFileSync("powershell.exe", ["-NoProfile", "-NonInteractive", "-Command", script], { input, encoding: "utf8", windowsHide: true });
const xifra = t => ps("$s=[Console]::In.ReadToEnd(); ConvertTo-SecureString $s -AsPlainText -Force | ConvertFrom-SecureString", t).trim();
const desxifra = t => ps("$p=ConvertTo-SecureString ([Console]::In.ReadToEnd().Trim()); [Console]::Out.Write([Runtime.InteropServices.Marshal]::PtrToStringBSTR([Runtime.InteropServices.Marshal]::SecureStringToBSTR($p)))", t);
const correu = u => (String(u || "").includes("@") ? String(u).trim() : `${String(u || "").trim().toLowerCase()}@usuaris.controlobres.app`);
function contrasenya(cfg) {
  if (cfg.contrasenya) return cfg.contrasenya; // només per a les proves amb el Supabase de proves
  if (!cfg.contrasenya_xifrada) throw new Error("Falta configurar el connector: node tools/claude/g3c-mcp.mjs --configurar");
  return desxifra(cfg.contrasenya_xifrada);
}
function pregunta(q, amagada) {
  return new Promise(res => {
    const rl = readline.createInterface({ input: process.stdin, output: process.stdout, terminal: true });
    if (amagada) rl._writeToOutput = s => { if (s.includes(q)) process.stdout.write(s); };
    rl.question(q, a => { rl.close(); if (amagada) process.stdout.write("\n"); res(a.trim()); });
  });
}

// ---------- núvol (només lectura) ----------
async function api(cfg, p, { method = "GET", body, token } = {}) {
  const headers = { apikey: cfg.clau, "Content-Type": "application/json" };
  if (token) headers.Authorization = `Bearer ${token}`;
  let r;
  try { r = await fetch(cfg.url + p, { method, headers, body: body == null ? undefined : JSON.stringify(body) }); }
  catch (e) { throw new Error(`No hi ha connexió amb el núvol (${e.message}).`); }
  const t = await r.text(); let j = null; try { j = t ? JSON.parse(t) : null; } catch {}
  if (!r.ok) throw new Error(j?.msg || j?.message || j?.error_description || j?.error || t || `Error ${r.status}`);
  return j;
}
let sessio = null; // { token, fins }
async function token(cfg) {
  if (sessio && Date.now() < sessio.fins) return sessio.token;
  const j = await api(cfg, "/auth/v1/token?grant_type=password", { method: "POST", body: { email: correu(cfg.usuari), password: contrasenya(cfg) } });
  sessio = { token: j.access_token, fins: Date.now() + Math.max(60, (j.expires_in || 3600) - 120) * 1000 };
  return sessio.token;
}
let cau = null; // { quan, dades }
async function dades(cfg) {
  if (cau && Date.now() - cau.quan < 60000) return cau.dades;
  const tk = await token(cfg), files = [];
  for (let off = 0; ; off += 200) {
    const rs = await api(cfg, `/rest/v1/aco_kv?select=key,value,deleted&order=key&limit=200&offset=${off}`, { token: tk });
    files.push(...(rs || []));
    if (!rs || rs.length < 200) break;
  }
  const viu = files.filter(r => !r.deleted);
  // l'espai del compte: el que té la llista d'obres (a l'Héctor, «hector»; a una empresa, «emp_<usuari>»)
  const nsObres = viu.map(r => /^aco_v8782__(.+?)__aco_obres$/.exec(r.key)?.[1]).filter(Boolean);
  const comptar = ns => viu.filter(r => r.key.startsWith(`aco_v8782__${ns}__`)).length;
  const ns = nsObres.sort((a, b) => comptar(b) - comptar(a))[0];
  const llegeix = k => { const r = viu.find(x => x.key === `aco_v8782__${ns}__${k}`); try { return r ? JSON.parse(r.value) : null; } catch { return null; } };
  const obres = (llegeix("aco_obres") || []).filter(o => o && o.id);
  const clients = llegeix("aco_clients") || [];
  const odata = {};
  for (const r of viu) { const m = new RegExp(`^aco_v8782__${ns.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}__aco_odata#(.+)$`).exec(r.key); if (m) { try { odata[m[1]] = JSON.parse(r.value); } catch {} } }
  cau = { quan: Date.now(), dades: { ns, obres, clients, odata } };
  return cau.dades;
}

// ---------- càlculs (els mateixos criteris que l'app, simplificats) ----------
const num = v => { if (typeof v === "number") return Number.isFinite(v) ? v : 0; const t = String(v ?? "").trim().replace(/\s|€/g, ""); if (!t) return 0; const n = Number(t.includes(",") ? t.replace(/\./g, "").replace(",", ".") : t); return Number.isFinite(n) ? n : 0; };
const r2 = x => Math.round(x * 100) / 100;
const eur = x => r2(x).toLocaleString("ca-ES", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + " €";
const norm = s => String(s || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
const nomClient = (D, id) => { const c = D.clients.find(x => x.id === id); return c ? (c.nom || c.rao || "") : (typeof id === "string" && !/^cli/.test(id) ? id : ""); };
const esProv = r => !!(r && r.provisio878712 && typeof r.provisio878712 === "object");
const esNova = r => !!(r.noPressupost || r.createdFromCert || r.noInicial878412);
function qCert(r, n) { const k = String(n); const v = r.certsByNum && r.certsByNum[k] != null ? r.certsByNum[k] : r["cert_" + k]; return num(v); }
function impCert(r, n) { const a = r.certAmountsByNum && r.certAmountsByNum[String(n)]; return a != null && a !== "" ? num(a) : qCert(r, n) * num(r.pu); }
function pressupostActiu(d) { return d.activeBudgetIdObra || "principal"; }
function partidesDe(d, bid) { return (d.partides || []).filter(r => (r.budgetId || "principal") === bid); }
function trobaObra(D, q) {
  const s = norm(q).trim(); if (!s) throw new Error("Digues quina obra (el nom, el codi o una part).");
  const ok = D.obres.filter(o => o.id === q || norm(o.codi) === s || norm(o.nom).includes(s) || norm(o.codi).includes(s) || norm(nomClient(D, o.client)).includes(s) || norm(o.poblacio).includes(s));
  if (!ok.length) throw new Error(`No hi ha cap obra que digui «${q}». Fes servir llista_obres per veure-les.`);
  if (ok.length > 1 && !ok.some(o => o.id === q || norm(o.nom) === s)) throw new Error(`Hi ha ${ok.length} obres que diuen «${q}»: ${ok.slice(0, 12).map(o => `${o.nom}${o.codi ? " (" + o.codi + ")" : ""}`).join(" · ")}. Concreta-ho més.`);
  return ok.find(o => o.id === q || norm(o.nom) === s) || ok[0];
}

// ---------- eines ----------
const EINES = [
  { name: "llista_obres", description: "Llista les obres del compte de G3C (nom, codi, client, població, estat, pressupost i certificat). Opcional: «cerca» filtra per nom, codi, client o població; «estat» per estat (p. ex. «En curs»).",
    inputSchema: { type: "object", properties: { cerca: { type: "string" }, estat: { type: "string" } }, additionalProperties: false } },
  { name: "resum_obra", description: "Resum d'una obra: dades, pressupost per capítols, partides noves (fora de pressupost) i certificacions amb el seu import. «obra»: el nom, el codi o una part.",
    inputSchema: { type: "object", properties: { obra: { type: "string" } }, required: ["obra"], additionalProperties: false } },
  { name: "partides", description: "Partides del pressupost d'una obra (codi, capítol, unitat, concepte, descripció, quantitat, preu, import, si és nova, i el que s'ha certificat). Opcional: «capitol» (part del nom) i «cerca» (text del concepte o del codi).",
    inputSchema: { type: "object", properties: { obra: { type: "string" }, capitol: { type: "string" }, cerca: { type: "string" } }, required: ["obra"], additionalProperties: false } },
  { name: "certificacio", description: "Una certificació d'una obra partida per partida (quantitat i import d'aquesta certificació i a origen). «numero»: el número; si no es diu, l'última.",
    inputSchema: { type: "object", properties: { obra: { type: "string" }, numero: { type: "number" } }, required: ["obra"], additionalProperties: false } },
  { name: "prepara_bc3", description: "Desa partides en un fitxer BC3 (FIEBDC-3) a la carpeta Documents\\G3C-Claude per importar-les a G3C (Pressupost › Importar, o a la fitxa d'una partida nova «Des d'un Excel o BC3»). No canvia res de l'app ni del núvol. «capitols»: [{nom:'01 Enderrocs', partides:[{codi, ut, concepte, desc, q, pu}]}].",
    inputSchema: { type: "object", properties: { titol: { type: "string" }, capitols: { type: "array", items: { type: "object", properties: { nom: { type: "string" }, partides: { type: "array", items: { type: "object", properties: { codi: { type: "string" }, ut: { type: "string" }, concepte: { type: "string" }, desc: { type: "string" }, q: { type: "number" }, pu: { type: "number" } }, required: ["concepte"] } } }, required: ["nom", "partides"] } } }, required: ["titol", "capitols"], additionalProperties: false } },
];

async function crida(cfg, nom, a = {}) {
  if (nom === "prepara_bc3") return preparaBc3(cfg, a);
  const D = await dades(cfg);
  if (!D.ns) throw new Error("Aquest compte no té cap obra al núvol.");
  if (nom === "llista_obres") {
    const s = norm(a.cerca), e = norm(a.estat);
    const ls = D.obres.filter(o => (!s || [o.nom, o.codi, nomClient(D, o.client), o.poblacio].some(x => norm(x).includes(s))) && (!e || norm(o.estat).includes(e)));
    const fil = ls.map(o => { const d = D.odata[o.id] || {}; const bid = pressupostActiu(d); const ps = partidesDe(d, bid).filter(r => !esProv(r));
      const pres = ps.filter(r => !esNova(r)).reduce((x, r) => x + num(r.q) * num(r.pu), 0);
      const cert = (d.certificacions || []).filter(c => (c.budgetId || "principal") === bid).reduce((x, c) => x + num(c.import), 0);
      return `- ${o.nom}${o.codi ? ` [${o.codi}]` : ""} · ${nomClient(D, o.client) || "—"} · ${o.poblacio || "—"} · ${o.estat || "—"} · pressupost ${eur(pres)} · certificat ${eur(cert)}`; });
    return `${ls.length} obres${s || e ? " (filtrades)" : ""}:\n${fil.join("\n")}`;
  }
  const o = trobaObra(D, a.obra); const d = D.odata[o.id] || {}; const bid = pressupostActiu(d);
  const ps = partidesDe(d, bid); const certs = (d.certificacions || []).filter(c => (c.budgetId || "principal") === bid).sort((x, y) => num(x.numero) - num(y.numero));
  const cap = `${o.nom}${o.codi ? ` [${o.codi}]` : ""}`;
  if (nom === "resum_obra") {
    const caps = new Map(); let nov = 0;
    for (const r of ps) { if (esProv(r)) continue; if (esNova(r)) { nov += num(r.q) * num(r.pu); continue; } const k = r.cap || "(sense capítol)"; caps.set(k, (caps.get(k) || 0) + num(r.q) * num(r.pu)); }
    const tot = [...caps.values()].reduce((x, y) => x + y, 0);
    return [
      `OBRA: ${cap}`, `Client: ${nomClient(D, o.client) || "—"} · Adreça: ${[o.adreca, o.codiPostal, o.poblacio].filter(Boolean).join(", ") || "—"} · Estat: ${o.estat || "—"}`,
      o.definicioFeina ? `Feina: ${String(o.definicioFeina).slice(0, 500)}` : "",
      `\nPRESSUPOST (${bid === "principal" ? "principal" : bid}): ${eur(tot)} sense IVA`,
      ...[...caps].sort((x, y) => x[0].localeCompare(y[0], "ca", { numeric: true })).map(([k, v]) => `- ${k}: ${eur(v)}`),
      nov ? `Partides noves / fora de pressupost: ${eur(nov)}` : "",
      `\nCERTIFICACIONS (${certs.length}):`,
      ...certs.map(c => `- Certificació ${c.numero} · ${c.data || "—"} · ${c.estat || "—"} · ${eur(num(c.import))}`),
      certs.length ? `A origen: ${eur(certs.reduce((x, c) => x + num(c.import), 0))}` : "",
    ].filter(Boolean).join("\n");
  }
  if (nom === "partides") {
    const sc = norm(a.capitol), s = norm(a.cerca); const nums = certs.map(c => num(c.numero));
    const ls = ps.filter(r => !esProv(r) && (!sc || norm(r.cap).includes(sc)) && (!s || norm(r.concepte).includes(s) || norm(r.codi).includes(s) || norm(r.desc).includes(s)));
    if (!ls.length) return `${cap}: cap partida${sc || s ? " amb aquest filtre" : ""}.`;
    const fil = ls.slice(0, 400).map(r => { const orig = nums.reduce((x, n) => x + impCert(r, n), 0);
      return `${r.codi || "—"} | ${r.cap || "—"} | ${r.ut || ""} | ${String(r.concepte || "").replace(/\s+/g, " ")}${r.desc ? " — " + String(r.desc).replace(/\s+/g, " ").slice(0, 300) : ""} | q ${num(r.q)} | pu ${eur(num(r.pu))} | import ${eur(num(r.q) * num(r.pu))}${esNova(r) ? " | NOVA" : ""} | certificat a origen ${eur(orig)}`; });
    return `${cap} · ${ls.length} partides${ls.length > 400 ? " (les 400 primeres)" : ""}\ncodi | capítol | ut | concepte — descripció | quantitat | preu | import | certificat\n${fil.join("\n")}`;
  }
  if (nom === "certificacio") {
    if (!certs.length) return `${cap}: encara no té cap certificació.`;
    const c = a.numero != null ? certs.find(x => num(x.numero) === Number(a.numero)) : certs[certs.length - 1];
    if (!c) return `${cap}: no hi ha la certificació ${a.numero} (n'hi ha ${certs.map(x => x.numero).join(", ")}).`;
    const n = num(c.numero); const abans = certs.filter(x => num(x.numero) < n).map(x => num(x.numero));
    const fil = ps.map(r => ({ r, q: qCert(r, n), i: impCert(r, n), o: [...abans, n].reduce((x, m) => x + impCert(r, m), 0) })).filter(x => Math.abs(x.i) > 0.004 || Math.abs(x.q) > 0.0001);
    return [`${cap} · Certificació ${n} · ${c.data || "—"} · ${c.estat || "—"} · import desat ${eur(num(c.import))}`,
      "codi | concepte | ut | quantitat d'aquesta | import d'aquesta | a origen",
      ...fil.map(x => `${x.r.codi || "—"} | ${String(x.r.concepte || "").replace(/\s+/g, " ").slice(0, 120)} | ${x.r.ut || ""} | ${r2(x.q)} | ${eur(x.i)} | ${eur(x.o)}`),
      "(Els imports per partida es calculen com a l'app; si alguna partida va per línies d'amidament o per hores, mana l'import desat de la certificació.)"].join("\n");
  }
  throw new Error(`No conec l'eina «${nom}».`);
}

function preparaBc3(cfg, a) {
  const caps = (a.capitols || []).map(c => ({ nom: String(c.nom || "").trim() || "01 Partides", partides: (c.partides || []).map(p => ({ codi: p.codi || "", ut: p.ut || "ut", concepte: p.concepte || "", desc: p.desc || "", q: num(p.q), pu: num(p.pu) })) })).filter(c => c.partides.length);
  if (!caps.length) throw new Error("No hi ha cap partida per desar.");
  const titol = String(a.titol || "Partides de Claude").trim();
  const bytes = escriuBc3({ titol, codi: "CLAUDE", ambPreus: true, caps });
  fs.mkdirSync(cfg.carpeta, { recursive: true });
  const d = new Date(), stamp = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}_${String(d.getHours()).padStart(2, "0")}${String(d.getMinutes()).padStart(2, "0")}`;
  const f = path.join(cfg.carpeta, `${titol.replace(/[\\/:*?"<>|]+/g, "_").slice(0, 60)}_${stamp}.bc3`);
  fs.writeFileSync(f, bytes);
  const n = caps.reduce((x, c) => x + c.partides.length, 0), tot = caps.reduce((x, c) => x + c.partides.reduce((y, p) => y + p.q * p.pu, 0), 0);
  return `Desat: ${f}\n${n} partides en ${caps.length} capítols · ${eur(tot)}.\nPer portar-les a G3C: a l'obra, Pressupost › Importar (BC3), o a la fitxa d'una partida nova «Des d'un Excel o BC3». No s'ha canviat res de l'app.`;
}

// ---------- protocol MCP (JSON-RPC 2.0, una línia per missatge) ----------
function serveix() {
  const cfg = readConfig();
  const envia = m => process.stdout.write(JSON.stringify(m) + "\n");
  const rl = readline.createInterface({ input: process.stdin });
  rl.on("line", async line => {
    if (!line.trim()) return;
    let m; try { m = JSON.parse(line); } catch { return envia({ jsonrpc: "2.0", id: null, error: { code: -32700, message: "JSON no vàlid" } }); }
    const { id, method, params } = m;
    if (id === undefined) return; // notificacions (notifications/initialized…)
    try {
      if (method === "initialize") return envia({ jsonrpc: "2.0", id, result: { protocolVersion: params?.protocolVersion || "2025-06-18", capabilities: { tools: {} }, serverInfo: { name: "g3c", version: VERSIO },
        instructions: "Connector de G3C (gestió i control d'obres). Llegeix les obres del compte de l'usuari: llista_obres, resum_obra, partides, certificacio. Per portar partides a l'app, prepara_bc3 desa un BC3 que l'usuari importa. Respon en l'idioma de l'usuari (normalment català). No inventis imports: fes servir els de les eines." } });
      if (method === "ping") return envia({ jsonrpc: "2.0", id, result: {} });
      if (method === "tools/list") return envia({ jsonrpc: "2.0", id, result: { tools: EINES } });
      if (method === "tools/call") {
        try { const text = await crida(cfg, params?.name, params?.arguments || {}); return envia({ jsonrpc: "2.0", id, result: { content: [{ type: "text", text }] } }); }
        catch (e) { return envia({ jsonrpc: "2.0", id, result: { content: [{ type: "text", text: String(e.message || e) }], isError: true } }); }
      }
      return envia({ jsonrpc: "2.0", id, error: { code: -32601, message: `Mètode desconegut: ${method}` } });
    } catch (e) { log("error", e.stack || e); envia({ jsonrpc: "2.0", id, error: { code: -32603, message: String(e.message || e) } }); }
  });
}

async function configurar() {
  const cfg = readConfig();
  console.log(`Connector de G3C per a Claude · configuració\nEs desa a ${CONFIG} (la contrasenya, xifrada amb el teu usuari de Windows).`);
  const usuari = await pregunta(`Usuari o correu del núvol${cfg.usuari ? ` [${cfg.usuari}]` : ""}: `) || cfg.usuari;
  if (!usuari) throw new Error("Cal un usuari.");
  const pass = await pregunta("Contrasenya: ", true);
  if (!pass) throw new Error("No s'ha escrit cap contrasenya.");
  await api(cfg, "/auth/v1/token?grant_type=password", { method: "POST", body: { email: correu(usuari), password: pass } });
  const desat = (() => { try { return JSON.parse(fs.readFileSync(CONFIG, "utf8")); } catch { return {}; } })(); delete desat.contrasenya;
  fs.mkdirSync(path.dirname(CONFIG), { recursive: true });
  fs.writeFileSync(CONFIG, JSON.stringify({ ...desat, usuari, contrasenya_xifrada: xifra(pass) }, null, 2));
  console.log("Correcte. Ara afegeix el connector a Claude Desktop o a Claude Code (LLEGEIX-ME.md).");
}
async function prova() {
  const cfg = readConfig(); const D = await dades(cfg);
  console.log(`Connectat com a ${correu(cfg.usuari)} · ${D.obres.length} obres (espai «${D.ns || "—"}»).`);
}

const arg = process.argv[2];
if (arg === "--configurar") configurar().catch(e => { console.error("Error:", e.message); process.exit(1); });
else if (arg === "--prova") prova().catch(e => { console.error("Error:", e.message); process.exit(1); });
else serveix();
