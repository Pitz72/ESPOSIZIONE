/**
 * L'interfaccia per chi costruisce un gioco (§48.4). Un gioco testuale, un'avventura grafica
 * o un gioco di ruolo narrativo usano il motore soltanto da src/index.ts: la vista dice le cose
 * a parole (scena, stato) e in id e numeri (memoria), e la partita non si legge mai.
 * Questi test tengono ferme due cose: che la memoria dica le stesse cose delle parole, e che
 * l'app e la demo, i due esempi da cui si impara, non passino da nessun'altra porta.
 */

import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import {
  act,
  newGame,
  GRADE_NAMES_LOWER,
  passHours,
  prepare,
  jumpTo,
  holds,
  view,
  type Setting,
  type Game,
  type Story,
  type View,
} from "../src/index.ts";

const MOTORE = join(import.meta.dirname, "..");
const leggi = (p: string) => readFileSync(p, "utf8");
const amb = JSON.parse(leggi(join(MOTORE, "dati/porto.ambientazione.json"))) as Setting;
const storia = JSON.parse(leggi(join(MOTORE, "dati/santa-rita.storia.json"))) as Story;
const g = prepare(amb, storia);

/** Partite giocate a caso, con un seme: ogni vista che passa, con la partita da cui viene. */
function* partiteACaso(quante: number, passi: number): Generator<{ v: View; p: Game }> {
  for (let n = 1; n <= quante; n++) {
    let p = newGame(g, n);
    let rng = n * 7919;
    for (let i = 0; i < passi; i++) {
      const v = view(g, p);
      yield { v, p };
      const aperte = v.choices.flatMap((s) => [s, ...(s.variants ?? [])]).filter((s) => s.available);
      if (v.ending || !aperte.length) break;
      rng = (rng * 1103515245 + 12345) % 2147483648;
      p = act(g, p, aperte[rng % aperte.length].id).game;
    }
  }
}

test("la memoria dice in id e numeri ciò che la vista dice a parole", () => {
  let confronti = 0;
  for (const { v } of partiteACaso(40, 80)) {
    const m = v.memory;
    assert.equal(m.scene, v.scene.id);
    assert.equal(amb.places.find((l) => l.id === m.place)?.name, v.scene.place, "il luogo");
    assert.equal(amb.places.find((l) => l.id === m.place)?.zone, m.zone, "la zona");
    assert.equal(amb.periods.find((x) => x.id === m.period)?.name, v.status.period, "il momento");
    assert.ok(m.hourInPeriod >= 0 && m.hourInPeriod < amb.periods.find((x) => x.id === m.period)!.hours, "l'ora nel momento");
    assert.equal(m.hours, v.status.hours);
    assert.equal(m.trace[m.zone], v.status.traceHere, "la Traccia di qui");
    storia.deadlines.forEach((s, i) => assert.ok(v.status.deadlines[i].endsWith(`${m.deadlines[s.id].filled} su ${m.deadlines[s.id].boxes}`), "le scadenze"));
    const diversi = (storia.states ?? []).filter((s) => m.world[s.id].value !== s.initial);
    assert.equal(diversi.length, v.status.world.length, "gli stati del mondo");
    assert.deepEqual(Object.keys(m.items).sort(), v.status.items.map((c) => c.id).sort(), "le cose");
    assert.deepEqual(Object.keys(m.clues).sort(), v.status.clues.map((x) => x.id).sort(), "le notizie");
    assert.deepEqual([...m.traits].sort(), v.status.traits.map((t) => t.id).sort(), "i tratti");
    assert.deepEqual(Object.keys(m.companions).sort(), v.status.companions.map((c) => c.id).sort(), "i compagni");
    assert.deepEqual([...m.present].sort(), v.status.present.map((x) => x.id).sort(), "chi c'è");
    assert.equal(m.wounds.length, v.status.wounds.length, "le ferite");
    if (v.confrontation) {
      confronti++;
      assert.equal(GRADE_NAMES_LOWER[v.confrontation.grade], v.confrontation.cover, "la copertura del confronto");
      assert.ok(amb.opponents.some((a) => a.id === v.confrontation!.opponentId), "l'avversario");
    }
    if (v.pending?.kind === "almost") assert.ok(v.pending.check && v.pending.check.action, "la prova finita nel Quasi");
    const rp = v.choices.find((s) => s.id === "retry");
    if (rp) assert.ok(rp.retries, "«Ci riprovo» dice che cosa ritenta");
  }
  assert.ok(confronti > 0, "le partite a caso devono passare da un confronto");
});

