/**
 * I test del motore 3.0. Molti controllano che i numeri del documento di design
 * (ESPOSIZIONE-DESIGN-3.md) siano quelli che il motore produce davvero.
 */

import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { componi, riuscita, tieni } from "../src/quadro.ts";
import { almeno, fasce, fascePercento, fasciaDi, percentuale } from "../src/dadi.ts";
import { applica, avanza, cambiaStato, reagisci, capienza, doveSta, forzaPer, haProprieta, occupati, prepara, nuovaPartita, proprietaAttive, type Evento, type Partita } from "../src/stato.ts";
import { presenza } from "../src/routine.ts";
import { agisci, vista } from "../src/motore.ts";
import { controlla } from "../src/controlli.ts";
import { validaSchema } from "../src/schema.ts";
import { apri, FORMATO, salva as salvaPartita } from "../src/salvataggi.ts";
import { bivio, distanzeDallaVittoria, riassumiBivi, rigiocaBivi, simula } from "../src/simulazione.ts";
import { libro } from "../src/libro.ts";
import type { Ambientazione, Grado, Storia } from "../src/tipi.ts";

const amb: Ambientazione = JSON.parse(readFileSync(new URL("../dati/porto.ambientazione.json", import.meta.url), "utf8"));
const storia: Storia = JSON.parse(readFileSync(new URL("../dati/santa-rita.storia.json", import.meta.url), "utf8"));
const g = prepara(amb, storia);

function a(p: Partita, id: string): Partita {
  return agisci(g, p, id).partita;
}

/** Una partita all'alba nella scena indicata. */
function in_(scena: string, ora = 0): Partita {
  const p = nuovaPartita(g, 1);
  p.scena = scena;
  p.ora = ora;
  return p;
}

// ---------------------------------------------------------------------------
// Dadi e fasce: l'appendice A e il §18.3
// ---------------------------------------------------------------------------

test("due dadi: le probabilità dell'appendice A", () => {
  const attese = [100, 97, 92, 83, 72, 58, 42, 28, 17, 8, 3];
  for (let n = 2; n <= 12; n++) assert.equal(percentuale(almeno(n)), attese[n - 2]);
});

test("le fasce esatte, in trentaseiesimi, sono quelle dell'appendice A", () => {
  const attese: Record<number, number[]> = {
    1: [30, 6, 0, 0], 2: [26, 10, 0, 0], 3: [21, 14, 1, 0], 4: [15, 18, 3, 0], 5: [10, 20, 5, 1], 6: [6, 20, 7, 3], 7: [3, 18, 9, 6],
    8: [1, 14, 11, 10], 9: [0, 10, 11, 15], 10: [0, 6, 9, 21], 11: [0, 3, 7, 26], 12: [0, 1, 5, 30], 13: [0, 0, 3, 33], 14: [0, 0, 1, 35],
  };
  for (const [d, v] of Object.entries(attese)) {
    const f = fasce(Number(d));
    assert.deepEqual([f.pieno, f.riesci, f.quasi, f.non], v, `d = ${d}`);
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
      const f = fascePercento(s - liv);
      assert.equal(`${f.pieno}·${f.riesci}·${f.quasi}·${f.non}`, attese[liv][j]);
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
    const f = fasce(s - liv);
    assert.equal(Math.round(((f.pieno + f.riesci) / 36) * 100), due[liv][j]);
  }));
});

test("le fasce del margine: +4, da 0 a +3, −1 e −2, −3 o meno", () => {
  assert.deepEqual([5, 4, 3, 0, -1, -2, -3, -8].map(fasciaDi), ["pieno", "pieno", "riesci", "riesci", "quasi", "quasi", "non", "non"]);
});

// ---------------------------------------------------------------------------
// Il quadro: §18.1 e §21.3
// ---------------------------------------------------------------------------

test("la soglia si sposta al massimo di uno scatto per parte (§18.1)", () => {
  const r = riuscita({ testo: "Ardua", soglia: 10 }, [{ testo: "a", parte: "notizia" }, { testo: "b", parte: "tratto" }], [], { testo: "liv", valore: 0 }, [], []);
  assert.equal(r.soglia, 8);
  assert.deepEqual(r.righe.filter((x) => x.tipo === "scatto").map((x) => x.conta), [true, false]);
  const annulla = riuscita({ testo: "Ardua", soglia: 10 }, [{ testo: "a", parte: "notizia" }], [{ testo: "b", parte: "proprieta" }], { testo: "liv", valore: 0 }, [], []);
  assert.equal(annulla.soglia, 10);
  const sotto = riuscita({ testo: "Facile", soglia: 6 }, [{ testo: "a", parte: "notizia" }], [], { testo: "liv", valore: 0 }, [], []);
  assert.ok(sotto.nonSiTira);
});

test("nel quadro un «+» della riuscita vuol dire sempre «ti aiuta»: gli scatti scrivono la soglia che ne esce (§21.1)", () => {
  // Il faro del §50: Impegnativa, spaventato, Pratico.
  const r = riuscita({ testo: "Impegnativa", soglia: 8 }, [], [{ testo: "sei spaventato", parte: "stato d'animo" }], { testo: "sei Pratico", valore: 1 }, [], [{ testo: "una mano tagliata", parte: "ferita" }]);
  assert.deepEqual(r.righe.map((x) => x.mostra), ["8", "→ 10", "+1", "−1"]);
  assert.equal(r.dadi, 10);
  const annulla = riuscita({ testo: "Ardua", soglia: 10 }, [{ testo: "a", parte: "notizia" }, { testo: "c", parte: "tratto" }], [{ testo: "b", parte: "proprieta" }], { testo: "liv", valore: 0 }, [], []);
  assert.deepEqual(annulla.righe.map((x) => x.mostra), ["10", "→ 8", "", "→ 10", "+0"]);
});

test("attrezzi e aiuti valgono al massimo +2, le penalità al massimo −3", () => {
  const r = riuscita({ testo: "Impegnativa", soglia: 8 }, [], [], { testo: "liv", valore: 1 }, [1, 2, 3].map((i) => ({ testo: `s${i}`, parte: "cosa" as const })), [1, 2, 3, 4].map((i) => ({ testo: `p${i}`, parte: "ferita" as const })));
  assert.equal(r.bonus, 1 + 2 - 3);
});

