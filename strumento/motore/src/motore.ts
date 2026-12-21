/**
 * L'interfaccia del motore per chi presenta il gioco (§48.4): `vista` dice che cosa
 * mostrare, `agisci` risolve una scelta. Non disegna e non scrive niente: un gioco
 * testuale, un librogame o un gioco grafico usano le stesse due funzioni.
 */

import type { Condizione, Effetto, Esito, Fascia, Grado, Prova, Scelta, Scena, Spostamento } from "./tipi.ts";
import { componi, NOMI_GRADO, NOMI_GRADO_MINUSCOLI, riuscita, type Composizione, type Parte, type Ragione, type Riuscita } from "./quadro.ts";
import { fasciaDi, NOMI_FASCIA, tiraDueDadi } from "./dadi.ts";
import { condizioni } from "./condizioni.ts";
import {
  applica,
  aggiungiTraccia,
  avanza,
  cambiaPersona,
  capienza,
  ciSta,
  clona,
  complicazione,
  convinzioneCheChiude,
  coseQui,
  dim,
  doveSta,
  ferisci,
  ferisciCompagno,
  forzaPer,
  haCosa,
  luogoDi,
  momentoDi,
  nomeCosa,
  nomeFatto,
  nomeGrado,
  nomeInFrase,
  nomeOre,
  nomePersona,
  NOMI_GRAVITA,
  nomePersonaInFrase,
  maiuscola,
  nomeVisto,
  NOMI_LIVELLO,
  normalizza,
  occupati,
  passaStatoAnimo,
  posa,
  postiDi,
  prezzoPredefinito,
  proprietaAttive,
  quante,
  reagisci,
  righeStati,
  rompi,
  scenaDi,
  STATI_COSA,
  tacca,
  testoDi,
  testoNotizia,
  tradirebbe,
  usa,
  vale,
  valoreDi,
  type Evento,
  type Gioco,
  type Partita,
  type StatoNotizia,
} from "./stato.ts";

// ---------------------------------------------------------------------------
// Il quadro (§21)
// ---------------------------------------------------------------------------

export interface Quadro {
  azione: string;
  /** Chi fa la prova: il personaggio, oppure un compagno (§33). */
  chi?: string;
  capacita: string;
  ambito: string;
  livello: string;
  puoi: { aperta: boolean; righe: string[]; richiede?: string };
  riesci: Riuscita & { sogliaNome: string };
  costo: Composizione;
  /** Il grado di esposizione, per comodità: è `costo.grado`. */
  grado: Grado;
  /**
   * `mortale` dice se la prova può costare la vita (§38, controllo 4 del §47): un gioco lo usa per
   * segnalarla, senza cercarlo nelle parole della posta, che lo dice a chi legge.
   */
  dopo: { pieno: string; riesci: string; quasi: string[]; nonRiesci: string; posta: string; mortale: boolean; persone: string[] };
  /** Un nuovo tentativo costa un'ora (§22). */
  ritento: boolean;
  unColpoSolo: boolean;
}

export interface VistaScelta {
  id: string;
  testo: string;
  tipo: "vai" | "prova" | "riprova" | "difesa" | "finestra" | "parlare" | "andarsene" | "quasi" | "ripensa" | "deduci" | "combina" | "prendi" | "posto" | "chiedi";
  disponibile: boolean;
  richiede?: string;
  /** Perché è chiusa: un requisito, una convinzione, la forza, una ferita, la difficoltà. */
  chiusaDa?: "requisito" | "convinzione" | "forza" | "ferita" | "difficile" | "usata";
  ripiego?: boolean;
  quadro?: Quadro;
  /** Per le possibilità del Quasi, e per le cose da prendere: che cosa costa sceglierla. */
  costa?: string;
  /** Le stesse prove con un compagno: con il suo aiuto, oppure fatte da lui (§33). */
  varianti?: VistaScelta[];
  /** Per le strade della mappa: il luogo dove porta, perché un gioco grafico lo indichi sulla sua mappa (§11.5, §48.4). */
  luogo?: string;
  /** Uno snodo (§15.5): una scelta senza ritorno. Il gioco lo dice prima che la si prenda. */
  snodo?: boolean;
  /** Per le domande (§31): a chi, e di che cosa. Un gioco grafico le mette sulla persona. */
  persona?: string;
  argomento?: string;
  /** Per «Ci riprovo» (§22): la scelta che si ritenta, perché un gioco grafico la metta sullo stesso punto. */
  ripete?: string;
}

/**
 * La memoria della storia in id e numeri, per un gioco che disegna, anima, suona o doppia
 * (§48.4). `scena` e `stato` dicono le cose a parole, pronte da scrivere a schermo; la
 * memoria dice le stesse cose con gli id dei dati e con i numeri. Un gioco legge qui ciò
 * che gli serve per mettere in scena: non apre la partita, che è del motore e può cambiare
 * forma da una versione all'altra, e non ricava mai i dati dalle parole.
 */
export interface Memoria {
  /** La scena, il suo luogo e la zona del luogo: gli id dei dati. */
  scena: string;
  luogo: string;
  zona: string;
  /** Le ore passate dall'inizio della partita. */
  ora: number;
  /** Il momento del giorno (id) e da quante ore è cominciato: 0 nella sua prima ora. */
  momento: string;
  oraNelMomento: number;
  /** Il seme dei dadi: con lo stesso seme e le stesse scelte, gli stessi tiri. */
  seme: number;
  /** I fatti veri, per id (le parole chiave della storia). */
  fatti: Record<string, true>;
  /** Le cose che porti, per id, e quante. */
  cose: Record<string, number>;
  /** Le notizie che hai, per id. */
  notizie: Record<string, StatoNotizia>;
  /** Le convinzioni che hai ancora, per id. */
  convinzioni: Record<string, "salda" | "in dubbio">;
  /** I tratti che hai, per id. */
  tratti: string[];
  /** Il livello di ogni capacità, da 0 (Inesperto) a 3 (Maestro) (§39). */
  livelli: Record<string, number>;
  /** Le protezioni che porti e il loro stato: 0 intatta, 1 rovinata, 2 rotta (§36). */
  protezioni: Record<string, 0 | 1 | 2>;
  /** Le persone della storia che hai incontrato: quanto le conosci (0, 1, 2) e il legame, dimensione per dimensione (§29). */
  persone: Record<string, { livello: 0 | 1 | 2; legame: Record<string, number> }>;
  /** I compagni che viaggiano con te, per id (§33). */
  compagni: Record<string, true>;
  /** Chi c'è nella scena adesso, per la sua routine (§11.6): le persone da mettere nella stanza. */
  presenti: string[];
  /** Ogni stato del mondo della storia, anche quelli al valore iniziale, con le ore che restano a chi scade (§11.4). */
  mondo: Record<string, { valore: string; ore?: number }>;
  /** Ogni scadenza: le caselle piene e quante sono in tutto (§15). */
  scadenze: Record<string, { fatte: number; su: number }>;
  /** La Traccia di ogni zona dell'ambientazione, 0 dove nessuno ti ha notato (§37). */
  traccia: Record<string, number>;
  /** Lo stadio di ogni logorio, da 1 (§34). */
  logorio: Record<string, number>;
  /** Gli stati d'animo che hai, per id (§35). */
  statiAnimo: string[];
  /** Le ferite: il nome, la gravità (`light`, `serious`, `mortal`) e l'ambito che toccano (§36). */
  ferite: Array<{ nome: string; gravita: "light" | "serious" | "mortal"; ambito: string }>;
  /** Le bugie dette, per id: ci crede ancora, oppure l'ha scoperta (§31.2). */
  bugie: Record<string, "creduta" | "scoperta">;
}

export interface Vista {
  scena: { id: string; titolo: string; testo: string; luogo: string; momento: string; presentazione?: Record<string, string> };
  stato: {
    ora: number;
    momento: string;
    scadenze: string[];
    logorio: string[];
    ferite: string[];
    statiAnimo: string[];
    tracciaQui: number;
    /** Le proprietà che valgono qui, adesso: «Buio», «Freddo». */
    qui: string[];
    /** Gli stati del mondo diversi dal solito: «Il porto: in allarme, ancora quattro ore». */
    mondo: string[];
    cose: Array<{ id: string; nome: string; quante: number; posti: number; stato?: string }>;
    /** I posti occupati e quelli che hai (§7.3), se l'ambientazione li conta. */
    posti?: { occupati: number; capienza: number };
    parole: string[];
    notizie: Array<{ id: string; testo: string; stato: StatoNotizia; contrasto: string[] }>;
    convinzioni: Array<{ id: string; testo: string; inDubbio: boolean }>;
    tratti: Array<{ id: string; nome: string; effetti: string; origine: string }>;
    persone: Array<{ id: string; nome: string; parole: string }>;
    /** Chi c'è qui, adesso, per la sua routine (§11.6). I compagni stanno in `compagni`. */
    presenti: Array<{ id: string; nome: string; parole: string }>;
    compagni: Array<{ id: string; nome: string; capacita: string[]; tratti: string[]; ferite: string[]; cose: string[] }>;
    /** Le bugie che hai detto (§31): «Il nostromo crede che ti manda Grimani», o che l'ha scoperta. */
    bugie: string[];
    capacita: string[];
    protezioni: string[];
  };
  /** La stessa partita in id e numeri, per mettere in scena: vedi `Memoria`. */
  memoria: Memoria;
  /** Il confronto in corso (§32): `avversario` e `copertura` a parole, `avversarioId` e `grado` (0, 1, 2) come dati. */
  confronto?: { avversario: string; avversarioId: string; natura: string; copertura: string; grado: Grado; finestra: boolean; inDifesa: boolean };
  /** Una prova finita nel Quasi, una convinzione su cui si sta ripensando, una cosa per cui non hai posto: le scelte sono quelle. */
  sospeso?: {
    tipo: "quasi" | "ripensa" | "posto";
    testo: string;
    /** Per il Quasi: la scelta che ci è finita, a parole e come id, e il grado della prova. */
    prova?: { scena: string; scelta: string; azione: string; grado: Grado };
  };
  scelte: VistaScelta[];
  finale?: "vittoria" | "sconfitta" | "morte";
}

const TIPO_SOGLIA: Record<number, string> = { 4: "Sotto Facile", 6: "Facile", 8: "Impegnativa", 10: "Ardua", 12: "Estrema", 14: "Oltre Estrema" };

function voceDi(g: Gioco, id: string) {
  const s = g.amb.catalog.find((x) => x.id === id);
  if (!s) throw new Error(`Voce non in catalogo: ${id}`);
  return s;
}

function capDi(g: Gioco, id: string) {
  const c = g.amb.skills.find((x) => x.id === id);
  if (!c) throw new Error(`Capacità inesistente: ${id}`);
  return c;
}

function parteDi(c: Condizione): Parte {
  if ("clue" in c) return "notizia";
  if ("trait" in c) return "tratto";
  if ("item" in c || "itemProperty" in c) return "cosa";
  if ("person" in c || "know" in c) return "legame";
  if ("mood" in c) return "stato d'animo";
  if ("all" in c && c.all.length) return parteDi(c.all[0]);
  return "scena";
}

function applicabile(g: Gioco, p: Partita, s: Spostamento, capacita: string, generi: string[]): boolean {
  const perGenere = s.kinds?.some((x) => generi.includes(x)) ?? false;
  const perCapacita = s.skills?.includes(capacita) ?? false;
  if (!perGenere && !perCapacita) return false;
  return !s.if || vale(g, p, s.if);
}

function preparazioniAttive(g: Gioco, p: Partita): string[] {
  const luogo = luogoDi(g, p).id;
  const attive = new Set<string>();
  for (const x of p.preparazioni) if (!x.luogo || x.luogo === luogo) attive.add(x.id);
  for (const def of g.amb.preparations) if (def.duration === "item" && def.item && usa(g, p, def.item)) attive.add(def.id);
  return [...attive];
}

/** Gli attrezzi che aiutano questa prova, in ordine (§7). Una cosa che non hai riconosciuto non aiuta. */
function attrezzi(g: Gioco, p: Partita, capacita: string, generi: string[]): string[] {
  return g.storia.items
    .filter((o) => o.tool && usa(g, p, o.id))
    .filter((o) => o.tool!.skills?.includes(capacita) || o.tool!.kinds?.some((x) => generi.includes(x)))
    .map((o) => o.id);
}

/** Chi può aiutare: si fida di te almeno 2, oppure ti deve un favore (§30.3). */
export function puoAiutare(p: Partita, persona: string): boolean {
  return dim(p, persona, "trust") >= 2 || dim(p, persona, "debt") > 0;
}

