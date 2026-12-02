// V87.305 · Encàrrecs tècnics (mòdul tècnic, encàrrec de l'Héctor del 19/10/2026; docs/proposta-perfil-tecnic.md, versió 1):
// cèdula d'habitabilitat, certificat energètic i inspecció d'edifici. Cada encàrrec té 6 passos i, a cada pas, una llista de
// comprovació. A cada obra s'hi poden afegir punts propis. El que es marca es desa dins de l'obra (data.passos878305):
// { fets: { "<pas>.<n>": true, … }, propis: { "<pas>": ["text", …] } }.
// Les dades de normativa (anys de validesa, organismes) no hi són: estan pendents de confirmar amb l'Héctor.

export const ENCARRECS = {
  cedula: {
    nom: "Cèdula d’habitabilitat",
    tipus: /c[èe]dula/i,
    passos: [
      { k: "encarrec", nom: "Encàrrec", items: ["Dades del propietari i de l’habitatge", "Referència cadastral", "Pressupost acceptat"] },
      { k: "documentacio", nom: "Documentació", items: ["Cèdula anterior (si n’hi ha)", "Escriptura o nota simple", "Plànol de l’habitatge"] },
      { k: "visita", nom: "Visita", items: ["Superfície útil de cada peça", "Alçades lliures", "Obertures (il·luminació i ventilació)", "Programa mínim (estança, cuina, bany)", "Aigua, electricitat i desguassos", "Fotos"] },
      { k: "oficina", nom: "Oficina", items: ["Croquis amb les superfícies", "Certificat"] },
      { k: "tramit", nom: "Tràmit", items: ["Presentació a l’Agència de l’Habitatge"] },
      { k: "lliurament", nom: "Lliurament", items: ["Cèdula al client", "Factura", "Data de venciment apuntada"] },
    ],
  },
  cee: {
    nom: "Certificat energètic",
    tipus: /certificat energ[èe]tic|efici[èe]ncia energ/i,
    passos: [
      { k: "encarrec", nom: "Encàrrec", items: ["Dades del client i de l’immoble", "Referència cadastral", "Ús de l’immoble (habitatge, local…)", "Pressupost acceptat"] },
      { k: "documentacio", nom: "Documentació", items: ["Plànols o croquis", "Any de construcció", "Factures o dades de les instal·lacions", "Reformes fetes"] },
      { k: "visita", nom: "Visita", items: ["Orientació i superfícies", "Façanes, coberta i terra (tipus i aïllament)", "Finestres (vidre, marc, persianes)", "Calefacció, aigua calenta i refrigeració (tipus, any, potència)", "Fotos de cada element"] },
      { k: "oficina", nom: "Oficina", items: ["Dades passades al programa del certificat", "Millores proposades"] },
      { k: "tramit", nom: "Tràmit", items: ["Registre a l’ICAEN", "Etiqueta energètica"] },
      { k: "lliurament", nom: "Lliurament", items: ["Certificat i etiqueta al client", "Factura", "Data de venciment apuntada"] },
    ],
  },
  ite: {
    nom: "Inspecció d’edifici",
    tipus: /\bITE\b|IEE|inspecci[óo] d.edifici|inspecci[óo] t[èe]cnica/i,
    passos: [
      { k: "encarrec", nom: "Encàrrec", items: ["Comunitat de propietaris i president o administrador", "Dades de l’edifici (any, plantes, habitatges)", "Pressupost acceptat"] },
      { k: "documentacio", nom: "Documentació", items: ["Inspecció anterior", "Llibre de l’edifici", "Obres fetes", "Plànols"] },
      { k: "visita", nom: "Visita", items: ["Fonaments i estructura", "Façanes i balcons", "Coberta", "Instal·lacions comunes", "Zones comunes", "Deficiències amb gravetat, foto i lloc"] },
      { k: "oficina", nom: "Oficina", items: ["Informe amb les deficiències ordenades per gravetat", "Qualificació de l’edifici", "Actuacions i terminis"] },
      { k: "tramit", nom: "Tràmit", items: ["Presentació a l’Agència de l’Habitatge"] },
      { k: "lliurament", nom: "Lliurament", items: ["Informe a la comunitat", "Factura", "Data de la propera inspecció apuntada"] },
    ],
  },
  // V87.324 · Amiant: localització i diagnosi (UNE 171370-2:2021). L'Héctor, 21/10/2026: «millor un checklist o redireccionar-me
  // a les pàgines on ho he de preparar». Llista proposada perquè la corregeixi.
  amiant: {
    nom: "Amiant",
    tipus: /amiant/i,
    passos: [
      { k: "encarrec", nom: "Encàrrec", items: ["Propietari o comunitat (i administrador)", "Any de construcció o de les reformes (abans del 2002, possible amiant)", "Abast: tot l’edifici o només unes zones", "Motiu: venda, obres, ajuts, requeriment de l’Ajuntament", "Pressupost acceptat"] },
      { k: "documentacio", nom: "Documentació", items: ["Plànols de l’edifici", "Inspecció tècnica (ITE) anterior", "Obres i reformes fetes", "Fotos o dades de materials sospitosos"] },
      { k: "visita", nom: "Visita", items: ["Cobertes i plaques de fibrociment", "Baixants, canals i xemeneies", "Dipòsits d’aigua", "Aïllaments de canonades, calderes i conductes", "Paviments vinílics, coles i morters", "Falsos sostres i revestiments projectats", "Estat de cada material (bo, deteriorat, friable)", "Mostres amb protecció, etiquetades i fotografiades", "Lloc de cada material al plànol"] },
      { k: "oficina", nom: "Oficina", items: ["Mostres al laboratori acreditat", "Inventari: material, lloc, quantitat, estat i risc", "Prioritat d’actuació", "Plànols amb la localització", "Recomanacions: mantenir, encapsular o retirar"] },
      { k: "tramit", nom: "Retirada i ajuts", items: ["Pressupost d’una empresa inscrita al RERA", "Pla de treball aprovat per Treball (el presenta l’empresa)", "Ajuts de l’Agència de Residus (si hi ha convocatòria oberta)", "Comunicació a l’Ajuntament, si ho demana"] },
      { k: "lliurament", nom: "Lliurament", items: ["Informe al client", "Factura", "Data de la propera revisió apuntada"] },
    ],
  },
};

