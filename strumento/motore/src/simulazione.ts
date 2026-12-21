/**
 * Giocatori automatici (§54.2): fanno giocare molte partite con strategie diverse e
 * contano come finiscono. Servono a trovare vicoli ciechi ed errori, a vedere se una
 * strategia batte tutte le altre, e se nel Quasi una possibilità vince sempre.
 * Non misurano il divertimento: quello no.
 */

import { intero } from "./dadi.ts";
import { act, view, type View, type ChoiceView } from "./motore.ts";
import { newGame, scenaDi, type Engine, type Game, type OutcomeData } from "./stato.ts";
import type { Condition, Band, Check, Scene } from "./tipi.ts";

export const STRATEGIES = ["random", "careful", "reckless", "thorough", "opportunist", "always-all", "always-half", "always-giveUp", "situational", "goal", "goal-all", "goal-half", "goal-giveUp"] as const;
export type Strategy = (typeof STRATEGIES)[number];

/** Come finisce una partita, nel resoconto: i finali della storia, oppure troppo lunga o bloccata. */
const FINE = { vittoria: "victory", sconfitta: "defeat", morte: "death" } as const;

export interface Report {
  strategy: Strategy;
  games: number;
  outcomes: Record<string, number>;
  endings: Record<string, number>;
  stuck: string[];
  errors: string[];
  averageHours: number;
  averageActions: number;
  averageReversals: number;
  bands: Record<Band, number>;
  almost: { all: number; half: number; giveUp: number };
  /** Nelle vittorie: quante ore restavano prima che scadesse la prima scadenza. */
  averageMargin: number;
  /** Le partite con almeno un rovescio, una ferita o la morte: il criterio 6 (§54.2). */
  hurt: number;
  /** Ai bivi fra una prova in vista e una strada al coperto (criterio 4): quante volte ha preso l'una o l'altra. */
  forks: { inSight: number; covered: number };
  scenesSeen: Set<string>;
}

// ---------------------------------------------------------------------------
// Il giocatore con un obiettivo (§54.2): cerca la strada più breve verso una vittoria
// ---------------------------------------------------------------------------

/** Le scene verso cui una scelta porta se va come chi gioca vuole: niente fallimenti, niente rovesci. */
function versoVoluto(s: Scene): string[] {
  const d: string[] = [];
  for (const c of s.choices ?? []) {
    if (c.goTo) d.push(c.goTo);
    if (c.check) {
      d.push(c.check.success.goTo);
      if (c.check.half && !("fallback" in c.check.half)) d.push(c.check.half.goTo);
    }
  }
  if (s.confrontation) {
    d.push(s.confrontation.leave.goTo, ...s.confrontation.endings.map((f) => f.goTo));
    if (s.confrontation.talk) d.push(s.confrontation.talk.success.goTo);
  }
  return d;
}

const cacheDistanze = new WeakMap<Engine, Map<string, number>>();
const cacheUtili = new WeakMap<Engine, Set<string>>();

/** Le cose che servono a qualcosa: aprono una scelta, spostano una soglia, danno forza, fanno da attrezzo o da preparazione. */
function coseUtili(g: Engine): Set<string> {
  const pronte = cacheUtili.get(g);
  if (pronte) return pronte;
  const utili = new Set<string>();
  const leggi = (c: Condition | undefined): void => {
    if (!c) return;
    if ("item" in c) utili.add(c.item);
    if ("all" in c) c.all.forEach(leggi);
    if ("any" in c) c.any.forEach(leggi);
  };
  for (const s of g.storia.scenes) for (const c of s.choices ?? []) leggi(c.requires);
  for (const v of g.amb.catalog) {
    for (const s of v.shifts ?? []) leggi(s.if);
    v.needs?.any.forEach(leggi);
  }
  for (const o of g.storia.items) if (o.tool) utili.add(o.id);
  for (const p of g.amb.preparations) if (p.item) utili.add(p.item);
  cacheUtili.set(g, utili);
  return utili;
}