/** Una ferita che impedisce la capacità (§36), a te o al compagno che agisce. */
function impedimento(g: Gioco, p: Partita, capacitaId: string, attore?: string): string | undefined {
  const cap = capDi(g, capacitaId);
  const ferite = attore ? p.compagni[attore]?.ferite ?? [] : p.ferite;
  const grave = ferite.find((f) => f.gravita === "serious" && f.ambito === cap.domain);
  if (grave) return `${grave.nome} ${attore ? "glielo" : "te lo"} impedisce`;
  if (ferite.some((f) => f.gravita === "mortal") && !g.amb.wounds.mortalOnlyDomains.includes(cap.domain)) return `una ferita mortale ${attore ? "glielo" : "te lo"} impedisce`;
  return undefined;
}

function femminile(g: Gioco, id: string): boolean {
  return !!g.storia.people.find((x) => x.id === id)?.feminine;
}

/** Il livello a parole, accordato: «Esperta» per una compagna. */
function nomeLivello(g: Gioco, livello: number, attore?: string): string {
  const n = NOMI_LIVELLO[livello];
  return attore && femminile(g, attore) ? n.replace(/o$/, "a") : n;
}

/**
 * La partita vista da chi agisce: se è un compagno, contano i suoi tratti, le sue
 * ferite e nessuno stato d'animo del personaggio. Il resto (luogo, cose, Traccia) è lo stesso.
 */
function vistaDi(g: Gioco, p: Partita, attore?: string): Partita {
  if (!attore) return p;
  const def = g.storia.people.find((x) => x.id === attore)?.companion;
  return { ...p, tratti: Object.fromEntries((def?.traits ?? []).map((t) => [t, ""])), ferite: p.compagni[attore]?.ferite ?? [], statiAnimo: [] };
}

/** Il livello di un compagno in una capacità; 0 se non la conosce. */
function livelloCompagno(g: Gioco, id: string, capacita: string): number {
  return g.storia.people.find((x) => x.id === id)?.companion?.skills[capacita] ?? 0;
}

export interface SpecProva {
  azione: string;
  capacita: string;
  soglia: string;
  righe?: Prova["lines"];
  sposta?: Prova["shifts"];
  persona?: string;
  aiuto?: string;
  posta: string;
  /** Se la prova può costare la vita; senza, lo si ricava dalla prova (`provaUccide`). */
  mortale?: boolean;
  unColpoSolo?: boolean;
  chiave: string;
  prova?: Prova;
  /** Il grado da cui partire invece di calcolarlo: la difesa usa quello dell'ultima azione. */
  gradoFisso?: { testo: string; grado: Grado };
  /** Un compagno che fa la prova al posto tuo. */
  attore?: string;
  /** Un compagno che ti aiuta. */
  aiutoCompagno?: string;
  /** Per le prove senza `check`, come parlare in un confronto: dove porta e che cosa cambia se riesci (§30.1). */
  esitoRiesci?: Esito;
}

/** Il quadro di una prova nello stato attuale: le quattro domande (§17–20). */
export function quadroProva(g: Gioco, p0: Partita, spec: SpecProva): Quadro {
  const p = vistaDi(g, p0, spec.attore);
  const cap = capDi(g, spec.capacita);
  const voce = voceDi(g, spec.soglia);
  const generi = voce.kinds ?? [];
  const scena = scenaDi(g, p.scena);
  const luogo = luogoDi(g, p);
  const mom = momentoDi(g, p);
  const props = proprietaAttive(g, p);

  // --- Puoi farlo?
  const puoiRighe: string[] = [];
  let richiede: string | undefined;
  if (voce.needs) {
    const ok = voce.needs.any.find((c) => vale(g, p, c));
    if (ok) puoiRighe.push(`${voce.needs.text.split(":")[0]}: ce l'hai`);
    else richiede = voce.needs.text;
  }
  for (const pa of props) {
    for (const sv of pa.def.needs ?? []) {
      if (!sv.kinds.some((x) => generi.includes(x))) continue;
      if (vale(g, p, sv.if)) puoiRighe.push(`${pa.def.name}: ${sv.text.replace(/^serve /, "hai ")}`);
      else richiede ??= sv.text;
    }
  }
  if (spec.aiuto && !puoAiutare(p, spec.aiuto)) richiede ??= `che ${nomePersona(g, spec.aiuto)} si fidi di te, o ti debba un favore`;

  // --- Ci riesci?
  const giu: Ragione[] = [];
  const su: Ragione[] = [];
  const note: string[] = [];
  const metti = (scatti: -1 | 1, r: Ragione) => (scatti < 0 ? giu : su).push(r);
  for (const s of voce.shifts ?? []) if (vale(g, p, s.if)) metti(s.steps, { testo: s.text, parte: parteDi(s.if) });
  for (const id of Object.keys(p.tratti)) {
    const t = g.amb.traits.find((x) => x.id === id);
    for (const s of t?.shifts ?? []) if (applicabile(g, p, s, cap.id, generi)) metti(s.steps, { testo: s.text, parte: "tratto" });
  }
  for (const pa of props) {
    for (const s of pa.def.shifts ?? []) {
      if (!applicabile(g, p, s, cap.id, generi)) continue;
      if (pa.annullata) note.push(pa.annullata);
      else metti(s.steps, { testo: s.text, parte: "proprieta" });
    }
  }
  if (spec.persona) {
    const nome = nomePersona(g, spec.persona);
    if (g.amb.socialSkills.trust.includes(cap.id)) {
      if (dim(p, spec.persona, "trust") >= 2) giu.push({ testo: `${nome} si fida di te`, parte: "legame" });
      if (dim(p, spec.persona, "grudge") >= 2) su.push({ testo: `${nome} ce l'ha con te`, parte: "legame" });
    }
    if (g.amb.socialSkills.fear.includes(cap.id) && dim(p, spec.persona, "fear") >= 2) giu.push({ testo: `${nome} ha paura di te`, parte: "legame" });
  }
  for (const st of p.statiAnimo) {
    const def = g.amb.moods.find((x) => x.id === st.id);
    for (const s of def?.shifts ?? []) if (applicabile(g, p, s, cap.id, generi)) metti(s.steps, { testo: s.text, parte: "stato d'animo" });
  }
  for (const s of spec.sposta ?? []) metti(s.steps, { testo: s.text, parte: "scena" });

  const spinte: Ragione[] = attrezzi(g, p, cap.id, generi).map((id) => ({ testo: `${nomeCosa(g, id).toLowerCase()}: ${g.storia.items.find((o) => o.id === id)!.tool!.text}`, parte: "cosa" as const }));
  if (spec.aiuto && puoAiutare(p, spec.aiuto)) spinte.push({ testo: `${nomePersona(g, spec.aiuto)} ti aiuta`, parte: "aiuto" });
  if (spec.aiutoCompagno) {
    if (puoAiutare(p, spec.aiutoCompagno)) spinte.push({ testo: `${nomePersona(g, spec.aiutoCompagno)} ti aiuta`, parte: "aiuto" });
    else richiede ??= `che ${nomePersona(g, spec.aiutoCompagno)} si fidi di te, o ti debba un favore`;
  }

  const penalita: Ragione[] = [];
  for (const f of p.ferite) if (f.gravita === "light" && f.ambito === cap.domain) penalita.push({ testo: `${f.nome}`, parte: "ferita" });
  for (const l of g.amb.strains) if (p.logorio[l.id]?.stadio === 3) penalita.push({ testo: `${l.name.toLowerCase()}: ${l.stages[2]}`, parte: "logorio" });
  for (const st of p.statiAnimo) {
    const def = g.amb.moods.find((x) => x.id === st.id);
    const pen = def?.penalty;
    if (pen && (pen.skills?.includes(cap.id) || pen.domains?.includes(cap.domain))) penalita.push({ testo: pen.text, parte: "stato d'animo" });
  }

  const livello = spec.attore ? livelloCompagno(g, spec.attore, cap.id) : p.livelli[cap.id] ?? 0;
  const chi = spec.attore ? `${nomePersona(g, spec.attore)} è` : "sei";
  const ris = riuscita({ testo: `${TIPO_SOGLIA[voce.threshold]}: ${voce.item}`, soglia: voce.threshold }, giu, su, { testo: `${chi} ${nomeLivello(g, livello, spec.attore)} in ${cap.name}`, valore: livello }, spinte, penalita);
  for (const n of note) ris.righe.push({ tipo: "nota", testo: n, valore: 0, mostra: "", conta: false });
  if (ris.troppoDifficile) richiede ??= "troppo difficile per te adesso";

  // --- Quanto ti costa?
  let costo: Composizione;
  if (spec.gradoFisso) costo = componi({ testo: spec.gradoFisso.testo, valore: spec.gradoFisso.grado }, [], 0);
  else {
    const ctx = { ambito: cap.domain, tag: scena.tags ?? [] };
    const ambiente: Array<{ tipo: "ambiente"; testo: string; valore: number }> = [];
    const causa = (pa: (typeof props)[number]) => {
      const c = pa.def.reasons[cap.domain] ?? pa.def.name;
      return pa.frase ? `${pa.frase}: ${c}` : c;
    };
    for (const pa of props.filter((x) => x.da !== "momento")) if (!pa.annullata) ambiente.push({ tipo: "ambiente", testo: causa(pa), valore: pa.def.values[cap.domain] ?? 0 });
    for (const r of luogo.lines ?? []) if (r.domain === cap.domain) ambiente.push({ tipo: "ambiente", testo: r.text, valore: r.value });
    for (const r of righeStati(g, p)) if (r.domain === cap.domain) ambiente.push({ tipo: "ambiente", testo: r.text, valore: r.value });
    for (const pa of props.filter((x) => x.da === "momento")) if (!pa.annullata) ambiente.push({ tipo: "ambiente", testo: pa.def.reasons[cap.domain] ?? pa.def.name, valore: pa.def.values[cap.domain] ?? 0 });
    for (const r of mom.lines ?? []) if (r.domain === cap.domain) ambiente.push({ tipo: "ambiente", testo: r.text, valore: r.value });
    costo = componi({ testo: cap.reason, valore: cap.base }, [
      ...ambiente,
      ...(spec.righe ?? []).map((r) => ({ tipo: "scena" as const, testo: r.text, valore: r.value })),
      ...g.amb.aggravators.filter((a) => vale(g, p, a.when, ctx)).map((a) => ({ tipo: "aggravante" as const, testo: a.text, valore: 1 })),
      ...preparazioniAttive(g, p).map((id) => ({ tipo: "preparazione" as const, testo: g.amb.preparations.find((x) => x.id === id)!.text, valore: -1 })),
    ], cap.floor);
  }
  const grado = costo.grado;

  // --- Che cosa cambia dopo?
  const pr = spec.prova;
  const ottieni = pr ? pr.gain ?? scenaDi(g, pr.success.goTo).title.toLowerCase() : "ciò che volevi";
  const quasi: string[] = [];
  if (grado < 2) quasi.push("tutto, e paghi il prezzo");
  else quasi.push("tutto, e il rovescio lo stesso");
  const meta = pr ? testoMeta(g, scena, pr) : undefined;
  if (meta) quasi.push(`la metà: ${meta}`);
  quasi.push("lasci perdere, e scopri qualcosa sull'ostacolo");
  const persone: string[] = [];
  for (const x of [spec.aiuto, spec.aiutoCompagno]) if (x && puoAiutare(p, x)) persone.push(dim(p, x, "debt") > 0 ? `${nomePersona(g, x)} non ti dovrà più un favore` : `dovrai un favore a ${nomePersona(g, x)}`);
  if (spec.attore) persone.push(`se va male, ci va di mezzo ${nomePersona(g, spec.attore)}`);
  persone.push(...ricordi(g, p0, spec, grado));
  const nonRiesci = ["scopri qualcosa sull'ostacolo", grado === 1 ? "e la scena si complica" : grado === 2 ? "e arriva il rovescio" : ""].filter(Boolean).join(", ");

  return {
    azione: spec.azione,
    chi: spec.attore,
    capacita: cap.name,
    ambito: cap.domain,
    livello: nomeLivello(g, livello, spec.attore),
    puoi: { aperta: !richiede, righe: puoiRighe, richiede },
    riesci: { ...ris, sogliaNome: TIPO_SOGLIA[ris.soglia] ?? String(ris.soglia) },
    costo,
    grado,
    dopo: {
      pieno: pr?.bonus?.text ?? "qualcosa in più",
      riesci: ottieni,
      quasi,
      nonRiesci,
      posta: spec.posta || (grado === 0 ? "Se va male: niente di peggio che non riuscire." : ""),
      mortale: spec.mortale ?? (pr ? provaUccide(pr, (id) => g.scene.get(id)) : false),
      persone,
    },
    ritento: (p.tentativi[spec.chiave] ?? 0) > 0,
    unColpoSolo: !!spec.unColpoSolo,
  };
}

