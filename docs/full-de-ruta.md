# Full de ruta de l’app (des del 28/10/2026)

L’Héctor, 28/10/2026: «marquem un camí a seguir amb la resta, perquè si no anem donant tombs d’una pantalla a l’altra i ja no controlo on
som ni què ens queda… ara veig una liada en algunes pantalles que hem de posar ordre».

## Com treballem a partir d’ara

1. **Un bloc alhora.** Cada bloc té una llista tancada de pantalles. No es toca cap pantalla d’un altre bloc fins tancar el que hi ha obert.
2. **Primer la regla, després les pantalles.** Abans de començar, totes les pantalles han de seguir el mateix patró (vegeu «Patró de
   pantalla»). Cada pantalla es repassa amb aquest patró i es marca com a feta.
3. **Els encàrrecs nous** (d’un client o d’una idea que surti) no s’afegeixen a mig bloc: van a **«Llista d’espera»** i l’Héctor decideix
   quan entren. Només un error que impedeix treballar es fa al moment.
4. **Cada versió diu de quin bloc és** i, en acabar un bloc, l’Héctor el prova i diu «tancat».

## Patró de pantalla (el mateix per a totes)

- **A dalt, una línia:** el títol, el botó principal (un de sol: «Nova…», «Editar»…) i un sol menú «Accions» per a la resta.
- **Després, el resum:** una línia o pocs números (el que cal saber d’un cop d’ull). Si n’hi ha més, plegat amb una línia que ho resumeixi.
- **Després, la llista o el contingut principal.**
- **Tot el que és secundari, plegat** (informes, gràfics, filtres avançats, ajudes) — a l’ordinador, a l’iPad i al mòbil igual.
- **Sense textos que expliquin l’app.** Botons amb icona i paraula. Res tallat per la dreta. Els documents, sempre en fulls A4.
- **Targetes plegables iguals** (l’Héctor, 29/10/2026): totes de la mateixa mida i forma (també capítols i partides), una línia amb la
  icona, el títol i com a molt una xifra, **sense línia de comentari**. Accions: «Editar» · «Imprimir» (una pantalla amb els PDF) · «Accions»
  curt; les eines, dins d’«Editar». Els gràfics, a la vista (donen color). Classe comuna `bloc-v878426`.
- **Nivells, des de la V87.451** (nit del 30-31/10/2026; substitueix els colors de sota): la principal oberta, capçalera **plena de blau** i fixa en baixar; el capítol o la secundària oberts, **blau clar**; les files, blanques. Al mòbil, una sola tira Fitxa · Seguiment · Econòmic amb l’apartat dins del bloc actiu, i sense títols que repeteixin la tira o la capçalera.
- **Tres nivells de targetes** (l’Héctor, 29/10/2026: «remarcar més les principals i anar a menys amb les secundàries… que es vegi on es
  torna a recollir»; V87.432): **principals** amb vora marcada i ombra (oberta: capçalera blau clar amb franja i la fletxa amunt; si és
  llarga, «Recollir» a baix); **secundàries** (dins d’una principal) amb fons gris clar i sense ombra; **files**, blanques. **Tot plegat
  d’entrada.**
- **Accions a l’ordinador, a la vista** (l’Héctor, 29/10/2026: «a l’ordinador, a fora com enviar i imprimir, que ja queden poques
  accions; al mòbil i l’iPad, recollit»): a l’ordinador (més de 1100 px i ratolí) cada acció és un botó amb icona i paraula; al mòbil i
  l’iPad, «Editar · Imprimir · Accions». Les eines per crear (Excel, PDF, IA) només quan el contingut és buit.
- **Un sol nom per a una sola cosa:** el que s’afegeix a un pressupost tancat és «Fora de pressupost» (no «partides noves», «imprevistos»…).

## On som (V87.506, 5/11/2026)

