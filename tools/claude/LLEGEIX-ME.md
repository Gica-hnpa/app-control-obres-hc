# G3C · Connector per al teu Claude

Perquè el teu Claude (Claude Desktop o Claude Code) consulti les teves obres de G3C i t'hi prepari partides,
**des de la teva sessió de Claude**, sense copiar ni enganxar.

- **Només llegeix** les teves obres (entra amb el teu compte del núvol; les regles del núvol no li deixen veure res més).
- **No escriu mai al núvol.** Quan Claude et prepara partides, les desa en un fitxer **BC3** a `Documents\G3C-Claude`, i tu
  l'importes a l'app (Pressupost › Importar, o a la fitxa d'una partida nova «Des d'un Excel o BC3»). Tu decideixes què entra.
- La contrasenya es desa **xifrada amb el teu usuari de Windows** a `%USERPROFILE%\.aco-claude\config.json` (fora del projecte).

## Què li pots demanar

- «Quines obres tinc en curs i quant em falta per certificar de cadascuna?»
- «Fes-me el resum de l'obra de Llafranc: capítols, partides noves i certificacions.»
- «De la certificació 3 de Verbania, quines partides passen del 100 %?»
- «Compara el preu de l'envà de les meves obres d'aquest any.»
- «Prepara'm un BC3 amb aquestes 12 partides del pressupost que hem fet» (després l'importes a l'obra).

Eines que veu Claude: `llista_obres`, `resum_obra`, `partides`, `certificacio`, `prepara_bc3`.

## Posar-lo en marxa (una sola vegada)

1. **Configurar el compte** (a PowerShell, a la carpeta del projecte):

   ```powershell
   node tools/claude/g3c-mcp.mjs --configurar
   ```

   Demana l'usuari (o el correu) i la contrasenya del núvol de G3C. Per comprovar-ho:

   ```powershell
   node tools/claude/g3c-mcp.mjs --prova
   ```

2. **Afegir-lo a Claude Desktop:** Configuració › Desenvolupador › Editar la configuració (`%APPDATA%\Claude\claude_desktop_config.json`),
   i posar-hi:

   ```json
   {
     "mcpServers": {
       "g3c": {
         "command": "node",
         "args": ["D:\\00_CUBERO\\00_FEINA\\PROGRAMES\\APP GESTIO OBRES\\app-control-obres\\tools\\claude\\g3c-mcp.mjs"]
       }
     }
   }
   ```

   Tancar i tornar a obrir Claude Desktop: a les eines del xat hi surt «g3c».

3. **O a Claude Code** (a qualsevol carpeta):

   ```powershell
   claude mcp add g3c --scope user -- node "D:\00_CUBERO\00_FEINA\PROGRAMES\APP GESTIO OBRES\app-control-obres\tools\claude\g3c-mcp.mjs"
   ```

> A claude.ai al navegador i al mòbil no hi arriba (allà Claude no pot engegar programes de l'ordinador): per a això és la fase 2.

## Següents passos (proposta, cap instal·lat)

| Fase | Què | Per a qui | Què cal |
|---|---|---|---|
| **1 · Fet (16/12/2026)** | Connector local, només lectura + BC3 per importar | L'Héctor (Claude Desktop / Claude Code) | Res al servidor |
| **2 · Connector al núvol** | El mateix com a «connector personalitzat» de claude.ai (web, mòbil, Desktop): una Edge Function `aco-mcp` amb entrada OAuth del compte de G3C | Qualsevol client de G3C que tingui Claude | Instal·lar la funció i l'OAuth a Supabase (amb el sí de l'Héctor), revisió de seguretat |
| **3 · Safata de Claude** | Claude deixa propostes (partides, una nota, una despesa) en una safata; a l'app surten a «Propostes de Claude» i l'usuari les accepta o no, com les propostes de qui valida una certificació | Tothom | Una taula nova i la pantalla de la safata; mai canvia res sense acceptar-ho |

Prova automàtica: `tools/proves/g3cmcptest.mjs` (Supabase de proves, 17 comprovacions; el núvol de debò no es toca).