/**
 * Il ricordo nel quadro (§30.1): chi reagirà a ciò che fai. Per il Riesci e per il Non riesci
 * il motore prova l'esito su una copia della partita, con gli effetti, la scena di arrivo e la
 * Traccia che il grado lascia (§28.6), e guarda quali reazioni scatterebbero (§30.2).
 * «Se riesci, Bressan lo saprà»; chi è lì, invece, «se lo ricorderà».
 */
function ricordi(g: Gioco, p: Partita, spec: SpecProva, grado: Grado): string[] {
  const zona = luogoDi(g, p).zone;
  const attese = g.storia.people.flatMap((x) => (x.reactions ?? []).filter((r) => !p.reazioniFatte[`${x.id}:${r.id}`] && !vale(g, p, r.if)).map((r) => ({ id: x.id, se: r.if, legge: lette(r.if, zona) })));
  if (!attese.length) return bugieDette(g, p, spec);
  const chi = (esito: Esito | undefined, altri: Effetto[]): Set<string> => {
    if (!esito) return new Set();
    const effetti = [...(esito.effects ?? []), ...altri, ...(scenaDi(g, esito.goTo).onEnter ?? [])];
    const tocca = toccate(effetti, zona, grado >= 1);
    // La copia della partita si fa solo se l'esito tocca qualcosa che una reazione legge.
    const forse = attese.filter((a) => tocca.has("*") || [...a.legge].some((k) => tocca.has(k)));
    if (!forse.length) return new Set();
    const q = clona(p);
    applica(g, q, effetti, []);
    if (grado >= 1) aggiungiTraccia(g, q, zona, 1, []);
    return new Set(forse.filter((a) => vale(g, q, a.se)).map((a) => a.id));
  };
  const pr = spec.prova;
  const riesci = chi(pr?.success ?? spec.esitoRiesci, grado === 2 ? pr?.price?.effects ?? [] : []);
  const non = pr ? (grado === 2 ? chi(pr.reversal, []) : chi(pr.failure, [])) : new Set<string>();
  const righe = [...new Set([...riesci, ...non])].map((id) => {
    const quando = riesci.has(id) && non.has(id) ? "comunque vada" : riesci.has(id) ? "se riesci" : "se non riesci";
    const qui = spec.persona === id || doveSta(g, p, id) === p.scena;
    return `${quando}, ${nomePersonaInFrase(g, id)} ${qui ? "se lo ricorderà" : "lo saprà"}`;
  });
  return [...righe, ...bugieDette(g, p, spec)];
}

/** Le bugie che una prova fa credere, se riesci (§31): «se riesci, il nostromo crederà che ti manda Grimani». */
function bugieDette(g: Gioco, p: Partita, spec: SpecProva): string[] {
  const out: string[] = [];
  for (const e of (spec.prova?.success ?? spec.esitoRiesci)?.effects ?? []) {
    if (!("lie" in e) || p.bugie[e.lie]) continue;
    const b = (g.storia.lies ?? []).find((x) => x.id === e.lie);
    if (b) out.push(`se riesci, ${nomePersonaInFrase(g, b.person)} crederà ${b.text}`);
  }
  return out;
}

/** Ciò che una condizione legge: «fatto:x» e «traccia:zona» per nome, il resto per genere. */
function lette(c: Condizione, zona: string): Set<string> {
  const out = new Set<string>();
  for (const x of condizioni(c)) {
    if ("all" in x || "any" in x || "not" in x) continue;
    if ("fact" in x) out.add(`fatto:${x.fact}`);
    else if ("notFact" in x) out.add(`fatto:${x.notFact}`);
    else if ("trace" in x) out.add(`traccia:${x.trace}`);
    else if ("traceHere" in x) out.add(`traccia:${zona}`);
    else out.add(Object.keys(x)[0]);
  }
  return out;
}

/** I generi di condizione che ogni effetto può cambiare. Un effetto che manca qui li tocca tutti. */
const TOCCA: Record<string, string[]> = {
  misura: ["misura"], cosa: ["cosa", "cosaProprieta"], rompi: ["cosa", "cosaProprieta"], trova: ["cosa"], riconosci: ["cosa"],
  notizia: ["notizia", "nonNotizia"], verifica: ["notizia", "nonNotizia"], convinzione: ["convinzione"], togliConvinzione: ["convinzione"],
  tratto: ["tratto", "trattoCompagno"], togliTratto: ["tratto", "trattoCompagno"], persona: ["persona", "tradisce"], conosci: ["conosci"],
  compagno: ["compagno", "qui", "trattoCompagno"], congeda: ["compagno", "qui", "trattoCompagno"], statoAnimo: ["statoAnimo"], passaStatoAnimo: ["statoAnimo"],
  logorio: ["logorio", "logorioSuAmbito"], rimedio: ["logorio", "logorioSuAmbito"], ferita: ["ferita"], cura: ["ferita"],
  filo: ["filo"], scadenza: ["scadenza"], stato: ["stato", "proprieta"], bugia: ["bugia", "bugiaScoperta"], preparazione: [], tacca: [], tempo: [],
};

/** Ciò che degli effetti, e la Traccia che il grado lascia, possono cambiare, detto come in `lette`. */
function toccate(effetti: Effetto[], zona: string, traccia: boolean): Set<string> {
  const out = new Set<string>(traccia ? [`traccia:${zona}`] : []);
  for (const e of effetti) {
    if ("fact" in e) out.add(`fatto:${e.fact}`);
    else if ("removeFact" in e) out.add(`fatto:${e.removeFact}`);
    else if ("trace" in e) out.add(`traccia:${e.trace === "qui" ? zona : e.trace}`);
    else {
      const generi = TOCCA[Object.keys(e)[0]];
      if (generi) for (const k of generi) out.add(k);
      else out.add("*");
    }
  }
  return out;
}

function testoMeta(g: Gioco, scena: Scena, pr: Prova): string | undefined {
  if (!pr.half) return undefined;
  if ("fallback" in pr.half) {
    const r = (scena.choices ?? []).find((s) => s.id === (pr.half as { fallback: string }).fallback);
    return r ? scenaDi(g, r.goTo ?? scena.id).title.toLowerCase() : undefined;
  }
  return pr.half.text;
}

// ---------------------------------------------------------------------------
// Le scelte che si esauriscono (§15.6)
// ---------------------------------------------------------------------------

/**
 * Una scena di solo resoconto: racconta che cosa hai ottenuto e ti rimanda indietro. Una scena con delle cose da prendere è un luogo, e ci si torna.
 * Le strade della mappa non contano: sono il modo di andarsene, come l'unica scelta scritta di un resoconto (§11.5).
 */
function resoconto(sc: Scena): boolean {
  const scritte = (sc.choices ?? []).filter((x) => !x.route);
  return !sc.ending && !sc.confrontation && !sc.items?.length && scritte.length <= 1 && !scritte.some((x) => x.check);
}

function guadagni(g: Gioco, scena: Scena, s: Scelta): Effetto[] {
  const e: Effetto[] = [...(s.effects ?? [])];
  const dest = s.check ? s.check.success.goTo : s.goTo;
  // Conta ciò che dà la scena di arrivo solo se è un resoconto: un luogo o un ostacolo non si esauriscono.
  if (dest && dest !== scena.id && resoconto(scenaDi(g, dest))) e.push(...(scenaDi(g, dest).onEnter ?? []));
  if (s.check) e.push(...(s.check.success.effects ?? []));
  return e.filter((x) => "clue" in x || "verify" in x || "fact" in x || "preparation" in x || "belief" in x || "trait" in x || ("item" in x && x.amount > 0 && !g.storia.items.find((o) => o.id === x.item)?.supply));
}

function giaTuo(g: Gioco, p: Partita, e: Effetto): boolean {
  if ("clue" in e) return !!p.notizie[e.clue];
  if ("verify" in e) return p.notizie[e.verify] === "verificata" || p.notizie[e.verify] === "smentita";
  if ("fact" in e) return !!p.fatti[e.fact];
  if ("preparation" in e) return preparazioniAttive(g, p).includes(e.preparation);
  if ("belief" in e) return !!p.convinzioni[e.belief];
  if ("trait" in e) return e.trait in p.tratti;
  if ("item" in e) return quante(p, e.item) > 0;
  return false;
}

export function esaurita(g: Gioco, p: Partita, scena: Scena, s: Scelta): boolean {
  if (s.always) return false;
  const gg = guadagni(g, scena, s);
  return gg.length > 0 && gg.every((e) => giaTuo(g, p, e));
}

// ---------------------------------------------------------------------------
// Vista
// ---------------------------------------------------------------------------

function specDi(scena: Scena, s: Scelta, modo?: string): SpecProva {
  const pr = s.check!;
  const [tipo, chi] = (modo ?? "").split(":");
  return {
    azione: s.text,
    capacita: pr.skill,
    soglia: pr.threshold,
    righe: pr.lines,
    sposta: pr.shifts,
    persona: pr.person,
    aiuto: pr.helper,
    posta: pr.stake,
    unColpoSolo: pr.oneShot,
    chiave: `${scena.id}:${s.id}`,
    prova: pr,
    attore: tipo === "fa" ? chi : undefined,
    aiutoCompagno: tipo === "aiuto" ? chi : undefined,
  };
}

/** Le varianti di una prova con i compagni presenti: con il loro aiuto, o fatta da loro (§33). */
function varianti(g: Gioco, p: Partita, scena: Scena, s: Scelta): VistaScelta[] {
  const out: VistaScelta[] = [];
  const pr = s.check!;
  for (const id of Object.keys(p.compagni ?? {})) {
    const liv = livelloCompagno(g, id, pr.skill);
    if (liv < 1) continue; // un compagno aiuta o agisce solo in ciò che sa fare
    const nome = nomePersona(g, id);
    for (const modo of [`aiuto:${id}`, `fa:${id}`]) {
      const spec = specDi(scena, s, modo);
      const attore = spec.attore;
      const pa = vistaDi(g, p, attore);
      const aperta = !s.requires || vale(g, pa, s.requires);
      const quadro = quadroProva(g, p, spec);
      const imp = impedimento(g, p, pr.skill, attore);
      const richiede = !aperta ? s.requiresText : imp ?? (!quadro.puoi.aperta ? quadro.puoi.richiede : undefined);
      const testo = attore ? `Lascio fare a ${nome}: «${s.text}»` : `${s.text}, con l'aiuto di ${nome}`;
      out.push({ id: `${s.id}@${modo}`, testo, tipo: "prova", disponibile: !richiede && !p.usate[`${scena.id}:${s.id}`], richiede, quadro, ...(s.noReturn ? { snodo: true } : {}) });
    }
  }
  return out;
}

function sceltaNormale(g: Gioco, p: Partita, scena: Scena, s: Scelta): VistaScelta | null {
  const chiave = `${scena.id}:${s.id}`;
  if (p.usate[chiave] && s.onceOnly) return null;
  if (esaurita(g, p, scena, s)) return null;
  const aperta = !s.requires || vale(g, p, s.requires);
  const conv = aperta ? undefined : convinzioneCheChiude(g, p, s.requires);
  if (!aperta && s.hideIfClosed && !conv) return null;
  const chiusa = (richiede: string | undefined, chiusaDa: VistaScelta["chiusaDa"]) => ({ richiede, chiusaDa });
  const perRequisito = !aperta ? (conv ? chiusa(`è contro ciò che credi: «${conv}»`, "convinzione") : chiusa(s.requiresText, "requisito")) : undefined;
  if (s.check) {
    if (p.usate[chiave]) return { id: s.id, testo: s.text, tipo: "prova", disponibile: false, richiede: "l'hai già tentata: si poteva fare una volta sola", chiusaDa: "usata" };
    const imp = impedimento(g, p, s.check.skill);
    const quadro = quadroProva(g, p, specDi(scena, s));
    const altro = perRequisito ?? (imp ? chiusa(imp, "ferita") : !quadro.puoi.aperta ? chiusa(quadro.puoi.richiede, quadro.riesci.troppoDifficile ? "difficile" : "forza") : undefined);
    const v = varianti(g, p, scena, s);
    return { id: s.id, testo: s.text, tipo: "prova", disponibile: !altro, ...(altro ?? {}), quadro, ...(v.length ? { varianti: v } : {}), ...(s.noReturn ? { snodo: true } : {}) };
  }
  if (s.route) {
    // Una strada della mappa: ci «torni» se ci sei già stato (§11.5).
    const testo = p.visitati?.[s.route.place] ? s.route.backText : s.route.goText;
    return { id: s.id, testo, tipo: "vai", disponibile: aperta, ...(perRequisito ?? {}), luogo: s.route.place };
  }
  return { id: s.id, testo: s.text, tipo: "vai", disponibile: aperta, ...(perRequisito ?? {}), ripiego: s.fallback, ...(s.noReturn ? { snodo: true } : {}) };
}