- Fet i publicat: tècnic (revisió per tandes), constructora (tandes 1–7), documents i signatures, previst i imprevistos, compartir amb
  el Martí, documents en fulls A4. Detall a `CLAUDE.md`.
- **Tancat el 28/10:** el bloc «Certificacions · previst i imprevistos · compartir · PDF» (V87.410–425).
- **Bloc 1, començat (V87.426, la nit del 29/10):** Pressupost, Certificacions, Facturació, Despeses i Rendiment de l’obra en targetes
  plegables (encàrrec de l’Héctor). Queden del bloc 1: Resum, Dades, Documents, Visites, Agenda, Partes, Planning i Amidaments.
- **V87.427 (29/10 al matí):** el pressupost també és una targeta plegable, «Partides noves i imprevistos» a part (amb l’import i la
  numeració del pressupost) i el número de les partides al mòbil.
- **V87.428 (29/10):** «Tancar el pressupost» / «Reobrir-lo» (en lloc de «Pressupost inicial»), un sol nom («Fora de pressupost»), les
  accions del pressupost a la vista a l’ordinador, crear des d’Excel, PDF o IA només amb el pressupost buit, i la gràfica del Rendiment a baix
  amb la fase triada.
- **V87.451–455 (nit del 30-31/10):** saber on som (capçaleres plenes i fixes), Econòmic, resta de l’obra, iPad i menú principal al mòbil.
- **V87.456 (31/10):** Verbania al mòbil: descompostos al seu lloc, preus per famílies, hores previstes contra apuntades, la certificació facturada només amb el quadre resum i «Enviar» del pressupost que pregunta.
- **V87.457 (31/10):** paquets d'Obres fixos, Fitxa · Seguiment · Econòmic en tres targetes al mòbil, nivells de blau i perímetres ben marcats i les famílies de preus separades.
- **V87.458 (31/10):** la IA llegeix sola albarans, factures i PDF (funció `aco-ia`, encara sense instal·lar).
- **V87.459 (31/10):** pressupost automàtic amb IA, a partir d’un text, un dictat, amidaments, plànols o fotos (la mateixa funció, encara sense instal·lar).
- **V87.460 (31/10):** banc de preus comú: l’Héctor comparteix el seu, amb l’any i l’IPC, amb tots els comptes (falta l’SQL i importar la base).
- **V87.461 (31/10):** factures i albarans en un llistat que es desplega.
- **V87.462–468 (1–2/11):** Amidaments només amb quantitats (els preus i la logística, a «Passar-ho a pressupost»), pressupost sempre plegat, comptador de temps nou, Resum i Agenda de l'obra plegats, Preus amb una línia a dalt i els filtres de l'Agenda plegats al mòbil.
- **V87.469 (2/11):** lectures de la IA per compte (tècnic 150, constructora 500, paquets propis) i el cost de debò de cada crida. La funció `aco-ia` s'ha instal·lat el mateix dia.
- **V87.470 (2/11):** Despeses per data d'emissió i cercador per número, data o client a Despeses i Facturació.
- **V87.471 (2/11):** Facturació amb factures de debò: «Per facturar» alineat, curt al mòbil i amb el total, filtres plegats al mòbil, sense el títol repetit a l'iPad i el menú lateral sense barra. Amb això s'acaba de mirar el Bloc 2.
- **V87.472 (2/11):** «Fer factura» amb el NIF i l’IVA de sèrie, el motiu de l’IVA 0 % a la factura, l’entitat i l’IBAN, i el dia de cobrament (correccions de l’Héctor provant el Bloc 2 amb Brava).
- **V87.473 (2/11):** Hores del personal per setmanes de feina, amb el calendari laboral, «Emplenar hores», desfer i la mateixa pantalla des de l’obra (correcció de l’Héctor provant el Bloc 2).
- **V87.474 (2/11):** estat «Pendent de tancar», amb el que falta a la vista i avís en tancar.
- **V87.475 (2/11):** actes que no es desen fins a guardar-les (fora les buides), «Eliminar» dins de l’acta i «Compartir» i la foto a dalt del Resum.
- **V87.476 (2/11):** «Pressupost amb IA» llegeix els amidaments tal com són i la IA només busca els preus que falten; pantalla encesa i missatge clar al mòbil.
- **V87.477 (2/11):** diversos encàrrecs en un expedient: «Afegir encàrrec» al Resum, el que és comú compartit i cobrar-los junts o per separat.
- **V87.478 (2/11):** Pressupost amb IA: una partida per feina, cap partida que no s’hagi dit i les de la mateixa mena al mateix capítol (arreglat l’error que feia un capítol per partida).
- **V87.479 (2/11):** «Ajuntar-los»: els capítols repetits d’un pressupost ja fet s’ajunten d’un toc, sense lectures.
- **V87.480 (3/11):** «Buscar preus» a un pressupost ja fet: les partides sense preu, primer amb els preus propis (gratis) i després amb la IA, triant capítols i veient les lectures abans.
- **V87.481 (3/11):** els CSV en format europeu ja es llegeixen bé a tot arreu (abans, 12,5 era 125, sense cap avís), i tres errors trobats amb un usuari fictici que fa tota una obra.
- **V87.482 (3/11):** «Opcions» en lloc d’«Accions», les obres de la constructora per Totes · Obertes · Tancades i el menú «Més» en llista. Proposta de la constructora al mòbil (Inici com a menú, barra per fer coses, obra en quatre rajoles, parte senzill) esperant el sí de l’Héctor.
- **V87.483 (4/11):** parte senzill (Personal amb − i +, Material amb la foto de l’albarà, Nota i fotos; partides opcionals) i es pot fer en una obra sense pressupost.
- **V87.484 (4/11):** constructora al mòbil: la barra de baix per fer coses (Parte · Despesa · Nota), l’Inici com a menú en rajoles, sense el ＋, Hores amb el calendari i «Llibreria de preus».
- **V87.485 (4/11):** dins de l’obra (constructora, mòbil i iPad), quatre rajoles —Fitxa · Dia a dia · Pressupost i certificacions · Comptabilitat— amb la llista dels apartats a sota.
- **V87.486 (4/11):** el pressupost buit en rajoles (Importar un arxiu · Amb IA · A mà) i, editant al mòbil, cada partida en una pantalla pròpia.
- **V87.487 (4/11):** el fitxatge desa la ubicació de l'aparell (es pot treure) i l'oficina la veu al registre i a l'Excel.
- **V87.488 (4/11):** a la pantalla de la partida (editant al mòbil), «Següent ›» porta a la partida següent, també del capítol següent.
- **V87.489–491 (4/11):** el parte en targetes a pantalla sencera, l'ordinador amb els mateixos noms que el mòbil (constructora) i el logo més gran.
- **V87.492 (4/11):** les rajoles de l'obra també al tècnic i al compte de l'Héctor (Fitxa · Dia a dia · El meu encàrrec · Pressupost i certificacions).
- **Tanda 8 (4/11 a la tarda, després de la visita amb un client; llista a `docs/revisio-modul-constructor.md`):**
  - **V87.493:** el grup de la despesa pel proveïdor (un industrial de Contactes va a Industrials) i el grup a l'editor.
  - **V87.494:** el parte a l'ordinador amb pantalles amples, el pressupost plegat i «Partida fora de pressupost» a la seva pantalla (capítol automàtic, unitats, per quantitat o per administració).
  - **V87.495:** «Pendent» de l'Inici sol, amb «Inici» per tornar i les targetes Avisos i Feines; partes «per validar».
  - **V87.496:** avís de cobrament de cada factura (10 dies, colors) i avisos que es poden canviar o treure.
  - **V87.497–499:** la llista d'obres (paquets marcats, tots els estats als filtres, «Compartida per»), Dades de la constructora sense el codi llarg i Contactes sense l'avís dels agents.
  - **V87.500:** Eines de la constructora més curtes, «Preu d'industrial», «Opcions» a les fases, l'escala del Planning en una fila i el menú «Opcions» que ja no queda tapat.
  - **V87.501:** llistats amb filtres a la seva pantalla (Certificacions, Facturació, Despeses, Rendiment), amb Excel, PDF i Imprimir.
  - **V87.502:** una obra tancada només es consulta i es llista; un canvi diu que està tancada i es pot reobrir.
  - **V87.503:** el Planning amb el resum (inici, final, durada, recursos), la targeta «Recursos» i qui treballa a cada partida.