// V87.444 · Els altres encàrrecs tècnics (l'Héctor, 30/10/2026: «revisa-ho treball per treball»). Llistes proposades perquè les corregeixi.
// Si no hi ha pas «Tràmit», el que surt del treball va a la carpeta «Documents finals» i no hi ha documents per presentar.
Object.assign(ENCARRECS, {
  informe: {
    nom: "Informe tècnic",
    tipus: /informe t[èe]cnic|patologi|peritatge/i,
    passos: [
      { k: "encarrec", nom: "Encàrrec", items: ["Dades del client i de l’immoble", "Referència cadastral", "Motiu i abast de l’informe", "Pressupost acceptat"] },
      { k: "documentacio", nom: "Documentació", items: ["Plànols o croquis", "Escriptura o nota simple", "Informes anteriors i antecedents", "Reclamació o carta rebuda, si n’hi ha"] },
      { k: "visita", nom: "Visita", items: ["Inspecció dels danys", "Fotos", "Mesures i comprovacions", "Proves o testimonis, si calen"] },
      { k: "oficina", nom: "Oficina", items: ["Descripció de l’immoble", "Estudi de les causes", "Conclusions", "Reparació proposada i valoració"] },
      { k: "lliurament", nom: "Lliurament", items: ["Informe al client", "Factura"] },
    ],
  },
  planols: {
    nom: "Plànols",
    tipus: /^pl[àa]nols|aixecament/i,
    passos: [
      { k: "encarrec", nom: "Encàrrec", items: ["Dades del client i de l’immoble", "Referència cadastral", "Què s’ha d’aixecar (plantes, seccions, alçats)", "Pressupost acceptat"] },
      { k: "documentacio", nom: "Documentació", items: ["Plànols existents", "Escriptura o nota simple", "Fitxa del Cadastre"] },
      { k: "visita", nom: "Visita", items: ["Amidament de cada planta", "Alçades i nivells", "Portes i finestres", "Fotos"] },
      { k: "oficina", nom: "Oficina", items: ["Plànols dibuixats", "Superfícies de cada peça", "Revisió amb el client"] },
      { k: "lliurament", nom: "Lliurament", items: ["Plànols al client", "Factura"] },
    ],
  },
  render: {
    nom: "Render / 3D",
    tipus: /render|\b3d\b/i,
    passos: [
      { k: "encarrec", nom: "Encàrrec", items: ["Dades del client i de l’immoble", "Vistes i estil que vol el client", "Pressupost acceptat"] },
      { k: "documentacio", nom: "Documentació", items: ["Plànols", "Fotos de l’estat actual", "Materials i referències"] },
      { k: "oficina", nom: "Oficina", items: ["Model 3D", "Primera proposta al client", "Canvis acordats", "Imatges finals"] },
      { k: "lliurament", nom: "Lliurament", items: ["Imatges al client", "Factura"] },
    ],
  },
  tramit: {
    nom: "Tràmit municipal",
    tipus: /tr[àa]mit municipal|comunicaci[óo] pr[èe]via/i,
    passos: [
      { k: "encarrec", nom: "Encàrrec", items: ["Dades del client i de l’immoble", "Referència cadastral", "Què s’ha de tramitar (llicència o comunicació)", "Pressupost acceptat"] },
      { k: "documentacio", nom: "Documentació", items: ["Escriptura o nota simple", "Plànols", "Projecte o memòria", "Requeriments de l’Ajuntament, si n’hi ha"] },
      { k: "visita", nom: "Visita", items: ["Comprovació a l’immoble", "Fotos"] },
      { k: "oficina", nom: "Oficina", items: ["Memòria o documentació tècnica", "Full d’assumeix o visat, si cal", "Taxes calculades"] },
      { k: "tramit", nom: "Tràmit", items: ["Presentació a l’Ajuntament"] },
      { k: "lliurament", nom: "Lliurament", items: ["Resolució o comunicació al client", "Factura"] },
    ],
  },
  postobra: {
    nom: "Postobra",
    tipus: /postobra|documentaci[óo] final/i,
    passos: [
      { k: "encarrec", nom: "Encàrrec", items: ["Dades del client i de l’immoble", "Què s’ha d’entregar", "Pressupost acceptat"] },
      { k: "documentacio", nom: "Documentació", items: ["Projecte i plànols de l’obra", "Certificat final d’obra", "Garanties i manuals", "Certificats de les instal·lacions"] },
      { k: "visita", nom: "Visita", items: ["Comprovació de l’obra acabada", "Fotos"] },
      { k: "oficina", nom: "Oficina", items: ["Plànols finals d’obra", "Llibre de l’edifici", "Manual d’ús i manteniment"] },
      { k: "lliurament", nom: "Lliurament", items: ["Documentació al client", "Factura"] },
    ],
  },
});
export const teTramit = k => !!ENCARRECS[k]?.passos.some(p => p.k === "tramit");