test("il quadro dice se una prova può uccidere, e la posta lo scrive (§38)", () => {
  let mortali = 0;
  for (const { v } of partiteACaso(40, 80)) {
    for (const s of v.choices.flatMap((x) => [x, ...(x.variants ?? [])])) {
      if (!s.frame) continue;
      if (s.frame.outcomes.deadly) {
        mortali++;
        assert.match(s.frame.outcomes.stake, /vita/i, `${s.id}: può uccidere, e la posta deve dirlo`);
      }
    }
  }
  assert.ok(mortali > 0, "nella Santa Rita ci sono prove che possono uccidere");
});

test("vale, passaOre e saltaA rispondono senza toccare la partita che ricevono", () => {
  const p = newGame(g, 3);
  const prima = JSON.stringify(p);
  assert.equal(holds(g, p, { period: view(g, p).memory.period }), true);
  const r = passHours(g, p, 3);
  assert.equal(view(g, r.game).memory.hours, view(g, p).memory.hours + 3);
  const altrove = storia.scenes.find((s) => s.id !== storia.start && !s.ending)!.id;
  const q = jumpTo(g, p, altrove, { registro_preso: true });
  assert.equal(view(g, q).memory.scene, altrove);
  assert.equal(view(g, q).memory.facts.registro_preso, true);
  assert.equal(JSON.stringify(p), prima, "la partita di partenza non cambia");
});

test("l'app e la demo usano il motore soltanto dall'interfaccia pubblica, e non leggono la partita", () => {
  const web = join(MOTORE, "web");
  const app = readdirSync(web).filter((f) => f.endsWith(".ts")).map((f) => [f, leggi(join(web, f))]);
  for (const [f, testo] of app) for (const [, da] of testo.matchAll(/from\s+"(\.\.\/src\/[^"]+)"/g)) assert.equal(da, "../src/index.ts", `web/${f} importa da ${da}`);
  const ingresso = leggi(join(MOTORE, "../../demo/strumenti/allineamento.mjs"));
  for (const [, da] of ingresso.matchAll(/from\s+"(\.\/src\/[^"]+)"/g)) assert.equal(da, "./src/index.ts", `la demo prende dal motore ${da}`);
  const leggePartita = /(?<![.\w])(partita|prima|dopo)\.(scena|ora|cose|fatti|mondo|traccia|scadenze|compagni|notizie|persone|tratti|livelli|logorio|ferite|finita|quasi|ritento|seme|protezioni|convinzioni|bugie)\b/;
  for (const [f, testo] of app) assert.doesNotMatch(testo, leggePartita, `web/${f} legge dentro la partita`);
  // Dagli eventi si leggono i dati, mai le parole. Resta una sola eccezione, dichiarata: la demo divide una risposta fra le battute e il racconto.
  const cercaParole = /\be\.text\s*\.\s*(split|slice|replace|startsWith|endsWith|match|indexOf|includes|search)\b|\.(test|exec)\(\s*e\.text/;
  for (const [f, testo] of app) assert.doesNotMatch(testo, cercaParole, `web/${f} cerca parole dentro un evento`);
  const sr = join(MOTORE, "../../demo/sr");
  for (const f of readdirSync(sr).filter((x) => x.endsWith(".js") && x !== "motore.js" && x !== "dati.js")) {
    assert.doesNotMatch(leggi(join(sr, f)), leggePartita, `demo/sr/${f} legge dentro la partita`);
    assert.doesNotMatch(leggi(join(sr, f)), cercaParole, `demo/sr/${f} cerca parole dentro un evento`);
  }
});