- **Tanda 9 (4/11 a la nit, amb captures del mòbil):**
  - **V87.504:** les rajoles de l’obra en una fila al mòbil i l’iPad, la llista d’apartats en dues columnes (amb la llista oberta no es veu res més) i la barra d’eines del pressupost que passa de línia.
  - **V87.505:** el preu per administració (cost + DGE i BI), llistats en PDF amb un format nou, el proveïdor que la IA llegia de la mateixa empresa i «Canviar el proveïdor…».
  - **V87.506:** Hores: la jornada del dia (avís i hores extres amb preu) al parte i a Hores, i les hores dels partes es canvien des d’Hores.
  - **Pendent de la tanda 8:** propostes (agenda: avisos i visites; amidaments amb PDF i dictat; marques de la partida; caixa i bancs; on es canvia la DGE de l’obra), el descompost amb IA i BC3, treure «Afegir» de fora d'«Editar» i la Comptabilitat (l'Héctor l'explicarà).

## Blocs, per ordre

| # | Bloc | Pantalles | Estat |
|---|---|---|---|
| 1 | **Constructora · dins de l’obra** | ~~Resum · Agenda · Amidaments~~ (V87.462–464) · ~~Pressupost · Certificacions · Facturació · Despeses · Rendiment~~ (V87.426) · Dades · Documents · Visites · Partes · Planning (mirats al mòbil, sense canvis) | Falta que l’Héctor el provi i el tanqui |
| 2 | **Constructora · menú principal** | ~~Preus · Agenda~~ (V87.465) · ~~Despeses · Rendiment~~ (V87.468) · ~~Facturació~~ (V87.471) · Inici · Obres · Hores · Empresa · Contactes · Ajustos (mirats a l'ordinador amb dades d'exemple, sense canvis) | Falta que l'Héctor el provi i el tanqui |
| 3 | **Tècnic** | Inici · Expedients · encàrrec (cèdula, CEE, ITE, amiant) · Honoraris · Hores · Les meves despeses · Facturació · Rendiment · Pressupostos | Pendent |
| 4 | **Gestió total i treballador** | El que només tenen ells; decidir com arriben a l’oficina les hores i les despeses del treballador | Pendent |
| 5 | **Mòbil i iPad, repàs final** | Repàs exhaustiu de totes les pantalles; el «visual nou» que validi l’Héctor, per a tothom | Pendent |
| 6 | **El que depèn de fora** | VeriFactu (gestoria) · IA directa (clau d’Anthropic) · fitxatge des del mòbil (fase 2) · Google Drive · perfils autònom i promotor · guies PDF | Quan ho digui l’Héctor |

