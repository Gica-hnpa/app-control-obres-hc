// V87.257 · Projecte Supabase de l'app. La clau publicable es pot posar al codi:
// la seguretat la donen l'usuari/contrasenya i les regles (RLS) de la taula aco_kv.
export const CLOUD_URL = import.meta.env.VITE_CLOUD_URL || "https://bdjendguvbevyowghzfh.supabase.co";
export const CLOUD_KEY = import.meta.env.VITE_CLOUD_KEY || "sb_publishable_-cl67_lhiPrWZBkbwTFA-Q__8iLboS9";
// V87.295 · Google Calendar: identificador de client OAuth (tipus «Aplicació web») del projecte de Google Cloud de
// l'Héctor. És públic (no és cap secret). Buit = el botó «Connectar amb Google Calendar» no surt. Passos:
// docs/google-calendar.md.
export const GOOGLE_CLIENT_ID = "527236679901-vukljqm1410aufc4emdt5akvut63nslh.apps.googleusercontent.com";
// V87.733 · Google (Agenda ↔ Calendar i «Enviar» des del Gmail). El projecte de Google és en mode «Prova»: només hi poden donar permís els
// Gmail de la llista «Usuaris de prova» (console.cloud.google.com › Google Auth Platform › Públic). Amb un altre Gmail, Google deia «Accés
// bloquejat: … no ha completat el procés de verificació de Google» (Socoterm, 17/12/2026). Aquí van els comptes de l'app (usuari curt:
// «hector», «emp_socoterm»…) que hi poden connectar-se: el seu Gmail ha de ser usuari de prova. Els altres no veuen «Connectar amb Google
// Calendar» i «Enviar» els obre el Gmail o el correu de l'aparell amb el PDF. Un compte que ja s'hi ha connectat bé també hi pot (és usuari
// de prova). Quan Google hagi verificat l'app: GOOGLE_VERIFICAT = true (tothom).
export const GOOGLE_VERIFICAT = false;
export const GOOGLE_COMPTES = ["hector"];
