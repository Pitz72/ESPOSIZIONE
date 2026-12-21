/**
 * I test del motore 3.0. Molti controllano che i numeri del documento di design
 * (ESPOSIZIONE-DESIGN-3.md) siano quelli che il motore produce davvero.
 */

import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { composeCost, computeOdds, gradeOf } from "../src/quadro.ts";
import { chanceAtLeast, bands, bandsPercent, bandOf, percentuale } from "../src/dadi.ts";
import { applica, avanza, cambiaStato, reagisci, capienza, doveSta, forzaPer, haProprieta, occupati, prepare, newGame, proprietaAttive, type Event, type Game } from "../src/stato.ts";
import { presenza } from "../src/routine.ts";
import { act, passHours, view } from "../src/motore.ts";
import { audit } from "../src/controlli.ts";
import { validateSchema } from "../src/schema.ts";
import { load, SAVE_FORMAT, save as salvaPartita } from "../src/salvataggi.ts";
import { bivio, distanzeDallaVittoria, riassumiBivi, rigiocaBivi, simulate } from "../src/simulazione.ts";
import { gamebook } from "../src/libro.ts";
import type { Setting, Grade, Story } from "../src/tipi.ts";

const amb: Setting = JSON.parse(readFileSync(new URL("../dati/porto.ambientazione.json", import.meta.url), "utf8"));
const storia: Story = JSON.parse(readFileSync(new URL("../dati/santa-rita.storia.json", import.meta.url), "utf8"));
const g = prepare(amb, storia);

function a(p: Game, id: string): Game {
  return act(g, p, id).game;
}

/** Una partita all'alba nella scena indicata. */
function in_(scena: string, ora = 0): Game {
  const p = newGame(g, 1);
  p.scena = scena;
  p.ora = ora;
  return p;
}

// ---------------------------------------------------------------------------
// Dadi e fasce: l'appendice A e il §18.3
// ---------------------------------------------------------------------------

test("due dadi: le probabilità dell'appendice A", () => {
  const attese = [100, 97, 92, 83, 72, 58, 42, 28, 17, 8, 3];
  for (let n = 2; n <= 12; n++) assert.equal(percentuale(chanceAtLeast(n)), attese[n - 2]);
});

test("le fasce esatte, in trentaseiesimi, sono quelle dell'appendice A", () => {
  const attese: Record<number, number[]> = {
    1: [30, 6, 0, 0], 2: [26, 10, 0, 0], 3: [21, 14, 1, 0], 4: [15, 18, 3, 0], 5: [10, 20, 5, 1], 6: [6, 20, 7, 3], 7: [3, 18, 9, 6],
    8: [1, 14, 11, 10], 9: [0, 10, 11, 15], 10: [0, 6, 9, 21], 11: [0, 3, 7, 26], 12: [0, 1, 5, 30], 13: [0, 0, 3, 33], 14: [0, 0, 1, 35],
  };
  for (const [d, v] of Object.entries(attese)) {
    const f = bands(Number(d));
    assert.deepEqual([f.full, f.success, f.almost, f.failure], v, `d = ${d}`);
    assert.equal(v.reduce((s, x) => s + x, 0), 36);
  }
});

test("la tabella delle capacità del §18.3", () => {
  const attese = [
    ["17·56·19·8", "3·39·31·28", "0·17·25·58", "0·3·14·83"],
    ["28·56·14·3", "8·50·25·17", "0·28·31·42", "0·8·19·72"],
    ["42·50·8·0", "17·56·19·8", "3·39·31·28", "0·17·25·58"],
    ["58·39·3·0", "28·56·14·3", "8·50·25·17", "0·28·31·42"],
  ];
  [0, 1, 2, 3].forEach((liv) =>
    [6, 8, 10, 12].forEach((s, j) => {
      const f = bandsPercent(s - liv);
      assert.equal(`${f.full}·${f.success}·${f.almost}·${f.failure}`, attese[liv][j]);
    }),
  );
});

test("In pieno più Riesci è la probabilità di riuscire del 2.0", () => {
  const due = [
    [72, 42, 17, 3],
    [83, 58, 28, 8],
    [92, 72, 42, 17],
    [97, 83, 58, 28],
  ];
  [0, 1, 2, 3].forEach((liv) => [6, 8, 10, 12].forEach((s, j) => {
    const f = bands(s - liv);
    assert.equal(Math.round(((f.full + f.success) / 36) * 100), due[liv][j]);
  }));
});

test("le fasce del margine: +4, da 0 a +3, −1 e −2, −3 o meno", () => {
  assert.deepEqual([5, 4, 3, 0, -1, -2, -3, -8].map(bandOf), ["full", "full", "success", "success", "almost", "almost", "failure", "failure"]);
});

// ---------------------------------------------------------------------------
// Il quadro: §18.1 e §21.3
// ---------------------------------------------------------------------------

test("la soglia si sposta al massimo di uno scatto per parte (§18.1)", () => {
  const r = computeOdds({ testo: "Ardua", soglia: 10 }, [{ testo: "a", parte: "clue" }, { testo: "b", parte: "trait" }], [], { testo: "liv", valore: 0 }, [], []);
  assert.equal(r.threshold, 8);
  assert.deepEqual(r.lines.filter((x) => x.kind === "step").map((x) => x.counts), [true, false]);
  const annulla = computeOdds({ testo: "Ardua", soglia: 10 }, [{ testo: "a", parte: "clue" }], [{ testo: "b", parte: "property" }], { testo: "liv", valore: 0 }, [], []);
  assert.equal(annulla.threshold, 10);
  const sotto = computeOdds({ testo: "Facile", soglia: 6 }, [{ testo: "a", parte: "clue" }], [], { testo: "liv", valore: 0 }, [], []);
  assert.ok(sotto.noRoll);
});

test("nel quadro un «+» della riuscita vuol dire sempre «ti aiuta»: gli scatti scrivono la soglia che ne esce (§21.1)", () => {
  // Il faro del §50: Impegnativa, spaventato, Pratico.
  const r = computeOdds({ testo: "Impegnativa", soglia: 8 }, [], [{ testo: "sei spaventato", parte: "mood" }], { testo: "sei Pratico", valore: 1 }, [], [{ testo: "una mano tagliata", parte: "wound" }]);
  assert.deepEqual(r.lines.map((x) => x.shown), ["8", "→ 10", "+1", "−1"]);
  assert.equal(r.diceNeeded, 10);
  const annulla = computeOdds({ testo: "Ardua", soglia: 10 }, [{ testo: "a", parte: "clue" }, { testo: "c", parte: "trait" }], [{ testo: "b", parte: "property" }], { testo: "liv", valore: 0 }, [], []);
  assert.deepEqual(annulla.lines.map((x) => x.shown), ["10", "→ 8", "", "→ 10", "+0"]);
});

test("attrezzi e aiuti valgono al massimo +2, le penalità al massimo −3", () => {
  const r = computeOdds({ testo: "Impegnativa", soglia: 8 }, [], [], { testo: "liv", valore: 1 }, [1, 2, 3].map((i) => ({ testo: `s${i}`, parte: "item" as const })), [1, 2, 3, 4].map((i) => ({ testo: `p${i}`, parte: "wound" as const })));
  assert.equal(r.bonus, 1 + 2 - 3);
});