Cada bloc es fa així: llista de les pantalles amb el que no segueix el patró → l’Héctor diu si hi està d’acord → versions → proves →
publicar → l’Héctor ho prova i el tanca.

## Coses que ha de fer l’Héctor (no depenen de l’app)

- Compartir l’obra amb `marti` («Pressupost i certificacions»).
- Verbania: «Marcar com a nova» la 3.09 i la 3.10.
- Activar la Gmail API (console.cloud.google.com › «Control d’obres» › Gmail API › Habilitar).
- Tornar a provar la signatura amb l’AutoFirma.
- Comodoro: Pressupost › Accions › Eines › «Tornar a llegir els descompostos d’un Excel…» amb l’Excel v07.
- Crear els comptes del Pol al panell de Supabase.
- Validar les propostes del «visual nou».
- Respondre: el «Conforme del client» del parte; com arriben a l’oficina les hores i despeses del treballador.

## Termini

L’Héctor (29/10/2026): llesta en una setmana com a molt; de finals de novembre a mitjan desembre, prova gratuïta per a clients potencials
(com a molt 3 accessos per client); contractes la segona quinzena de desembre; qui continuï, des de l’1/1/2027.

## Llista d’espera (encàrrecs nous que encara no tenen bloc)

- ~~**Encàrrecs tècnics, segona volta**~~ (30/10/2026, amb el sí de l’Héctor; proposta a https://claude.ai/artifact/3ubYp6XdySSVzHcFWDy1ck): fet a les V87.441–444 (targetes,
  programes de l’ordinador, fitxa de la visita amb la IA i els cinc treballs que faltaven). Falta el que depèn de l’Héctor: el document final que fa l’app (C) i els tipus d’informe (D).

