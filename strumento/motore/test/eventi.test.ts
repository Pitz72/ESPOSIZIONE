/**
 * Gli eventi con i loro dati (§48.4). Un gioco mette in scena ciò che cambia leggendo `data`, mai le
 * parole: quindi i dati devono dire tutto, e dirlo giusto. La prova è un racconto rifatto: si parte dalla
 * memoria della vista prima di una scelta, si applicano gli eventi uno per uno, e si deve arrivare alla
 * memoria di dopo.
 */

import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { act, newGame, passHours, prepare, view, type Engine, type Event, type Game, type Memory, type Setting, type Story } from "../src/index.ts";

const leggi = (p: string) => JSON.parse(readFileSync(new URL(p, import.meta.url), "utf8"));
const amb: Setting = leggi("../dati/porto.ambientazione.json");
const storia: Story = leggi("../dati/santa-rita.storia.json");
const g = prepare(amb, storia);

/** La memoria di prima, portata avanti con i soli dati degli eventi. */
function applica(m: Memory, eventi: Event[]): Memory {
  const dopo = structuredClone(m);
  const toglieFerita = (nome: string) => { const i = dopo.wounds.findIndex((f) => f.name === nome); assert.ok(i >= 0, `una ferita che non c'era: ${nome}`); return i; };
  for (const e of eventi) {
    switch (e.kind) {
      case "scene": {
        assert.equal(e.data.from, dopo.scene, "si parte dalla scena in cui si era");
        dopo.scene = e.data.to;
        dopo.place = e.data.toPlace;
        dopo.zone = amb.places.find((l) => l.id === e.data.toPlace)!.zone;
        break;
      }
      case "time": dopo.hours += e.data.hours; dopo.period = e.data.period; break;
      case "deadline": assert.equal(e.data.filled, dopo.deadlines[e.data.deadline].filled + e.data.change); dopo.deadlines[e.data.deadline] = { filled: e.data.filled, boxes: e.data.boxes }; break;
      case "world": dopo.world[e.data.state] = { value: e.data.value }; break;
      case "trace": assert.equal(e.data.trace, dopo.trace[e.data.zone] + e.data.change); dopo.trace[e.data.zone] = e.data.trace; break;
      case "strain": assert.equal(e.data.stage, dopo.strains[e.data.strain] + e.data.change); dopo.strains[e.data.strain] = e.data.stage; break;
      case "mood": dopo.moods = dopo.moods.filter((x) => x !== e.data.mood); if (e.data.change === "gained") dopo.moods.push(e.data.mood); break;
      case "wound":
        if (e.data.change === "unhurt" || e.data.companion) break;
        if (e.data.change === "wounded") dopo.wounds.push({ name: e.data.name, severity: e.data.severity, domain: e.data.domain });
        else if (e.data.change === "healed") dopo.wounds.splice(toglieFerita(e.data.name), 1);
        else dopo.wounds[toglieFerita(e.data.name)].severity = e.data.severity;
        break;
      case "protection": dopo.protections[e.data.protection] = e.data.state; break;
      case "death": if (e.data.companion) delete dopo.companions[e.data.companion]; break;
      case "growth": if (e.data.change === "level") dopo.levels[e.data.skill] = e.data.level; break;
      case "trait": dopo.traits = dopo.traits.filter((x) => x !== e.data.trait); if (e.data.change === "gained") dopo.traits.push(e.data.trait); break;
      case "memory": if ("fact" in e.data) { if (e.data.value) dopo.facts[e.data.fact] = true; else delete dopo.facts[e.data.fact]; } break;
      case "clue": dopo.clues[e.data.clue] = e.data.status; break;
      case "belief":
        if (e.data.change === "gained") dopo.beliefs[e.data.belief] = "firm";
        else if (e.data.change === "kept") dopo.beliefs[e.data.belief] = "doubted";
        else if (e.data.change === "letGo") delete dopo.beliefs[e.data.belief];
        break;
      case "item": if (e.data.count > 0) dopo.items[e.data.item] = e.data.count; else delete dopo.items[e.data.item]; break;
      case "person": {
        const d = e.data, chi = dopo.people[d.person];
        if (d.change === "bond") for (const [k, v] of Object.entries(d.bond)) chi.bond[k] = (chi.bond[k] ?? 0) + v!;
        else if (d.change === "known") chi.level = d.level;
        else if (d.change === "joined") dopo.companions[d.person] = true;
        else if (d.change === "left") delete dopo.companions[d.person];
        else dopo.lies[d.lie] = d.change === "lieBelieved" ? "believed" : "found";
        break;
      }
      default: break; // i tiri, gli esiti, il prezzo, le risposte: non cambiano la memoria da soli
    }
  }
  return dopo;
}

/** Ciò che si confronta: tutta la memoria, tranne ciò che si calcola (chi c'è, l'ora nel momento, le ore che restano a uno stato). */
function daConfrontare(m: Memory) {
  const { present: _p, hourInPeriod: _h, world, moods, traits, ...resto } = structuredClone(m);
  for (const x of Object.values(resto.people)) for (const [k, v] of Object.entries(x.bond)) if (!v) delete x.bond[k];
  return { ...resto, world: Object.fromEntries(Object.entries(world).map(([k, v]) => [k, v.value])), moods: moods.sort(), traits: traits.sort() };
}