test("l'esempio del §21.1: la preparazione non basta, le righe che alzano contano", () => {
  const c = componi({ testo: "partenza", valore: 1 }, [
    { tipo: "ambiente", testo: "sorveglianza", valore: 1 },
    { tipo: "ambiente", testo: "silenzio", valore: 1 },
    { tipo: "preparazione", testo: "ronda", valore: -1 },
  ], 1);
  assert.equal(c.somma, 2);
  assert.equal(c.grado, 2);
  assert.deepEqual(c.righe.map((r) => r.conta), [true, true, true, false]);
  assert.match(c.righe[3].nota!, /un'altra/);
});

test("il Fondo e il tetto non spengono righe: lo dice una nota sotto il totale (§21.3)", () => {
  // La scena del §2: Sottrarre all'alba nell'archivio. Il +1 e il −1 contano tutti e due.
  const alba = componi({ testo: "partenza", valore: 0 }, [
    { tipo: "ambiente", testo: "sorveglianza", valore: 1 },
    { tipo: "ambiente", testo: "folla", valore: -1 },
  ], 0);
  assert.equal(alba.grado, 0);
  assert.ok(alba.righe.every((r) => r.conta));
  assert.equal(alba.nota, undefined);
  // Sotto il Fondo una preparazione non serve, e il quadro lo dice.
  const sotto = componi({ testo: "partenza", valore: 1 }, [
    { tipo: "ambiente", testo: "folla", valore: -1 },
    { tipo: "preparazione", testo: "travestimento", valore: -1 },
  ], 1);
  assert.equal(sotto.grado, 1);
  assert.deepEqual(sotto.righe.map((r) => r.conta), [true, true, false]);
  assert.match(sotto.righe[2].nota!, /non serve/);
  assert.match(sotto.nota!, /più basso di questa azione è in vista/);
});

test("l'ambiente conta al massimo 2 (§11.1)", () => {
  const c = componi({ testo: "p", valore: 0 }, [1, 2, 3].map((i) => ({ tipo: "ambiente" as const, testo: `a${i}`, valore: -1 })), 0);
  assert.equal(c.somma, -2);
  assert.equal(c.righe[3].conta, false);
  assert.match(c.righe[3].nota!, /al massimo 2/);
});

test("la garanzia del §21.3: togliere insieme le righe segnate non cambia il grado, e ognuna da sola non lo cambia", () => {
  let casi = 0;
  for (const partenza of [0, 1, 2] as Grado[])
    for (const fondo of [0, 1, 2] as Grado[]) {
      if (fondo > partenza) continue;
      for (const l of [-1, 0, 1])
        for (const m of [-1, 0, 1])
          for (const n of [-1, 0, 1])
            for (let agg = 0; agg <= 3; agg++)
              for (let prep = 0; prep <= 3; prep++) {
                const altre = [
                  { tipo: "ambiente" as const, testo: "l", valore: l },
                  { tipo: "ambiente" as const, testo: "m", valore: m },
                  { tipo: "ambiente" as const, testo: "n", valore: n },
                  ...Array.from({ length: agg }, (_, i) => ({ tipo: "aggravante" as const, testo: `a${i}`, valore: 1 })),
                  ...Array.from({ length: prep }, (_, i) => ({ tipo: "preparazione" as const, testo: `p${i}`, valore: -1 })),
                ];
                const c = componi({ testo: "p", valore: partenza }, altre, fondo);
                // Le righe dell'ambiente oltre il 2 sono già fuori dalla somma.
                const fuori = c.righe.map((r, i) => (r.nota?.includes("ambiente") ? i : -1)).filter((i) => i >= 0);
                const senza = (escludi: (i: number) => boolean) => tieni(c.righe.reduce((s, r, i) => (escludi(i) || fuori.includes(i) ? s : s + r.valore), 0), fondo);
                const segnate = c.righe.map((r, i) => (!r.conta ? i : -1)).filter((i) => i >= 0);
                assert.equal(senza((i) => segnate.includes(i)), c.grado, "togliere tutte le righe segnate");
                for (const i of segnate) assert.equal(senza((j) => j === i), c.grado, "togliere una riga segnata");
                casi++;
              }
    }
  assert.ok(casi > 1000);
});

// ---------------------------------------------------------------------------
// I dati del porto e la scena del §2
// ---------------------------------------------------------------------------

test("il porto e la storia di prova passano tutti i controlli, senza avvisi", () => {
  assert.deepEqual(controlla(amb, storia), []);
});

test("la scena del §2: archivio all'alba, i quadri", () => {
  const v = vista(g, in_("archivio"));
  const sottrarre = v.scelte.find((s) => s.id === "sottrarre")!.quadro!;
  assert.equal(sottrarre.grado, 0);
  assert.deepEqual(sottrarre.riesci.fasce, { pieno: 17, riesci: 56, quasi: 19, non: 8 });
  assert.equal(sottrarre.riesci.probabilita, 72);
  assert.ok(sottrarre.riesci.righe.some((r) => r.parte === "cosa" && /borsa/.test(r.testo)));
  // «Leggo il registro al contrario» c'è per chi ha Vista acuta e Sa leggere.
  const leggi = v.scelte.find((s) => s.id === "leggi")!;
  assert.ok(leggi.disponibile);
  assert.equal(leggi.quadro!.riesci.soglia, 8);
  // Chiedere è in vista: Persuadere non scende sotto il suo Fondo.
  const chiedere = v.scelte.find((s) => s.id === "chiedere")!.quadro!;
  assert.equal(chiedere.grado, 1);
  assert.deepEqual(chiedere.riesci.fasce, { pieno: 3, riesci: 39, quasi: 31, non: 28 });
  assert.ok(v.scelte.find((s) => s.id === "facchino")!.ripiego);
});

test("l'inversione del §19.4: di notte entrare è facile e prendere è pericoloso", () => {
  const p = in_("archivio", 18);
  const v = vista(g, p);
  assert.equal(v.stato.momento, "la notte");
  assert.equal(v.scelte.find((s) => s.id === "grondaia")!.quadro!.grado, 0);
  p.scena = "archivio_notte";
  assert.equal(vista(g, p).scelte.find((s) => s.id === "armadio")!.quadro!.grado, 2);
});

test("una proprietà vale una volta sola: all'alba il Gallo ha la folla una volta", () => {
  const v = vista(g, in_("gallo"));
  const righe = v.scelte.find((s) => s.id === "oste")!.quadro!.costo.righe.filter((r) => /folla/.test(r.testo));
  assert.equal(righe.length, 1);
});

// ---------------------------------------------------------------------------
// Le fasce in gioco: il Quasi e il Non riesci (§28)
// ---------------------------------------------------------------------------

function semeCon(scena: string, scelta: string, fascia: string, ora = 0): Partita {
  for (let seme = 1; seme < 2000; seme++) {
    const p = in_(scena, ora);
    p.rng = seme;
    const r = agisci(g, p, scelta);
    if (r.eventi.some((e) => e.dati && "come" in e.dati && e.dati.fascia === fascia)) {
      p.rng = seme;
      return p;
    }
  }
  throw new Error(`nessun seme dà ${fascia}`);
}

test("il Quasi al coperto: tutto costa una tacca di Traccia e il prezzo, la metà niente, lasciar perdere niente e dà la notizia del Non riesci (§28.3)", () => {
  const p = semeCon("archivio", "sottrarre", "quasi");
  const q = a(p, "sottrarre");
  assert.equal(q.scena, "archivio");
  const v = vista(g, q);
  assert.equal(v.sospeso?.tipo, "quasi");
  assert.deepEqual(v.scelte.map((s) => s.id), ["quasi:tutto", "quasi:meta", "quasi:lascia"]);
  const tutto = a(q, "quasi:tutto");
  assert.equal(tutto.scena, "registro");
  assert.equal(tutto.traccia.archivio, 1);
  // Il prezzo della prova del registro (un capitano ti ha visto, e Bressan lo saprà: rancore +1),
  // più la reazione di Bressan al registro sparito con Traccia nell'archivio (rancore +1).
  assert.equal(tutto.persone.bressan.dim.grudge, 2);
  // E Bressan avvisa Grimani: sulla Santa Rita lo sanno.
  assert.equal(tutto.mondo.santa_rita?.valore, "avvertita");
  const meta = a(q, "quasi:meta");
  assert.equal(meta.scena, "registro_meta");
  assert.equal(meta.traccia.archivio ?? 0, 0);
  const lascia = a(q, "quasi:lascia");
  assert.equal(lascia.scena, "archivio");
  assert.equal(lascia.traccia.archivio ?? 0, 0);
  // Chi si ritira in tempo non sa meno di chi non riesce.
  assert.equal(lascia.notizie.bressan_armadio, "sentita");
  assert.equal(q.notizie.bressan_armadio, undefined);
});

test("nel Quasi il prezzo scritto dall'autore si legge prima di scegliere; quello del repertorio no (§28.3)", () => {
  const q = a(semeCon("archivio", "sottrarre", "quasi"), "sottrarre");
  const tutto = vista(g, q).scelte.find((s) => s.id === "quasi:tutto")!;
  assert.match(tutto.costa ?? "", /^\+1 Traccia e il prezzo: un capitano ti vede infilare il registro/);
  const ql = a(semeCon("liberare", "forza", "quasi"), "forza");
  assert.ok(ql.quasi && ql.quasi.grado < 2);
  assert.equal(vista(g, ql).scelte.find((s) => s.id === "quasi:tutto")?.costa, "+1 Traccia e il prezzo");
});

test("la Santa Rita avvertita: basta che a bordo ti abbiano notato una volta, e la passerella è chiusa; l'allarme accende le lanterne", () => {
  const p = in_("fuga", 20);
  p.traccia.nave = 1;
  const scelte = () => vista(g, p).scelte.filter((s) => s.disponibile && (s.id === "scendi" || s.id === "corri")).map((s) => s.id);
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
  const eventi: Evento[] = [];
  cambiaStato(g, p, "porto", "allarme", eventi);
  assert.equal(p.scadenze.salpa, prima + 1);
  assert.ok(eventi.some((e) => /anticipare la partenza/.test(e.testo)));
});

test("il Non riesci dà la sua notizia a ogni grado (§28.4)", () => {
  const p = semeCon("archivio", "sottrarre", "non");
  const q = a(p, "sottrarre");
  assert.equal(q.notizie.bressan_armadio, "sentita");
  const e = semeCon("archivio", "chiedere", "non");
  const r = a(e, "chiedere");
  assert.equal(r.notizie.bressan_paura, "sentita");
  assert.equal(r.traccia.archivio, 1, "in vista: una tacca di Traccia");
});

test("In pieno: il dono predefinito è la notizia del Non riesci (§28.1)", () => {
  const p = semeCon("archivio", "sottrarre", "pieno");
  const q = a(p, "sottrarre");
  assert.equal(q.scena, "registro");
  assert.ok(q.notizie.bressan_armadio);
});

test("ritentare costa un'ora (§22)", () => {
  const p = semeCon("liberare", "forza", "non", 6);
  const dopo = a(p, "forza");
  assert.equal(dopo.scena, "liberare_fallito");
  const tornato = a(dopo, "torna");
  assert.equal(tornato.ora, dopo.ora, "tornare alla prova non costa niente");
  const ancora = agisci(g, tornato, "forza");
  assert.equal(ancora.partita.ora > tornato.ora, true, "il nuovo tentativo costa tempo");
  assert.equal(ancora.eventi.find((e) => e.tipo === "tempo")?.testo.startsWith("Passa un'ora"), true);
});

// ---------------------------------------------------------------------------
// Scelte esaurite, notizie, convinzioni, tratti, persone
// ---------------------------------------------------------------------------

test("le scelte che non danno più niente spariscono (§15.6)", () => {
  let p = in_("archivio");
  assert.ok(vista(g, p).scelte.some((s) => s.id === "osserva"));
  p = a(p, "osserva");
  assert.equal(vista(g, p).scelte.some((s) => s.id === "osserva"), false, "hai già osservato il salone");
  // Chi sa già tutto quello che Bressan direbbe non ha più ragione di chiederglielo.
  const q = in_("archivio");
  for (const n of ["matteo_a_bordo", "nome_capitano", "carico_grimani", "casse_pesanti"]) q.notizie[n] = "verificata";
  assert.equal(vista(g, q).scelte.some((s) => s.id === "chiedere"), false);
  // Muoversi non si esaurisce mai.
  assert.ok(vista(g, q).scelte.some((s) => s.id === "strada:banchina"));
});

test("una notizia falsa si smentisce, e non entra mai nel quadro (§8)", () => {
  let p = in_("banchina");
  p = a(p, "facchini");
  assert.equal(p.notizie.matteo_donna, "sentita");
  const v = vista(g, p);
  assert.equal(v.stato.notizie.find((n) => n.id === "matteo_donna")!.stato, "sentita");
  // Vedere il registro con i propri occhi la smentisce.
  const s = in_("archivio");
  s.notizie.matteo_donna = "sentita";
  s.rng = semeCon("archivio", "sottrarre", "riesci").rng;
  const q = a(s, "sottrarre");
  assert.equal(q.notizie.matteo_a_bordo, "verificata");
  assert.equal(q.notizie.matteo_donna, "smentita");
  // Nessuna voce del catalogo si sposta per una notizia falsa: il controllo 17 lo garantisce.
  assert.equal(controlla(amb, storia).filter((x) => x.controllo === "17").length, 0);
});

test("una convinzione chiude una scelta, e «Ci ripenso» la può togliere (§8.4–8.5)", () => {
  const p = in_("passerella", 6);
  p.notizie.serra_no_morti = "sentita";
  const chiusa = vista(g, p).scelte.find((s) => s.id === "serra")!;
  assert.equal(chiusa.disponibile, false);
  assert.equal(chiusa.chiusaDa, "convinzione");
  p.scena = "chiesa";
  const ripensa = vista(g, p).scelte.find((s) => s.id === "ripensa:grimani_nemici");
  assert.ok(ripensa, "in chiesa si può ripensare");
  let q = a(p, "ripensa:grimani_nemici");
  assert.equal(vista(g, q).sospeso?.tipo, "ripensa");
  q = a(q, "ripensa:lascia");
  assert.equal(q.convinzioni.grimani_nemici, undefined);
  q.scena = "passerella";
  q.ora = 6;
  assert.equal(vista(g, q).scelte.find((s) => s.id === "serra")!.disponibile, true);
});

test("mettere insieme due notizie ne dà una terza (§8.3)", () => {
  const p = in_("chiesa");
  p.notizie.carico_grimani = "sentita";
  p.notizie.casse_pesanti = "sentita";
  const q = a(p, "deduci:armi");
  assert.equal(q.notizie.grimani_armi, "sentita");
  assert.equal(q.ora, 1);
});

test("i tratti aprono vie, e la forza che manca dice le alternative (§6)", () => {
  const p = in_("passerella", 6);
  assert.ok(vista(g, p).scelte.find((s) => s.id === "portello")!.disponibile, "Minuto passa dal portello");
  delete p.tratti.minuto;
  assert.equal(vista(g, p).scelte.find((s) => s.id === "portello")!.disponibile, false);
  const l = in_("liberare", 20);
  const strappa = vista(g, l).scelte.find((s) => s.id === "strappa")!;
  assert.equal(strappa.disponibile, false);
  assert.match(strappa.richiede!, /robusto, oppure una leva/);
  l.cose.leva = 1;
  assert.equal(vista(g, l).scelte.find((s) => s.id === "strappa")!.disponibile, true);
  // Chi non sa nuotare non si butta in acqua.
  const al = in_("allarme", 20);
  assert.match(vista(g, al).scelte.find((s) => s.id === "tuffo")!.richiede!, /nuotare/);
});

test("un aiuto vale +1 e costa un favore (§30.3)", () => {
  const p = in_("gallo");
  const q = vista(g, p).scelte.find((s) => s.id === "ascolta_zeno")!.quadro!;
  assert.ok(q.riesci.righe.some((r) => r.parte === "aiuto"));
  assert.equal(q.riesci.bonus, 3);
  const r = a(semeCon("gallo", "ascolta_zeno", "riesci"), "ascolta_zeno");
  assert.equal(r.persone.zeno.dim.debt, 0);
});

test("una persona che si fida di te abbassa la soglia (§29)", () => {
  const p = in_("gallo");
  const q = vista(g, p).scelte.find((s) => s.id === "oste")!.quadro!;
  assert.ok(q.riesci.righe.some((r) => r.parte === "legame" && r.conta));
  assert.equal(q.riesci.soglia, 4);
  assert.ok(q.riesci.nonSiTira, "sotto Facile non si tira");
});

test("una luce accesa annulla il buio: niente scatto in più, e niente copertura (§11)", () => {
  const p = in_("archivio_notte", 18);
  const buio = vista(g, p).scelte.find((s) => s.id === "armadio")!.quadro!;
  assert.equal(buio.riesci.soglia, 8, "al buio il lucchetto è uno scatto più difficile");
  const acceso = a(p, "combina:accendi");
  assert.ok(acceso.cose.lanterna_accesa);
  const luce = vista(g, acceso).scelte.find((s) => s.id === "armadio")!.quadro!;
  assert.equal(luce.riesci.soglia, 6);
  assert.ok(luce.riesci.righe.some((r) => r.tipo === "nota" && /luce/.test(r.testo)));
});

// ---------------------------------------------------------------------------
// I compagni (§33)
// ---------------------------------------------------------------------------

function conLucia(scena: string, ora = 6): Partita {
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
  assert.equal(vista(g, p).stato.compagni[0].nome, "Lucia");
});