- ~~**Encàrrecs tècnics, tercera volta**~~ (l’Héctor, 2/11/2026, amb el CEE de Cornellà): fet a les V87.474 («Pendent de tancar») i V87.477 (diversos encàrrecs, preu conjunt o per encàrrec).
- **Permís de gestió d’un compte** (l’Héctor, 2/11/2026: «si jo porto la facturació i despeses de Brava… hauria de poder veure les seves pestanyes generals… però no sempre serà així… el millor és que des del perfil de Brava em doni permís»). Proposta, per decidir:
  - **Qui dona el permís:** a Brava, Ajustos › «Qui em porta la gestió»: escriu el compte (p. ex. el de l’Héctor), marca què pot veure (Facturació · Despeses · Rendiment) i si només mira o també hi treballa. Ho pot treure quan vulgui.
  - **Qui el rep:** al menú, «Comptes que porto» › Brava: s’obren aquelles pantalles amb una franja «Estàs a Brava · Tornar al meu compte». No es barreja amb les dades pròpies.
  - **Per què no a «Compartir»:** compartir és obra per obra; això és de tot el compte.
  - **Per dins:** una taula nova al núvol (qui dona, qui rep, què pot) i una regla perquè el gestor llegeixi el compte. Cal un SQL que ha d’executar l’Héctor. **Compte:** cada obra és una sola fila al núvol, o sigui que el permís tria quines pantalles es veuen, però no pot amagar a nivell de dades la resta de l’obra.
  - **Mentrestant:** entrar amb el compte de Brava en una finestra InPrivate.
- Descompte al pressupost d’obra · obra nova en 3 passos · revisor del pressupost · parte per veu · previsió de caixa.
- **Comparador de pressupostos** (l’Héctor, 1/11/2026: per estudiar quan s’acabi el que hi ha pendent): quan hi ha diverses ofertes d’un mateix industrial, per decidir qui s’agafa (constructora i gestió total), i comparatius de preus per al tècnic.
- **Idees de Motor de Presupuestos i Pillar** (mirats l’1/11/2026, a partir de pàgines públiques): abans de generar amb IA, ensenyar com s’ha entès l’encàrrec i preguntar el que falta; canviar el pressupost amb paraules normals, veient què canvia; rapportini per WhatsApp o veu; conciliació bancària.
- Afegir una partida amb IA dins d’un capítol que ja existeix (l’Héctor, 29/10/2026: «en tot cas seria afegir partida amb IA dins d’un
  capítol ja existent»; cal la IA directa, clau d’Anthropic).
