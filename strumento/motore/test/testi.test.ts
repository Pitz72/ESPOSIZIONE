/**
 * I testi e le lingue (§48.5): ogni testo ha una chiave, la traduzione e la voce si legano a quella, e il
 * motore non dice una parola che non stia in src/lingue/.
 */

import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {
  act, audit, LANGUAGES, load, newGame, prepare, save, textsOf, translationFor, translationReport, view, wordsOf,
  type Event, type Frame, type Phrases, type Setting, type Story, type Translation, type View,
} from "../src/index.ts";

const leggi = (p: string) => JSON.parse(readFileSync(new URL(p, import.meta.url), "utf8"));
const amb: Setting = leggi("../dati/porto.ambientazione.json");
const storia: Story = leggi("../dati/santa-rita.storia.json");
const traduciTutto = (come: (testo: string, chiave: string) => string, language = "it"): Translation[] =>
  ([[amb, "setting"], [storia, "story"]] as const).map(([dati, part]) => ({
    of: dati.id, part, language, texts: Object.fromEntries([...textsOf(dati, part)].map(([k, source]) => [k, { source, text: come(source, k) }])),
  }));

/** Partite a caso: ogni vista e gli eventi che la seguono. */
function* partite(g: ReturnType<typeof prepare>, quante: number, passi = 90): Generator<{ v: View; events: Event[] }> {
  for (let seme = 1; seme <= quante; seme++) {
    let p = newGame(g, seme), n = seme * 7919;
    for (let i = 0; i < passi; i++) {
      const v = view(g, p);
      const aperte = v.choices.flatMap((s) => [s, ...(s.variants ?? [])]).filter((s) => s.available);
      if (!aperte.length) { yield { v, events: [] }; break; }
      n = (n * 1103515245 + 12345) % 2147483648;
      // Ogni tanto si lascia una cosa: anche quelle parole contano.
      const cosa = v.status.items[0];
      const id = i % 17 === 9 && cosa && !v.pending && !v.confrontation ? `drop:${cosa.id}` : aperte[(n >> 8) % aperte.length].id;
      const r = act(g, p, id);
      yield { v, events: r.events };
      p = r.game;
    }
  }
}

/** Tutto ciò che la vista e gli eventi danno da leggere a chi gioca. Gli id restano fuori. */
function* daLeggere(v: View, events: Event[]): Generator<[string, string | undefined]> {
  const quadro = function* (dove: string, f: Frame): Generator<[string, string | undefined]> {
    yield* ([["action", f.action], ["skill", f.skill], ["level", f.level], ["can", f.can.requiresText], ["threshold", f.odds.thresholdName], ["note", f.cost.note]] as const).map(([k, x]) => [`${dove}.${k}`, x] as [string, string | undefined]);
    for (const x of [...f.can.lines, ...f.odds.lines.flatMap((r) => [r.text, r.note]), ...f.cost.lines.flatMap((r) => [r.text, r.note])]) yield [`${dove}.righe`, x];
    const o = f.outcomes;
    for (const x of [o.full, o.success, ...o.almost, o.failure, o.stake, ...o.people]) yield [`${dove}.esiti`, x];
  };
  for (const k of ["title", "text", "place", "period"] as const) yield [`scene.${k}`, v.scene[k]];
  const s = v.status;
  for (const [k, x] of Object.entries(s)) if (Array.isArray(x)) for (const y of x) {
    if (typeof y === "string") yield [`status.${k}`, y];
    else for (const c of ["name", "text", "words", "state", "effectsText", "origin"]) yield [`status.${k}.${c}`, (y as unknown as Record<string, string>)[c]];
  }
  yield ["status.period", s.period];
  for (const x of s.companions) for (const y of [...x.skills, ...x.traits, ...x.wounds, ...x.items]) yield ["status.companions", y];
  if (v.confrontation) for (const k of ["opponent", "nature", "cover"] as const) yield [`confrontation.${k}`, v.confrontation[k]];
  if (v.pending) yield ["pending", v.pending.text];
  for (const c of v.choices.flatMap((x) => [x, ...(x.variants ?? [])])) {
    yield* ([["text", c.text], ["requiresText", c.requiresText], ["cost", c.cost]] as const).map(([k, x]) => [`${c.id}.${k}`, x] as [string, string | undefined]);
    if (c.frame) yield* quadro(c.id, c.frame);
  }
  for (const e of events) {
    yield [`evento ${e.kind}`, e.text];
    if (e.kind === "item") yield ["evento item, nome", e.data.name];
    if (e.kind === "roll") yield ["evento roll, azione", e.data.action];
    if (e.kind === "outcome") yield ["evento outcome, come", e.data.how];
  }
}