/**
 * Una prova può uccidere se uno dei suoi esiti porta a un finale di morte, o dà una ferita
 * mortale o la morte (§38). La stessa regola vale per il controllo 4 e per il quadro.
 */
export function provaUccide(pr: Prova, scena: (id: string) => Scena | undefined): boolean {
  return [pr.success, pr.failure, ...(pr.reversal ? [pr.reversal] : [])].some(
    (e) => scena(e.goTo)?.ending?.kind === "death" || (e.effects ?? []).some((x) => "wound" in x && (x.wound.severity === "mortal" || x.wound.severity === "death")),
  );
}

/** Se l'arma di un avversario, a quel grado, può uccidere (§38). */
function armaUccide(g: Gioco, avvId: string, grado: Grado): boolean {
  const avv = g.amb.opponents.find((a) => a.id === avvId)!;
  const arma = avv.danger.weapon ? g.amb.weapons.find((a) => a.id === avv.danger.weapon) : undefined;
  if (!arma || grado === 0) return false;
  return (grado === 1 ? arma.inSight : arma.inTheOpen) === "death";
}

function postaAvversario(g: Gioco, avvId: string, grado: Grado): string {
  const avv = g.amb.opponents.find((a) => a.id === avvId)!;
  if (avv.danger.weapon) {
    const arma = g.amb.weapons.find((a) => a.id === avv.danger.weapon)!;
    if (grado === 0) return `Al coperto: ${arma.name} non ti raggiunge.`;
    const gr = grado === 1 ? arma.inSight : arma.inTheOpen;
    return `Se ti colpisce: ${gr === "death" ? "la vita" : `ferita ${NOMI_GRAVITA[gr]}`} (${arma.name}).`;
  }
  return grado === 2 ? `Se va male: ${avv.danger.social}.` : "Se va male: si chiude di più.";
}

const PAROLE: Record<string, string[]> = {
  trust: ["non si fida di te", "ti ascolta", "si fida di te", "si fiderebbe di te a occhi chiusi"],
  fear: ["", "ha un po' paura di te", "ha paura di te", "è terrorizzato da te"],
  affection: ["", "ti è affezionato", "ti vuole bene", "rischierebbe per te"],
  grudge: ["", "ce l'ha un po' con te", "ce l'ha con te", "ti odia"],
};

/** Come chi gioca vede una persona, a parole, secondo quanto la conosce (§29). */
export function parolePersona(g: Gioco, p: Partita, id: string): string {
  const st = p.persone[id];
  if (!st) return "";
  const d = (x: string) => st.dim[x as keyof typeof st.dim] ?? 0;
  if (st.livello === 0) {
    if (d("grudge") >= 2) return "ti guarda storto";
    if (d("fear") >= 2) return "sembra temerti";
    if (d("trust") >= 2) return "sembra fidarsi di te";
    return "non sai ancora che cosa pensi di te";
  }
  const parti: string[] = [];
  for (const k of ["trust", "affection", "fear", "grudge"]) {
    if (!(k in st.dim)) continue;
    const w = PAROLE[k][Math.max(0, Math.min(3, d(k)))];
    if (w) parti.push(w);
  }
  const deb = d("debt");
  if (deb > 0) parti.push(deb === 1 ? "ti deve un favore" : `ti deve ${deb} favori`);
  if (deb < 0) parti.push(deb === -1 ? "gli devi un favore" : `gli devi ${-deb} favori`);
  if (st.livello >= 2 && tradirebbe(g, p, id)) parti.push("ti tradirebbe, se potesse");
  const f = g.storia.people.find((x) => x.id === id)?.feminine;
  return f ? parti.join(", ").replace(/affezionato/g, "affezionata").replace(/terrorizzato/g, "terrorizzata") : parti.join(", ");
}

function statoVista(g: Gioco, p: Partita): Vista["stato"] {
  const luogo = luogoDi(g, p);
  const mom = momentoDi(g, p);
  return {
    ora: p.ora,
    momento: mom.name,
    scadenze: g.storia.deadlines.map((s) => `${s.name}: ${p.scadenze[s.id]} su ${s.boxes}`),
    logorio: g.amb.strains.map((l) => `${l.name}: ${l.stages[p.logorio[l.id].stadio - 1]}`),
    ferite: p.ferite.map((f) => `${f.nome} (${NOMI_GRAVITA[f.gravita]})`),
    statiAnimo: p.statiAnimo.map((s) => g.amb.moods.find((x) => x.id === s.id)?.name ?? s.id),
    tracciaQui: p.traccia[luogo.zone] ?? 0,
    qui: proprietaAttive(g, p).filter((x) => !x.annullata).map((x) => x.def.name),
    mondo: (g.storia.states ?? [])
      .filter((s) => valoreDi(g, p, s.id).id !== s.initial)
      .map((s) => {
        const ore = p.mondo[s.id]?.ore;
        return `${s.name.charAt(0).toUpperCase()}${s.name.slice(1)}: ${valoreDi(g, p, s.id).name}${ore ? `, ancora ${nomeOre(g, ore)}` : ""}`;
      }),
    cose: Object.entries(p.cose).filter(([, n]) => n > 0).map(([id, n]) => ({ id, nome: nomeVisto(g, p, id), quante: n, posti: postiDi(g, id), stato: p.statoCose[id] ? STATI_COSA[p.statoCose[id]] : undefined })),
    ...(g.amb.slots ? { posti: { occupati: occupati(g, p), capienza: capienza(g, p) } } : {}),
    parole: Object.keys(p.fatti).map((f) => nomeFatto(g, f)),
    notizie: Object.entries(p.notizie).map(([id, stato]) => {
      const def = g.storia.clues.find((x) => x.id === id);
      const contrasto = stato === "sentita" ? (def?.conflictsWith ?? []).filter((c) => p.notizie[c] === "sentita").map((c) => testoNotizia(g, c)) : [];
      return { id, testo: testoNotizia(g, id), stato, contrasto };
    }),
    convinzioni: Object.entries(p.convinzioni).map(([id, s]) => ({ id, testo: g.storia.beliefs.find((x) => x.id === id)?.text ?? id, inDubbio: s === "in dubbio" })),
    tratti: Object.entries(p.tratti).map(([id, origine]) => {
      const t = g.amb.traits.find((x) => x.id === id);
      return { id, nome: t?.name ?? id, effetti: t?.effectsText ?? "", origine };
    }),
    persone: g.storia.people.filter((x) => (p.persone[x.id]?.livello ?? 0) >= 1).map((x) => ({ id: x.id, nome: x.name, parole: parolePersona(g, p, x.id) })),
    presenti: g.storia.people
      .filter((x) => x.routine?.length && !p.compagni?.[x.id] && doveSta(g, p, x.id) === p.scena)
      .map((x) => ({ id: x.id, nome: x.name, parole: parolePersona(g, p, x.id) })),
    compagni: Object.entries(p.compagni ?? {}).map(([id, c]) => {
      const def = g.storia.people.find((x) => x.id === id)!.companion!;
      return {
        id,
        nome: nomePersona(g, id),
        capacita: Object.entries(def.skills).map(([k, v]) => `${capDi(g, k).name}: ${nomeLivello(g, v, id)}`),
        tratti: def.traits.map((t) => g.amb.traits.find((x) => x.id === t)?.name ?? t),
        ferite: c.ferite.map((f) => `${f.nome} (${NOMI_GRAVITA[f.gravita]})`),
        cose: Object.entries(c.cose ?? {}).filter(([, n]) => n > 0).map(([x]) => nomeVisto(g, p, x)),
      };
    }),
    bugie: (g.storia.lies ?? []).filter((b) => p.bugie[b.id]).map((b) => {
      const chi = maiuscola(nomePersonaInFrase(g, b.person));
      const femminile = g.storia.people.find((x) => x.id === b.person)?.feminine;
      return p.bugie[b.id] === "creduta" ? `${chi} crede ${b.text}` : `${chi} ha scoperto che ${femminile ? "le" : "gli"} hai mentito: non è vero ${b.text}`;
    }),
    capacita: g.amb.skills.map((c) => `${c.name}: ${NOMI_LIVELLO[p.livelli[c.id] ?? 0]}`),
    protezioni: Object.entries(p.protezioni).map(([id, s]) => `${g.amb.protections.find((x) => x.id === id)?.name ?? id}: ${STATI_COSA[s]}`),
  };
}

/** Le ore passate dall'inizio del momento in corso (§12.2), con lo stesso conto di `momentoDi`. */
function oraNelMomento(g: Gioco, p: Partita): number {
  const m = g.amb.periods;
  const ciclo = m.reduce((s, x) => s + x.hours, 0);
  let i = m.findIndex((x) => x.id === g.storia.startPeriod);
  let resto = p.ora % ciclo;
  while (resto >= m[i].hours) {
    resto -= m[i].hours;
    i = (i + 1) % m.length;
  }
  return resto;
}

function memoriaVista(g: Gioco, p: Partita): Memoria {
  const luogo = luogoDi(g, p);
  const zone = [...new Set(g.amb.places.map((l) => l.zone))];
  return {
    scena: p.scena,
    luogo: luogo.id,
    zona: luogo.zone,
    ora: p.ora,
    momento: momentoDi(g, p).id,
    oraNelMomento: oraNelMomento(g, p),
    seme: p.seme,
    fatti: { ...p.fatti },
    cose: Object.fromEntries(Object.entries(p.cose).filter(([, n]) => n > 0)),
    notizie: { ...p.notizie },
    convinzioni: { ...p.convinzioni },
    tratti: Object.keys(p.tratti),
    livelli: { ...p.livelli },
    protezioni: { ...p.protezioni },
    persone: Object.fromEntries(Object.entries(p.persone).map(([id, st]) => [id, { livello: st.livello, legame: { ...st.dim } as Record<string, number> }])),
    compagni: Object.fromEntries(Object.keys(p.compagni ?? {}).map((id) => [id, true as const])),
    presenti: g.storia.people.filter((x) => x.routine?.length && !p.compagni?.[x.id] && doveSta(g, p, x.id) === p.scena).map((x) => x.id),
    mondo: Object.fromEntries((g.storia.states ?? []).map((s) => {
      const ore = p.mondo[s.id]?.ore;
      return [s.id, { valore: valoreDi(g, p, s.id).id, ...(ore ? { ore } : {}) }];
    })),
    scadenze: Object.fromEntries(g.storia.deadlines.map((s) => [s.id, { fatte: p.scadenze[s.id] ?? 0, su: s.boxes }])),
    traccia: Object.fromEntries(zone.map((z) => [z, p.traccia[z] ?? 0])),
    logorio: Object.fromEntries(g.amb.strains.map((l) => [l.id, p.logorio[l.id]?.stadio ?? 1])),
    statiAnimo: p.statiAnimo.map((s) => s.id),
    ferite: p.ferite.map((f) => ({ nome: f.nome, gravita: f.gravita, ambito: f.ambito })),
    bugie: { ...p.bugie },
  };
}

