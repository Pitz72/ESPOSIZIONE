/**
 * Le parole e le classi con cui l'app mostra i valori fissi del motore (web/nomi.ts). Il 21 dicembre
 * 2026, passata l'interfaccia all'inglese, il taccuino scriveva «undefined» accanto a ogni notizia, e
 * nessun test se ne accorgeva: questi guardano i valori che escono davvero dalle partite.
 */

import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { act, newGame, prepare, view, type Setting, type Story } from "../src/index.ts";
import { chiFa, CHIUSA, CLASSE_EVENTO, NOTIZIA, SOSPESO } from "../web/nomi.ts";

const leggi = (p: string) => readFileSync(new URL(p, import.meta.url), "utf8");
const amb: Setting = JSON.parse(leggi("../dati/porto.ambientazione.json"));
const storia: Story = JSON.parse(leggi("../dati/santa-rita.storia.json"));
const g = prepare(amb, storia);

test("l'app sa come chiamare tutto ciò che esce dalla vista e dagli eventi", () => {
  const varianti = new Set<string>();
  for (let seme = 1; seme <= 250; seme++) {
    let p = newGame(g, seme), rng = seme * 7919;
    for (let i = 0; i < 90; i++) {
      const v = view(g, p);
      for (const n of v.status.clues) assert.ok(NOTIZIA[n.status], `notizia: ${n.status}`);
      for (const c of v.choices) {
        if (!c.available) assert.ok(c.closedBy && CHIUSA[c.closedBy], `${c.id}, chiusa da: ${c.closedBy}`);
        for (const x of c.variants ?? []) varianti.add(chiFa(x.id).come);
      }
      if (v.pending) assert.ok(SOSPESO[v.pending.kind], `sospeso: ${v.pending.kind}`);
      const aperte = v.choices.flatMap((s) => [s, ...(s.variants ?? [])]).filter((s) => s.available);
      if (v.ending || !aperte.length) break;
      rng = (rng * 1103515245 + 12345) % 2147483648;
      const r = act(g, p, aperte[(rng >> 8) % aperte.length].id);
      for (const e of r.events) assert.ok(CLASSE_EVENTO[e.kind], `evento: ${e.kind}`);
      p = r.game;
    }
  }
  assert.deepEqual([...varianti].sort(), ["aiuto", "al posto tuo"], "con Lucia le due varianti si distinguono");
  assert.equal(chiFa("tetto").come, "solo");
  assert.throws(() => chiFa("tetto@aiuto:lucia"));
});

test("le classi che l'app scrive sono quelle dello stile della pagina", () => {
  const css = leggi("../web/pagina.html");
  const senzaStile = new Set(["testo", "scadenza", "mondo"]); // restano come il testo intorno
  for (const c of Object.values(CLASSE_EVENTO)) if (!senzaStile.has(c)) assert.match(css, new RegExp(`\\.ev\\.${c}\\b`), c);
  for (const n of [NOTIZIA.verified, NOTIZIA.disproved]) assert.ok(css.includes(`.taccuino li[data-s="${n.classe}"]`), n.classe);
  for (const c of [SOSPESO.rethink, SOSPESO.slot]) assert.ok(css.includes(`.sospeso[data-t="${c}"]`), c);
  assert.ok(css.includes(`[data-da="${CHIUSA.belief.classe}"]`));
});
