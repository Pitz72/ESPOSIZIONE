/**
 * Lo stato di una partita e le regole che lo cambiano: condizioni, effetti, notizie,
 * persone, ferite, logorio, stati d'animo, Traccia, imprevisti e il tempo che passa
 * (Parti II, III, VI e VII del documento di design 3.0).
 */

import type { Setting, Condition, Dimension, Effect, Band, Severity, Grade, Property, DomainLine, Scene, WorldState, Story, Text, StateValue } from "./tipi.ts";
import type { Event, ItemData, PersonData } from "./eventi.ts";
import { bandOf, intero, rollTwoDice } from "./dadi.ts";
import { ingressi, inOre } from "./mappa.ts";
import { completa } from "./completa.ts";
import { it, type Phrases } from "./lingue/it.ts";
import { LINGUE } from "./lingue/lingue.ts";
import { chiaviDegliOggetti, traduci, type Translation } from "./testi.ts";

export interface Ferita {
  nome: string;
  gravita: Exclude<Severity, "death">;
  ambito: string;
  ore: number;
  segno?: string;
}

export interface StatoConfronto {
  /** La scena del confronto: rientrare in un'altra scena con lo stesso avversario è un confronto nuovo. */
  scena: string;
  avversario: string;
  esposizione: Grade;
  partenza: Grade;
  ultimoGrado: Grade;
  parlato: boolean;
  inDifesa: boolean;
}

/** Una prova finita nel Quasi, in attesa della scelta di chi gioca (§28.3). */
export interface Sospeso {
  tipo: "prova" | "difesa" | "debole" | "parlare";
  /** Chi ha agito o aiutato, se non il personaggio da solo: «fa:lucia», «aiuto:lucia». */
  modo?: string;
  scena: string;
  scelta: string;
  grado: Grade;
  capacita: string;
  chiave: string;
}

export type StatoNotizia = "sentita" | "verificata" | "smentita";

export interface StatoPersona {
  dim: Partial<Record<Dimension, number>>;
  /** 0 l'hai vista, 1 ci hai parlato, 2 la conosci bene (§13). */
  livello: 0 | 1 | 2;
}

export interface Game {
  seme: number;
  rng: number;
  scena: string;
  /** Le ore passate dall'inizio della storia. */
  ora: number;
  /** I luoghi in cui sei stato (§13): per la mappa, ci «torni» invece di «andarci» (§11.5). */
  visitati: Record<string, true>;
  fatti: Record<string, true>;
  misure: Record<string, number>;
  cose: Record<string, number>;
  /** Le cose che stanno nelle scene: quelle scritte dall'autore e quelle che hai lasciato (§7.3). */
  posate: Record<string, Record<string, number>>;
  /** Le cose nascoste che hai trovato, o che hai lasciato tu: «scena:cosa». */
  trovate: Record<string, true>;
  /** Le cose che hai riconosciuto (§7.3). */
  riconosciute: Record<string, true>;
  /** Una cosa che vuoi prendere e per cui non hai posto: si sceglie che cosa lasciare. */
  prende?: { cosa: string; scena: string };
  /** Gli stati del mondo diversi dal loro valore iniziale, con le ore che restano (§11.4). */
  mondo: Record<string, { valore: string; ore?: number }>;
  /** Da quante ore sei in un luogo con una proprietà che logora (§11.4). */
  logoraOre: Record<string, number>;
  /** Lo stato delle cose che si rompono: 0 intatta, 1 rovinata, 2 rotta. */
  statoCose: Record<string, 0 | 1 | 2>;
  notizie: Record<string, StatoNotizia>;
  convinzioni: Record<string, "salda" | "in dubbio">;
  /** I tratti, con la loro origine (vuota per quelli iniziali). */
  tratti: Record<string, string>;
  persone: Record<string, StatoPersona>;
  /** I compagni che viaggiano con il personaggio, con le loro ferite e le cose che portano per te (§33, §7.3). */
  compagni: Record<string, { ferite: Ferita[]; cose?: Record<string, number> }>;
  reazioniFatte: Record<string, true>;
  /** Le domande fatte (§31): per «persona:argomento», quale risposta hai già avuto. */
  chiesti: Record<string, string>;
  /** Le bugie dette (§31): ci crede ancora, oppure l'ha scoperta. */
  bugie: Record<string, "creduta" | "scoperta">;
  statiAnimo: Array<{ id: string; ore: number }>;
  traccia: Record<string, number>;
  quiete: Record<string, number>;
  logorio: Record<string, { stadio: 1 | 2 | 3; ore: number }>;
  ferite: Ferita[];
  protezioni: Record<string, 0 | 1 | 2>;
  livelli: Record<string, number>;
  tacche: Record<string, number>;
  taccheScena: Record<string, true>;
  fili: Record<string, number>;
  scadenze: Record<string, number>;
  /** Le caselle che le scadenze hanno guadagnato per ciò che hai fatto, oltre a quelle del tempo (§15.4). */
  spinte?: Record<string, number>;
  preparazioni: Array<{ id: string; luogo?: string }>;
  usate: Record<string, true>;
  /** Tentativi in corso per ogni via, e com'è andata la prima volta per ogni capacità (§42). */
  tentativi: Record<string, number>;
  primaVolta: Record<string, { tentativi: number; fascia: Band }>;
  /** La prova non riuscita che si può ritentare, e la scena da cui veniva. */
  ritento?: { scena: string; scelta: string; verso: string };
  confronto?: StatoConfronto;
  quasi?: Sospeso;
  /** La convinzione su cui chi gioca sta ripensando (§8.5). */
  ripensa?: string;
  /** Una scena verso cui il tempo ha deviato la storia (scadenza, imprevisto, morte). */
  deviazione?: string;
  finita?: { tipo: "vittoria" | "sconfitta" | "morte" };
}

/** L'ambientazione e la storia, con gli indici per trovarne i pezzi. */
export interface Engine {
  amb: Setting;
  /** La storia con le scelte della mappa (§11.5) e le presenze delle routine (§11.6) già al loro posto. */
  storia: Story;
  scene: Map<string, Scene>;
  /** La scena d'ingresso di ogni luogo che ne ha una. */
  ingressi: Map<string, string>;
  /** Le frasi che il motore scrive da sé, nella lingua in cui si gioca (§48.5). */
  frasi: Phrases;
  /** La chiave di ogni oggetto dei dati, per dirla accanto ai suoi testi. */
  chiavi: WeakMap<object, string>;
  /** I dati com'erano, prima di tradurli: l'impronta dei salvataggi non cambia con la lingua. */
  originali: { amb: Setting; storia: Story };
}

/** In che lingua si gioca (§48.5). Senza, nella lingua in cui la storia è scritta. */
export interface PrepareOptions {
  /** La lingua delle frasi del motore: «it», «en». Se manca, quella delle traduzioni, o quella della storia. */
  language?: string;
  /** Le traduzioni dell'ambientazione e della storia. */
  texts?: Translation[];
  /** Frasi del motore da dire in un altro modo: in prima persona, per esempio. */
  phrases?: Partial<Phrases>;
}

export function prepare(amb: Setting, grezza: Story, opzioni: PrepareOptions = {}): Engine {
  const { texts = [], phrases } = opzioni;
  const language = opzioni.language ?? texts[0]?.language ?? grezza.language ?? "it";
  const lingua = LINGUE[language];
  if (!lingua) throw new Error(`Il motore non ha le frasi in questa lingua: «${language}». Ha ${Object.keys(LINGUE).map((x) => `«${x}»`).join(", ")}.`);
  for (const t of texts) if (t.of !== (t.part === "setting" ? amb.id : grezza.id)) throw new Error(`Questa traduzione è di «${t.of}»: qui si gioca «${grezza.id}», nell'ambientazione «${amb.id}».`);
  const frasi: Phrases = phrases ? { ...lingua, ...phrases } : lingua;
  const setting = traduci(amb, "setting", texts.find((t) => t.part === "setting"));
  const storia = completa(setting, traduci(grezza, "story", texts.find((t) => t.part === "story")), frasi);
  return {
    amb: setting, storia, scene: new Map(storia.scenes.map((s) => [s.id, s])), ingressi: ingressi(storia), frasi,
    chiavi: chiaviDegliOggetti(setting, storia), originali: { amb, storia: grezza },
  };
}