test("ogni testo ha una chiave, ricavata dagli id, e sono tutte diverse", () => {
  const T = new Map([...textsOf(amb, "setting"), ...textsOf(storia, "story")]);
  assert.equal(T.size, textsOf(amb, "setting").size + textsOf(storia, "story").size);
  for (const [k, atteso] of [
    ["story.scenes.archivio.choices.sottrarre.check.stake", storia.scenes.find((s) => s.id === "archivio")!.choices!.find((c) => c.id === "sottrarre")!.check!.stake],
    ["story.people.zeno.answers.grimani.text", storia.people.find((x) => x.id === "zeno")!.answers!.find((r) => r.topic === "grimani")!.text],
    ["story.clues.salpa_alba.text", storia.clues.find((x) => x.id === "salpa_alba")!.text],
    ["setting.repertoire.doganiere.text", amb.repertoire.find((x) => x.id === "doganiere")!.text],
    ["setting.strains.fatica.stages.3", amb.strains.find((x) => x.id === "fatica")!.stages[2]],
  ]) assert.equal(T.get(k), atteso, k);
  // Ogni stringa con uno spazio dentro è una frase: se non ha una chiave, il tipo del suo campo non è \`Words\`.
  const valori = new Set(T.values());
  const scorri = (x: unknown, dove: string): void => {
    if (typeof x === "string") assert.ok(!/ /.test(x) || valori.has(x), `${dove}: «${x}» non ha una chiave`);
    else if (x && typeof x === "object") for (const [k, y] of Object.entries(x)) scorri(y, `${dove}.${k}`);
  };
  scorri(amb, "ambientazione");
  scorri(storia, "storia");
});

test("nessuna parola scappa: in una lingua inventata non resta una lettera di italiano", () => {
  // I testi dell'autore diventano la loro chiave fra ⟦⟧; le frasi del motore perdono le parole e tengono ciò che ricevono.
  const inventa = (x: unknown): unknown =>
    typeof x === "string" ? "‹›"
      : typeof x === "function" ? (...args: unknown[]) => `‹${args.flat(3).map((a) => (typeof a === "string" && /[⟦‹]/.test(a) ? a : a && typeof a === "object" && "name" in a ? (a as { name: string }).name : "")).join("")}›`
      : x instanceof RegExp ? x
      : Object.fromEntries(Object.entries(x as object).map(([k, y]) => [k, inventa(y)]));
  const finte = inventa(LANGUAGES.it) as Phrases;
  const g = prepare(amb, storia, { texts: traduciTutto((_, k) => `⟦${k}⟧`), phrases: { ...finte, language: "xx" } });
  let letti = 0;
  for (const { v, events } of partite(g, 250)) for (const [dove, testo] of daLeggere(v, events)) {
    if (!testo) continue;
    letti++;
    const resto = testo.replace(/⟦[^⟧]*⟧/g, "");
    assert.ok(!/\p{L}/u.test(resto), `${dove}: «${testo}»`);
  }
  assert.ok(letti > 100_000, String(letti));
});

test("la vista e gli eventi dicono la chiave di ogni testo dell'autore", () => {
  const T = new Map([...textsOf(amb, "setting"), ...textsOf(storia, "story")]);
  const g = prepare(amb, storia);
  const viste = new Set<string>();
  const uguale = (k: string | undefined, testo: string, dove: string, dentro = false) => {
    if (!k) return;
    viste.add(k);
    assert.ok(T.has(k), `${dove}: chiave che non esiste: ${k}`);
    assert.ok(dentro ? testo.toLowerCase().includes(T.get(k)!.toLowerCase()) : testo === T.get(k), `${dove}: ${k} non è il testo di «${testo}»`);
  };
  for (const { v, events } of partite(g, 250)) {
    uguale(v.scene.titleKey, v.scene.title, "titolo");
    assert.equal(v.scene.textKeys.map((k) => T.get(k)).join("\n\n"), v.scene.text, "i pezzi della scena, nell'ordine");
    v.scene.textKeys.forEach((k) => viste.add(k));
    for (const c of v.choices) {
      // «Accendo la lanterna» può avere le ore in fondo: le aggiunge il motore.
      uguale(c.textKey, c.text, c.id, c.kind === "combine");
      if (c.kind === "go" && !c.place || c.kind === "check") assert.ok(c.textKey, `${c.id} non dice la chiave`);
      uguale(c.frame?.outcomes.stakeKey, c.frame?.outcomes.stake ?? "", `${c.id}, posta`);
    }
    for (const e of events) {
      uguale(e.textKey, e.text, `evento ${e.kind}`, true);
      if (["answer", "mishap", "clue", "text"].includes(e.kind) && !(e.kind === "answer" && e.data.answer === "dontKnow")) assert.ok(e.textKey, `${e.kind}: «${e.text}» non dice la chiave`);
    }
  }
  assert.ok(viste.size > 300, `chiavi viste: ${viste.size}`);
});