test("un compagno aiuta (+1) o agisce al posto tuo, con il suo livello, solo in ciò che sa fare", () => {
  const p = conLucia("passerella");
  const mentire = vista(g, p).scelte.find((s) => s.id === "mentire")!;
  const ids = (mentire.varianti ?? []).map((v) => v.id);
  assert.deepEqual(ids, ["mentire@aiuto:lucia", "mentire@fa:lucia"]);
  const aiuto = mentire.varianti![0].quadro!;
  assert.equal(aiuto.riesci.bonus, mentire.quadro!.riesci.bonus + 1);
  const lei = mentire.varianti![1].quadro!;
  assert.equal(lei.chi, "lucia");
  assert.match(lei.riesci.righe.find((r) => r.tipo === "livello")!.testo, /Lucia è Esperta in Mentire/);
  // Forzare non lo sa fare: niente varianti.
  const l = conLucia("liberare", 20);
  assert.equal(vista(g, l).scelte.find((s) => s.id === "forza")!.varianti, undefined);
});

test("con un compagno che sa nuotare, l'acqua si apre (§33)", () => {
  const al = conLucia("allarme", 20);
  assert.equal(vista(g, al).scelte.find((s) => s.id === "tuffo")!.disponibile, true);
});

test("se una prova fatta dal compagno va in rovescio, le ferite sono sue e il rancore sale", () => {
  for (let seme = 1; seme < 5000; seme++) {
    const p = conLucia("archivio", 18);
    // Allo scoperto: la guardia alla porta e la Traccia a 2.
    p.fatti.registro_preso = true;
    p.traccia.archivio = 2;
    p.rng = seme;
    if (seme === 1) assert.equal(vista(g, p).scelte.find((s) => s.id === "grondaia")!.varianti![1].quadro!.grado, 2);
    const r = agisci(g, p, "grondaia@fa:lucia");
    if (r.partita.scena !== "sorpreso") continue;
    assert.equal(r.partita.ferite.length, 0, "la caviglia storta non è tua");
    assert.equal(r.partita.compagni.lucia.ferite[0].nome, "una caviglia storta");
    assert.equal(r.partita.persone.lucia.dim.grudge, 1);
    return;
  }
  assert.fail("nessun rovescio");
});