// V87.306 · Documents del tràmit (l'Héctor, 19/10/2026: els passos que s'han de marcar per avançar no l'ajuden a la visita;
// vol una llista de consulta i «un apartat per entrar documents abans de l'enllaç amb Habitatge o Indústria»). Llista proposada
// perquè la corregeixi. Cada document es puja a Documents de l'obra (camp `tramit878306` = la clau) o es marca «No cal»
// (`passos878305.docsNoCal`); se n'hi poden afegir de propis (`passos878305.docsPropis`, la clau és «p:<nom>»).
export const TRAMITS = {
  cedula: {
    nom: "Presentar a l’Agència de l’Habitatge",
    url: "https://tramits.gencat.cat/ca/tramits/tramits-temes/Cedula-dhabitabilitat-de-segona-ocupacio",
    docs: [["sollicitud", "Sol·licitud signada pel propietari"], ["certificat", "Certificat d’habitabilitat signat"], ["planol", "Plànol amb les superfícies (MagicPlan)"], ["fotos", "Fotos de l’habitatge"], ["dni", "DNI o NIF del propietari"], ["propietat", "Escriptura, nota simple o rebut de l’IBI"], ["representacio", "Autorització de representació (si ho tramites tu)"], ["anterior", "Cèdula anterior (si n’hi ha)"], ["taxa", "Justificant de pagament de la taxa"]],
  },
  cee: {
    nom: "Registrar a l’ICAEN",
    url: "https://icaen.gencat.cat/ca/energia/usos_energia/edificis/certificacio/index.html",
    docs: [["certificat", "Certificat energètic signat (PDF del CE3X)"], ["xml", "Fitxer de registre del CE3X (XML)"], ["fotos", "Fotos de l’immoble"], ["dni", "DNI o NIF del propietari"], ["representacio", "Autorització de representació (si ho tramites tu)"], ["taxa", "Justificant de pagament de la taxa"]],
  },
  ite: {
    nom: "Presentar a l’Agència de l’Habitatge",
    url: "",
    docs: [["informe", "Informe d’inspecció signat"], ["fotos", "Fotos de les deficiències"], ["encarrec", "Acord o encàrrec de la comunitat"], ["representacio", "Autorització de representació"], ["anterior", "Inspecció anterior (si n’hi ha)"], ["taxa", "Justificant de pagament de la taxa"]],
  },
};

// Com van els documents d'un encàrrec: quins hi són (documents de l'obra amb `tramit878306`), quins no calen i quants en falten
// V87.324 · amiant: el botó porta als ajuts de l'Agència de Residus (pàgina comprovada el 21/10/2026)
TRAMITS.amiant = {
  nom: "Ajuts per retirar l’amiant (Agència de Residus)",
  url: "https://residus.gencat.cat/ca/consultes_i_tramits_-_nou/subvencions/amiant/",
  docs: [["informe", "Informe de localització i diagnosi signat"], ["laboratori", "Resultats del laboratori (mostres)"], ["inventari", "Inventari de materials amb l’estat i el risc"], ["planols", "Plànols amb la localització"], ["fotos", "Fotos de cada material"], ["propietat", "Document de la propietat (nota simple, escriptura o IBI)"], ["pressupost", "Pressupost de retirada d’una empresa RERA"], ["acord", "Acord de la junta (comunitats)"]],
};

// V87.440 · documents finals (l'Héctor, 30/10/2026: «el de tramitació, els acusaments de rebut al departament que sigui i els documents
// finals que es generen»): van a la carpeta Tramitació i es marquen al pas «Lliurament». La clau porta «f:» al davant.
TRAMITS.cedula.finals = [["rebut", "Acusament de rebut de l’Agència de l’Habitatge"], ["cedula", "Cèdula d’habitabilitat"]];
TRAMITS.cee.finals = [["rebut", "Acusament de rebut de l’ICAEN"], ["etiqueta", "Etiqueta energètica registrada"]];
TRAMITS.ite.finals = [["rebut", "Acusament de rebut"]];
TRAMITS.amiant.finals = [["rebut", "Acusament de rebut, si es presenta"]];
TRAMITS.tramit = { nom: "Presentar a l’Ajuntament", url: "", docs: [["instancia", "Instància o comunicació signada"], ["memoria", "Memòria o projecte"], ["planols", "Plànols"], ["taxes", "Justificant de les taxes"], ["representacio", "Autorització de representació"]], finals: [["rebut", "Acusament de rebut de l’Ajuntament"], ["resolucio", "Resolució o llicència"]] };
TRAMITS.informe = { nom: "", url: "", docs: [], finals: [["informe", "Informe signat"], ["visat", "Visat del col·legi, si cal"]] };
TRAMITS.planols = { nom: "", url: "", docs: [], finals: [["pdf", "Plànols en PDF"], ["dwg", "Plànols en DWG"]] };
TRAMITS.render = { nom: "", url: "", docs: [], finals: [["imatges", "Imatges finals"]] };
TRAMITS.postobra = { nom: "", url: "", docs: [], finals: [["llibre", "Llibre de l’edifici"], ["plafinals", "Plànols finals d’obra"]] };