test("in inglese: le frasi del motore cambiano lingua e grammatica, e la partita è la stessa", () => {
  const en = prepare(amb, storia, { language: "en", texts: traduciTutto((t, k) => ({
    "setting.places.gallo.name": "The Rooster tavern", "setting.time.unit": "hour", "setting.time.plural": "hours", "story.people.zeno.name": "Zeno, the innkeeper", "story.topics.grimani.text": "about Grimani",
  })[k] ?? t, "en") });
  const it = prepare(amb, storia);
  assert.equal(wordsOf(en).grades[1], "in sight");
  assert.equal(wordsOf(it).grades[1], "in vista");
  let p = newGame(en, 3), q = newGame(it, 3);
  p = act(en, p, "via").game; q = act(it, q, "via").game;
  const strada = view(en, p).choices.find((c) => c.id === "route:gallo")!;
  assert.match(strada.text, /^I go .* \(one hour\)$/);
  const r = act(en, p, "route:gallo");
  assert.ok(r.events.some((e) => e.kind === "time" && /^One hour passes \(/.test(e.text)));
  // Le regole non cambiano con la lingua: stessi dadi, stessa memoria.
  assert.deepEqual(view(en, r.game).memory, view(it, act(it, q, "route:gallo").game).memory);
  // E una partita salvata in una lingua si riapre nell'altra senza avvisi: la storia è la stessa.
  assert.deepEqual(load(it, save(en, r.game)).notices, []);
  assert.throws(() => prepare(amb, storia, { language: "kl" }), /non ha le frasi in questa lingua: «kl»/);
  assert.throws(() => prepare(amb, storia, { texts: [{ of: "altra", part: "story", language: "en", texts: {} }] }), /traduzione è di «altra»/);
});

test("il file di una traduzione si aggiorna senza perdere il lavoro fatto", () => {
  const prima = translationFor(storia, "story", "en");
  assert.ok(Object.values(prima.texts).every((x) => x.text === ""));
  for (const x of Object.values(prima.texts)) x.text = `EN ${x.source}`;
  const s2: Story = structuredClone(storia);
  const chiesa = s2.scenes.find((s) => s.id === "chiesa")!.text as Array<{ text: string }>;
  const secondo = chiesa[1].text;
  chiesa.unshift({ text: "Un pezzo nuovo, in cima." }); // tutti gli altri scalano di un posto
  const facchini = s2.scenes.find((s) => s.id === "banchina")!.choices!.find((c) => c.id === "facchini")!;
  facchini.text = "Offro due monete ai facchini";
  // Già senza aggiornare il file, un pezzo spostato porta con sé la sua traduzione; uno cambiato torna alla lingua dell'autore.
  const g = prepare(amb, s2, { language: "en", texts: [prima] });
  assert.equal((g.storia.scenes.find((s) => s.id === "chiesa")!.text as Array<{ text: string }>)[2].text, `EN ${secondo}`);
  assert.equal(g.storia.scenes.find((s) => s.id === "banchina")!.choices!.find((c) => c.id === "facchini")!.text, "Offro due monete ai facchini");
  const dopo = translationFor(s2, "story", "en", prima);
  assert.deepEqual(dopo.texts["story.scenes.chiesa.text.3.text"], { source: secondo, text: `EN ${secondo}` });
  const daRivedere = dopo.texts["story.scenes.banchina.choices.facchini.text"];
  assert.equal(daRivedere.review, true);
  assert.ok(daRivedere.text.startsWith("EN Offro una moneta"), "la traduzione vecchia resta sotto gli occhi");
  const r = translationReport(s2, "story", dopo);
  assert.deepEqual([r.missing, r.review, r.unused], [["story.scenes.chiesa.text.1.text"], ["story.scenes.banchina.choices.facchini.text"], []]);
});

test("i controlli capiscono in che lingua è scritta la storia", () => {
  const nuota = (posta: string, language?: string) => {
    const s2: Story = { ...structuredClone(storia), ...(language ? { language } : {}) };
    s2.scenes.find((s) => s.id === "passerella")!.choices!.find((c) => c.id === "nuota")!.check!.stake = posta;
    return audit({ ...amb, ...(language ? { language } : {}) }, s2).filter((x) => x.rule === "4" && /passerella/.test(x.where)).length;
  };
  assert.deepEqual([nuota("Se va male: la vita."), nuota("If it goes wrong: your life."), nuota("If it goes wrong: your life.", "en")], [0, 1, 0]);
  assert.ok(audit(amb, { ...storia, language: "en" }).some((x) => x.rule === "lingua"));
});