/** Le possibilità del Quasi, con quello che costano (§28.3). */
function scelteQuasi(g: Gioco, p: Partita): VistaScelta[] {
  const q = p.quasi!;
  const su = (gr: Grado) => (gr < 2 ? "+1 Traccia e il prezzo" : "+1 Traccia e il rovescio");
  const segno = (gr: Grado) => (gr === 0 ? "niente" : "+1 Traccia");
  if (q.tipo === "difesa") {
    const avv = g.amb.opponents.find((a) => a.id === p.confronto?.avversario);
    return [
      { id: "quasi:ferita", testo: "Il colpo mi prende di striscio", tipo: "quasi", disponibile: true, costa: "la ferita dell'arma, un grado più lieve" },
      { id: "quasi:perdi", testo: avv?.loss?.text ?? "Mi scanso, e perdo terreno", tipo: "quasi", disponibile: true, costa: avv?.loss ? "nessuna ferita" : "nessuna ferita, +1 Traccia" },
    ];
  }
  const out: VistaScelta[] = [];
  const tutto = q.tipo === "prova" ? "Prendo tutto, e pago quello che costa" : q.tipo === "debole" ? "Lo scopro, anche se mi espongo di più" : "Insisto, anche se mi espongo di più";
  // Il prezzo scritto dall'autore si legge prima di scegliere: senza, il Quasi si sceglie al buio (§28.3).
  const pr = q.tipo === "prova" ? (scenaDi(g, q.scena).choices ?? []).find((x) => x.id === q.scelta)!.check! : undefined;
  const prezzo = pr?.price ? `+1 Traccia e il prezzo: ${pr.price.text}` : "+1 Traccia e il prezzo";
  out.push({ id: "quasi:tutto", testo: tutto, tipo: "quasi", disponibile: true, costa: pr ? (q.grado < 2 ? prezzo : su(q.grado)) : `+1 Traccia, e da qui in poi sei ${NOMI_GRADO_MINUSCOLI[Math.min(2, q.grado + 1)]}` });
  if (pr) {
    const meta = testoMeta(g, scenaDi(g, q.scena), pr);
    if (meta) out.push({ id: "quasi:meta", testo: `Mi accontento della metà: ${meta}`, tipo: "quasi", disponibile: true, costa: q.grado === 2 ? prezzo : segno(q.grado) });
  }
  const impari = q.tipo === "prova" ? "scopri qualcosa sull'ostacolo · " : "";
  out.push({ id: "quasi:lascia", testo: "Lascio perdere, prima che qualcuno se ne accorga", tipo: "quasi", disponibile: true, costa: `${impari}${segno(q.grado)}` });
  return out;
}

function tranquillo(g: Gioco, p: Partita): boolean {
  return !!luogoDi(g, p).quiet && !p.confronto;
}

const POSTI = ["nessun posto", "un posto", "due posti", "tre posti", "quattro posti", "cinque posti", "sei posti"];

/** Porti più di quanto puoi: una ferita ti ha tolto un posto (§11.4). Nei confronti si pensa ad altro. */
function sovraccarico(g: Gioco, p: Partita): boolean {
  return occupati(g, p) > capienza(g, p) && !(scenaDi(g, p.scena).confrontation && p.confronto);
}

/** Che cosa fare quando non hai posto: lasciare qualcosa qui, darlo a un compagno, o rinunciare (§7.3). */
function sceltePosto(g: Gioco, p: Partita): VistaScelta[] {
  const out: VistaScelta[] = [];
  const nuova = p.prende?.cosa;
  const liberi = capienza(g, p) - occupati(g, p);
  for (const [id, n] of Object.entries(p.cose)) {
    const posti = postiDi(g, id);
    if (n <= 0 || posti === 0) continue;
    // Lasciarla deve bastare a fare posto a quella nuova.
    if (nuova && liberi + posti < postiDi(g, nuova)) continue;
    out.push({ id: `posto:lascia:${id}`, testo: `Lascio qui ${nomeInFrase(g, p, id)}`, tipo: "posto", disponibile: true, costa: "resta qui: la ritrovi se torni" });
  }
  for (const c of Object.keys(p.compagni)) {
    const nome = nomePersona(g, c);
    if (nuova) {
      if (ciSta(g, p, nuova, c)) out.push({ id: `posto:dai:${c}`, testo: `Do ${nomeInFrase(g, p, nuova)} a ${nome}`, tipo: "posto", disponibile: true });
      continue;
    }
    for (const [id, n] of Object.entries(p.cose)) {
      if (n > 0 && postiDi(g, id) > 0 && ciSta(g, p, id, c)) out.push({ id: `posto:dai:${c}:${id}`, testo: `Do ${nomeInFrase(g, p, id)} a ${nome}`, tipo: "posto", disponibile: true });
    }
  }
  if (nuova) out.push({ id: "posto:no", testo: `Non prendo ${nomeInFrase(g, p, nuova)}`, tipo: "posto", disponibile: true });
  return out;
}

/** Le scelte che il motore aggiunge da solo: riprovare, mettere insieme, ripensare, combinare. */
function scelteAutomatiche(g: Gioco, p: Partita, scena: Scena): VistaScelta[] {
  const out: VistaScelta[] = [];
  if (p.ritento && p.ritento.verso === scena.id && p.ritento.scena !== scena.id) {
    out.push({ id: "riprova", testo: `Ci riprovo (mi costa ${nomeOre(g, 1)})`, tipo: "riprova", disponibile: true, ripete: p.ritento.scelta });
  }
  if (tranquillo(g, p)) {
    for (const d of g.storia.deductions) {
      if (p.notizie[d.clue]) continue;
      if (d.from.every((x) => p.notizie[x] && p.notizie[x] !== "smentita")) out.push({ id: `deduci:${d.id}`, testo: `Metto insieme quello che so (${nomeOre(g, 1)})`, tipo: "deduci", disponibile: true });
    }
    for (const c of g.storia.beliefs) {
      if (p.convinzioni[c.id] !== "salda") continue;
      if (c.doubtedBy.some((x) => p.notizie[x] && p.notizie[x] !== "smentita")) out.push({ id: `ripensa:${c.id}`, testo: `Ci ripenso: «${c.text}» (${nomeOre(g, 1)})`, tipo: "ripensa", disponibile: true });
    }
  }
  const buio = proprietaAttive(g, p).some((x) => x.def.cancelledBy && !x.annullata);
  for (const c of g.storia.combinations) {
    if (haCosa(p, c.item)) continue;
    // Accendere una luce ha senso solo dove qualcosa la luce annulla: il buio.
    if (g.storia.items.find((o) => o.id === c.item)?.properties?.includes("luce") && !buio) continue;
    if (c.from.every((x) => usa(g, p, x))) out.push({ id: `combina:${c.id}`, testo: c.hours > 0 ? `${c.text} (${nomeOre(g, c.hours)})` : c.text, tipo: "combina", disponibile: true });
  }
  // Le cose che vedi qui (§7.3): prenderle non costa tempo, costa posto.
  for (const { cosa } of coseQui(g, p)) {
    const forza = forzaPer(g, p, cosa);
    const posti = postiDi(g, cosa);
    const costa = !ciSta(g, p, cosa) ? "non hai posto: dovrai lasciare qualcosa qui" : posti > 0 ? `occupa ${POSTI[posti] ?? `${posti} posti`}` : undefined;
    out.push({
      id: `prendi:${cosa}`,
      testo: `Prendo ${nomeInFrase(g, p, cosa)}`,
      tipo: "prendi",
      disponibile: forza.ok,
      ...(forza.ok ? {} : { richiede: forza.manca, chiusaDa: "forza" as const }),
      ...(costa ? { costa } : {}),
    });
  }
  out.push(...domande(g, p));
  return out;
}

// ---------------------------------------------------------------------------
// Le domande per argomento (§31)
// ---------------------------------------------------------------------------

const NON_SA = "«Non ne so niente.»";

