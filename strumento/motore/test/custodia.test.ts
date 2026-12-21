/**
 * La partita conservata dall'app nel browser: un salvataggio che non si apre non si perde.
 * Fino al 21 dicembre 2026 l'app ci scriveva sopra una partita nuova, senza dirlo.
 */

import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { act, newGame, prepare, save, SAVE_FORMAT, view, type Setting, type Story } from "../src/index.ts";
import { leggiConservata, mettiDaParte } from "../web/custodia.ts";

const leggi = (p: string) => JSON.parse(readFileSync(new URL(p, import.meta.url), "utf8"));
const amb: Setting = leggi("../dati/porto.ambientazione.json");
const storia: Story = leggi("../dati/santa-rita.storia.json");
const g = prepare(amb, storia);
const CHIAVE = "prova";

function cassetto(testo?: string) {
  const dentro = new Map<string, string>(testo === undefined ? [] : [[CHIAVE, testo]]);
  return { dentro, getItem: (k: string) => dentro.get(k) ?? null, setItem: (k: string, v: string) => void dentro.set(k, v) };
}
const partita = act(g, newGame(g, 1), view(g, newGame(g, 1)).choices[0].id).game;
const voce = { titolo: "La banchina", testo: "Il porto all'alba.", eventi: [] };
const conservata = (cambia: object = {}, altro: object = {}) => JSON.stringify({ salvataggio: { ...save(g, partita), ...cambia }, diario: [voce], quadri: 3, ...altro });

test("l'app riapre la partita conservata, con il suo diario", () => {
  const c = leggiConservata(cassetto(conservata()), CHIAVE, g);
  assert.ok(c.come === "aperta");
  assert.deepEqual(c.partita, partita);
  assert.equal(c.diario.length, 1);
  assert.equal(c.quadri, 3);
  assert.equal(leggiConservata(cassetto(), CHIAVE, g).come, "vuoto");
});

test("un salvataggio che non si apre dice perché, e resta com'era", () => {
  const casi: Array<[string, string, RegExp]> = [
    ["un gioco più nuovo", conservata({ format: SAVE_FORMAT + 1 }), /versione più nuova del gioco/],
    ["un'altra storia", conservata({ story: { id: "villa", fingerprint: "" } }), /un'altra storia/],
    ["un testo troncato", conservata().slice(0, 400), /^Il salvataggio è rovinato\.$/],
    ["una partita a cui manca un pezzo", conservata({ game: { scena: "banchina", ora: 3 } }), /^Il salvataggio è rovinato: la partita dentro non è intera\.$/],
    ["una scena che non esiste", conservata({ game: { ...partita, scena: "altrove" } }), /^Il salvataggio è rovinato: la partita dentro non è intera\.$/],
    ["niente di riconoscibile", "null", /^Il salvataggio è rovinato\.$|^Non è un salvataggio/],
  ];
  for (const [nome, testo, perche] of casi) {
    const b = cassetto(testo);
    const c = leggiConservata(b, CHIAVE, g);
    assert.ok(c.come === "illeggibile", nome);
    assert.match(c.perche, perche, nome);
    assert.equal(c.testo, testo, nome);
    assert.deepEqual([...b.dentro], [[CHIAVE, testo]], `${nome}: leggere non cambia niente`);
  }
});

test("un diario guasto non porta via la partita", () => {
  for (const diario of [7, "pagine", [null], [{ titolo: "x" }], [{ ...voce, eventi: 3 }]]) {
    const c = leggiConservata(cassetto(conservata({}, { diario })), CHIAVE, g);
    assert.ok(c.come === "aperta", JSON.stringify(diario));
    assert.deepEqual(c.diario, []);
    assert.deepEqual(c.partita, partita);
  }
});

test("mettere da parte: il testo resta intero in un altro posto; se il browser non lo conserva, lo dice", () => {
  const b = cassetto("vecchia");
  assert.equal(mettiDaParte(b, CHIAVE, "vecchia", new Date(0)), true);
  assert.equal(b.dentro.get(`${CHIAVE}:da-parte:1970-01-01T00:00:00.000Z`), "vecchia");
  assert.equal(b.dentro.get(CHIAVE), "vecchia", "il posto di prima lo libera l'app, dopo");
  const pieno = { getItem: () => null, setItem: () => { throw new Error("QuotaExceededError"); } };
  assert.equal(mettiDaParte(pieno, CHIAVE, "vecchia"), false);
  assert.equal(leggiConservata({ getItem: () => { throw new Error("negato"); }, setItem: () => {} }, CHIAVE, g).come, "vuoto");
});