// V87.440 · A quina carpeta de Documents va cada document de l'encàrrec (l'Héctor: «només hi ha documents previs i després de tramitació…
// i després sí que hauria d'haver una de fotos»)
export const PREVIS = "01_DOCUMENTACIO_PREVIA", TRAMITACIO = "01_TRAMITS_AJUNTAMENT", FOTOS = "06B_FOTOS_OBRA";
const DOCS_PREVIS = new Set(["dni", "propietat", "anterior", "representacio", "planol", "planols", "encarrec", "acord", "visita"]);
export function carpetaDoc(key = "") { return DOCS_PREVIS.has(String(key).split(":").pop()) ? PREVIS : TRAMITACIO; }

// V87.477 · En un expedient amb diversos encàrrecs, aquests documents són un de sol (el DNI del propietari es demana una vegada). La resta poden
// dir-se igual sense ser el mateix («certificat» a la cèdula i al CEE): als encàrrecs afegits porten el nom de l'encàrrec al davant (`pre`).
const DOCS_COMUNS = new Set(["dni", "propietat", "representacio", "fotos"]);
export function estatDocs(k, passos = {}, documents = [], nFotos = 0, pre = "") {
  const tr = TRAMITS[k]; if (!tr) return null;
  const noCal = passos.docsNoCal || {}, fets = passos.docsFets || {};
  const estat = d0 => { const d = { ...d0, key: DOCS_COMUNS.has(d0.key) ? d0.key : pre + d0.key }; const fitxers = (documents || []).filter(x => x && x.tramit878306 === d.key); const fotos = d.key === "fotos" && nFotos > 0; return { ...d, fitxers, fotos, fet: fitxers.length > 0 || fotos || !!fets[d.key] || !!noCal[d.key], noCal: !!noCal[d.key] }; };
  const llista = [...tr.docs.map(([key, nom]) => ({ key, nom })), ...(passos.docsPropis || []).map(nom => ({ key: "p:" + nom, nom, propi: true }))]
    // V87.333 · un document és fet si s'ha marcat (docsFets), s'hi ha adjuntat l'arxiu o (abans) s'havia marcat «No cal»
    .map(estat);
  const finals = (tr.finals || []).map(([key, nom]) => estat({ key: "f:" + key, nom }));
  const cal = llista, falten = cal.filter(d => !d.fet).length;
  return { nom: tr.nom, url: tr.url, docs: llista, finals, falten, total: cal.length, aPunt: cal.length > 0 && falten === 0, presentat: passos.presentat || null };
}

