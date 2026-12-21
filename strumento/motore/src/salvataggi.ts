/**
 * I salvataggi con una versione (DA-FARE, §4): una partita salvata si apre anche dopo che il
 * motore o la storia sono cambiati.
 *
 * Un salvataggio porta il numero del suo formato, la storia a cui appartiene con la sua
 * impronta, e il luogo in cui eri. All'apertura:
 *
 * - un formato vecchio si porta a quello di adesso, un passo alla volta (le migrazioni);
 * - una partita di un'altra storia, o di un motore più nuovo, non si apre, e si dice perché;
 * - se la storia è stata corretta da quando hai salvato, la partita si ripara: ciò che la
 *   storia non ha più esce dalla scheda, ciò che ha in più (persone, logorii, scadenze) entra
 *   com'è all'inizio, e se la scena in cui eri non c'è più riparti dall'ingresso del luogo. Chi gioca
 *   lo legge negli avvisi.
 *
 * Non tocca il disco e non usa il browser: chi salva decide dove (l'app usa il browser).
 */

import { newGame, normalizza, type Engine, type Game } from "./stato.ts";
import { seguiDeviazione, view } from "./motore.ts";
import type { Band, Setting, Story } from "./tipi.ts";
import { completa } from "./completa.ts";

/**
 * Il formato di adesso. 1: la partita nuda, come la salvava l'app fino al 21 dicembre 2026.
 * 2: l'involucro con le chiavi italiane (`formato`, `storia` con `impronta`, `luogo`, `partita`).
 * 3, dal 21 dicembre 2026: l'involucro con le chiavi inglesi del glossario, e le fasce in inglese.
 */
export const SAVE_FORMAT = 3;

export interface Save {
  format: number;
  story: { id: string; fingerprint: string };
  /** Il luogo della scena in cui eri: se la scena sparisce, si riparte dal suo ingresso. */
  place: string;
  game: Game;
}

export interface Loaded {
  game: Game;
  /** Che cosa è cambiato aprendo, detto a chi gioca. Vuoto se niente. */
  notices: string[];
}

/** Le migrazioni: da un formato al successivo. Da 1 a 2: i campi nuovi, e i legami e le ferite con i nomi inglesi. Da 2 a 3: le fasce in inglese. */
const FASCE_DI_PRIMA: Record<string, Band> = { pieno: "full", riesci: "success", quasi: "almost", non: "failure" };
const MIGRAZIONI: Record<number, (p: Game) => void> = {
  1: (p) => {
    normalizza(p);
  },
  2: (p) => {
    for (const v of Object.values(p.primaVolta ?? {})) v.fascia = FASCE_DI_PRIMA[v.fascia] ?? v.fascia;
    // La scelta finita nel Quasi, in un confronto, e chi ha agito: con le sigle inglesi.
    if (p.quasi) {
      p.quasi.scelta = p.quasi.scelta.replace(/^debole:/, "weak:").replace(/^difesa:/, "defend:").replace(/^parlare$/, "talk");
      if (p.quasi.modo) p.quasi.modo = p.quasi.modo.replace(/^fa:/, "by:").replace(/^aiuto:/, "help:");
    }
  },
};

/** L'impronta che il formato 2 calcolava, quando le strade della mappa si chiamavano «strada:»: la storia è la stessa. */
function improntaDiPrima(g: Engine): string {
  const { amb, storia: scritta } = g.originali;
  const storia = structuredClone(completa(amb, scritta));
  for (const s of storia.scenes) for (const c of s.choices ?? []) if (c.id.startsWith("route:")) c.id = `strada:${c.id.slice("route:".length)}`;
  return improntaDi(amb, storia);
}

/** L'involucro del formato 2, con le chiavi italiane. */
function eInvolucroDiPrima(x: object): x is { formato: number; storia: { id: string; impronta: string }; luogo: string; partita: Game } {
  return "formato" in x && "partita" in x;
}