function racconta(motore: Engine, partite: number, scegli: (id: string[], n: number) => string, visti: Set<string>) {
  for (let seme = 1; seme <= partite; seme++) {
    let p: Game = newGame(motore, seme), n = seme * 7919;
    for (let i = 0; i < 100; i++) {
      const v = view(motore, p);
      const aperte = v.choices.flatMap((s) => [s, ...(s.variants ?? [])]).filter((s) => s.available).map((s) => s.id);
      if (!aperte.length) break;
      n = (n * 1103515245 + 12345) % 2147483648;
      const id = scegli(aperte, n >> 8), r = act(motore, p, id);
      for (const e of r.events) { visti.add(e.kind); if (e.kind !== "text") assert.ok(e.data, `${e.kind}: ${e.text}`); }
      assert.deepEqual(daConfrontare(applica(v.memory, r.events)), daConfrontare(view(motore, r.game).memory), `seme ${seme}, passo ${i}, ${v.scene.id}, ${id}`);
      p = r.game;
    }
  }
}

test("gli eventi raccontano tutto ciò che cambia: dalla memoria di prima si arriva a quella di dopo", () => {
  const visti = new Set<string>();
  racconta(g, 400, (ids, n) => ids[n % ids.length], visti);
  // Con Lucia appena si può, per le ferite, gli aiuti e gli addii dei compagni.
  racconta(g, 150, (ids, n) => ids.find((x) => x === "vieni" || x === "lucia" || x === "route:chiesa") ?? ids.filter((x) => x.includes("@"))[0] ?? ids[n % ids.length], visti);
  for (const k of ["roll", "noRoll", "outcome", "price", "bonus", "endurance", "scene", "time", "deadline", "world", "trace", "mishap", "strain", "mood", "wound", "protection", "growth", "trait", "memory", "clue", "belief", "item", "person", "answer", "confrontation", "text"]) assert.ok(visti.has(k), `mai visto: ${k}`);
});

test("anche ciò che cambia senza una parola ha il suo evento, col testo vuoto", () => {
  // Una storia che toglie, congeda, cura e ferisce chi è con te: casi che la Santa Rita quasi non ha.
  const s2: Story = structuredClone(storia);
  s2.measures.push({ id: "fama", name: "La fama", max: 9 });
  s2.scenes.find((x) => x.id === "banchina")!.choices!.push(
    { id: "prendi_su", text: "Vieni con me", always: true, effects: [{ companion: "lucia" }, { fact: "matteo_libero" }, { measure: "fama", amount: 2 }, { mood: "spaventato" }, { mood: "umiliato" }, { mood: "furioso" }, { trait: "conosciuto_porto" }] },
    { id: "lascia", text: "Vai pure", always: true, effects: [{ dismiss: "lucia" }, { removeFact: "matteo_libero" }, { removeBelief: "matteo_fedele" }, { removeTrait: "conosciuto_porto" }, { know: "zeno", level: 2 }] },
    { id: "ferita", text: "Mi taglio", always: true, effects: [{ wound: { name: "un taglio", severity: "serious", domain: "mano" } }] },
    { id: "curo", text: "Mi curo", always: true, effects: [{ heal: true }] },
  );
  const g2 = prepare(amb, s2);
  let p = newGame(g2, 3);
  p = act(g2, p, view(g2, p).choices[0].id).game;
  const visti: Event[] = [];
  for (const id of ["prendi_su", "ferita", "lascia", "curo", "curo", "prendi_su", "lascia", "ferita"]) {
    const m = view(g2, p).memory, r = act(g2, p, id);
    assert.deepEqual(daConfrontare(applica(m, r.events)), daConfrontare(view(g2, r.game).memory), id);
    visti.push(...r.events);
    p = r.game;
  }
  const muti = visti.filter((e) => !e.text).map((e) => e.kind);
  assert.ok(muti.includes("memory") && muti.includes("person"), `senza testo: ${muti.join(", ")}`);
  const misura = visti.find((e) => e.kind === "memory" && "measure" in e.data);
  assert.deepEqual(misura?.data, { measure: "fama", value: 2 });
  // Una grave non curata diventa mortale, e poi uccide: lo dicono gli eventi, anche a chi fa passare le ore.
  const r = passHours(g2, p, amb.wounds.seriousTurnsMortalIn + amb.wounds.mortalKillsIn);
  assert.ok(r.events.some((e) => e.kind === "wound" && e.data.change === "worsened" && e.data.severity === "mortal") || view(g2, r.game).ending === "defeat");
});

test("l'esito di una prova dice che cosa ne segue, con un id e non con una frase", () => {
  const visti = new Set<string>();
  for (let seme = 1; seme <= 400; seme++) {
    let p = newGame(g, seme), n = seme * 104729;
    for (let i = 0; i < 90; i++) {
      const v = view(g, p), aperte = v.choices.filter((s) => s.available);
      if (!aperte.length) break;
      n = (n * 1103515245 + 12345) % 2147483648;
      const s = aperte[(n >> 8) % aperte.length], r = act(g, p, s.id), dopo = view(g, r.game);
      for (const e of r.events) {
        if (e.kind === "roll") assert.ok(amb.skills.some((c) => c.id === e.data.skill));
        if (e.kind !== "outcome") continue;
        visti.add(e.data.result);
        if (e.data.result === "pending" && !dopo.ending && !r.events.some((x) => x.kind === "scene")) assert.equal(dopo.pending?.kind, "almost");
        if (e.data.result === "success") assert.ok(e.data.band === "full" || e.data.band === "success");
        if (e.data.result === "reversal") assert.deepEqual([e.data.band, e.data.grade], ["failure", 2]);
        if (s.id === "almost:half") assert.equal(e.data.result, "half");
      }
      p = r.game;
    }
  }
  for (const k of ["pending", "success", "failure", "reversal", "all", "half", "giveUp", "avoided", "hit"]) assert.ok(visti.has(k), `mai visto: ${k}`);
});
