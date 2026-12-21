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
 *   storia non ha più esce dalla scheda, le persone nuove entrano con il loro legame di
 *   partenza, e se la scena in cui eri non c'è più riparti dall'ingresso del luogo. Chi gioca
 *   lo legge negli avvisi.
 *
 * Non tocca il disco e non usa il browser: chi salva decide dove (l'app usa il browser).
 */

import { nuovaPartita, normalizza, type Gioco, type Partita } from "./stato.ts";

/** Il formato di adesso. 1: la partita nuda, come la salvava l'app fino al 21 dicembre 2026. */
export const FORMATO = 2;

export interface Salvataggio {
  formato: number;
  storia: { id: string; impronta: string };
  /** Il luogo della scena in cui eri: se la scena sparisce, si riparte dal suo ingresso. */
  luogo: string;
  partita: Partita;
}

export interface Apertura {
  partita: Partita;
  /** Che cosa è cambiato aprendo, detto a chi gioca. Vuoto se niente. */
  avvisi: string[];
}

/** Le migrazioni: da un formato al successivo. Da 1 a 2: i campi nuovi, e i legami e le ferite con i nomi inglesi. */
const MIGRAZIONI: Record<number, (p: Partita) => void> = {
  1: (p) => {
    normalizza(p);
  },
};

/** L'impronta della storia e dell'ambientazione: cambia se cambia qualunque cosa. */
export function impronta(g: Gioco): string {
  const t = JSON.stringify({ amb: g.amb, storia: g.storia });
  let h = 0x811c9dc5;
  for (let i = 0; i < t.length; i++) {
    h ^= t.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h.toString(16).padStart(8, "0");
}

export function salva(g: Gioco, p: Partita): Salvataggio {
  return { formato: FORMATO, storia: { id: g.storia.id, impronta: impronta(g) }, luogo: g.scene.get(p.scena)?.place ?? "", partita: structuredClone(p) };
}

function eUnaPartita(x: unknown): x is Partita {
  return !!x && typeof x === "object" && typeof (x as Partita).scena === "string" && typeof (x as Partita).ora === "number";
}

/** Apre un salvataggio, o una partita salvata senza involucro (il formato 1). Se non si può, lancia un errore che dice perché. */
export function apri(g: Gioco, dati: unknown): Apertura {
  let s: Salvataggio;
  if (dati && typeof dati === "object" && "formato" in dati && "partita" in dati) s = structuredClone(dati as Salvataggio);
  else if (eUnaPartita(dati)) s = { formato: 1, storia: { id: g.storia.id, impronta: "" }, luogo: "", partita: structuredClone(dati) };
  else throw new Error("Non è un salvataggio di ESPOSIZIONE.");
  if (!eUnaPartita(s.partita)) throw new Error("Il salvataggio è rovinato: dentro non c'è una partita.");
  if (s.formato > FORMATO) throw new Error("Questo salvataggio viene da una versione più nuova del gioco: aggiornalo per aprirlo.");
  if (s.storia.id !== g.storia.id) throw new Error(`Questo salvataggio è di un'altra storia («${s.storia.id}»): qui si gioca «${g.storia.title}».`);

  const p = s.partita;
  for (let f = s.formato; f < FORMATO; f++) MIGRAZIONI[f]?.(p);
  normalizza(p);
  // Con l'impronta uguale la storia è quella di quando hai salvato. Senza impronta (il formato 1) non si sa: si ripara per sicurezza, in silenzio se non serve.
  if (s.storia.impronta === impronta(g)) return { partita: p, avvisi: [] };
  const avvisi = ripara(g, p, s.luogo);
  if (s.storia.impronta && !avvisi.length) avvisi.push("La storia è stata corretta da quando hai salvato: la partita continua da dove eri.");
  return { partita: p, avvisi };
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
function ripara(g: Gioco, p: Partita, luogo: string): string[] {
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
  if (p.quasi && !sceltaC(p.quasi.scena, p.quasi.scelta)) { delete p.quasi; sospeso = true; }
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
    ...tieni(p.mondo, (k) => !!stati.get(k)?.has(p.mondo[k].valore)),
  ];
  const umori = p.statiAnimo.filter((x) => !a.moods.some((m) => m.id === x.id)).map((x) => x.id);
  p.statiAnimo = p.statiAnimo.filter((x) => !umori.includes(x.id));
  const prep = p.preparazioni.filter((x) => !a.preparations.some((d) => d.id === x.id)).map((x) => x.id);
  p.preparazioni = p.preparazioni.filter((x) => !prep.includes(x.id));
  via.push(...umori, ...prep);
  if (via.length) avvisi.push(`La storia è stata corretta da quando hai salvato: dalla partita è uscito ciò che non c'è più (${[...new Set(via)].join(", ")}).`);

  // Le persone nuove entrano con il loro legame di partenza.
  const nuove = s.people.filter((x) => !p.persone[x.id]);
  if (nuove.length) {
    const modello = nuovaPartita(g, p.seme);
    for (const x of nuove) p.persone[x.id] = modello.persone[x.id];
  }
  return avvisi;
}