test("un compagno con rancore 3 se ne va", () => {
  const p = conLucia("chiesa", 1);
  p.persone.lucia.dim.grudge = 2;
  const r = agisci(g, p, "dormi");
  assert.ok(r.partita.compagni.lucia, "rancore 2: resta");
  r.partita.persone.lucia.dim.grudge = 3;
  const s = agisci(g, r.partita, "dormi");
  assert.equal(s.partita.compagni.lucia, undefined);
  assert.ok(s.eventi.some((e) => /se ne va/.test(e.testo)));
});

// ---------------------------------------------------------------------------
// Le cose nei luoghi e i posti (§7.3)
// ---------------------------------------------------------------------------

const ids = (p: Partita) => vista(g, p).scelte.map((s) => s.id);

test("le cose stanno nei luoghi: la leva si vede solo con una luce (§7.3)", () => {
  const p = in_("dentro");
  assert.ok(ids(p).includes("prendi:bolla"));
  assert.ok(ids(p).includes("prendi:moschetto"));
  assert.equal(ids(p).includes("prendi:leva"), false, "al buio la leva non la vedi");
  const luce = a(p, "combina:accendi");
  assert.ok(ids(luce).includes("prendi:leva"));
  const presa = a(luce, "prendi:leva");
  assert.equal(presa.cose.leva, 1);
  assert.equal(ids(presa).includes("prendi:leva"), false, "presa, non è più lì");
  assert.equal(vista(g, presa).scelte.find((s) => s.id === "prendi:moschetto")!.costa, "occupa due posti");
});

test("i posti: chi è pieno sceglie che cosa lasciare, e ciò che lascia resta dove l'ha lasciato (§7.3)", () => {
  let p = in_("dentro");
  p.cose = { monete: 4, borsa: 1, lanterna_accesa: 1, olio: 1, casacca: 1, registro: 1 };
  assert.equal(capienza(g, p), 7, "quattro a mani vuote, tre con la borsa");
  assert.equal(occupati(g, p), 4, "le monete e la borsa non occupano posti");
  p = a(p, "prendi:moschetto");
  assert.equal(occupati(g, p), 6);
  const leva = vista(g, p).scelte.find((s) => s.id === "prendi:leva")!;
  assert.match(leva.costa!, /non hai posto/);
  p = a(p, "prendi:leva");
  const v = vista(g, p);
  assert.equal(v.sospeso?.tipo, "posto");
  assert.deepEqual(v.scelte.map((s) => s.id), ["posto:lascia:lanterna_accesa", "posto:lascia:olio", "posto:lascia:casacca", "posto:lascia:registro", "posto:lascia:moschetto", "posto:no"]);
  assert.throws(() => a(p, "strada:banchina"), /Prima decidi/);
  p = a(p, "posto:lascia:casacca");
  assert.equal(p.cose.leva, 1);
  assert.equal(p.cose.casacca, undefined);
  assert.equal(p.posate.dentro.casacca, 1);
  // Esci, torni due ore dopo: la casacca è ancora lì.
  p = a(p, "strada:banchina");
  p.scena = "dentro";
  assert.ok(ids(p).includes("prendi:casacca"));
});

test("una cosa che ti danno quando non hai posto resta a terra, lì dove sei (§7.3)", () => {
  const p = in_("archivio");
  p.cose = { borsa: 1, lanterna: 1, olio: 1, casacca: 1, leva: 1, moschetto: 1 };
  p.rng = semeCon("archivio", "sottrarre", "riesci").rng;
  const q = a(p, "sottrarre");
  assert.equal(q.scena, "registro");
  assert.equal(q.cose.registro, undefined);
  assert.equal(q.posate.registro.registro, 1);
  assert.ok(ids(q).includes("prendi:registro"));
});

test("riconoscere: chi non sa leggere porta un foglio pieno di timbri, e la guardia non lo ascolta (§7.3)", () => {
  let p = in_("dentro");
  delete p.tratti.sa_leggere;
  assert.equal(vista(g, p).scelte.find((s) => s.id === "prendi:bolla")!.testo, "Prendo un foglio pieno di timbri");
  p = a(p, "prendi:bolla");
  assert.equal(vista(g, p).stato.cose.find((c) => c.id === "bolla")!.nome, "Un foglio pieno di timbri");
  p.scena = "banchina";
  assert.equal(ids(p).includes("guardia"), false, "una bolla che non sai leggere non la porti alla guardia");
  p.tratti.sa_leggere = "";
  assert.ok(ids(p).includes("guardia"));
});

test("il moschetto aiuta a convincere l'ufficiale (+1), e si paga in posti e in esposizione", () => {
  const p = in_("guardia");
  const senza = vista(g, p).scelte.find((s) => s.id === "convinci")!.quadro!;
  p.cose.moschetto = 1;
  const con = vista(g, p).scelte.find((s) => s.id === "convinci")!.quadro!;
  assert.equal(con.riesci.bonus, senza.riesci.bonus + 1);
  assert.ok(con.riesci.righe.some((r) => r.parte === "cosa" && /moschetto/.test(r.testo)));
  assert.ok(con.costo.righe.some((r) => /qualcosa che non dovresti/.test(r.testo)));
  assert.equal(senza.costo.righe.some((r) => /qualcosa che non dovresti/.test(r.testo)), false);
});