/** La chiave di un testo dell'autore (§48.5): di un oggetto dei dati, e del campo che lo contiene. */
export function chiaveDi(g: Engine, x: object | undefined, campo = "text"): string | undefined {
  const k = x && g.chiavi.get(x);
  return k ? `${k}.${campo}` : undefined;
}

/**
 * Dove sta adesso una persona (§11.6): la scena in cui la porta la prima voce della sua
 * routine che vale, oppure niente, se è altrove o non ha una routine. Un compagno sta con te.
 */
export function doveSta(g: Engine, p: Game, id: string): string | undefined {
  if (p.compagni?.[id]) return p.scena;
  const def = g.storia.people.find((x) => x.id === id);
  const mom = momentoDi(g, p).id;
  for (const v of def?.routine ?? []) {
    if (v.periods && !v.periods.includes(mom)) continue;
    if (v.if && !holds(g, p, v.if)) continue;
    return v.scene ?? (v.place ? g.ingressi.get(v.place) : undefined);
  }
  return undefined;
}

export function clona(p: Game): Game {
  return structuredClone(p);
}

// ---------------------------------------------------------------------------
// Luogo, zona, momento, proprietà
// ---------------------------------------------------------------------------

export function scenaDi(g: Engine, id: string): Scene {
  const s = g.scene.get(id);
  if (!s) throw new Error(`Scena inesistente: ${id}`);
  return s;
}

export function luogoDi(g: Engine, p: Game) {
  const id = scenaDi(g, p.scena).place;
  const l = g.amb.places.find((x) => x.id === id);
  if (!l) throw new Error(`Luogo inesistente: ${id}`);
  return l;
}

export function momentoDi(g: Engine, p: Game) {
  const m = g.amb.periods;
  const ciclo = m.reduce((s, x) => s + x.hours, 0);
  let i = m.findIndex((x) => x.id === g.storia.startPeriod);
  let resto = p.ora % ciclo;
  while (resto >= m[i].hours) {
    resto -= m[i].hours;
    i = (i + 1) % m.length;
  }
  return m[i];
}

export interface ProprietaAttiva {
  def: Property;
  da: "luogo" | "stato" | "momento";
  /** Per le proprietà portate da uno stato del mondo: la frase che lo dice, «il porto è in allarme». */
  frase?: string;
  /** Annullata da una condizione (una luce accesa): la riga si mostra, e non conta. */
  annullata?: string;
}

// ---------------------------------------------------------------------------
// Lo stato del mondo (§11.4)
// ---------------------------------------------------------------------------

export function statoMondo(g: Engine, id: string): WorldState {
  const s = (g.storia.states ?? []).find((x) => x.id === id);
  if (!s) throw new Error(`Stato del mondo inesistente: ${id}`);
  return s;
}

/** Il valore di uno stato del mondo, adesso. */
export function valoreDi(g: Engine, p: Game, id: string): StateValue {
  const s = statoMondo(g, id);
  const v = p.mondo?.[id]?.valore ?? s.initial;
  return s.values.find((x) => x.id === v) ?? s.values[0];
}

/** Gli stati del mondo che valgono nel luogo in cui sei, con il loro valore. */
export function statiQui(g: Engine, p: Game): Array<{ stato: WorldState; valore: StateValue }> {
  const luogo = luogoDi(g, p);
  return (g.storia.states ?? [])
    .filter((s) => !s.where || (s.where.places?.includes(luogo.id) ?? false) || (!!s.where.outdoors && !!luogo.outdoors))
    .map((s) => ({ stato: s, valore: valoreDi(g, p, s.id) }));
}

/** Le righe di costo che gli stati del mondo aggiungono qui: «il portone è forzato». */
export function righeStati(g: Engine, p: Game): DomainLine[] {
  return statiQui(g, p).flatMap((x) => x.valore.lines ?? []);
}

/** Uno stato del mondo prende un valore: dura quanto dichiara, e si porta dietro i suoi effetti. Restituisce le ore spese. */
export function cambiaStato(g: Engine, p: Game, id: string, valore: string, eventi: Event[]): number {
  const s = statoMondo(g, id);
  const v = s.values.find((x) => x.id === valore);
  if (!v) throw new Error(`Valore inesistente per ${id}: ${valore}`);
  const prima = valoreDi(g, p, id).id;
  if (valore === s.initial && !v.lasts) delete p.mondo[id];
  else p.mondo[id] = { valore, ...(v.lasts ? { ore: v.lasts } : {}) };
  if (prima === valore) return 0;
  eventi.push({ kind: "world", text: g.frasi.worldChanged(s.name, v.name, v.lasts ? nomeOre(g, v.lasts) : undefined), data: { state: id, value: valore, ...(v.lasts ? { hours: v.lasts } : {}) } });
  return applica(g, p, v.onEnter, eventi);
}

/** Le proprietà che valgono adesso, nel luogo e nel momento (§11.1), con quelle degli stati del luogo e del mondo (§11.3, §11.4). Una proprietà vale una volta sola. */
export function proprietaAttive(g: Engine, p: Game): ProprietaAttiva[] {
  const luogo = luogoDi(g, p);
  const mom = momentoDi(g, p);
  const ids = new Map<string, "luogo" | "stato" | "momento">();
  const frasi = new Map<string, string>();
  // Ciò che uno stato toglie resta tolto anche se il momento lo porterebbe: le lanterne accese non tornano buie a mezzanotte.
  const tolte = new Set<string>();
  for (const id of luogo.properties) ids.set(id, "luogo");
  for (const st of luogo.states ?? []) {
    if (!holds(g, p, st.if)) continue;
    for (const id of st.add ?? []) ids.set(id, "luogo");
    for (const id of st.remove ?? []) {
      ids.delete(id);
      tolte.add(id);
    }
  }
  for (const { valore } of statiQui(g, p)) {
    for (const id of valore.add ?? []) {
      if (ids.has(id)) continue;
      ids.set(id, "stato");
      if (valore.phrase) frasi.set(id, valore.phrase);
    }
    for (const id of valore.remove ?? []) {
      ids.delete(id);
      tolte.add(id);
    }
  }
  for (const id of mom.properties) {
    if (ids.has(id) || tolte.has(id)) continue;
    if ((luogo.suspends ?? []).some((s) => s.property === id && (!s.period || s.period === mom.id))) continue;
    ids.set(id, "momento");
  }
  const out: ProprietaAttiva[] = [];
  for (const [id, da] of ids) {
    const def = g.amb.properties.find((x) => x.id === id);
    if (!def) throw new Error(`Proprietà inesistente: ${id}`);
    const annullata = def.cancelledBy && holds(g, p, def.cancelledBy.if) ? def.cancelledBy.text : undefined;
    out.push({ def, da, ...(frasi.has(id) ? { frase: frasi.get(id) } : {}), annullata });
  }
  return out;
}

export function haProprieta(g: Engine, p: Game, id: string): boolean {
  return proprietaAttive(g, p).some((x) => x.def.id === id && !x.annullata);
}

// ---------------------------------------------------------------------------
// Condizioni
// ---------------------------------------------------------------------------

export interface ContestoProva {
  ambito: string;
  tag: string[];
}

export function dim(p: Game, persona: string, d: Dimension): number {
  return p.persone[persona]?.dim[d] ?? 0;
}

export function tradirebbe(g: Engine, p: Game, persona: string): boolean {
  const def = g.storia.people.find((x) => x.id === persona);
  if (!def?.canBetray) return false;
  const r = dim(p, persona, "grudge");
  return r >= 3 || (r >= 2 && dim(p, persona, "fear") >= 2);
}

/** Quante ne portate, tu e i compagni. */
export function quante(p: Game, id: string): number {
  let n = p.cose[id] ?? 0;
  for (const c of Object.values(p.compagni ?? {})) n += c.cose?.[id] ?? 0;
  return n;
}

/** La porti, tu o un compagno, e non è rotta. */
export function haCosa(p: Game, id: string, almeno = 1): boolean {
  return quante(p, id) >= almeno && (p.statoCose[id] ?? 0) < 2;
}