/** Quante scelte separano ogni scena dalla vittoria più vicina, guardando soltanto la forma della storia. */
export function distanzeDallaVittoria(g: Engine): Map<string, number> {
  const pronta = cacheDistanze.get(g);
  if (pronta) return pronta;
  const indietro = new Map<string, string[]>();
  for (const s of g.storia.scenes) for (const d of versoVoluto(s)) indietro.set(d, [...(indietro.get(d) ?? []), s.id]);
  const dist = new Map<string, number>();
  const coda = g.storia.scenes.filter((s) => s.ending?.kind === "victory").map((s) => s.id);
  for (const id of coda) dist.set(id, 0);
  while (coda.length) {
    const id = coda.shift()!;
    for (const prima of indietro.get(id) ?? []) {
      if (dist.has(prima)) continue;
      dist.set(prima, dist.get(id)! + 1);
      coda.push(prima);
    }
  }
  cacheDistanze.set(g, dist);
  return dist;
}

/**
 * Sceglie la via che avvicina di più alla vittoria, pesando la probabilità di riuscire,
 * il costo e il tempo, e scoraggiando i giri a vuoto fra scene già viste.
 */
function sceltaObiettivo(g: Engine, p: Game, scelte: ChoiceView[], visite: Map<string, number>): string {
  const dist = distanzeDallaVittoria(g);
  const scena = scenaDi(g, p.scena);
  const qui = dist.get(scena.id) ?? 99;
  let migliore = scelte[0].id;
  let punti = Infinity;
  for (const v of scelte) {
    const s = (scena.choices ?? []).find((x) => x.id === v.id.split("@")[0]);
    let dest = doveVa(scena, v.id) ?? scena.id;
    if (!s && scena.confrontation && v.id.startsWith("end:")) dest = scena.confrontation.endings.find((f) => `end:${f.id}` === v.id)?.goTo ?? dest;
    else if (!s && scena.confrontation && v.id === "talk") dest = scena.confrontation.talk?.success.goTo ?? dest;
    else if (!s && scena.confrontation && v.id === "leave") dest = scena.confrontation.leave.goTo;
    let x = dist.get(dest) ?? 99;
    x += (visite.get(dest) ?? 0) * 1.5;
    if (v.frame) {
      const q = v.frame;
      const e = q.odds.exact;
      const riesce = q.odds.noRoll ? 1 : (e.full + e.success + e.almost) / 36;
      x += (1 - riesce) * 3 + q.grade * 0.7;
      // Allo scoperto, un Non riesci è un rovescio: chi gioca per vincere lo teme.
      if (q.grade === 2 && !q.odds.noRoll) x += (e.failure / 36) * 8;
      if (q.outcomes.stake.includes("vita")) x += 2;
    }
    const ore = (s?.effects ?? []).reduce((n, e) => n + ("time" in e ? e.time : 0), 0);
    const rumore = (s?.effects ?? []).reduce((n, e) => n + ("trace" in e && e.amount > 0 ? e.amount : 0), 0);
    x += ore * 0.25 + rumore * 1.5;
    if (v.kind === "deduce" || v.kind === "rethink") x = qui - 0.5 + (visite.get(`${v.id}`) ?? 0) * 5;
    if (v.kind === "combine") x = qui + 3 + (visite.get(v.id) ?? 0) * 5;
    // Prende subito ciò che serve, e lascia stare il resto.
    if (v.kind === "take") x = (coseUtili(g).has(v.id.slice("take:".length)) ? qui - 0.5 : qui + 3) + (visite.get(v.id) ?? 0) * 5;
    if (x < punti) {
      punti = x;
      migliore = v.id;
    }
  }
  visite.set(migliore, (visite.get(migliore) ?? 0) + 1);
  return migliore;
}

/**
 * Quanto pesa un prezzo scritto dall'autore, per chi gioca per vincere. Il gioco lo mostra
 * prima della scelta, quindi il giocatore lo può contare: uno stato del mondo che rende un
 * luogo più difficile pesa più di una moneta o di un'ora. Un prezzo non scritto, pescato
 * dal repertorio, non si conosce prima, e pesa come un'ora.
 */
function pesoPrezzo(pr: Check): number {
  if (!pr.price) return 1;
  let n = 0;
  for (const e of pr.price.effects) {
    if ("state" in e) n += 3;
    else if ("deadline" in e || "trace" in e) n += e.amount * 1.5;
    else if ("wound" in e) n += e.wound.severity === "light" ? 0.5 : 4;
    else if ("strain" in e) n += e.amount;
    else if ("break" in e) n += 1;
    else if ("item" in e && e.amount < 0) n += -e.amount * 0.5;
    else if ("person" in e) n += 0.5;
    else if ("time" in e) n += e.time * 0.25;
  }
  return n;
}

