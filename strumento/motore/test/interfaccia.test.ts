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
  agisci,
  nuovaPartita,
  NOMI_GRADO_MINUSCOLI,
  passaOre,
  prepara,
  saltaA,
  vale,
  vista,
  type Ambientazione,
  type Partita,
  type Storia,
  type Vista,
} from "../src/index.ts";

const MOTORE = join(import.meta.dirname, "..");
const leggi = (p: string) => readFileSync(p, "utf8");
const amb = JSON.parse(leggi(join(MOTORE, "dati/porto.ambientazione.json"))) as Ambientazione;
const storia = JSON.parse(leggi(join(MOTORE, "dati/santa-rita.storia.json"))) as Storia;
const g = prepara(amb, storia);

/** Partite giocate a caso, con un seme: ogni vista che passa, con la partita da cui viene. */
function* partiteACaso(quante: number, passi: number): Generator<{ v: Vista; p: Partita }> {
  for (let n = 1; n <= quante; n++) {
    let p = nuovaPartita(g, n);
    let rng = n * 7919;
    for (let i = 0; i < passi; i++) {
      const v = vista(g, p);
      yield { v, p };
      const aperte = v.scelte.flatMap((s) => [s, ...(s.varianti ?? [])]).filter((s) => s.disponibile);
      if (v.finale || !aperte.length) break;
      rng = (rng * 1103515245 + 12345) % 2147483648;
      p = agisci(g, p, aperte[rng % aperte.length].id).partita;
    }
  }
}

test("la memoria dice in id e numeri ciò che la vista dice a parole", () => {
  let confronti = 0;
  for (const { v } of partiteACaso(40, 80)) {
    const m = v.memoria;
    assert.equal(m.scena, v.scena.id);
    assert.equal(amb.places.find((l) => l.id === m.luogo)?.name, v.scena.luogo, "il luogo");
    assert.equal(amb.places.find((l) => l.id === m.luogo)?.zone, m.zona, "la zona");
    assert.equal(amb.periods.find((x) => x.id === m.momento)?.name, v.stato.momento, "il momento");
    assert.ok(m.oraNelMomento >= 0 && m.oraNelMomento < amb.periods.find((x) => x.id === m.momento)!.hours, "l'ora nel momento");
    assert.equal(m.ora, v.stato.ora);
    assert.equal(m.traccia[m.zona], v.stato.tracciaQui, "la Traccia di qui");
    storia.deadlines.forEach((s, i) => assert.ok(v.stato.scadenze[i].endsWith(`${m.scadenze[s.id].fatte} su ${m.scadenze[s.id].su}`), "le scadenze"));
    const diversi = (storia.states ?? []).filter((s) => m.mondo[s.id].valore !== s.initial);
    assert.equal(diversi.length, v.stato.mondo.length, "gli stati del mondo");
    assert.deepEqual(Object.keys(m.cose).sort(), v.stato.cose.map((c) => c.id).sort(), "le cose");
    assert.deepEqual(Object.keys(m.notizie).sort(), v.stato.notizie.map((x) => x.id).sort(), "le notizie");
    assert.deepEqual([...m.tratti].sort(), v.stato.tratti.map((t) => t.id).sort(), "i tratti");
    assert.deepEqual(Object.keys(m.compagni).sort(), v.stato.compagni.map((c) => c.id).sort(), "i compagni");
    assert.deepEqual([...m.presenti].sort(), v.stato.presenti.map((x) => x.id).sort(), "chi c'è");
    assert.equal(m.ferite.length, v.stato.ferite.length, "le ferite");
    if (v.confronto) {
      confronti++;
      assert.equal(NOMI_GRADO_MINUSCOLI[v.confronto.grado], v.confronto.copertura, "la copertura del confronto");
      assert.ok(amb.opponents.some((a) => a.id === v.confronto!.avversarioId), "l'avversario");
    }
    if (v.sospeso?.tipo === "quasi") assert.ok(v.sospeso.prova && v.sospeso.prova.azione, "la prova finita nel Quasi");
    const rp = v.scelte.find((s) => s.id === "riprova");
    if (rp) assert.ok(rp.ripete, "«Ci riprovo» dice che cosa ritenta");
  }
  assert.ok(confronti > 0, "le partite a caso devono passare da un confronto");
});

test("il quadro dice se una prova può uccidere, e la posta lo scrive (§38)", () => {
  let mortali = 0;
  for (const { v } of partiteACaso(40, 80)) {
    for (const s of v.scelte.flatMap((x) => [x, ...(x.varianti ?? [])])) {
      if (!s.quadro) continue;
      if (s.quadro.dopo.mortale) {
        mortali++;
        assert.match(s.quadro.dopo.posta, /vita/i, `${s.id}: può uccidere, e la posta deve dirlo`);
      }
    }
  }
  assert.ok(mortali > 0, "nella Santa Rita ci sono prove che possono uccidere");
});

test("vale, passaOre e saltaA rispondono senza toccare la partita che ricevono", () => {
  const p = nuovaPartita(g, 3);
  const prima = JSON.stringify(p);
  assert.equal(vale(g, p, { period: vista(g, p).memoria.momento }), true);
  const r = passaOre(g, p, 3);
  assert.equal(vista(g, r.partita).memoria.ora, vista(g, p).memoria.ora + 3);
  const altrove = storia.scenes.find((s) => s.id !== storia.start && !s.ending)!.id;
  const q = saltaA(g, p, altrove, { registro_preso: true });
  assert.equal(vista(g, q).memoria.scena, altrove);
  assert.equal(vista(g, q).memoria.fatti.registro_preso, true);
  assert.equal(JSON.stringify(p), prima, "la partita di partenza non cambia");
});

test("l'app e la demo usano il motore soltanto dall'interfaccia pubblica, e non leggono la partita", () => {
  const app = leggi(join(MOTORE, "web/gioco.ts"));
  for (const [, da] of app.matchAll(/from\s+"(\.\.\/src\/[^"]+)"/g)) assert.equal(da, "../src/index.ts", `web/gioco.ts importa da ${da}`);
  const ingresso = leggi(join(MOTORE, "../../demo/strumenti/allineamento.mjs"));
  for (const [, da] of ingresso.matchAll(/from\s+"(\.\/src\/[^"]+)"/g)) assert.equal(da, "./src/index.ts", `la demo prende dal motore ${da}`);
  const leggePartita = /(?<![.\w])(partita|prima|dopo)\.(scena|ora|cose|fatti|mondo|traccia|scadenze|compagni|notizie|persone|tratti|livelli|logorio|ferite|finita|quasi|ritento|seme|protezioni|convinzioni|bugie)\b/;
  assert.doesNotMatch(app, leggePartita, "web/gioco.ts legge dentro la partita");
  const sr = join(MOTORE, "../../demo/sr");
  for (const f of readdirSync(sr).filter((x) => x.endsWith(".js") && x !== "motore.js" && x !== "dati.js")) {
    assert.doesNotMatch(leggi(join(sr, f)), leggePartita, `demo/sr/${f} legge dentro la partita`);
  }
});