// Quin encàrrec tècnic és una obra (pel tipus de feina); null si no n'és cap
// V87.443 · Fitxa de la visita (l'Héctor, 30/10/2026: «el plànol, les fotos i les dades que em genera el MagicPlan… un apartat per poder
// incorporar la documentació i després, amb la targeta de preparació amb IA, emplenar o llegir el que calgui»). Cada treball té els seus camps;
// [clau, nom, text llarg]. Es desa a l'obra (data.fitxa878443 = {clau: valor}).
export const FITXA_VISITA = {
  cee: [["tipus", "Tipus d’edifici"], ["any", "Any de construcció"], ["zona", "Zona climàtica"], ["superficie", "Superfície útil habitable (m²)"], ["alcada", "Alçada lliure (m)"], ["plantes", "Nombre de plantes"], ["orientacio", "Orientació de les façanes"], ["facanes", "Façanes (tipus i aïllament)", 1], ["finestres", "Finestres (m² per orientació, vidre i marc)", 1], ["coberta", "Coberta", 1], ["terra", "Terra", 1], ["calefaccio", "Calefacció", 1], ["acs", "Aigua calenta (ACS)", 1], ["refrigeracio", "Refrigeració", 1]],
  cedula: [["any", "Any de construcció"], ["superficie", "Superfície útil (m²)"], ["alcada", "Alçada lliure (m)"], ["dormitoris", "Nombre de dormitoris"], ["peces", "Peces i superfícies", 1], ["ventilacio", "Ventilació i il·luminació", 1], ["instal", "Instal·lacions", 1]],
  ite: [["any", "Any de construcció"], ["plantes", "Nombre de plantes"], ["habitatges", "Nombre d’habitatges"], ["estructura", "Estructura", 1], ["facanes", "Façanes i cobertes", 1], ["instal", "Instal·lacions", 1], ["deficiencies", "Deficiències", 1]],
  amiant: [["tipus", "Tipus d’edifici"], ["any", "Any de construcció"], ["elements", "Elements inspeccionats (lloc, material i estat)", 1], ["mostres", "Mostres preses", 1], ["risc", "Valoració del risc", 1]],
  informe: [["objecte", "Objecte de l’informe", 1], ["antecedents", "Antecedents", 1], ["danys", "Danys observats", 1], ["causes", "Causes probables", 1], ["reparacio", "Reparació proposada", 1]],
  planols: [["plantes", "Nombre de plantes"], ["superficie", "Superfície útil (m²)"], ["alcada", "Alçada lliure (m)"], ["peces", "Peces i superfícies", 1]],
  tramit: [["tipusTramit", "Tipus de tràmit"], ["pem", "Pressupost de l’obra (€)"], ["descripcio", "Descripció de l’actuació", 1], ["normativa", "Normativa aplicable", 1]],
};
const nomCamp = s => String(s || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/\([^)]*\)/g, " ").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
// Les instruccions per a ChatGPT o Claude: omplir la fitxa amb la documentació de la visita. Res no s'inventa, i el que no se sap es deixa buit.
export function promptFitxa(k, { nomTreball = "", dades = "", text = "", altres = [] } = {}) {
  const camps = FITXA_VISITA[k] || [];
  const parts = [
    "Soc arquitecte tècnic i estic fent aquest treball d’un immoble existent a Catalunya: " + (nomTreball || "encàrrec tècnic") + ".",
    dades ? "Dades: " + dades + "." : "",
    "Omple la fitxa de sota amb el que puguis treure de la documentació de la visita. Respon en català, amb una línia per camp i exactament aquest format, i deixa buit el que no sàpigues (no t’inventis cap dada):",
    camps.map(c => c[1] + ":").join("\n"),
  ];
  if (k === "cee") parts.push("Després, escriu una línia amb --- i, a sota, per al CE3X: la zona climàtica de la població segons el CTE, els valors per defecte que acostuma a posar el CE3X segons l’any de construcció, quan convé fer servir valors coneguts, i les mesures de millora més habituals amb el text per posar-les al certificat.");
  else parts.push("Després, escriu una línia amb --- i, a sota, el que hauria de comprovar o que falta per poder acabar el treball.");
  if (altres.length) parts.push("T’adjunto també aquests arxius (plànols o fotos): " + altres.join(", ") + ".");
  if (text) parts.push("DOCUMENTACIÓ DE LA VISITA:\n" + text);
  return parts.filter(Boolean).join("\n\n");
}
// Llegeix la resposta: «Camp: valor», amb guions o negretes si n'hi ha, i les línies següents d'un valor llarg. Acaba a la línia ---.
export function llegirFitxa(k, resposta = "") {
  const camps = FITXA_VISITA[k] || [];
  const perNom = new Map();
  camps.forEach(c => { perNom.set(nomCamp(c[1]), c[0]); perNom.set(nomCamp(c[0]), c[0]); });
  const out = {};
  let act = null;
  for (const brut of String(resposta).split(/\r?\n/)) {
    const l = brut.replace(/^[\s>*•·\-–]+/, "").replace(/\*\*/g, "").replace(/\s+$/, "");
    if (/^\s*[-–—_*]{3,}\s*$/.test(brut)) break;
    const m = l.match(/^([^:：]{2,70})[:：]\s*(.*)$/);
    const clau = m ? perNom.get(nomCamp(m[1])) : null;
    if (clau) { act = clau; out[clau] = m[2].trim(); continue; }
    if (act && l.trim() && camps.find(c => c[0] === act)?.[2]) out[act] = (out[act] ? out[act] + "\n" : "") + l.trim();
    else if (!l.trim()) act = null;
  }
  for (const c of Object.keys(out)) if (!out[c] || /^(—|-|–|n\/?d|no consta|desconegut|sense dades|\?)\.?$/i.test(out[c])) delete out[c];
  return { camps: out, n: Object.keys(out).length };
}
export function encarrecDe(obra = {}) {
  const tipus = String(obra.tipusTreball || obra.tipologia || "");
  for (const [k, e] of Object.entries(ENCARRECS)) if (e.tipus.test(tipus)) return k;
  return null;
}
export const nomEncarrec = k => ENCARRECS[k]?.nom || "";