/**
 * Il Quasi del giocatore con un obiettivo: pesa le tre possibilità con gli stessi conti
 * che usa per le altre scelte. Tutto avvicina alla vittoria ma costa Traccia e il prezzo;
 * la metà porta dove porta il ripiego; lasciar perdere costa un'ora e un nuovo tiro, e
 * lascia la notizia che spesso rende più facile riprovare.
 */
function sceltaQuasiObiettivo(g: Engine, p: Game, scelte: ChoiceView[]): string | undefined {
  const q = p.quasi;
  const c = (suff: string) => scelte.find((s) => s.id === `almost:${suff}`)?.id;
  if (!q || q.tipo !== "prova") return q && q.grado < 2 ? c("all") ?? c("graze") : c("half") ?? c("giveUp") ?? c("loseGround");
  const dist = distanzeDallaVittoria(g);
  const scena = scenaDi(g, q.scena);
  const pr = (scena.choices ?? []).find((x) => x.id === q.scelta)!.check!;
  const d = (id: string | undefined) => (id ? dist.get(id) ?? 99 : 99);
  const segno = q.grado >= 1 ? 1.5 : 0;
  const punti: Array<[string | undefined, number]> = [];
  punti.push([c("all"), q.grado < 2 ? d(pr.success.goTo) + 1.5 + pesoPrezzo(pr) : d(pr.reversal?.goTo) + 1.5 + 8]);
  const meta = pr.half ? ("fallback" in pr.half ? (scena.choices ?? []).find((x) => x.id === (pr.half as { fallback: string }).fallback)?.goTo : pr.half.goTo) : undefined;
  if (c("half")) punti.push([c("half"), d(meta) + segno + (q.grado === 2 ? pesoPrezzo(pr) : 0)]);
  const giaSa = !!p.notizie[pr.failure.clue];
  punti.push([c("giveUp"), pr.oneShot ? d(scena.id) + 3 + segno : d(pr.success.goTo) + 1 + 0.25 + (giaSa ? 1.2 : 0.6) + segno]);
  const validi = punti.filter((x): x is [string, number] => !!x[0]);
  validi.sort((a, b) => a[1] - b[1]);
  return validi[0]?.[0];
}

// ---------------------------------------------------------------------------
// I bivi del criterio 4 (§54.2): conviene mai essere in vista?
// ---------------------------------------------------------------------------

/** La scena verso cui porta una scelta della scena, se va bene: quella della prova riuscita, o quella della via. */
function doveVa(scena: Scene, id: string): string | undefined {
  const s = (scena.choices ?? []).find((x) => x.id === id.split("@")[0]);
  return s?.check ? s.check.success.goTo : s?.goTo;
}

export interface Bivio {
  /** La scena dove portano tutte e due le strade. */
  verso: string;
  vista: ChoiceView[];
  coperto: ChoiceView[];
}

/**
 * Un bivio: una prova in vista e, verso la stessa scena, una strada al coperto. Al coperto
 * vuol dire una prova al coperto, oppure una via senza tiro che non lascia Traccia (di
 * solito costa tempo: aspettare che il guardiano si addormenti).
 */
export function bivio(g: Engine, p: Game, scelte: ChoiceView[]): Bivio | undefined {
  const scena = scenaDi(g, p.scena);
  const rumorosa = (id: string) => (scena.choices ?? []).find((x) => x.id === id)?.effects?.some((e) => "trace" in e && e.amount > 0);
  for (const v of scelte) {
    if (v.kind !== "check" || v.frame?.grade !== 1) continue;
    const verso = doveVa(scena, v.id);
    if (!verso || verso === scena.id) continue;
    const coperto = scelte.filter((s) => doveVa(scena, s.id) === verso && ((s.kind === "check" && s.frame?.grade === 0) || (s.kind === "go" && !rumorosa(s.id))));
    if (coperto.length) return { verso, vista: scelte.filter((s) => s.kind === "check" && s.frame?.grade === 1 && doveVa(scena, s.id) === verso), coperto };
  }
  return undefined;
}

function aCaso(scelte: ChoiceView[], rng: number): { id: string; rng: number } {
  const i = intero(rng, 0, scelte.length - 1);
  return { id: scelte[i.valore].id, rng: i.stato };
}

/**
 * Che cosa scegliere nel Quasi, secondo la strategia. Il casuale sceglie a caso anche
 * qui; le altre strategie semplici scelgono secondo la situazione, come «situazione».
 */
