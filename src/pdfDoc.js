// V87.405 · Un document de l'app (l'HTML de l'acta, del pressupost, de la factura…) en un PDF de debò per adjuntar-lo al correu
// o compartir-lo. Les llibreries (html2canvas i jsPDF) només es carreguen quan es fa el primer PDF.
// V87.425 · Els fulls surten de src/fullsA4.js, el mateix que fa servir la vista prèvia: cada pàgina és un A4 vertical o horitzontal
// (el que digui el document) amb els marges del seu @page, sense partir cap línia, fila, foto ni signatura, i al PDF cada pàgina és una
// imatge a la seva mida. Abans tot es dibuixava a l'amplada d'un A4 vertical i el quadre resum de les certificacions sortia tallat.
import { prepara, aPunt } from "./fullsA4.js";

const MARC = 1200;                       // px del marc: hi cap un A4 horitzontal (1123 px a 96 ppp)
const PX_MM = 96 / 25.4;

const espera = ms => new Promise(r => setTimeout(r, ms));

function marc(html) {
  return new Promise((resolve, reject) => {
    const f = document.createElement("iframe");
    f.setAttribute("aria-hidden", "true");
    // V87.644 · el document es dibuixa sense poder executar res (si algun text portés codi colat, no s'executaria)
    f.setAttribute("sandbox", "allow-same-origin");
    f.style.cssText = `position:fixed;left:-14000px;top:0;width:${MARC}px;height:1200px;border:0;opacity:0;pointer-events:none`;
    document.body.appendChild(f);
    const doc = f.contentDocument;
    doc.open();
    doc.write(String(html || ""));
    doc.close();
    const fi = async () => {
      try { await aPunt(doc); await espera(80); resolve(f); } catch (e) { reject(e); }
    };
    if (doc.readyState === "complete") fi(); else f.onload = fi;
  });
}

// V87.740 · a la còpia que html2canvas fa del document per a cada pàgina, el que cau fora d'aquella pàgina es deixa amagat (visibility:hidden:
// no es mou res de lloc i html2canvas no llegeix el que és amagat). Abans llegia el document sencer per a cada pàgina: amb les 14 pàgines de la
// general a origen de DAVID FUSTER, 14 vegades les 14 pàgines (40 s). No s'amaga el que no té alçada (pot dur flotants a dins) ni el que en surt.
function nomesLaPagina(cdoc, y0, y1) {
  const sy = cdoc.defaultView?.scrollY || 0, amaga = [];
  const mira = el => {
    for (const c of el.children) {
      const r = c.getBoundingClientRect(), top = r.top + sy, bot = r.bottom + sy;
      if ((bot < y0 - 2 || top > y1 + 2) && r.height >= 1 && c.scrollHeight <= c.clientHeight + 1) amaga.push(c);
      else mira(c);
    }
  };
  if (cdoc.body) mira(cdoc.body);
  for (const c of amaga) c.style.setProperty("visibility", "hidden", "important");
}