test("la forza: una ferita grave al corpo toglie un posto, e la forza di prendere le cose pesanti (§7.3, §11.4)", () => {
  const s2: Storia = structuredClone(storia);
  s2.items.find((o) => o.id === "moschetto")!.heavy = { text: "serve forza: essere robusto", any: [{ trait: "robusto" }] };
  const g2 = prepara(amb, s2);
  const p = nuovaPartita(g2, 1);
  p.scena = "dentro";
  const chiusa = vista(g2, p).scelte.find((s) => s.id === "prendi:moschetto")!;
  assert.equal(chiusa.disponibile, false);
  assert.equal(chiusa.chiusaDa, "forza");
  p.tratti.robusto = "";
  assert.ok(forzaPer(g2, p, "moschetto").ok);
  p.ferite.push({ nome: "una coltellata al fianco", gravita: "serious", ambito: "corpo", ore: 0 });
  assert.match(forzaPer(g2, p, "moschetto").manca!, /coltellata/);
  assert.equal(capienza(g2, p), 6);
});

test("chi porta più di quanto può, dopo una ferita, deve lasciare qualcosa; un compagno porta per te", () => {
  let p = conLucia("banchina");
  p.cose = { borsa: 1, lanterna: 1, olio: 1, casacca: 1, leva: 1, moschetto: 1 };
  assert.equal(vista(g, p).sospeso, undefined, "sette posti su sette");
  p.ferite.push({ nome: "una coltellata al fianco", gravita: "serious", ambito: "corpo", ore: 0 });
  const v = vista(g, p);
  assert.equal(v.sospeso?.tipo, "posto");
  assert.ok(v.scelte.some((s) => s.id === "posto:dai:lucia:moschetto"));
  p = a(p, "posto:dai:lucia:moschetto");
  assert.equal(vista(g, p).sospeso, undefined);
  assert.equal(p.compagni.lucia.cose!.moschetto, 1);
  assert.deepEqual(vista(g, p).stato.compagni[0].cose, ["Un moschetto"]);
  // Le cose di Lucia contano come tue: il moschetto sposta ancora la soglia dell'ufficiale.
  p.scena = "guardia";
  p.cose.bolla = 1;
  assert.ok(vista(g, p).scelte.find((s) => s.id === "convinci")!.quadro!.riesci.righe.some((r) => /moschetto/.test(r.testo)));
  // Se Lucia se ne va, lascia qui quello che portava.
  p.persone.lucia.dim.grudge = 3;
  const r = agisci(g, p, "via");
  assert.equal(r.partita.compagni.lucia, undefined);
  assert.equal(r.partita.posate.banchina.moschetto, 1);
});

// ---------------------------------------------------------------------------
// Lo stato del mondo (§11.4)
// ---------------------------------------------------------------------------

test("il portone forzato resta forzato: di notte si rientra senza tirare, di giorno c'è una guardia (§11.4)", () => {
  const p = semeCon("archivio", "portone", "riesci", 18);
  const q = a(p, "portone");
  assert.equal(q.mondo.portone.valore, "forzato");
  q.scena = "archivio";
  assert.ok(ids(q).includes("rientra"));
  assert.equal(ids(q).includes("portone"), false);
  q.ora = 24;
  const chiedere = vista(g, q).scelte.find((s) => s.id === "chiedere")!.quadro!;
  assert.ok(chiedere.costo.righe.some((r) => /guardia/.test(r.testo)));
});

test("il porto in allarme per sei ore: la sorveglianza vale dappertutto, e il quadro dice perché (§11.4)", () => {
  const b = in_("passerella", 6);
  const ev: Evento[] = [];
  applica(g, b, storia.scenes.find((x) => x.id === "sorpreso")!.onEnter, ev);
  assert.equal(b.mondo.porto.valore, "allarme");
  const facchini = vista(g, b).scelte.find((x) => x.id === "facchini")!.quadro!;
  assert.ok(facchini.costo.righe.some((r) => r.testo.startsWith("il porto è in allarme: ")));
  assert.equal(vista(g, b).stato.mondo[0], "Il porto: in allarme, ancora sei ore");
  avanza(g, b, 6, ev);
  assert.equal(b.mondo.porto, undefined);
  assert.ok(ev.some((e) => e.tipo === "mondo" && e.testo === "Il porto: tranquillo."));
});

test("la nebbia si annuncia come una scadenza, e arriva solo all'aperto (§11.4)", () => {
  const p = in_("banchina", 14);
  assert.match(vista(g, p).stato.scadenze[1], /^La nebbia sale dal mare/);
  const ev: Evento[] = [];
  avanza(g, p, 1, ev);
  assert.equal(p.mondo.tempo.valore, "nebbia");
  assert.ok(haProprieta(g, p, "nebbia"));
  assert.match(vista(g, p).scena.testo, /La nebbia è salita dal mare/);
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
  const s2: Storia = structuredClone(storia);
  s2.states!.push({ id: "vento", name: "il vento", initial: "calmo", values: [{ id: "forte", name: "forte", add: ["tempesta"] }] });
  s2.scenes.find((x) => x.id === "dentro")!.items!.push({ item: "ascia" });
  const r = controlla(amb, s2).map((x) => x.testo);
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
  const v = vista(g, r);
  assert.ok(v.confronto?.finestra);
  assert.deepEqual(v.scelte.map((s) => s.tipo), ["finestra", "finestra"]);
  const fine = agisci(g, r, "fine:parla");
  assert.equal(fine.partita.scena, "bressan_parla");
  assert.equal(fine.eventi.some((e) => e.tipo === "tiro"), false);
});

test("nessuna morte senza avviso: senza difese possibili il colpo si subisce, e la posta lo dice", () => {
  const p = in_("stiva_teodoro", 20);
  p.ferite.push({ nome: "una gamba rotta", gravita: "serious", ambito: "corpo", ore: 0 });
  p.confronto = { scena: "stiva_teodoro", avversario: "teodoro", esposizione: 1, partenza: 0, ultimoGrado: 2, parlato: false, inDifesa: true };
  const v = vista(g, p);
  assert.deepEqual(v.scelte.filter((s) => s.disponibile).map((s) => s.id), ["subisci"]);
  assert.match(v.scelte.find((s) => s.id === "subisci")!.testo, /ferita mortale/);
});

test("il Quasi della difesa: il colpo di striscio declassa la ferita (§38)", () => {
  for (let seme = 1; seme < 3000; seme++) {
    const p = in_("stiva_teodoro", 20);
    p.rng = seme;
    p.protezioni = {};
    p.confronto = { scena: "stiva_teodoro", avversario: "teodoro", esposizione: 1, partenza: 0, ultimoGrado: 1, parlato: false, inDifesa: true };
    const r = agisci(g, p, "difesa:muoversi");
    if (!r.partita.quasi) continue;
    const dopo = a(r.partita, "quasi:ferita");
    assert.equal(dopo.ferite[0].gravita, "light", "in vista il coltello fa grave: di striscio, lieve");
    return;
  }
  assert.fail("nessun Quasi in difesa");
});

test("la stessa partita con lo stesso seme si rigioca identica (§48.3)", () => {
  const gioca = (seme: number) => {
    let p = nuovaPartita(g, seme);
    const scelte: string[] = [];
    for (let i = 0; i < 40 && !p.finita; i++) {
      const s = vista(g, p).scelte.find((x) => x.disponibile)!;
      scelte.push(`${p.scena}:${s.id}`);
      p = a(p, s.id);
    }
    return JSON.stringify({ p, scelte });
  };
  assert.equal(gioca(42), gioca(42));
});

test("simulazione: nessuna partita si blocca, nessun errore, nessun ciclo infinito", () => {
  for (const pol of ["casuale", "prudente", "temeraria", "sempre-tutto", "sempre-lascio"] as const) {
    const r = simula(g, pol, 120);
    assert.deepEqual(r.errori, [], pol);
    assert.deepEqual(r.bloccate, [], pol);
    assert.equal(r.esiti["troppo lunga"] ?? 0, 0, pol);
  }
});