// ---------------------------------------------------------------------------
// Le cose: riconoscere, posti, forza, cose nei luoghi (§7.3)
// ---------------------------------------------------------------------------

/** Sai che cos'è: non ha bisogno di essere riconosciuta, l'hai riconosciuta, o hai ciò che serve per farlo. */
export function riconosciuta(g: Engine, p: Game, id: string): boolean {
  const def = g.storia.items.find((o) => o.id === id);
  if (!def?.recognize || p.riconosciute?.[id]) return true;
  return def.recognize.any.some((c) => holds(g, p, c));
}

/** La porti e la puoi usare per ciò che è. */
export function usa(g: Engine, p: Game, id: string, almeno = 1): boolean {
  return haCosa(p, id, almeno) && riconosciuta(g, p, id);
}

/** Il nome con cui la conosci: una cosa che non hai riconosciuto ha un nome generico. */
export function nomeVisto(g: Engine, p: Game, id: string): string {
  const def = g.storia.items.find((o) => o.id === id);
  if (!def) return id;
  return def.recognize && !riconosciuta(g, p, id) ? def.recognize.name : def.name;
}

/** Il nome dentro una frase: «Prendo la leva di ferro». */
export function nomeInFrase(g: Engine, p: Game, id: string): string {
  return g.frasi.itemInSentence(nomeVisto(g, p, id));
}

/** Quanti posti occupa una cosa: nessuno se è piccola, due se è ingombrante, altrimenti uno. I contenitori si portano addosso. */
export function postiDi(g: Engine, id: string): number {
  const def = g.storia.items.find((o) => o.id === id);
  if (!def) return 1;
  if (def.slots !== undefined) return def.slots;
  if (def.holds || def.properties?.includes("piccola")) return 0;
  return def.properties?.includes("ingombrante") ? 2 : 1;
}

/** Una ferita grave, o peggio, nell'ambito che l'ambientazione dichiara (§11.4). */
function feritaCheToglie(g: Engine, ferite: Ferita[]): Ferita | undefined {
  const amb = g.amb.slots?.wound?.domain;
  return amb ? ferite.find((f) => f.ambito === amb && (f.gravita === "serious" || f.gravita === "mortal")) : undefined;
}

/** I posti di chi porta: il personaggio, oppure un compagno. Infiniti se l'ambientazione non li conta. */
export function capienza(g: Engine, p: Game, chi?: string): number {
  const posti = g.amb.slots;
  if (!posti) return Infinity;
  const def = chi ? g.storia.people.find((x) => x.id === chi)?.companion : undefined;
  const cose = chi ? p.compagni[chi]?.cose ?? {} : p.cose;
  const ferite = chi ? p.compagni[chi]?.ferite ?? [] : p.ferite;
  let n = def?.slots ?? posti.emptyHanded;
  for (const [id, q] of Object.entries(cose)) {
    const c = g.storia.items.find((o) => o.id === id);
    if (q > 0 && c?.holds && (p.statoCose[id] ?? 0) < 2) n += c.holds;
  }
  return feritaCheToglie(g, ferite) ? n - 1 : n;
}

/** I posti occupati. Una scorta occupa i suoi posti una volta sola, quante che siano le dosi. */
export function occupati(g: Engine, p: Game, chi?: string): number {
  const cose = chi ? p.compagni[chi]?.cose ?? {} : p.cose;
  return Object.entries(cose).reduce((n, [id, q]) => n + (q > 0 ? postiDi(g, id) : 0), 0);
}

/** C'è posto per questa cosa? Se la porti già, sì. */
export function ciSta(g: Engine, p: Game, id: string, chi?: string): boolean {
  const cose = chi ? p.compagni[chi]?.cose ?? {} : p.cose;
  if ((cose[id] ?? 0) > 0) return true;
  return occupati(g, p, chi) + postiDi(g, id) <= capienza(g, p, chi);
}

/** Hai la forza di prenderla? Se no, che cosa manca. */
export function forzaPer(g: Engine, p: Game, id: string): { ok: boolean; manca?: string } {
  const def = g.storia.items.find((o) => o.id === id);
  if (!def?.heavy) return { ok: true };
  const f = feritaCheToglie(g, p.ferite);
  if (f) return { ok: false, manca: g.frasi.woundTakesStrength(f.nome) };
  return def.heavy.any.some((c) => holds(g, p, c)) ? { ok: true } : { ok: false, manca: def.heavy.text };
}

/** Le cose che vedi nella scena in cui sei. */
export function coseQui(g: Engine, p: Game): Array<{ cosa: string; quante: number }> {
  const qui = p.posate?.[p.scena] ?? {};
  const def = scenaDi(g, p.scena).items ?? [];
  return Object.entries(qui)
    .filter(([id, n]) => {
      if (n <= 0) return false;
      const d = def.find((x) => x.item === id);
      return !d?.hidden || !!p.trovate[`${p.scena}:${id}`] || holds(g, p, d.hidden.if);
    })
    .map(([cosa, n]) => ({ cosa, quante: n }));
}

/** Mette giù una cosa nella scena in cui sei: resta lì, e la ritrovi. */
export function posa(g: Engine, p: Game, id: string, n: number, eventi: Event[], perche: "dropped" | "noRoom" | "left" = "dropped", chi?: string): void {
  if (n <= 0) return;
  p.posate[p.scena] ??= {};
  p.posate[p.scena][id] = (p.posate[p.scena][id] ?? 0) + n;
  p.trovate[`${p.scena}:${id}`] = true;
  const nome = nomeInFrase(g, p, id);
  const text = perche === "left" ? g.frasi.itemLeftBy(nomePersona(g, chi!), nome) : perche === "noRoom" ? g.frasi.itemNoRoom(nome) : g.frasi.itemDropped(nome);
  eventi.push({ kind: "item", text, data: datiCosa(g, p, id, perche, n, chi ? { companion: chi } : {}) });
}

/** I dati di ciò che succede a una cosa: quante, e quante ne porti tu adesso. */
export function datiCosa(g: Engine, p: Game, id: string, change: ItemData["change"], amount: number, altro: Pick<ItemData, "companion" | "state"> = {}): ItemData {
  return { item: id, name: nomeVisto(g, p, id), change, amount, count: p.cose[id] ?? 0, ...altro };
}

/** Un compagno che se ne va lascia dove siete le cose che portava per te. */
function lasciaCoseDi(g: Engine, p: Game, id: string, eventi: Event[]): void {
  for (const [c, n] of Object.entries(p.compagni[id]?.cose ?? {})) posa(g, p, c, n, eventi, "left", id);
}

/** Riempie i campi che le partite salvate prima del §7.3 e del §11.4 non avevano. */
const GRAVITA_VECCHIE: Record<string, Severity> = { lieve: "light", grave: "serious", mortale: "mortal", morte: "death" };
const DIMENSIONI_VECCHIE: Record<string, Dimension> = { fiducia: "trust", debito: "debt", paura: "fear", affetto: "affection", rancore: "grudge" };

export function normalizza(p: Game): Game {
  p.compagni ??= {};
  p.posate ??= {};
  p.trovate ??= {};
  p.riconosciute ??= {};
  p.mondo ??= {};
  p.logoraOre ??= {};
  p.visitati ??= {};
  p.chiesti ??= {};
  p.bugie ??= {};
  // Le partite salvate prima delle chiavi inglesi (21 dicembre 2026) hanno la gravità e i legami in italiano.
  for (const f of [...(p.ferite ?? []), ...Object.values(p.compagni).flatMap((c) => c.ferite)]) f.gravita = (GRAVITA_VECCHIE[f.gravita] ?? f.gravita) as typeof f.gravita;
  for (const st of Object.values(p.persone ?? {})) {
    for (const [k, v] of Object.entries(st.dim)) {
      const nuova = DIMENSIONI_VECCHIE[k];
      if (nuova) {
        delete (st.dim as Record<string, number>)[k];
        st.dim[nuova] = v;
      }
    }
  }
  return p;
}

