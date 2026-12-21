/**
 * La demo grafica, giocata senza browser (demo/strumenti/pagina-finta.mjs). I test di allineamento
 * dicono se i file sono al passo; questi se il gioco va: partite intere, con ogni scelta che il
 * motore offre raggiungibile dalla scena, e nessuna condizione scritta con nomi che non esistono.
 */

import { test } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import vm from "node:vm";
import { audit, type ChoiceView, type Condition } from "../src/index.ts";
// @ts-ignore: moduli JavaScript della demo, senza tipi
import { DEMO, dati, messaInScena } from "../../../demo/strumenti/allineamento.mjs";
// @ts-ignore
import { avanti, pagina, respiro } from "../../../demo/strumenti/pagina-finta.mjs";

const { amb, storia } = dati();
const sceglibile = (c: ChoiceView) => c.available || !!c.variants?.some((x) => x.available);

test("la demo si gioca fino in fondo: niente errori, niente scelte irraggiungibili", async () => {
  const finali = new Set<string>(), rifiuti: unknown[] = [];
  const nota = (e: unknown) => void rifiuti.push(e);
  process.on("unhandledRejection", nota);
  for (let seme = 1; seme <= 8; seme++) {
    const pg = pagina(seme), { w, elemento, errori } = pg, G = w.Game, UI = w.UI;
    let s = seme * 7919;
    const caso = (n: number) => { s = (s * 1664525 + 1013904223) >>> 0; return Math.floor((s / 4294967296) * n); };
    for (let passo = 0; passo < 140; passo++) {
      await avanti(pg);
      const dove = `seme ${seme}, passo ${passo}, scena ${G.scena}`;
      assert.deepEqual([errori, rifiuti], [[], []], dove);
      if (G.modo === "fine") { finali.add(G.scena); break; }
      if (UI.foglioAperto) {
        UI.foglio.tira();
        for (let i = 0; i < 60; i++) { G.step(0.05); await respiro(); }
        UI.foglio.tira();
        await respiro();
        continue;
      }
      if (G.modo === "scelta") {
        const elenco = elemento(elemento("scelte").hidden ? "gesti" : "scelte").innerHTML;
        const n = (elenco.match(/data-i="\d+"/g) ?? []).length;
        assert.ok(n, `${dove}: un elenco di scelte vuoto`);
        UI.scegli(caso(n));
        await respiro();
        continue;
      }
      // Libero: ogni scelta aperta sta su un punto della scena, fra le cose in mano, o in «Altro da fare».
      const P = w.Palco.attivo, visibili = Object.keys(P.nodiPunti).filter((x) => P.nodiPunti[x].getAttribute("display") === "inline");
      const raggiunte = G.raggiungibili();
      for (const x of Object.keys(raggiunte.punti)) assert.ok(P.punti[x], `${dove}: il punto «${x}» non c'è sul palco ${G.palco}`);
      for (const c of G.vista.choices.filter(sceglibile)) {
        const suPunto = visibili.some((x) => raggiunte.punti[x]?.includes(c.id));
        assert.ok(suPunto || raggiunte.altre.includes(c.id) || c.kind === "combine", `${dove}: «${c.text}» (${c.id}) non si può raggiungere`);
      }
      const azioni = G.vista.choices.filter(sceglibile);
      assert.ok(azioni.length, `${dove}: niente da fare`);
      G.scegli(azioni[caso(azioni.length)].id);
      await respiro();
    }
  }
  process.off("unhandledRejection", nota);
  assert.ok(finali.size >= 2, `finali raggiunti: ${[...finali].join(", ")}`);
});

test("la demo chiede al motore condizioni che esistono, con id che esistono", () => {
  const sr = join(DEMO, "sr");
  const condizioni: Array<[string, Condition]> = [];
  const ids = { fatto: storia.facts, sa: storia.clues, ha: storia.items, stato: storia.states, conosce: storia.people } as Record<string, Array<{ id: string }>>;
  const zone = new Set(amb.places.map((l: { zone: string }) => l.zone));
  for (const f of readdirSync(sr).filter((x) => x.endsWith(".js") && x !== "motore.js" && x !== "dati.js")) {
    const testo = readFileSync(join(sr, f), "utf8");
    for (const [, c] of testo.matchAll(/\.vale\((\{.*?\})\)/g)) condizioni.push([f, vm.runInNewContext(`(${c})`)]);
    for (const [, che, id] of testo.matchAll(/\bc\.(fatto|sa|ha|stato|conosce|traccia)\('([^']+)'\)/g)) assert.ok(che === "traccia" ? zone.has(id) : ids[che].some((x) => x.id === id), `${f}: c.${che}('${id}') chiede un id che non c'è`);
  }
  assert.ok(condizioni.length >= 5);
  for (const [f, c] of condizioni) {
    // La condizione si prova come requisito di una scelta: la controllano lo schema e i rimandi della storia.
    const s = structuredClone(storia);
    s.scenes.find((x: { id: string }) => x.id === "banchina").choices.push({ id: "prova_condizione", text: "Provo", goTo: "banchina", always: true, requires: JSON.parse(JSON.stringify(c)), requiresText: "prova" });
    assert.deepEqual(audit(amb, s).filter((x) => x.isError), [], `${f}: ${JSON.stringify(c)}`);
  }
});

test("la messa in scena nomina soltanto scelte, cose e persone della storia, anche fuori dai punti", () => {
  const S = messaInScena();
  const errori: string[] = [];
  for (const [id, sc] of Object.entries(S) as Array<[string, Record<string, any>]>) {
    const scena = storia.scenes.find((x: { id: string }) => x.id === id);
    if (!scena) continue; // lo dice il test di allineamento
    const scelte = new Set<string>((scena.choices ?? []).map((x: { id: string }) => x.id));
    if (typeof sc.auto === "string" && !scelte.has(sc.auto)) errori.push(`${id}, auto: «${sc.auto}»`);
    for (const g of Object.keys(sc.gesti ?? {})) if (!scelte.has(g)) errori.push(`${id}, gesti: «${g}»`);
    const presi = [...Object.keys(sc.dove ?? {}), ...Object.values(typeof sc.punti === "object" ? sc.punti : {}).flat()].filter((x): x is string => typeof x === "string" && x.startsWith("take:"));
    for (const t of presi) if (!(scena.items ?? []).some((x: { item: string }) => `take:${x.item}` === t)) errori.push(`${id}: «${t}» non è fra le cose della scena`);
  }
  assert.deepEqual(errori, []);
});