// cada pàgina com una imatge JPEG ({src, l, wMm, hMm}); també la fan servir les proves per mirar com queda
export async function paginesImatge(html, { escala = 2, qualitat = 0.82 } = {}) {
  // V87.740 · la còpia de src/vendor: mesura les lletres al document del PDF (doc), no a la pàgina de l'app, i un sol cop per a totes les pàgines
  const { default: html2canvas, mesuraLletresA878740 } = await import("./vendor/html2canvas-1.4.1.esm.js");
  const f = await marc(html);
  try {
    const doc = f.contentDocument, win = doc.defaultView;
    mesuraLletresA878740(doc);
    const { fulls } = prepara(doc, { pdf: true });
    const total = Math.ceil(Math.max(doc.documentElement.scrollHeight, doc.body.scrollHeight));
    // el marc fa l'alçada de tot el document: així html2canvas ho veu tot
    f.style.height = total + "px";
    await espera(30);
    const out = [];
    // V87.408 · on cau cada requadre de signatura ([data-signa]): pàgina i posició en mm des de dalt a l'esquerra del full
    out.signes = [];
    for (const el of doc.querySelectorAll("[data-signa]")) {
      const r = el.getBoundingClientRect(), top = r.top + win.scrollY, left = r.left + win.scrollX;
      const i = fulls.findIndex(p => top >= p.y - 1 && top < p.y + p.h);
      if (i < 0 || !r.width || !r.height) continue;
      const p = fulls[i];
      out.signes.push({ rol: el.getAttribute("data-signa"), pag: i + 1, x: (left - p.x) / PX_MM, y: (top - p.y) / PX_MM, w: r.width / PX_MM, h: r.height / PX_MM, ph: p.l ? 210 : 297 });
    }
    // V87.740 · fins a 4 pàgines seguides (la mateixa amplada i orientació) en una sola imatge, que després es retalla: html2canvas copia
    // el document sencer a cada crida, i ara en fa una per cada 4 pàgines. 4 pàgines a escala 2 són uns 14 milions de punts: l'iPhone
    // no en dibuixa més de 16,7 en una sola imatge.
    const R = v => Math.round(v), MAX = 15e6, grups = [];
    for (const p of fulls) {
      const g = grups[grups.length - 1], u = g && g[g.length - 1];
      const segueix = u && R(u.x) === R(p.x) && R(u.w) === R(p.w) && u.l === p.l && Math.abs(R(p.y) - (R(u.y) + R(u.h))) <= 1;
      const alt = g ? R(p.y) + R(p.h) - R(g[0].y) : 0;
      if (segueix && R(p.w) * escala * alt * escala <= MAX) g.push(p); else grups.push([p]);
    }
    for (const g of grups) {
      const y0 = R(g[0].y), alt = Math.max(...g.map(p => R(p.y) - y0 + R(p.h)));
      const cv = await html2canvas(doc.body, { x: R(g[0].x), y: y0, width: R(g[0].w), height: alt, onclone: c => nomesLaPagina(c, y0, y0 + alt), windowWidth: MARC, windowHeight: total, scrollX: 0, scrollY: 0, scale: escala, backgroundColor: "#ffffff", useCORS: true, logging: false });
      for (const p of g) {
        let src;
        if (g.length === 1) src = cv.toDataURL("image/jpeg", qualitat);
        else {
          const w = Math.floor(R(p.w) * escala), h = Math.floor(R(p.h) * escala), c = document.createElement("canvas");
          c.width = w; c.height = h;
          const x = c.getContext("2d");
          x.fillStyle = "#ffffff"; x.fillRect(0, 0, w, h);
          x.drawImage(cv, 0, (R(p.y) - y0) * escala, w, h, 0, 0, w, h);
          src = c.toDataURL("image/jpeg", qualitat);
          c.width = c.height = 0;
        }
        out.push({ src, l: p.l, wMm: p.l ? 297 : 210, hMm: p.l ? 210 : 297 });
      }
      cv.width = cv.height = 0; // l'iPhone allibera la memòria de la imatge gran
    }
    return out;
  } finally { mesuraLletresA878740(null); f.remove(); }
}

async function fesPdf(html, opts = {}) {
  const [pags, { jsPDF }] = await Promise.all([paginesImatge(html, opts), import("jspdf")]);
  const pdf = new jsPDF({ unit: "mm", format: "a4", orientation: pags[0]?.l ? "landscape" : "portrait", compress: true });
  pags.forEach((p, i) => { if (i) pdf.addPage("a4", p.l ? "landscape" : "portrait"); pdf.addImage(p.src, "JPEG", 0, 0, p.wMm, p.hMm, undefined, "FAST"); });
  // V87.408 · la marca de l'app (a les paraules clau del PDF): diu de quin document és un PDF que torna signat
  if (opts.titol || opts.marca) pdf.setDocumentProperties({ title: opts.titol || "", keywords: opts.marca ? "aco878408:" + opts.marca : "", creator: "Control d'Obres" });
  return { pdf, signes: pags.signes || [] };
}
export async function htmlAPdf(html, opts = {}) {
  const { pdf } = await fesPdf(html, opts);
  return pdf.output("blob");
}
// V87.408 · el PDF per signar amb certificat: els bytes i on va cada signatura
export async function htmlAPdfPerSignar(html, opts = {}) {
  const { pdf, signes } = await fesPdf(html, opts);
  return { bytes: new Uint8Array(pdf.output("arraybuffer")), signes };
}

// un nom d'arxiu net: «Acta 03 · Reforma C/ Nou 5.pdf»
export function nomPdf(titol) {
  const n = String(titol || "Document").replace(/[\\/:*?"<>|]+/g, " ").replace(/\s+/g, " ").trim().slice(0, 120) || "Document";
  return /\.pdf$/i.test(n) ? n : n + ".pdf";
}