export function holds(g: Engine, p: Game, c: Condition, ctx?: ContestoProva): boolean {
  if ("all" in c) return c.all.every((x) => holds(g, p, x, ctx));
  if ("any" in c) return c.any.some((x) => holds(g, p, x, ctx));
  if ("not" in c) return !holds(g, p, c.not, ctx);
  if ("fact" in c) return !!p.fatti[c.fact];
  if ("notFact" in c) return !p.fatti[c.notFact];
  if ("measure" in c) {
    const v = p.misure[c.measure] ?? 0;
    return v >= (c.atLeast ?? -Infinity) && v <= (c.atMost ?? Infinity);
  }
  if ("item" in c) return usa(g, p, c.item, c.atLeast ?? 1);
  if ("itemProperty" in c) return g.storia.items.some((o) => o.properties?.includes(c.itemProperty) && haCosa(p, o.id));
  if ("here" in c) return doveSta(g, p, c.here) === p.scena;
  if ("clue" in c) return !!p.notizie[c.clue] && p.notizie[c.clue] !== "smentita";
  if ("notClue" in c) return !p.notizie[c.notClue];
  if ("trait" in c) return c.trait in p.tratti;
  if ("belief" in c) return !!p.convinzioni[c.belief];
  if ("mood" in c) return p.statiAnimo.some((s) => s.id === c.mood);
  if ("person" in c) {
    const v = dim(p, c.person, c.dimension);
    return v >= (c.atLeast ?? -Infinity) && v <= (c.atMost ?? Infinity);
  }
  if ("know" in c) return (p.persone[c.know]?.livello ?? 0) >= (c.atLeast ?? 1);
  if ("wouldBetray" in c) return tradirebbe(g, p, c.wouldBetray);
  if ("companion" in c) return !!p.compagni?.[c.companion];
  if ("companionTrait" in c) return Object.keys(p.compagni ?? {}).some((id) => g.storia.people.find((x) => x.id === id)?.companion?.traits.includes(c.companionTrait));
  if ("trace" in c) return (p.traccia[c.trace] ?? 0) >= c.atLeast;
  if ("period" in c) {
    const m = momentoDi(g, p).id;
    return Array.isArray(c.period) ? c.period.includes(m) : c.period === m;
  }
  if ("place" in c) {
    const l = scenaDi(g, p.scena).place;
    return Array.isArray(c.place) ? c.place.includes(l) : c.place === l;
  }
  if ("strain" in c) return (p.logorio[c.strain]?.stadio ?? 1) >= c.atLeast;
  if ("wound" in c) {
    const ordine: Severity[] = ["light", "serious", "mortal", "death"];
    return p.ferite.some((f) => ordine.indexOf(f.gravita) >= ordine.indexOf(c.wound));
  }
  if ("thread" in c) return (p.fili[c.thread] ?? 0) >= c.atLeast;
  if ("deadline" in c) return (p.scadenze[c.deadline] ?? 0) >= c.atLeast;
  if ("state" in c) {
    const v = valoreDi(g, p, c.state).id;
    return Array.isArray(c.value) ? c.value.includes(v) : c.value === v;
  }
  if ("property" in c) return haProprieta(g, p, c.property);
  if ("lie" in c) return p.bugie?.[c.lie] === "creduta";
  if ("lieFound" in c) return p.bugie?.[c.lieFound] === "scoperta";
  if ("traceHere" in c) return (p.traccia[luogoDi(g, p).zone] ?? 0) >= c.traceHere;
  if ("strainOnDomain" in c) {
    if (!ctx) return false;
    return g.amb.strains.some((l) => l.domains.includes(ctx.ambito) && (p.logorio[l.id]?.stadio ?? 1) >= c.strainOnDomain);
  }
  if ("sceneTag" in c) return !!ctx && ctx.tag.includes(c.sceneTag);
  // Una condizione che il motore non conosce non è falsa: è scritta male. Dirlo subito, invece di chiudere una via in silenzio.
  throw new Error(`Condizione che il motore non conosce: ${JSON.stringify(c)}.`);
}

/** La prima convinzione che chiude una condizione, se è una convinzione a chiuderla (§8.4). */
export function convinzioneCheChiude(g: Engine, p: Game, c: Condition | undefined): string | undefined {
  if (!c) return undefined;
  if ("all" in c) {
    for (const x of c.all) if (!holds(g, p, x)) return convinzioneCheChiude(g, p, x);
    return undefined;
  }
  if ("not" in c && "belief" in c.not && p.convinzioni[c.not.belief]) {
    return g.storia.beliefs.find((x) => x.id === (c.not as { belief: string }).belief)?.text;
  }
  return undefined;
}

/** I pezzi del testo di una scena che si leggono adesso, con la loro chiave (§48.5). */
export function chiaviDelTesto(g: Engine, p: Game, scena: Scene): string[] {
  if (typeof scena.text === "string") return [chiaveDi(g, scena)!];
  return scena.text.filter((b) => !b.if || holds(g, p, b.if)).map((b) => chiaveDi(g, b)!);
}

export function testoDi(g: Engine, p: Game, t: Text): string {
  if (typeof t === "string") return t;
  return t.filter((b) => !b.if || holds(g, p, b.if)).map((b) => b.text).join("\n\n");
}

// ---------------------------------------------------------------------------
// Nuova partita
// ---------------------------------------------------------------------------

export function newGame(g: Engine, seme: number): Game {
  const pers = g.storia.protagonist;
  return {
    seme,
    rng: seme,
    scena: g.storia.start,
    ora: 0,
    visitati: { [scenaDi(g, g.storia.start).place]: true },
    fatti: {},
    misure: {},
    cose: { ...pers.items },
    posate: Object.fromEntries(g.storia.scenes.filter((s) => s.items?.length).map((s) => [s.id, Object.fromEntries(s.items!.map((c) => [c.item, c.count ?? 1]))])),
    trovate: {},
    riconosciute: {},
    mondo: {},
    logoraOre: {},
    statoCose: {},
    notizie: {},
    convinzioni: Object.fromEntries(pers.beliefs.map((id) => [id, "salda" as const])),
    tratti: Object.fromEntries(pers.traits.map((id) => [id, ""])),
    persone: Object.fromEntries(g.storia.people.map((x) => [x.id, { dim: { ...x.bond }, livello: x.known ?? 0 }])),
    compagni: {},
    reazioniFatte: {},
    chiesti: {},
    bugie: {},
    statiAnimo: [],
    traccia: {},
    quiete: {},
    logorio: Object.fromEntries(g.amb.strains.map((l) => [l.id, { stadio: 1 as const, ore: 0 }])),
    ferite: [],
    protezioni: Object.fromEntries(pers.protections.map((id) => [id, 0 as const])),
    livelli: Object.fromEntries(g.amb.skills.map((c) => [c.id, pers.levels[c.id] ?? 0])),
    tacche: {},
    taccheScena: {},
    fili: {},
    scadenze: Object.fromEntries(g.storia.deadlines.map((s) => [s.id, 0])),
    spinte: {},
    preparazioni: [],
    usate: {},
    tentativi: {},
    primaVolta: {},
  };
}

// ---------------------------------------------------------------------------
// Effetti
// ---------------------------------------------------------------------------

const DECLASSA: Record<Severity, Severity | null> = { death: "mortal", mortal: "serious", serious: "light", light: null };

export function nomeFatto(g: Engine, id: string): string {
  return g.storia.facts.find((f) => f.id === id)?.keyword ?? id;
}
/** Il nome di un ambito, com'è scritto nell'ambientazione. */
export function nomeAmbito(g: Engine, id: string): string {
  return g.amb.domains.find((x) => x.id === id)?.name ?? id;
}
export function nomeCosa(g: Engine, id: string): string {
  return g.storia.items.find((o) => o.id === id)?.name ?? id;
}
export function nomePersona(g: Engine, id: string): string {
  return g.storia.people.find((x) => x.id === id)?.name ?? id;
}
/** Il nome di una persona dentro una frase: «Bressan», «il capitano Serra» (§31). */
export function nomePersonaInFrase(g: Engine, id: string): string {
  const x = g.storia.people.find((y) => y.id === id);
  return x ? g.frasi.personInSentence(x.name) : id;
}
export function nomeTratto(g: Engine, id: string): string {
  return g.amb.traits.find((x) => x.id === id)?.name ?? id;
}
export function testoNotizia(g: Engine, id: string): string {
  return g.storia.clues.find((x) => x.id === id)?.text ?? id;
}

