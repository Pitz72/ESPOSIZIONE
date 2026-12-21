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
import { audit, LANGUAGES, prepare, textsOf, type ChoiceView, type Condition, type Translation } from "../src/index.ts";
import { daLeggere, partite } from "../aiuti/leggere.ts";
// @ts-ignore: moduli JavaScript della demo, senza tipi
import { DEMO, dati, gestiDellaDemo, messaInScena, primaPersona } from "../../../demo/strumenti/allineamento.mjs";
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

test("la demo conserva la partita, la riprende, e non perde un salvataggio che non si apre", async () => {
  const conservato = new Map<string, string>(), chiave = "esposizione:santa-rita:demo:1";
  const premi = async (pg: ReturnType<typeof pagina>, id: string) => { pg.elemento(id).manda("click"); await respiro(); };
  // Una partita nuova, qualche scelta, e si chiude la pagina.
  let pg = pagina(undefined, conservato);
  await avanti(pg);
  assert.equal(pg.w.Game.scena, "banchina");
  pg.w.Game.scegli("route:gallo");
  await avanti(pg);
  assert.equal(JSON.parse(conservato.get(chiave)!).salvataggio.place, "gallo");
  // Si riapre: il cartello dice dove eri, e si riprende da lì.
  pg = pagina(undefined, conservato);
  await respiro();
  assert.match(pg.elemento("cartello").innerHTML, /La taverna del Gallo/);
  await premi(pg, "cartello-ok");
  await avanti(pg);
  assert.deepEqual([pg.w.Game.scena, pg.w.Game.vista.memory.hours, pg.errori], ["gallo", 1, []]);
  // Un salvataggio di un gioco più nuovo: si dice perché, e finché non si ricomincia resta dov'è.
  const nuovo = JSON.stringify({ salvataggio: { ...JSON.parse(conservato.get(chiave)!).salvataggio, format: 99 } });
  conservato.set(chiave, nuovo);
  pg = pagina(undefined, conservato);
  await respiro();
  assert.match(pg.elemento("cartello").innerHTML, /non si apre.*versione più nuova/s);
  assert.equal(conservato.get(chiave), nuovo);
  await premi(pg, "cartello-ok");
  await avanti(pg);
  assert.deepEqual([...conservato].filter(([k]) => k.startsWith(`${chiave}:da-parte:`)).map(([, v]) => v), [nuovo]);
  assert.equal(JSON.parse(conservato.get(chiave)!).salvataggio.format, 3);
  // Con un seme nell'indirizzo si sta provando: la partita conservata non si tocca.
  const prima = conservato.get(chiave);
  pg = pagina(5, conservato);
  await avanti(pg);
  assert.equal(conservato.get(chiave), prima);
});

test("col diario aperto la scena aspetta", async () => {
  const pg = pagina(5), { w } = pg, G = w.Game;
  for (let i = 0; i < 400 && G.modo !== "battute"; i++) { G.step(0.05); await respiro(); }
  assert.equal(G.modo, "battute");
  const t = G.tempo;
  w.UI.diario(G.vista);
  for (let i = 0; i < 1200; i++) G.step(0.05);
  await respiro();
  assert.deepEqual([G.modo, G.tempo], ["battute", t], "un minuto dopo, la stessa battuta");
  w.UI.diario(null);
  await avanti(pg);
  assert.equal(G.scena, "banchina");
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

test("la demo parla in prima persona: il quadro, il diario, gli avvisi, e i testi dell'autore che ci finiscono dentro", () => {
  const opzioni = primaPersona();
  // Se l'autore corregge un testo, la versione della demo va rivista: qui si vede quale.
  for (const [t, tutti] of [[opzioni.texts[0], textsOf(amb, "setting")], [opzioni.texts[1], textsOf(storia, "story")]] as Array<[Translation, Map<string, string>]>) {
    const ora = new Set(tutti.values());
    for (const [chiave, x] of Object.entries(t.texts)) assert.ok(ora.has(x.source), `${chiave}: nella storia non c'è più «${x.source}», ora è «${tutti.get(chiave)}». Rivedi demo/sr/prima-persona.js.`);
  }
  for (const k of Object.keys(opzioni.phrases)) assert.ok(k in LANGUAGES.it, `prima-persona.js cambia una frase che il motore non ha: «${k}»`);
  const g = prepare(amb, storia, opzioni);
  const seconda = /(?<!\p{L})(ti|tu|tuo|tua|tuoi|tue|te|hai|sai|puoi|devi|vuoi|credi|riesci|ottieni|perdi|prendi|trovi|scopri|paghi|scegli|occupi|dovrai|avrai|volevi|sei(?! (ore|posti|monete)))(?!\p{L})/iu;
  let letti = 0;
  for (const { v, events } of partite(g, 400)) for (const [dove, testo] of daLeggere(v, events)) {
    // Le scene le racconta la messa in scena, con parole sue; una risposta la dice la persona, e a chi chiede dà del tu; com'è
    // andata una prova, nella demo, lo dice il timbro.
    if (!testo || dove === "scene.text" || dove === "evento answer" || dove === "evento outcome, come") continue;
    letti++;
    assert.ok(!seconda.test(testo.replace(/«[^»]*»/g, "")), `${dove}: «${testo}». Va detto in prima persona in demo/sr/prima-persona.js.`);
    assert.ok(!/undefined|NaN/.test(testo), `${dove}: «${testo}»`);
  }
  assert.ok(letti > 100_000, String(letti));
});

test("la messa in scena nomina soltanto scelte, cose e persone della storia, anche fuori dai punti", () => {
  const S = messaInScena();
  const errori: string[] = [];
  for (const [id, sc] of Object.entries(S) as Array<[string, Record<string, any>]>) {
    const scena = storia.scenes.find((x: { id: string }) => x.id === id);
    if (!scena) continue; // lo dice il test di allineamento
    const scelte = new Set<string>((scena.choices ?? []).map((x: { id: string }) => x.id));
    if (typeof sc.auto === "string" && !scelte.has(sc.auto)) errori.push(`${id}, auto: «${sc.auto}»`);
    const presi = [...Object.keys(sc.dove ?? {}), ...Object.values(typeof sc.punti === "object" ? sc.punti : {}).flat()].filter((x): x is string => typeof x === "string" && x.startsWith("take:"));
    for (const t of presi) if (!(scena.items ?? []).some((x: { item: string }) => `take:${x.item}` === t)) errori.push(`${id}: «${t}» non è fra le cose della scena`);
  }
  // I gesti: una scelta della scena, o una parte del suo confronto.
  const noti = new Set(["guarda", "parla", "prendi", "paga", "vai", "aspetta", "colpisci"]);
  for (const [id, gesti] of Object.entries(gestiDellaDemo()) as Array<[string, Record<string, string>]>) for (const [scelta, gesto] of Object.entries(gesti)) {
    if (!noti.has(gesto)) errori.push(`${id}, gesti: «${gesto}» non è un gesto`);
    if (id === "*") continue;
    const scena = storia.scenes.find((x: { id: string }) => x.id === id), scontro = scena?.confrontation;
    const punti = amb.opponents.find((x: { id: string }) => x.id === scontro?.opponent)?.weakPoints ?? [];
    const ci = [...(scena?.choices ?? []).map((x: { id: string }) => x.id), ...(scontro ? ["talk", "leave", ...punti.map((x: { id: string }) => `weak:${x.id}`), ...scontro.endings.map((x: { id: string }) => `end:${x.id}`)] : [])];
    if (!ci.includes(scelta)) errori.push(`${id}, gesti: «${scelta}»`);
  }
  assert.deepEqual(errori, []);
});