/** L'impronta della storia e dell'ambientazione: cambia se cambia qualunque cosa. */
export function impronta(g: Engine): string {
  // Dei dati com'erano prima di tradurli: la stessa partita si riapre in qualunque lingua (§48.5).
  return improntaDi(g.originali.amb, completa(g.originali.amb, g.originali.storia));
}
function improntaDi(amb: Setting, storia: Story): string {
  const t = JSON.stringify({ amb, storia });
  let h = 0x811c9dc5;
  for (let i = 0; i < t.length; i++) {
    h ^= t.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h.toString(16).padStart(8, "0");
}

export function save(g: Engine, p: Game): Save {
  return { format: SAVE_FORMAT, story: { id: g.storia.id, fingerprint: impronta(g) }, place: g.scene.get(p.scena)?.place ?? "", game: structuredClone(p) };
}

function eUnaPartita(x: unknown): x is Game {
  return !!x && typeof x === "object" && typeof (x as Game).scena === "string" && typeof (x as Game).ora === "number";
}

/** Apre un salvataggio, o una partita salvata senza involucro (il formato 1). Se non si può, lancia un errore che dice perché. */
export function load(g: Engine, dati: unknown): Loaded {
  let s: Save;
  if (dati && typeof dati === "object" && "format" in dati && "game" in dati) s = structuredClone(dati as Save);
  else if (dati && typeof dati === "object" && eInvolucroDiPrima(dati)) {
    const d = structuredClone(dati);
    s = { format: d.formato, story: { id: d.storia.id, fingerprint: d.storia.impronta }, place: d.luogo, game: d.partita };
  } else if (eUnaPartita(dati)) s = { format: 1, story: { id: g.storia.id, fingerprint: "" }, place: "", game: structuredClone(dati) };
  else throw new Error("Non è un salvataggio di ESPOSIZIONE.");
  if (!eUnaPartita(s.game)) throw new Error("Il salvataggio è rovinato: dentro non c'è una partita.");
  if (s.format > SAVE_FORMAT) throw new Error("Questo salvataggio viene da una versione più nuova del gioco: aggiornalo per aprirlo.");
  if (s.story.id !== g.storia.id) throw new Error(`Questo salvataggio è di un'altra storia («${s.story.id}»): qui si gioca «${g.storia.title}».`);

  // Una partita a cui manca un pezzo può rompersi in qualunque punto: a chi gioca si dice una cosa sola, che è rovinata.
  try {
    return apri(g, s);
  } catch (e) {
    throw new Error("Il salvataggio è rovinato: la partita dentro non è intera.", { cause: e });
  }
}

function apri(g: Engine, s: Save): Loaded {
  const p = s.game;
  for (let f = s.format; f < SAVE_FORMAT; f++) MIGRAZIONI[f]?.(p);
  normalizza(p);
  // Con l'impronta uguale la storia è quella di quando hai salvato. Senza impronta (il formato 1) non si sa: si ripara per sicurezza, in silenzio se non serve.
  const uguale = s.story.fingerprint === impronta(g) || (s.format === 2 && s.story.fingerprint === improntaDiPrima(g));
  const avvisi = uguale ? [] : ripara(g, p, s.place);
  if (!uguale && s.story.fingerprint && !avvisi.length) avvisi.push("La storia è stata corretta da quando hai salvato: la partita continua da dove eri.");
  // Fino al 21 dicembre 2026 si poteva salvare con la fine già decisa e non ancora arrivata (la nave salpata mentre entravi in cella): adesso arriva.
  if (p.deviazione) {
    seguiDeviazione(g, p, []);
    avvisi.push(`Quando hai salvato era già successo qualcosa che cambia la storia: riparti da «${g.scene.get(p.scena)!.title}».`);
  }
  view(g, p); // se la partita non si può mostrare, non si può nemmeno giocare: meglio saperlo adesso
  return { game: p, notices: avvisi };
}

/** Toglie da un elenco le chiavi che la storia non ha più, e dice quali. */
function tieni(r: Record<string, unknown> | undefined, ok: (k: string) => boolean): string[] {
  if (!r) return [];
  const via = Object.keys(r).filter((k) => !ok(k));
  for (const k of via) delete r[k];
  return via;
}

/**
 * Ripara una partita salvata con una versione diversa della storia. Restituisce gli avvisi
 * per chi gioca. Una partita che non ha niente da riparare non ne dà.
 */
function ripara(g: Engine, p: Game, luogo: string): string[] {
  const avvisi: string[] = [];
  const s = g.storia, a = g.amb;
  const ids = (xs: Array<{ id: string }> | undefined) => new Set((xs ?? []).map((x) => x.id));
  const fatti = ids(s.facts), notizie = ids(s.clues), convinzioni = ids(s.beliefs), cose = ids(s.items), persone = ids(s.people);
  const bugie = ids(s.lies), fili = ids(s.threads), scadenze = ids(s.deadlines), misure = ids(s.measures);
  const capacita = ids(a.skills), tratti = ids(a.traits), protezioni = ids(a.protections), logorii = ids(a.strains), luoghi = ids(a.places);
  const stati = new Map((s.states ?? []).map((x) => [x.id, new Set(x.values.map((v) => v.id))]));
  const sceltaC = (scena: string, scelta: string) => !!g.scene.get(scena)?.choices?.some((c) => c.id === scelta.split("@")[0]);

  // La scena in cui eri.
  if (!g.scene.has(p.scena)) {
    p.scena = g.ingressi.get(luogo) ?? s.start;
    avvisi.push(`La scena in cui avevi salvato non c'è più: riparti da «${g.scene.get(p.scena)!.title}».`);
  }
  // Ciò che avevi in sospeso.
  let sospeso = false;
  // Un Quasi in un confronto non è una scelta scritta: basta che il confronto ci sia ancora.
  if (p.quasi && (p.quasi.tipo === "prova" ? !sceltaC(p.quasi.scena, p.quasi.scelta) : !g.scene.get(p.quasi.scena)?.confrontation)) { delete p.quasi; sospeso = true; }
  if (p.ritento && (!sceltaC(p.ritento.scena, p.ritento.scelta) || !g.scene.has(p.ritento.verso))) { delete p.ritento; sospeso = true; }
  if (p.confronto && (!g.scene.get(p.confronto.scena)?.confrontation || !a.opponents.some((x) => x.id === p.confronto!.avversario))) { delete p.confronto; sospeso = true; }
  if (p.prende && (!cose.has(p.prende.cosa) || !g.scene.has(p.prende.scena))) { delete p.prende; sospeso = true; }
  if (p.ripensa && !convinzioni.has(p.ripensa)) { delete p.ripensa; sospeso = true; }
  if (p.deviazione && !g.scene.has(p.deviazione)) { delete p.deviazione; sospeso = true; }
  if (sospeso) avvisi.push("Ciò che avevi in sospeso non c'è più nella storia: riprendi dalla scena.");

  // La memoria e la scheda.
  const via = [
    ...tieni(p.fatti, (k) => fatti.has(k)), ...tieni(p.notizie, (k) => notizie.has(k)), ...tieni(p.convinzioni, (k) => convinzioni.has(k)),
    ...tieni(p.cose, (k) => cose.has(k)), ...tieni(p.riconosciute, (k) => cose.has(k)), ...tieni(p.statoCose, (k) => cose.has(k)),
    ...tieni(p.bugie, (k) => bugie.has(k)), ...tieni(p.fili, (k) => fili.has(k)), ...tieni(p.scadenze, (k) => scadenze.has(k)),
    ...tieni(p.spinte, (k) => scadenze.has(k)), ...tieni(p.misure, (k) => misure.has(k)), ...tieni(p.livelli, (k) => capacita.has(k)),
    ...tieni(p.tacche, (k) => capacita.has(k)), ...tieni(p.tratti, (k) => tratti.has(k)), ...tieni(p.protezioni, (k) => protezioni.has(k)),
    ...tieni(p.logorio, (k) => logorii.has(k)), ...tieni(p.visitati, (k) => luoghi.has(k)), ...tieni(p.compagni, (k) => persone.has(k)),
    ...tieni(p.persone, (k) => persone.has(k)),
    ...Object.values(p.posate).flatMap((x) => tieni(x, (k) => cose.has(k))), ...Object.values(p.compagni).flatMap((x) => tieni(x.cose, (k) => cose.has(k))),
    ...tieni(p.mondo, (k) => !!stati.get(k)?.has(p.mondo[k].valore)),
  ];
  const umori = p.statiAnimo.filter((x) => !a.moods.some((m) => m.id === x.id)).map((x) => x.id);
  p.statiAnimo = p.statiAnimo.filter((x) => !umori.includes(x.id));
  const prep = p.preparazioni.filter((x) => !a.preparations.some((d) => d.id === x.id)).map((x) => x.id);
  p.preparazioni = p.preparazioni.filter((x) => !prep.includes(x.id));
  via.push(...umori, ...prep);
  if (via.length) avvisi.push(`La storia è stata corretta da quando hai salvato: dalla partita è uscito ciò che non c'è più (${[...new Set(via)].join(", ")}).`);

  // Ciò che la storia ha in più entra com'è all'inizio di una partita: le persone con il loro legame di partenza,
  // i logorii a posto, le cose delle scene nuove al loro posto. Una scadenza nuova comincia da adesso, non dall'inizio.
  const modello = newGame(g, p.seme);
  for (const x of s.people) p.persone[x.id] ??= modello.persone[x.id];
  for (const l of a.strains) p.logorio[l.id] ??= modello.logorio[l.id];
  for (const c of a.skills) p.livelli[c.id] ??= modello.livelli[c.id];
  for (const x of s.scenes) if (modello.posate[x.id] && !p.posate[x.id]) p.posate[x.id] = modello.posate[x.id];
  for (const x of s.deadlines) {
    if (p.scadenze[x.id] !== undefined) continue;
    p.scadenze[x.id] = 0;
    p.spinte = { ...(p.spinte ?? {}), [x.id]: -Math.floor(p.ora / x.everyHours) };
  }
  return avvisi;
}