/** «a Bressan», «al capitano Serra», «alla lavandaia»: la preposizione si unisce all'articolo. */
function aChi(g: Gioco, id: string): string {
  const n = nomePersonaInFrase(g, id);
  const art: Array<[RegExp, string]> = [[/^il /, "al "], [/^lo /, "allo "], [/^la /, "alla "], [/^l'/, "all'"], [/^i /, "ai "], [/^gli /, "agli "], [/^le /, "alle "]];
  for (const [re, a] of art) if (re.test(n)) return n.replace(re, a);
  return `a ${n}`;
}

/** Gli argomenti che hai: quelli di almeno una notizia che sai (§31). */
function argomentiTuoi(g: Gioco, p: Partita): string[] {
  return (g.storia.topics ?? []).filter((a) => g.storia.clues.some((n) => n.topic === a.id && p.notizie[n.id])).map((a) => a.id);
}

/**
 * Che cosa risponde adesso una persona su un argomento (§31): la prima risposta che vale, se
 * si fida abbastanza; altrimenti la sua versione per chi non si fida, oppure che non lo sa.
 * La chiave dice quale risposta è: la domanda torna fra le scelte solo quando cambia.
 */
export function rispostaDi(g: Gioco, p: Partita, persona: string, argomento: string): { chiave: string; testo: string; effetti: Effetto[] } {
  const def = g.storia.people.find((x) => x.id === persona)!;
  const nonSa = { chiave: "non sa", testo: def.dontKnow ?? NON_SA, effetti: [] };
  const i = (def.answers ?? []).findIndex((r) => r.topic === argomento && (!r.if || vale(g, p, r.if)));
  if (i < 0) return nonSa;
  const r = def.answers![i];
  if (dim(p, persona, "trust") >= (r.trust ?? 2)) return { chiave: String(i), testo: r.text, effetti: r.effects ?? [] };
  if (r.guarded) return { chiave: `${i}:meno`, testo: r.guarded.text, effetti: r.guarded.effects ?? [] };
  return nonSa;
}

/** Le domande che puoi fare qui: a chi c'è e ha delle risposte, degli argomenti che hai, se la risposta è nuova. */
function domande(g: Gioco, p: Partita): VistaScelta[] {
  const argomenti = argomentiTuoi(g, p);
  if (!argomenti.length) return [];
  const out: VistaScelta[] = [];
  for (const x of g.storia.people) {
    if (!x.answers?.length || doveSta(g, p, x.id) !== p.scena) continue;
    for (const a of argomenti) {
      const arg = g.storia.topics!.find((y) => y.id === a)!;
      if (arg.person === x.id || p.chiesti[`${x.id}:${a}`] === rispostaDi(g, p, x.id, a).chiave) continue;
      out.push({ id: `chiedi:${x.id}:${a}`, testo: `Chiedo ${aChi(g, x.id)} ${arg.text}`, tipo: "chiedi", disponibile: true, persona: x.id, argomento: a });
    }
  }
  return out;
}

/** Prende da terra, nella scena in cui sei, una cosa per cui c'è posto. */
function prendiDaTerra(g: Gioco, p: Partita, id: string, eventi: Evento[]): void {
  const n = p.posate[p.scena]?.[id] ?? 0;
  if (n <= 0) throw new Error(`Qui non c'è: ${id}`);
  delete p.posate[p.scena][id];
  p.cose[id] = (p.cose[id] ?? 0) + n;
  delete p.prende;
  eventi.push({ tipo: "cosa", testo: `Prendi: ${nomeInFrase(g, p, id)}.` });
}

/** La scelta di chi gioca quando non ha posto (§7.3). */
function risolviPosto(g: Gioco, p: Partita, id: string, eventi: Evento[]): Uscita {
  const resta = { verso: p.scena, tempo: 0 };
  const v = sceltePosto(g, p).find((x) => x.id === id);
  if (!v) throw new Error(`Scelta inesistente: ${id}`);
  const nuova = p.prende?.cosa;
  const [, azione, a, b] = id.split(":");
  if (azione === "no") {
    delete p.prende;
    return resta;
  }
  if (azione === "lascia") {
    const n = p.cose[a];
    delete p.cose[a];
    posa(g, p, a, n, eventi);
    if (nuova && ciSta(g, p, nuova)) prendiDaTerra(g, p, nuova, eventi);
    return resta;
  }
  // Dai: la cosa nuova, da terra, oppure una delle tue.
  const cosa = b ?? nuova!;
  const c = p.compagni[a];
  c.cose ??= {};
  let n: number;
  if (b) {
    n = p.cose[b];
    delete p.cose[b];
  } else {
    n = p.posate[p.scena][cosa];
    delete p.posate[p.scena][cosa];
    delete p.prende;
  }
  c.cose[cosa] = (c.cose[cosa] ?? 0) + n;
  eventi.push({ tipo: "cosa", testo: `${nomePersona(g, a)} porta per te: ${nomeInFrase(g, p, cosa)}.` });
  return resta;
}

export function vista(g: Gioco, p: Partita): Vista {
  normalizza(p);
  const scena = scenaDi(g, p.scena);
  const luogo = luogoDi(g, p);
  const mom = momentoDi(g, p);
  const scelte: VistaScelta[] = [];
  let confronto: Vista["confronto"];
  let sospeso: Vista["sospeso"];

  if (!p.finita && scena.confrontation && p.confronto) {
    const c = p.confronto;
    const avv = g.amb.opponents.find((a) => a.id === c.avversario)!;
    confronto = { avversario: avv.name, avversarioId: avv.id, natura: avv.nature === "advances" ? "chi avanza" : "chi si chiude", copertura: nomeGrado(c.esposizione), grado: c.esposizione, finestra: c.esposizione === 2 && !c.inDifesa, inDifesa: c.inDifesa };
  }

  if (p.finita) {
    /* niente scelte */
  } else if (p.quasi) {
    const q = p.quasi;
    const azione = g.scene.get(q.scena)?.choices?.find((x) => x.id === q.scelta)?.text ?? q.scelta;
    sospeso = { tipo: "quasi", testo: "Ti è mancato poco. Scegli tu come va a finire.", prova: { scena: q.scena, scelta: q.scelta, azione, grado: q.grado } };
    scelte.push(...scelteQuasi(g, p));
  } else if (p.ripensa) {
    const c = g.storia.beliefs.find((x) => x.id === p.ripensa)!;
    sospeso = { tipo: "ripensa", testo: `Ci ripensi: «${c.text}»` };
    scelte.push({ id: "ripensa:lascia", testo: c.letGo.text, tipo: "ripensa", disponibile: true });
    scelte.push({ id: "ripensa:tieni", testo: c.keep.text, tipo: "ripensa", disponibile: true });
  } else if (p.prende || sovraccarico(g, p)) {
    sospeso = p.prende
      ? { tipo: "posto", testo: `Non hai più posto per ${nomeInFrase(g, p, p.prende.cosa)}. Che cosa fai?` }
      : { tipo: "posto", testo: `Non riesci a portare tutto: occupi ${occupati(g, p)} posti, e adesso ne hai ${capienza(g, p)}. Che cosa lasci qui?` };
    scelte.push(...sceltePosto(g, p));
  } else if (scena.confrontation && p.confronto) {
    const c = p.confronto;
    const avv = g.amb.opponents.find((a) => a.id === c.avversario)!;
    if (c.inDifesa) {
      for (const capId of g.amb.defense) {
        const cap = capDi(g, capId);
        const imp = impedimento(g, p, capId);
        const quadro = quadroProva(g, p, { azione: `Mi difendo (${cap.name})`, capacita: capId, soglia: avv.defenseThreshold!, posta: postaAvversario(g, avv.id, c.ultimoGrado), mortale: armaUccide(g, avv.id, c.ultimoGrado), chiave: `${scena.id}:difesa`, gradoFisso: { testo: "il grado della tua ultima azione", grado: c.ultimoGrado } });
        scelte.push({ id: `difesa:${capId}`, testo: `Mi difendo: ${cap.name}`, tipo: "difesa", disponibile: !imp, richiede: imp, chiusaDa: imp ? "ferita" : undefined, quadro });
      }
      // Se nessuna difesa è possibile, il colpo arriva: chi gioca lo vede e lo accetta, non resta bloccato.
      if (!scelte.some((s) => s.disponibile)) {
        scelte.push({ id: "subisci", testo: `Non posso difendermi: subisco il colpo. ${postaAvversario(g, avv.id, c.ultimoGrado)}`, tipo: "difesa", disponibile: true });
      }
    } else if (c.esposizione === 2) {
      for (const f of scena.confrontation.endings) scelte.push({ id: `fine:${f.id}`, testo: f.text, tipo: "finestra", disponibile: true, ...(f.noReturn ? { snodo: true } : {}) });
    } else {
      for (const pd of avv.weakPoints) {
        const aperta = !pd.requires || vale(g, p, pd.requires);
        if (!aperta && !pd.requiresText) continue;
        const imp = impedimento(g, p, pd.skill);
        const posta = `${postaAvversario(g, avv.id, 2)} Se riesci, lo scopri di ${pd.grades === 1 ? "un grado" : "due gradi"}.`;
        const quadro = quadroProva(g, p, { azione: pd.text, capacita: pd.skill, soglia: pd.threshold, persona: avv.person, posta, mortale: armaUccide(g, avv.id, 2), chiave: `${scena.id}:debole:${pd.id}` });
        scelte.push({ id: `debole:${pd.id}`, testo: pd.text, tipo: "prova", disponibile: aperta && !imp, richiede: aperta ? imp : pd.requiresText, chiusaDa: !aperta ? "requisito" : imp ? "ferita" : undefined, quadro });
      }
      const parl = scena.confrontation.talk;
      if (parl && !c.parlato) {
        const aperta = !parl.requires || vale(g, p, parl.requires);
        const quadro = quadroProva(g, p, { azione: parl.text, capacita: parl.skill, soglia: parl.threshold, persona: avv.person, posta: "Se non riesci, questa porta si chiude per tutto il confronto.", chiave: `${scena.id}:parlare`, unColpoSolo: true, esitoRiesci: parl.success });
        scelte.push({ id: "parlare", testo: parl.text, tipo: "parlare", disponibile: aperta, richiede: aperta ? undefined : parl.requiresText, chiusaDa: aperta ? undefined : "requisito", quadro });
      }
      scelte.push({ id: "andarsene", testo: scena.confrontation.leave.text, tipo: "andarsene", disponibile: true, ripiego: true });
    }
  } else {
    scelte.push(...scelteAutomatiche(g, p, scena).filter((s) => s.id === "riprova"));
    for (const s of scena.choices ?? []) {
      const v = sceltaNormale(g, p, scena, s);
      if (v) scelte.push(v);
    }
    scelte.push(...scelteAutomatiche(g, p, scena).filter((s) => s.id !== "riprova"));
  }

  return {
    scena: { id: scena.id, titolo: scena.title, testo: testoDi(g, p, scena.text), luogo: luogo.name, momento: mom.name, presentazione: scena.presentation },
    stato: statoVista(g, p),
    memoria: memoriaVista(g, p),
    confronto,
    sospeso,
    scelte,
    finale: p.finita?.tipo,
  };
}

// ---------------------------------------------------------------------------
// Agire
// ---------------------------------------------------------------------------

function tira(p: Partita, q: Quadro, eventi: Evento[]): Fascia {
  const r = q.riesci;
  const t = tiraDueDadi(p.rng);
  p.rng = t.stato;
  const totale = t.totale + r.bonus;
  const margine = totale - r.soglia;
  const f = fasciaDi(margine);
  const b = r.bonus >= 0 ? `+ ${r.bonus}` : `− ${-r.bonus}`;
  eventi.push({
    tipo: "tiro",
    testo: `${q.azione}: ${t.dadi[0]} + ${t.dadi[1]} ${b} = ${totale} contro ${r.soglia}. ${NOMI_FASCIA[f]}, ${NOMI_GRADO[q.grado].toLowerCase()}.`,
    dati: { dadi: t.dadi, bonus: r.bonus, totale, soglia: r.soglia, margine, fascia: f, grado: q.grado },
  });
  return f;
}

function esito(eventi: Evento[], fascia: Fascia, grado: Grado, come: string): void {
  eventi.push({ tipo: "esito", testo: `${NOMI_FASCIA[fascia]}, ${NOMI_GRADO_MINUSCOLI[grado]}: ${come}.`, dati: { fascia, grado, come } });
}

function consumaPreparazioni(g: Gioco, p: Partita): void {
  p.preparazioni = p.preparazioni.filter((x) => g.amb.preparations.find((d) => d.id === x.id)?.duration !== "check");
}

function mostraCrescita(g: Gioco, p: Partita, capacita: string, tentativi: number, fascia: Fascia, eventi: Evento[]): void {
  const prima = p.primaVolta[capacita];
  if (prima === undefined) p.primaVolta[capacita] = { tentativi, fascia };
  else {
    const nome = capDi(g, capacita).name;
    const t = (n: number) => (n === 1 ? "al primo tentativo" : `al tentativo numero ${n}`);
    eventi.push({ tipo: "crescita", testo: `${nome}: ${NOMI_FASCIA[fascia].toLowerCase()}, ${t(tentativi)}. La prima volta: ${NOMI_FASCIA[prima.fascia].toLowerCase()}, ${t(prima.tentativi)}.` });
  }
}

/** Il costo di chi ottiene ciò che voleva, al grado dato (§28.6). */
function costoOttenuto(g: Gioco, p: Partita, grado: Grado, pr: Prova | undefined, eventi: Evento[]): number {
  let tempo = 0;
  if (grado >= 1) aggiungiTraccia(g, p, luogoDi(g, p).zone, 1, eventi);
  if (grado === 2) {
    if (pr?.price) {
      eventi.push({ tipo: "esito", testo: `Il prezzo: ${pr.price.text}` });
      tempo += applica(g, p, pr.price.effects, eventi);
    } else tempo += prezzoPredefinito(g, p, eventi);
  }
  return tempo;
}

/** Il rovescio (§28.5): Traccia, logorio, il travestimento perso, gli effetti della scena. Le ferite vanno a chi ha agito. */
function rovescio(g: Gioco, p: Partita, capacita: string, pr: Prova, usati: string[], eventi: Evento[], attore?: string): number {
  const cap = capDi(g, capacita);
  let tempo = 0;
  aggiungiTraccia(g, p, luogoDi(g, p).zone, 1, eventi);
  if (!attore) for (const l of g.amb.strains) if (l.risesWith.includes("reversal") && l.domains.includes(cap.domain)) tempo += applica(g, p, [{ strain: l.id, amount: 1 }], eventi);
  for (const def of g.amb.preparations) if (def.duration === "item" && def.item && haCosa(p, def.item)) tempo += applica(g, p, [{ item: def.item, amount: -1 }], eventi);
  for (const id of usati) rompi(g, p, id, eventi);
  const effetti = pr.reversal?.effects ?? [];
  if (attore) {
    for (const e of effetti) if ("wound" in e) ferisciCompagno(g, p, attore, e.wound.name, e.wound.severity, e.wound.domain, eventi);
    tempo += applica(g, p, effetti.filter((e) => !("wound" in e)), eventi);
  } else tempo += applica(g, p, effetti, eventi);
  return tempo;
}

/** Il prezzo di un aiuto (§30.3): un favore, e il rancore di chi ci finisce dentro con te. */
function dopoAiuto(g: Gioco, p: Partita, pr: Prova, rovesciata: boolean, eventi: Evento[], modo?: string): void {
  const [tipo, chi] = (modo ?? "").split(":");
  const aiutante = tipo === "aiuto" ? chi : pr.helper;
  if (aiutante && puoAiutare(p, aiutante)) {
    cambiaPersona(g, p, aiutante, { debt: -1 }, eventi, "ti ha aiutato");
    if (rovesciata) cambiaPersona(g, p, aiutante, { grudge: 1 }, eventi, "ci è finito dentro con te");
  }
  if (tipo === "fa" && rovesciata) cambiaPersona(g, p, chi, { grudge: 1 }, eventi, "ha pagato al posto tuo");
}

type Uscita = { verso: string; tempo: number };

/** Una prova fuori dal confronto: il tiro, la fascia, il costo (§28). */
function risolviProva(g: Gioco, p: Partita, scena: Scena, s: Scelta, eventi: Evento[], modo?: string): Uscita {
  const pr = s.check!;
  const chiave = `${scena.id}:${s.id}`;
  const spec = specDi(scena, s, modo);
  const attore = spec.attore;
  const q = quadroProva(g, p, spec);
  const cap = capDi(g, pr.skill);
  const usati = attrezzi(g, p, cap.id, voceDi(g, pr.threshold).kinds ?? []);
  p.tentativi[chiave] = (p.tentativi[chiave] ?? 0) + 1;
  const fascia: Fascia = q.riesci.nonSiTira ? "riesci" : tira(p, q, eventi);
  if (q.riesci.nonSiTira) eventi.push({ tipo: "tiro", testo: `${s.text}: è sotto Facile, non si tira.` });
  consumaPreparazioni(g, p);
  if (pr.oneShot) p.usate[chiave] = true;
  if (g.amb.socialSkills.fear.includes(cap.id) && pr.person && (fascia === "pieno" || fascia === "riesci")) cambiaPersona(g, p, pr.person, { fear: 1, grudge: 1 }, eventi, "l'hai minacciato");

  if (fascia === "quasi") {
    p.quasi = { tipo: "prova", modo, scena: scena.id, scelta: s.id, grado: q.grado, capacita: cap.id, chiave };
    esito(eventi, fascia, q.grado, "scegli tu");
    return { verso: scena.id, tempo: 0 };
  }

  if (fascia === "pieno" || fascia === "riesci") {
    let tempo = 0;
    if (!attore) {
      tacca(g, p, cap.id, eventi);
      mostraCrescita(g, p, cap.id, p.tentativi[chiave], fascia, eventi);
    }
    delete p.tentativi[chiave];
    esito(eventi, fascia, q.grado, attore ? `${nomePersona(g, attore)} ci riesce` : "ottieni ciò che volevi");
    tempo += costoOttenuto(g, p, q.grado, pr, eventi);
    if (fascia === "pieno") tempo -= dono(g, p, pr, s, eventi);
    dopoAiuto(g, p, pr, false, eventi, modo);
    tempo += applica(g, p, pr.success.effects, eventi);
    return { verso: pr.success.goTo, tempo };
  }

  // Non riesci: la notizia, a ogni grado (§28.4).
  let tempo = 0;
  esito(eventi, fascia, q.grado, q.grado === 2 ? "il rovescio" : q.grado === 1 ? "non ottieni, e la scena si complica" : "non ottieni, ma impari qualcosa");
  tempo += applica(g, p, [{ clue: pr.failure.clue }], eventi);
  for (const st of [...p.statiAnimo]) if (g.amb.moods.find((x) => x.id === st.id)?.fades.onFirstFailure) passaStatoAnimo(g, p, st.id, eventi);
  for (const id of usati) if (g.storia.items.find((o) => o.id === id)?.fragile) rompi(g, p, id, eventi);
  if (q.grado === 2) {
    if (!pr.reversal) throw new Error(`La prova ${chiave} è allo scoperto e non ha un rovescio.`);
    tempo += rovescio(g, p, cap.id, pr, usati, eventi, attore);
    dopoAiuto(g, p, pr, true, eventi, modo);
    return { verso: pr.reversal.goTo, tempo };
  }
  if (q.grado === 1) {
    aggiungiTraccia(g, p, luogoDi(g, p).zone, 1, eventi);
    tempo += complicazione(g, p, eventi);
  }
  tempo += applica(g, p, pr.failure.effects, eventi);
  dopoAiuto(g, p, pr, false, eventi, modo);
  if (!pr.oneShot) p.ritento = { scena: scena.id, scelta: s.id, verso: pr.failure.goTo };
  return { verso: pr.failure.goTo, tempo };
}

/** Il dono di In pieno (§28.1). Restituisce le ore risparmiate. */
function dono(g: Gioco, p: Partita, pr: Prova, s: Scelta, eventi: Evento[]): number {
  if (pr.bonus) {
    eventi.push({ tipo: "esito", testo: `In più: ${pr.bonus.text}` });
    applica(g, p, pr.bonus.effects, eventi);
    return 0;
  }
  if (!p.notizie[pr.failure.clue]) {
    eventi.push({ tipo: "esito", testo: "In più: vedi anche ciò che avresti scoperto non riuscendo." });
    applica(g, p, [{ clue: pr.failure.clue }], eventi);
    return 0;
  }
  const ore = (s.effects ?? []).reduce((n, e) => n + ("time" in e ? e.time : 0), 0);
  if (ore > 0) {
    eventi.push({ tipo: "esito", testo: "In più: fai presto, e risparmi un'ora." });
    return 1;
  }
  return 0;
}

/** La scelta di chi gioca dopo un Quasi (§28.3). */
function risolviQuasi(g: Gioco, p: Partita, id: string, eventi: Evento[]): Uscita {
  const q = p.quasi!;
  delete p.quasi;
  const scena = scenaDi(g, q.scena);
  const resta = { verso: scena.id, tempo: 0 };

  if (q.tipo === "difesa") return risolviQuasiDifesa(g, p, id, eventi);
  if (q.tipo === "debole" || q.tipo === "parlare") {
    const c = p.confronto!;
    const avv = g.amb.opponents.find((a) => a.id === c.avversario)!;
    if (id === "quasi:lascia") {
      esito(eventi, "quasi", q.grado, "lasci perdere");
      if (q.grado >= 1) aggiungiTraccia(g, p, luogoDi(g, p).zone, 1, eventi);
      if (avv.nature === "advances") reazione(g, p, scena, false, eventi);
      return resta;
    }
    const su = Math.min(2, q.grado + 1) as Grado;
    esito(eventi, "quasi", q.grado, `ci riesci, ma adesso sei ${NOMI_GRADO_MINUSCOLI[su]}`);
    c.ultimoGrado = su;
    aggiungiTraccia(g, p, luogoDi(g, p).zone, 1, eventi);
    tacca(g, p, q.capacita, eventi);
    if (q.tipo === "parlare") {
      const parl = scena.confrontation!.talk!;
      return { verso: parl.success.goTo, tempo: applica(g, p, parl.success.effects, eventi) };
    }
    const pd = avv.weakPoints.find((x) => `${scena.id}:debole:${x.id}` === q.chiave)!;
    return scopri(g, p, scena, pd.grades, eventi);
  }

  const s = (scena.choices ?? []).find((x) => x.id === q.scelta)!;
  const pr = s.check!;
  const usati: string[] = [];
  const attore = q.modo?.startsWith("fa:") ? q.modo.slice(3) : undefined;
  if (id === "quasi:tutto") {
    if (!attore) tacca(g, p, q.capacita, eventi);
    delete p.tentativi[q.chiave];
    dopoAiuto(g, p, pr, q.grado === 2, eventi, q.modo);
    if (q.grado < 2) {
      // Tutto si paga come chi riesce allo scoperto: una tacca di Traccia e il prezzo (§28.3).
      esito(eventi, "quasi", q.grado, "prendi tutto, e paghi il prezzo");
      let tempo = costoOttenuto(g, p, 2, pr, eventi);
      tempo += applica(g, p, pr.success.effects, eventi);
      return { verso: pr.success.goTo, tempo };
    }
    esito(eventi, "quasi", q.grado, "prendi tutto, e arriva il rovescio lo stesso");
    const dentro = (scenaDi(g, pr.success.goTo).onEnter ?? []).filter((e) => !("time" in e));
    let tempo = applica(g, p, [...(pr.success.effects ?? []), ...dentro], eventi);
    tempo += rovescio(g, p, q.capacita, pr, usati, eventi, attore);
    return { verso: pr.reversal!.goTo, tempo };
  }
  if (id === "quasi:meta") {
    const m = pr.half;
    if (!m) throw new Error("Questa prova non ha una metà.");
    esito(eventi, "quasi", q.grado, "ti accontenti della metà");
    delete p.tentativi[q.chiave];
    let tempo = costoOttenuto(g, p, q.grado, pr, eventi);
    if ("fallback" in m) {
      const r = (scena.choices ?? []).find((x) => x.id === m.fallback)!;
      return { verso: r.goTo ?? scena.id, tempo };
    }
    tempo += applica(g, p, m.effects, eventi);
    return { verso: m.goTo, tempo };
  }
  if (id === "quasi:lascia") {
    // Chi si ritira in tempo vede almeno quanto chi non riesce: la notizia del Non riesci (§28.3).
    esito(eventi, "quasi", q.grado, "lasci perdere, e scopri qualcosa sull'ostacolo");
    if (q.grado >= 1) aggiungiTraccia(g, p, luogoDi(g, p).zone, 1, eventi);
    return { verso: scena.id, tempo: applica(g, p, [{ clue: pr.failure.clue }], eventi) };
  }
  throw new Error(`Scelta del Quasi inesistente: ${id}`);
}

function risolviQuasiDifesa(g: Gioco, p: Partita, id: string, eventi: Evento[]): Uscita {
  const c = p.confronto!;
  const avv = g.amb.opponents.find((a) => a.id === c.avversario)!;
  const arma = g.amb.weapons.find((a) => a.id === avv.danger.weapon)!;
  const resta = { verso: c.scena, tempo: 0 };
  if (id === "quasi:ferita") {
    const gr = c.ultimoGrado === 1 ? arma.inSight : arma.inTheOpen;
    const lieve = ({ death: "mortal", mortal: "serious", serious: "light", light: null } as const)[gr];
    esito(eventi, "quasi", c.ultimoGrado, "il colpo ti prende di striscio");
    if (lieve) ferisci(g, p, `un colpo di striscio (${arma.name})`, lieve, arma.hits, arma.kind, eventi, arma.scar);
    else eventi.push({ tipo: "ferita", testo: "Il colpo ti sfiora appena." });
    return resta;
  }
  if (id === "quasi:perdi") {
    esito(eventi, "quasi", c.ultimoGrado, "eviti la ferita, e perdi qualcosa");
    if (avv.loss) {
      eventi.push({ tipo: "esito", testo: avv.loss.text });
      return { verso: c.scena, tempo: applica(g, p, avv.loss.effects, eventi) };
    }
    aggiungiTraccia(g, p, luogoDi(g, p).zone, 1, eventi);
    return resta;
  }
  throw new Error(`Scelta del Quasi inesistente: ${id}`);
}

/** L'avversario si scopre di `gradi`: se arriva allo scoperto si apre la finestra, altrimenti reagisce. */
function scopri(g: Gioco, p: Partita, scena: Scena, gradi: number, eventi: Evento[]): Uscita {
  const c = p.confronto!;
  const avv = g.amb.opponents.find((a) => a.id === c.avversario)!;
  c.esposizione = Math.min(2, c.esposizione + gradi) as Grado;
  eventi.push({ tipo: "confronto", testo: `${avv.name} è ${nomeGrado(c.esposizione)}.` });
  if (c.esposizione === 2) eventi.push({ tipo: "confronto", testo: "Si apre la finestra: decidi tu come finisce." });
  else reazione(g, p, scena, false, eventi);
  return { verso: scena.id, tempo: 0 };
}

/** La reazione dell'avversario dopo la tua azione (§32). */
function reazione(g: Gioco, p: Partita, scena: Scena, fallita: boolean, eventi: Evento[]): void {
  const c = p.confronto!;
  const avv = g.amb.opponents.find((a) => a.id === c.avversario)!;
  if (avv.nature === "withdraws") {
    if (fallita && c.esposizione > c.partenza) {
      c.esposizione = (c.esposizione - 1) as Grado;
      eventi.push({ tipo: "confronto", testo: `${avv.name} si ricopre: ora è ${nomeGrado(c.esposizione)}.` });
    }
    if (fallita && c.ultimoGrado === 2) {
      if (avv.danger.weapon) {
        c.inDifesa = true;
        eventi.push({ tipo: "confronto", testo: `${avv.name} ti attacca.` });
      } else if (avv.danger.social && scena.confrontation?.ifCaught) {
        eventi.push({ tipo: "confronto", testo: `${avv.name}: ${avv.danger.social}.` });
        p.deviazione = scena.confrontation.ifCaught;
      }
    }
  } else {
    if (c.esposizione < 2) c.esposizione = (c.esposizione + 1) as Grado;
    eventi.push({ tipo: "confronto", testo: `${avv.name} si avvicina: ora è ${nomeGrado(c.esposizione)}.` });
    if (c.esposizione >= 1 && avv.danger.weapon) {
      c.inDifesa = true;
      eventi.push({ tipo: "confronto", testo: `${avv.name} ti è addosso e colpisce.` });
    }
  }
}

function agisciConfronto(g: Gioco, p: Partita, scena: Scena, id: string, eventi: Evento[]): Uscita | null {
  const c = p.confronto!;
  const conf = scena.confrontation!;
  const avv = g.amb.opponents.find((a) => a.id === c.avversario)!;
  const resta = { verso: scena.id, tempo: 0 };

  if (id.startsWith("difesa:") || id === "subisci") {
    if (!c.inDifesa) throw new Error("Non c'è niente da cui difendersi.");
    const capId = id.slice(7);
    const v = vista(g, p).scelte.find((x) => x.id === id);
    if (!v || !v.disponibile || (id !== "subisci" && !v.quadro)) throw new Error(`Difesa non disponibile: ${capId}`);
    const f: Fascia = id === "subisci" ? "non" : tira(p, v.quadro!, eventi);
    c.inDifesa = false;
    const arma = g.amb.weapons.find((a) => a.id === avv.danger.weapon)!;
    if (c.ultimoGrado === 0) {
      esito(eventi, f, 0, "al coperto il colpo non ti raggiunge");
      return resta;
    }
    if (f === "pieno" || f === "riesci") {
      tacca(g, p, capId, eventi);
      esito(eventi, f, c.ultimoGrado, f === "pieno" ? "eviti il colpo, e lui resta sbilanciato" : "eviti il colpo");
      aggiungiTraccia(g, p, luogoDi(g, p).zone, 1, eventi);
      if (f === "pieno") return scopri(g, p, scena, 1, eventi);
      return resta;
    }
    if (f === "quasi") {
      p.quasi = { tipo: "difesa", scena: scena.id, scelta: id, grado: c.ultimoGrado, capacita: capId, chiave: `${scena.id}:difesa` };
      esito(eventi, f, c.ultimoGrado, "scegli tu");
      return resta;
    }
    const gr = c.ultimoGrado === 1 ? arma.inSight : arma.inTheOpen;
    esito(eventi, f, c.ultimoGrado, "il colpo ti prende");
    ferisci(g, p, `un colpo (${arma.name})`, gr, arma.hits, arma.kind, eventi, arma.scar);
    aggiungiTraccia(g, p, luogoDi(g, p).zone, 1, eventi);
    return resta;
  }

  if (id.startsWith("fine:")) {
    if (c.esposizione !== 2 || c.inDifesa) throw new Error("La finestra non è aperta.");
    const f = conf.endings.find((x) => `fine:${x.id}` === id);
    if (!f) throw new Error(`Fine inesistente: ${id}`);
    return { verso: f.goTo, tempo: applica(g, p, f.effects, eventi) };
  }

  if (c.inDifesa) throw new Error("Prima devi difenderti.");
  if (c.esposizione === 2) throw new Error("La finestra è aperta: scegli come finisce.");

  if (id === "andarsene") return { verso: conf.leave.goTo, tempo: applica(g, p, conf.leave.effects, eventi) };

  if (id === "parlare") {
    const parl = conf.talk;
    if (!parl || c.parlato) throw new Error("Non puoi più parlare.");
    if (parl.requires && !vale(g, p, parl.requires)) throw new Error("Scelta chiusa.");
    const q = quadroProva(g, p, { azione: parl.text, capacita: parl.skill, soglia: parl.threshold, persona: avv.person, posta: "", chiave: `${scena.id}:parlare`, unColpoSolo: true });
    c.parlato = true;
    c.ultimoGrado = q.grado;
    const f = tira(p, q, eventi);
    consumaPreparazioni(g, p);
    if (f === "quasi") {
      p.quasi = { tipo: "parlare", scena: scena.id, scelta: "parlare", grado: q.grado, capacita: parl.skill, chiave: `${scena.id}:parlare` };
      esito(eventi, f, q.grado, "scegli tu");
      return resta;
    }
    if (q.grado >= 1) aggiungiTraccia(g, p, luogoDi(g, p).zone, 1, eventi);
    if (f === "pieno" || f === "riesci") {
      esito(eventi, f, q.grado, "ti ascolta");
      tacca(g, p, parl.skill, eventi);
      return { verso: parl.success.goTo, tempo: applica(g, p, parl.success.effects, eventi) };
    }
    esito(eventi, f, q.grado, "non ti ascolta, e non ti ascolterà più");
    reazione(g, p, scena, true, eventi);
    return resta;
  }

  if (id.startsWith("debole:")) {
    const pd = avv.weakPoints.find((x) => `debole:${x.id}` === id);
    if (!pd) throw new Error(`Punto debole inesistente: ${id}`);
    if (pd.requires && !vale(g, p, pd.requires)) throw new Error("Scelta chiusa.");
    if (impedimento(g, p, pd.skill)) throw new Error("Una ferita te lo impedisce.");
    const chiave = `${scena.id}:${id}`;
    const q = quadroProva(g, p, { azione: pd.text, capacita: pd.skill, soglia: pd.threshold, persona: avv.person, posta: "", chiave });
    c.ultimoGrado = q.grado;
    const f = tira(p, q, eventi);
    consumaPreparazioni(g, p);
    if (f === "quasi") {
      p.quasi = { tipo: "debole", scena: scena.id, scelta: id, grado: q.grado, capacita: pd.skill, chiave };
      esito(eventi, f, q.grado, "scegli tu");
      return resta;
    }
    if (q.grado >= 1) aggiungiTraccia(g, p, luogoDi(g, p).zone, 1, eventi);
    if (f === "pieno" || f === "riesci") {
      tacca(g, p, pd.skill, eventi);
      esito(eventi, f, q.grado, f === "pieno" ? "lo scopri più di quanto speravi" : "lo scopri");
      return scopri(g, p, scena, pd.grades + (f === "pieno" ? 1 : 0), eventi);
    }
    esito(eventi, f, q.grado, "non lo scopri");
    reazione(g, p, scena, true, eventi);
    return resta;
  }
  return null;
}

function entra(g: Gioco, p: Partita, verso: string, eventi: Evento[]): void {
  const primaLuogo = luogoDi(g, p).id;
  p.scena = verso;
  const scena = scenaDi(g, verso);
  if (scena.place !== primaLuogo) p.preparazioni = p.preparazioni.filter((x) => !x.luogo);
  p.visitati[scena.place] = true;
  p.taccheScena = {};
  if (p.ritento && p.ritento.verso !== verso && p.ritento.scena !== verso) delete p.ritento;
  if (scena.confrontation) {
    const avv = g.amb.opponents.find((a) => a.id === scena.confrontation!.opponent)!;
    if (!p.confronto || p.confronto.scena !== verso) {
      p.confronto = { scena: verso, avversario: avv.id, esposizione: avv.cover, partenza: avv.cover, ultimoGrado: 0, parlato: false, inDifesa: false };
    }
  } else delete p.confronto;
  if (luogoDi(g, p).quiet) {
    for (const st of [...p.statiAnimo]) if (g.amb.moods.find((x) => x.id === st.id)?.fades.inQuietPlace) passaStatoAnimo(g, p, st.id, eventi);
  }
  const tempo = applica(g, p, scena.onEnter, eventi);
  if (tempo) avanza(g, p, tempo, eventi);
  if (scena.ending) p.finita = { tipo: ({ victory: "vittoria", defeat: "sconfitta", death: "morte" } as const)[scena.ending.kind] };
}

function agisciAutomatica(g: Gioco, p: Partita, scena: Scena, id: string, eventi: Evento[]): Uscita | null {
  const v = scelteAutomatiche(g, p, scena).find((x) => x.id === id);
  if (!v) return null;
  if (id === "riprova") return { verso: p.ritento!.scena, tempo: 0 };
  if (id.startsWith("deduci:")) {
    const d = g.storia.deductions.find((x) => `deduci:${x.id}` === id)!;
    eventi.push({ tipo: "notizia", testo: d.text });
    applica(g, p, [{ clue: d.clue }], eventi);
    return { verso: scena.id, tempo: 1 };
  }
  if (id.startsWith("ripensa:")) {
    p.ripensa = id.slice(8);
    return { verso: scena.id, tempo: 1 };
  }
  if (id.startsWith("combina:")) {
    const c = g.storia.combinations.find((x) => `combina:${x.id}` === id)!;
    for (const x of c.consumes ?? []) applica(g, p, [{ item: x, amount: -1 }], eventi);
    applica(g, p, [{ item: c.item, amount: 1 }], eventi);
    return { verso: scena.id, tempo: c.hours };
  }
  if (id.startsWith("chiedi:")) {
    // Una domanda non costa tempo (§31): la risposta è nella scena, e la domanda si esaurisce.
    const persona = v.persona!, argomento = v.argomento!;
    const r = rispostaDi(g, p, persona, argomento);
    p.chiesti[`${persona}:${argomento}`] = r.chiave;
    eventi.push({ tipo: "risposta", testo: r.testo, dati: { persona, argomento } });
    return { verso: scena.id, tempo: applica(g, p, r.effetti, eventi) };
  }
  if (id.startsWith("prendi:")) {
    if (!v.disponibile) throw new Error(`Non puoi prenderla: ${v.richiede}`);
    const cosa = id.slice(7);
    if (ciSta(g, p, cosa)) prendiDaTerra(g, p, cosa, eventi);
    else p.prende = { cosa, scena: scena.id };
    return { verso: scena.id, tempo: 0 };
  }
  return null;
}

function risolviRipensa(g: Gioco, p: Partita, id: string, eventi: Evento[]): Uscita {
  const c = g.storia.beliefs.find((x) => x.id === p.ripensa)!;
  delete p.ripensa;
  if (id === "ripensa:lascia") {
    delete p.convinzioni[c.id];
    eventi.push({ tipo: "convinzione", testo: `Non ci credi più: «${c.text}»` });
    return { verso: p.scena, tempo: applica(g, p, c.letGo.effects, eventi) };
  }
  if (id === "ripensa:tieni") {
    p.convinzioni[c.id] = "in dubbio";
    eventi.push({ tipo: "convinzione", testo: `Ci credi ancora: ${c.text}` });
    return { verso: p.scena, tempo: applica(g, p, c.keep.effects, eventi) };
  }
  throw new Error(`Scelta inesistente: ${id}`);
}

/** Risolve una scelta. Non modifica la partita ricevuta: ne restituisce una nuova. */
// ---------------------------------------------------------------------------
// Gli strumenti di prova
// ---------------------------------------------------------------------------

/**
 * Solo per le prove di chi costruisce un gioco: fa passare delle ore come se il personaggio
 * aspettasse, con tutto ciò che il tempo porta (scadenze, logorio, stati che scadono).
 * Come `agisci`, restituisce una partita nuova e gli eventi.
 */
export function passaOre(g: Gioco, p0: Partita, ore: number): { partita: Partita; eventi: Evento[] } {
  const p = clona(p0);
  normalizza(p);
  const eventi: Evento[] = [];
  avanza(g, p, ore, eventi);
  return { partita: p, eventi };
}

/**
 * Solo per le prove di chi costruisce un gioco: porta la partita in una scena, con i fatti
 * indicati, senza passare dalle regole. Gli effetti d'ingresso della scena non si applicano.
 */
export function saltaA(g: Gioco, p0: Partita, scena: string, fatti: Record<string, true> = {}): Partita {
  scenaDi(g, scena);
  const p = clona(p0);
  p.scena = scena;
  Object.assign(p.fatti, fatti);
  return p;
}

export function agisci(g: Gioco, p0: Partita, sceltaId: string): { partita: Partita; eventi: Evento[] } {
  const p = normalizza(clona(p0));
  const eventi: Evento[] = [];
  if (p.finita) throw new Error("La partita è finita.");
  const scena = scenaDi(g, p.scena);
  let uscita: Uscita | null = null;

  if (p.quasi) {
    if (!sceltaId.startsWith("quasi:")) throw new Error("Prima scegli come va a finire il Quasi.");
    uscita = risolviQuasi(g, p, sceltaId, eventi);
  } else if (p.ripensa) {
    uscita = risolviRipensa(g, p, sceltaId, eventi);
  } else if (p.prende || sovraccarico(g, p)) {
    if (!sceltaId.startsWith("posto:")) throw new Error("Prima decidi che cosa portare.");
    uscita = risolviPosto(g, p, sceltaId, eventi);
  } else if (sceltaId.startsWith("lascia:")) {
    // Lasciare una cosa quando vuoi (§7.3): non costa tempo, e non sta fra le scelte della scena, per non allungarle.
    if (scena.confrontation && p.confronto) throw new Error("Nel mezzo di un confronto non si posa niente.");
    const id = sceltaId.slice(7);
    const n = p.cose[id] ?? 0;
    if (n <= 0) throw new Error(`Non porti: ${id}`);
    delete p.cose[id];
    posa(g, p, id, n, eventi);
    uscita = { verso: scena.id, tempo: 0 };
  } else if (scena.confrontation && p.confronto) {
    uscita = agisciConfronto(g, p, scena, sceltaId, eventi);
  }

  if (!uscita) uscita = agisciAutomatica(g, p, scena, sceltaId, eventi);

  if (!uscita) {
    const [base, modo] = sceltaId.split("@");
    const s = (scena.choices ?? []).find((x) => x.id === base);
    if (!s) throw new Error(`Scelta inesistente: ${sceltaId}`);
    const v0 = sceltaNormale(g, p, scena, s);
    const v = modo ? v0?.varianti?.find((x) => x.id === sceltaId) : v0;
    if (!v || !v.disponibile) throw new Error(`Scelta non disponibile: ${sceltaId}`);
    if (s.onceOnly) p.usate[`${scena.id}:${s.id}`] = true;
    if (s.check) {
      // Ritentare costa un'ora, prima di tirare (§22).
      if ((p.tentativi[`${scena.id}:${s.id}`] ?? 0) > 0) {
        avanza(g, p, 1, eventi);
        if (p.deviazione) {
          const d = p.deviazione;
          delete p.deviazione;
          entra(g, p, d, eventi);
          reagisci(g, p, eventi);
          return { partita: p, eventi };
        }
      }
      const tempoScelta = applica(g, p, s.effects, eventi);
      uscita = risolviProva(g, p, scena, s, eventi, modo);
      uscita.tempo += tempoScelta;
    } else {
      uscita = { verso: s.goTo ?? scena.id, tempo: applica(g, p, s.effects, eventi) };
    }
  }

  if (uscita.tempo > 0) avanza(g, p, uscita.tempo, eventi);
  let verso = uscita.verso;
  if (p.deviazione) {
    verso = p.deviazione;
    delete p.deviazione;
    delete p.quasi;
  }
  if (verso !== p.scena) entra(g, p, verso, eventi);
  else if (p.deviazione) {
    const d = p.deviazione;
    delete p.deviazione;
    entra(g, p, d, eventi);
  }
  reagisci(g, p, eventi);
  return { partita: p, eventi };
}

export { nuovaPartita, prepara } from "./stato.ts";