/** Aggiorna le notizie smentite dopo che se ne è aggiunta una (§8.2). */
function smentisci(g: Engine, p: Game, eventi: Event[]): void {
  for (const n of g.storia.clues) {
    if (!p.notizie[n.id] || p.notizie[n.id] === "smentita") continue;
    if ((n.disprovedBy ?? []).some((id) => p.notizie[id] && p.notizie[id] !== "smentita")) {
      p.notizie[n.id] = "smentita";
      eventi.push({ kind: "clue", text: g.frasi.clueDisproved(n.text), textKey: chiaveDi(g, n), data: { clue: n.id, status: "disproved" } });
    }
  }
}

function aggiungiNotizia(g: Engine, p: Game, id: string, verificata: boolean, eventi: Event[]): void {
  const prima = p.notizie[id];
  if (prima === "smentita" || prima === "verificata") return;
  if (prima === "sentita" && !verificata) return;
  p.notizie[id] = verificata ? "verificata" : "sentita";
  eventi.push({ kind: "clue", text: g.frasi[verificata ? (prima ? "clueVerified" : "clueSeen") : "clueHeard"](testoNotizia(g, id)), textKey: chiaveDi(g, g.storia.clues.find((x) => x.id === id)), data: { clue: id, status: verificata ? "verified" : "heard" } });
  smentisci(g, p, eventi);
  for (const c of g.storia.beliefs) {
    if (p.convinzioni[c.id] === "salda" && c.doubtedBy.includes(id)) eventi.push({ kind: "belief", text: g.frasi.beliefShaken(c.text), textKey: chiaveDi(g, c), data: { belief: c.id, change: "shaken" } });
  }
}

export function cambiaPersona(g: Engine, p: Game, persona: string, cambia: Partial<Record<Dimension, number>>, eventi: Event[], perche?: string, da?: Pick<Extract<PersonData, { change: "bond" }>, "reaction" | "because">, textKey?: string): void {
  const st = p.persone[persona];
  if (!st) return;
  const mosse: Array<[Dimension, number]> = [];
  const legame: Partial<Record<Dimension, number>> = {};
  for (const [d, v] of Object.entries(cambia) as Array<[Dimension, number]>) {
    if (!v) continue;
    const min = d === "debt" ? -3 : 0;
    const prima = st.dim[d] ?? 0;
    st.dim[d] = Math.max(min, Math.min(3, prima + v));
    // Quanto è cambiato davvero: un legame già al massimo non sale, e le parole non devono dire di sì.
    const mossa = st.dim[d]! - prima;
    if (mossa) { legame[d] = mossa; mosse.push([d, mossa]); }
  }
  if (mosse.length) eventi.push({ kind: "person", text: g.frasi.bondChanged(nomePersona(g, persona), mosse, perche), data: { person: persona, change: "bond", bond: legame, ...da }, textKey });
}

export function applica(g: Engine, p: Game, effetti: Effect[] | undefined, eventi: Event[]): number {
  let tempo = 0;
  for (const e of effetti ?? []) {
    if ("fact" in e) {
      if (!p.fatti[e.fact]) eventi.push({ kind: "memory", text: g.frasi.factLearned(nomeFatto(g, e.fact)), data: { fact: e.fact, value: true } });
      p.fatti[e.fact] = true;
    } else if ("removeFact" in e) {
      if (p.fatti[e.removeFact]) eventi.push({ kind: "memory", text: "", data: { fact: e.removeFact, value: false } });
      delete p.fatti[e.removeFact];
    }
    else if ("measure" in e) {
      const m = g.storia.measures.find((x) => x.id === e.measure);
      p.misure[e.measure] = Math.max(0, Math.min(m?.max ?? 99, (p.misure[e.measure] ?? 0) + e.amount));
      eventi.push({ kind: "memory", text: g.frasi.valued(m?.name ?? e.measure, p.misure[e.measure]), data: { measure: e.measure, value: p.misure[e.measure] } });
    } else if ("item" in e) {
      if (e.amount > 0) {
        if (quante(p, e.item) === 0) delete p.statoCose[e.item];
        // Senza posto la cosa resta qui, a terra: la puoi prendere lasciando qualcos'altro (§7.3).
        if (!ciSta(g, p, e.item)) {
          posa(g, p, e.item, e.amount, eventi, "noRoom");
          continue;
        }
        p.cose[e.item] = (p.cose[e.item] ?? 0) + e.amount;
      } else {
        // Si toglie prima da ciò che porti tu, poi da ciò che portano i compagni.
        let resto = -e.amount;
        for (const cose of [p.cose, ...Object.values(p.compagni).map((c) => c.cose ?? {})]) {
          const tolte = Math.min(cose[e.item] ?? 0, resto);
          if (tolte > 0) cose[e.item] -= tolte;
          resto -= tolte;
        }
      }
      eventi.push({ kind: "item", text: g.frasi.itemCount(nomeVisto(g, p, e.item), e.amount, quante(p, e.item)), data: datiCosa(g, p, e.item, e.amount > 0 ? "gained" : "lost", Math.abs(e.amount)) });
    } else if ("break" in e) rompi(g, p, e.break, eventi);
    else if ("clue" in e) aggiungiNotizia(g, p, e.clue, false, eventi);
    else if ("verify" in e) aggiungiNotizia(g, p, e.verify, true, eventi);
    else if ("belief" in e) {
      if (!p.convinzioni[e.belief]) {
        p.convinzioni[e.belief] = "salda";
        const c = g.storia.beliefs.find((x) => x.id === e.belief);
        eventi.push({ kind: "belief", text: g.frasi.beliefGained(c?.text ?? e.belief), textKey: chiaveDi(g, c), data: { belief: e.belief, change: "gained" } });
      }
    } else if ("removeBelief" in e) {
      if (p.convinzioni[e.removeBelief]) eventi.push({ kind: "belief", text: "", data: { belief: e.removeBelief, change: "letGo" } });
      delete p.convinzioni[e.removeBelief];
    }
    else if ("trait" in e) {
      if (!(e.trait in p.tratti)) {
        p.tratti[e.trait] = e.origin ?? "";
        eventi.push({ kind: "trait", text: g.frasi.traitGained(nomeTratto(g, e.trait), e.origin), data: { trait: e.trait, change: "gained" } });
      }
    } else if ("removeTrait" in e) {
      if (e.removeTrait in p.tratti) {
        delete p.tratti[e.removeTrait];
        eventi.push({ kind: "trait", text: g.frasi.traitLost(nomeTratto(g, e.removeTrait)), data: { trait: e.removeTrait, change: "lost" } });
      }
    } else if ("person" in e) cambiaPersona(g, p, e.person, e.change, eventi);
    else if ("know" in e) {
      const st = p.persone[e.know];
      if (st && st.livello < e.level) {
        st.livello = e.level;
        eventi.push({ kind: "person", text: "", data: { person: e.know, change: "known", level: e.level } });
      }
    } else if ("companion" in e) {
      if (!p.compagni[e.companion] && g.storia.people.find((x) => x.id === e.companion)?.companion) {
        p.compagni[e.companion] = { ferite: [] };
        const st = p.persone[e.companion];
        if (st && st.livello < 1) {
          st.livello = 1;
          eventi.push({ kind: "person", text: "", data: { person: e.companion, change: "known", level: 1 } });
        }
        eventi.push({ kind: "person", text: g.frasi.joins(nomePersona(g, e.companion)), data: { person: e.companion, change: "joined" } });
      }
    } else if ("dismiss" in e) {
      if (p.compagni[e.dismiss]) {
        lasciaCoseDi(g, p, e.dismiss, eventi);
        delete p.compagni[e.dismiss];
        eventi.push({ kind: "person", text: g.frasi.leaves(nomePersona(g, e.dismiss)), data: { person: e.dismiss, change: "left" } });
      }
    } else if ("mood" in e) aggiungiStatoAnimo(g, p, e.mood, eventi);
    else if ("endMood" in e) passaStatoAnimo(g, p, e.endMood, eventi);
    else if ("trace" in e) aggiungiTraccia(g, p, e.trace === "qui" ? luogoDi(g, p).zone : e.trace, e.amount, eventi);
    else if ("strain" in e) sposta(g, p, e.strain, e.amount, eventi);
    else if ("remedy" in e) {
      const prima = p.logorio[e.remedy]?.stadio ?? 1;
      p.logorio[e.remedy] = { stadio: 1, ore: 0 };
      const l = g.amb.strains.find((x) => x.id === e.remedy);
      eventi.push({ kind: "strain", text: g.frasi.valued(l?.name ?? e.remedy, l?.stages[0] ?? g.frasi.strainFixed), data: { strain: e.remedy, stage: 1, change: 1 - prima } });
    } else if ("wound" in e) ferisci(g, p, e.wound.name, e.wound.severity, e.wound.domain, e.wound.kind, eventi, e.wound.scar);
    else if ("heal" in e) cura(g, p, eventi);
    else if ("time" in e) tempo += e.time;
    else if ("deadline" in e) {
      const def = g.storia.deadlines.find((x) => x.id === e.deadline);
      if (!def) throw new Error(`Scadenza inesistente: ${e.deadline}`);
      p.spinte = { ...(p.spinte ?? {}), [e.deadline]: (p.spinte?.[e.deadline] ?? 0) + e.amount };
      if (e.text) eventi.push({ kind: "deadline", text: e.text, textKey: chiaveDi(g, e), data: { deadline: def.id, filled: p.scadenze[def.id] ?? 0, boxes: def.boxes, change: 0 } });
      aggiornaScadenze(g, p, eventi);
    } else if ("thread" in e) {
      p.fili[e.thread] = (p.fili[e.thread] ?? 0) + e.amount;
      const f = g.storia.threads.find((x) => x.id === e.thread);
      eventi.push({ kind: "memory", text: g.frasi.counted(f?.name ?? e.thread, p.fili[e.thread], f?.milestones ?? "?"), data: { thread: e.thread, value: p.fili[e.thread], ...(f?.milestones ? { milestones: f.milestones } : {}) } });
    } else if ("preparation" in e) {
      const def = g.amb.preparations.find((x) => x.id === e.preparation);
      if (def && !p.preparazioni.some((x) => x.id === def.id)) {
        p.preparazioni.push({ id: def.id, luogo: def.duration === "place" ? luogoDi(g, p).id : undefined });
        eventi.push({ kind: "memory", text: g.frasi.prepared(def.text), textKey: chiaveDi(g, def), data: { preparation: def.id } });
      }
    } else if ("mark" in e) tacca(g, p, e.mark, eventi, true);
    else if ("state" in e) tempo += cambiaStato(g, p, e.state, e.value, eventi);
    else if ("find" in e) {
      if (!p.trovate[`${p.scena}:${e.find}`]) eventi.push({ kind: "item", text: g.frasi.itemFound(nomeInFrase(g, p, e.find)), data: datiCosa(g, p, e.find, "found", p.posate[p.scena]?.[e.find] ?? 0) });
      p.trovate[`${p.scena}:${e.find}`] = true;
    } else if ("recognize" in e) {
      if (!riconosciuta(g, p, e.recognize)) {
        p.riconosciute[e.recognize] = true;
        eventi.push({ kind: "item", text: g.frasi.itemRecognized(nomeInFrase(g, p, e.recognize)), data: datiCosa(g, p, e.recognize, "recognized", p.cose[e.recognize] ?? 0) });
      }
      p.riconosciute[e.recognize] = true;
    } else if ("lie" in e) {
      const b = (g.storia.lies ?? []).find((x) => x.id === e.lie);
      if (b && !p.bugie[b.id]) {
        p.bugie[b.id] = "creduta";
        eventi.push({ kind: "person", text: g.frasi.nowBelieves(nomePersonaInFrase(g, b.person), b.text), textKey: chiaveDi(g, b), data: { person: b.person, change: "lieBelieved", lie: b.id } });
      }
    }
  }
  return tempo;
}

