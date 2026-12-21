/**
 * I controlli del §47 del documento di design 3.0 (quarantuno), e quelli strutturali che servono
 * perché i dati si possano giocare: rimandi esistenti, scene raggiungibili, nessun
 * vicolo cieco. Ogni rilievo dice quale controllo viola e dove. Prima di tutti c'è lo schema
 * dei dati (src/schema.ts): se la forma non va, si dice soltanto quello.
 *
 * Si controlla la storia come la gioca il motore, con le scelte della mappa e le presenze
 * delle routine già al loro posto; i controlli della mappa (37–39) leggono invece ciò che
 * ha scritto l'autore.
 */

import type { Setting, Condition, Effect, Choice, Scene, Story, Text } from "./tipi.ts";
import { ingressi, stradeDa } from "./mappa.ts";
import { it } from "./lingue/it.ts";
import { LINGUE } from "./lingue/lingue.ts";
import { completa } from "./completa.ts";
import { presenza } from "./routine.ts";
import { condizioni } from "./condizioni.ts";
import { validateSchema } from "./schema.ts";
import { condizioniOvunque, effettiOvunque, idAmbigui, rimandiRotti } from "./rimandi.ts";
import { checkCanKill, uccide } from "./motore.ts";

export { condizioni };

export interface Finding {
  rule: string;
  isError: boolean;
  where: string;
  text: string;
}


/** Le condizioni che valgono «in positivo»: fuori da ogni `not`. */
function* positive(c: Condition | undefined): Generator<Condition> {
  if (!c) return;
  if ("not" in c) return;
  yield c;
  if ("all" in c) for (const x of c.all) yield* positive(x);
  if ("any" in c) for (const x of c.any) yield* positive(x);
}

function condizioniDelTesto(t: Text): Condition[] {
  return typeof t === "string" ? [] : t.flatMap((b) => (b.if ? [...condizioni(b.if)] : []));
}

function effettiDellaScena(s: Scene): Effect[] {
  const e: Effect[] = [...(s.onEnter ?? [])];
  for (const c of s.choices ?? []) {
    e.push(...(c.effects ?? []));
    const p = c.check;
    if (!p) continue;
    e.push(...(p.success.effects ?? []), ...(p.failure.effects ?? []), ...(p.reversal?.effects ?? []), ...(p.price?.effects ?? []), ...(p.bonus?.effects ?? []));
    if (p.half && !("fallback" in p.half)) e.push(...(p.half.effects ?? []));
    e.push({ clue: p.failure.clue });
  }
  if (s.confrontation) {
    e.push(...s.confrontation.leave.effects, ...(s.confrontation.talk?.success.effects ?? []));
    for (const f of s.confrontation.endings) e.push(...(f.effects ?? []));
  }
  return e;
}

/** Tutte le prove della storia. */
function prove(storia: Story) {
  return storia.scenes.flatMap((s) => (s.choices ?? []).flatMap((c) => (c.check ? [c.check] : [])));
}

function destinazioni(s: Scene): string[] {
  const d: string[] = [];
  for (const c of s.choices ?? []) {
    if (c.goTo) d.push(c.goTo);
    const p = c.check;
    if (p) {
      d.push(p.success.goTo, p.failure.goTo);
      if (p.reversal) d.push(p.reversal.goTo);
      if (p.half && !("fallback" in p.half)) d.push(p.half.goTo);
    }
  }
  if (s.confrontation) {
    d.push(s.confrontation.leave.goTo, ...s.confrontation.endings.map((f) => f.goTo));
    if (s.confrontation.talk) d.push(s.confrontation.talk.success.goTo);
    if (s.confrontation.ifCaught) d.push(s.confrontation.ifCaught);
  }
  return d;
}

/**
 * Se in ogni situazione almeno una scelta che si può rifare è aperta: perché niente la chiude, o perché le
 * scelte si danno il cambio («se hai la chiave…», «se non ce l'hai…»). Si provano tutte le combinazioni di ciò
 * che le condizioni nominano; se sono troppe, non si dice niente.
 */
function sempreAperta(scelte: Choice[]): boolean {
  const vie = scelte.filter((c) => !c.onceOnly && !c.check?.oneShot).map((c) => c.requires);
  if (vie.some((c) => !c)) return true;
  const atomi = new Map<string, number>();
  const nome = (c: Condition) => JSON.stringify("notFact" in c ? { fact: c.notFact } : c);
  const raccogli = (c: Condition): void => {
    if ("all" in c) c.all.forEach(raccogli);
    else if ("any" in c) c.any.forEach(raccogli);
    else if ("not" in c) raccogli(c.not);
    else if (!atomi.has(nome(c))) atomi.set(nome(c), atomi.size);
  };
  for (const c of vie) raccogli(c!);
  if (atomi.size > 14) return true;
  const vale = (c: Condition, caso: number): boolean => {
    if ("all" in c) return c.all.every((x) => vale(x, caso));
    if ("any" in c) return c.any.some((x) => vale(x, caso));
    if ("not" in c) return !vale(c.not, caso);
    const si = !!(caso & (1 << atomi.get(nome(c))!));
    return "notFact" in c ? !si : si;
  };
  for (let caso = 0; caso < 1 << atomi.size; caso++) if (!vie.some((c) => vale(c!, caso))) return false;
  return true;
}

