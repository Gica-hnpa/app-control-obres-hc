// V87.271 · App sense cobertura. Aquest «service worker» guarda l'app (pàgina, codi, estils i icones) dins de
// l'aparell. Així l'app s'obre encara que no hi hagi cobertura, encara que no estigués oberta. Les dades ja eren a
// l'aparell (IndexedDB) i el núvol es posa al dia sol quan torna la connexió.
// - Pàgina (index.html): primer la xarxa (3 s com a molt) per tenir sempre la versió nova; si no hi ha connexió,
//   la que hi ha guardada.
// - Codi i estils (noms amb empremta, no canvien mai): primer el que hi ha guardat.
// - El núvol (Supabase) i el desat a l'ordinador no passen per aquí.
// El fitxer final el genera vite.config.js en compilar (llista d'arxius i versió).
const VERSION = "__VERSION__";
const CACHE = "aco-app-" + VERSION;
const FILES = __FILES__;
const KEEP = 2; // es guarda també la versió anterior: una pàgina oberta d'abans encara pot demanar-ne algun arxiu

self.addEventListener("install", event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    // Un per un: si n'hi ha un que falla, la resta es guarden igualment.
    // V87.649 · els arxius amb empremta («assets/…») que ja hi eren de la versió d'abans (l'Excel, el PDF, les lletres…) no es tornen
    // a baixar: es copien. Abans, a cada versió nova el mòbil es tornava a baixar tota l'app (uns 2,5 MB).
    await Promise.all(FILES.map(async f => {
      if (f.includes("/assets/")) { const vell = await caches.match(f, MATCH).catch(() => null); if (vell) return cache.put(f, vell).catch(() => {}); }
      return cache.add(new Request(f, { cache: f.includes("/assets/") ? "default" : "reload" })).catch(() => {});
    }));
    await self.skipWaiting();
  })());
});

self.addEventListener("activate", event => {
  event.waitUntil((async () => {
    const names = (await caches.keys()).filter(n => n.startsWith("aco-app-") && n !== CACHE);
    // Les més velles fora; la immediatament anterior es queda.
    const old = names.sort().reverse().slice(KEEP - 1);
    await Promise.all(old.map(n => caches.delete(n)));
    await self.clients.claim();
  })());
});

// «ignoreVary»: el servidor respon amb «Vary» i el navegador demana el codi amb una capçalera de més (Origin);
// sense això, la còpia guardada no es trobava i, sense cobertura, l'app no arrencava.
const MATCH = { ignoreVary: true };

function timeout(ms) { return new Promise((_, reject) => setTimeout(() => reject(new Error("temps")), ms)); }

self.addEventListener("fetch", event => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;           // núvol i altres: directes
  if (url.pathname.includes("/__dades-locals")) return;       // desat a l'ordinador: directe
  if (url.searchParams.has("vn")) return;                     // V87.614 · comprovar si hi ha versió nova: sempre la xarxa, sense guardar-la
  if (req.mode === "navigate") {
    // V87.702 · l'Héctor, 4/12/2026, fora de casa: «no ho veig al mòbil». Amb poca cobertura (la pàgina tarda més de 3 s) l'app
    // s'obria amb la còpia guardada, i «caches.match» busca primer a la còpia MÉS VELLA (es guarden dues versions): el mòbil es
    // quedava amb la versió d'abans, també després de tocar «Actualitzar». Ara: (1) primer la còpia d'aquesta versió; (2) la
    // pàgina que arriba tard de la xarxa també es guarda, per a la vegada següent.
    let copia = null;
    const net = fetch(req).then(res => { if (res && res.ok) copia = res.clone(); return res; });
    event.waitUntil(net.then(() => copia && caches.open(CACHE).then(c => c.put("./index.html", copia))).catch(() => {}));
    event.respondWith((async () => {
      try {
        return await Promise.race([net, timeout(3000)]);
      } catch {
        const meva = await caches.open(CACHE).then(c => c.match("./index.html", MATCH)).catch(() => null);
        return meva || (await caches.match("./index.html", MATCH)) || (await caches.match(req, MATCH)) || Response.error();
      }
    })());
    return;
  }
  event.respondWith((async () => {
    const hit = await caches.match(req, MATCH);
    if (hit) return hit;
    try {
      const res = await fetch(req);
      if (res && res.ok && res.type === "basic") { const c = await caches.open(CACHE); c.put(req, res.clone()).catch(() => {}); }
      return res;
    } catch {
      return Response.error();
    }
  })());
});