export function rompi(g: Engine, p: Game, id: string, eventi: Event[]): void {
  if (!haCosa(p, id)) return;
  const s = Math.min(2, (p.statoCose[id] ?? 0) + 1) as 0 | 1 | 2;
  p.statoCose[id] = s;
  eventi.push({ kind: "item", text: g.frasi.itemDamaged(nomeCosa(g, id), g.frasi.itemStates[s]), data: datiCosa(g, p, id, "damaged", p.cose[id] ?? 0, { state: s as 1 | 2 }) });
}

export function aggiungiStatoAnimo(g: Engine, p: Game, id: string, eventi: Event[]): void {
  const def = g.amb.moods.find((x) => x.id === id);
  if (!def) return;
  p.statiAnimo = p.statiAnimo.filter((s) => s.id !== id);
  p.statiAnimo.push({ id, ore: 0 });
  // Se ne tengono due: il più vecchio passa, senza bisogno di dirlo.
  if (p.statiAnimo.length > 2) eventi.push({ kind: "mood", text: "", data: { mood: p.statiAnimo.shift()!.id, change: "ended" } });
  eventi.push({ kind: "mood", text: g.frasi.moodGained(def.name), data: { mood: id, change: "gained" } });
}

export function passaStatoAnimo(g: Engine, p: Game, id: string, eventi: Event[]): void {
  if (!p.statiAnimo.some((s) => s.id === id)) return;
  p.statiAnimo = p.statiAnimo.filter((s) => s.id !== id);
  const def = g.amb.moods.find((x) => x.id === id);
  eventi.push({ kind: "mood", text: g.frasi.moodEnded(def?.name ?? id), data: { mood: id, change: "ended" } });
}

export function aggiungiTraccia(g: Engine, p: Game, zona: string, piu: number, eventi: Event[]): void {
  const prima = p.traccia[zona] ?? 0;
  p.traccia[zona] = Math.max(0, Math.min(3, prima + piu));
  if (piu > 0) p.quiete[zona] = 0;
  if (p.traccia[zona] !== prima) {
    const nome = g.amb.places.find((l) => l.zone === zona)?.name ?? zona;
    eventi.push({ kind: "trace", text: g.frasi.traceNow(nome, p.traccia[zona], p.traccia[zona] - prima), data: { zone: zona, trace: p.traccia[zona], change: p.traccia[zona] - prima } });
  }
}

function sposta(g: Engine, p: Game, id: string, piu: number, eventi: Event[]): void {
  const l = g.amb.strains.find((x) => x.id === id);
  if (!l) return;
  const s = p.logorio[id];
  const nuovo = Math.max(1, Math.min(3, s.stadio + piu)) as 1 | 2 | 3;
  if (nuovo !== s.stadio) {
    const mossa = nuovo - s.stadio;
    s.stadio = nuovo;
    eventi.push({ kind: "strain", text: g.frasi.valued(l.name, l.stages[nuovo - 1]), data: { strain: id, stage: nuovo, change: mossa } });
  }
}

export function ferisci(g: Engine, p: Game, nome: string, gravita: Severity, ambito: string, tipo: string | undefined, eventi: Event[], segno?: string): void {
  let gr: Severity | null = gravita;
  if (tipo) {
    for (const [id, stato] of Object.entries(p.protezioni)) {
      const prot = g.amb.protections.find((x) => x.id === id);
      if (prot && stato < 2 && prot.against.includes(tipo) && gr) {
        p.protezioni[id] = (stato + 1) as 0 | 1 | 2;
        gr = DECLASSA[gr];
        eventi.push({ kind: "protection", text: g.frasi.protected(prot.name, g.frasi.itemStates[p.protezioni[id]]), data: { protection: id, state: p.protezioni[id] as 1 | 2 } });
        break;
      }
    }
  }
  if (!gr) {
    eventi.push({ kind: "wound", text: g.frasi.noWound, data: { change: "unhurt" } });
    return;
  }
  if (gr === "death") {
    muori(g, p, eventi, g.frasi.killed(nome), nome, false);
    return;
  }
  p.ferite.push({ nome, gravita: gr, ambito, ore: 0, segno });
  eventi.push({ kind: "wound", text: g.frasi.wounded(g.frasi.severities[gr], nome, nomeAmbito(g, ambito)), data: { change: "wounded", name: nome, severity: gr, domain: ambito } });
  for (const l of g.amb.strains) if (l.risesWith.includes("wound")) sposta(g, p, l.id, 1, eventi);
}