// V87.477 · Diversos encàrrecs en un expedient (l'Héctor, 2/11/2026: el CEE, la cèdula i l'amiant del mateix immoble, sense fer-ne tres expedients).
// El primer és el del tipus de treball, amb els passos de sempre (data.passos878305); els altres són a data.encarrecsExtra878477 =
// [{id, k, at, passos}]. Cadascun té els seus passos, però el client, les fotos, la fitxa i els documents comuns són un de sol, i un punt amb el
// mateix text es marca a tots (l'escriptura es demana una vegada).
export function encarrecsDe(obra = {}, data = {}) {
  const pr = encarrecDe(obra);
  const out = pr ? [{ k: pr, passos: data.passos878305 || {}, pre: "" }] : [];
  for (const e of data.encarrecsExtra878477 || []) if (ENCARRECS[e?.k] && !out.some(x => x.k === e.k)) out.push({ k: e.k, passos: e.passos || {}, pre: e.k + ":", extra: true });
  return out;
}
export function ambPassos(d, obra, k, f) {
  if (k === encarrecDe(obra)) return { ...d, passos878305: f(d.passos878305 || {}) };
  return { ...d, encarrecsExtra878477: (d.encarrecsExtra878477 || []).map(e => e.k === k ? { ...e, passos: f(e.passos || {}) } : e) };
}
const idsPunt = (k, text) => (ENCARRECS[k]?.passos || []).flatMap(p => p.items.flatMap((tx, n) => tx === text ? [`${p.k}.${n}`] : []));
export function marcaPunt(d, obra, text, on) {
  return encarrecsDe(obra, d).reduce((out, e) => {
    const ids = idsPunt(e.k, text); if (!ids.length) return out;
    return ambPassos(out, obra, e.k, p => { const fets = { ...(p.fets || {}) }; ids.forEach(id => { if (on) fets[id] = true; else delete fets[id]; }); return { ...p, fets, updatedAt: new Date().toISOString() }; });
  }, d);
}
export function marcaDoc(d, obra, k, key, on) {
  const quins = DOCS_COMUNS.has(key) ? encarrecsDe(obra, d).map(e => e.k) : [k];
  return quins.reduce((out, x) => ambPassos(out, obra, x, p => {
    const docsFets = { ...(p.docsFets || {}) }, docsNoCal = { ...(p.docsNoCal || {}) };
    if (on) docsFets[key] = true; else { delete docsFets[key]; delete docsNoCal[key]; }
    return { ...p, docsFets, docsNoCal, updatedAt: new Date().toISOString() };
  }), d);
}
// Un encàrrec nou arrenca amb el que ja s'ha marcat als altres
export function afegeixEncarrec(d, obra, k) {
  const tots = encarrecsDe(obra, d); if (!ENCARRECS[k] || tots.some(e => e.k === k)) return d;
  const fets = {}, docsFets = {};
  for (const e of tots) {
    for (const p of ENCARRECS[e.k].passos) p.items.forEach((tx, n) => { if (e.passos.fets?.[`${p.k}.${n}`]) idsPunt(k, tx).forEach(id => { fets[id] = true; }); });
    for (const x of DOCS_COMUNS) if (e.passos.docsFets?.[x]) docsFets[x] = true;
  }
  return { ...d, encarrecsExtra878477: [...(d.encarrecsExtra878477 || []), { id: "enc-" + k, k, at: new Date().toISOString(), passos: { fets, docsFets } }] };
}
// Els arxius es queden a Documents; el pressupost o la factura que eren d'aquest encàrrec passen a ser de tot l'expedient
export function treuEncarrec(d, k) {
  const neteja = x => x?.encarrec878477 === k ? { ...x, encarrec878477: "" } : x;
  return { ...d, encarrecsExtra878477: (d.encarrecsExtra878477 || []).filter(e => e.k !== k), pressupostosTecnic: (d.pressupostosTecnic || []).map(neteja), facturesTecnic: (d.facturesTecnic || []).map(neteja) };
}

// V87.440 · Els punts que l'app ja sap no cal marcar-los (l'Héctor, 30/10/2026: marcar «com si el tingués» per poder continuar no és la
// millor manera): es marquen sols amb el que hi ha a l'expedient. Text del punt → què el fa bo.
const AUTO_PUNTS = {
  "Dades del propietari i de l’habitatge": "client", "Dades del client i de l’immoble": "client",
  "Referència cadastral": "rc", "Pressupost acceptat": "pressupost", "Factura": "factura",
  "Fotos": "fotos", "Fotos de cada element": "fotos", "Fotos de les deficiències": "fotos",
  "Presentació a l’Agència de l’Habitatge": "presentat", "Registre a l’ICAEN": "presentat", "Presentació a l’Ajuntament": "presentat",
  "Data de venciment apuntada": "venciment", "Data de la propera inspecció apuntada": "venciment", "Data de la propera revisió apuntada": "venciment",
};
// V87.477 · Preu conjunt o per encàrrec: un pressupost o una factura sense encàrrec val per a tots; amb encàrrec (`encarrec878477`), només per a aquell.
export function autoPunts(obra = {}, data = {}, client = null, e = null) {
  const buit = v => { const s = String(v || "").trim(); return !s || /^(pendent|pendiente|particular)$/i.test(s); };
  const ps = e?.passos || data.passos878305 || {};
  const seu = x => !e || !x.encarrec878477 || x.encarrec878477 === e.k;
  return {
    client: !buit(client?.nom || obra.propietat) && !buit(obra.adreca),
    rc: String(obra.rc || "").replace(/[^0-9a-z]/gi, "").length >= 14,
    pressupost: (data.pressupostosTecnic || []).some(p => seu(p) && /acceptat|facturat/i.test(String(p.estat || "")) && !/no acceptat/i.test(String(p.estat || ""))),
    factura: (data.facturesTecnic || []).some(f => seu(f) && !/anul/i.test(String(f.estat || ""))),
    fotos: (data.fotos || []).length > 0,
    presentat: !!ps.presentat, venciment: !!ps.venciment,
  };
}

