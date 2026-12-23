# Caixa i bancs · proposta i connexió amb el banc (22/12/2026)

L'Héctor, 22/12: «mira com tenim tema bancs i fes-me propostes de com hauria de quedar millor… possibilitat de connectar-se a banc, és segur?».
PDF enviat: `docs/Caixa i bancs proposta 2026-12-22.pdf` (captures amb `tools/proves/mirabancs.mjs`, compte demo-constructor, extracte N43 de prova).
**Esperant la seva resposta a les 4 preguntes del final. No s'ha tocat res de l'app.**

## Problemes trobats (V87.742)
1. Un cobrament o pagament que ja és al banc continua a Per cobrar / Per pagar fins que s'aparella → la Previsió el compta dues vegades.
2. La Previsió no compta nòmines ni Seguretat Social si no s'escriuen a «Pagaments fixos» (amb les dades de prova: diu 13.638,93 € a 6 mesos; de debò, −2.998,47 €).
3. Tres «previstos»: Bancs › «Saldo previst» = saldo + per cobrar (sense per pagar), la Previsió i la rajola. Saldo 3 vegades i «Per cobrar» 2 a Bancs.
4. «Sense document» a cada apunt; «Aparellar N apunts» a part; nòmina, TGSS i comissions sempre per aparellar.
5. Gràfica de barres des de zero (totes iguals) i mesos buits «+0,00 € · −0,00 €».
6. Extracte a mà cada vegada (l'Héctor no té cap compte entrat a Bancs).
7. «Ajustos» (dies de cobrament / pagament) dins de cada llista.

## Proposta (fase 1, sense cost ni servidor)
Aparellar sol en importar quan hi ha un sol document possible («Fets sols» + Desfer); la previsió no compta el que ja és al banc; tipus de moviment
sense factura (Nòmines, Seguretat Social, Impostos, Comissions del banc, Préstec, Traspàs entre comptes, Provisió de fons d'un client) que s'aprenen pel
text del banc; «Cada mes pagues…» detectat del banc → pagaments fixos; un sol previst («D'aquí a 3 mesos» = banc + per cobrar − per pagar − fixos);
les xifres només a les rajoles; línia del saldo setmanal amb la ratlla del zero i «Pròxims moviments»; Ajustos de dies a Ajustos › Comptabilitat;
avís a l'Inici si l'extracte té més d'una setmana. Tots els perfils alhora.

## Connexió amb el banc (fase 2) · estudi del 22/12/2026
- PSD2, informació de comptes (només lectura) a través d'un proveïdor autoritzat (AISP); nosaltres no necessitem llicència. Consentiment de 180 dies
  (Reglament 2022/2360, des del 25/7/2023); lectura automàtica fins a 4 cops al dia; G3C no veu mai la contrasenya del banc.
- **GoCardless Bank Account Data (Nordigen): no accepta clients nous** des del juliol del 2025 (https://bankaccountdata.gocardless.com/new-signups-disabled).
- **Enable Banking** (FIN-FSA, Finlàndia), el primer per provar: CaixaBank, BBVA, Santander, Sabadell, Bankinter, Kutxabank, Unicaja
  (https://enablebanking.com/docs/markets/es/), Openbank i ING; preu a consultar (per comptes, amb mínim mensual); prova de franc amb comptes propis
  sense ús comercial; contracte + KYB; diu que no desa les dades.
- Ponto (Isabel, Bèlgica): quota per compte, es pot fer pagar a l'usuari. Wealthreader (Banco de España): 180 €/mes fins a 30 comptes, 590 € fins a 150.
  Tink, Yapily, Salt Edge: a mida. Plaid UE: gratis fins a 10 connexions.
- Holded ho inclou al pla (7,50 €/mes 1 banc, 14,50 € 5 bancs); Quipu també.
- PSR/PSD3 signats el 16/12/2026, aplicables cap a finals del 2028; FiDA a la llista de retirades (4/11/2026). Res canvia en 1–2 anys.
- Caldria: Edge Function nova amb la clau als secrets (només amb el sí de l'Héctor), «Connectar / Desconnectar», avís dels 180 dies, textos de Privadesa.