function sceltaQuasi(g: Engine, p: Game, v: View, politica: Strategy, scelte: ChoiceView[]): string | undefined {
  const c = (suff: string) => scelte.find((s) => s.id === `almost:${suff}`)?.id;
  if (politica === "random") return undefined;
  if (politica === "always-all" || politica === "goal-all") return c("all") ?? c("graze") ?? c("giveUp"); // «tutto» manca quando porterebbe alla fine, allo scoperto
  if (politica === "always-half" || politica === "goal-half") return c("half") ?? c("giveUp") ?? c("loseGround");
  if (politica === "always-giveUp" || politica === "goal-giveUp") return c("giveUp") ?? c("loseGround");
  // Secondo la situazione: tutto quando la scadenza incalza, lascio quando qui mi hanno già visto, altrimenti la metà.
  const sc = g.storia.deadlines[0];
  const incalza = sc && p.scadenze[sc.id] >= sc.boxes - 3;
  if (incalza) return c("all") ?? c("graze") ?? c("giveUp");
  if (v.status.traceHere >= 2) return c("giveUp") ?? c("loseGround");
  return c("half") ?? c("all") ?? c("loseGround");
}

function scegli(g: Engine, p: Game, v: View, politica: Strategy, scelte: ChoiceView[], rng: number, visite: Map<string, number>): { id: string; rng: number } {
  // Le varianti del giocatore con un obiettivo giocano come lui, tranne nel Quasi: servono al criterio 3 (§54.2).
  if (politica.startsWith("goal-") && v.pending?.kind === "almost") {
    const id = sceltaQuasi(g, p, v, politica, scelte);
    if (id) return { id, rng };
  }
  const obiettivo = politica === "goal" || politica.startsWith("goal-");
  // Le domande non costano niente e si fanno una volta (§31): tutti le fanno, prima di decidere il resto. Il casuale no: sceglie a caso anche fra loro.
  const domanda = politica !== "random" && !v.pending ? scelte.find((s) => s.kind === "ask") : undefined;
  if (domanda) return { id: domanda.id, rng };
  if (politica === "goal" && v.pending?.kind === "almost" && p.quasi) {
    const id = sceltaQuasiObiettivo(g, p, scelte);
    if (id) return { id, rng };
  }
  if (obiettivo && v.pending?.kind === "slot") {
    // Senza posto, lascia una cosa che non serve; se tutte servono, rinuncia a quella nuova.
    const inutile = scelte.find((s) => s.id.startsWith("slot:drop:") && !coseUtili(g).has(s.id.slice("slot:drop:".length)));
    const id = inutile?.id ?? scelte.find((s) => s.id === "slot:none")?.id ?? scelte[0].id;
    return { id, rng };
  }
  if (obiettivo && !v.pending) return { id: sceltaObiettivo(g, p, scelte, visite), rng };
  if (v.pending?.kind === "almost") {
    const id = sceltaQuasi(g, p, v, politica, scelte);
    if (id) return { id, rng };
  }
  let candidate = scelte;
  const prove = scelte.filter((s) => s.frame);
  if (politica === "careful") {
    const sicure = scelte.filter((s) => !s.frame || s.frame.grade === 0);
    if (sicure.length) candidate = sicure;
  } else if (politica === "reckless") {
    if (prove.length) candidate = prove;
  } else if (politica === "thorough") {
    const prepara = scelte.filter((s) => /^Osservo/.test(s.text));
    if (prepara.length) candidate = prepara;
    else if (prove.length) {
      const min = Math.min(...prove.map((s) => s.frame!.grade));
      candidate = prove.filter((s) => s.frame!.grade === min);
    }
  } else if (politica === "opportunist") {
    if (prove.length) {
      const max = Math.max(...prove.map((s) => s.frame!.odds.chance));
      const migliori = prove.filter((s) => s.frame!.odds.chance === max && s.frame!.grade < 2);
      if (migliori.length && max >= 58) candidate = migliori;
    }
  }
  return aCaso(candidate, rng);
}

/** Le scelte che si possono fare adesso, varianti con i compagni comprese. */
function disponibiliDi(v: View): ChoiceView[] {
  return v.choices.flatMap((s) => [s, ...(s.variants ?? [])]).filter((s) => s.available);
}

/** Quante ore restano prima della prima scadenza, contati gli allarmi che l'hanno avvicinata. */
function oreCheRestano(g: Engine, p: Game): number {
  const sc = g.storia.deadlines[0];
  return sc ? (sc.boxes - (p.spinte?.[sc.id] ?? 0)) * sc.everyHours - p.ora : Infinity;
}