// Punts de cada pas (els de la llista i els propis de l'obra) i com va: pas actual = el primer que no té tots els punts fets
export function estatPassos(k, passos = {}, auto = {}) {
  const e = ENCARRECS[k]; if (!e) return null;
  const fets = passos.fets || {}, propis = passos.propis || {};
  const llista = e.passos.map((p, i) => {
    const items = [...p.items.map((text, n) => ({ id: `${p.k}.${n}`, text, auto: !!auto[AUTO_PUNTS[text]] })), ...(propis[p.k] || []).map((text, n) => ({ id: `${p.k}.p${n}`, text, propi: true }))];
    const fet = items.filter(it => it.auto || fets[it.id]).length;
    return { ...p, i, items, fet, total: items.length, complet: items.length > 0 && fet === items.length };
  });
  const actual = llista.findIndex(p => !p.complet);
  const fetTot = llista.reduce((s, p) => s + p.fet, 0), totalTot = llista.reduce((s, p) => s + p.total, 0);
  return { nom: e.nom, passos: llista, actual: actual < 0 ? llista.length : actual, acabat: actual < 0, fet: fetTot, total: totalTot };
}

// V87.440 · Com va tot l'encàrrec: els passos amb els documents (els de presentar a «Tràmit», els finals a «Lliurament»), el pas on som, què
// toca ara i què ha quedat pendent d'abans. On som = l'últim pas amb feina marcada (si és sencer, el següent): si un punt d'un pas no
// es té, es continua igualment i queda a «pendents», sense haver-lo de marcar com si es tingués.
export function resumEncarrec(k, passos = {}, documents = [], auto = {}, nFotos = 0, pre = "") {
  const e = estatPassos(k, passos, auto), dd = estatDocs(k, passos, documents, nFotos, pre);
  if (!e || !dd) return null;
  const fets = passos.fets || {};
  const llista = e.passos.map(p => {
    const docs = p.k === "tramit" ? dd.docs : p.k === "lliurament" ? dd.finals : [];
    const fet = p.fet + docs.filter(d => d.fet).length, total = p.total + docs.length;
    return { ...p, llDocs: docs, fet, total, complet: total > 0 && fet === total };
  });
  const amb = llista.map(p => p.items.some(it => fets[it.id]) || p.llDocs.some(d => d.fet && !d.fotos));
  let pos = Math.max(amb.lastIndexOf(true), 0);
  while (pos < llista.length && llista[pos].complet) pos++;
  const acabat = pos >= llista.length;
  const faltaDe = p => [...p.items.filter(it => !(it.auto || fets[it.id])).map(it => ({ pas: p.k, nomPas: p.nom, text: it.text, propi: !!it.propi })), ...p.llDocs.filter(d => !d.fet).map(d => ({ pas: p.k, nomPas: p.nom, text: d.nom, propi: !!d.propi }))];
  const ara = acabat ? null : faltaDe(llista[pos])[0] || null;
  const pendents = llista.filter(p => p.i < pos).flatMap(faltaDe);
  const fet = llista.reduce((n, p) => n + p.fet, 0), total = llista.reduce((n, p) => n + p.total, 0);
  return { nom: e.nom, passos: llista, dd, pos, actual: acabat ? "" : llista[pos].k, acabat, ara, pendents, fet, total, pct: total ? Math.round(fet / total * 100) : 0 };
}
export function resumDe(obra, data, client, e) { return resumEncarrec(e.k, e.passos, data.documents || [], autoPunts(obra, data, client, e), (data.fotos || []).length, e.pre); }