- **Compartir amb el client de l'obra, només per mirar** (l'Héctor, 13/11/2026: «compartir els plànols d'obra, el planning, el pressupost,
  la certificació un cop validada o per validar, les factures de la constructora o industrials, per no treballar amb correus creuats… només
  en un sentit, sense possibilitat de tocar ni entrar res, només visualització»; ho veu com a argument de venda). Proposta: a cada obra
  «Compartir amb el client», triar què veu; enllaç privat (i QR) que s'obre sense compte; només mirar i baixar el PDF; el que es comparteix es
  copia a part al servidor (mai la resta de l'obra: costos, marges, notes); treure l'enllaç o caducitat; veure quan l'ha obert. Base: l'enllaç
  per signar (V87.409). Per decidir: només enllaç o també usuari amb contrasenya; si la certificació «per validar» porta «Conforme»; d'on
  surten les factures de la constructora al compte d'un tècnic. 2-3 versions, després dels vídeos i dels CI.
  - **Ampliat (l'Héctor, 16/11/2026):** «com podem treballar amb expedients compartits però seleccionant allò que volem compartir i si poden
    o no modificar res (en cas d'obres on puc compartir amb el tècnic que m'ha de validar la certificació, per exemple, o només lectura si
    vull ensenyar, depèn de quina documentació, al client)». O sigui, un sol «Compartir» per obra amb, **per a cada persona: què veu**
    (apartats: pressupost, certificacions, documents, planning, actes, factures…) **i què pot fer** (només mirar · treballar-hi, p. ex.
    validar la certificació). Ara: compartir és tota l'obra (editor o lector) i la V87.424 «només Pressupost i Certificacions» només amaga
    pestanyes, no les dades (cada obra és una sola fila al núvol). Per amagar de debò el que no es comparteix cal guardar a part la còpia
    del que es comparteix (com l'enllaç del client de sobre). **Proposta (16/11/2026):** https://claude.ai/artifact/29vXviCYKANfhe6s8sKDXp
    (finestra «Compartir» amb models i, per apartat, No · Mirar · Treballar-hi · Validar; còpia a part per persona; 3 fases: comptes,
    validar la certificació amb AutoFirma, enllaç del client amb codi).
  - **Respostes de l'Héctor (17/11/2026, una a una):** 1) per ordre: fase 1 (comptes) → 2 (validar) → 3 (enllaç del client); permisos amb
    els noms **No · Lectura · Modificar** (+ «Validar» a Certificacions), en lloc de Mirar · Treballar-hi; 2) totes dues maneres de validar,
    triades per tècnic; de sèrie «Validar o tornar-la» (AutoFirma o comentari), i «fer la seva certificació i comparar» com amb el Martí;
    3) el client veu els preus finals de sèrie, canviable per obra a «només el total» o «cap import»; 4) enllaç + codi de 4 xifres (el mòbil
    el recorda); el compte propi, més endavant amb el portal del client; 5) el client només veu els canvis quan es prem «Publicar al
    client»; 6) avisos per correu des del Gmail, amb la casella «Avisar per correu» marcada de sèrie; 7) l'enllaç funciona fins que es
    tanca l'obra (i es pot treure abans a mà). Abans de començar la fase 1: la carpeta del despatx (l'Héctor: «potser ho farem abans»).
- **Carpeta del despatx sincronitzada amb els documents de l'app** (l'Héctor, 16/11/2026, per a un despatx de 8 arquitectes on no tots
  faran servir l'app: «que cada vegada que es guarda qualsevol document d'una obra anés en aquella carpeta… i al revés, qualsevol canvi que
  es faci a l'obra que quedi ja canviat per la resta que treballen al despatx»). És possible. Proposta: (A, recomanada) un programa petit
  en un ordinador del despatx sempre encès (com el de les còpies de les 13:00) que cada pocs minuts baixa a la carpeta comuna
  (`Obres\<codi i nom>\<carpeta>`) el que s'ha afegit o canviat a l'app i puja a l'app el que algú hi ha posat o canviat al despatx; si tots
  dos han canviat el mateix arxiu, es queden les dues còpies; els esborrats no es propaguen sols (van a `_Esborrats`). Serveix per a un
  servidor/NAS, OneDrive, Dropbox o Google Drive per a l'escriptori. (B) Connectar l'app directament a Google Drive o OneDrive: per veure
  el que hi posen els altres, Google demana una verificació de l'app i una auditoria anual de seguretat; Microsoft, el permís de
  l'administrador de cada despatx. Preguntes: on és la carpeta comuna, si hi ha un ordinador sempre encès, com s'organitza per obres,
  quines carpetes de l'app (Plànols, Documents…), mida dels arxius (DWG).