test("l'esempio del §21.1: la preparazione non basta, le righe che alzano contano", () => {
  const c = composeCost({ testo: "partenza", valore: 1 }, [
    { tipo: "environment", testo: "sorveglianza", valore: 1 },
    { tipo: "environment", testo: "silenzio", valore: 1 },
    { tipo: "preparation", testo: "ronda", valore: -1 },
  ], 1);
  assert.equal(c.total, 2);
  assert.equal(c.grade, 2);
  assert.deepEqual(c.lines.map((r) => r.counts), [true, true, true, false]);
  assert.match(c.lines[3].note!, /un'altra/);
});

test("il Fondo e il tetto non spengono righe: lo dice una nota sotto il totale (§21.3)", () => {
  // La scena del §2: Sottrarre all'alba nell'archivio. Il +1 e il −1 contano tutti e due.
  const alba = composeCost({ testo: "partenza", valore: 0 }, [
    { tipo: "environment", testo: "sorveglianza", valore: 1 },
    { tipo: "environment", testo: "folla", valore: -1 },
  ], 0);
  assert.equal(alba.grade, 0);
  assert.ok(alba.lines.every((r) => r.counts));
  assert.equal(alba.note, undefined);
  // Sotto il Fondo una preparazione non serve, e il quadro lo dice.
  const sotto = composeCost({ testo: "partenza", valore: 1 }, [
    { tipo: "environment", testo: "folla", valore: -1 },
    { tipo: "preparation", testo: "travestimento", valore: -1 },
  ], 1);
  assert.equal(sotto.grade, 1);
  assert.deepEqual(sotto.lines.map((r) => r.counts), [true, true, false]);
  assert.match(sotto.lines[2].note!, /non serve/);
  assert.match(sotto.note!, /più basso di questa azione è in vista/);
});

test("l'ambiente conta al massimo 2 (§11.1)", () => {
  const c = composeCost({ testo: "p", valore: 0 }, [1, 2, 3].map((i) => ({ tipo: "environment" as const, testo: `a${i}`, valore: -1 })), 0);
  assert.equal(c.total, -2);
  assert.equal(c.lines[3].counts, false);
  assert.match(c.lines[3].note!, /al massimo 2/);
});

test("la garanzia del §21.3: togliere insieme le righe segnate non cambia il grado, e ognuna da sola non lo cambia", () => {
  let casi = 0;
  for (const partenza of [0, 1, 2] as Grade[])
    for (const fondo of [0, 1, 2] as Grade[]) {
      if (fondo > partenza) continue;
      for (const l of [-1, 0, 1])
        for (const m of [-1, 0, 1])
          for (const n of [-1, 0, 1])
            for (let agg = 0; agg <= 3; agg++)
              for (let prep = 0; prep <= 3; prep++) {
                const altre = [
                  { tipo: "environment" as const, testo: "l", valore: l },
                  { tipo: "environment" as const, testo: "m", valore: m },
                  { tipo: "environment" as const, testo: "n", valore: n },
                  ...Array.from({ length: agg }, (_, i) => ({ tipo: "aggravator" as const, testo: `a${i}`, valore: 1 })),
                  ...Array.from({ length: prep }, (_, i) => ({ tipo: "preparation" as const, testo: `p${i}`, valore: -1 })),
                ];
                const c = composeCost({ testo: "p", valore: partenza }, altre, fondo);
                // Le righe dell'ambiente oltre il 2 sono già fuori dalla somma.
                const fuori = c.lines.map((r, i) => (r.note?.includes("ambiente") ? i : -1)).filter((i) => i >= 0);
                const senza = (escludi: (i: number) => boolean) => gradeOf(c.lines.reduce((s, r, i) => (escludi(i) || fuori.includes(i) ? s : s + r.value), 0), fondo);
                const segnate = c.lines.map((r, i) => (!r.counts ? i : -1)).filter((i) => i >= 0);
                assert.equal(senza((i) => segnate.includes(i)), c.grade, "togliere tutte le righe segnate");
                for (const i of segnate) assert.equal(senza((j) => j === i), c.grade, "togliere una riga segnata");
                casi++;
              }
    }
  assert.ok(casi > 1000);
});

// ---------------------------------------------------------------------------
// I dati del porto e la scena del §2
// ---------------------------------------------------------------------------

test("il porto e la storia di prova passano tutti i controlli, senza avvisi", () => {
  assert.deepEqual(audit(amb, storia), []);
});

test("la scena del §2: archivio all'alba, i quadri", () => {
  const v = view(g, in_("archivio"));
  const sottrarre = v.choices.find((s) => s.id === "sottrarre")!.frame!;
  assert.equal(sottrarre.grade, 0);
  assert.deepEqual(sottrarre.odds.bands, { full: 17, success: 56, almost: 19, failure: 8 });
  assert.equal(sottrarre.odds.chance, 72);
  assert.ok(sottrarre.odds.lines.some((r) => r.source === "item" && /borsa/.test(r.text)));
  // «Leggo il registro al contrario» c'è per chi ha Vista acuta e Sa leggere.
  const leggi = v.choices.find((s) => s.id === "leggi")!;
  assert.ok(leggi.available);
  assert.equal(leggi.frame!.odds.threshold, 8);
  // Chiedere è in vista: Persuadere non scende sotto il suo Fondo.
  const chiedere = v.choices.find((s) => s.id === "chiedere")!.frame!;
  assert.equal(chiedere.grade, 1);
  assert.deepEqual(chiedere.odds.bands, { full: 3, success: 39, almost: 31, failure: 28 });
  assert.ok(v.choices.find((s) => s.id === "facchino")!.fallback);
});

test("l'inversione del §19.4: di notte entrare è facile e prendere è pericoloso", () => {
  const p = in_("archivio", 18);
  const v = view(g, p);
  assert.equal(v.status.period, "la notte");
  assert.equal(v.choices.find((s) => s.id === "grondaia")!.frame!.grade, 0);
  p.scena = "archivio_notte";
  assert.equal(view(g, p).choices.find((s) => s.id === "armadio")!.frame!.grade, 2);
});

test("una proprietà vale una volta sola: all'alba il Gallo ha la folla una volta", () => {
  const v = view(g, in_("gallo"));
  const righe = v.choices.find((s) => s.id === "oste")!.frame!.cost.lines.filter((r) => /folla/.test(r.text));
  assert.equal(righe.length, 1);
});

// ---------------------------------------------------------------------------
// Le fasce in gioco: il Quasi e il Non riesci (§28)
// ---------------------------------------------------------------------------

function semeCon(scena: string, scelta: string, fascia: string, ora = 0): Game {
  for (let seme = 1; seme < 2000; seme++) {
    const p = in_(scena, ora);
    p.rng = seme;
    const r = act(g, p, scelta);
    if (r.events.some((e) => e.data && "how" in e.data && e.data.band === fascia)) {
      p.rng = seme;
      return p;
    }
  }
  throw new Error(`nessun seme dà ${fascia}`);
}

test("il Quasi al coperto: tutto costa una tacca di Traccia e il prezzo, la metà niente, lasciar perdere niente e dà la notizia del Non riesci (§28.3)", () => {
  const p = semeCon("archivio", "sottrarre", "almost");
  const q = a(p, "sottrarre");
  assert.equal(q.scena, "archivio");
  const v = view(g, q);
  assert.equal(v.pending?.kind, "almost");
  assert.deepEqual(v.choices.map((s) => s.id), ["almost:all", "almost:half", "almost:giveUp"]);
  const tutto = a(q, "almost:all");
  assert.equal(tutto.scena, "registro");
  assert.equal(tutto.traccia.archivio, 1);
  // Il prezzo della prova del registro (un capitano ti ha visto, e Bressan lo saprà: rancore +1),
  // più la reazione di Bressan al registro sparito con Traccia nell'archivio (rancore +1).
  assert.equal(tutto.persone.bressan.dim.grudge, 2);
  // E Bressan avvisa Grimani: sulla Santa Rita lo sanno.
  assert.equal(tutto.mondo.santa_rita?.valore, "avvertita");
  const meta = a(q, "almost:half");
  assert.equal(meta.scena, "registro_meta");
  assert.equal(meta.traccia.archivio ?? 0, 0);
  const lascia = a(q, "almost:giveUp");
  assert.equal(lascia.scena, "archivio");
  assert.equal(lascia.traccia.archivio ?? 0, 0);
  // Chi si ritira in tempo non sa meno di chi non riesce.
  assert.equal(lascia.notizie.bressan_armadio, "sentita");
  assert.equal(q.notizie.bressan_armadio, undefined);
});

test("nel Quasi il prezzo scritto dall'autore si legge prima di scegliere; quello del repertorio no (§28.3)", () => {
  const q = a(semeCon("archivio", "sottrarre", "almost"), "sottrarre");
  const tutto = view(g, q).choices.find((s) => s.id === "almost:all")!;
  assert.match(tutto.cost ?? "", /^\+1 Traccia e il prezzo: un capitano ti vede infilare il registro/);
  const ql = a(semeCon("liberare", "forza", "almost"), "forza");
  assert.ok(ql.quasi && ql.quasi.grado < 2);
  assert.equal(view(g, ql).choices.find((s) => s.id === "almost:all")?.cost, "+1 Traccia e il prezzo");
});

test("la Santa Rita avvertita: basta che a bordo ti abbiano notato una volta, e la passerella è chiusa; l'allarme accende le lanterne", () => {
  const p = in_("fuga", 20);
  p.traccia.nave = 1;
  const scelte = () => view(g, p).choices.filter((s) => s.available && (s.id === "scendi" || s.id === "corri")).map((s) => s.id);
  assert.deepEqual(scelte(), ["scendi"]);
  cambiaStato(g, p, "santa_rita", "avvertita", []);
  assert.deepEqual(scelte(), ["corri"]);
  p.traccia.nave = 0;
  assert.deepEqual(scelte(), ["scendi"]);
  p.traccia.nave = 1;
  const allarme = a(p, "corri");
  assert.equal(allarme.scena, "allarme");
  assert.equal(allarme.traccia.nave, 3);
});

test("l'allarme del porto fa salpare la nave prima: la scadenza guadagna una casella (§15.4)", () => {
  const p = in_("archivio", 0);
  const prima = p.scadenze.salpa;
  const eventi: Event[] = [];
  cambiaStato(g, p, "porto", "allarme", eventi);
  assert.equal(p.scadenze.salpa, prima + 1);
  assert.ok(eventi.some((e) => /anticipare la partenza/.test(e.text)));
});

test("il Non riesci dà la sua notizia a ogni grado (§28.4)", () => {
  const p = semeCon("archivio", "sottrarre", "failure");
  const q = a(p, "sottrarre");
  assert.equal(q.notizie.bressan_armadio, "sentita");
  const e = semeCon("archivio", "chiedere", "failure");
  const r = a(e, "chiedere");
  assert.equal(r.notizie.bressan_paura, "sentita");
  assert.equal(r.traccia.archivio, 1, "in vista: una tacca di Traccia");
});

test("In pieno: il dono predefinito è la notizia del Non riesci (§28.1)", () => {
  const p = semeCon("archivio", "sottrarre", "full");
  const q = a(p, "sottrarre");
  assert.equal(q.scena, "registro");
  assert.ok(q.notizie.bressan_armadio);
});

test("nel Quasi allo scoperto non si prende tutto, se tutto è la fine della storia (§28.3)", () => {
  // Il salto sulla lancia, con l'equipaggio addosso: riuscire è la vittoria, il rovescio è essere ripresi.
  for (const [scena, scelta] of [["allarme", "salta"], ["archivio", "sottrarre"]] as const) {
    let q: Game | undefined;
    for (let seme = 1; seme < 3000 && !q; seme++) {
      const p = in_(scena, scena === "allarme" ? 20 : 7);
      p.rng = seme;
      p.traccia = { nave: 3, archivio: 3 };
      const v = view(g, p).choices.find((x) => x.id === scelta)!;
      if (v.frame?.grade !== 2) break;
      const r = a(p, scelta);
      if (r.quasi) q = r;
    }
    if (scena === "archivio" && !q) continue; // lì allo scoperto si arriva solo in certe ore
    assert.ok(q, `${scena}: un Quasi allo scoperto`);
    const offerte = view(g, q).choices.map((x) => x.id);
    if (scena === "allarme") {
      assert.ok(!offerte.includes("almost:all"));
      assert.throws(() => act(g, q!, "almost:all"));
      assert.equal(a(q, "almost:giveUp").fatti.matteo_libero, undefined);
    } else assert.ok(offerte.includes("almost:all"), "il registro si può prendere anche con la ronda alle calcagna");
  }
  const quadro = view(g, Object.assign(in_("allarme", 20), { traccia: { nave: 3 } })).choices.find((x) => x.id === "salta")!.frame!;
  assert.equal(quadro.grade, 2);
  assert.ok(!quadro.outcomes.almost.some((x) => x.startsWith("tutto")), "il quadro non promette ciò che il Quasi non dà");
});

test("la metà presa da un ripiego dà ciò che dà il ripiego, senza il suo costo (§28.3)", () => {
  const s2: Story = structuredClone(storia);
  const archivio = s2.scenes.find((x) => x.id === "archivio")!;
  archivio.choices!.find((x) => x.id === "sottrarre")!.check!.half = { fallback: "facchino" };
  archivio.choices!.find((x) => x.id === "facchino")!.effects!.push({ clue: "taglia" });
  const g2 = prepare(amb, s2);
  const p = semeCon("archivio", "sottrarre", "almost");
  const q = act(g2, p, "sottrarre").game;
  const meta = act(g2, q, "almost:half").game;
  assert.equal(meta.scena, "registro_mezzo");
  assert.equal(meta.notizie.taglia, "sentita");
  assert.equal(meta.cose.monete, q.cose.monete, "il facchino non lo paghi");
});

test("ritentare costa un'ora (§22)", () => {
  const p = semeCon("liberare", "forza", "failure", 6);
  const dopo = a(p, "forza");
  assert.equal(dopo.scena, "liberare_fallito");
  const tornato = a(dopo, "torna");
  assert.equal(tornato.ora, dopo.ora, "tornare alla prova non costa niente");
  const ancora = act(g, tornato, "forza");
  assert.equal(ancora.game.ora > tornato.ora, true, "il nuovo tentativo costa tempo");
  assert.equal(ancora.events.find((e) => e.kind === "time")?.text.startsWith("Passa un'ora"), true);
});

test("il quadro che si legge è quello con cui si tira, anche quando si ritenta (§20, §22)", () => {
  // All'ultima ora di un momento l'ora del nuovo tentativo cambia il momento: deve cambiare dopo il tiro, non prima.
  let ritenti = 0, cambi = 0;
  for (let seme = 1; seme <= 300; seme++) {
    let p = newGame(g, seme);
    let rng = seme * 7919;
    for (let i = 0; i < 80; i++) {
      const v = view(g, p);
      const aperte = v.choices.flatMap((s) => [s, ...(s.variants ?? [])]).filter((s) => s.available);
      if (v.ending || !aperte.length) break;
      rng = (rng * 1103515245 + 12345) % 2147483648;
      // Se c'è una prova da ritentare, la si ritenta: è il caso che conta.
      const s = aperte.find((x) => x.frame?.isRetry) ?? aperte.find((x) => x.kind === "retry") ?? aperte[(rng >> 8) % aperte.length];
      const r = act(g, p, s.id);
      const tiro = r.events.find((e) => e.kind === "roll" && e.data && e.text.startsWith(`${s.frame?.action}:`));
      if (s.frame && tiro?.data && "dice" in tiro.data) {
        assert.deepEqual(
          { grado: tiro.data.grade, soglia: tiro.data.threshold, bonus: tiro.data.bonus },
          { grado: s.frame.grade, soglia: s.frame.odds.threshold, bonus: s.frame.odds.bonus },
          `seme ${seme}, ${v.scene.id}, ${s.id}`,
        );
        if (s.frame.isRetry) {
          ritenti++;
          if (view(g, r.game).memory.period !== v.memory.period) cambi++;
        }
      }
      p = r.game;
    }
  }
  assert.ok(ritenti > 100, `ritenti provati: ${ritenti}`);
  assert.ok(cambi > 0, "fra i ritenti ce n'è almeno uno che cambia il momento del giorno");
});

test("il quadro letto vale anche se la scelta consuma ciò che la prova usa (§20)", () => {
  const s2: Story = structuredClone(storia);
  const scelta = s2.scenes.find((x) => x.id === "liberare")!.choices!.find((x) => x.id === "forza")!;
  scelta.effects = [...(scelta.effects ?? []), { item: "leva", amount: -1 }];
  const g2 = prepare(amb, s2);
  const p = in_("liberare", 6);
  p.cose.leva = 1;
  const prima = view(g2, p).choices.find((x) => x.id === "forza")!.frame!;
  const senza = view(g2, { ...p, cose: { ...p.cose, leva: 0 } }).choices.find((x) => x.id === "forza")!.frame!;
  assert.notEqual(prima.odds.bonus, senza.odds.bonus, "la leva conta nel quadro");
  const tiro = act(g2, p, "forza").events.find((e) => e.kind === "roll")!.data;
  assert.ok(tiro && "bonus" in tiro && tiro.bonus === prima.odds.bonus);
});

test("la fine che arriva entrando in una scena arriva subito: niente scelte da morti, né a nave salpata (§15.4, §38)", () => {
  // Entrare in cella costa un'ora, e la ferita mortale non ne ha altre.
  const morente = in_("sorpreso", 3);
  morente.ferite = [{ nome: "una coltellata", gravita: "mortal", ambito: "corpo", ore: amb.wounds.mortalKillsIn - 1 }];
  const m = act(g, morente, "cella");
  assert.ok(m.events.some((e) => e.kind === "death"));
  assert.equal(m.game.scena, storia.death);
  assert.equal(view(g, m.game).ending, "death");
  // Allo stesso modo la nave: la prigione fa passare l'ultima ora.
  const tardi = in_("sorpreso", 23);
  tardi.scadenze.salpa = 7;
  const n = act(g, tardi, "cella").game;
  assert.equal(n.scena, "salpata");
  assert.equal(view(g, n).ending, "defeat");
  // E lo strumento di prova che fa passare le ore dice la stessa cosa.
  assert.equal(passHours(g, tardi, 1).game.scena, "salpata");
});

test("nessuna partita a caso resta con una fine decisa e non ancora arrivata", () => {
  for (let seme = 1; seme <= 400; seme++) {
    let p = newGame(g, seme);
    let rng = seme * 104729;
    for (let i = 0; i < 120 && !p.finita; i++) {
      const aperte = view(g, p).choices.filter((s) => s.available);
      assert.ok(aperte.length, `seme ${seme}: nessuna scelta in ${p.scena}`);
      rng = (rng * 1103515245 + 12345) % 2147483648;
      p = act(g, p, aperte[(rng >> 8) % aperte.length].id).game;
      assert.equal(p.deviazione, undefined, `seme ${seme}, scena ${p.scena}`);
    }
  }
});

// ---------------------------------------------------------------------------
// Scelte esaurite, notizie, convinzioni, tratti, persone
// ---------------------------------------------------------------------------

test("le scelte che non danno più niente spariscono (§15.6)", () => {
  let p = in_("archivio");
  assert.ok(view(g, p).choices.some((s) => s.id === "osserva"));
  p = a(p, "osserva");
  assert.equal(view(g, p).choices.some((s) => s.id === "osserva"), false, "hai già osservato il salone");
  // Chi sa già tutto quello che Bressan direbbe non ha più ragione di chiederglielo.
  const q = in_("archivio");
  for (const n of ["matteo_a_bordo", "nome_capitano", "carico_grimani", "casse_pesanti"]) q.notizie[n] = "verificata";
  assert.equal(view(g, q).choices.some((s) => s.id === "chiedere"), false);
  // Muoversi non si esaurisce mai.
  assert.ok(view(g, q).choices.some((s) => s.id === "route:banchina"));
});

test("una scelta che serve a muoversi non si esaurisce, e una scena non resta mai senza scelte (§15.6)", () => {
  const s2: Story = structuredClone(storia);
  s2.facts.push({ id: "visto_faro", keyword: "FARO" }, { id: "letto_muro", keyword: "MURO" });
  s2.scenes.find((x) => x.id === "banchina")!.choices!.push({ id: "faro", text: "Salgo al faro", goTo: "faro", effects: [{ fact: "visto_faro" }] });
  s2.scenes.push(
    // Un luogo: due scelte, quindi non è un resoconto.
    { id: "faro", place: "banchina", title: "Il faro", text: "…", choices: [{ id: "giu", text: "Scendo", goTo: "banchina" }, { id: "muro", text: "Leggo le scritte sul muro", goTo: "muro", effects: [{ fact: "letto_muro" }] }] },
    { id: "muro", place: "banchina", title: "Le scritte", text: "…", choices: [{ id: "basta", text: "Basta così", goTo: "faro" }] },
    // Una stanza con una scelta sola, che dà qualcosa e porta a un resoconto: finché c'è solo quella, resta.
    { id: "stanza", place: "banchina", title: "La stanza", text: "…", choices: [{ id: "leggo", text: "Leggo", goTo: "muro2", effects: [{ fact: "letto_muro" }] }] },
    { id: "muro2", place: "banchina", title: "Le scritte", text: "…", choices: [{ id: "basta", text: "Basta così", goTo: "stanza" }] },
  );
  const g2 = prepare(amb, s2);
  const scelte = (p: Game) => view(g2, p).choices.filter((x) => x.available).map((x) => x.id);
  let p = act(g2, in_("banchina"), "faro").game;
  assert.ok(scelte(p).includes("muro"));
  p = act(g2, act(g2, p, "muro").game, "basta").game;
  assert.ok(!scelte(p).includes("muro"), "le scritte le hai già lette: quella scelta si esaurisce");
  p = act(g2, p, "giu").game;
  assert.ok(scelte(p).includes("faro"), "al faro si torna quando si vuole");
  let q = in_("stanza");
  q = act(g2, act(g2, q, "leggo").game, "basta").game;
  assert.deepEqual(scelte(q), ["leggo"], "senza altre scelte, quella esaurita si offre lo stesso");
  assert.equal(act(g2, q, "leggo").game.scena, "muro2");
});

test("gli eventi del tiro e dell'esito portano sempre i loro dati; il resto ha un nome suo", () => {
  const visti = new Set<string>();
  for (let seme = 1; seme <= 300; seme++) {
    let p = newGame(g, seme), rng = seme * 7919;
    for (let i = 0; i < 90; i++) {
      const aperte = view(g, p).choices.flatMap((s) => [s, ...(s.variants ?? [])]).filter((s) => s.available);
      if (!aperte.length) break;
      rng = (rng * 1103515245 + 12345) % 2147483648;
      const r = act(g, p, aperte[(rng >> 8) % aperte.length].id);
      for (const e of r.events) {
        visti.add(e.kind);
        if (e.kind === "roll" || e.kind === "endurance") assert.ok(e.data.dice[0] + e.data.dice[1] + e.data.bonus === e.data.total && e.data.margin === e.data.total - e.data.threshold, e.text);
        if (e.kind === "roll") assert.ok([0, 1, 2].includes(e.data.grade));
        if (e.kind === "outcome") assert.ok(e.data.band && e.data.how, e.text);
        if (e.kind === "endurance") assert.ok(amb.strains.some((l) => l.id === e.data.strain));
      }
      p = r.game;
    }
  }
  for (const k of ["roll", "outcome", "endurance", "noRoll", "price", "bonus"]) assert.ok(visti.has(k), `nelle partite a caso: ${k}`);
});

test("nessuna morte senza avviso: il quadro guarda anche il prezzo, la metà e la scena dove si arriva (§38)", () => {
  const ferita = { wound: { name: "una caduta", severity: "death" as const, domain: "corpo" } };
  const prova = (cambia: (s: Story, c: NonNullable<NonNullable<Story["scenes"][number]["choices"]>[number]["check"]>) => void) => {
    const s2: Story = structuredClone(storia);
    cambia(s2, s2.scenes.find((x) => x.id === "archivio")!.choices!.find((x) => x.id === "sottrarre")!.check!);
    const v = view(prepare(amb, s2), in_("archivio", 7)).choices.find((x) => x.id === "sottrarre")!;
    return { mortale: v.frame!.outcomes.deadly, rilievo: audit(amb, s2).some((x) => x.rule === "4") };
  };
  assert.deepEqual(prova(() => {}), { mortale: false, rilievo: false });
  assert.deepEqual(prova((_, c) => { c.price = { text: "cadi dalla scala", effects: [ferita] }; }), { mortale: true, rilievo: true });
  assert.deepEqual(prova((_, c) => { c.half = { text: "la nave", goTo: "registro_meta", effects: [ferita] }; }), { mortale: true, rilievo: true });
  // Il rovescio arriva soltanto allo scoperto: in vista il controllo lo dice all'autore, ma il quadro non spaventa per niente.
  assert.deepEqual(prova((s2, c) => { s2.scenes.find((x) => x.id === c.reversal!.goTo)!.onEnter = [ferita]; }), { mortale: false, rilievo: true });
  const nuotata = (traccia: number) => {
    const p = in_("passerella", 19);
    p.compagni = { lucia: { ferite: [] } };
    p.traccia.nave = traccia;
    const f = view(g, p).choices.find((x) => x.id === "nuota")!.frame!;
    return [f.grade, f.outcomes.deadly];
  };
  assert.deepEqual([nuotata(0), nuotata(3)].map(([gr, m]) => m === (gr === 2)), [true, true]);
  const salto = in_("allarme", 20);
  salto.compagni = { lucia: { ferite: [] } };
  salto.traccia.nave = 3;
  const tuffo = view(g, salto).choices.find((x) => x.id === "tuffo")!.frame!;
  assert.deepEqual([tuffo.grade, tuffo.outcomes.deadly], [2, true]);
  // Il coltello di Teodoro, allo scoperto, lascia una ferita mortale: la posta lo dice, e il quadro anche.
  const p = in_("banchina");
  p.scena = "agguato";
  p.confronto = { scena: "agguato", avversario: "teodoro", esposizione: 0, partenza: 0, ultimoGrado: 0, parlato: false, inDifesa: false };
  const colpo = view(g, p).choices.find((x) => x.id === "weak:colpire")!.frame!;
  assert.equal(colpo.outcomes.deadly, true);
  assert.match(colpo.outcomes.stake, /ferita mortale, che può costarti la vita/);
});

test("una notizia falsa si smentisce, e non entra mai nel quadro (§8)", () => {
  let p = in_("banchina");
  p = a(p, "facchini");
  assert.equal(p.notizie.matteo_donna, "sentita");
  const v = view(g, p);
  assert.equal(v.status.clues.find((n) => n.id === "matteo_donna")!.status, "heard");
  // Vedere il registro con i propri occhi la smentisce.
  const s = in_("archivio");
  s.notizie.matteo_donna = "sentita";
  s.rng = semeCon("archivio", "sottrarre", "success").rng;
  const q = a(s, "sottrarre");
  assert.equal(q.notizie.matteo_a_bordo, "verificata");
  assert.equal(q.notizie.matteo_donna, "smentita");
  // Nessuna voce del catalogo si sposta per una notizia falsa: il controllo 17 lo garantisce.
  assert.equal(audit(amb, storia).filter((x) => x.rule === "17").length, 0);
});

test("una convinzione chiude una scelta, e «Ci ripenso» la può togliere (§8.4–8.5)", () => {
  const p = in_("passerella", 6);
  p.notizie.serra_no_morti = "sentita";
  const chiusa = view(g, p).choices.find((s) => s.id === "serra")!;
  assert.equal(chiusa.available, false);
  assert.equal(chiusa.closedBy, "belief");
  p.scena = "chiesa";
  const ripensa = view(g, p).choices.find((s) => s.id === "rethink:grimani_nemici");
  assert.ok(ripensa, "in chiesa si può ripensare");
  let q = a(p, "rethink:grimani_nemici");
  assert.equal(view(g, q).pending?.kind, "rethink");
  q = a(q, "rethink:letGo");
  assert.equal(q.convinzioni.grimani_nemici, undefined);
  q.scena = "passerella";
  q.ora = 6;
  assert.equal(view(g, q).choices.find((s) => s.id === "serra")!.available, true);
});

test("mettere insieme due notizie ne dà una terza (§8.3)", () => {
  const p = in_("chiesa");
  p.notizie.carico_grimani = "sentita";
  p.notizie.casse_pesanti = "sentita";
  const q = a(p, "deduce:armi");
  assert.equal(q.notizie.grimani_armi, "sentita");
  assert.equal(q.ora, 1);
});

test("i tratti aprono vie, e la forza che manca dice le alternative (§6)", () => {
  const p = in_("passerella", 6);
  assert.ok(view(g, p).choices.find((s) => s.id === "portello")!.available, "Minuto passa dal portello");
  delete p.tratti.minuto;
  assert.equal(view(g, p).choices.find((s) => s.id === "portello")!.available, false);
  const l = in_("liberare", 20);
  const strappa = view(g, l).choices.find((s) => s.id === "strappa")!;
  assert.equal(strappa.available, false);
  assert.match(strappa.requiresText!, /robusto, oppure una leva/);
  l.cose.leva = 1;
  assert.equal(view(g, l).choices.find((s) => s.id === "strappa")!.available, true);
  // Chi non sa nuotare non si butta in acqua.
  const al = in_("allarme", 20);
  assert.match(view(g, al).choices.find((s) => s.id === "tuffo")!.requiresText!, /nuotare/);
});

test("un aiuto vale +1 e costa un favore (§30.3)", () => {
  const p = in_("gallo");
  const q = view(g, p).choices.find((s) => s.id === "ascolta_zeno")!.frame!;
  assert.ok(q.odds.lines.some((r) => r.source === "help"));
  assert.equal(q.odds.bonus, 3);
  const r = a(semeCon("gallo", "ascolta_zeno", "success"), "ascolta_zeno");
  assert.equal(r.persone.zeno.dim.debt, 0);
});

test("una persona che si fida di te abbassa la soglia (§29)", () => {
  const p = in_("gallo");
  const q = view(g, p).choices.find((s) => s.id === "oste")!.frame!;
  assert.ok(q.odds.lines.some((r) => r.source === "bond" && r.counts));
  assert.equal(q.odds.threshold, 4);
  assert.ok(q.odds.noRoll, "sotto Facile non si tira");
});

test("una luce accesa annulla il buio: niente scatto in più, e niente copertura (§11)", () => {
  const p = in_("archivio_notte", 18);
  const buio = view(g, p).choices.find((s) => s.id === "armadio")!.frame!;
  assert.equal(buio.odds.threshold, 8, "al buio il lucchetto è uno scatto più difficile");
  const acceso = a(p, "combine:accendi");
  assert.ok(acceso.cose.lanterna_accesa);
  const luce = view(g, acceso).choices.find((s) => s.id === "armadio")!.frame!;
  assert.equal(luce.odds.threshold, 6);
  assert.ok(luce.odds.lines.some((r) => r.kind === "note" && /luce/.test(r.text)));
});

// ---------------------------------------------------------------------------
// I compagni (§33)
// ---------------------------------------------------------------------------

function conLucia(scena: string, ora = 6): Game {
  const p = in_(scena, ora);
  p.persone.lucia.dim.trust = 2;
  p.persone.lucia.livello = 2;
  p.compagni = { lucia: { ferite: [] } };
  return p;
}

test("Lucia viene con te se si fida di te", () => {
  let p = in_("lucia");
  p.persone.lucia.dim.trust = 2;
  p = a(p, "vieni");
  assert.ok(p.compagni.lucia);
  assert.equal(view(g, p).status.companions[0].name, "Lucia");
});

test("un compagno aiuta (+1) o agisce al posto tuo, con il suo livello, solo in ciò che sa fare", () => {
  const p = conLucia("passerella");
  const mentire = view(g, p).choices.find((s) => s.id === "mentire")!;
  const ids = (mentire.variants ?? []).map((v) => v.id);
  assert.deepEqual(ids, ["mentire@help:lucia", "mentire@by:lucia"]);
  const aiuto = mentire.variants![0].frame!;
  assert.equal(aiuto.odds.bonus, mentire.frame!.odds.bonus + 1);
  const lei = mentire.variants![1].frame!;
  assert.equal(lei.actor, "lucia");
  assert.match(lei.odds.lines.find((r) => r.kind === "level")!.text, /Lucia è Esperta in Mentire/);
  // Forzare non lo sa fare: niente varianti.
  const l = conLucia("liberare", 20);
  assert.equal(view(g, l).choices.find((s) => s.id === "forza")!.variants, undefined);
});

test("con un compagno che sa nuotare, l'acqua si apre (§33)", () => {
  const al = conLucia("allarme", 20);
  assert.equal(view(g, al).choices.find((s) => s.id === "tuffo")!.available, true);
});

test("se una prova fatta dal compagno va in rovescio, le ferite sono sue e il rancore sale", () => {
  for (let seme = 1; seme < 5000; seme++) {
    const p = conLucia("archivio", 18);
    // Allo scoperto: la guardia alla porta e la Traccia a 2.
    p.fatti.registro_preso = true;
    p.traccia.archivio = 2;
    p.rng = seme;
    if (seme === 1) assert.equal(view(g, p).choices.find((s) => s.id === "grondaia")!.variants![1].frame!.grade, 2);
    const r = act(g, p, "grondaia@by:lucia");
    if (r.game.scena !== "sorpreso") continue;
    assert.equal(r.game.ferite.length, 0, "la caviglia storta non è tua");
    assert.equal(r.game.compagni.lucia.ferite[0].nome, "una caviglia storta");
    assert.equal(r.game.persone.lucia.dim.grudge, 1);
    return;
  }
  assert.fail("nessun rovescio");
});

test("un compagno con rancore 3 se ne va", () => {
  const p = conLucia("chiesa", 1);
  p.persone.lucia.dim.grudge = 2;
  const r = act(g, p, "dormi");
  assert.ok(r.game.compagni.lucia, "rancore 2: resta");
  r.game.persone.lucia.dim.grudge = 3;
  const s = act(g, r.game, "dormi");
  assert.equal(s.game.compagni.lucia, undefined);
  assert.ok(s.events.some((e) => /se ne va/.test(e.text)));
});

// ---------------------------------------------------------------------------
// Le cose nei luoghi e i posti (§7.3)
// ---------------------------------------------------------------------------

const ids = (p: Game) => view(g, p).choices.map((s) => s.id);

test("le cose stanno nei luoghi: la leva si vede solo con una luce (§7.3)", () => {
  const p = in_("dentro");
  assert.ok(ids(p).includes("take:bolla"));
  assert.ok(ids(p).includes("take:moschetto"));
  assert.equal(ids(p).includes("take:leva"), false, "al buio la leva non la vedi");
  const luce = a(p, "combine:accendi");
  assert.ok(ids(luce).includes("take:leva"));
  const presa = a(luce, "take:leva");
  assert.equal(presa.cose.leva, 1);
  assert.equal(ids(presa).includes("take:leva"), false, "presa, non è più lì");
  assert.equal(view(g, presa).choices.find((s) => s.id === "take:moschetto")!.cost, "occupa due posti");
});

test("i posti: chi è pieno sceglie che cosa lasciare, e ciò che lascia resta dove l'ha lasciato (§7.3)", () => {
  let p = in_("dentro");
  p.cose = { monete: 4, borsa: 1, lanterna_accesa: 1, olio: 1, casacca: 1, registro: 1 };
  assert.equal(capienza(g, p), 7, "quattro a mani vuote, tre con la borsa");
  assert.equal(occupati(g, p), 4, "le monete e la borsa non occupano posti");
  p = a(p, "take:moschetto");
  assert.equal(occupati(g, p), 6);
  const leva = view(g, p).choices.find((s) => s.id === "take:leva")!;
  assert.match(leva.cost!, /non hai posto/);
  p = a(p, "take:leva");
  const v = view(g, p);
  assert.equal(v.pending?.kind, "slot");
  assert.deepEqual(v.choices.map((s) => s.id), ["slot:drop:lanterna_accesa", "slot:drop:olio", "slot:drop:casacca", "slot:drop:registro", "slot:drop:moschetto", "slot:none"]);
  assert.throws(() => a(p, "route:banchina"), /Prima decidi/);
  p = a(p, "slot:drop:casacca");
  assert.equal(p.cose.leva, 1);
  assert.equal(p.cose.casacca, undefined);
  assert.equal(p.posate.dentro.casacca, 1);
  // Esci, torni due ore dopo: la casacca è ancora lì.
  p = a(p, "route:banchina");
  p.scena = "dentro";
  assert.ok(ids(p).includes("take:casacca"));
});

test("una cosa che ti danno quando non hai posto resta a terra, lì dove sei (§7.3)", () => {
  const p = in_("archivio");
  p.cose = { borsa: 1, lanterna: 1, olio: 1, casacca: 1, leva: 1, moschetto: 1 };
  p.rng = semeCon("archivio", "sottrarre", "success").rng;
  const q = a(p, "sottrarre");
  assert.equal(q.scena, "registro");
  assert.equal(q.cose.registro, undefined);
  assert.equal(q.posate.registro.registro, 1);
  assert.ok(ids(q).includes("take:registro"));
});

test("riconoscere: chi non sa leggere porta un foglio pieno di timbri, e la guardia non lo ascolta (§7.3)", () => {
  let p = in_("dentro");
  delete p.tratti.sa_leggere;
  assert.equal(view(g, p).choices.find((s) => s.id === "take:bolla")!.text, "Prendo un foglio pieno di timbri");
  p = a(p, "take:bolla");
  assert.equal(view(g, p).status.items.find((c) => c.id === "bolla")!.name, "Un foglio pieno di timbri");
  p.scena = "banchina";
  assert.equal(ids(p).includes("guardia"), false, "una bolla che non sai leggere non la porti alla guardia");
  p.tratti.sa_leggere = "";
  assert.ok(ids(p).includes("guardia"));
});

test("il moschetto aiuta a convincere l'ufficiale (+1), e si paga in posti e in esposizione", () => {
  const p = in_("guardia");
  const senza = view(g, p).choices.find((s) => s.id === "convinci")!.frame!;
  p.cose.moschetto = 1;
  const con = view(g, p).choices.find((s) => s.id === "convinci")!.frame!;
  assert.equal(con.odds.bonus, senza.odds.bonus + 1);
  assert.ok(con.odds.lines.some((r) => r.source === "item" && /moschetto/.test(r.text)));
  assert.ok(con.cost.lines.some((r) => /qualcosa che non dovresti/.test(r.text)));
  assert.equal(senza.cost.lines.some((r) => /qualcosa che non dovresti/.test(r.text)), false);
});

test("la forza: una ferita grave al corpo toglie un posto, e la forza di prendere le cose pesanti (§7.3, §11.4)", () => {
  const s2: Story = structuredClone(storia);
  s2.items.find((o) => o.id === "moschetto")!.heavy = { text: "serve forza: essere robusto", any: [{ trait: "robusto" }] };
  const g2 = prepare(amb, s2);
  const p = newGame(g2, 1);
  p.scena = "dentro";
  const chiusa = view(g2, p).choices.find((s) => s.id === "take:moschetto")!;
  assert.equal(chiusa.available, false);
  assert.equal(chiusa.closedBy, "strength");
  p.tratti.robusto = "";
  assert.ok(forzaPer(g2, p, "moschetto").ok);
  p.ferite.push({ nome: "una coltellata al fianco", gravita: "serious", ambito: "corpo", ore: 0 });
  assert.match(forzaPer(g2, p, "moschetto").manca!, /coltellata/);
  assert.equal(capienza(g2, p), 6);
});

test("chi porta più di quanto può, dopo una ferita, deve lasciare qualcosa; un compagno porta per te", () => {
  let p = conLucia("banchina");
  p.cose = { borsa: 1, lanterna: 1, olio: 1, casacca: 1, leva: 1, moschetto: 1 };
  assert.equal(view(g, p).pending, undefined, "sette posti su sette");
  p.ferite.push({ nome: "una coltellata al fianco", gravita: "serious", ambito: "corpo", ore: 0 });
  const v = view(g, p);
  assert.equal(v.pending?.kind, "slot");
  assert.ok(v.choices.some((s) => s.id === "slot:give:lucia:moschetto"));
  p = a(p, "slot:give:lucia:moschetto");
  assert.equal(view(g, p).pending, undefined);
  assert.equal(p.compagni.lucia.cose!.moschetto, 1);
  assert.deepEqual(view(g, p).status.companions[0].items, ["Un moschetto"]);
  // Le cose di Lucia contano come tue: il moschetto sposta ancora la soglia dell'ufficiale.
  p.scena = "guardia";
  p.cose.bolla = 1;
  assert.ok(view(g, p).choices.find((s) => s.id === "convinci")!.frame!.odds.lines.some((r) => /moschetto/.test(r.text)));
  // Se Lucia se ne va, lascia qui quello che portava.
  p.persone.lucia.dim.grudge = 3;
  const r = act(g, p, "via");
  assert.equal(r.game.compagni.lucia, undefined);
  assert.equal(r.game.posate.banchina.moschetto, 1);
});

// ---------------------------------------------------------------------------
// Lo stato del mondo (§11.4)
// ---------------------------------------------------------------------------

test("il portone forzato resta forzato: di notte si rientra senza tirare, di giorno c'è una guardia (§11.4)", () => {
  const p = semeCon("archivio", "portone", "success", 18);
  const q = a(p, "portone");
  assert.equal(q.mondo.portone.valore, "forzato");
  q.scena = "archivio";
  assert.ok(ids(q).includes("rientra"));
  assert.equal(ids(q).includes("portone"), false);
  q.ora = 24;
  const chiedere = view(g, q).choices.find((s) => s.id === "chiedere")!.frame!;
  assert.ok(chiedere.cost.lines.some((r) => /guardia/.test(r.text)));
});

test("il porto in allarme per sei ore: la sorveglianza vale dappertutto, e il quadro dice perché (§11.4)", () => {
  const b = in_("passerella", 6);
  const ev: Event[] = [];
  applica(g, b, storia.scenes.find((x) => x.id === "sorpreso")!.onEnter, ev);
  assert.equal(b.mondo.porto.valore, "allarme");
  const facchini = view(g, b).choices.find((x) => x.id === "facchini")!.frame!;
  assert.ok(facchini.cost.lines.some((r) => r.text.startsWith("il porto è in allarme: ")));
  assert.equal(view(g, b).status.world[0], "Il porto: in allarme, ancora sei ore");
  avanza(g, b, 6, ev);
  assert.equal(b.mondo.porto, undefined);
  assert.ok(ev.some((e) => e.kind === "world" && e.text === "Il porto: tranquillo."));
});

test("la nebbia si annuncia come una scadenza, e arriva solo all'aperto (§11.4)", () => {
  const p = in_("banchina", 14);
  assert.match(view(g, p).status.deadlines[1], /^La nebbia sale dal mare/);
  const ev: Event[] = [];
  avanza(g, p, 1, ev);
  assert.equal(p.mondo.tempo.valore, "nebbia");
  assert.ok(haProprieta(g, p, "nebbia"));
  assert.match(view(g, p).scene.text, /La nebbia è salita dal mare/);
  p.scena = "gallo";
  assert.equal(haProprieta(g, p, "nebbia"), false, "al Gallo non c'è nebbia");
  p.scena = "banchina";
  avanza(g, p, 6, ev);
  assert.equal(haProprieta(g, p, "nebbia"), false, "dopo sei ore se ne va");
});

test("il freddo della notte logora all'aperto, non al chiuso (§11.4)", () => {
  const fuori = in_("banchina", 18);
  avanza(g, fuori, 4, []);
  assert.equal(fuori.logorio.fatica.stadio, 2);
  const dentro = in_("gallo", 18);
  avanza(g, dentro, 4, []);
  assert.equal(dentro.logorio.fatica.stadio, 1);
});

test("di notte, con la nave in allarme, le lanterne restano accese: il buio del momento non torna", () => {
  const p = in_("fuga", 20);
  assert.ok(haProprieta(g, p, "buio"));
  p.traccia.nave = 2;
  assert.equal(proprietaAttive(g, p).some((x) => x.def.id === "buio"), false);
});

test("i controlli trovano gli stati del mondo e le cose scritte male", () => {
  const s2: Story = structuredClone(storia);
  s2.states!.push({ id: "vento", name: "il vento", initial: "calmo", values: [{ id: "forte", name: "forte", add: ["tempesta"] }] });
  s2.scenes.find((x) => x.id === "dentro")!.items!.push({ item: "ascia" });
  const r = audit(amb, s2).map((x) => x.text);
  assert.ok(r.some((t) => /valore iniziale/.test(t)));
  assert.ok(r.some((t) => /Proprietà inesistente: tempesta/.test(t)));
  assert.ok(r.some((t) => /Cosa inesistente: ascia/.test(t)));
  assert.ok(r.some((t) => /solo valore/.test(t)));
});

// ---------------------------------------------------------------------------
// Confronto, violenza, ripetibilità
// ---------------------------------------------------------------------------

test("il confronto: la finestra si apre allo scoperto e non si tira", () => {
  const r = in_("bressan_nega");
  r.confronto = { scena: "bressan_nega", avversario: "bressan", esposizione: 2, partenza: 0, ultimoGrado: 0, parlato: false, inDifesa: false };
  const v = view(g, r);
  assert.ok(v.confrontation?.window);
  assert.deepEqual(v.choices.map((s) => s.kind), ["window", "window"]);
  const fine = act(g, r, "end:parla");
  assert.equal(fine.game.scena, "bressan_parla");
  assert.equal(fine.events.some((e) => e.kind === "roll"), false);
});

test("nessuna morte senza avviso: senza difese possibili il colpo si subisce, e la posta lo dice", () => {
  const p = in_("stiva_teodoro", 20);
  p.ferite.push({ nome: "una gamba rotta", gravita: "serious", ambito: "corpo", ore: 0 });
  p.confronto = { scena: "stiva_teodoro", avversario: "teodoro", esposizione: 1, partenza: 0, ultimoGrado: 2, parlato: false, inDifesa: true };
  const v = view(g, p);
  assert.deepEqual(v.choices.filter((s) => s.available).map((s) => s.id), ["takeHit"]);
  assert.match(v.choices.find((s) => s.id === "takeHit")!.text, /ferita mortale/);
});

test("il Quasi della difesa: il colpo di striscio declassa la ferita (§38)", () => {
  for (let seme = 1; seme < 3000; seme++) {
    const p = in_("stiva_teodoro", 20);
    p.rng = seme;
    p.protezioni = {};
    p.confronto = { scena: "stiva_teodoro", avversario: "teodoro", esposizione: 1, partenza: 0, ultimoGrado: 1, parlato: false, inDifesa: true };
    const r = act(g, p, "defend:muoversi");
    if (!r.game.quasi) continue;
    const dopo = a(r.game, "almost:graze");
    assert.equal(dopo.ferite[0].gravita, "light", "in vista il coltello fa grave: di striscio, lieve");
    return;
  }
  assert.fail("nessun Quasi in difesa");
});

test("la stessa partita con lo stesso seme si rigioca identica (§48.3)", () => {
  const gioca = (seme: number) => {
    let p = newGame(g, seme);
    const scelte: string[] = [];
    for (let i = 0; i < 40 && !p.finita; i++) {
      const s = view(g, p).choices.find((x) => x.available)!;
      scelte.push(`${p.scena}:${s.id}`);
      p = a(p, s.id);
    }
    return JSON.stringify({ p, scelte });
  };
  assert.equal(gioca(42), gioca(42));
});

test("simulazione: nessuna partita si blocca, nessun errore, nessun ciclo infinito", () => {
  for (const pol of ["random", "careful", "reckless", "always-all", "always-giveUp"] as const) {
    const r = simulate(g, pol, 120);
    assert.deepEqual(r.errors, [], pol);
    assert.deepEqual(r.stuck, [], pol);
    assert.equal(r.outcomes.tooLong ?? 0, 0, pol);
  }
});

test("il giocatore con un obiettivo: nessuna strada vince sempre, e chi gioca bene vince più di chi gioca a caso (§54.2)", () => {
  assert.ok(Number.isFinite(distanzeDallaVittoria(g).get(storia.start)!));
  const obiettivo = simulate(g, "goal", 200);
  const caso = simulate(g, "random", 200);
  assert.deepEqual(obiettivo.errors, []);
  assert.deepEqual(obiettivo.stuck, []);
  const v = (r: typeof caso) => (r.outcomes.victory ?? 0) / r.games;
  assert.ok(v(obiettivo) > v(caso), "giocare per vincere deve pagare");
  assert.ok(v(obiettivo) < 0.97, "se una strategia vince sempre, le scelte sono finte");
});

test("il bivio del magazzino sette: forzare la porta è in vista, il tetto e l'attesa sono al coperto", () => {
  const p = in_("magazzini", 4);
  p.notizie.carico_grimani = "sentita";
  const scelte = view(g, p).choices.flatMap((s) => [s, ...(s.variants ?? [])]).filter((s) => s.available);
  const b = bivio(g, p, scelte)!;
  assert.equal(b.verso, "dentro");
  assert.deepEqual(b.vista.map((s) => s.id), ["forza"]);
  assert.deepEqual(b.coperto.map((s) => s.id).sort(), ["aspetta", "tetto"]);
});

test("conviene essere in vista, a volte, e a volte al coperto (§54.2, criterio 4)", () => {
  const righe = riassumiBivi(g, rigiocaBivi(g, "reckless", 300));
  assert.ok(righe.some((r) => r.conviene === "vista"), "nessun bivio in cui convenga essere in vista");
  assert.ok(righe.some((r) => r.conviene === "coperto"), "nessun bivio in cui convenga il coperto");
  assert.equal(simulate(g, "careful", 100).forks.inSight, 0, "il prudente, se c'è una strada al coperto, non è mai in vista");
});

test("il pericolo resta: la temeraria subisce un rovescio, una ferita o la morte in più di metà delle partite (§54.2, criterio 6)", () => {
  const r = simulate(g, "reckless", 200);
  assert.ok(r.hurt / r.games > 0.5, `${r.hurt} partite su ${r.games}`);
});

test("il librogame numera ogni scena e comincia dal paragrafo 1", () => {
  const md = gamebook(amb, storia);
  for (let i = 1; i <= storia.scenes.length; i++) assert.ok(md.includes(`### ${i}\n`), `manca il paragrafo ${i}`);
  assert.ok(md.indexOf("### 1\n") < md.indexOf("### 2\n"));
  assert.ok(md.includes("Tuo fratello Matteo non torna a casa"));
  assert.ok(md.includes("In pieno"));
  assert.ok(md.includes("Quasi"));
});

test("lasciare una cosa quando vuoi: resta nella scena, e si riprende", () => {
  let p = in_("banchina");
  p = a(p, "drop:lanterna");
  assert.equal(p.cose.lanterna, undefined);
  assert.ok(ids(p).includes("take:lanterna"));
  p = a(p, "take:lanterna");
  assert.equal(p.cose.lanterna, 1);
  const c = in_("agguato");
  c.confronto = { scena: "agguato", avversario: "teodoro", esposizione: 0, partenza: 0, ultimoGrado: 0, parlato: false, inDifesa: false };
  assert.throws(() => a(c, "drop:lanterna"), /confronto/);
});

test("una scena con delle cose è un luogo: le vie per tornarci non si esauriscono", () => {
  let p = in_("dentro");
  p = a(p, "route:banchina");
  p.scena = "magazzini";
  p.notizie.carico_grimani = "sentita";
  for (const id of ["forza", "tetto", "aspetta"]) assert.ok(ids(p).includes(id), id);
});

// ---------------------------------------------------------------------------
// La mappa dei luoghi (§11.5)
// ---------------------------------------------------------------------------

test("la mappa: dalla banchina una strada per ogni luogo, un'ora ciascuna (§11.5)", () => {
  const p = in_("banchina");
  const strade = view(g, p).choices.filter((s) => s.id.startsWith("route:"));
  assert.deepEqual(strade.map((s) => s.text), [
    "Vado all'archivio della capitaneria (un'ora)",
    "Vado alla taverna del Gallo (un'ora)",
    "Vado ai magazzini (un'ora)",
    "Vado alla chiesa dei marinai (un'ora)",
  ]);
  assert.deepEqual(strade.map((s) => s.place), ["archivio", "gallo", "magazzini", "chiesa"]);
  const q = a(p, "route:magazzini");
  assert.equal(q.scena, "magazzini", "si arriva nella scena d'ingresso");
  assert.equal(q.ora, 1);
});

test("la mappa: ci torni se ci sei già stato, e sulla nave non porta nessuna strada", () => {
  let p = in_("banchina");
  p = a(p, "route:archivio");
  // La storia comincia sulla banchina: ci sei già stato.
  assert.equal(view(g, p).choices.find((s) => s.id === "route:banchina")?.text, "Torno sulla banchina (un'ora)");
  p = a(p, "route:banchina");
  const testi = Object.fromEntries(view(g, p).choices.filter((s) => s.place).map((s) => [s.place, s.text]));
  assert.equal(testi.archivio, "Torno all'archivio della capitaneria (un'ora)");
  assert.equal(testi.gallo, "Vado alla taverna del Gallo (un'ora)");
  assert.equal(testi.nave, undefined, "sulla Santa Rita si sale solo dalla passerella");
});

test("la mappa: le uscite non tolgono a un resoconto ciò che dà (§15.6)", () => {
  assert.deepEqual(ids(in_("registro")), ["route:banchina"]);
  // Hai preso il registro e l'hai lasciato altrove: prenderlo di nuovo ti darebbe ancora il registro.
  const p = in_("archivio", 6);
  p.fatti.registro_preso = true;
  assert.ok(ids(p).includes("sottrarre"));
  p.cose.registro = 1;
  for (const n of ["matteo_a_bordo", "nome_capitano", "carico_grimani", "registro_riga"]) p.notizie[n] = "verificata";
  assert.equal(ids(p).includes("sottrarre"), false);
});

test("la mappa: una strada chiusa si vede con ciò che manca, oppure non si vede (§11.5)", () => {
  const a2: Setting = structuredClone(amb);
  a2.routes![1] = { between: ["banchina", "gallo"], hours: 2, if: { period: "notte" }, requiresText: "che sia notte" };
  a2.routes![2] = { ...a2.routes![2], if: { fact: "mai" } };
  const g2 = prepare(a2, storia);
  const p = newGame(g2, 1);
  p.scena = "banchina";
  const gallo = view(g2, p).choices.find((s) => s.id === "route:gallo")!;
  assert.equal(gallo.available, false);
  assert.equal(gallo.requiresText, "che sia notte");
  assert.equal(gallo.text, "Vado alla taverna del Gallo (due ore)");
  assert.equal(view(g2, p).choices.some((s) => s.id === "route:magazzini"), false, "chiusa e senza spiegazione: non si vede");
  p.ora = 18;
  assert.equal(view(g2, p).choices.find((s) => s.id === "route:gallo")!.available, true);
  assert.equal(act(g2, p, "route:gallo").game.ora, 20);
});

test("i controlli della mappa (§47, controlli 37–39)", () => {
  assert.equal(audit(amb, storia).filter((x) => ["37", "38", "39"].includes(x.rule)).length, 0, "la Santa Rita è in regola");
  const a2: Setting = structuredClone(amb);
  a2.routes!.push({ between: ["banchina", "faro"], hours: 1 }, { between: ["gallo", "gallo"], hours: -1 }, { between: ["archivio", "banchina"], hours: 1 });
  const s2: Story = structuredClone(storia);
  s2.scenes.find((s) => s.id === "registro_letto")!.entrance = true;
  s2.scenes.find((s) => s.id === "agguato")!.exits = true;
  s2.scenes.find((s) => s.id === "gallo")!.choices!.push({ id: "esci", text: "Torno sulla banchina (un'ora)", effects: [{ time: 1 }], goTo: "banchina" });
  const r = audit(a2, s2);
  const di = (c: string) => r.filter((x) => x.rule === c).map((x) => x.text).join(" | ");
  assert.match(di("37"), /Luogo inesistente: faro/);
  assert.match(di("37"), /due luoghi diversi/);
  assert.match(di("37"), /numero intero/);
  assert.match(di("37"), /stessi due luoghi/);
  assert.match(di("38"), /ha già una scena d'ingresso: archivio/);
  assert.match(di("38"), /Un confronto non può essere un ingresso/);
  assert.match(di("39"), /La mappa offre già questa strada: «Vado sulla banchina»/);
});

// ---------------------------------------------------------------------------
// Le routine delle persone (§11.6)
// ---------------------------------------------------------------------------

const presenti = (p: Game) => view(g, p).status.present.map((x) => x.id);

test("le routine: Bressan all'archivio tranne la notte, Zeno sempre al Gallo (§11.6)", () => {
  assert.deepEqual(presenti(in_("archivio", 6)), ["bressan"]);
  assert.deepEqual(presenti(in_("archivio", 18)), [], "di notte l'archivio è chiuso");
  assert.deepEqual(presenti(in_("gallo", 18)), ["zeno"]);
  assert.deepEqual(presenti(in_("banchina", 6)), []);
  // Le prove fatte con Bressan chiedono che ci sia: di notte spariscono, come chiede la scena.
  assert.ok(ids(in_("archivio", 6)).includes("sottrarre"));
  assert.equal(ids(in_("archivio", 18)).includes("sottrarre"), false);
  assert.equal(ids(in_("archivio", 18)).includes("chiedere"), false);
});

test("le routine: una prova con una persona chiede che ci sia, e il motore scrive che cosa manca", () => {
  const s2: Story = structuredClone(storia);
  const chiedere = s2.scenes.find((s) => s.id === "archivio")!.choices!.find((s) => s.id === "chiedere")!;
  delete chiedere.hideIfClosed;
  const g2 = prepare(amb, s2);
  assert.deepEqual(g2.scene.get("archivio")!.choices!.find((s) => s.id === "chiedere")!.requires, { here: "bressan" });
  const p = newGame(g2, 1);
  p.scena = "archivio";
  p.ora = 18;
  const v = view(g2, p).choices.find((s) => s.id === "chiedere")!;
  assert.equal(v.available, false);
  assert.equal(v.requiresText, "che ci sia Bressan (sempre, tranne la notte)");
  // Dove la persona c'è sempre non serve chiederlo: Zeno.
  assert.equal(g.scene.get("gallo")!.choices!.find((s) => s.id === "oste")!.requires, undefined);
});

test("le routine: un compagno sta con te, e Teodoro resta nella stiva finché non è fuori combattimento", () => {
  const p = conLucia("banchina", 6);
  assert.equal(doveSta(g, p, "lucia"), "banchina");
  assert.deepEqual(presenti(p), [], "Lucia è fra i compagni, non fra chi c'è");
  assert.equal(doveSta(g, in_("banchina", 6), "lucia"), "chiesa");
  const stiva = in_("stiva", 6);
  assert.deepEqual(presenti(stiva), ["teodoro"]);
  assert.ok(ids(stiva).includes("affronta"));
  assert.equal(ids(stiva).includes("libera"), false);
  stiva.fatti.teodoro_fuori = true;
  assert.deepEqual(presenti(stiva), []);
  assert.ok(ids(stiva).includes("libera"));
  assert.equal(ids(stiva).includes("affronta"), false);
});

test("le routine per esteso: la prima voce che vale decide dove sta una persona", () => {
  assert.deepEqual(presenza(amb, storia, "bressan", "archivio"), { period: ["alba", "giorno", "sera"] });
  assert.equal(presenza(amb, storia, "zeno", "gallo"), true);
  assert.equal(presenza(amb, storia, "zeno", "archivio"), false);
  const s2: Story = structuredClone(storia);
  s2.people.find((x) => x.id === "bressan")!.routine = [{ place: "gallo", if: { fact: "registro_preso" } }, { place: "archivio" }];
  assert.deepEqual(presenza(amb, s2, "bressan", "archivio"), { not: { fact: "registro_preso" } });
  assert.deepEqual(presenza(amb, s2, "bressan", "gallo"), { fact: "registro_preso" });
});

test("i controlli delle routine (§47, controlli 40 e 41)", () => {
  assert.equal(audit(amb, storia).filter((x) => ["40", "41"].includes(x.rule)).length, 0, "la Santa Rita è in regola");
  const s2: Story = structuredClone(storia);
  s2.people.find((x) => x.id === "serra")!.routine = [{ place: "nave" }, { scene: "cabina" }, { place: "gallo", scene: "gallo" }, { place: "chiesa", periods: ["mezzanotte"] }];
  s2.scenes.find((s) => s.id === "gallo")!.choices!.push({ id: "bressan", text: "Saluto Bressan", requires: { here: "bressan" }, requiresText: "che ci sia Bressan", goTo: "gallo" });
  const r = audit(amb, s2);
  const di = (c: string) => r.filter((x) => x.rule === c).map((x) => x.text).join(" | ");
  assert.match(di("40"), /non ha una scena d'ingresso/);
  assert.match(di("40"), /Scena inesistente: cabina/);
  assert.match(di("40"), /uno dei due/);
  assert.match(di("40"), /Momento inesistente: mezzanotte/);
  assert.match(di("41"), /non porta mai bressan/);
});

test("la mappa nel librogame: le strade sono scelte come le altre", () => {
  const md = gamebook(amb, storia);
  assert.ok(md.includes("Vado all'archivio della capitaneria (un'ora)"));
  assert.ok(md.includes("Torno sulla banchina (un'ora)"), "la banchina è il luogo dell'inizio");
  // Le presenze delle routine, scritte per esteso: chi legge sa il momento, non dove sta Bressan.
  assert.ok(md.includes("**Prova: Prendo il registro di nascosto** *(solo se non è la notte)*"));
  assert.ok(md.includes("Affronto Teodoro *(solo se non hai la parola chiave PESCE)*"));
  assert.ok(md.includes("Vado da Matteo *(solo se hai la parola chiave PESCE)*"));
});

// ---------------------------------------------------------------------------
// Gli snodi (§15.5) e il ricordo nel quadro (§30.1)
// ---------------------------------------------------------------------------

test("gli snodi: una scelta senza ritorno lo dice, nella vista e sul librogame (§15.5)", () => {
  const scelte = view(g, in_("guardia", 7)).choices;
  assert.equal(scelte.find((s) => s.id === "consegna")!.noReturn, true, "lasciare la bolla e aspettare non si disfa");
  assert.equal(scelte.find((s) => s.id === "convinci")!.noReturn, undefined, "una prova che può fallire si ritenta");
  const md = gamebook(amb, storia);
  assert.ok(md.includes("Una scelta segnata *senza ritorno* non si disfa"));
  assert.ok(md.includes("*Ripiego, non si tira, senza ritorno:* Gli lascio la bolla"));
  assert.ok(md.includes("*Senza ritorno:* Lo accuso davanti a tutti di coprire Grimani"), "anche una fine del confronto può esserlo");
});

test("il ricordo nel quadro: chi ti vede prendere il registro lo dice a Bressan (§30.1)", () => {
  const persone = (p: Game) => view(g, p).choices.find((s) => s.id === "sottrarre" || s.id === "armadio")!.frame!.outcomes.people;
  // All'alba, al coperto, nessuno ti ha ancora notato: la riga non c'è.
  assert.deepEqual(persone(in_("archivio", 0)), []);
  // Di giorno si prende in vista: la Traccia sale, e Bressan, che è lì, se lo ricorda.
  assert.deepEqual(persone(in_("archivio", 7)), ["se riesci, Bressan se lo ricorderà"]);
  // Al coperto, ma qualcuno ti aveva già notato.
  const notato = in_("archivio", 0);
  notato.traccia.archivio = 1;
  assert.deepEqual(persone(notato), ["se riesci, Bressan se lo ricorderà"]);
  // Di notte Bressan non c'è: lo saprà.
  assert.deepEqual(persone(in_("archivio_notte", 19)), ["se riesci, Bressan lo saprà"]);
  // Una reazione già scattata non si annuncia più.
  const gia = in_("archivio", 7);
  gia.reazioniFatte["bressan:furto"] = true;
  assert.deepEqual(persone(gia), []);
});

test("le reazioni sul librogame: fra le regole, e dove si segna ciò che le fa scattare (§30.2)", () => {
  const md = gamebook(amb, storia);
  assert.ok(md.includes("Bressan, se hai la parola chiave REGISTRO e la Traccia dell'archivio della capitaneria è almeno 1: fiducia −2, rancore +1"));
  assert.ok(md.includes("*Segna: la parola chiave REGISTRO; poi guarda se Bressan reagisce.*"));
});

// ---------------------------------------------------------------------------
// I dialoghi per argomenti e le bugie (§31)
// ---------------------------------------------------------------------------

/** Una partita nella scena, all'ora indicata, che sa già queste notizie. */
function sapendo(scena: string, ora: number, notizie: string[]): Game {
  const p = in_(scena, ora);
  for (const n of notizie) p.notizie[n] = "sentita";
  return p;
}
const domande = (p: Game) => view(g, p).choices.filter((s) => s.kind === "ask").map((s) => s.text);

test("le domande: gli argomenti vengono dalle notizie, e si chiedono a chi c'è (§31)", () => {
  assert.deepEqual(domande(in_("gallo", 13)), [], "senza notizie non c'è niente da chiedere");
  assert.deepEqual(domande(sapendo("gallo", 13, ["carico_grimani", "taglia"])), ["Chiedo a Zeno di Grimani", "Chiedo a Zeno della taglia"]);
  // Bressan all'archivio c'è di giorno, non di notte (la sua routine).
  assert.deepEqual(domande(sapendo("archivio", 7, ["carico_grimani"])), ["Chiedo a Bressan di Grimani"]);
  assert.deepEqual(domande(sapendo("archivio_notte", 19, ["carico_grimani"])), []);
  // Non si chiede a una persona di sé stessa; e a chi non ha risposte non si chiede niente.
  assert.deepEqual(domande(sapendo("serra", 7, ["nome_capitano", "taglia"])), ["Chiedo al capitano Serra della taglia"]);
  assert.deepEqual(domande(sapendo("passerella", 7, ["carico_grimani"])), [], "il nostromo non ha risposte");
});

test("le domande: non costano tempo, la risposta resta, e la domanda si esaurisce (§31)", () => {
  const p = sapendo("gallo", 13, ["carico_grimani", "taglia"]);
  const r = act(g, p, "ask:zeno:grimani");
  assert.equal(r.game.ora, 13, "una domanda non fa passare il tempo");
  const risposta = r.events.find((e) => e.kind === "answer")!;
  assert.match(risposta.text, /Grimani paga bene/);
  assert.deepEqual(risposta.data, { person: "zeno", topic: "grimani", answer: "full" });
  assert.deepEqual(domande(r.game), ["Chiedo a Zeno della taglia"]);
  // Chi non sa niente di un argomento lo dice, una volta sola.
  const q = sapendo("gallo", 13, ["nostromo_conta"]);
  const n = act(g, q, "ask:zeno:nostromo");
  assert.match(n.events.find((e) => e.kind === "answer")!.text, /Di questo non so niente/);
  assert.deepEqual(domande(n.game), []);
});

test("le domande: chi non si fida dice meno; quando si fida, la domanda torna (§31)", () => {
  let p = sapendo("archivio", 7, ["carico_grimani"]);
  let r = act(g, p, "ask:bressan:grimani");
  assert.match(r.events.find((e) => e.kind === "answer")!.text, /mercante rispettabile/);
  assert.equal(r.game.notizie.casse_pesanti, undefined, "la risposta di chi non si fida non dà la notizia");
  p = r.game;
  assert.deepEqual(domande(p), []);
  p.persone.bressan.dim.trust = 2;
  assert.deepEqual(domande(p), ["Chiedo a Bressan di Grimani"]);
  r = act(g, p, "ask:bressan:grimani");
  assert.ok(r.game.notizie.casse_pesanti, "chi si fida dice di più, e la notizia si segna");
});

test("le bugie: chi ci crede, il quadro che lo dice, la scoperta e il nostromo che ti riconosce (§31, §30.5)", () => {
  const p = in_("passerella", 7);
  assert.deepEqual(view(g, p).choices.find((s) => s.id === "mentire")!.frame!.outcomes.people, ["se riesci, il nostromo crederà che ti manda Grimani"]);
  const ev: Event[] = [];
  applica(g, p, [{ lie: "mandato_da_grimani" }], ev);
  assert.equal(p.bugie.mandato_da_grimani, "creduta");
  assert.deepEqual(view(g, p).status.lies, ["Il nostromo crede che ti manda Grimani"]);
  // Grimani viene avvertito: il nostromo scopre la bugia, con fiducia −1 e rancore +1.
  p.persone.nostromo.dim.trust = 1;
  const ev2: Event[] = [];
  applica(g, p, [{ state: "santa_rita", value: "avvertita" }], ev2);
  reagisci(g, p, ev2);
  assert.equal(p.bugie.mandato_da_grimani, "scoperta");
  assert.ok(ev2.some((e) => e.text === "Il nostromo ha scoperto che gli hai mentito."));
  assert.deepEqual(p.persone.nostromo.dim, { trust: 0, grudge: 1 });
  // Quando suona l'allarme, ti riconosce.
  p.scena = "allarme";
  assert.match(view(g, p).scene.text, /È quello che diceva di venire da Grimani/);
});

test("le domande e le bugie sul librogame (§31, §48.1)", () => {
  const md = gamebook(amb, storia);
  assert.ok(md.includes("**Le domande.** Alcune persone rispondono alle tue domande: Bressan, Zeno, Lucia e il capitano Serra."));
  assert.ok(md.includes("*Qui c'è Zeno: puoi fargli domande su ciò che sai (vedi «Le risposte», in fondo).*"));
  assert.ok(md.includes("*Se non è la notte, qui c'è Bressan: puoi fargli domande"), "la presenza per esteso");
  assert.ok(md.includes("Puoi chiedere di Grimani."), "la voce del taccuino dice il suo argomento");
  assert.ok(md.includes("## Le risposte"));
  assert.ok(md.includes("- *Di Grimani*. Se si fida di te almeno 2: Bressan aspetta"));
  assert.ok(md.includes("La bugia al nostromo (che ti manda Grimani): la scopre se hai segnato «la Santa Rita: avvertita»; fiducia −1, rancore +1."));
  assert.ok(md.includes("*Segna: la bugia: il nostromo crede che ti manda Grimani; poi guarda se il nostromo scopre la bugia.*"));
});

test("il librogame non dipende dagli id: con i momenti, il buio e le etichette rinominati esce uguale", () => {
  // Un'altra ambientazione può chiamare come vuole i suoi momenti (§12.2): gli id non si leggono mai nel libro.
  const coppie = { alba: "primo", giorno: "secondo", sera: "terzo", notte: "quarto", buio: "oscurita", sorvegliato: "osservato" };
  const rinomina = <T>(x: T): T => JSON.parse(Object.entries(coppie).reduce((t, [da, a]) => t.replaceAll(`"${da}"`, `"${a}"`), JSON.stringify(x)));
  const a2 = rinomina(amb);
  const s2 = rinomina(storia);
  assert.deepEqual(a2.periods.map((m) => m.id), ["primo", "secondo", "terzo", "quarto"]);
  assert.equal(audit(a2, s2).length, 0, "il clone è in regola come la Santa Rita");
  assert.ok(gamebook(a2, s2) === gamebook(amb, storia), "il libro del clone è identico");
});

test("il librogame di un'altra storia non porta con sé le parole della Santa Rita", () => {
  // Tolte dai dati le parole del porto, nel libro non può restarne nessuna: se ce n'è una, la scrive il generatore.
  const parole: Array<[RegExp, string]> = [[/Santa Rita/g, "Brina"], [/Grimani/g, "Ferri"], [/porto/gi, "base"], [/sono in tanti a guardare/g, "ci sono occhi dappertutto"]];
  const cambia = <T>(x: T): T => JSON.parse(parole.reduce((t, [re, a]) => t.replace(re, a), JSON.stringify(x)));
  const a2 = cambia(amb);
  const s2 = cambia(storia);
  const md = gamebook(a2, s2);
  for (const [re] of parole) assert.doesNotMatch(md, new RegExp(re.source, "i"));
  assert.ok(md.includes("*Qui ci sono occhi dappertutto.*"), "il paragrafo dice l'aggravante con le parole dell'ambientazione");
  assert.ok(md.includes("se il paragrafo dice «ci sono occhi dappertutto»"));
  assert.ok(md.includes("per esempio «Puoi chiedere di Matteo»"), "l'esempio di argomento viene dalla storia");
  // Il travestimento si perde solo dove una preparazione vale finché porti una cosa.
  assert.ok(md.includes("perdi il travestimento"));
  assert.ok(!gamebook({ ...a2, preparations: a2.preparations.filter((x) => x.duration !== "item") }, s2).includes("perdi il travestimento"));
});

test("il librogame con zone che non hanno il nome di un luogo, e con condizioni «al massimo» (§48.1)", () => {
  const cambia = (o: unknown) => JSON.parse(JSON.stringify(o).replaceAll('"zone":"archivio"', '"zone":"capitaneria"').replaceAll('"zone":"chiesa"', '"zone":"capitaneria"').replaceAll('"trace":"archivio"', '"trace":"capitaneria"').replaceAll('"trace":"chiesa"', '"trace":"capitaneria"'));
  const amb2: Setting = cambia(amb), s2: Story = cambia(storia);
  s2.measures.push({ id: "fama", name: "La fama", max: 9 });
  s2.scenes.find((x) => x.id === "banchina")!.choices!.push({
    id: "prova_libro", text: "Passo inosservato", goTo: "gallo", always: true, requiresText: "poca fama",
    requires: { all: [{ measure: "fama", atMost: 2 }, { person: "bressan", dimension: "grudge", atMost: 1 }, { traceHere: 1 }, { deadline: "salpa", atLeast: 4 }] },
  });
  const libro = gamebook(amb2, s2);
  const riga = libro.split("\n").find((x) => x.includes("Passo inosservato"))!;
  assert.match(riga, /solo se La fama è al massimo 2 e Bressan ha rancore al massimo 1 e la Traccia di questo luogo è almeno 1 e «La Santa Rita salpa» ha almeno quattro caselle annerite/);
  assert.match(libro, /L'archivio della capitaneria, La chiesa dei marinai ☐☐☐.*I luoghi scritti insieme hanno una Traccia sola/);
  assert.doesNotMatch(libro, /condizione di prova|undefined/);
});

/** Gli errori che chi scrive una storia fa più spesso: fino al 21 dicembre 2026 passavano tutti, tranne uno, senza un rilievo. */
test("i controlli vedono gli errori più comuni di chi scrive (§47)", () => {
  type S = Story["scenes"][number];
  const casi: Array<[string, (a: Setting, s: Story, banchina: S) => void, string]> = [
    ["un fatto scritto male in un requisito", (_, __, b) => { b.choices![0].requires = { fact: "registro_perso" }; b.choices![0].requiresText = "x"; }, "rimandi"],
    ["un fatto non dichiarato in un effetto", (_, __, b) => { b.onEnter = [{ fact: "mai_dichiarato" }]; }, "rimandi"],
    ["un momento", (_, __, b) => { b.choices![0].requires = { any: [{ period: ["alba", "mezzogiorno"] }] }; }, "rimandi"],
    ["un luogo", (_, __, b) => { b.choices![0].requires = { not: { place: "boh" } }; }, "rimandi"],
    ["un filo", (_, __, b) => { b.choices![0].requires = { thread: "boh", atLeast: 1 }; }, "rimandi"],
    ["un logorio", (_, __, b) => { b.choices![0].effects = [{ strain: "boh", amount: 1 }]; }, "rimandi"],
    ["una zona", (_, __, b) => { b.choices![0].effects = [{ trace: "boh", amount: 1 }]; }, "rimandi"],
    ["l'ambito di una ferita", (_, __, b) => { b.choices![0].effects = [{ wound: { name: "botta", severity: "light", domain: "boh" } }]; }, "rimandi"],
    ["una condizione dentro un pezzo di testo", (_, __, b) => { b.text = [{ if: { clue: "boh" }, text: "…" }]; }, "rimandi"],
    ["la capacità con cui si parla", (_, s) => { s.scenes.find((x) => x.id === "agguato")!.confrontation!.talk!.skill = "sedurre"; }, "rimandi"],
    ["la soglia con cui si parla", (_, s) => { s.scenes.find((x) => x.id === "agguato")!.confrontation!.talk!.threshold = "boh"; }, "rimandi"],
    ["la capacità di difesa", (a) => { a.defense = ["schivare"]; }, "rimandi"],
    ["l'arma di un avversario", (a) => { a.opponents[1].danger.weapon = "spadone"; }, "rimandi"],
    ["uno stato del mondo in un luogo dell'ambientazione", (a) => { a.places[0].states = [{ if: { state: "boh", value: "x" }, add: [], text: "" } as never]; }, "rimandi|schema"],
    ["due scene uguali", (_, s, b) => { s.scenes.push(structuredClone(b)); }, "id"],
    ["due scelte uguali", (_, __, b) => { b.choices!.push(structuredClone(b.choices![0])); }, "id"],
    ["due notizie uguali", (_, s) => { s.clues.push(structuredClone(s.clues[0])); }, "id"],
    ["un id con una sigla del motore", (_, __, b) => { b.choices!.push({ id: "take:monete", text: "Guardo", goTo: "gallo" }); }, "id"],
    ["un id riservato", (_, __, b) => { b.choices!.push({ id: "retry", text: "Guardo", goTo: "gallo" }); }, "id"],
    ["una scena in cui tutto può chiudersi", (_, s) => { for (const c of s.scenes.find((x) => x.id === "cella_lunga")!.choices!) { c.requires = { fact: "matteo_libero" }; c.hideIfClosed = true; } }, "vicolo cieco"],
    ["una scelta che non fa niente", (_, __, b) => { b.choices!.push({ id: "niente", text: "Resto qui" }); }, "scelta vuota"],
    ["un momento senza ore", (a) => { a.periods[0].hours = 0; }, "tempo"],
    ["una scadenza senza ore", (_, s) => { s.deadlines[0].everyHours = 0; }, "tempo"],
    ["una scelta che uccide senza una prova", (_, __, b) => { b.choices!.push({ id: "salto", text: "Mi butto dal molo", goTo: "gallo", effects: [{ wound: { name: "la caduta", severity: "death", domain: "corpo" } }] }); }, "4"],
    ["un agguato che uccide prima di cominciare", (_, s) => { const x = s.scenes.find((y) => y.id === "agguato")!; x.tags = ["agguato"]; x.onEnter = [{ wound: { name: "alle spalle", severity: "mortal", domain: "corpo" } }]; }, "5"],
    ["una cosa che aiuta due volte", (a, s) => { a.preparations.find((x) => x.duration === "item")!.item = "leva"; assert.ok(s.items.find((x) => x.id === "leva")!.tool); }, "16"],
    ["un fatto che si legge e niente scrive", (_, s, b) => { s.facts.push({ id: "mai", keyword: "MAI" }); b.choices!.push({ id: "x", text: "Entro", goTo: "gallo", requires: { fact: "mai" }, requiresText: "x" }); }, "23"],
  ];
  for (const [nome, rompi, regola] of casi) {
    const a2: Setting = structuredClone(amb), s2: Story = structuredClone(storia);
    rompi(a2, s2, s2.scenes.find((x) => x.id === "banchina")!);
    const rilievi = audit(a2, s2);
    assert.ok(rilievi.some((x) => regola.split("|").includes(x.rule)), `${nome}: atteso [${regola}], trovati ${JSON.stringify(rilievi.slice(0, 3))}`);
  }
});

test("due scelte che si danno il cambio non sono un vicolo cieco", () => {
  const s2: Story = structuredClone(storia);
  const c = s2.scenes.find((x) => x.id === "cella_lunga")!.choices!;
  c[0].requires = { any: [{ fact: "matteo_libero" }, { clue: "taglia" }] };
  c.push({ ...structuredClone(c[0]), id: "altra", requires: { all: [{ notFact: "matteo_libero" }, { not: { clue: "taglia" } }] } });
  for (const x of c) x.hideIfClosed = true;
  assert.ok(!audit(amb, s2).some((x) => x.rule === "vicolo cieco"));
});

test("i controlli delle domande e delle bugie: rimandi esistenti", () => {
  assert.equal(audit(amb, storia).length, 0, "la Santa Rita è in regola");
  const s2: Story = structuredClone(storia);
  s2.clues[0].topic = "nessuno";
  s2.people.find((x) => x.id === "zeno")!.answers!.push({ topic: "fantasma", text: "«Boh.»" });
  s2.lies!.push({ id: "orfana", person: "nessuno", text: "che piove", discovery: { lie: "inesistente" } });
  const testi = audit(amb, s2).map((x) => `${x.where}: ${x.text}`).join(" | ");
  assert.match(testi, /Argomento inesistente: nessuno/);
  assert.match(testi, /Argomento inesistente: fantasma/);
  assert.match(testi, /bugia orfana: Persona inesistente: nessuno/);
  assert.match(testi, /Bugia inesistente: inesistente/);
  assert.match(testi, /bugia orfana: Nessuna scena la fa dire/);
});

// ---------------------------------------------------------------------------
// Lo schema dei dati, con le chiavi inglesi di GLOSSARIO-CHIAVI.md
// ---------------------------------------------------------------------------

test("lo schema: il porto e la Santa Rita sono in regola", () => {
  assert.deepEqual(validateSchema(amb, "ambientazione"), []);
  assert.deepEqual(validateSchema(storia, "storia"), []);
});

test("lo schema parla a chi scrive: dove, che cosa, e la chiave giusta", () => {
  const s2: any = structuredClone(storia);
  const sottrarre = s2.scenes.find((x: any) => x.id === "archivio").choices.find((x: any) => x.id === "sottrarre");
  sottrarre.check.soglia = sottrarre.check.threshold;
  delete sottrarre.check.threshold;
  sottrarre.check.success.effects.push({ facts: "x" }, { fatto: "x" });
  s2.clues[0].truth = "vera";
  s2.deadlines[0].boxes = "otto";
  delete s2.people[0].name;
  const testi = validateSchema(s2, "storia").map((x) => `${x.dove} → ${x.testo}`);
  const c = (t: string) => assert.ok(testi.some((x) => x.includes(t)), `manca: ${t}\n${testi.join("\n")}`);
  c("scena «archivio», scelta «sottrarre», «check» → «soglia» non è una chiave che il motore conosca qui. «soglia» è il nome di prima, in italiano: adesso si scrive «threshold».");
  c("scelta «sottrarre», «check» → Manca «threshold»: la voce del catalogo delle difficoltà.");
  c("{\"facts\":\"x\"} non è un effetto che il motore conosca. Forse volevi «fact»?");
  c("«fatto» è il nome di prima, in italiano: adesso si scrive «fact».");
  c("notizia «salpa_alba», «truth» → «vera» è il valore di prima, in italiano: adesso si scrive «true».");
  c("scadenza «salpa», «boxes» → Deve essere un numero: c'è scritto \"otto\".");
  c("persona «bressan» → Manca «name».");
  // Con lo schema che non va, i controlli dicono soltanto quello.
  const r = audit(amb, s2);
  assert.ok(r.length > 0 && r.every((x) => x.rule === "schema"));
});

// ---------------------------------------------------------------------------
// I salvataggi con una versione (DA-FARE, §4)
// ---------------------------------------------------------------------------

test("i salvataggi: una partita salvata si riapre uguale", () => {
  let p = a(in_("banchina", 0), "facchini");
  const s = salvaPartita(g, p);
  assert.equal(s.format, SAVE_FORMAT);
  assert.equal(s.story.id, "santa-rita");
  const r = load(g, JSON.parse(JSON.stringify(s)));
  assert.deepEqual(r.notices, []);
  assert.deepEqual(r.game, p);
});

test("i salvataggi: una partita del formato 1, nuda e con i nomi italiani, si apre", () => {
  const vecchia: any = structuredClone(in_("archivio", 7));
  delete vecchia.chiesti; delete vecchia.bugie; delete vecchia.visitati;
  vecchia.persone.bressan = { dim: { fiducia: 1, rancore: 2 }, livello: 1 };
  vecchia.ferite = [{ nome: "un taglio", gravita: "lieve", ambito: "mano", ore: 0 }];
  const r = load(g, vecchia);
  assert.deepEqual(r.notices, [], "la storia è quella: niente da dire");
  assert.deepEqual(r.game.persone.bressan.dim, { trust: 1, grudge: 2 });
  assert.equal(r.game.ferite[0].gravita, "light");
  assert.deepEqual(r.game.chiesti, {});
  assert.ok(view(g, r.game).choices.length > 0);
});

test("i salvataggi: ciò che la storia ha in più entra com'è all'inizio, e una scadenza nuova comincia da adesso", () => {
  const amb2: Setting = structuredClone(amb), s2: Story = structuredClone(storia);
  amb2.strains.push({ ...structuredClone(amb.strains[0]), id: "sete", name: "Sete", remedy: "acqua" });
  s2.deadlines.push({ id: "chiusura", name: "Il porto chiude", boxes: 4, everyHours: 2, onExpiry: "salpata" });
  s2.scenes.find((x) => x.id === "gallo")!.items = [{ item: "monete", count: 2 }];
  s2.items = s2.items.filter((x) => x.id !== "leva");
  const p = in_("banchina", 13);
  p.posate.banchina = { leva: 1 };
  const g2 = prepare(amb2, s2);
  const r = load(g2, salvaPartita(g, p)).game;
  const v = view(g2, r);
  assert.deepEqual(v.memory.deadlines.chiusura, { filled: 0, boxes: 4 });
  assert.ok(v.status.deadlines.includes("Il porto chiude: 0 su 4"));
  assert.equal(v.memory.strains.sete, 1);
  assert.deepEqual(r.posate.gallo, { monete: 2 });
  assert.equal(r.posate.banchina?.leva, undefined, "una cosa che la storia non ha più non resta a terra");
  assert.ok(!v.status.deadlines.join().includes("undefined"));
  const dopo = passHours(g2, r, 8).game;
  assert.equal(dopo.scena, "salpata", "quattro caselle da due ore, contate da quando si riapre");
});

test("i salvataggi: una partita a cui manca un pezzo non si apre, invece di rompersi giocando", () => {
  for (const pezzo of ["logorio", "persone", "scadenze", "tentativi"]) {
    const s = JSON.parse(JSON.stringify(salvaPartita(g, in_("archivio", 7))));
    delete s.game[pezzo];
    assert.throws(() => load(g, s), /rovinato: la partita dentro non è intera/, pezzo);
  }
});

test("i salvataggi: una partita salvata con la fine già decisa riparte da quella fine", () => {
  const p = in_("cella", 24);
  p.deviazione = "salpata";
  const r = load(g, salvaPartita(g, p));
  assert.equal(r.game.scena, "salpata");
  assert.equal(r.game.deviazione, undefined);
  assert.equal(view(g, r.game).ending, "defeat");
  assert.match(r.notices.join(" "), /era già successo qualcosa/);
});

test("i salvataggi: un'altra storia, o un gioco più nuovo, non si aprono, e si dice perché", () => {
  const s = salvaPartita(g, in_("banchina"));
  assert.throws(() => load(g, { ...s, story: { id: "villa-sul-lago", fingerprint: "x" } }), /un'altra storia \(«villa-sul-lago»\): qui si gioca «Il registro della Santa Rita»/);
  assert.throws(() => load(g, { ...s, format: SAVE_FORMAT + 1 }), /versione più nuova del gioco/);
  assert.throws(() => load(g, { a: 1 }), /Non è un salvataggio di ESPOSIZIONE/);
});

test("i salvataggi del formato 2, con le chiavi italiane, si aprono e si portano al formato 3", () => {
  const p = in_("bressan_nega");
  p.primaVolta = { "archivio:sottrarre": { tentativi: 1, fascia: "pieno" as never } };
  p.quasi = { tipo: "debole", scena: "bressan_nega", scelta: "debole:data", grado: 1, capacita: "persuadere", chiave: "bressan_nega:debole:data", modo: "fa:lucia" };
  const l = load(g, { formato: 2, storia: { id: storia.id, impronta: "" }, luogo: "archivio", partita: p });
  assert.equal(l.game.primaVolta["archivio:sottrarre"].fascia, "full");
  assert.equal(l.game.quasi?.scelta, "weak:data", "il Quasi di un confronto resta, con la sigla nuova");
  assert.equal(l.game.quasi?.modo, "by:lucia");
  assert.deepEqual(l.notices, []);
  assert.equal(salvaPartita(g, l.game).format, SAVE_FORMAT);
});

test("i salvataggi: dopo una correzione della storia la partita si ripara, e lo dice", () => {
  const p = in_("oste", 13);
  p.fatti.teodoro_cerca = true;
  p.fatti.registro_preso = true;
  const s = salvaPartita(g, p);
  // La storia corretta: la scena «oste» non c'è più, la parola chiave TAGLIA nemmeno, e c'è una persona nuova.
  const s2: Story = structuredClone(storia);
  s2.scenes = s2.scenes.filter((x) => x.id !== "oste");
  for (const x of s2.scenes) x.choices = x.choices?.filter((c) => c.goTo !== "oste" && c.check?.success.goTo !== "oste");
  s2.facts = s2.facts.filter((f) => f.id !== "teodoro_cerca");
  s2.people.push({ id: "mozzo", name: "Il mozzo", bond: { trust: 1 } });
  const g2 = prepare(amb, s2);
  const r = load(g2, s);
  assert.equal(r.game.scena, "gallo", "riparti dall'ingresso del luogo in cui eri");
  assert.equal(r.game.fatti.teodoro_cerca, undefined);
  assert.equal(r.game.fatti.registro_preso, true, "ciò che c'è ancora resta");
  assert.deepEqual(r.game.persone.mozzo.dim, { trust: 1 });
  assert.match(r.notices.join(" | "), /La scena in cui avevi salvato non c'è più: riparti da «La taverna del Gallo»/);
  assert.match(r.notices.join(" | "), /è uscito ciò che non c'è più \(teodoro_cerca\)/);
  // Corretta, ma senza niente da riparare: lo dice lo stesso, una volta.
  const s3: Story = structuredClone(storia);
  s3.clues[0].text += " ";
  assert.deepEqual(load(prepare(amb, s3), salvaPartita(g, in_("banchina"))).notices, ["La storia è stata corretta da quando hai salvato: la partita continua da dove eri."]);
});