/** Gioca la partita da qui alla fine con una strategia. `prima`, se c'è, guarda ogni situazione prima della scelta. */
function finisci(g: Engine, p: Game, politica: Strategy, rng: number, prima?: (p: Game, scelte: ChoiceView[]) => void): Game {
  const visite = new Map<string, number>();
  for (let n = 0; !p.finita && n < 600; n++) {
    const v = view(g, p);
    const scelte = disponibiliDi(v);
    if (!scelte.length) break;
    prima?.(p, scelte);
    visite.set(p.scena, (visite.get(p.scena) ?? 0) + 1);
    const c = scegli(g, p, v, politica, scelte, rng, visite);
    rng = c.rng;
    p = act(g, p, c.id).game;
  }
  return p;
}

/** Un bivio rigiocato: le due strade sono prese dallo stesso punto, con gli stessi dadi, e poi la partita continua. */
export interface BivioRigiocato {
  scena: string;
  verso: string;
  /** Le ore che restavano prima della scadenza. */
  restano: number;
  vista: { id: string; vince: boolean };
  coperto: { id: string; vince: boolean };
}

/**
 * Il criterio 4 (§54.2): conviene mai essere in vista? Fa giocare le partite di una
 * strategia e, al primo bivio di ogni scena, prende due strade a partire dallo stesso
 * punto e con gli stessi dadi: la migliore in vista e la migliore al coperto, scelte con i
 * conti del giocatore con un obiettivo. Da lì la partita la finisce lui: la domanda è che
 * cosa conviene a chi poi gioca bene.
 */
export function rigiocaBivi(g: Engine, politica: Strategy, partite: number, semeIniziale = 1): BivioRigiocato[] {
  const out: BivioRigiocato[] = [];
  const prova = (p: Game, scelte: ChoiceView[]) => {
    const id = sceltaObiettivo(g, p, scelte, new Map());
    return { id, vince: finisci(g, act(g, p, id).game, "goal", 0).finita?.tipo === "vittoria" };
  };
  for (let k = 0; k < partite; k++) {
    const seme = semeIniziale + k * 7919;
    const viste = new Set<string>();
    finisci(g, newGame(g, seme), politica, seme ^ 0x5bd1e995, (p, scelte) => {
      const b = viste.has(p.scena) ? undefined : bivio(g, p, scelte);
      if (!b) return;
      viste.add(p.scena);
      out.push({ scena: p.scena, verso: b.verso, restano: oreCheRestano(g, p), vista: prova(p, b.vista), coperto: prova(p, b.coperto) });
    });
  }
  return out;
}

export interface RigaBivi {
  scena: string;
  verso: string;
  /** Quanto mancava alla scadenza: più di cinque caselle, da quattro a cinque, tre o meno (la scadenza incalza). */
  tempo: "molto" | "medio" | "poco";
  volte: number;
  /** Le vittorie su 100 prendendo la strada in vista e quella al coperto, con la strada presa più spesso. */
  vista: { id: string; su100: number };
  coperto: { id: string; su100: number };
  /** Una delle due conviene se vince almeno 10 partite su 100 più dell'altra, in almeno 50 bivi. */
  conviene: "vista" | "coperto" | null;
}

/** Riassume i bivi rigiocati: per ogni bivio, e per quanto tempo restava, quante partite vince ciascuna strada. */
export function riassumiBivi(g: Engine, bivi: BivioRigiocato[]): RigaBivi[] {
  const casella = g.storia.deadlines[0]?.everyHours ?? Infinity;
  const tempo = (ore: number): RigaBivi["tempo"] => (ore <= 3 * casella ? "poco" : ore <= 5 * casella ? "medio" : "molto");
  const gruppi = new Map<string, BivioRigiocato[]>();
  for (const b of bivi) {
    const k = `${b.scena}|${b.verso}|${tempo(b.restano)}`;
    gruppi.set(k, [...(gruppi.get(k) ?? []), b]);
  }
  const righe: RigaBivi[] = [];
  for (const [k, gr] of gruppi) {
    const [scena, verso, t] = k.split("|");
    const lato = (quale: "vista" | "coperto") => {
      const volte = new Map<string, number>();
      for (const b of gr) volte.set(b[quale].id, (volte.get(b[quale].id) ?? 0) + 1);
      const id = [...volte.entries()].sort((a, b) => b[1] - a[1])[0][0];
      return { id, su100: Math.round((gr.filter((b) => b[quale].vince).length / gr.length) * 100) };
    };
    const vista = lato("vista");
    const coperto = lato("coperto");
    const scarto = vista.su100 - coperto.su100;
    const conviene = gr.length < 50 || Math.abs(scarto) < 10 ? null : scarto > 0 ? "vista" : "coperto";
    righe.push({ scena, verso, tempo: t as RigaBivi["tempo"], volte: gr.length, vista, coperto, conviene });
  }
  const ordine = { molto: 0, medio: 1, poco: 2 };
  return righe.sort((a, b) => a.scena.localeCompare(b.scena) || a.verso.localeCompare(b.verso) || ordine[a.tempo] - ordine[b.tempo]);
}

