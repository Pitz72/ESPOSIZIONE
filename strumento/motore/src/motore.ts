/**
 * L'interfaccia del motore per chi presenta il gioco (§48.4): `view` dice che cosa
 * mostrare, `act` risolve una scelta. Non disegna e non scrive niente: un gioco
 * testuale, un librogame o un gioco grafico usano le stesse due funzioni.
 */

import type { Condition, Effect, Outcome, Band, Grade, Check, Choice, Scene, Shift } from "./tipi.ts";
import type { ClueStatus, Event, OutcomeData } from "./eventi.ts";
import { composeCost, GRADE_NAMES, GRADE_NAMES_LOWER, computeOdds, type Cost, type LineSource, type Ragione, type Odds } from "./quadro.ts";
import { bandOf, BAND_NAMES, rollTwoDice } from "./dadi.ts";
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
  datiCosa,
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
  SEVERITY_NAMES,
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
  holds,
  valoreDi,
  type Engine,
  type Game,
  type StatoNotizia,
} from "./stato.ts";

// ---------------------------------------------------------------------------
// Il quadro (§21)
// ---------------------------------------------------------------------------

export interface Frame {
  action: string;
  /** Chi fa la prova: il personaggio, oppure un compagno (§33). */
  actor?: string;
  skill: string;
  domain: string;
  level: string;
  can: { open: boolean; lines: string[]; requiresText?: string };
  odds: Odds & { thresholdName: string };
  cost: Cost;
  /** Il grado di esposizione, per comodità: è `costo.grado`. */
  grade: Grade;
  /**
   * `deadly` dice se la prova può costare la vita, al grado di adesso (§38, controllo 4 del §47): un gioco
   * lo usa per segnalarla, senza cercarlo nelle parole della posta, che lo dice a chi legge.
   */
  outcomes: { full: string; success: string; almost: string[]; failure: string; stake: string; deadly: boolean; people: string[] };
  /** Un nuovo tentativo costa un'ora (§22). */
  isRetry: boolean;
  oneShot: boolean;
}

export interface ChoiceView {
  id: string;
  text: string;
  kind: "go" | "check" | "retry" | "defend" | "window" | "talk" | "leave" | "almost" | "rethink" | "deduce" | "combine" | "take" | "slot" | "ask";
  available: boolean;
  requiresText?: string;
  /** Perché è chiusa: un requisito, una convinzione, la forza, una ferita, la difficoltà. */
  closedBy?: "requirement" | "belief" | "strength" | "wound" | "tooHard" | "used";
  fallback?: boolean;
  frame?: Frame;
  /** Per le possibilità del Quasi, e per le cose da prendere: che cosa costa sceglierla. */
  cost?: string;
  /** Le stesse prove con un compagno: con il suo aiuto, oppure fatte da lui (§33). */
  variants?: ChoiceView[];
  /** Per le strade della mappa: il luogo dove porta, perché un gioco grafico lo indichi sulla sua mappa (§11.5, §48.4). */
  place?: string;
  /** Uno snodo (§15.5): una scelta senza ritorno. Il gioco lo dice prima che la si prenda. */
  noReturn?: boolean;
  /** Per le domande (§31): a chi, e di che cosa. Un gioco grafico le mette sulla persona. */
  person?: string;
  topic?: string;
  /** Per «Ci riprovo» (§22): la scelta che si ritenta, perché un gioco grafico la metta sullo stesso punto. */
  retries?: string;
}

/** Una convinzione: salda, oppure messa in dubbio da una notizia (§8). */
export type BeliefStatus = "firm" | "doubted";
/** Una bugia detta (§31.2): la persona ci crede ancora, oppure l'ha scoperta. */
export type LieStatus = "believed" | "found";

const STATO_NOTIZIA: Record<StatoNotizia, ClueStatus> = { sentita: "heard", verificata: "verified", smentita: "disproved" };
const STATO_CONVINZIONE: Record<"salda" | "in dubbio", BeliefStatus> = { salda: "firm", "in dubbio": "doubted" };
const STATO_BUGIA: Record<"creduta" | "scoperta", LieStatus> = { creduta: "believed", scoperta: "found" };
const FINALE: Record<"vittoria" | "sconfitta" | "morte", "victory" | "defeat" | "death"> = { vittoria: "victory", sconfitta: "defeat", morte: "death" };
const tradotto = <K extends string, V>(r: Record<string, K>, mappa: Record<K, V>): Record<string, V> => Object.fromEntries(Object.entries(r).map(([k, v]) => [k, mappa[v]]));

/**
 * La memoria della storia in id e numeri, per un gioco che disegna, anima, suona o doppia
 * (§48.4). `scene` e `status` dicono le cose a parole, pronte da scrivere a schermo; la
 * memoria dice le stesse cose con gli id dei dati e con i numeri. Un gioco legge qui ciò
 * che gli serve per mettere in scena: non apre la partita, che è del motore e può cambiare
 * forma da una versione all'altra, e non ricava mai i dati dalle parole.
 */
export interface Memory {
  /** La scena, il suo luogo e la zona del luogo: gli id dei dati. */
  scene: string;
  place: string;
  zone: string;
  /** Le ore passate dall'inizio della partita. */
  hours: number;
  /** Il momento del giorno (id) e da quante ore è cominciato: 0 nella sua prima ora. */
  period: string;
  hourInPeriod: number;
  /** Il seme dei dadi: con lo stesso seme e le stesse scelte, gli stessi tiri. */
  seed: number;
  /** I fatti veri, per id (le parole chiave della storia). */
  facts: Record<string, true>;
  /** Le cose che porti, per id, e quante. */
  items: Record<string, number>;
  /** Le notizie che hai, per id. */
  clues: Record<string, ClueStatus>;
  /** Le convinzioni che hai ancora, per id. */
  beliefs: Record<string, BeliefStatus>;
  /** I tratti che hai, per id. */
  traits: string[];
  /** Il livello di ogni capacità, da 0 (Inesperto) a 3 (Maestro) (§39). */
  levels: Record<string, number>;
  /** Le protezioni che porti e il loro stato: 0 intatta, 1 rovinata, 2 rotta (§36). */
  protections: Record<string, 0 | 1 | 2>;
  /** Le persone della storia che hai incontrato: quanto le conosci (0, 1, 2) e il legame, dimensione per dimensione (§29). */
  people: Record<string, { level: 0 | 1 | 2; bond: Record<string, number> }>;
  /** I compagni che viaggiano con te, per id (§33). */
  companions: Record<string, true>;
  /** Chi c'è nella scena adesso, per la sua routine (§11.6): le persone da mettere nella stanza. */
  present: string[];
  /** Ogni stato del mondo della storia, anche quelli al valore iniziale, con le ore che restano a chi scade (§11.4). */
  world: Record<string, { value: string; hours?: number }>;
  /** Ogni scadenza: le caselle piene e quante sono in tutto (§15). */
  deadlines: Record<string, { filled: number; boxes: number }>;
  /** La Traccia di ogni zona dell'ambientazione, 0 dove nessuno ti ha notato (§37). */
  trace: Record<string, number>;
  /** Lo stadio di ogni logorio, da 1 (§34). */
  strains: Record<string, number>;
  /** Gli stati d'animo che hai, per id (§35). */
  moods: string[];
  /** Le ferite: il nome, la gravità (`light`, `serious`, `mortal`) e l'ambito che toccano (§36). */
  wounds: Array<{ name: string; severity: "light" | "serious" | "mortal"; domain: string }>;
  /** Le bugie dette, per id: ci crede ancora, oppure l'ha scoperta (§31.2). */
  lies: Record<string, LieStatus>;
}

export interface View {
  scene: { id: string; title: string; text: string; place: string; period: string; presentation?: Record<string, string> };
  status: {
    hours: number;
    period: string;
    deadlines: string[];
    strains: string[];
    wounds: string[];
    moods: string[];
    traceHere: number;
    /** Le proprietà che valgono qui, adesso: «Buio», «Freddo». */
    here: string[];
    /** Gli stati del mondo diversi dal solito: «Il porto: in allarme, ancora quattro ore». */
    world: string[];
    items: Array<{ id: string; name: string; count: number; slots: number; state?: string }>;
    /** I posti occupati e quelli che hai (§7.3), se l'ambientazione li conta. */
    slots?: { used: number; capacity: number };
    keywords: string[];
    clues: Array<{ id: string; text: string; status: ClueStatus; conflictsWith: string[] }>;
    beliefs: Array<{ id: string; text: string; inDoubt: boolean }>;
    traits: Array<{ id: string; name: string; effectsText: string; origin: string }>;
    people: Array<{ id: string; name: string; words: string }>;
    /** Chi c'è qui, adesso, per la sua routine (§11.6). I compagni stanno in `companions`. */
    present: Array<{ id: string; name: string; words: string }>;
    companions: Array<{ id: string; name: string; skills: string[]; traits: string[]; wounds: string[]; items: string[] }>;
    /** Le bugie che hai detto (§31): «Il nostromo crede che ti manda Grimani», o che l'ha scoperta. */
    lies: string[];
    skills: string[];
    protections: string[];
  };
  /** La stessa partita in id e numeri, per mettere in scena: vedi `Memoria`. */
  memory: Memory;
  /** Il confronto in corso (§32): `avversario` e `copertura` a parole, `avversarioId` e `grado` (0, 1, 2) come dati. */
  confrontation?: { opponent: string; opponentId: string; nature: string; cover: string; grade: Grade; window: boolean; defending: boolean };
  /** Una prova finita nel Quasi, una convinzione su cui si sta ripensando, una cosa per cui non hai posto: le scelte sono quelle. */
  pending?: {
    kind: "almost" | "rethink" | "slot";
    text: string;
    /** Per il Quasi: la scelta che ci è finita, a parole e come id, e il grado della prova. */
    check?: { scene: string; choice: string; action: string; grade: Grade };
  };
  choices: ChoiceView[];
  ending?: "victory" | "defeat" | "death";
}

const TIPO_SOGLIA: Record<number, string> = { 4: "Sotto Facile", 6: "Facile", 8: "Impegnativa", 10: "Ardua", 12: "Estrema", 14: "Oltre Estrema" };

function voceDi(g: Engine, id: string) {
  const s = g.amb.catalog.find((x) => x.id === id);
  if (!s) throw new Error(`Voce non in catalogo: ${id}`);
  return s;
}

function capDi(g: Engine, id: string) {
  const c = g.amb.skills.find((x) => x.id === id);
  if (!c) throw new Error(`Capacità inesistente: ${id}`);
  return c;
}

function parteDi(c: Condition): LineSource {
  if ("clue" in c) return "clue";
  if ("trait" in c) return "trait";
  if ("item" in c || "itemProperty" in c) return "item";
  if ("person" in c || "know" in c) return "bond";
  if ("mood" in c) return "mood";
  if ("all" in c && c.all.length) return parteDi(c.all[0]);
  return "scene";
}

function applicabile(g: Engine, p: Game, s: Shift, capacita: string, generi: string[]): boolean {
  const perGenere = s.kinds?.some((x) => generi.includes(x)) ?? false;
  const perCapacita = s.skills?.includes(capacita) ?? false;
  if (!perGenere && !perCapacita) return false;
  return !s.if || holds(g, p, s.if);
}

function preparazioniAttive(g: Engine, p: Game): string[] {
  const luogo = luogoDi(g, p).id;
  const attive = new Set<string>();
  for (const x of p.preparazioni) if (!x.luogo || x.luogo === luogo) attive.add(x.id);
  for (const def of g.amb.preparations) if (def.duration === "item" && def.item && usa(g, p, def.item)) attive.add(def.id);
  return [...attive];
}

