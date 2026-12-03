// V87.693 · Les tarifes pròpies del tècnic (l'Héctor, 3/12/2026: «els preus d'aquest Excel els veig en alguns casos, com els certificats, un
// pèl excessius; jo ja tinc un llistat de preus de referència… només al meu usuari… s'ha d'actualitzar a l'any vigent i que sigui després
// modificable, ja que segons el client —particular o agència— el modifico»). Les seves «TARIFES 2025» (PDF) són les de partida del compte
// «hector»; els altres tècnics les poden fer seves des de la calculadora. Els preus d'un any es posen al dia sols amb l'IPC de l'INE dels anys
// sencers que han passat (2025 → 2026: l'IPC del 2025, de desembre a desembre); quan es desen, queden com els de l'any en què es desen.
// Funcions pures (tools/proves/v693unit.mjs).
import { indexIpc, ULTIM_IPC } from "./ipc.js";

export const INCLOU_HECTOR = [
  "Tots els certificats inclouen:",
  "- Visita a l’habitatge i presa de dades.",
  "- Tramitació i taxes del Col·legi d’Aparelladors, Arquitectes Tècnics i Enginyers de l’Edificació de Girona (CATGI).",
  "- Tramitació i taxes del certificat amb la Generalitat de Catalunya (departaments d’Indústria i d’Habitatge).",
  "- Lliurament de la documentació un cop tramitada, amb els acusaments de rebut.",
  "- Lliurament de la documentació final (cèdula original i etiquetes del CEE).",
].join("\n");

// trams: [[fins a m² (null = la resta), preu]]; `enc`: els encàrrecs de l'expedient que cobreix (per triar-la sola); `inclou`: hi va el text
// «Tots els certificats inclouen…»
export const TARIFES_HECTOR = {
  any: 2025,
  inclou: INCLOU_HECTOR,
  items: [
    { id: "cedula", nom: "Cèdula d’habitabilitat", enc: ["cedula"], inclou: true, trams: [[100, 125], [160, 150], [220, 162], [null, 195]] },
    { id: "cee", nom: "Certificat d’eficiència energètica (CEE)", enc: ["cee"], inclou: true, trams: [[100, 195], [160, 233], [220, 278], [null, 315]] },
    { id: "cedula_cee", nom: "Cèdula d’habitabilitat + certificat d’eficiència energètica (CEE)", enc: ["cedula", "cee"], inclou: true, trams: [[100, 272], [160, 326], [220, 374], [null, 433]] },
    { id: "transmissio_visita", nom: "Informe de transmissió d’habitatge usat, amb visita i presa de dades", enc: [], inclou: true, trams: [[100, 125], [160, 150], [220, 162], [null, 195]] },
    { id: "transmissio", nom: "Informe de transmissió d’habitatge usat, sense visita", enc: [], inclou: false, preu: 150 },
    { id: "justificatiu", nom: "Certificats justificatius (any de construcció, legalització de superfícies…)", enc: [], inclou: false, preu: 262 },
  ],
};

const num = v => { if (typeof v === "number") return Number.isFinite(v) ? v : 0; const n = Number(String(v ?? "").replace(/\s/g, "").replace(/\./g, "").replace(",", ".")); return Number.isFinite(n) ? n : 0; };

// el % de l'IPC dels anys sencers entre l'any dels preus i l'any d'ara (de desembre de l'any d'abans del dels preus fins a desembre de l'any
// d'abans d'ara; si aquest desembre encara no és publicat, fins a l'últim mes publicat). null si no hi ha res a posar al dia.
export function ipcTarifes(anyPreus, anyAra) {
  const a = parseInt(anyPreus, 10), b = parseInt(anyAra, 10);
  if (!(a > 0) || !(b > a)) return null;
  const i0 = indexIpc(a - 1, 12); if (!i0) return null;
  let fins = { any: b - 1, mes: 12 }, i1 = indexIpc(b - 1, 12);
  if (!i1) { fins = { ...ULTIM_IPC }; i1 = indexIpc(fins.any, fins.mes); }
  if (!i1 || fins.any < a || i1 === i0) return null;
  return { f: i1 / i0, pct: Math.round((i1 / i0 - 1) * 1000) / 10, de: { any: a - 1, mes: 12 }, fins };
}

// les tarifes amb els preus de l'any d'ara (arrodonits a l'euro)
export function tarifesAra(t, anyAra = new Date().getFullYear()) {
  if (!t || !Array.isArray(t.items)) return null;
  const ipc = ipcTarifes(t.any, anyAra), f = ipc ? ipc.f : 1;
  const posa = p => Math.round(num(p) * f);
  return {
    any: ipc ? anyAra : (parseInt(t.any, 10) || anyAra), anyPreus: parseInt(t.any, 10) || anyAra, ipc, inclou: String(t.inclou || ""),
    items: t.items.filter(x => x && x.id && x.nom).map(x => ({ ...x, enc: Array.isArray(x.enc) ? x.enc : [], ...(Array.isArray(x.trams) && x.trams.length ? { trams: x.trams.map(([fins, p]) => [fins == null || fins === "" ? null : num(fins), posa(p)]) } : { preu: posa(x.preu) }) })),
  };
}

// el preu d'una tarifa per a una superfície, i el tram en paraules
export function preuTarifa(item, sup) {
  if (!item) return { preu: 0, tram: "" };
  if (!Array.isArray(item.trams) || !item.trams.length) return { preu: num(item.preu), tram: "" };
  const s = num(sup); let ant = 0;
  for (const [fins, preu] of item.trams) {
    if (fins == null || s <= fins) return { preu: num(preu), tram: fins == null ? (ant ? `més de ${ant} m²` : "") : (ant ? `de ${ant + 1} a ${fins} m²` : `fins a ${fins} m²`) };
    ant = fins;
  }
  const [, p] = item.trams[item.trams.length - 1]; return { preu: num(p), tram: `més de ${ant} m²` };
}

// la tarifa que cobreix els encàrrecs de l'expedient: la que en cobreix més d'una alhora (cèdula + CEE) va primer. Torna [{item, enc:[...]}]
// i els encàrrecs que no en tenen cap (l'amiant: hores)
export function tarifesDelsEncarrecs(ta, encs = []) {
  const queden = [...new Set(encs)]; const out = [];
  const items = [...(ta?.items || [])].filter(x => x.enc?.length).sort((a, b) => b.enc.length - a.enc.length);
  for (const it of items) if (it.enc.every(k => queden.includes(k))) { out.push({ item: it, enc: it.enc }); for (const k of it.enc) queden.splice(queden.indexOf(k), 1); }
  return { tarifes: out, sense: queden };
}