test("il giocatore con un obiettivo: nessuna strada vince sempre, e chi gioca bene vince più di chi gioca a caso (§54.2)", () => {
  assert.ok(Number.isFinite(distanzeDallaVittoria(g).get(storia.start)!));
  const obiettivo = simula(g, "obiettivo", 200);
  const caso = simula(g, "casuale", 200);
  assert.deepEqual(obiettivo.errori, []);
  assert.deepEqual(obiettivo.bloccate, []);
  const v = (r: typeof caso) => (r.esiti.vittoria ?? 0) / r.partite;
  assert.ok(v(obiettivo) > v(caso), "giocare per vincere deve pagare");
  assert.ok(v(obiettivo) < 0.97, "se una strategia vince sempre, le scelte sono finte");
});

test("il bivio del magazzino sette: forzare la porta è in vista, il tetto e l'attesa sono al coperto", () => {
  const p = in_("magazzini", 4);
  p.notizie.carico_grimani = "sentita";
  const scelte = vista(g, p).scelte.flatMap((s) => [s, ...(s.varianti ?? [])]).filter((s) => s.disponibile);
  const b = bivio(g, p, scelte)!;
  assert.equal(b.verso, "dentro");
  assert.deepEqual(b.vista.map((s) => s.id), ["forza"]);
  assert.deepEqual(b.coperto.map((s) => s.id).sort(), ["aspetta", "tetto"]);
});

test("conviene essere in vista, a volte, e a volte al coperto (§54.2, criterio 4)", () => {
  const righe = riassumiBivi(g, rigiocaBivi(g, "temeraria", 300));
  assert.ok(righe.some((r) => r.conviene === "vista"), "nessun bivio in cui convenga essere in vista");
  assert.ok(righe.some((r) => r.conviene === "coperto"), "nessun bivio in cui convenga il coperto");
  assert.equal(simula(g, "prudente", 100).bivi.vista, 0, "il prudente, se c'è una strada al coperto, non è mai in vista");
});

test("il pericolo resta: la temeraria subisce un rovescio, una ferita o la morte in più di metà delle partite (§54.2, criterio 6)", () => {
  const r = simula(g, "temeraria", 200);
  assert.ok(r.colpite / r.partite > 0.5, `${r.colpite} partite su ${r.partite}`);
});

test("il librogame numera ogni scena e comincia dal paragrafo 1", () => {
  const md = libro(amb, storia);
  for (let i = 1; i <= storia.scenes.length; i++) assert.ok(md.includes(`### ${i}\n`), `manca il paragrafo ${i}`);
  assert.ok(md.indexOf("### 1\n") < md.indexOf("### 2\n"));
  assert.ok(md.includes("Tuo fratello Matteo non torna a casa"));
  assert.ok(md.includes("In pieno"));
  assert.ok(md.includes("Quasi"));
});

test("lasciare una cosa quando vuoi: resta nella scena, e si riprende", () => {
  let p = in_("banchina");
  p = a(p, "lascia:lanterna");
  assert.equal(p.cose.lanterna, undefined);
  assert.ok(ids(p).includes("prendi:lanterna"));
  p = a(p, "prendi:lanterna");
  assert.equal(p.cose.lanterna, 1);
  const c = in_("agguato");
  c.confronto = { scena: "agguato", avversario: "teodoro", esposizione: 0, partenza: 0, ultimoGrado: 0, parlato: false, inDifesa: false };
  assert.throws(() => a(c, "lascia:lanterna"), /confronto/);
});

test("una scena con delle cose è un luogo: le vie per tornarci non si esauriscono", () => {
  let p = in_("dentro");
  p = a(p, "strada:banchina");
  p.scena = "magazzini";
  p.notizie.carico_grimani = "sentita";
  for (const id of ["forza", "tetto", "aspetta"]) assert.ok(ids(p).includes(id), id);
});

// ---------------------------------------------------------------------------
// La mappa dei luoghi (§11.5)
// ---------------------------------------------------------------------------

test("la mappa: dalla banchina una strada per ogni luogo, un'ora ciascuna (§11.5)", () => {
  const p = in_("banchina");
  const strade = vista(g, p).scelte.filter((s) => s.id.startsWith("strada:"));
  assert.deepEqual(strade.map((s) => s.testo), [
    "Vado all'archivio della capitaneria (un'ora)",
    "Vado alla taverna del Gallo (un'ora)",
    "Vado ai magazzini (un'ora)",
    "Vado alla chiesa dei marinai (un'ora)",
  ]);
  assert.deepEqual(strade.map((s) => s.luogo), ["archivio", "gallo", "magazzini", "chiesa"]);
  const q = a(p, "strada:magazzini");
  assert.equal(q.scena, "magazzini", "si arriva nella scena d'ingresso");
  assert.equal(q.ora, 1);
});

test("la mappa: ci torni se ci sei già stato, e sulla nave non porta nessuna strada", () => {
  let p = in_("banchina");
  p = a(p, "strada:archivio");
  // La storia comincia sulla banchina: ci sei già stato.
  assert.equal(vista(g, p).scelte.find((s) => s.id === "strada:banchina")?.testo, "Torno sulla banchina (un'ora)");
  p = a(p, "strada:banchina");
  const testi = Object.fromEntries(vista(g, p).scelte.filter((s) => s.luogo).map((s) => [s.luogo, s.testo]));
  assert.equal(testi.archivio, "Torno all'archivio della capitaneria (un'ora)");
  assert.equal(testi.gallo, "Vado alla taverna del Gallo (un'ora)");
  assert.equal(testi.nave, undefined, "sulla Santa Rita si sale solo dalla passerella");
});

test("la mappa: le uscite non tolgono a un resoconto ciò che dà (§15.6)", () => {
  assert.deepEqual(ids(in_("registro")), ["strada:banchina"]);
  // Hai preso il registro e l'hai lasciato altrove: prenderlo di nuovo ti darebbe ancora il registro.
  const p = in_("archivio", 6);
  p.fatti.registro_preso = true;
  assert.ok(ids(p).includes("sottrarre"));
  p.cose.registro = 1;
  for (const n of ["matteo_a_bordo", "nome_capitano", "carico_grimani", "registro_riga"]) p.notizie[n] = "verificata";
  assert.equal(ids(p).includes("sottrarre"), false);
});

test("la mappa: una strada chiusa si vede con ciò che manca, oppure non si vede (§11.5)", () => {
  const a2: Ambientazione = structuredClone(amb);
  a2.routes![1] = { between: ["banchina", "gallo"], hours: 2, if: { period: "notte" }, requiresText: "che sia notte" };
  a2.routes![2] = { ...a2.routes![2], if: { fact: "mai" } };
  const g2 = prepara(a2, storia);
  const p = nuovaPartita(g2, 1);
  p.scena = "banchina";
  const gallo = vista(g2, p).scelte.find((s) => s.id === "strada:gallo")!;
  assert.equal(gallo.disponibile, false);
  assert.equal(gallo.richiede, "che sia notte");
  assert.equal(gallo.testo, "Vado alla taverna del Gallo (due ore)");
  assert.equal(vista(g2, p).scelte.some((s) => s.id === "strada:magazzini"), false, "chiusa e senza spiegazione: non si vede");
  p.ora = 18;
  assert.equal(vista(g2, p).scelte.find((s) => s.id === "strada:gallo")!.disponibile, true);
  assert.equal(agisci(g2, p, "strada:gallo").partita.ora, 20);
});