/** Gli attrezzi che aiutano questa prova, in ordine (§7). Una cosa che non hai riconosciuto non aiuta. */
function attrezzi(g: Engine, p: Game, capacita: string, generi: string[]): string[] {
  return g.storia.items
    .filter((o) => o.tool && usa(g, p, o.id))
    .filter((o) => o.tool!.skills?.includes(capacita) || o.tool!.kinds?.some((x) => generi.includes(x)))
    .map((o) => o.id);
}

/** Chi può aiutare: si fida di te almeno 2, oppure ti deve un favore (§30.3). */
export function puoAiutare(p: Game, persona: string): boolean {
  return dim(p, persona, "trust") >= 2 || dim(p, persona, "debt") > 0;
}

/** Una ferita che impedisce la capacità (§36), a te o al compagno che agisce. */
function impedimento(g: Engine, p: Game, capacitaId: string, attore?: string): string | undefined {
  const cap = capDi(g, capacitaId);
  const ferite = attore ? p.compagni[attore]?.ferite ?? [] : p.ferite;
  const grave = ferite.find((f) => f.gravita === "serious" && f.ambito === cap.domain);
  if (grave) return `${grave.nome} ${attore ? "glielo" : "te lo"} impedisce`;
  if (ferite.some((f) => f.gravita === "mortal") && !g.amb.wounds.mortalOnlyDomains.includes(cap.domain)) return `una ferita mortale ${attore ? "glielo" : "te lo"} impedisce`;
  return undefined;
}

function femminile(g: Engine, id: string): boolean {
  return !!g.storia.people.find((x) => x.id === id)?.feminine;
}

/** Il livello a parole, accordato: «Esperta» per una compagna. */
function nomeLivello(g: Engine, livello: number, attore?: string): string {
  const n = NOMI_LIVELLO[livello];
  return attore && femminile(g, attore) ? n.replace(/o$/, "a") : n;
}

/**
 * La partita vista da chi agisce: se è un compagno, contano i suoi tratti, le sue
 * ferite e nessuno stato d'animo del personaggio. Il resto (luogo, cose, Traccia) è lo stesso.
 */
function vistaDi(g: Engine, p: Game, attore?: string): Game {
  if (!attore) return p;
  const def = g.storia.people.find((x) => x.id === attore)?.companion;
  return { ...p, tratti: Object.fromEntries((def?.traits ?? []).map((t) => [t, ""])), ferite: p.compagni[attore]?.ferite ?? [], statiAnimo: [] };
}

/** Il livello di un compagno in una capacità; 0 se non la conosce. */
function livelloCompagno(g: Engine, id: string, capacita: string): number {
  return g.storia.people.find((x) => x.id === id)?.companion?.skills[capacita] ?? 0;
}

export interface SpecProva {
  azione: string;
  capacita: string;
  soglia: string;
  righe?: Check["lines"];
  sposta?: Check["shifts"];
  persona?: string;
  aiuto?: string;
  posta: string;
  /** Se la prova può costare la vita; senza, lo si ricava dalla prova (`checkCanKill`). */
  mortale?: boolean;
  unColpoSolo?: boolean;
  chiave: string;
  prova?: Check;
  /** Il grado da cui partire invece di calcolarlo: la difesa usa quello dell'ultima azione. */
  gradoFisso?: { testo: string; grado: Grade };
  /** Un compagno che fa la prova al posto tuo. */
  attore?: string;
  /** Un compagno che ti aiuta. */
  aiutoCompagno?: string;
  /** Per le prove senza `check`, come parlare in un confronto: dove porta e che cosa cambia se riesci (§30.1). */
  esitoRiesci?: Outcome;
}

/** Il quadro di una prova nello stato attuale: le quattro domande (§17–20). */
export function checkFrame(g: Engine, p0: Game, spec: SpecProva): Frame {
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
    const ok = voce.needs.any.find((c) => holds(g, p, c));
    if (ok) puoiRighe.push(`${voce.needs.text.split(":")[0]}: ce l'hai`);
    else richiede = voce.needs.text;
  }
  for (const pa of props) {
    for (const sv of pa.def.needs ?? []) {
      if (!sv.kinds.some((x) => generi.includes(x))) continue;
      if (holds(g, p, sv.if)) puoiRighe.push(`${pa.def.name}: ${sv.text.replace(/^serve /, "hai ")}`);
      else richiede ??= sv.text;
    }
  }
  if (spec.aiuto && !puoAiutare(p, spec.aiuto)) richiede ??= `che ${nomePersona(g, spec.aiuto)} si fidi di te, o ti debba un favore`;

  // --- Ci riesci?
  const giu: Ragione[] = [];
  const su: Ragione[] = [];
  const note: string[] = [];
  const metti = (scatti: -1 | 1, r: Ragione) => (scatti < 0 ? giu : su).push(r);
  for (const s of voce.shifts ?? []) if (holds(g, p, s.if)) metti(s.steps, { testo: s.text, parte: parteDi(s.if) });
  for (const id of Object.keys(p.tratti)) {
    const t = g.amb.traits.find((x) => x.id === id);
    for (const s of t?.shifts ?? []) if (applicabile(g, p, s, cap.id, generi)) metti(s.steps, { testo: s.text, parte: "trait" });
  }
  for (const pa of props) {
    for (const s of pa.def.shifts ?? []) {
      if (!applicabile(g, p, s, cap.id, generi)) continue;
      if (pa.annullata) note.push(pa.annullata);
      else metti(s.steps, { testo: s.text, parte: "property" });
    }
  }
  if (spec.persona) {
    const nome = nomePersona(g, spec.persona);
    if (g.amb.socialSkills.trust.includes(cap.id)) {
      if (dim(p, spec.persona, "trust") >= 2) giu.push({ testo: `${nome} si fida di te`, parte: "bond" });
      if (dim(p, spec.persona, "grudge") >= 2) su.push({ testo: `${nome} ce l'ha con te`, parte: "bond" });
    }
    if (g.amb.socialSkills.fear.includes(cap.id) && dim(p, spec.persona, "fear") >= 2) giu.push({ testo: `${nome} ha paura di te`, parte: "bond" });
  }
  for (const st of p.statiAnimo) {
    const def = g.amb.moods.find((x) => x.id === st.id);
    for (const s of def?.shifts ?? []) if (applicabile(g, p, s, cap.id, generi)) metti(s.steps, { testo: s.text, parte: "mood" });
  }
  for (const s of spec.sposta ?? []) metti(s.steps, { testo: s.text, parte: "scene" });

  const spinte: Ragione[] = attrezzi(g, p, cap.id, generi).map((id) => ({ testo: `${nomeCosa(g, id).toLowerCase()}: ${g.storia.items.find((o) => o.id === id)!.tool!.text}`, parte: "item" as const }));
  if (spec.aiuto && puoAiutare(p, spec.aiuto)) spinte.push({ testo: `${nomePersona(g, spec.aiuto)} ti aiuta`, parte: "help" });
  if (spec.aiutoCompagno) {
    if (puoAiutare(p, spec.aiutoCompagno)) spinte.push({ testo: `${nomePersona(g, spec.aiutoCompagno)} ti aiuta`, parte: "help" });
    else richiede ??= `che ${nomePersona(g, spec.aiutoCompagno)} si fidi di te, o ti debba un favore`;
  }

  const penalita: Ragione[] = [];
  for (const f of p.ferite) if (f.gravita === "light" && f.ambito === cap.domain) penalita.push({ testo: `${f.nome}`, parte: "wound" });
  for (const l of g.amb.strains) if (p.logorio[l.id]?.stadio === 3) penalita.push({ testo: `${l.name.toLowerCase()}: ${l.stages[2]}`, parte: "strain" });
  for (const st of p.statiAnimo) {
    const def = g.amb.moods.find((x) => x.id === st.id);
    const pen = def?.penalty;
    if (pen && (pen.skills?.includes(cap.id) || pen.domains?.includes(cap.domain))) penalita.push({ testo: pen.text, parte: "mood" });
  }

  const livello = spec.attore ? livelloCompagno(g, spec.attore, cap.id) : p.livelli[cap.id] ?? 0;
  const chi = spec.attore ? `${nomePersona(g, spec.attore)} è` : "sei";
  const ris = computeOdds({ testo: `${TIPO_SOGLIA[voce.threshold]}: ${voce.item}`, soglia: voce.threshold }, giu, su, { testo: `${chi} ${nomeLivello(g, livello, spec.attore)} in ${cap.name}`, valore: livello }, spinte, penalita);
  for (const n of note) ris.lines.push({ kind: "note", text: n, value: 0, shown: "", counts: false });
  if (ris.tooHard) richiede ??= "troppo difficile per te adesso";

  // --- Quanto ti costa?
  let costo: Cost;
  if (spec.gradoFisso) costo = composeCost({ testo: spec.gradoFisso.testo, valore: spec.gradoFisso.grado }, [], 0);
  else {
    const ctx = { ambito: cap.domain, tag: scena.tags ?? [] };
    const ambiente: Array<{ tipo: "environment"; testo: string; valore: number }> = [];
    const causa = (pa: (typeof props)[number]) => {
      const c = pa.def.reasons[cap.domain] ?? pa.def.name;
      return pa.frase ? `${pa.frase}: ${c}` : c;
    };
    for (const pa of props.filter((x) => x.da !== "momento")) if (!pa.annullata) ambiente.push({ tipo: "environment", testo: causa(pa), valore: pa.def.values[cap.domain] ?? 0 });
    for (const r of luogo.lines ?? []) if (r.domain === cap.domain) ambiente.push({ tipo: "environment", testo: r.text, valore: r.value });
    for (const r of righeStati(g, p)) if (r.domain === cap.domain) ambiente.push({ tipo: "environment", testo: r.text, valore: r.value });
    for (const pa of props.filter((x) => x.da === "momento")) if (!pa.annullata) ambiente.push({ tipo: "environment", testo: pa.def.reasons[cap.domain] ?? pa.def.name, valore: pa.def.values[cap.domain] ?? 0 });
    for (const r of mom.lines ?? []) if (r.domain === cap.domain) ambiente.push({ tipo: "environment", testo: r.text, valore: r.value });
    costo = composeCost({ testo: cap.reason, valore: cap.base }, [
      ...ambiente,
      ...(spec.righe ?? []).map((r) => ({ tipo: "scene" as const, testo: r.text, valore: r.value })),
      ...g.amb.aggravators.filter((a) => holds(g, p, a.when, ctx)).map((a) => ({ tipo: "aggravator" as const, testo: a.text, valore: 1 })),
      ...preparazioniAttive(g, p).map((id) => ({ tipo: "preparation" as const, testo: g.amb.preparations.find((x) => x.id === id)!.text, valore: -1 })),
    ], cap.floor);
  }
  const grado = costo.grade;

  // --- Che cosa cambia dopo?
  const pr = spec.prova;
  const ottieni = pr ? pr.gain ?? scenaDi(g, pr.success.goTo).title.toLowerCase() : "ciò che volevi";
  const quasi: string[] = [];
  if (grado < 2) quasi.push("tutto, e paghi il prezzo");
  else if (!pr || tuttoPossibile(g, pr, grado)) quasi.push("tutto, e il rovescio lo stesso");
  const meta = pr ? testoMeta(g, scena, pr) : undefined;
  if (meta) quasi.push(`la metà: ${meta}`);
  quasi.push("lasci perdere, e scopri qualcosa sull'ostacolo");
  const persone: string[] = [];
  for (const x of [spec.aiuto, spec.aiutoCompagno]) if (x && puoAiutare(p, x)) persone.push(dim(p, x, "debt") > 0 ? `${nomePersona(g, x)} non ti dovrà più un favore` : `dovrai un favore a ${nomePersona(g, x)}`);
  if (spec.attore) persone.push(`se va male, ci va di mezzo ${nomePersona(g, spec.attore)}`);
  persone.push(...ricordi(g, p0, spec, grado));
  const nonRiesci = ["scopri qualcosa sull'ostacolo", grado === 1 ? "e la scena si complica" : grado === 2 ? "e arriva il rovescio" : ""].filter(Boolean).join(", ");

  return {
    action: spec.azione,
    actor: spec.attore,
    skill: cap.name,
    domain: cap.domain,
    level: nomeLivello(g, livello, spec.attore),
    can: { open: !richiede, lines: puoiRighe, requiresText: richiede },
    odds: { ...ris, thresholdName: TIPO_SOGLIA[ris.threshold] ?? String(ris.threshold) },
    cost: costo,
    grade: grado,
    outcomes: {
      full: pr?.bonus?.text ?? "qualcosa in più",
      success: ottieni,
      almost: quasi,
      failure: nonRiesci,
      stake: spec.posta || (grado === 0 ? "Se va male: niente di peggio che non riuscire." : ""),
      deadly: spec.mortale ?? (pr ? checkCanKill(pr, (id) => g.scene.get(id), grado) : false),
      people: persone,
    },
    isRetry: (p.tentativi[spec.chiave] ?? 0) > 0,
    oneShot: !!spec.unColpoSolo,
  };
}