/** `traccia`, se data, riceve le scelte della prima partita: serve a vedere che strada ha preso una strategia. */
export function simulate(g: Engine, politica: Strategy, partite: number, semeIniziale = 1, traccia?: string[]): Report {
  const r: Report = { strategy: politica, games: partite, outcomes: {}, endings: {}, stuck: [], errors: [], averageHours: 0, averageActions: 0, averageReversals: 0, bands: { full: 0, success: 0, almost: 0, failure: 0 }, almost: { all: 0, half: 0, giveUp: 0 }, averageMargin: 0, hurt: 0, forks: { inSight: 0, covered: 0 }, scenesSeen: new Set() };
  let ore = 0;
  let margine = 0;
  let vittorie = 0;
  let azioni = 0;
  let rovesci = 0;
  for (let k = 0; k < partite; k++) {
    const seme = semeIniziale + k * 7919;
    let p = newGame(g, seme);
    let rng = seme ^ 0x5bd1e995;
    let n = 0;
    let colpita = false;
    const visite = new Map<string, number>();
    try {
      while (!p.finita && n < 600) {
        r.scenesSeen.add(p.scena);
        const v = view(g, p);
        const disponibili = disponibiliDi(v);
        if (disponibili.length === 0) {
          r.stuck.push(`${p.scena} (seme ${seme})`);
          break;
        }
        visite.set(p.scena, (visite.get(p.scena) ?? 0) + 1);
        const b = bivio(g, p, disponibili);
        const c = scegli(g, p, v, politica, disponibili, rng, visite);
        rng = c.rng;
        if (c.id === "almost:all") r.almost.all++;
        if (c.id === "almost:half") r.almost.half++;
        if (c.id === "almost:giveUp") r.almost.giveUp++;
        if (b?.vista.some((s) => s.id === c.id)) r.forks.inSight++;
        if (b?.coperto.some((s) => s.id === c.id)) r.forks.covered++;
        if (traccia && k === 0) traccia.push(`${p.scena} → ${c.id}`);
        const esito = act(g, p, c.id);
        for (const e of esito.events) {
          // Le ferite tue, non quelle dei compagni: hanno un testo diverso.
          if (e.kind === "wound" && e.text.startsWith("Ferita ")) colpita = true;
          if (e.kind !== "outcome" || !e.data || !("how" in e.data)) continue;
          const d = e.data as OutcomeData;
          if (d.how === "scegli tu" || !c.id.startsWith("almost:")) r.bands[d.band]++;
          if (/rovescio/.test(d.how)) {
            rovesci++;
            colpita = true;
          }
        }
        p = esito.game;
        n++;
      }
      r.scenesSeen.add(p.scena);
      const fine = p.finita ? FINE[p.finita.tipo] : n >= 600 ? "tooLong" : "stuck";
      r.outcomes[fine] = (r.outcomes[fine] ?? 0) + 1;
      if (p.finita) r.endings[p.scena] = (r.endings[p.scena] ?? 0) + 1;
      if (colpita || p.finita?.tipo === "morte") r.hurt++;
      if (p.finita?.tipo === "vittoria" && g.storia.deadlines[0]) {
        vittorie++;
        margine += oreCheRestano(g, p);
      }
      ore += p.ora;
      azioni += n;
    } catch (e) {
      r.errors.push(`seme ${seme}, scena ${p.scena}: ${(e as Error).message}`);
    }
  }
  r.averageHours = ore / partite;
  r.averageActions = azioni / partite;
  r.averageReversals = rovesci / partite;
  r.averageMargin = vittorie ? margine / vittorie : 0;
  return r;
}