- **CI (costos indirectes) al preu de les partides** (l'Héctor, 12/11/2026): esperant les respostes (Front de Mar amb DG i BI dues vegades a
  8 partides, BC3 de sortida, com es trien les partides del 35 % de mitjans auxiliars, comparar descompostos semblants).
- **Carpeta de cada obra al servidor de l'usuari** (l'Héctor, 29/11/2026, punt 69 del repàs; «deixa-ho per més endavant»). Ara duplica carpetes i
  arxius a l'app i al seu disc. Les seves carpetes: `D:\00_CUBERO\00_FEINA` › una per client (00_HÉCTOR, 01_BRAVA…) › per temes (02_CERTIFICATS,
  03_PROJECTES D'OBRA…) › l'obra › 00_DOCUMENTACIÓ, 01_FOTOS, 02_PLÀNOLS, 03_PRESSUPOSTOS, 04_S+S, 05_FACTURACIO, 06_CONTROL DE QUALITAT (s'adapta a
  les de l'app). Proposta: (1) Ajustos › Còpies i arxius: triar un cop la carpeta de la feina (configuració); (2) en crear l'obra i a Documents:
  «Crear-ne una de nova al meu servidor» (dins la carpeta del client, que es posa a la seva fitxa) o «Enllaçar amb una que ja tinc»; a dalt de
  Documents, l'estat («sincronitzada a les 10:42») i «Sincronitzar ara»; (3) obres velles: les seves subcarpetes per equivalència, sense moure
  res; (4) en tots dos sentits, sense esborrar mai. **Què va al núvol de l'app:** el que l'app fa i el que cal al mòbil o per compartir (actes,
  partes, PDF de pressupostos i certificacions, fotos reduïdes, factures i albarans, PDF i imatges fins a una mida); els originals grossos
  (DWG, projectes, fotos senceres) només a la carpeta de l'usuari. Funciona igual si la carpeta és un servidor, Dropbox, Google Drive o OneDrive
  amb el seu programa d'escriptori (la carpeta es puja sola al seu núvol). Només ordinador amb Chrome o Edge. Substitueix la «Carpeta del despatx».
- **Convidat i compartir amb els Contactes** (l'Héctor, 30/11/2026: «apunta-ho»; «si ja és un contacte que ja tinc, m'ha de llegir l'email del
  contacte o ha de ser el nom d'usuari de l'app? I si és un convidat, igual… a veure com ho resolem»). Ara, a Compartir s'escriu l'usuari de l'app
  (`pol`) o el correu amb què entra (sense suggeriments des de la V87.674). Proposta: (1) **convidat** = compte gratuït que només veu les obres que li
  comparteixen (sense obres pròpies ni menú de gestió), amb el «Què veuen» de qui comparteix; (2) a Compartir, **«Triar de Contactes»**: el
  desplegable per grups amb el cercador de Dades de l'obra (l'Héctor: «no m'hauria de sortir el desplegable dels grups i els contactes de cada
  grup?»), només amb els contactes del mateix compte; cada un diu si té compte a l'app («Usuari de l'app» a la fitxa: es comparteix directament),
  si només té correu (**«Convidar»**: li arriba un correu, es posa la contrasenya i el compte nou queda lligat al contacte) o si no en té (cal
  posar-n'hi un); i, a més, escriure l'usuari a mà com ara; (3) per a les
  administradores de finques i els clients (veure l'obra i validar). Cal una funció del servidor (la de «Comptes del núvol», `aco-comptes`, encara
  sense instal·lar) per crear el compte i enviar el correu.