function cura(g: Engine, p: Game, eventi: Event[]): void {
  // Prima le tue ferite; se non ne hai, quelle di un compagno.
  const elenchi = [p.ferite, ...Object.values(p.compagni).map((c) => c.ferite)];
  const ferite = elenchi.find((x) => x.length) ?? p.ferite;
  const ordine = ["mortal", "serious", "light"] as const;
  for (const gr of ordine) {
    const f = ferite.find((x) => x.gravita === gr);
    if (!f) continue;
    if (gr === "light") ferite.splice(ferite.indexOf(f), 1);
    else {
      f.gravita = gr === "mortal" ? "serious" : "light";
      f.ore = 0;
    }
    const chi = Object.keys(p.compagni).find((x) => p.compagni[x].ferite === ferite);
    eventi.push({
      kind: "wound",
      text: g.frasi.treated(f.nome, gr === "light" ? undefined : g.frasi.severities[f.gravita]),
      data: { change: gr === "light" ? "healed" : "treated", name: f.nome, severity: f.gravita, domain: f.ambito, ...(chi ? { companion: chi } : {}) },
    });
    if (gr === "serious" && f.segno && ferite === p.ferite) applica(g, p, [{ trait: f.segno, origin: g.frasi.fromWound(f.nome) }], eventi);
    return;
  }
}

export function muori(g: Engine, p: Game, eventi: Event[], testo: string, causa: string, senzaCure: boolean): void {
  eventi.push({ kind: "death", text: testo, data: { cause: causa, untreated: senzaCure } });
  p.deviazione = g.storia.death;
}

export function tacca(g: Engine, p: Game, capacita: string, eventi: Event[], forzata = false): void {
  if (g.amb.growth.kind === "fixed") return;
  if (!forzata && p.taccheScena[capacita]) return;
  p.taccheScena[capacita] = true;
  const livello = p.livelli[capacita] ?? 0;
  if (livello >= 3) return;
  p.tacche[capacita] = (p.tacche[capacita] ?? 0) + 1;
  const servono = g.amb.growth.marks[livello];
  const c = g.amb.skills.find((x) => x.id === capacita);
  if (p.tacche[capacita] >= servono) {
    if (livello === 2 && !p.fatti[`maestro:${capacita}`]) return; // Maestro solo con chi insegna
    p.livelli[capacita] = livello + 1;
    p.tacche[capacita] = 0;
    eventi.push({ kind: "growth", text: g.frasi.levelUp(c?.name ?? capacita, g.frasi.level(livello + 1)), data: { change: "level", skill: capacita, level: (livello + 1) as 1 | 2 | 3 } });
  }
}

/** Le reazioni delle persone (§30.2): ciascuna scatta una volta, quando la sua condizione diventa vera. */
export function reagisci(g: Engine, p: Game, eventi: Event[]): void {
  // Prima le bugie scoperte (§30.5): cambiano i legami, e i legami possono far scattare una reazione.
  for (const b of g.storia.lies ?? []) {
    if (p.bugie[b.id] !== "creduta" || !holds(g, p, b.discovery)) continue;
    p.bugie[b.id] = "scoperta";
    const femminile = g.storia.people.find((x) => x.id === b.person)?.feminine;
    eventi.push({ kind: "person", text: g.frasi.findsOut(nomePersonaInFrase(g, b.person), !!femminile), data: { person: b.person, change: "lieFound", lie: b.id } });
    applica(g, p, b.effects ?? [{ person: b.person, change: { trust: -1, grudge: 1 } }], eventi);
  }
  for (const pers of g.storia.people) {
    for (const r of pers.reactions ?? []) {
      const chiave = `${pers.id}:${r.id}`;
      if (p.reazioniFatte[chiave] || !holds(g, p, r.if)) continue;
      p.reazioniFatte[chiave] = true;
      cambiaPersona(g, p, pers.id, r.change, eventi, r.text, { reaction: r.id }, chiaveDi(g, r));
    }
  }
  // Un compagno a cui porti rancore 3 se ne va (§33).
  for (const id of Object.keys(p.compagni)) {
    if (dim(p, id, "grudge") >= 3) {
      lasciaCoseDi(g, p, id, eventi);
      delete p.compagni[id];
      eventi.push({ kind: "person", text: g.frasi.hadEnough(nomePersona(g, id)), data: { person: id, change: "left" } });
    }
  }
}

/** Una ferita a un compagno (§33): le protezioni del personaggio non lo coprono. */
export function ferisciCompagno(g: Engine, p: Game, id: string, nome: string, gravita: Severity, ambito: string, eventi: Event[]): void {
  const c = p.compagni[id];
  if (!c) return;
  const chi = nomePersona(g, id);
  if (gravita === "death") {
    lasciaCoseDi(g, p, id, eventi);
    delete p.compagni[id];
    eventi.push({ kind: "death", text: g.frasi.companionKilled(chi, nome), data: { companion: id, cause: nome, untreated: false } });
    return;
  }
  c.ferite.push({ nome, gravita, ambito, ore: 0 });
  eventi.push({ kind: "wound", text: g.frasi.companionWounded(chi, !!g.storia.people.find((x) => x.id === id)?.feminine, g.frasi.severities[gravita], nome, nomeAmbito(g, ambito)), data: { change: "wounded", name: nome, severity: gravita, domain: ambito, companion: id } });
}

// ---------------------------------------------------------------------------
// Il tempo (§12): scadenze, logorio, stati d'animo, ferite, Traccia, imprevisti
// ---------------------------------------------------------------------------

export function nomeOre(g: Engine, n: number): string {
  return inOre(g.amb, n, g.frasi);
}

/** Le scadenze: una casella ogni tante ore, più quelle che ha aggiunto ciò che hai fatto. Quando una è piena succede ciò che dichiara. */
export function aggiornaScadenze(g: Engine, p: Game, eventi: Event[]): void {
  for (const s of g.storia.deadlines) {
    const prima = p.scadenze[s.id];
    p.scadenze[s.id] = Math.min(s.boxes, Math.floor(p.ora / s.everyHours) + (p.spinte?.[s.id] ?? 0));
    if (p.scadenze[s.id] !== prima) eventi.push({ kind: "deadline", text: g.frasi.counted(s.name, p.scadenze[s.id], s.boxes), data: { deadline: s.id, filled: p.scadenze[s.id], boxes: s.boxes, change: p.scadenze[s.id] - (prima ?? 0) } });
    if (p.scadenze[s.id] >= s.boxes && prima < s.boxes && !(s.unless && holds(g, p, s.unless))) {
      applica(g, p, s.effects, eventi);
      if (s.onExpiry && !p.deviazione) p.deviazione = s.onExpiry;
    }
  }
}