test("i controlli della mappa (§47, controlli 37–39)", () => {
  assert.equal(controlla(amb, storia).filter((x) => ["37", "38", "39"].includes(x.controllo)).length, 0, "la Santa Rita è in regola");
  const a2: Ambientazione = structuredClone(amb);
  a2.routes!.push({ between: ["banchina", "faro"], hours: 1 }, { between: ["gallo", "gallo"], hours: -1 }, { between: ["archivio", "banchina"], hours: 1 });
  const s2: Storia = structuredClone(storia);
  s2.scenes.find((s) => s.id === "registro_letto")!.entrance = true;
  s2.scenes.find((s) => s.id === "agguato")!.exits = true;
  s2.scenes.find((s) => s.id === "gallo")!.choices!.push({ id: "esci", text: "Torno sulla banchina (un'ora)", effects: [{ time: 1 }], goTo: "banchina" });
  const r = controlla(a2, s2);
  const di = (c: string) => r.filter((x) => x.controllo === c).map((x) => x.testo).join(" | ");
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

const presenti = (p: Partita) => vista(g, p).stato.presenti.map((x) => x.id);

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
  const s2: Storia = structuredClone(storia);
  const chiedere = s2.scenes.find((s) => s.id === "archivio")!.choices!.find((s) => s.id === "chiedere")!;
  delete chiedere.hideIfClosed;
  const g2 = prepara(amb, s2);
  assert.deepEqual(g2.scene.get("archivio")!.choices!.find((s) => s.id === "chiedere")!.requires, { here: "bressan" });
  const p = nuovaPartita(g2, 1);
  p.scena = "archivio";
  p.ora = 18;
  const v = vista(g2, p).scelte.find((s) => s.id === "chiedere")!;
  assert.equal(v.disponibile, false);
  assert.equal(v.richiede, "che ci sia Bressan (sempre, tranne la notte)");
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
  const s2: Storia = structuredClone(storia);
  s2.people.find((x) => x.id === "bressan")!.routine = [{ place: "gallo", if: { fact: "registro_preso" } }, { place: "archivio" }];
  assert.deepEqual(presenza(amb, s2, "bressan", "archivio"), { not: { fact: "registro_preso" } });
  assert.deepEqual(presenza(amb, s2, "bressan", "gallo"), { fact: "registro_preso" });
});

test("i controlli delle routine (§47, controlli 40 e 41)", () => {
  assert.equal(controlla(amb, storia).filter((x) => ["40", "41"].includes(x.controllo)).length, 0, "la Santa Rita è in regola");
  const s2: Storia = structuredClone(storia);
  s2.people.find((x) => x.id === "serra")!.routine = [{ place: "nave" }, { scene: "cabina" }, { place: "gallo", scene: "gallo" }, { place: "chiesa", periods: ["mezzanotte"] }];
  s2.scenes.find((s) => s.id === "gallo")!.choices!.push({ id: "bressan", text: "Saluto Bressan", requires: { here: "bressan" }, requiresText: "che ci sia Bressan", goTo: "gallo" });
  const r = controlla(amb, s2);
  const di = (c: string) => r.filter((x) => x.controllo === c).map((x) => x.testo).join(" | ");
  assert.match(di("40"), /non ha una scena d'ingresso/);
  assert.match(di("40"), /Scena inesistente: cabina/);
  assert.match(di("40"), /uno dei due/);
  assert.match(di("40"), /Momento inesistente: mezzanotte/);
  assert.match(di("41"), /non porta mai bressan/);
});

test("la mappa nel librogame: le strade sono scelte come le altre", () => {
  const md = libro(amb, storia);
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
  const scelte = vista(g, in_("guardia", 7)).scelte;
  assert.equal(scelte.find((s) => s.id === "consegna")!.snodo, true, "lasciare la bolla e aspettare non si disfa");
  assert.equal(scelte.find((s) => s.id === "convinci")!.snodo, undefined, "una prova che può fallire si ritenta");
  const md = libro(amb, storia);
  assert.ok(md.includes("Una scelta segnata *senza ritorno* non si disfa"));
  assert.ok(md.includes("*Ripiego, non si tira, senza ritorno:* Gli lascio la bolla"));
  assert.ok(md.includes("*Senza ritorno:* Lo accuso davanti a tutti di coprire Grimani"), "anche una fine del confronto può esserlo");
});

test("il ricordo nel quadro: chi ti vede prendere il registro lo dice a Bressan (§30.1)", () => {
  const persone = (p: Partita) => vista(g, p).scelte.find((s) => s.id === "sottrarre" || s.id === "armadio")!.quadro!.dopo.persone;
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
  const md = libro(amb, storia);
  assert.ok(md.includes("Bressan, se hai la parola chiave REGISTRO e la Traccia dell'archivio della capitaneria è almeno 1: fiducia −2, rancore +1"));
  assert.ok(md.includes("*Segna: la parola chiave REGISTRO; poi guarda se Bressan reagisce.*"));
});

// ---------------------------------------------------------------------------
// I dialoghi per argomenti e le bugie (§31)
// ---------------------------------------------------------------------------

/** Una partita nella scena, all'ora indicata, che sa già queste notizie. */
function sapendo(scena: string, ora: number, notizie: string[]): Partita {
  const p = in_(scena, ora);
  for (const n of notizie) p.notizie[n] = "sentita";
  return p;
}
const domande = (p: Partita) => vista(g, p).scelte.filter((s) => s.tipo === "chiedi").map((s) => s.testo);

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
  const r = agisci(g, p, "chiedi:zeno:grimani");
  assert.equal(r.partita.ora, 13, "una domanda non fa passare il tempo");
  const risposta = r.eventi.find((e) => e.tipo === "risposta")!;
  assert.match(risposta.testo, /Grimani paga bene/);
  assert.deepEqual(risposta.dati, { persona: "zeno", argomento: "grimani" });
  assert.deepEqual(domande(r.partita), ["Chiedo a Zeno della taglia"]);
  // Chi non sa niente di un argomento lo dice, una volta sola.
  const q = sapendo("gallo", 13, ["nostromo_conta"]);
  const n = agisci(g, q, "chiedi:zeno:nostromo");
  assert.match(n.eventi.find((e) => e.tipo === "risposta")!.testo, /Di questo non so niente/);
  assert.deepEqual(domande(n.partita), []);
});

test("le domande: chi non si fida dice meno; quando si fida, la domanda torna (§31)", () => {
  let p = sapendo("archivio", 7, ["carico_grimani"]);
  let r = agisci(g, p, "chiedi:bressan:grimani");
  assert.match(r.eventi.find((e) => e.tipo === "risposta")!.testo, /mercante rispettabile/);
  assert.equal(r.partita.notizie.casse_pesanti, undefined, "la risposta di chi non si fida non dà la notizia");
  p = r.partita;
  assert.deepEqual(domande(p), []);
  p.persone.bressan.dim.trust = 2;
  assert.deepEqual(domande(p), ["Chiedo a Bressan di Grimani"]);
  r = agisci(g, p, "chiedi:bressan:grimani");
  assert.ok(r.partita.notizie.casse_pesanti, "chi si fida dice di più, e la notizia si segna");
});

test("le bugie: chi ci crede, il quadro che lo dice, la scoperta e il nostromo che ti riconosce (§31, §30.5)", () => {
  const p = in_("passerella", 7);
  assert.deepEqual(vista(g, p).scelte.find((s) => s.id === "mentire")!.quadro!.dopo.persone, ["se riesci, il nostromo crederà che ti manda Grimani"]);
  const ev: Evento[] = [];
  applica(g, p, [{ lie: "mandato_da_grimani" }], ev);
  assert.equal(p.bugie.mandato_da_grimani, "creduta");
  assert.deepEqual(vista(g, p).stato.bugie, ["Il nostromo crede che ti manda Grimani"]);
  // Grimani viene avvertito: il nostromo scopre la bugia, con fiducia −1 e rancore +1.
  p.persone.nostromo.dim.trust = 1;
  const ev2: Evento[] = [];
  applica(g, p, [{ state: "santa_rita", value: "avvertita" }], ev2);
  reagisci(g, p, ev2);
  assert.equal(p.bugie.mandato_da_grimani, "scoperta");
  assert.ok(ev2.some((e) => e.testo === "Il nostromo ha scoperto che gli hai mentito."));
  assert.deepEqual(p.persone.nostromo.dim, { trust: 0, grudge: 1 });
  // Quando suona l'allarme, ti riconosce.
  p.scena = "allarme";
  assert.match(vista(g, p).scena.testo, /È quello che diceva di venire da Grimani/);
});