// ── V87.688 · La llista única dels encàrrecs (l'Héctor, 2/12/2026: «no creus que hi ha massa coses a fer en les cèdules i CEE i… en l'amiant?
// No es necessiten tantes coses en realitat… podria haver un únic checklist amb el necessari: jo faig el plànol amb MagicPlan i després
// emplenar el document en el CATGI (cèdula), CEE (CE3X) i Word amiant, i després tràmits necessaris per la cèdula i CEE al Gencat i ja està»;
// «i a banda d'això, com a molt, un petit checklist de cada un perquè no em deixi res»). Per a la cèdula, el CEE i l'amiant: una sola llista
// per expedient (la visita un sol cop, el document de cada encàrrec i el tràmit dels que en tenen) i, a part, 5 punts per no deixar-se res de
// cada encàrrec. Es desa a `data.llista6880 = { fets: { visita, "doc:<k>", "tramit:<k>": data ISO }, recorda: { <k>: { <n>: true } } }`.
// Els altres encàrrecs (ITE, informe, plànols…) continuen amb els passos d'abans.
export const SIMPLES = new Set(["cedula", "cee", "amiant"]);
export const LLISTA_SIMPLE = {
  visita: { text: "Visita i plànol amb MagicPlan", link: "https://cloud.magicplan.app/" },
  cedula: { doc: "Cèdula: certificat emplenat al CATGI", docLink: "https://www.catgi.cat/index.php/oficina-virtual", tramit: "Cèdula: tràmit a l’Agència de l’Habitatge", tramitLink: "https://tramits.gencat.cat/ca/tramits/tramits-temes/Cedula-dhabitabilitat-de-segona-ocupacio" },
  cee: { doc: "CEE: certificat fet amb el CE3X", docLink: "https://www.miteco.gob.es/es/energia/eficiencia/certificacion-energetica/documentos-reconocidos/procedimientos-certificacion-proyecto-terminados.html", tramit: "CEE: registre a l’ICAEN", tramitLink: "https://icaen.gencat.cat/ca/energia/usos_energia/edificis/certificacio/index.html" },
  amiant: { doc: "Amiant: certificat emplenat al Word (model de l’Agència de Residus)", docLink: "https://residus.gencat.cat/web/.content/home/ambits_dactuacio/tipus_de_residu/amiant/model_certificat/model_basic_certificat_amiant.docx" },
};
export const RECORDA = {
  cedula: ["Superfície útil i alçada de cada peça", "Obertures: llum i ventilació", "Cuina, bany, aigua calenta i electricitat", "Cèdula anterior i referència cadastral", "DNI i escriptura o nota simple del propietari"],
  cee: ["Orientació, façanes, coberta i finestres", "Calefacció, aigua calenta i aire condicionat (tipus i any)", "Any de construcció i reformes", "Fotos de la façana i de les instal·lacions", "Millores proposades al certificat"],
  amiant: ["Any de construcció (abans del 2002, possible amiant)", "Cobertes, baixants, canals i dipòsits", "Aïllaments, conductes i paviments", "Foto i lloc de cada element sospitós", "Estat de conservació i risc"],
};
export const totsSimples = (obra = {}, data = {}) => { const e = encarrecsDe(obra, data); return e.length > 0 && e.every(x => SIMPLES.has(x.k)); };
// el que ja s'havia marcat amb els passos d'abans compta (la visita, el certificat i el tràmit)
function deAbans(e, quin) {
  const f = e.passos?.fets || {}; const P = ENCARRECS[e.k]?.passos || [];
  const de = k => { const p = P.find(x => x.k === k); return p ? p.items.map((_, n) => !!f[`${k}.${n}`]) : []; };
  if (quin === "visita") return de("visita").some(Boolean);
  if (quin === "tramit") return de("tramit").some(Boolean);
  if (quin === "doc") { const o = de("oficina"); return o.length > 0 && o[o.length - 1]; }
  return false;
}
export function llistaSimple(obra = {}, data = {}) {
  const ee = encarrecsDe(obra, data).filter(e => SIMPLES.has(e.k)); const encs = ee.map(e => e.k);
  const fets = (data.llista6880 || {}).fets || {};
  const items = [{ id: "visita", k: "", tipus: "visita", text: LLISTA_SIMPLE.visita.text, link: LLISTA_SIMPLE.visita.link }];
  encs.forEach(k => items.push({ id: "doc:" + k, k, tipus: "doc", text: LLISTA_SIMPLE[k].doc, link: LLISTA_SIMPLE[k].docLink }));
  encs.forEach(k => { if (LLISTA_SIMPLE[k].tramit) items.push({ id: "tramit:" + k, k, tipus: "tramit", text: LLISTA_SIMPLE[k].tramit, link: LLISTA_SIMPLE[k].tramitLink }); });
  items.forEach(it => {
    if (Object.prototype.hasOwnProperty.call(fets, it.id)) { it.fet = !!fets[it.id]; it.at = typeof fets[it.id] === "string" ? fets[it.id] : ""; }
    else { it.fet = it.tipus === "visita" ? ee.some(e => deAbans(e, "visita")) : deAbans(ee.find(e => e.k === it.k) || {}, it.tipus); it.at = ""; }
  });
  return { encs, items, fet: items.filter(i => i.fet).length, total: items.length };
}
// com va cada encàrrec (per a Inici i «Pendent de tancar»)
export function estatSimple(obra, data, k) {
  const l = llistaSimple(obra, data); const vis = l.items[0], doc = l.items.find(i => i.id === "doc:" + k), tr = l.items.find(i => i.id === "tramit:" + k);
  const its = [vis, doc, tr].filter(Boolean);
  return { doc: !!doc?.fet, tramit: tr ? !!tr.fet : null, presentat: tr?.fet ? (tr.at || "") : "", fet: its.filter(i => i.fet).length, total: its.length, acabat: its.every(i => i.fet) };
}
// marcar (un dia: si es desmarca, queda «false» perquè no torni el que hi havia als passos d'abans)
export function marcaSimple(d, id, on) { const l = d.llista6880 || {}; return { ...d, llista6880: { ...l, fets: { ...(l.fets || {}), [id]: on ? new Date().toISOString() : false }, updatedAt: new Date().toISOString() } }; }
export function marcaRecorda(d, k, n, on) { const l = d.llista6880 || {}; const r = { ...(l.recorda || {}) }; const a = { ...(r[k] || {}) }; if (on) a[n] = true; else delete a[n]; r[k] = a; return { ...d, llista6880: { ...l, recorda: r, updatedAt: new Date().toISOString() } }; }