/** Il tempo che passa: ogni ora le scadenze, il logorio, le ferite, la Traccia; una volta per scelta la resistenza e l'imprevisto. */
export function avanza(g: Engine, p: Game, ore: number, eventi: Event[]): void {
  let resto = ore;
  let guardia = 0;
  let passate = 0;
  // Quando la storia viene deviata (scadenza, morte, agguato) il tempo che restava non conta più.
  while (resto > 0 && !p.deviazione && guardia++ < 200) {
    resto--;
    passate++;
    p.ora++;

    // 0. gli stati del mondo che durano un certo numero di ore (§11.4)
    for (const [id, st] of Object.entries(p.mondo)) {
      if (st.ore === undefined) continue;
      st.ore--;
      if (st.ore > 0) continue;
      const def = statoMondo(g, id);
      cambiaStato(g, p, id, def.values.find((v) => v.id === st.valore)?.then ?? def.initial, eventi);
    }

    // 1. scadenze
    aggiornaScadenze(g, p, eventi);

    // 2. logorio, e l'ambiente che logora (§11.4)
    for (const l of g.amb.strains) {
      const s = p.logorio[l.id];
      s.ore++;
      if (l.everyHours > 0 && s.ore % l.everyHours === 0) sposta(g, p, l.id, 1, eventi);
    }
    const logorano = proprietaAttive(g, p).filter((x) => x.def.drains && !x.annullata);
    for (const k of Object.keys(p.logoraOre)) if (!logorano.some((x) => x.def.id === k)) delete p.logoraOre[k];
    for (const { def } of logorano) {
      const lg = def.drains!;
      p.logoraOre[def.id] = (p.logoraOre[def.id] ?? 0) + 1;
      if (p.logoraOre[def.id] < lg.everyHours) continue;
      p.logoraOre[def.id] = 0;
      eventi.push({ kind: "strain", text: lg.text, textKey: chiaveDi(g, lg), data: { strain: lg.strain, stage: p.logorio[lg.strain].stadio, change: 0, because: "environment", property: def.id } });
      sposta(g, p, lg.strain, 1, eventi);
    }

    // 3. stati d'animo che passano col tempo
    for (const s of [...p.statiAnimo]) {
      s.ore++;
      const def = g.amb.moods.find((x) => x.id === s.id);
      if (def?.fades.hours && s.ore >= def.fades.hours) passaStatoAnimo(g, p, s.id, eventi);
    }

    // 4. ferite
    for (const f of [...p.ferite]) {
      f.ore++;
      if (f.gravita === "light" && f.ore >= g.amb.wounds.lightHealsIn) {
        p.ferite.splice(p.ferite.indexOf(f), 1);
        eventi.push({ kind: "wound", text: g.frasi.healed(f.nome), data: { change: "healed", name: f.nome, severity: f.gravita, domain: f.ambito } });
      } else if (f.gravita === "serious" && f.ore >= g.amb.wounds.seriousTurnsMortalIn) {
        f.gravita = "mortal";
        f.ore = 0;
        eventi.push({ kind: "wound", text: g.frasi.worsened(f.nome), data: { change: "worsened", name: f.nome, severity: "mortal", domain: f.ambito } });
      } else if (f.gravita === "mortal" && f.ore >= g.amb.wounds.mortalKillsIn) {
        muori(g, p, eventi, g.frasi.diedUntreated(f.nome), f.nome, true);
      }
    }

    // 4b. le ferite dei compagni: guariscono e peggiorano allo stesso modo
    for (const [id, c] of Object.entries(p.compagni)) {
      for (const f of [...c.ferite]) {
        f.ore++;
        if (f.gravita === "light" && f.ore >= g.amb.wounds.lightHealsIn) {
          c.ferite.splice(c.ferite.indexOf(f), 1);
          eventi.push({ kind: "wound", text: "", data: { change: "healed", name: f.nome, severity: f.gravita, domain: f.ambito, companion: id } });
        }
        else if (f.gravita === "serious" && f.ore >= g.amb.wounds.seriousTurnsMortalIn) {
          f.gravita = "mortal";
          f.ore = 0;
          eventi.push({ kind: "wound", text: g.frasi.worsenedCompanion(nomePersona(g, id), f.nome), data: { change: "worsened", name: f.nome, severity: "mortal", domain: f.ambito, companion: id } });
        } else if (f.gravita === "mortal" && f.ore >= g.amb.wounds.mortalKillsIn) {
          lasciaCoseDi(g, p, id, eventi);
          delete p.compagni[id];
          eventi.push({ kind: "death", text: g.frasi.companionDiedUntreated(nomePersona(g, id)), data: { companion: id, cause: f.nome, untreated: true } });
          break;
        }
      }
    }

    // 5. Traccia che cala
    for (const zona of Object.keys(p.traccia)) {
      if (p.traccia[zona] <= 0) continue;
      p.quiete[zona] = (p.quiete[zona] ?? 0) + 1;
      if (p.quiete[zona] >= g.amb.trace.fadesEveryHours) {
        p.quiete[zona] = 0;
        aggiungiTraccia(g, p, zona, -1, eventi);
      }
    }

    // Alla fine del tempo di questa scelta: la resistenza allo stremo e l'imprevisto, una volta sola.
    if (resto === 0 && !p.deviazione) {
      eventi.push({ kind: "time", text: g.frasi.timePassed(passate, nomeOre(g, passate), momentoDi(g, p).name), data: { hours: passate, period: momentoDi(g, p).id } });
      resto += resistenza(g, p, eventi);
      if (resto === 0) imprevisto(g, p, eventi, (x) => (resto += x));
      passate = 0;
    }
  }
  // Se la storia è stata deviata a metà, le ore passate si dicono lo stesso a chi mette in scena.
  if (passate > 0) eventi.push({ kind: "time", text: "", data: { hours: passate, period: momentoDi(g, p).id } });
}

/** La prova di resistenza allo stremo, con le fasce (§34). Restituisce le ore perse. */
function resistenza(g: Engine, p: Game, eventi: Event[]): number {
  let ore = 0;
  for (const l of g.amb.strains) {
    if (p.logorio[l.id].stadio !== 3) continue;
    const livello = p.livelli[g.amb.endurance] ?? 0;
    const t = rollTwoDice(p.rng);
    p.rng = t.stato;
    const totale = t.totale + livello - 1;
    const f = bandOf(totale - 8);
    eventi.push({
      kind: "endurance",
      text: g.frasi.enduranceRolled(l.name, t.dadi, livello, totale, 8, f),
      data: { dice: t.dadi, bonus: livello - 1, total: totale, threshold: 8, margin: totale - 8, band: f, skill: g.amb.endurance, strain: l.id },
    });
    if (f === "almost") {
      eventi.push({ kind: "strain", text: g.frasi.restHour, data: { strain: l.id, stage: 3, change: 0, because: "rest" } });
      ore += 1;
    } else if (f === "failure") {
      eventi.push({ kind: "strain", text: l.collapse.text, textKey: chiaveDi(g, l.collapse), data: { strain: l.id, stage: 3, change: 0, because: "collapse" } });
      ore += applica(g, p, l.collapse.effects, eventi);
    }
  }
  return ore;
}

function imprevisto(g: Engine, p: Game, eventi: Event[], piuTempo: (n: number) => void): void {
  const zona = luogoDi(g, p).zone;
  const t = rollTwoDice(p.rng);
  p.rng = t.stato;
  const limite = g.amb.trace.mishapUpTo[p.traccia[zona] ?? 0];
  if (t.totale > limite) return;
  const voci = g.amb.repertoire.filter((v) => v.zone === zona && v.kind !== "price" && (!v.when || holds(g, p, v.when)));
  if (voci.length === 0) return;
  const i = intero(p.rng, 0, voci.length - 1);
  p.rng = i.stato;
  const v = voci[i.valore];
  eventi.push({ kind: "mishap", text: v.text, textKey: chiaveDi(g, v), data: { mishap: v.id, zone: zona } });
  piuTempo(applica(g, p, v.effects, eventi));
  if (v.goTo && !p.deviazione && !p.confronto) p.deviazione = v.goTo;
}

/** Una complicazione dal repertorio della zona, per il Non riesci in vista (§28.4). */
export function complicazione(g: Engine, p: Game, eventi: Event[]): number {
  const zona = luogoDi(g, p).zone;
  const voci = g.amb.repertoire.filter((v) => v.zone === zona && !v.goTo && v.kind !== "price" && (!v.when || holds(g, p, v.when)));
  if (voci.length === 0) return 0;
  const i = intero(p.rng, 0, voci.length - 1);
  p.rng = i.stato;
  eventi.push({ kind: "mishap", text: voci[i.valore].text, textKey: chiaveDi(g, voci[i.valore]), data: { mishap: voci[i.valore].id, zone: zona } });
  return applica(g, p, voci[i.valore].effects, eventi);
}

/** Il prezzo predefinito: una voce «prezzo» del repertorio della zona, altrimenti un'ora persa (§28.6). */
export function prezzoPredefinito(g: Engine, p: Game, eventi: Event[]): number {
  const zona = luogoDi(g, p).zone;
  const voci = g.amb.repertoire.filter((v) => v.zone === zona && v.kind === "price" && (!v.when || holds(g, p, v.when)));
  if (voci.length === 0) {
    eventi.push({ kind: "price", text: g.frasi.priceHour, data: { price: "hour" } });
    return 1;
  }
  const i = intero(p.rng, 0, voci.length - 1);
  p.rng = i.stato;
  eventi.push({ kind: "price", text: g.frasi.price(voci[i.valore].text), textKey: chiaveDi(g, voci[i.valore]), data: { price: "repertoire", mishap: voci[i.valore].id } });
  return applica(g, p, voci[i.valore].effects, eventi);
}