test("le domande e le bugie sul librogame (§31, §48.1)", () => {
  const md = libro(amb, storia);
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
  assert.equal(controlla(a2, s2).length, 0, "il clone è in regola come la Santa Rita");
  assert.ok(libro(a2, s2) === libro(amb, storia), "il libro del clone è identico");
});

test("il librogame di un'altra storia non porta con sé le parole della Santa Rita", () => {
  // Tolte dai dati le parole del porto, nel libro non può restarne nessuna: se ce n'è una, la scrive il generatore.
  const parole: Array<[RegExp, string]> = [[/Santa Rita/g, "Brina"], [/Grimani/g, "Ferri"], [/porto/gi, "base"], [/sono in tanti a guardare/g, "ci sono occhi dappertutto"]];
  const cambia = <T>(x: T): T => JSON.parse(parole.reduce((t, [re, a]) => t.replace(re, a), JSON.stringify(x)));
  const a2 = cambia(amb);
  const s2 = cambia(storia);
  const md = libro(a2, s2);
  for (const [re] of parole) assert.doesNotMatch(md, new RegExp(re.source, "i"));
  assert.ok(md.includes("*Qui ci sono occhi dappertutto.*"), "il paragrafo dice l'aggravante con le parole dell'ambientazione");
  assert.ok(md.includes("se il paragrafo dice «ci sono occhi dappertutto»"));
  assert.ok(md.includes("per esempio «Puoi chiedere di Matteo»"), "l'esempio di argomento viene dalla storia");
  // Il travestimento si perde solo dove una preparazione vale finché porti una cosa.
  assert.ok(md.includes("perdi il travestimento"));
  assert.ok(!libro({ ...a2, preparations: a2.preparations.filter((x) => x.duration !== "item") }, s2).includes("perdi il travestimento"));
});

test("i controlli delle domande e delle bugie: rimandi esistenti", () => {
  assert.equal(controlla(amb, storia).length, 0, "la Santa Rita è in regola");
  const s2: Storia = structuredClone(storia);
  s2.clues[0].topic = "nessuno";
  s2.people.find((x) => x.id === "zeno")!.answers!.push({ topic: "fantasma", text: "«Boh.»" });
  s2.lies!.push({ id: "orfana", person: "nessuno", text: "che piove", discovery: { lie: "inesistente" } });
  const testi = controlla(amb, s2).map((x) => `${x.dove}: ${x.testo}`).join(" | ");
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
  assert.deepEqual(validaSchema(amb, "ambientazione"), []);
  assert.deepEqual(validaSchema(storia, "storia"), []);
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
  const testi = validaSchema(s2, "storia").map((x) => `${x.dove} → ${x.testo}`);
  const c = (t: string) => assert.ok(testi.some((x) => x.includes(t)), `manca: ${t}\n${testi.join("\n")}`);
  c("scena «archivio», scelta «sottrarre», «check» → «soglia» non è una chiave che il motore conosca qui. «soglia» è il nome di prima, in italiano: adesso si scrive «threshold».");
  c("scelta «sottrarre», «check» → Manca «threshold»: la voce del catalogo delle difficoltà.");
  c("{\"facts\":\"x\"} non è un effetto che il motore conosca. Forse volevi «fact»?");
  c("«fatto» è il nome di prima, in italiano: adesso si scrive «fact».");
  c("notizia «salpa_alba», «truth» → «vera» è il valore di prima, in italiano: adesso si scrive «true».");
  c("scadenza «salpa», «boxes» → Deve essere un numero: c'è scritto \"otto\".");
  c("persona «bressan» → Manca «name».");
  // Con lo schema che non va, i controlli dicono soltanto quello.
  const r = controlla(amb, s2);
  assert.ok(r.length > 0 && r.every((x) => x.controllo === "schema"));
});

// ---------------------------------------------------------------------------
// I salvataggi con una versione (DA-FARE, §4)
// ---------------------------------------------------------------------------

test("i salvataggi: una partita salvata si riapre uguale", () => {
  let p = a(in_("banchina", 0), "facchini");
  const s = salvaPartita(g, p);
  assert.equal(s.formato, FORMATO);
  assert.equal(s.storia.id, "santa-rita");
  const r = apri(g, JSON.parse(JSON.stringify(s)));
  assert.deepEqual(r.avvisi, []);
  assert.deepEqual(r.partita, p);
});

test("i salvataggi: una partita del formato 1, nuda e con i nomi italiani, si apre", () => {
  const vecchia: any = structuredClone(in_("archivio", 7));
  delete vecchia.chiesti; delete vecchia.bugie; delete vecchia.visitati;
  vecchia.persone.bressan = { dim: { fiducia: 1, rancore: 2 }, livello: 1 };
  vecchia.ferite = [{ nome: "un taglio", gravita: "lieve", ambito: "mano", ore: 0 }];
  const r = apri(g, vecchia);
  assert.deepEqual(r.avvisi, [], "la storia è quella: niente da dire");
  assert.deepEqual(r.partita.persone.bressan.dim, { trust: 1, grudge: 2 });
  assert.equal(r.partita.ferite[0].gravita, "light");
  assert.deepEqual(r.partita.chiesti, {});
  assert.ok(vista(g, r.partita).scelte.length > 0);
});

test("i salvataggi: un'altra storia, o un gioco più nuovo, non si aprono, e si dice perché", () => {
  const s = salvaPartita(g, in_("banchina"));
  assert.throws(() => apri(g, { ...s, storia: { id: "villa-sul-lago", impronta: "x" } }), /un'altra storia \(«villa-sul-lago»\): qui si gioca «Il registro della Santa Rita»/);
  assert.throws(() => apri(g, { ...s, formato: FORMATO + 1 }), /versione più nuova del gioco/);
  assert.throws(() => apri(g, { a: 1 }), /Non è un salvataggio di ESPOSIZIONE/);
});

test("i salvataggi: dopo una correzione della storia la partita si ripara, e lo dice", () => {
  const p = in_("oste", 13);
  p.fatti.teodoro_cerca = true;
  p.fatti.registro_preso = true;
  const s = salvaPartita(g, p);
  // La storia corretta: la scena «oste» non c'è più, la parola chiave TAGLIA nemmeno, e c'è una persona nuova.
  const s2: Storia = structuredClone(storia);
  s2.scenes = s2.scenes.filter((x) => x.id !== "oste");
  s2.facts = s2.facts.filter((f) => f.id !== "teodoro_cerca");
  s2.people.push({ id: "mozzo", name: "Il mozzo", bond: { trust: 1 } });
  const g2 = prepara(amb, s2);
  const r = apri(g2, s);
  assert.equal(r.partita.scena, "gallo", "riparti dall'ingresso del luogo in cui eri");
  assert.equal(r.partita.fatti.teodoro_cerca, undefined);
  assert.equal(r.partita.fatti.registro_preso, true, "ciò che c'è ancora resta");
  assert.deepEqual(r.partita.persone.mozzo.dim, { trust: 1 });
  assert.match(r.avvisi.join(" | "), /La scena in cui avevi salvato non c'è più: riparti da «La taverna del Gallo»/);
  assert.match(r.avvisi.join(" | "), /è uscito ciò che non c'è più \(teodoro_cerca\)/);
  // Corretta, ma senza niente da riparare: lo dice lo stesso, una volta.
  const s3: Storia = structuredClone(storia);
  s3.clues[0].text += " ";
  assert.deepEqual(apri(prepara(amb, s3), salvaPartita(g, in_("banchina"))).avvisi, ["La storia è stata corretta da quando hai salvato: la partita continua da dove eri."]);
});