/**
 * Il ricordo nel quadro (§30.1): chi reagirà a ciò che fai. Per il Riesci e per il Non riesci
 * il motore prova l'esito su una copia della partita, con gli effetti, la scena di arrivo e la
 * Traccia che il grado lascia (§28.6), e guarda quali reazioni scatterebbero (§30.2).
 * «Se riesci, Bressan lo saprà»; chi è lì, invece, «se lo ricorderà».
 */
function ricordi(g: Engine, p: Game, spec: SpecProva, grado: Grade): string[] {
  const zona = luogoDi(g, p).zone;
  const attese = g.storia.people.flatMap((x) => (x.reactions ?? []).filter((r) => !p.reazioniFatte[`${x.id}:${r.id}`] && !holds(g, p, r.if)).map((r) => ({ id: x.id, se: r.if, legge: lette(r.if, zona) })));
  if (!attese.length) return bugieDette(g, p, spec);
  const chi = (esito: Outcome | undefined, altri: Effect[]): Set<string> => {
    if (!esito) return new Set();
    const effetti = [...(esito.effects ?? []), ...altri, ...(scenaDi(g, esito.goTo).onEnter ?? [])];
    const tocca = toccate(effetti, zona, grado >= 1);
    // La copia della partita si fa solo se l'esito tocca qualcosa che una reazione legge.
    const forse = attese.filter((a) => tocca.has("*") || [...a.legge].some((k) => tocca.has(k)));
    if (!forse.length) return new Set();
    const q = clona(p);
    applica(g, q, effetti, []);
    if (grado >= 1) aggiungiTraccia(g, q, zona, 1, []);
    return new Set(forse.filter((a) => holds(g, q, a.se)).map((a) => a.id));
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
function bugieDette(g: Engine, p: Game, spec: SpecProva): string[] {
  const out: string[] = [];
  for (const e of (spec.prova?.success ?? spec.esitoRiesci)?.effects ?? []) {
    if (!("lie" in e) || p.bugie[e.lie]) continue;
    const b = (g.storia.lies ?? []).find((x) => x.id === e.lie);
    if (b) out.push(`se riesci, ${nomePersonaInFrase(g, b.person)} crederà ${b.text}`);
  }
  return out;
}

/** Ciò che una condizione legge: «fatto:x» e «traccia:zona» per nome, il resto per genere. */
function lette(c: Condition, zona: string): Set<string> {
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
function toccate(effetti: Effect[], zona: string, traccia: boolean): Set<string> {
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

function testoMeta(g: Engine, scena: Scene, pr: Check): string | undefined {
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
function resoconto(sc: Scene): boolean {
  const scritte = (sc.choices ?? []).filter((x) => !x.route);
  return !sc.ending && !sc.confrontation && !sc.items?.length && scritte.length <= 1 && !scritte.some((x) => x.check);
}

function guadagni(g: Engine, scena: Scene, s: Choice): Effect[] {
  const dest = s.check ? s.check.success.goTo : s.goTo;
  const altrove = dest && dest !== scena.id ? scenaDi(g, dest) : undefined;
  // Una scelta che porta in un luogo, davanti a un ostacolo o a un finale serve a muoversi: non si esaurisce, qualunque cosa dia per strada (§15.6).
  if (altrove && !resoconto(altrove)) return [];
  const e: Effect[] = [...(s.effects ?? [])];
  // Se porta a un resoconto conta anche ciò che dà il resoconto.
  if (altrove) e.push(...(altrove.onEnter ?? []));
  if (s.check) e.push(...(s.check.success.effects ?? []));
  return e.filter((x) => dona(x) && !("item" in x && g.storia.items.find((o) => o.id === x.item)?.supply));
}

/** Un effetto che dà qualcosa da tenere: una notizia, un fatto, una cosa, una preparazione, una convinzione, un tratto. */
function dona(x: Effect): boolean {
  return "clue" in x || "verify" in x || "fact" in x || "preparation" in x || "belief" in x || "trait" in x || ("item" in x && x.amount > 0);
}

function giaTuo(g: Engine, p: Game, e: Effect): boolean {
  if ("clue" in e) return !!p.notizie[e.clue];
  if ("verify" in e) return p.notizie[e.verify] === "verificata" || p.notizie[e.verify] === "smentita";
  if ("fact" in e) return !!p.fatti[e.fact];
  if ("preparation" in e) return preparazioniAttive(g, p).includes(e.preparation);
  if ("belief" in e) return !!p.convinzioni[e.belief];
  if ("trait" in e) return e.trait in p.tratti;
  if ("item" in e) return quante(p, e.item) > 0;
  return false;
}

export function esaurita(g: Engine, p: Game, scena: Scene, s: Choice): boolean {
  if (s.always) return false;
  const gg = guadagni(g, scena, s);
  return gg.length > 0 && gg.every((e) => giaTuo(g, p, e));
}

// ---------------------------------------------------------------------------
// Vista
// ---------------------------------------------------------------------------

function specDi(scena: Scene, s: Choice, modo?: string): SpecProva {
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
    attore: tipo === "by" ? chi : undefined,
    aiutoCompagno: tipo === "help" ? chi : undefined,
  };
}

/** Le varianti di una prova con i compagni presenti: con il loro aiuto, o fatta da loro (§33). */
function varianti(g: Engine, p: Game, scena: Scene, s: Choice): ChoiceView[] {
  const out: ChoiceView[] = [];
  const pr = s.check!;
  for (const id of Object.keys(p.compagni ?? {})) {
    const liv = livelloCompagno(g, id, pr.skill);
    if (liv < 1) continue; // un compagno aiuta o agisce solo in ciò che sa fare
    const nome = nomePersona(g, id);
    for (const modo of [`help:${id}`, `by:${id}`]) {
      const spec = specDi(scena, s, modo);
      const attore = spec.attore;
      const pa = vistaDi(g, p, attore);
      const aperta = !s.requires || holds(g, pa, s.requires);
      const quadro = checkFrame(g, p, spec);
      const imp = impedimento(g, p, pr.skill, attore);
      const richiede = !aperta ? s.requiresText : imp ?? (!quadro.can.open ? quadro.can.requiresText : undefined);
      const testo = attore ? `Lascio fare a ${nome}: «${s.text}»` : `${s.text}, con l'aiuto di ${nome}`;
      out.push({ id: `${s.id}@${modo}`, text: testo, kind: "check", available: !richiede && !p.usate[`${scena.id}:${s.id}`], requiresText: richiede, frame: quadro, ...(s.noReturn ? { noReturn: true } : {}) });
    }
  }
  return out;
}

/**
 * Le scelte scritte della scena. Quelle esaurite non si offrono (§15.6), tranne quando senza di loro non
 * resterebbe niente da fare: rivedere una cosa che sai già è meglio che restare chiusi in una scena.
 */
function scelteScritte(g: Engine, p: Game, scena: Scene): ChoiceView[] {
  const offerte = (ancheEsaurite: boolean) => (scena.choices ?? []).map((s) => sceltaNormale(g, p, scena, s, ancheEsaurite)).filter((v) => v !== null);
  const v = offerte(false);
  return v.some((x) => x.available || x.variants?.some((y) => y.available)) ? v : offerte(true);
}

function sceltaNormale(g: Engine, p: Game, scena: Scene, s: Choice, ancheEsaurite: boolean): ChoiceView | null {
  const chiave = `${scena.id}:${s.id}`;
  if (p.usate[chiave] && s.onceOnly) return null;
  if (!ancheEsaurite && esaurita(g, p, scena, s)) return null;
  const aperta = !s.requires || holds(g, p, s.requires);
  const conv = aperta ? undefined : convinzioneCheChiude(g, p, s.requires);
  if (!aperta && s.hideIfClosed && !conv) return null;
  const chiusa = (richiede: string | undefined, chiusaDa: ChoiceView["closedBy"]): Partial<ChoiceView> => ({ requiresText: richiede, closedBy: chiusaDa });
  const perRequisito = !aperta ? (conv ? chiusa(`è contro ciò che credi: «${conv}»`, "belief") : chiusa(s.requiresText, "requirement")) : undefined;
  if (s.check) {
    if (p.usate[chiave]) return { id: s.id, text: s.text, kind: "check", available: false, requiresText: "l'hai già tentata: si poteva fare una volta sola", closedBy: "used" };
    const imp = impedimento(g, p, s.check.skill);
    const quadro = checkFrame(g, p, specDi(scena, s));
    const altro = perRequisito ?? (imp ? chiusa(imp, "wound") : !quadro.can.open ? chiusa(quadro.can.requiresText, quadro.odds.tooHard ? "tooHard" : "strength") : undefined);
    const v = varianti(g, p, scena, s);
    return { id: s.id, text: s.text, kind: "check", available: !altro, ...(altro ?? {}), frame: quadro, ...(v.length ? { variants: v } : {}), ...(s.noReturn ? { noReturn: true } : {}) };
  }
  if (s.route) {
    // Una strada della mappa: ci «torni» se ci sei già stato (§11.5).
    const testo = p.visitati?.[s.route.place] ? s.route.backText : s.route.goText;
    return { id: s.id, text: testo, kind: "go", available: aperta, ...(perRequisito ?? {}), place: s.route.place };
  }
  return { id: s.id, text: s.text, kind: "go", available: aperta, ...(perRequisito ?? {}), fallback: s.fallback, ...(s.noReturn ? { noReturn: true } : {}) };
}

/** Se degli effetti danno la morte, o una ferita che non curata uccide. */
export const uccide = (effetti: Effect[] | undefined): boolean => (effetti ?? []).some((x) => "wound" in x && (x.wound.severity === "mortal" || x.wound.severity === "death"));

/**
 * Una prova può uccidere se da uno dei suoi esiti si arriva a un finale di morte, o a una ferita
 * mortale o alla morte (§38): negli effetti, nel prezzo, nella metà, nel dono, o entrando nella scena
 * dove porta. La stessa regola vale per il controllo 4 e per il quadro: il quadro dà anche il grado, perché
 * il rovescio arriva soltanto allo scoperto, e al coperto una prova pericolosa non lo è.
 */
export function checkCanKill(pr: Check, scena: (id: string) => Scene | undefined, grado: Grade = 2): boolean {
  const meta = pr.half && !("fallback" in pr.half) ? [pr.half] : [];
  const arrivi = [pr.success, pr.failure, ...(pr.reversal && grado === 2 ? [pr.reversal] : []), ...meta];
  return (
    arrivi.some((e) => scena(e.goTo)?.ending?.kind === "death" || uccide(scena(e.goTo)?.onEnter) || uccide(e.effects)) ||
    uccide(pr.price?.effects) ||
    uccide(pr.bonus?.effects)
  );
}

/** Se l'arma di un avversario, a quel grado, può uccidere (§38): una ferita mortale, non curata, uccide in poche ore. */
function armaUccide(g: Engine, avvId: string, grado: Grade): boolean {
  const avv = g.amb.opponents.find((a) => a.id === avvId)!;
  const arma = avv.danger.weapon ? g.amb.weapons.find((a) => a.id === avv.danger.weapon) : undefined;
  if (!arma || grado === 0) return false;
  const ferita = grado === 1 ? arma.inSight : arma.inTheOpen;
  return ferita === "death" || ferita === "mortal";
}

function postaAvversario(g: Engine, avvId: string, grado: Grade): string {
  const avv = g.amb.opponents.find((a) => a.id === avvId)!;
  if (avv.danger.weapon) {
    const arma = g.amb.weapons.find((a) => a.id === avv.danger.weapon)!;
    if (grado === 0) return `Al coperto: ${arma.name} non ti raggiunge.`;
    const gr = grado === 1 ? arma.inSight : arma.inTheOpen;
    return `Se ti colpisce: ${gr === "death" ? "la vita" : gr === "mortal" ? "una ferita mortale, che può costarti la vita" : `ferita ${SEVERITY_NAMES[gr]}`} (${arma.name}).`;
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
export function describePerson(g: Engine, p: Game, id: string): string {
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

function statoVista(g: Engine, p: Game): View["status"] {
  const luogo = luogoDi(g, p);
  const mom = momentoDi(g, p);
  return {
    hours: p.ora,
    period: mom.name,
    deadlines: g.storia.deadlines.map((s) => `${s.name}: ${p.scadenze[s.id]} su ${s.boxes}`),
    strains: g.amb.strains.map((l) => `${l.name}: ${l.stages[p.logorio[l.id].stadio - 1]}`),
    wounds: p.ferite.map((f) => `${f.nome} (${SEVERITY_NAMES[f.gravita]})`),
    moods: p.statiAnimo.map((s) => g.amb.moods.find((x) => x.id === s.id)?.name ?? s.id),
    traceHere: p.traccia[luogo.zone] ?? 0,
    here: proprietaAttive(g, p).filter((x) => !x.annullata).map((x) => x.def.name),
    world: (g.storia.states ?? [])
      .filter((s) => valoreDi(g, p, s.id).id !== s.initial)
      .map((s) => {
        const ore = p.mondo[s.id]?.ore;
        return `${s.name.charAt(0).toUpperCase()}${s.name.slice(1)}: ${valoreDi(g, p, s.id).name}${ore ? `, ancora ${nomeOre(g, ore)}` : ""}`;
      }),
    items: Object.entries(p.cose).filter(([, n]) => n > 0).map(([id, n]) => ({ id, name: nomeVisto(g, p, id), count: n, slots: postiDi(g, id), state: p.statoCose[id] ? STATI_COSA[p.statoCose[id]] : undefined })),
    ...(g.amb.slots ? { slots: { used: occupati(g, p), capacity: capienza(g, p) } } : {}),
    keywords: Object.keys(p.fatti).map((f) => nomeFatto(g, f)),
    clues: Object.entries(p.notizie).map(([id, stato]) => {
      const def = g.storia.clues.find((x) => x.id === id);
      const contrasto = stato === "sentita" ? (def?.conflictsWith ?? []).filter((c) => p.notizie[c] === "sentita").map((c) => testoNotizia(g, c)) : [];
      return { id, text: testoNotizia(g, id), status: STATO_NOTIZIA[stato], conflictsWith: contrasto };
    }),
    beliefs: Object.entries(p.convinzioni).map(([id, s]) => ({ id, text: g.storia.beliefs.find((x) => x.id === id)?.text ?? id, inDoubt: s === "in dubbio" })),
    traits: Object.entries(p.tratti).map(([id, origine]) => {
      const t = g.amb.traits.find((x) => x.id === id);
      return { id, name: t?.name ?? id, effectsText: t?.effectsText ?? "", origin: origine };
    }),
    people: g.storia.people.filter((x) => (p.persone[x.id]?.livello ?? 0) >= 1).map((x) => ({ id: x.id, name: x.name, words: describePerson(g, p, x.id) })),
    present: g.storia.people
      .filter((x) => x.routine?.length && !p.compagni?.[x.id] && doveSta(g, p, x.id) === p.scena)
      .map((x) => ({ id: x.id, name: x.name, words: describePerson(g, p, x.id) })),
    companions: Object.entries(p.compagni ?? {}).map(([id, c]) => {
      const def = g.storia.people.find((x) => x.id === id)!.companion!;
      return {
        id,
        name: nomePersona(g, id),
        skills: Object.entries(def.skills).map(([k, v]) => `${capDi(g, k).name}: ${nomeLivello(g, v, id)}`),
        traits: def.traits.map((t) => g.amb.traits.find((x) => x.id === t)?.name ?? t),
        wounds: c.ferite.map((f) => `${f.nome} (${SEVERITY_NAMES[f.gravita]})`),
        items: Object.entries(c.cose ?? {}).filter(([, n]) => n > 0).map(([x]) => nomeVisto(g, p, x)),
      };
    }),
    lies: (g.storia.lies ?? []).filter((b) => p.bugie[b.id]).map((b) => {
      const chi = maiuscola(nomePersonaInFrase(g, b.person));
      const femminile = g.storia.people.find((x) => x.id === b.person)?.feminine;
      return p.bugie[b.id] === "creduta" ? `${chi} crede ${b.text}` : `${chi} ha scoperto che ${femminile ? "le" : "gli"} hai mentito: non è vero ${b.text}`;
    }),
    skills: g.amb.skills.map((c) => `${c.name}: ${NOMI_LIVELLO[p.livelli[c.id] ?? 0]}`),
    protections: Object.entries(p.protezioni).map(([id, s]) => `${g.amb.protections.find((x) => x.id === id)?.name ?? id}: ${STATI_COSA[s]}`),
  };
}

/** Le ore passate dall'inizio del momento in corso (§12.2), con lo stesso conto di `momentoDi`. */
function oraNelMomento(g: Engine, p: Game): number {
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

function memoriaVista(g: Engine, p: Game): Memory {
  const luogo = luogoDi(g, p);
  const zone = [...new Set(g.amb.places.map((l) => l.zone))];
  return {
    scene: p.scena,
    place: luogo.id,
    zone: luogo.zone,
    hours: p.ora,
    period: momentoDi(g, p).id,
    hourInPeriod: oraNelMomento(g, p),
    seed: p.seme,
    facts: { ...p.fatti },
    items: Object.fromEntries(Object.entries(p.cose).filter(([, n]) => n > 0)),
    clues: tradotto(p.notizie, STATO_NOTIZIA),
    beliefs: tradotto(p.convinzioni, STATO_CONVINZIONE),
    traits: Object.keys(p.tratti),
    levels: { ...p.livelli },
    protections: { ...p.protezioni },
    people: Object.fromEntries(Object.entries(p.persone).map(([id, st]) => [id, { level: st.livello, bond: { ...st.dim } as Record<string, number> }])),
    companions: Object.fromEntries(Object.keys(p.compagni ?? {}).map((id) => [id, true as const])),
    present: g.storia.people.filter((x) => x.routine?.length && !p.compagni?.[x.id] && doveSta(g, p, x.id) === p.scena).map((x) => x.id),
    world: Object.fromEntries((g.storia.states ?? []).map((s) => {
      const ore = p.mondo[s.id]?.ore;
      return [s.id, { value: valoreDi(g, p, s.id).id, ...(ore ? { hours: ore } : {}) }];
    })),
    deadlines: Object.fromEntries(g.storia.deadlines.map((s) => [s.id, { filled: p.scadenze[s.id] ?? 0, boxes: s.boxes }])),
    trace: Object.fromEntries(zone.map((z) => [z, p.traccia[z] ?? 0])),
    strains: Object.fromEntries(g.amb.strains.map((l) => [l.id, p.logorio[l.id]?.stadio ?? 1])),
    moods: p.statiAnimo.map((s) => s.id),
    wounds: p.ferite.map((f) => ({ name: f.nome, severity: f.gravita, domain: f.ambito })),
    lies: tradotto(p.bugie, STATO_BUGIA),
  };
}

/**
 * Allo scoperto, prendere tutto vuol dire ottenere ciò che volevi e subire il rovescio lo stesso. Se ciò che
 * volevi è la fine della storia le due cose non stanno insieme: non sei libero e ripreso nello stesso momento.
 * Allora «tutto» non si può scegliere (§28.3).
 */
export function tuttoPossibile(g: Engine, pr: Check, grado: Grade): boolean {
  return grado < 2 || !scenaDi(g, pr.success.goTo).ending;
}

/** Le possibilità del Quasi, con quello che costano (§28.3). */
function scelteQuasi(g: Engine, p: Game): ChoiceView[] {
  const q = p.quasi!;
  const su = (gr: Grade) => (gr < 2 ? "+1 Traccia e il prezzo" : "+1 Traccia e il rovescio");
  const segno = (gr: Grade) => (gr === 0 ? "niente" : "+1 Traccia");
  if (q.tipo === "difesa") {
    const avv = g.amb.opponents.find((a) => a.id === p.confronto?.avversario);
    return [
      { id: "almost:graze", text: "Il colpo mi prende di striscio", kind: "almost", available: true, cost: "la ferita dell'arma, un grado più lieve" },
      { id: "almost:loseGround", text: avv?.loss?.text ?? "Mi scanso, e perdo terreno", kind: "almost", available: true, cost: avv?.loss ? "nessuna ferita" : "nessuna ferita, +1 Traccia" },
    ];
  }
  const out: ChoiceView[] = [];
  const tutto = q.tipo === "prova" ? "Prendo tutto, e pago quello che costa" : q.tipo === "debole" ? "Lo scopro, anche se mi espongo di più" : "Insisto, anche se mi espongo di più";
  // Il prezzo scritto dall'autore si legge prima di scegliere: senza, il Quasi si sceglie al buio (§28.3).
  const pr = q.tipo === "prova" ? (scenaDi(g, q.scena).choices ?? []).find((x) => x.id === q.scelta)!.check! : undefined;
  const prezzo = pr?.price ? `+1 Traccia e il prezzo: ${pr.price.text}` : "+1 Traccia e il prezzo";
  if (!pr || tuttoPossibile(g, pr, q.grado)) out.push({ id: "almost:all", text: tutto, kind: "almost", available: true, cost: pr ? (q.grado < 2 ? prezzo : su(q.grado)) : `+1 Traccia, e da qui in poi sei ${GRADE_NAMES_LOWER[Math.min(2, q.grado + 1)]}` });
  if (pr) {
    const meta = testoMeta(g, scenaDi(g, q.scena), pr);
    if (meta) out.push({ id: "almost:half", text: `Mi accontento della metà: ${meta}`, kind: "almost", available: true, cost: q.grado === 2 ? prezzo : segno(q.grado) });
  }
  const impari = q.tipo === "prova" ? "scopri qualcosa sull'ostacolo · " : "";
  out.push({ id: "almost:giveUp", text: "Lascio perdere, prima che qualcuno se ne accorga", kind: "almost", available: true, cost: `${impari}${segno(q.grado)}` });
  return out;
}

function tranquillo(g: Engine, p: Game): boolean {
  return !!luogoDi(g, p).quiet && !p.confronto;
}

const POSTI = ["nessun posto", "un posto", "due posti", "tre posti", "quattro posti", "cinque posti", "sei posti"];

/** Porti più di quanto puoi: una ferita ti ha tolto un posto (§11.4). Nei confronti si pensa ad altro. */
function sovraccarico(g: Engine, p: Game): boolean {
  return occupati(g, p) > capienza(g, p) && !(scenaDi(g, p.scena).confrontation && p.confronto);
}

/** Che cosa fare quando non hai posto: lasciare qualcosa qui, darlo a un compagno, o rinunciare (§7.3). */
function sceltePosto(g: Engine, p: Game): ChoiceView[] {
  const out: ChoiceView[] = [];
  const nuova = p.prende?.cosa;
  const liberi = capienza(g, p) - occupati(g, p);
  for (const [id, n] of Object.entries(p.cose)) {
    const posti = postiDi(g, id);
    if (n <= 0 || posti === 0) continue;
    // Lasciarla deve bastare a fare posto a quella nuova.
    if (nuova && liberi + posti < postiDi(g, nuova)) continue;
    out.push({ id: `slot:drop:${id}`, text: `Lascio qui ${nomeInFrase(g, p, id)}`, kind: "slot", available: true, cost: "resta qui: la ritrovi se torni" });
  }
  for (const c of Object.keys(p.compagni)) {
    const nome = nomePersona(g, c);
    if (nuova) {
      if (ciSta(g, p, nuova, c)) out.push({ id: `slot:give:${c}`, text: `Do ${nomeInFrase(g, p, nuova)} a ${nome}`, kind: "slot", available: true });
      continue;
    }
    for (const [id, n] of Object.entries(p.cose)) {
      if (n > 0 && postiDi(g, id) > 0 && ciSta(g, p, id, c)) out.push({ id: `slot:give:${c}:${id}`, text: `Do ${nomeInFrase(g, p, id)} a ${nome}`, kind: "slot", available: true });
    }
  }
  if (nuova) out.push({ id: "slot:none", text: `Non prendo ${nomeInFrase(g, p, nuova)}`, kind: "slot", available: true });
  return out;
}

/** Le scelte che il motore aggiunge da solo: riprovare, mettere insieme, ripensare, combinare. */
function scelteAutomatiche(g: Engine, p: Game, scena: Scene): ChoiceView[] {
  const out: ChoiceView[] = [];
  if (p.ritento && p.ritento.verso === scena.id && p.ritento.scena !== scena.id) {
    out.push({ id: "retry", text: `Ci riprovo (mi costa ${nomeOre(g, 1)})`, kind: "retry", available: true, retries: p.ritento.scelta });
  }
  if (tranquillo(g, p)) {
    for (const d of g.storia.deductions) {
      if (p.notizie[d.clue]) continue;
      if (d.from.every((x) => p.notizie[x] && p.notizie[x] !== "smentita")) out.push({ id: `deduce:${d.id}`, text: `Metto insieme quello che so (${nomeOre(g, 1)})`, kind: "deduce", available: true });
    }
    for (const c of g.storia.beliefs) {
      if (p.convinzioni[c.id] !== "salda") continue;
      if (c.doubtedBy.some((x) => p.notizie[x] && p.notizie[x] !== "smentita")) out.push({ id: `rethink:${c.id}`, text: `Ci ripenso: «${c.text}» (${nomeOre(g, 1)})`, kind: "rethink", available: true });
    }
  }
  const buio = proprietaAttive(g, p).some((x) => x.def.cancelledBy && !x.annullata);
  for (const c of g.storia.combinations) {
    if (haCosa(p, c.item)) continue;
    // Accendere una luce ha senso solo dove qualcosa la luce annulla: il buio.
    if (g.storia.items.find((o) => o.id === c.item)?.properties?.includes("luce") && !buio) continue;
    if (c.from.every((x) => usa(g, p, x))) out.push({ id: `combine:${c.id}`, text: c.hours > 0 ? `${c.text} (${nomeOre(g, c.hours)})` : c.text, kind: "combine", available: true });
  }
  // Le cose che vedi qui (§7.3): prenderle non costa tempo, costa posto.
  for (const { cosa } of coseQui(g, p)) {
    const forza = forzaPer(g, p, cosa);
    const posti = postiDi(g, cosa);
    const costa = !ciSta(g, p, cosa) ? "non hai posto: dovrai lasciare qualcosa qui" : posti > 0 ? `occupa ${POSTI[posti] ?? `${posti} posti`}` : undefined;
    out.push({
      id: `take:${cosa}`,
      text: `Prendo ${nomeInFrase(g, p, cosa)}`,
      kind: "take",
      available: forza.ok,
      ...(forza.ok ? {} : { requiresText: forza.manca, closedBy: "strength" as const }),
      ...(costa ? { cost: costa } : {}),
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
function aChi(g: Engine, id: string): string {
  const n = nomePersonaInFrase(g, id);
  const art: Array<[RegExp, string]> = [[/^il /, "al "], [/^lo /, "allo "], [/^la /, "alla "], [/^l'/, "all'"], [/^i /, "ai "], [/^gli /, "agli "], [/^le /, "alle "]];
  for (const [re, a] of art) if (re.test(n)) return n.replace(re, a);
  return `a ${n}`;
}

/** Gli argomenti che hai: quelli di almeno una notizia che sai (§31). */
function argomentiTuoi(g: Engine, p: Game): string[] {
  return (g.storia.topics ?? []).filter((a) => g.storia.clues.some((n) => n.topic === a.id && p.notizie[n.id])).map((a) => a.id);
}

/**
 * Che cosa risponde adesso una persona su un argomento (§31): la prima risposta che vale, se
 * si fida abbastanza; altrimenti la sua versione per chi non si fida, oppure che non lo sa.
 * La chiave dice quale risposta è: la domanda torna fra le scelte solo quando cambia.
 */
export function rispostaDi(g: Engine, p: Game, persona: string, argomento: string): { chiave: string; testo: string; effetti: Effect[]; come: "full" | "guarded" | "dontKnow" } {
  const def = g.storia.people.find((x) => x.id === persona)!;
  const nonSa = { chiave: "non sa", testo: def.dontKnow ?? NON_SA, effetti: [], come: "dontKnow" as const };
  const i = (def.answers ?? []).findIndex((r) => r.topic === argomento && (!r.if || holds(g, p, r.if)));
  if (i < 0) return nonSa;
  const r = def.answers![i];
  if (dim(p, persona, "trust") >= (r.trust ?? 2)) return { chiave: String(i), testo: r.text, effetti: r.effects ?? [], come: "full" };
  if (r.guarded) return { chiave: `${i}:meno`, testo: r.guarded.text, effetti: r.guarded.effects ?? [], come: "guarded" };
  return nonSa;
}

/** Le domande che puoi fare qui: a chi c'è e ha delle risposte, degli argomenti che hai, se la risposta è nuova. */
function domande(g: Engine, p: Game): ChoiceView[] {
  const argomenti = argomentiTuoi(g, p);
  if (!argomenti.length) return [];
  const out: ChoiceView[] = [];
  for (const x of g.storia.people) {
    if (!x.answers?.length || doveSta(g, p, x.id) !== p.scena) continue;
    for (const a of argomenti) {
      const arg = g.storia.topics!.find((y) => y.id === a)!;
      if (arg.person === x.id || p.chiesti[`${x.id}:${a}`] === rispostaDi(g, p, x.id, a).chiave) continue;
      out.push({ id: `ask:${x.id}:${a}`, text: `Chiedo ${aChi(g, x.id)} ${arg.text}`, kind: "ask", available: true, person: x.id, topic: a });
    }
  }
  return out;
}

/** Prende da terra, nella scena in cui sei, una cosa per cui c'è posto. */
function prendiDaTerra(g: Engine, p: Game, id: string, eventi: Event[]): void {
  const n = p.posate[p.scena]?.[id] ?? 0;
  if (n <= 0) throw new Error(`Qui non c'è: ${id}`);
  delete p.posate[p.scena][id];
  p.cose[id] = (p.cose[id] ?? 0) + n;
  delete p.prende;
  eventi.push({ kind: "item", text: `Prendi: ${nomeInFrase(g, p, id)}.`, data: datiCosa(g, p, id, "taken", n) });
}

/** La scelta di chi gioca quando non ha posto (§7.3). */
function risolviPosto(g: Engine, p: Game, id: string, eventi: Event[]): Uscita {
  const resta = { verso: p.scena, tempo: 0 };
  const v = sceltePosto(g, p).find((x) => x.id === id);
  if (!v) throw new Error(`Scelta inesistente: ${id}`);
  const nuova = p.prende?.cosa;
  const [, azione, a, b] = id.split(":");
  if (azione === "none") {
    delete p.prende;
    return resta;
  }
  if (azione === "drop") {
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
  eventi.push({ kind: "item", text: `${nomePersona(g, a)} porta per te: ${nomeInFrase(g, p, cosa)}.`, data: datiCosa(g, p, cosa, "carried", n, { companion: a }) });
  return resta;
}

export function view(g: Engine, p: Game): View {
  normalizza(p);
  const scena = scenaDi(g, p.scena);
  const luogo = luogoDi(g, p);
  const mom = momentoDi(g, p);
  const scelte: ChoiceView[] = [];
  let confronto: View["confrontation"];
  let sospeso: View["pending"];

  if (!p.finita && scena.confrontation && p.confronto) {
    const c = p.confronto;
    const avv = g.amb.opponents.find((a) => a.id === c.avversario)!;
    confronto = { opponent: avv.name, opponentId: avv.id, nature: avv.nature === "advances" ? "chi avanza" : "chi si chiude", cover: nomeGrado(c.esposizione), grade: c.esposizione, window: c.esposizione === 2 && !c.inDifesa, defending: c.inDifesa };
  }

  if (p.finita) {
    /* niente scelte */
  } else if (p.quasi) {
    const q = p.quasi;
    const azione = g.scene.get(q.scena)?.choices?.find((x) => x.id === q.scelta)?.text ?? q.scelta;
    sospeso = { kind: "almost", text: "Ti è mancato poco. Scegli tu come va a finire.", check: { scene: q.scena, choice: q.scelta, action: azione, grade: q.grado } };
    scelte.push(...scelteQuasi(g, p));
  } else if (p.ripensa) {
    const c = g.storia.beliefs.find((x) => x.id === p.ripensa)!;
    sospeso = { kind: "rethink", text: `Ci ripensi: «${c.text}»` };
    scelte.push({ id: "rethink:letGo", text: c.letGo.text, kind: "rethink", available: true });
    scelte.push({ id: "rethink:keep", text: c.keep.text, kind: "rethink", available: true });
  } else if (p.prende || sovraccarico(g, p)) {
    sospeso = p.prende
      ? { kind: "slot", text: `Non hai più posto per ${nomeInFrase(g, p, p.prende.cosa)}. Che cosa fai?` }
      : { kind: "slot", text: `Non riesci a portare tutto: occupi ${occupati(g, p)} posti, e adesso ne hai ${capienza(g, p)}. Che cosa lasci qui?` };
    scelte.push(...sceltePosto(g, p));
  } else if (scena.confrontation && p.confronto) {
    const c = p.confronto;
    const avv = g.amb.opponents.find((a) => a.id === c.avversario)!;
    if (c.inDifesa) {
      for (const capId of g.amb.defense) {
        const cap = capDi(g, capId);
        const imp = impedimento(g, p, capId);
        const quadro = checkFrame(g, p, { azione: `Mi difendo (${cap.name})`, capacita: capId, soglia: avv.defenseThreshold!, posta: postaAvversario(g, avv.id, c.ultimoGrado), mortale: armaUccide(g, avv.id, c.ultimoGrado), chiave: `${scena.id}:difesa`, gradoFisso: { testo: "il grado della tua ultima azione", grado: c.ultimoGrado } });
        scelte.push({ id: `defend:${capId}`, text: `Mi difendo: ${cap.name}`, kind: "defend", available: !imp, requiresText: imp, closedBy: imp ? "wound" : undefined, frame: quadro });
      }
      // Se nessuna difesa è possibile, il colpo arriva: chi gioca lo vede e lo accetta, non resta bloccato.
      if (!scelte.some((s) => s.available)) {
        scelte.push({ id: "takeHit", text: `Non posso difendermi: subisco il colpo. ${postaAvversario(g, avv.id, c.ultimoGrado)}`, kind: "defend", available: true });
      }
    } else if (c.esposizione === 2) {
      for (const f of scena.confrontation.endings) scelte.push({ id: `end:${f.id}`, text: f.text, kind: "window", available: true, ...(f.noReturn ? { noReturn: true } : {}) });
    } else {
      for (const pd of avv.weakPoints) {
        const aperta = !pd.requires || holds(g, p, pd.requires);
        if (!aperta && !pd.requiresText) continue;
        const imp = impedimento(g, p, pd.skill);
        const posta = `${postaAvversario(g, avv.id, 2)} Se riesci, lo scopri di ${pd.grades === 1 ? "un grado" : "due gradi"}.`;
        const quadro = checkFrame(g, p, { azione: pd.text, capacita: pd.skill, soglia: pd.threshold, persona: avv.person, posta, mortale: armaUccide(g, avv.id, 2), chiave: `${scena.id}:debole:${pd.id}` });
        scelte.push({ id: `weak:${pd.id}`, text: pd.text, kind: "check", available: aperta && !imp, requiresText: aperta ? imp : pd.requiresText, closedBy: !aperta ? "requirement" : imp ? "wound" : undefined, frame: quadro });
      }
      const parl = scena.confrontation.talk;
      if (parl && !c.parlato) {
        const aperta = !parl.requires || holds(g, p, parl.requires);
        const quadro = checkFrame(g, p, { azione: parl.text, capacita: parl.skill, soglia: parl.threshold, persona: avv.person, posta: "Se non riesci, questa porta si chiude per tutto il confronto.", chiave: `${scena.id}:parlare`, unColpoSolo: true, esitoRiesci: parl.success });
        scelte.push({ id: "talk", text: parl.text, kind: "talk", available: aperta, requiresText: aperta ? undefined : parl.requiresText, closedBy: aperta ? undefined : "requirement", frame: quadro });
      }
      scelte.push({ id: "leave", text: scena.confrontation.leave.text, kind: "leave", available: true, fallback: true });
    }
  } else {
    scelte.push(...scelteAutomatiche(g, p, scena).filter((s) => s.id === "retry"));
    scelte.push(...scelteScritte(g, p, scena));
    scelte.push(...scelteAutomatiche(g, p, scena).filter((s) => s.id !== "retry"));
  }

  return {
    scene: { id: scena.id, title: scena.title, text: testoDi(g, p, scena.text), place: luogo.name, period: mom.name, presentation: scena.presentation },
    status: statoVista(g, p),
    memory: memoriaVista(g, p),
    confrontation: confronto,
    pending: sospeso,
    choices: scelte,
    ending: p.finita ? FINALE[p.finita.tipo] : undefined,
  };
}

// ---------------------------------------------------------------------------
// Agire
// ---------------------------------------------------------------------------

/** Tira i dadi di una prova. `chi` dice con quale capacità, e quale compagno la fa. */
function tira(p: Game, q: Frame, chi: { skill: string; actor?: string }, eventi: Event[]): Band {
  const r = q.odds;
  const t = rollTwoDice(p.rng);
  p.rng = t.stato;
  const totale = t.totale + r.bonus;
  const margine = totale - r.threshold;
  const f = bandOf(margine);
  const b = r.bonus >= 0 ? `+ ${r.bonus}` : `− ${-r.bonus}`;
  eventi.push({
    kind: "roll",
    text: `${q.action}: ${t.dadi[0]} + ${t.dadi[1]} ${b} = ${totale} contro ${r.threshold}. ${BAND_NAMES[f]}, ${GRADE_NAMES[q.grade].toLowerCase()}.`,
    data: { dice: t.dadi, bonus: r.bonus, total: totale, threshold: r.threshold, margin: margine, band: f, grade: q.grade, action: q.action, ...chi },
  });
  return f;
}

function esito(eventi: Event[], fascia: Band, grado: Grade, result: OutcomeData["result"], come: string): void {
  eventi.push({ kind: "outcome", text: `${BAND_NAMES[fascia]}, ${GRADE_NAMES_LOWER[grado]}: ${come}.`, data: { band: fascia, grade: grado, result, how: come } });
}

function consumaPreparazioni(g: Engine, p: Game): void {
  p.preparazioni = p.preparazioni.filter((x) => g.amb.preparations.find((d) => d.id === x.id)?.duration !== "check");
}

function mostraCrescita(g: Engine, p: Game, capacita: string, tentativi: number, fascia: Band, eventi: Event[]): void {
  const prima = p.primaVolta[capacita];
  if (prima === undefined) p.primaVolta[capacita] = { tentativi, fascia };
  else {
    const nome = capDi(g, capacita).name;
    const t = (n: number) => (n === 1 ? "al primo tentativo" : `al tentativo numero ${n}`);
    eventi.push({ kind: "growth", text: `${nome}: ${BAND_NAMES[fascia].toLowerCase()}, ${t(tentativi)}. La prima volta: ${BAND_NAMES[prima.fascia].toLowerCase()}, ${t(prima.tentativi)}.`, data: { change: "compared", skill: capacita, attempts: tentativi, band: fascia, first: { attempts: prima.tentativi, band: prima.fascia } } });
  }
}

/** Il costo di chi ottiene ciò che voleva, al grado dato (§28.6). */
function costoOttenuto(g: Engine, p: Game, grado: Grade, pr: Check | undefined, dove: { scene: string; choice: string }, eventi: Event[]): number {
  let tempo = 0;
  if (grado >= 1) aggiungiTraccia(g, p, luogoDi(g, p).zone, 1, eventi);
  if (grado === 2) {
    if (pr?.price) {
      eventi.push({ kind: "price", text: `Il prezzo: ${pr.price.text}`, data: { price: "written", ...dove } });
      tempo += applica(g, p, pr.price.effects, eventi);
    } else tempo += prezzoPredefinito(g, p, eventi);
  }
  return tempo;
}

/** Il rovescio (§28.5): Traccia, logorio, il travestimento perso, gli effetti della scena. Le ferite vanno a chi ha agito. */
function rovescio(g: Engine, p: Game, capacita: string, pr: Check, usati: string[], eventi: Event[], attore?: string): number {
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
function dopoAiuto(g: Engine, p: Game, pr: Check, rovesciata: boolean, eventi: Event[], modo?: string): void {
  const [tipo, chi] = (modo ?? "").split(":");
  const aiutante = tipo === "help" ? chi : pr.helper;
  if (aiutante && puoAiutare(p, aiutante)) {
    cambiaPersona(g, p, aiutante, { debt: -1 }, eventi, "ti ha aiutato", { because: "helped" });
    if (rovesciata) cambiaPersona(g, p, aiutante, { grudge: 1 }, eventi, "ci è finito dentro con te", { because: "dragged" });
  }
  if (tipo === "by" && rovesciata) cambiaPersona(g, p, chi, { grudge: 1 }, eventi, "ha pagato al posto tuo", { because: "paid" });
}

type Uscita = { verso: string; tempo: number };

/** Una prova fuori dal confronto: il tiro, la fascia, il costo (§28). `q` è il quadro che chi gioca ha letto: si tira con quello. */
function risolviProva(g: Engine, p: Game, scena: Scene, s: Choice, q: Frame, eventi: Event[], modo?: string): Uscita {
  const pr = s.check!;
  const chiave = `${scena.id}:${s.id}`;
  const spec = specDi(scena, s, modo);
  const attore = spec.attore;
  const cap = capDi(g, pr.skill);
  const usati = attrezzi(g, p, cap.id, voceDi(g, pr.threshold).kinds ?? []);
  p.tentativi[chiave] = (p.tentativi[chiave] ?? 0) + 1;
  const chi = { skill: cap.id, ...(attore ? { actor: attore } : {}) };
  const fascia: Band = q.odds.noRoll ? "success" : tira(p, q, chi, eventi);
  if (q.odds.noRoll) eventi.push({ kind: "noRoll", text: `${s.text}: è sotto Facile, non si tira.`, data: { grade: q.grade, action: s.text, ...chi } });
  consumaPreparazioni(g, p);
  if (pr.oneShot) p.usate[chiave] = true;
  if (g.amb.socialSkills.fear.includes(cap.id) && pr.person && (fascia === "full" || fascia === "success")) cambiaPersona(g, p, pr.person, { fear: 1, grudge: 1 }, eventi, "l'hai minacciato", { because: "threatened" });

  if (fascia === "almost") {
    p.quasi = { tipo: "prova", modo, scena: scena.id, scelta: s.id, grado: q.grade, capacita: cap.id, chiave };
    esito(eventi, fascia, q.grade, "pending", "scegli tu");
    return { verso: scena.id, tempo: 0 };
  }

  if (fascia === "full" || fascia === "success") {
    let tempo = 0;
    if (!attore) {
      tacca(g, p, cap.id, eventi);
      mostraCrescita(g, p, cap.id, p.tentativi[chiave], fascia, eventi);
    }
    delete p.tentativi[chiave];
    esito(eventi, fascia, q.grade, "success", attore ? `${nomePersona(g, attore)} ci riesce` : "ottieni ciò che volevi");
    tempo += costoOttenuto(g, p, q.grade, pr, { scene: scena.id, choice: s.id }, eventi);
    if (fascia === "full") tempo -= dono(g, p, pr, s, { scene: scena.id, choice: s.id }, eventi);
    dopoAiuto(g, p, pr, false, eventi, modo);
    tempo += applica(g, p, pr.success.effects, eventi);
    return { verso: pr.success.goTo, tempo };
  }

  // Non riesci: la notizia, a ogni grado (§28.4).
  let tempo = 0;
  esito(eventi, fascia, q.grade, q.grade === 2 ? "reversal" : "failure", q.grade === 2 ? "il rovescio" : q.grade === 1 ? "non ottieni, e la scena si complica" : "non ottieni, ma impari qualcosa");
  tempo += applica(g, p, [{ clue: pr.failure.clue }], eventi);
  for (const st of [...p.statiAnimo]) if (g.amb.moods.find((x) => x.id === st.id)?.fades.onFirstFailure) passaStatoAnimo(g, p, st.id, eventi);
  for (const id of usati) if (g.storia.items.find((o) => o.id === id)?.fragile) rompi(g, p, id, eventi);
  if (q.grade === 2) {
    if (!pr.reversal) throw new Error(`La prova ${chiave} è allo scoperto e non ha un rovescio.`);
    tempo += rovescio(g, p, cap.id, pr, usati, eventi, attore);
    dopoAiuto(g, p, pr, true, eventi, modo);
    return { verso: pr.reversal.goTo, tempo };
  }
  if (q.grade === 1) {
    aggiungiTraccia(g, p, luogoDi(g, p).zone, 1, eventi);
    tempo += complicazione(g, p, eventi);
  }
  tempo += applica(g, p, pr.failure.effects, eventi);
  dopoAiuto(g, p, pr, false, eventi, modo);
  if (!pr.oneShot) p.ritento = { scena: scena.id, scelta: s.id, verso: pr.failure.goTo };
  return { verso: pr.failure.goTo, tempo };
}

/** Il dono di In pieno (§28.1). Restituisce le ore risparmiate. */
function dono(g: Engine, p: Game, pr: Check, s: Choice, dove: { scene: string; choice: string }, eventi: Event[]): number {
  if (pr.bonus) {
    eventi.push({ kind: "bonus", text: `In più: ${pr.bonus.text}`, data: { bonus: "written", ...dove } });
    applica(g, p, pr.bonus.effects, eventi);
    return 0;
  }
  if (!p.notizie[pr.failure.clue]) {
    eventi.push({ kind: "bonus", text: "In più: vedi anche ciò che avresti scoperto non riuscendo.", data: { bonus: "clue" } });
    applica(g, p, [{ clue: pr.failure.clue }], eventi);
    return 0;
  }
  const ore = (s.effects ?? []).reduce((n, e) => n + ("time" in e ? e.time : 0), 0);
  if (ore > 0) {
    eventi.push({ kind: "bonus", text: "In più: fai presto, e risparmi un'ora.", data: { bonus: "hour" } });
    return 1;
  }
  return 0;
}

/** La scelta di chi gioca dopo un Quasi (§28.3). */
function risolviQuasi(g: Engine, p: Game, id: string, eventi: Event[]): Uscita {
  const q = p.quasi!;
  delete p.quasi;
  const scena = scenaDi(g, q.scena);
  const resta = { verso: scena.id, tempo: 0 };

  if (q.tipo === "difesa") return risolviQuasiDifesa(g, p, id, eventi);
  if (q.tipo === "debole" || q.tipo === "parlare") {
    const c = p.confronto!;
    const avv = g.amb.opponents.find((a) => a.id === c.avversario)!;
    if (id === "almost:giveUp") {
      esito(eventi, "almost", q.grado, "giveUp", "lasci perdere");
      if (q.grado >= 1) aggiungiTraccia(g, p, luogoDi(g, p).zone, 1, eventi);
      if (avv.nature === "advances") reazione(g, p, scena, false, eventi);
      return resta;
    }
    const su = Math.min(2, q.grado + 1) as Grade;
    esito(eventi, "almost", q.grado, "all", `ci riesci, ma adesso sei ${GRADE_NAMES_LOWER[su]}`);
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
  const attore = q.modo?.startsWith("by:") ? q.modo.slice("by:".length) : undefined;
  if (id === "almost:all") {
    if (!tuttoPossibile(g, pr, q.grado)) throw new Error("Allo scoperto non si può prendere tutto, se tutto è la fine della storia.");
    if (!attore) tacca(g, p, q.capacita, eventi);
    delete p.tentativi[q.chiave];
    dopoAiuto(g, p, pr, q.grado === 2, eventi, q.modo);
    if (q.grado < 2) {
      // Tutto si paga come chi riesce allo scoperto: una tacca di Traccia e il prezzo (§28.3).
      esito(eventi, "almost", q.grado, "all", "prendi tutto, e paghi il prezzo");
      let tempo = costoOttenuto(g, p, 2, pr, { scene: scena.id, choice: s.id }, eventi);
      tempo += applica(g, p, pr.success.effects, eventi);
      return { verso: pr.success.goTo, tempo };
    }
    esito(eventi, "almost", q.grado, "allReversal", "prendi tutto, e arriva il rovescio lo stesso");
    const dentro = (scenaDi(g, pr.success.goTo).onEnter ?? []).filter((e) => !("time" in e));
    let tempo = applica(g, p, [...(pr.success.effects ?? []), ...dentro], eventi);
    tempo += rovescio(g, p, q.capacita, pr, usati, eventi, attore);
    return { verso: pr.reversal!.goTo, tempo };
  }
  if (id === "almost:half") {
    const m = pr.half;
    if (!m) throw new Error("Questa prova non ha una metà.");
    esito(eventi, "almost", q.grado, "half", "ti accontenti della metà");
    delete p.tentativi[q.chiave];
    let tempo = costoOttenuto(g, p, q.grado, pr, { scene: scena.id, choice: s.id }, eventi);
    if ("fallback" in m) {
      // La metà è ciò che dà il ripiego, non ciò che costa: il suo prezzo l'hai già pagato con il tiro (§28.3).
      const r = (scena.choices ?? []).find((x) => x.id === m.fallback)!;
      tempo += applica(g, p, (r.effects ?? []).filter(dona), eventi);
      return { verso: r.goTo ?? scena.id, tempo };
    }
    tempo += applica(g, p, m.effects, eventi);
    return { verso: m.goTo, tempo };
  }
  if (id === "almost:giveUp") {
    // Chi si ritira in tempo vede almeno quanto chi non riesce: la notizia del Non riesci (§28.3).
    esito(eventi, "almost", q.grado, "giveUp", "lasci perdere, e scopri qualcosa sull'ostacolo");
    if (q.grado >= 1) aggiungiTraccia(g, p, luogoDi(g, p).zone, 1, eventi);
    return { verso: scena.id, tempo: applica(g, p, [{ clue: pr.failure.clue }], eventi) };
  }
  throw new Error(`Scelta del Quasi inesistente: ${id}`);
}

function risolviQuasiDifesa(g: Engine, p: Game, id: string, eventi: Event[]): Uscita {
  const c = p.confronto!;
  const avv = g.amb.opponents.find((a) => a.id === c.avversario)!;
  const arma = g.amb.weapons.find((a) => a.id === avv.danger.weapon)!;
  const resta = { verso: c.scena, tempo: 0 };
  if (id === "almost:graze") {
    const gr = c.ultimoGrado === 1 ? arma.inSight : arma.inTheOpen;
    const lieve = ({ death: "mortal", mortal: "serious", serious: "light", light: null } as const)[gr];
    esito(eventi, "almost", c.ultimoGrado, "graze", "il colpo ti prende di striscio");
    if (lieve) ferisci(g, p, `un colpo di striscio (${arma.name})`, lieve, arma.hits, arma.kind, eventi, arma.scar);
    else eventi.push({ kind: "wound", text: "Il colpo ti sfiora appena.", data: { change: "unhurt" } });
    return resta;
  }
  if (id === "almost:loseGround") {
    esito(eventi, "almost", c.ultimoGrado, "loseGround", "eviti la ferita, e perdi qualcosa");
    if (avv.loss) {
      eventi.push({ kind: "price", text: avv.loss.text, data: { price: "loss", opponent: avv.id } });
      return { verso: c.scena, tempo: applica(g, p, avv.loss.effects, eventi) };
    }
    aggiungiTraccia(g, p, luogoDi(g, p).zone, 1, eventi);
    return resta;
  }
  throw new Error(`Scelta del Quasi inesistente: ${id}`);
}

/** L'avversario si scopre di `gradi`: se arriva allo scoperto si apre la finestra, altrimenti reagisce. */
function scopri(g: Engine, p: Game, scena: Scene, gradi: number, eventi: Event[]): Uscita {
  const c = p.confronto!;
  const avv = g.amb.opponents.find((a) => a.id === c.avversario)!;
  c.esposizione = Math.min(2, c.esposizione + gradi) as Grade;
  eventi.push({ kind: "confrontation", text: `${avv.name} è ${nomeGrado(c.esposizione)}.`, data: { opponent: avv.id, grade: c.esposizione, change: "exposed" } });
  if (c.esposizione === 2) eventi.push({ kind: "confrontation", text: "Si apre la finestra: decidi tu come finisce.", data: { opponent: avv.id, grade: c.esposizione, change: "window" } });
  else reazione(g, p, scena, false, eventi);
  return { verso: scena.id, tempo: 0 };
}

/** La reazione dell'avversario dopo la tua azione (§32). */
function reazione(g: Engine, p: Game, scena: Scene, fallita: boolean, eventi: Event[]): void {
  const c = p.confronto!;
  const avv = g.amb.opponents.find((a) => a.id === c.avversario)!;
  if (avv.nature === "withdraws") {
    if (fallita && c.esposizione > c.partenza) {
      c.esposizione = (c.esposizione - 1) as Grade;
      eventi.push({ kind: "confrontation", text: `${avv.name} si ricopre: ora è ${nomeGrado(c.esposizione)}.`, data: { opponent: avv.id, grade: c.esposizione, change: "covered" } });
    }
    if (fallita && c.ultimoGrado === 2) {
      if (avv.danger.weapon) {
        c.inDifesa = true;
        eventi.push({ kind: "confrontation", text: `${avv.name} ti attacca.`, data: { opponent: avv.id, grade: c.esposizione, change: "attacks" } });
      } else if (avv.danger.social && scena.confrontation?.ifCaught) {
        eventi.push({ kind: "confrontation", text: `${avv.name}: ${avv.danger.social}.`, data: { opponent: avv.id, grade: c.esposizione, change: "danger" } });
        p.deviazione = scena.confrontation.ifCaught;
      }
    }
  } else {
    if (c.esposizione < 2) c.esposizione = (c.esposizione + 1) as Grade;
    eventi.push({ kind: "confrontation", text: `${avv.name} si avvicina: ora è ${nomeGrado(c.esposizione)}.`, data: { opponent: avv.id, grade: c.esposizione, change: "advances" } });
    if (c.esposizione >= 1 && avv.danger.weapon) {
      c.inDifesa = true;
      eventi.push({ kind: "confrontation", text: `${avv.name} ti è addosso e colpisce.`, data: { opponent: avv.id, grade: c.esposizione, change: "attacks" } });
    }
  }
}

function agisciConfronto(g: Engine, p: Game, scena: Scene, id: string, eventi: Event[]): Uscita | null {
  const c = p.confronto!;
  const conf = scena.confrontation!;
  const avv = g.amb.opponents.find((a) => a.id === c.avversario)!;
  const resta = { verso: scena.id, tempo: 0 };

  if (id.startsWith("defend:") || id === "takeHit") {
    if (!c.inDifesa) throw new Error("Non c'è niente da cui difendersi.");
    const capId = id.slice("defend:".length);
    const v = view(g, p).choices.find((x) => x.id === id);
    if (!v || !v.available || (id !== "takeHit" && !v.frame)) throw new Error(`Difesa non disponibile: ${capId}`);
    const f: Band = id === "takeHit" ? "failure" : tira(p, v.frame!, { skill: capId }, eventi);
    c.inDifesa = false;
    const arma = g.amb.weapons.find((a) => a.id === avv.danger.weapon)!;
    if (c.ultimoGrado === 0) {
      esito(eventi, f, 0, "avoided", "al coperto il colpo non ti raggiunge");
      return resta;
    }
    if (f === "full" || f === "success") {
      tacca(g, p, capId, eventi);
      esito(eventi, f, c.ultimoGrado, "avoided", f === "full" ? "eviti il colpo, e lui resta sbilanciato" : "eviti il colpo");
      aggiungiTraccia(g, p, luogoDi(g, p).zone, 1, eventi);
      if (f === "full") return scopri(g, p, scena, 1, eventi);
      return resta;
    }
    if (f === "almost") {
      p.quasi = { tipo: "difesa", scena: scena.id, scelta: id, grado: c.ultimoGrado, capacita: capId, chiave: `${scena.id}:difesa` };
      esito(eventi, f, c.ultimoGrado, "pending", "scegli tu");
      return resta;
    }
    const gr = c.ultimoGrado === 1 ? arma.inSight : arma.inTheOpen;
    esito(eventi, f, c.ultimoGrado, "hit", "il colpo ti prende");
    ferisci(g, p, `un colpo (${arma.name})`, gr, arma.hits, arma.kind, eventi, arma.scar);
    aggiungiTraccia(g, p, luogoDi(g, p).zone, 1, eventi);
    return resta;
  }

  if (id.startsWith("end:")) {
    if (c.esposizione !== 2 || c.inDifesa) throw new Error("La finestra non è aperta.");
    const f = conf.endings.find((x) => `end:${x.id}` === id);
    if (!f) throw new Error(`Fine inesistente: ${id}`);
    return { verso: f.goTo, tempo: applica(g, p, f.effects, eventi) };
  }

  if (c.inDifesa) throw new Error("Prima devi difenderti.");
  if (c.esposizione === 2) throw new Error("La finestra è aperta: scegli come finisce.");

  if (id === "leave") return { verso: conf.leave.goTo, tempo: applica(g, p, conf.leave.effects, eventi) };

  if (id === "talk") {
    const parl = conf.talk;
    if (!parl || c.parlato) throw new Error("Non puoi più parlare.");
    if (parl.requires && !holds(g, p, parl.requires)) throw new Error("Scelta chiusa.");
    const q = checkFrame(g, p, { azione: parl.text, capacita: parl.skill, soglia: parl.threshold, persona: avv.person, posta: "", chiave: `${scena.id}:parlare`, unColpoSolo: true });
    c.parlato = true;
    c.ultimoGrado = q.grade;
    const f = tira(p, q, { skill: parl.skill }, eventi);
    consumaPreparazioni(g, p);
    if (f === "almost") {
      p.quasi = { tipo: "parlare", scena: scena.id, scelta: "talk", grado: q.grade, capacita: parl.skill, chiave: `${scena.id}:parlare` };
      esito(eventi, f, q.grade, "pending", "scegli tu");
      return resta;
    }
    if (q.grade >= 1) aggiungiTraccia(g, p, luogoDi(g, p).zone, 1, eventi);
    if (f === "full" || f === "success") {
      esito(eventi, f, q.grade, "success", "ti ascolta");
      tacca(g, p, parl.skill, eventi);
      return { verso: parl.success.goTo, tempo: applica(g, p, parl.success.effects, eventi) };
    }
    esito(eventi, f, q.grade, "failure", "non ti ascolta, e non ti ascolterà più");
    reazione(g, p, scena, true, eventi);
    return resta;
  }

  if (id.startsWith("weak:")) {
    const pd = avv.weakPoints.find((x) => `weak:${x.id}` === id);
    if (!pd) throw new Error(`Punto debole inesistente: ${id}`);
    if (pd.requires && !holds(g, p, pd.requires)) throw new Error("Scelta chiusa.");
    if (impedimento(g, p, pd.skill)) throw new Error("Una ferita te lo impedisce.");
    // La chiave interna dei tentativi resta quella di prima, «scena:debole:punto», anche ora che la scelta si chiama «weak:punto».
    const chiave = `${scena.id}:debole:${pd.id}`;
    const q = checkFrame(g, p, { azione: pd.text, capacita: pd.skill, soglia: pd.threshold, persona: avv.person, posta: "", chiave });
    c.ultimoGrado = q.grade;
    const f = tira(p, q, { skill: pd.skill }, eventi);
    consumaPreparazioni(g, p);
    if (f === "almost") {
      p.quasi = { tipo: "debole", scena: scena.id, scelta: id, grado: q.grade, capacita: pd.skill, chiave };
      esito(eventi, f, q.grade, "pending", "scegli tu");
      return resta;
    }
    if (q.grade >= 1) aggiungiTraccia(g, p, luogoDi(g, p).zone, 1, eventi);
    if (f === "full" || f === "success") {
      tacca(g, p, pd.skill, eventi);
      esito(eventi, f, q.grade, "success", f === "full" ? "lo scopri più di quanto speravi" : "lo scopri");
      return scopri(g, p, scena, pd.grades + (f === "full" ? 1 : 0), eventi);
    }
    esito(eventi, f, q.grade, "failure", "non lo scopri");
    reazione(g, p, scena, true, eventi);
    return resta;
  }
  return null;
}

function entra(g: Engine, p: Game, verso: string, eventi: Event[]): void {
  const primaLuogo = luogoDi(g, p).id;
  const da = p.scena;
  p.scena = verso;
  const scena = scenaDi(g, verso);
  eventi.push({ kind: "scene", text: "", data: { from: da, to: verso, fromPlace: primaLuogo, toPlace: scena.place } });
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

/**
 * La storia è stata deviata (una scadenza piena, la morte, un agguato): si va subito dove porta, anche
 * quando succede mentre si entra in una scena, perché quella scena costa ore o cambia il mondo. Chi è
 * morto, o ha perso la nave, non sceglie più niente; e ciò che era in sospeso non lo aspetta (§15.4, §38).
 */
export function seguiDeviazione(g: Engine, p: Game, eventi: Event[]): void {
  // Il limite serve soltanto se un'ambientazione fa girare in tondo i suoi agguati.
  for (let giri = 0; p.deviazione && !p.finita && giri < 20; giri++) {
    const verso = p.deviazione;
    delete p.deviazione;
    delete p.quasi;
    delete p.ripensa;
    delete p.prende;
    if (verso !== p.scena) entra(g, p, verso, eventi);
  }
  // Una scena finale chiude la storia: ciò che succederebbe dopo non conta più.
  if (p.finita) delete p.deviazione;
}

function agisciAutomatica(g: Engine, p: Game, scena: Scene, id: string, eventi: Event[]): Uscita | null {
  const v = scelteAutomatiche(g, p, scena).find((x) => x.id === id);
  if (!v) return null;
  if (id === "retry") return { verso: p.ritento!.scena, tempo: 0 };
  if (id.startsWith("deduce:")) {
    const d = g.storia.deductions.find((x) => `deduce:${x.id}` === id)!;
    eventi.push({ kind: "text", text: d.text });
    applica(g, p, [{ clue: d.clue }], eventi);
    return { verso: scena.id, tempo: 1 };
  }
  if (id.startsWith("rethink:")) {
    p.ripensa = id.slice("rethink:".length);
    return { verso: scena.id, tempo: 1 };
  }
  if (id.startsWith("combine:")) {
    const c = g.storia.combinations.find((x) => `combine:${x.id}` === id)!;
    for (const x of c.consumes ?? []) applica(g, p, [{ item: x, amount: -1 }], eventi);
    applica(g, p, [{ item: c.item, amount: 1 }], eventi);
    return { verso: scena.id, tempo: c.hours };
  }
  if (id.startsWith("ask:")) {
    // Una domanda non costa tempo (§31): la risposta è nella scena, e la domanda si esaurisce.
    const persona = v.person!, argomento = v.topic!;
    const r = rispostaDi(g, p, persona, argomento);
    p.chiesti[`${persona}:${argomento}`] = r.chiave;
    eventi.push({ kind: "answer", text: r.testo, data: { person: persona, topic: argomento, answer: r.come } });
    return { verso: scena.id, tempo: applica(g, p, r.effetti, eventi) };
  }
  if (id.startsWith("take:")) {
    if (!v.available) throw new Error(`Non puoi prenderla: ${v.requiresText}`);
    const cosa = id.slice("take:".length);
    if (ciSta(g, p, cosa)) prendiDaTerra(g, p, cosa, eventi);
    else p.prende = { cosa, scena: scena.id };
    return { verso: scena.id, tempo: 0 };
  }
  return null;
}

function risolviRipensa(g: Engine, p: Game, id: string, eventi: Event[]): Uscita {
  const c = g.storia.beliefs.find((x) => x.id === p.ripensa)!;
  delete p.ripensa;
  if (id === "rethink:letGo") {
    delete p.convinzioni[c.id];
    eventi.push({ kind: "belief", text: `Non ci credi più: «${c.text}»`, data: { belief: c.id, change: "letGo" } });
    return { verso: p.scena, tempo: applica(g, p, c.letGo.effects, eventi) };
  }
  if (id === "rethink:keep") {
    p.convinzioni[c.id] = "in dubbio";
    eventi.push({ kind: "belief", text: `Ci credi ancora: ${c.text}`, data: { belief: c.id, change: "kept" } });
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
 * Come `act`, restituisce una partita nuova e gli eventi.
 */
export function passHours(g: Engine, p0: Game, ore: number): { game: Game; events: Event[] } {
  const p = clona(p0);
  normalizza(p);
  const eventi: Event[] = [];
  avanza(g, p, ore, eventi);
  seguiDeviazione(g, p, eventi);
  return { game: p, events: eventi };
}

/**
 * Solo per le prove di chi costruisce un gioco: porta la partita in una scena, con i fatti
 * indicati, senza passare dalle regole. Gli effetti d'ingresso della scena non si applicano.
 */
export function jumpTo(g: Engine, p0: Game, scena: string, fatti: Record<string, true> = {}): Game {
  scenaDi(g, scena);
  const p = clona(p0);
  p.scena = scena;
  Object.assign(p.fatti, fatti);
  return p;
}

export function act(g: Engine, p0: Game, sceltaId: string): { game: Game; events: Event[] } {
  const p = normalizza(clona(p0));
  const eventi: Event[] = [];
  if (p.finita) throw new Error("La partita è finita.");
  const scena = scenaDi(g, p.scena);
  let uscita: Uscita | null = null;

  if (p.quasi) {
    if (!sceltaId.startsWith("almost:")) throw new Error("Prima scegli come va a finire il Quasi.");
    uscita = risolviQuasi(g, p, sceltaId, eventi);
  } else if (p.ripensa) {
    uscita = risolviRipensa(g, p, sceltaId, eventi);
  } else if (p.prende || sovraccarico(g, p)) {
    if (!sceltaId.startsWith("slot:")) throw new Error("Prima decidi che cosa portare.");
    uscita = risolviPosto(g, p, sceltaId, eventi);
  } else if (sceltaId.startsWith("drop:")) {
    // Lasciare una cosa quando vuoi (§7.3): non costa tempo, e non sta fra le scelte della scena, per non allungarle.
    if (scena.confrontation && p.confronto) throw new Error("Nel mezzo di un confronto non si posa niente.");
    const id = sceltaId.slice("drop:".length);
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
    const v0 = scelteScritte(g, p, scena).find((x) => x.id === base);
    const v = modo ? v0?.variants?.find((x) => x.id === sceltaId) : v0;
    if (!v || !v.available) throw new Error(`Scelta non disponibile: ${sceltaId}`);
    if (s.onceOnly) p.usate[`${scena.id}:${s.id}`] = true;
    if (s.check) {
      // Si tira con il quadro che chi gioca ha appena letto (§20): prima del tiro non cambia niente.
      // L'ora di un nuovo tentativo passa dopo, insieme al tempo che la scelta chiede (§22).
      const q = checkFrame(g, p, specDi(scena, s, modo));
      const nuovoTentativo = q.isRetry ? 1 : 0;
      const tempoScelta = applica(g, p, s.effects, eventi);
      uscita = risolviProva(g, p, scena, s, q, eventi, modo);
      uscita.tempo += tempoScelta + nuovoTentativo;
    } else {
      uscita = { verso: s.goTo ?? scena.id, tempo: applica(g, p, s.effects, eventi) };
    }
  }

  if (uscita.tempo > 0) avanza(g, p, uscita.tempo, eventi);
  if (!p.deviazione && uscita.verso !== p.scena) entra(g, p, uscita.verso, eventi);
  seguiDeviazione(g, p, eventi);
  reagisci(g, p, eventi);
  seguiDeviazione(g, p, eventi);
  return { game: p, events: eventi };
}

export { newGame as nuovaPartita, prepare as prepara } from "./stato.ts";