export function audit(amb: Setting, grezza: Story): Finding[] {
  // Prima lo schema: se la forma dei dati non è quella che il motore legge, gli altri controlli non hanno senso.
  const forma = [...validateSchema(amb, "ambientazione"), ...validateSchema(grezza, "storia")];
  if (forma.length) return forma.map((x) => ({ rule: "schema", isError: true, where: x.dove, text: x.testo }));
  const storia = completa(amb, grezza);
  const r: Finding[] = [];
  const err = (controllo: string, dove: string, testo: string) => r.push({ rule: controllo, isError: true, where: dove, text: testo });
  const avviso = (controllo: string, dove: string, testo: string) => r.push({ rule: controllo, isError: false, where: dove, text: testo });

  // La lingua in cui la storia è scritta: due controlli leggono le parole, e le devono capire (§48.5).
  const lingua = grezza.language ?? "it";
  if (!LINGUE[lingua]) avviso("lingua", "storia", `Il motore non ha le sue frasi in «${lingua}»: servono in src/lingue/${lingua}.ts.`);
  if ((amb.language ?? "it") !== lingua) avviso("lingua", "storia", "L'ambientazione e la storia sono scritte in due lingue diverse: chi gioca le leggerebbe mescolate.");

  const ambiti = new Set(amb.domains.map((a) => a.id));
  const capacita = new Map(amb.skills.map((c) => [c.id, c]));
  const catalogo = new Map(amb.catalog.map((s) => [s.id, s]));
  const luoghi = new Set(amb.places.map((l) => l.id));
  const proprieta = new Map(amb.properties.map((p) => [p.id, p]));
  const tratti = new Map(amb.traits.map((t) => [t.id, t]));
  const notizie = new Map(storia.clues.map((n) => [n.id, n]));
  const cose = new Map(storia.items.map((c) => [c.id, c]));
  const persone = new Set(storia.people.map((x) => x.id));
  const scene = new Map(storia.scenes.map((s) => [s.id, s]));
  const stati = new Map((storia.states ?? []).map((s) => [s.id, s]));
  const statiCambiati = new Set<string>();
  const bugie = new Set((storia.lies ?? []).map((b) => b.id));
  const bugieDette = new Set<string>();

  // I rimandi a ciò che non esiste, dovunque stiano, e gli id che il motore non distingue (src/rimandi.ts).
  for (const x of rimandiRotti(amb, grezza)) err("rimandi", x.dove, x.testo);
  for (const x of idAmbigui(amb, grezza)) err("id", x.dove, x.testo);
  const tutteCondizioni = condizioniOvunque(amb, grezza), tuttiEffetti = effettiOvunque(amb, grezza);
  for (const { valore: x, dove } of tutteCondizioni) {
    if (!("here" in x)) continue;
    const pe = storia.people.find((k) => k.id === x.here);
    if (pe && !pe.routine?.length && !pe.companion) err("40", dove, `${x.here} non ha una routine e non viaggia con te: «qui» non vale mai.`);
  }
  for (const { valore: e, dove } of tuttiEffetti) {
    if ("verify" in e && notizie.get(e.verify)?.truth === "false") err("18", dove, `Una notizia falsa non si verifica: ${e.verify}.`);
    if ("state" in e) statiCambiati.add(e.state);
    if ("lie" in e) bugieDette.add(e.lie);
  }

  // Chi legge i tratti (controllo 8).
  const trattiLetti = new Set<string>();
  const leggiTratti = (c: Condition | undefined) => {
    for (const x of condizioni(c)) {
      if ("trait" in x) trattiLetti.add(x.trait);
      if ("companionTrait" in x) trattiLetti.add(x.companionTrait);
    }
  };

  // --- L'ambientazione ------------------------------------------------------
  if (amb.domains.length < 3 || amb.domains.length > 5) err("scheda 3", "ambiti", `Gli ambiti devono essere da 3 a 5: sono ${amb.domains.length}.`);
  if (amb.skills.length < 8 || amb.skills.length > 14) err("scheda 4", "capacità", `Le capacità devono essere da 8 a 14: sono ${amb.skills.length}.`);
  for (const a of ambiti) {
    const n = amb.skills.filter((c) => c.domain === a).length;
    if (n < 2) err("scheda 4", `ambito ${a}`, `Ogni ambito deve avere almeno due capacità: ${a} ne ha ${n}.`);
  }
  // Controllo 12
  const zero = amb.skills.filter((c) => c.base === 0).length;
  const due = amb.skills.filter((c) => c.base === 2).length;
  if (zero * 2 < amb.skills.length) err("12", "capacità", `Almeno metà delle capacità deve avere partenza 0: sono ${zero} su ${amb.skills.length}.`);
  if (due > 2) err("12", "capacità", `Al massimo due capacità possono avere partenza 2: sono ${due}.`);
  for (const c of amb.skills) {
    if (c.floor > c.base) err("12", `capacità ${c.id}`, "Il Fondo è più alto della partenza.");
    if (!ambiti.has(c.domain)) err("scheda 4", `capacità ${c.id}`, `Ambito inesistente: ${c.domain}.`);
  }
  // Controllo 14: valori −1, 0, +1, e ogni valore con la sua frase.
  const valoriOk = (v: number | undefined) => v === undefined || v === -1 || v === 0 || v === 1;
  for (const p of amb.properties) {
    for (const [a, v] of Object.entries(p.values)) {
      if (!ambiti.has(a)) err("rimandi", `proprietà ${p.id}`, `Ambito inesistente: ${a}.`);
      if (!valoriOk(v)) err("14", `proprietà ${p.id}`, `Il valore per ${a} deve essere −1, 0 o +1.`);
      else if (v !== 0 && !p.reasons[a]) err("quadro", `proprietà ${p.id}`, `Manca la frase del quadro per ${a}.`);
    }
    for (const s of p.shifts ?? []) leggiTratti(s.if);
    for (const s of p.needs ?? []) leggiTratti(s.if);
    leggiTratti(p.cancelledBy?.if);
    // L'ambiente che logora (§11.4) dice quale logorio, e ogni quante ore.
    if (p.drains) {
      if (!amb.strains.some((l) => l.id === p.drains!.strain)) err("35", `proprietà ${p.id}`, `Logorio inesistente: ${p.drains.strain}.`);
      if (!(p.drains.everyHours >= 1)) err("35", `proprietà ${p.id}`, "Un ambiente che logora sale ogni tante ore: almeno una.");
    }
  }
  for (const l of [...amb.places, ...amb.periods]) {
    const dove = "zone" in l ? `luogo ${l.id}` : `momento ${l.id}`;
    for (const id of l.properties) if (!proprieta.has(id)) err("rimandi", dove, `Proprietà inesistente: ${id}.`);
    for (const riga of l.lines ?? []) if (!valoriOk(riga.value)) err("14", dove, `Il valore della riga «${riga.text}» deve essere −1, 0 o +1.`);
  }
  // Controllo 13: ogni luogo, in almeno un momento, ha un ambito a −1.
  for (const l of amb.places) {
    const buono = amb.periods.some((m) => {
      const ids = new Set(l.properties);
      for (const id of m.properties) if (!(l.suspends ?? []).some((s) => s.property === id && (!s.period || s.period === m.id))) ids.add(id);
      return [...ambiti].some((a) => {
        let v = 0;
        for (const id of ids) v += proprieta.get(id)?.values[a] ?? 0;
        for (const riga of [...(l.lines ?? []), ...(m.lines ?? [])]) if (riga.domain === a) v += riga.value;
        return v < 0;
      });
    });
    if (!buono) err("13", `luogo ${l.id}`, "In nessun momento un ambito vale −1: il luogo non è buono per niente.");
  }
  if (amb.aggravators.length < 3 || amb.aggravators.length > 5) err("scheda 9", "aggravanti", "Le aggravanti devono essere da 3 a 5.");
  for (const a of amb.aggravators) leggiTratti(a.when);
  // Controllo 16: una cosa è un attrezzo oppure una preparazione (§7.2), e non aiuta due volte la stessa prova.
  for (const o of storia.items) {
    if (!o.tool) continue;
    if (amb.preparations.some((p) => p.duration === "item" && p.item === o.id)) err("16", `cosa ${o.id}`, "È un attrezzo e anche una preparazione: nella stessa prova aiuterebbe la riuscita e abbasserebbe il costo.");
    for (const v of amb.catalog) {
      const serve = o.tool.kinds?.some((k) => v.kinds?.includes(k)) || prove(storia).some((c) => c.threshold === v.id && o.tool!.skills?.includes(c.skill));
      if (serve && (v.shifts ?? []).some((s) => s.steps < 0 && [...positive(s.if)].some((x) => "item" in x && x.item === o.id))) err("16", `cosa ${o.id}`, `Aiuta due volte la stessa prova: come attrezzo e come scatto della voce ${v.id}.`);
    }
  }
  if (amb.preparations.length < 3 || amb.preparations.length > 6) err("scheda 10", "preparazioni", "Le preparazioni devono essere da 3 a 6.");
  // Il catalogo (controlli 9 e 17)
  for (const v of amb.catalog) {
    for (const s of v.shifts ?? []) {
      leggiTratti(s.if);
      for (const x of condizioni(s.if)) if ("clue" in x && notizie.get(x.clue)?.truth === "false") err("17", `catalogo ${v.id}`, `Una notizia falsa sposta la soglia: ${x.clue}.`);
    }
    if (v.needs) {
      for (const c of v.needs.any) leggiTratti(c);
      const delCorpo = v.needs.any.some((c) => "trait" in c && tratti.get(c.trait)?.bodily);
      if (delCorpo && v.needs.any.length < 2) err("9", `catalogo ${v.id}`, "Un tratto del corpo che manca chiude la via senza alternativa.");
    }
  }
  // Controllo 7
  const rimedi = new Set<string>();
  for (const l of amb.strains) {
    if (!l.remedy) err("7", `logorio ${l.id}`, "Manca il rimedio.");
    if (rimedi.has(l.remedy)) err("7", `logorio ${l.id}`, "Lo stesso rimedio cura due logorii.");
    rimedi.add(l.remedy);
  }
  // Controllo 20
  for (const s of amb.moods) {
    if (!s.fades.hours && !s.fades.inQuietPlace && !s.fades.onFirstFailure) err("20", `stato d'animo ${s.id}`, "Non dice come passa.");
    for (const x of s.shifts ?? []) leggiTratti(x.if);
  }
  // Controllo 6
  for (const a of amb.weapons) {
    if (!ambiti.has(a.hits)) err("6", `arma ${a.id}`, "La ferita non dice quale ambito impedisce.");
    if (a.scar) trattiLetti.add(a.scar);
  }
  // Controlli 25 e movente
  for (const a of amb.opponents) {
    if (!a.motive.wants || !a.motive.stopsIf) err("25", `avversario ${a.id}`, "Il movente è incompleto.");
    if (!a.danger.weapon && !a.danger.social) err("25", `avversario ${a.id}`, "Manca il pericolo.");
    if (a.danger.weapon && !a.defenseThreshold) err("25", `avversario ${a.id}`, "Un avversario armato deve dire quanto è difficile difendersi.");
    if (a.person && !persone.has(a.person)) err("rimandi", `avversario ${a.id}`, `Persona inesistente: ${a.person}.`);
    const ambitiDeboli = new Set(a.weakPoints.map((p) => capacita.get(p.skill)?.domain));
    if (a.weakPoints.length < 2 || ambitiDeboli.size < 2) err("25", `avversario ${a.id}`, "Servono almeno due punti deboli con capacità di ambiti diversi.");
    for (const p of a.weakPoints) {
      if (!capacita.has(p.skill)) err("rimandi", `avversario ${a.id}`, `Capacità inesistente: ${p.skill}.`);
      if (!catalogo.has(p.threshold)) err("15", `avversario ${a.id}`, `Soglia non in catalogo: ${p.threshold}.`);
    }
  }
  // I posti (§7.3)
  if (amb.slots) {
    if (!(amb.slots.emptyHanded >= 1)) err("scheda 11", "posti", "A mani vuote si porta almeno una cosa.");
    if (amb.slots.wound && !ambiti.has(amb.slots.wound.domain)) err("rimandi", "posti", `Ambito inesistente: ${amb.slots.wound.domain}.`);
  }
  // Controllo 37: la mappa (§11.5). Ogni strada collega due luoghi diversi che esistono, una volta sola, in ore intere.
  const coppie = new Set<string>();
  for (const [i, st] of (amb.routes ?? []).entries()) {
    const dove = `strada ${st.between?.join("–") ?? i + 1}`;
    if (!Array.isArray(st.between) || st.between.length !== 2) {
      err("37", `strada ${i + 1}`, "Una strada collega due luoghi: scrivili in «tra».");
      continue;
    }
    for (const l of st.between) if (!luoghi.has(l)) err("37", dove, `Luogo inesistente: ${l}.`);
    if (st.between[0] === st.between[1]) err("37", dove, "Una strada collega due luoghi diversi.");
    if (!Number.isInteger(st.hours) || st.hours < 0) err("37", dove, "Le ore di una strada sono un numero intero, zero o più.");
    const k = [...st.between].sort().join("|");
    if (coppie.has(k)) err("37", dove, "Due strade collegano gli stessi due luoghi.");
    coppie.add(k);
    if (st.requiresText && !st.if) avviso("37", dove, "Dice che cosa richiede, ma niente la chiude.");
  }
  for (const z of new Set(amb.places.map((l) => l.zone))) {
    if (!amb.repertoire.some((v) => v.zone === z && !v.goTo && !v.when && v.kind !== "price")) avviso("repertorio", `zona ${z}`, "Nessuna complicazione sempre disponibile per il Non riesci in vista.");
  }

  // --- La storia ------------------------------------------------------------
  if (storia.setting !== amb.id) err("rimandi", "storia", `La storia chiede l'ambientazione ${storia.setting}.`);
  if (!scene.has(storia.start)) err("rimandi", "storia", `Scena iniziale inesistente: ${storia.start}.`);
  if (!scene.has(storia.death)) err("rimandi", "storia", `Scena della morte inesistente: ${storia.death}.`);
  if (!amb.periods.some((m) => m.id === storia.startPeriod)) err("rimandi", "storia", "Momento iniziale inesistente.");
  // Con zero ore il tempo si ferma, o gira all'infinito.
  for (const m of amb.periods) if (!Number.isInteger(m.hours) || m.hours < 1) err("tempo", `momento ${m.id}`, "Un momento dura almeno un'ora, in ore intere.");
  for (const s of storia.deadlines) if (!(s.everyHours >= 1) || !(s.boxes >= 1)) err("tempo", `scadenza ${s.id}`, "Una scadenza ha almeno una casella, e avanza ogni tante ore: almeno una.");
  for (const s of storia.deadlines) {
    if (!s.onExpiry && !s.effects?.length) err("34", `scadenza ${s.id}`, "Una scadenza dice che cosa succede quando è piena: una scena, o degli effetti.");
    if (s.onExpiry && !scene.has(s.onExpiry)) err("rimandi", `scadenza ${s.id}`, `Scena inesistente: ${s.onExpiry}.`);
  }
  // Gli stati del mondo (§11.4): valori, proprietà e luoghi esistenti, righe da −1 a +1, durate positive.
  for (const st of storia.states ?? []) {
    const dove = `stato ${st.id}`;
    const valori = new Set(st.values.map((v) => v.id));
    if (!valori.has(st.initial)) err("33", dove, `Il valore iniziale non c'è: ${st.initial}.`);
    if (st.values.length < 2) err("33", dove, "Uno stato che ha un solo valore non cambia mai.");
    for (const l of st.where?.places ?? []) if (!luoghi.has(l)) err("rimandi", dove, `Luogo inesistente: ${l}.`);
    if (st.where?.outdoors && !amb.places.some((l) => l.outdoors)) avviso("33", dove, "Vale all'aperto, ma nessun luogo è all'aperto.");
    for (const v of st.values) {
      for (const id of [...(v.add ?? []), ...(v.remove ?? [])]) if (!proprieta.has(id)) err("rimandi", dove, `Proprietà inesistente: ${id}.`);
      for (const riga of v.lines ?? []) {
        if (!valoriOk(riga.value)) err("33", dove, `Il valore della riga «${riga.text}» deve essere −1, 0 o +1.`);
        if (!ambiti.has(riga.domain)) err("rimandi", dove, `Ambito inesistente: ${riga.domain}.`);
      }
      if (v.lasts !== undefined && !(v.lasts >= 1)) err("33", dove, `Il valore ${v.id} dura almeno un'ora.`);
      if (v.then && !valori.has(v.then)) err("rimandi", dove, `Valore inesistente: ${v.then}.`);
    }
  }
  // Le cose (§7.3): condizioni per la forza e per riconoscerle, posti non negativi.
  for (const c of storia.items) {
    const dove = `cosa ${c.id}`;
    if ((c.slots ?? 0) < 0 || (c.holds ?? 0) < 0) err("31", dove, "I posti non sono mai negativi.");
    if (!amb.slots && (c.slots !== undefined || c.holds)) avviso("31", dove, "L'ambientazione non conta i posti: questo numero non serve.");
  }
  for (const v of amb.repertoire) if (v.goTo && !scene.has(v.goTo)) err("rimandi", `repertorio ${v.id}`, `Scena inesistente: ${v.goTo}.`);
  for (const t of storia.protagonist.traits) if (!tratti.has(t)) err("rimandi", "personaggio", `Tratto inesistente: ${t}.`);
  for (const c of storia.protagonist.beliefs) if (!storia.beliefs.some((k) => k.id === c)) err("rimandi", "personaggio", `Convinzione inesistente: ${c}.`);
  for (const c of Object.keys(storia.protagonist.items)) if (!cose.has(c)) err("rimandi", "personaggio", `Cosa inesistente: ${c}.`);

  // Controllo 18: ogni notizia falsa si può smentire.
  const verificate = new Set<string>();
  for (const s of storia.scenes) for (const e of effettiDellaScena(s)) if ("verify" in e) verificate.add(e.verify);
  for (const n of storia.clues) {
    if (n.truth === "false" && !(n.disprovedBy ?? []).length) err("18", `notizia ${n.id}`, "Una notizia falsa deve dire da che cosa è smentita.");
    for (const x of n.disprovedBy ?? []) {
      if (!notizie.has(x)) err("rimandi", `notizia ${n.id}`, `Notizia inesistente: ${x}.`);
      else if (notizie.get(x)!.truth === "false") err("18", `notizia ${n.id}`, `È smentita da un'altra notizia falsa: ${x}.`);
    }
    if (n.truth !== "false" && (n.disprovedBy ?? []).length) err("18", `notizia ${n.id}`, "Una notizia vera non può essere smentita.");
  }
  // Controllo 19: ogni convinzione dichiara che cosa la mette in dubbio.
  for (const c of storia.beliefs) {
    if (!Array.isArray(c.doubtedBy)) err("19", `convinzione ${c.id}`, "Non dichiara che cosa la mette in dubbio.");
    for (const x of c.doubtedBy ?? []) if (!notizie.has(x)) err("rimandi", `convinzione ${c.id}`, `Notizia inesistente: ${x}.`);
  }
  for (const d of storia.deductions) {
    for (const x of [...d.from, d.clue]) if (!notizie.has(x)) err("rimandi", `deduzione ${d.id}`, `Notizia inesistente: ${x}.`);
    if (notizie.get(d.clue)?.truth === "false") err("17", `deduzione ${d.id}`, "Una deduzione non dà una notizia falsa.");
  }
  for (const c of storia.combinations) for (const x of [...c.from, c.item]) if (!cose.has(x)) err("rimandi", `combinazione ${c.id}`, `Cosa inesistente: ${x}.`);
  // I compagni (§33): da due a quattro capacità, uno o due tratti.
  for (const pers of storia.people) {
    const c = pers.companion;
    if (!c) continue;
    const n = Object.keys(c.skills).length;
    if (n < 2 || n > 4) err("33", `persona ${pers.id}`, `Un compagno ha da due a quattro capacità: ne ha ${n}.`);
    if (c.traits.length < 1 || c.traits.length > 2) err("33", `persona ${pers.id}`, `Un compagno ha uno o due tratti: ne ha ${c.traits.length}.`);
    for (const k of Object.keys(c.skills)) if (!capacita.has(k)) err("rimandi", `persona ${pers.id}`, `Capacità inesistente: ${k}.`);
    for (const t of c.traits) {
      if (!tratti.has(t)) err("rimandi", `persona ${pers.id}`, `Tratto inesistente: ${t}.`);
      trattiLetti.add(t);
    }
  }
  // Controllo 21: chi può tradire lo dichiara.
  for (const pers of storia.people) {
    const avv = amb.opponents.find((a) => a.person === pers.id);
    if (pers.canBetray && avv && avv.motive.keepsWord) err("21", `persona ${pers.id}`, "Può tradire, ma il suo movente dice che mantiene la parola.");
  }

  const scritte = { fatti: new Set<string>(), notizie: new Set<string>() };
  const lette = { fatti: new Set<string>(), notizie: new Set<string>() };
  const notizieNonRiesci = new Set<string>();
  const leggi = (c: Condition) => {
    if ("fact" in c) lette.fatti.add(c.fact);
    if ("notFact" in c) lette.fatti.add(c.notFact);
    if ("clue" in c) lette.notizie.add(c.clue);
    if ("notClue" in c) lette.notizie.add(c.notClue);
  };
  const leggiTutto = (c: Condition | undefined) => {
    for (const x of condizioni(c)) leggi(x);
    leggiTratti(c);
  };
  for (const v of amb.repertoire) leggiTutto(v.when);
  for (const a of amb.opponents) for (const p of a.weakPoints) leggiTutto(p.requires);
  for (const l of amb.places) for (const st of l.states ?? []) leggiTutto(st.if);
  for (const st of amb.routes ?? []) leggiTutto(st.if);
  for (const pers of storia.people) for (const v of pers.routine ?? []) leggiTutto(v.if);
  for (const v of amb.catalog) for (const s of v.shifts ?? []) leggiTutto(s.if);
  for (const s of storia.deadlines) leggiTutto(s.unless);
  for (const pers of storia.people) for (const re of pers.reactions ?? []) leggiTutto(re.if);
  for (const c of storia.items) for (const x of [...(c.heavy?.any ?? []), ...(c.recognize?.any ?? [])]) leggiTutto(x);
  for (const d of storia.deductions) for (const x of d.from) lette.notizie.add(x);
  for (const c of storia.beliefs) for (const x of c.doubtedBy) lette.notizie.add(x);
  for (const n of storia.clues) for (const x of [...(n.disprovedBy ?? []), ...(n.conflictsWith ?? [])]) lette.notizie.add(x);
  // Una notizia con un argomento serve a chiedere (§31.1): è letta.
  for (const n of storia.clues) if (n.topic) lette.notizie.add(n.id);
  for (const t of storia.protagonist.traits) if (tratti.get(t)?.shifts?.length) trattiLetti.add(t);

  for (const s of storia.scenes) {
    const dove = `scena ${s.id}`;
    if (!luoghi.has(s.place)) err("rimandi", dove, `Luogo inesistente: ${s.place}.`);
    for (const d of destinazioni(s)) if (!scene.has(d)) err("rimandi", dove, `Rimanda a una scena inesistente: ${d}.`);
    for (const c of condizioniDelTesto(s.text)) {
      leggi(c);
      leggiTratti(c);
    }
    const effetti = effettiDellaScena(s);
    for (const e of effetti) {
      if ("fact" in e) scritte.fatti.add(e.fact);
      if ("clue" in e) scritte.notizie.add(e.clue);
      if ("verify" in e) scritte.notizie.add(e.verify);
      if ("trait" in e) trattiLetti.add(e.trait);
      if ("removeTrait" in e) trattiLetti.add(e.removeTrait);
    }
    if (!s.ending && (s.choices ?? []).length === 0 && !s.confrontation) err("vicolo cieco", dove, "Una scena senza scelte e senza finale.");
    for (const c of s.items ?? []) {
      if (!cose.has(c.item)) err("rimandi", dove, `Cosa inesistente: ${c.item}.`);
      if (c.count !== undefined && !(c.count >= 1)) err("31", dove, `Una cosa del luogo c'è almeno una volta: ${c.item}.`);
      leggiTutto(c.hidden?.if);
      if (s.ending) avviso("finale", dove, "Una cosa in una scena finale: non la prenderà nessuno.");
    }

    const scelte = s.choices ?? [];
    const prove = scelte.filter((c) => c.check);
    for (const c of scelte) {
      const qui = `${dove}, scelta ${c.id}`;
      leggiTutto(c.requires);
      if (c.requires && !c.hideIfClosed && !c.requiresText) avviso("14.3", qui, "Una scelta chiusa si mostra: scrivi che cosa richiede.");
      // Controllo 29
      if (lingua === "it" && /^[A-ZÀ-Ú]?[a-zà-ú']+(are|ere|ire|arsi|ersi|irsi|arti|erti|irti)\b/.test(c.text)) avviso("29", qui, `La scelta sembra all'infinito: «${c.text}». Si scrive in prima persona.`);
      // Controllo 9: un tratto del corpo che chiude la via, e l'ostacolo senza ripiego.
      const delCorpo = [...positive(c.requires)].some((x) => "trait" in x && tratti.get(x.trait)?.bodily);
      if (delCorpo && !scelte.some((x) => x.fallback)) err("9", qui, "Un tratto del corpo chiude questa via, e l'ostacolo non ha un ripiego.");
      const p = c.check;
      // Controllo 4: senza un tiro non c'è una posta che avvisi, quindi una scelta senza prova non può uccidere.
      if (!p && (uccide(c.effects) || (c.goTo && uccide(scene.get(c.goTo)?.onEnter)))) err("4", qui, "Questa scelta può uccidere senza una prova, e niente lo dice prima.");
      if (!p && !c.goTo && !c.effects?.length) avviso("scelta vuota", qui, "Non porta da nessuna parte e non cambia niente.");
      if (!p) continue;
      if (!capacita.has(p.skill)) err("rimandi", qui, `Capacità inesistente: ${p.skill}.`);
      const voce = catalogo.get(p.threshold);
      if (!voce) err("15", qui, `Soglia non in catalogo: ${p.threshold}.`);
      // Controllo 15: al massimo uno scatto per parte, anche per l'autore.
      if ((p.shifts ?? []).filter((x) => x.steps < 0).length > 1 || (p.shifts ?? []).filter((x) => x.steps > 0).length > 1) avviso("15", qui, "Più di uno scatto per parte: le righe in più non conteranno.");
      if (p.person && !persone.has(p.person)) err("rimandi", qui, `Persona inesistente: ${p.person}.`);
      if (p.helper && !persone.has(p.helper)) err("rimandi", qui, `Persona inesistente: ${p.helper}.`);
      // Controllo 10
      if (!p.failure.clue) err("10", qui, "Manca la notizia del Non riesci.");
      else {
        notizieNonRiesci.add(p.failure.clue);
        if (!notizie.has(p.failure.clue)) err("rimandi", qui, `Notizia inesistente: ${p.failure.clue}.`);
      }
      // Controllo 11: una prova che può essere allo scoperto ha un rovescio. Lo sono tutte, salvo il Fondo e le tabelle: lo chiediamo sempre.
      if (!p.reversal) err("11", qui, "Manca il rovescio.");
      // Controllo 4: una prova che può uccidere lo dice nella posta.
      const mortale = checkCanKill(p, (id) => scene.get(id));
      if (mortale && !(LINGUE[lingua] ?? it).deadlyWords.test(p.stake)) err("4", qui, "Questa prova può uccidere, e la posta non lo dice.");
      if (!p.stake) err("4", qui, "Manca la posta.");
      // Controllo 28: al coperto il dado non può rovinarti; in vista il peggio è una complicazione.
      if (scene.get(p.failure.goTo)?.ending) err("28", qui, "Un Non riesci al coperto o in vista porta a un finale: solo il rovescio può chiudere la storia.");
      if ((p.failure.effects ?? []).some((x) => "wound" in x)) err("28", qui, "Un Non riesci al coperto o in vista produce una ferita.");
      // La metà presa da un ripiego che esiste.
      if (p.half && "fallback" in p.half && !scelte.some((x) => x.id === (p.half as { fallback: string }).fallback && x.fallback)) err("rimandi", qui, "La metà rimanda a un ripiego che non c'è.");
      if (voce?.needs) for (const x of voce.needs.any) leggiTratti(x);
    }
    // Una scena in cui ogni scelta può chiudersi, o si fa una volta sola, può lasciare chi gioca senza niente da fare.
    if (!s.ending && !s.confrontation && scelte.length > 0 && !sempreAperta(scelte)) avviso("vicolo cieco", dove, "Ogni scelta di questa scena può chiudersi, o si fa una volta sola: se succede a tutte insieme, chi gioca resta fermo. Lasciane una sempre aperta.");
    if (prove.length > 0) {
      // Controllo 1
      if (!scelte.some((c) => c.fallback && !c.check)) err("1", dove, "L'ostacolo non ha un ripiego.");
      // Controllo 2
      // Le strade della mappa portano via dall'ostacolo, non lo superano: non contano come vie.
      const vie = scelte.filter((c) => !c.route);
      for (const c of prove) if (c.check!.oneShot && vie.length < 2) err("2", `${dove}, scelta ${c.id}`, "Una prova da una volta sola è l'unica via.");
      // Controllo 26
      for (let i = 0; i < prove.length; i++)
        for (let j = i + 1; j < prove.length; j++) {
          const a = prove[i].check!, b = prove[j].check!;
          const ca = capacita.get(a.skill), cb = capacita.get(b.skill);
          if (a.skill !== b.skill && ca && cb && ca.domain === cb.domain && ca.base === cb.base && ca.floor === cb.floor && a.threshold === b.threshold && a.success.goTo === b.success.goTo && a.failure.goTo === b.failure.goTo)
            avviso("26", dove, `Le vie ${prove[i].id} e ${prove[j].id} differiscono solo per la capacità.`);
        }
    }
    // Controllo 22: le scelte che danno qualcosa si esauriscono, a meno che non siano «sempre».
    for (const c of scelte) if (c.always && !c.fallback && !(c.effects ?? []).some((e) => "remedy" in e || "heal" in e)) avviso("22", `${dove}, scelta ${c.id}`, "Segnata come sempre disponibile: è voluto?");
    if (s.confrontation) {
      const conf = s.confrontation;
      const avv = amb.opponents.find((a) => a.id === conf.opponent);
      if (!avv) err("rimandi", dove, `Avversario inesistente: ${conf.opponent}.`);
      // Controllo 3: l'andarsene c'è per costruzione; qui si controlla che costi.
      if (conf.leave.effects.length === 0) avviso("3", dove, "Andarsene non costa niente: un ripiego deve costare.");
      if (avv?.danger.social && !conf.ifCaught) err("rimandi", dove, "Il pericolo sociale non dice dove porta.");
      if (conf.endings.length === 0) err("32", dove, "La finestra non offre nessuna fine.");
      leggiTutto(conf.talk?.requires);
      // Controllo 5: chi tende un agguato comincia in posizione migliore di chi gioca (§38).
      if (s.tags?.includes("agguato") && avv?.cover === 2) err("5", dove, "Chi tende l'agguato parte allo scoperto: la finestra è già aperta per chi gioca, e non è un agguato.");
    }
    // Controllo 5: un agguato può ferire, ma la prima decisione è di chi gioca (§38).
    if ((s.tags?.includes("agguato") || amb.repertoire.some((v) => v.goTo === s.id && uccide(v.effects))) && (uccide(s.onEnter) || amb.repertoire.some((v) => v.goTo === s.id && uccide(v.effects)))) err("5", dove, "L'agguato può uccidere prima della prima decisione di chi gioca.");
    if (s.ending && (s.choices ?? []).length > 0) avviso("finale", dove, "Una scena finale con delle scelte: le scelte non verranno mostrate.");
  }
  // Controllo 38: un ingresso per luogo, al massimo; l'ingresso e le scene con le uscite non sono confronti né finali.
  const ingresso = ingressi(grezza);
  const conIngresso = (l: string) => stradeDa(amb, l).filter((x) => ingresso.has(x.verso));
  for (const s of grezza.scenes) {
    const dove = `scena ${s.id}`;
    if (s.entrance && ingresso.get(s.place) !== s.id) err("38", dove, `Il luogo ${s.place} ha già una scena d'ingresso: ${ingresso.get(s.place)}.`);
    if ((s.entrance || s.exits) && (s.confrontation || s.ending)) err("38", dove, `${s.confrontation ? "Un confronto" : "Un finale"} non può essere un ingresso, né avere le uscite della mappa.`);
    if (s.entrance && !stradeDa(amb, s.place).length) avviso("38", dove, "È l'ingresso di un luogo a cui non arriva nessuna strada.");
    if (s.exits && !s.entrance && !conIngresso(s.place).length) avviso("38", dove, "Ha le uscite, ma dal suo luogo nessuna strada porta a un luogo con una scena d'ingresso.");
  }
  // Controllo 39, avviso: una scelta scritta a mano che rifà una strada della mappa.
  for (const s of grezza.scenes) {
    if (!(s.entrance || s.exits)) continue;
    for (const c of s.choices ?? []) {
      if (c.check || c.requires || !c.goTo) continue;
      const doppia = conIngresso(s.place).find((x) => ingresso.get(x.verso) === c.goTo && !x.strada.if);
      const l = doppia && amb.places.find((x) => x.id === doppia.verso);
      if (l) avviso("39", `scena ${s.id}, scelta ${c.id}`, `La mappa offre già questa strada: «${it.goTo(l)}». Si può togliere.`);
    }
  }
  // Controllo 40: ogni voce di una routine porta in un luogo con una scena d'ingresso, o in una scena, che esistono, in momenti che esistono.
  const momenti = new Set(amb.periods.map((m) => m.id));
  for (const pers of storia.people) {
    for (const [i, v] of (pers.routine ?? []).entries()) {
      const dove = `persona ${pers.id}, routine ${i + 1}`;
      if (!!v.place === !!v.scene) err("40", dove, "Una voce della routine dice un luogo oppure una scena: uno dei due.");
      if (v.place && !luoghi.has(v.place)) err("40", dove, `Luogo inesistente: ${v.place}.`);
      else if (v.place && !ingresso.has(v.place)) err("40", dove, `Il luogo ${v.place} non ha una scena d'ingresso: scrivi la scena.`);
      if (v.scene && !scene.has(v.scene)) err("40", dove, `Scena inesistente: ${v.scene}.`);
      for (const m of v.periods ?? []) if (!momenti.has(m)) err("40", dove, `Momento inesistente: ${m}.`);
      if (v.periods && !v.periods.length) err("40", dove, "Una voce senza momenti non vale mai: togli «momenti», se vale sempre.");
    }
  }
  // Controllo 41, avviso: una presenza chiesta dove la routine non porta mai la persona. Vale anche per le prove fatte con lei.
  for (const s of storia.scenes) {
    const chieste = new Set<string>();
    const raccogli = (c: Condition | undefined) => {
      for (const x of condizioni(c)) if ("here" in x) chieste.add(x.here);
    };
    condizioniDelTesto(s.text).forEach(raccogli);
    for (const c of s.choices ?? []) raccogli(c.requires);
    for (const c of s.items ?? []) raccogli(c.hidden?.if);
    raccogli(s.confrontation?.talk?.requires);
    for (const x of chieste) {
      const pe = storia.people.find((k) => k.id === x);
      if (pe?.routine?.length && !pe.companion && presenza(amb, storia, x, s.id) === false) avviso("41", `scena ${s.id}`, `La routine non porta mai ${x} in questa scena: ciò che chiede che ci sia non si apre mai.`);
    }
  }
  // Le domande per argomento e le bugie (§31).
  const argomenti = new Set((storia.topics ?? []).map((a) => a.id));
  for (const n of storia.clues) if (n.topic && !argomenti.has(n.topic)) err("rimandi", `notizia ${n.id}`, `Argomento inesistente: ${n.topic}.`);
  for (const a of storia.topics ?? []) {
    if (!storia.clues.some((n) => n.topic === a.id)) avviso("argomenti", `argomento ${a.id}`, "Nessuna notizia lo nomina: non lo si chiede mai.");
    if (a.person && !persone.has(a.person)) err("rimandi", `argomento ${a.id}`, `Persona inesistente: ${a.person}.`);
  }
  for (const pers of storia.people) {
    const dove = `persona ${pers.id}`;
    if (pers.answers?.length && !pers.routine?.length && !pers.companion) avviso("argomenti", dove, "Ha delle risposte, ma non ha una routine e non viaggia con te: non le si chiede mai niente.");
    for (const r of pers.answers ?? []) {
      if (!argomenti.has(r.topic)) err("rimandi", dove, `Argomento inesistente: ${r.topic}.`);
      leggiTutto(r.if);
      const eff = [...(r.effects ?? []), ...(r.guarded?.effects ?? [])];
      for (const e of eff) {
        if ("fact" in e) scritte.fatti.add(e.fact);
        if ("clue" in e) scritte.notizie.add(e.clue);
        if ("verify" in e) scritte.notizie.add(e.verify);
      }
    }
  }
  for (const b of storia.lies ?? []) {
    const dove = `bugia ${b.id}`;
    if (!persone.has(b.person)) err("rimandi", dove, `Persona inesistente: ${b.person}.`);
    leggiTutto(b.discovery);
    if (!bugieDette.has(b.id)) avviso("bugie", dove, "Nessuna scena la fa dire: non la crederà mai nessuno.");
  }
  // Controllo 8
  for (const t of amb.traits) if (!trattiLetti.has(t.id)) avviso("8", `tratto ${t.id}`, "Nessuna scena, voce del catalogo o proprietà lo legge.");
  // Controllo 23
  for (const f of scritte.fatti) if (!lette.fatti.has(f)) avviso("23", `fatto ${f}`, "Viene scritto ma nessuna scena lo legge.");
  for (const k of scritte.notizie) if (!lette.notizie.has(k) && !notizieNonRiesci.has(k)) avviso("23", `notizia ${k}`, "Viene scritta ma nessuna scena la legge.");
  // E al contrario: un fatto che si legge e che niente scrive chiude una via per sempre.
  const scrittiOvunque = new Set(tuttiEffetti.flatMap(({ valore: e }) => ("fact" in e ? [e.fact] : [])));
  for (const f of lette.fatti) if (!scrittiOvunque.has(f)) avviso("23", `fatto ${f}`, "Una condizione lo legge, ma niente lo scrive mai.");
  for (const k of storia.clues) if (!scritte.notizie.has(k.id) && !storia.deductions.some((d) => d.clue === k.id)) avviso("23", `notizia ${k.id}`, "È dichiarata ma nessuna scena la dà.");
  // Controllo 27
  if (storia.deadlines.length === 0 && !amb.strains.some((l) => l.everyHours > 0)) err("27", "storia", "Nessuna pressione: restare al coperto sarebbe gratis.");
  // Uno stato del mondo che niente cambia è una riga morta.
  for (const st of storia.states ?? []) if (!statiCambiati.has(st.id)) avviso("36", `stato ${st.id}`, "Nessuna scena, scadenza o imprevisto lo cambia.");
  // Il personaggio parte con cose che può portare.
  if (amb.slots) {
    const porta = Object.entries(storia.protagonist.items).reduce((n, [id, q]) => {
      const c = cose.get(id);
      return n + (q > 0 ? c?.slots ?? (c?.holds || c?.properties?.includes("piccola") ? 0 : c?.properties?.includes("ingombrante") ? 2 : 1) : 0);
    }, 0);
    const posti = amb.slots.emptyHanded + Object.keys(storia.protagonist.items).reduce((n, id) => n + (cose.get(id)?.holds ?? 0), 0);
    if (porta > posti) err("32", "personaggio", `Parte con ${porta} posti occupati, e ne ha ${posti}.`);
  }

  // Raggiungibilità
  const viste = new Set<string>([storia.start, storia.death, ...storia.deadlines.flatMap((s) => (s.onExpiry ? [s.onExpiry] : [])), ...amb.repertoire.flatMap((v) => (v.goTo ? [v.goTo] : []))]);
  const coda = [...viste];
  while (coda.length) {
    const s = scene.get(coda.pop()!);
    if (!s) continue;
    for (const d of destinazioni(s)) if (!viste.has(d)) {
      viste.add(d);
      coda.push(d);
    }
  }
  for (const s of storia.scenes) if (!viste.has(s.id)) avviso("raggiungibilità", `scena ${s.id}`, "Nessuna scelta porta qui.");
  if (!storia.scenes.some((s) => s.ending)) err("finale", "storia", "La storia non ha nessun finale.");
  return r;
}

export type { Choice as Scelta };
