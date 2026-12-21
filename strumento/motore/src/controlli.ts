/**
 * I controlli del §47 del documento di design 3.0 (quarantuno), e quelli strutturali che servono
 * perché i dati si possano giocare: rimandi esistenti, scene raggiungibili, nessun
 * vicolo cieco. Ogni rilievo dice quale controllo viola e dove.
 *
 * Si controlla la storia come la gioca il motore, con le scelte della mappa e le presenze
 * delle routine già al loro posto; i controlli della mappa (37–39) leggono invece ciò che
 * ha scritto l'autore.
 */

import type { Ambientazione, Condizione, Effetto, Scelta, Scena, Storia, Testo } from "./tipi.ts";
import { andarci, ingressi, stradeDa } from "./mappa.ts";
import { completa } from "./completa.ts";
import { presenza } from "./routine.ts";

export interface Rilievo {
  controllo: string;
  grave: boolean;
  dove: string;
  testo: string;
}

/** Una condizione e tutte quelle che contiene, anche dentro «tutte», «una» e «non». */
export function* condizioni(c: Condizione | undefined): Generator<Condizione> {
  if (!c) return;
  yield c;
  if ("tutte" in c) for (const x of c.tutte) yield* condizioni(x);
  if ("una" in c) for (const x of c.una) yield* condizioni(x);
  if ("non" in c) yield* condizioni(c.non);
}

/** Le condizioni che valgono «in positivo»: fuori da ogni `non`. */
function* positive(c: Condizione | undefined): Generator<Condizione> {
  if (!c) return;
  if ("non" in c) return;
  yield c;
  if ("tutte" in c) for (const x of c.tutte) yield* positive(x);
  if ("una" in c) for (const x of c.una) yield* positive(x);
}

function condizioniDelTesto(t: Testo): Condizione[] {
  return typeof t === "string" ? [] : t.flatMap((b) => (b.se ? [...condizioni(b.se)] : []));
}

function effettiDellaScena(s: Scena): Effetto[] {
  const e: Effetto[] = [...(s.entrando ?? [])];
  for (const c of s.scelte ?? []) {
    e.push(...(c.effetti ?? []));
    const p = c.prova;
    if (!p) continue;
    e.push(...(p.riesci.effetti ?? []), ...(p.nonRiesci.effetti ?? []), ...(p.rovescio?.effetti ?? []), ...(p.prezzo?.effetti ?? []), ...(p.dono?.effetti ?? []));
    if (p.meta && !("ripiego" in p.meta)) e.push(...(p.meta.effetti ?? []));
    e.push({ notizia: p.nonRiesci.notizia });
  }
  if (s.confronto) {
    e.push(...s.confronto.andarsene.effetti, ...(s.confronto.parlare?.riesci.effetti ?? []));
    for (const f of s.confronto.fini) e.push(...(f.effetti ?? []));
  }
  return e;
}

function destinazioni(s: Scena): string[] {
  const d: string[] = [];
  for (const c of s.scelte ?? []) {
    if (c.vai) d.push(c.vai);
    const p = c.prova;
    if (p) {
      d.push(p.riesci.vai, p.nonRiesci.vai);
      if (p.rovescio) d.push(p.rovescio.vai);
      if (p.meta && !("ripiego" in p.meta)) d.push(p.meta.vai);
    }
  }
  if (s.confronto) {
    d.push(s.confronto.andarsene.vai, ...s.confronto.fini.map((f) => f.vai));
    if (s.confronto.parlare) d.push(s.confronto.parlare.riesci.vai);
    if (s.confronto.seTiPrende) d.push(s.confronto.seTiPrende);
  }
  return d;
}

export function controlla(amb: Ambientazione, grezza: Storia): Rilievo[] {
  const storia = completa(amb, grezza);
  const r: Rilievo[] = [];
  const err = (controllo: string, dove: string, testo: string) => r.push({ controllo, grave: true, dove, testo });
  const avviso = (controllo: string, dove: string, testo: string) => r.push({ controllo, grave: false, dove, testo });

  const ambiti = new Set(amb.ambiti.map((a) => a.id));
  const capacita = new Map(amb.capacita.map((c) => [c.id, c]));
  const catalogo = new Map(amb.catalogo.map((s) => [s.id, s]));
  const luoghi = new Set(amb.luoghi.map((l) => l.id));
  const proprieta = new Map(amb.proprieta.map((p) => [p.id, p]));
  const tratti = new Map(amb.tratti.map((t) => [t.id, t]));
  const notizie = new Map(storia.notizie.map((n) => [n.id, n]));
  const cose = new Map(storia.cose.map((c) => [c.id, c]));
  const persone = new Set(storia.persone.map((x) => x.id));
  const scene = new Map(storia.scene.map((s) => [s.id, s]));
  const stati = new Map((storia.stati ?? []).map((s) => [s.id, s]));
  const statiCambiati = new Set<string>();
  const bugie = new Set((storia.bugie ?? []).map((b) => b.id));
  const bugieDette = new Set<string>();

  // Un rimando a un tratto, una notizia, una cosa, una persona che non esistono.
  const rimandi = (c: Condizione | undefined, dove: string) => {
    for (const x of condizioni(c)) {
      if ("tratto" in x && !tratti.has(x.tratto)) err("rimandi", dove, `Tratto inesistente: ${x.tratto}.`);
      if ("notizia" in x && !notizie.has(x.notizia)) err("rimandi", dove, `Notizia inesistente: ${x.notizia}.`);
      if ("nonNotizia" in x && !notizie.has(x.nonNotizia)) err("rimandi", dove, `Notizia inesistente: ${x.nonNotizia}.`);
      if ("cosa" in x && !cose.has(x.cosa)) err("rimandi", dove, `Cosa inesistente: ${x.cosa}.`);
      if ("persona" in x && !persone.has(x.persona)) err("rimandi", dove, `Persona inesistente: ${x.persona}.`);
      if ("convinzione" in x && !storia.convinzioni.some((k) => k.id === x.convinzione)) err("rimandi", dove, `Convinzione inesistente: ${x.convinzione}.`);
      if ("compagno" in x && !storia.persone.find((k) => k.id === x.compagno)?.compagno) err("rimandi", dove, `Non è un compagno: ${x.compagno}.`);
      if ("qui" in x) {
        const pe = storia.persone.find((k) => k.id === x.qui);
        if (!pe) err("rimandi", dove, `Persona inesistente: ${x.qui}.`);
        else if (!pe.routine?.length && !pe.compagno) err("40", dove, `${x.qui} non ha una routine e non viaggia con te: «qui» non vale mai.`);
      }
      if ("trattoCompagno" in x && !tratti.has(x.trattoCompagno)) err("rimandi", dove, `Tratto inesistente: ${x.trattoCompagno}.`);
      if ("proprieta" in x && !proprieta.has(x.proprieta)) err("rimandi", dove, `Proprietà inesistente: ${x.proprieta}.`);
      if ("bugia" in x && !bugie.has(x.bugia)) err("rimandi", dove, `Bugia inesistente: ${x.bugia}.`);
      if ("bugiaScoperta" in x && !bugie.has(x.bugiaScoperta)) err("rimandi", dove, `Bugia inesistente: ${x.bugiaScoperta}.`);
      if ("stato" in x) {
        const st = stati.get(x.stato);
        if (!st) err("rimandi", dove, `Stato del mondo inesistente: ${x.stato}.`);
        else for (const v of [x.valore].flat()) if (!st.valori.some((k) => k.id === v)) err("rimandi", dove, `Lo stato ${x.stato} non ha il valore ${v}.`);
      }
    }
  };
  const rimandiEffetti = (effetti: Effetto[], dove: string) => {
    for (const e of effetti) {
      if ("notizia" in e && !notizie.has(e.notizia)) err("rimandi", dove, `Notizia inesistente: ${e.notizia}.`);
      if ("verifica" in e) {
        if (!notizie.has(e.verifica)) err("rimandi", dove, `Notizia inesistente: ${e.verifica}.`);
        else if (notizie.get(e.verifica)!.verita === "falsa") err("18", dove, `Una notizia falsa non si verifica: ${e.verifica}.`);
      }
      if ("cosa" in e && !cose.has(e.cosa)) err("rimandi", dove, `Cosa inesistente: ${e.cosa}.`);
      if ("rompi" in e && !cose.has(e.rompi)) err("rimandi", dove, `Cosa inesistente: ${e.rompi}.`);
      if ("tratto" in e && !tratti.has(e.tratto)) err("rimandi", dove, `Tratto inesistente: ${e.tratto}.`);
      if ("persona" in e && !persone.has(e.persona)) err("rimandi", dove, `Persona inesistente: ${e.persona}.`);
      if ("statoAnimo" in e && !amb.statiAnimo.some((x) => x.id === e.statoAnimo)) err("rimandi", dove, `Stato d'animo inesistente: ${e.statoAnimo}.`);
      if ("compagno" in e && !storia.persone.find((k) => k.id === e.compagno)?.compagno) err("33", dove, `${e.compagno} non ha una scheda da compagno.`);
      if ("preparazione" in e && !amb.preparazioni.some((p) => p.id === e.preparazione)) err("rimandi", dove, `Preparazione inesistente: ${e.preparazione}.`);
      if ("scadenza" in e && !storia.scadenze.some((x) => x.id === e.scadenza)) err("rimandi", dove, `Scadenza inesistente: ${e.scadenza}.`);
      if ("trova" in e && !cose.has(e.trova)) err("rimandi", dove, `Cosa inesistente: ${e.trova}.`);
      if ("riconosci" in e && !cose.has(e.riconosci)) err("rimandi", dove, `Cosa inesistente: ${e.riconosci}.`);
      if ("bugia" in e) {
        if (!bugie.has(e.bugia)) err("rimandi", dove, `Bugia inesistente: ${e.bugia}.`);
        bugieDette.add(e.bugia);
      }
      if ("stato" in e) {
        statiCambiati.add(e.stato);
        const st = stati.get(e.stato);
        if (!st) err("rimandi", dove, `Stato del mondo inesistente: ${e.stato}.`);
        else if (!st.valori.some((k) => k.id === e.valore)) err("rimandi", dove, `Lo stato ${e.stato} non ha il valore ${e.valore}.`);
      }
    }
  };

  // Chi legge i tratti (controllo 8).
  const trattiLetti = new Set<string>();
  const leggiTratti = (c: Condizione | undefined) => {
    for (const x of condizioni(c)) {
      if ("tratto" in x) trattiLetti.add(x.tratto);
      if ("trattoCompagno" in x) trattiLetti.add(x.trattoCompagno);
    }
  };

  // --- L'ambientazione ------------------------------------------------------
  if (amb.ambiti.length < 3 || amb.ambiti.length > 5) err("scheda 3", "ambiti", `Gli ambiti devono essere da 3 a 5: sono ${amb.ambiti.length}.`);
  if (amb.capacita.length < 8 || amb.capacita.length > 14) err("scheda 4", "capacità", `Le capacità devono essere da 8 a 14: sono ${amb.capacita.length}.`);
  for (const a of ambiti) {
    const n = amb.capacita.filter((c) => c.ambito === a).length;
    if (n < 2) err("scheda 4", `ambito ${a}`, `Ogni ambito deve avere almeno due capacità: ${a} ne ha ${n}.`);
  }
  // Controllo 12
  const zero = amb.capacita.filter((c) => c.partenza === 0).length;
  const due = amb.capacita.filter((c) => c.partenza === 2).length;
  if (zero * 2 < amb.capacita.length) err("12", "capacità", `Almeno metà delle capacità deve avere partenza 0: sono ${zero} su ${amb.capacita.length}.`);
  if (due > 2) err("12", "capacità", `Al massimo due capacità possono avere partenza 2: sono ${due}.`);
  for (const c of amb.capacita) {
    if (c.fondo > c.partenza) err("12", `capacità ${c.id}`, "Il Fondo è più alto della partenza.");
    if (!ambiti.has(c.ambito)) err("scheda 4", `capacità ${c.id}`, `Ambito inesistente: ${c.ambito}.`);
  }
  // Controllo 14: valori −1, 0, +1, e ogni valore con la sua frase.
  const valoriOk = (v: number | undefined) => v === undefined || v === -1 || v === 0 || v === 1;
  for (const p of amb.proprieta) {
    for (const [a, v] of Object.entries(p.valori)) {
      if (!ambiti.has(a)) err("rimandi", `proprietà ${p.id}`, `Ambito inesistente: ${a}.`);
      if (!valoriOk(v)) err("14", `proprietà ${p.id}`, `Il valore per ${a} deve essere −1, 0 o +1.`);
      else if (v !== 0 && !p.cause[a]) err("quadro", `proprietà ${p.id}`, `Manca la frase del quadro per ${a}.`);
    }
    for (const s of p.sposta ?? []) leggiTratti(s.se);
    for (const s of p.serve ?? []) leggiTratti(s.se);
    leggiTratti(p.annullataDa?.se);
    // L'ambiente che logora (§11.4) dice quale logorio, e ogni quante ore.
    if (p.logora) {
      if (!amb.logorii.some((l) => l.id === p.logora!.logorio)) err("35", `proprietà ${p.id}`, `Logorio inesistente: ${p.logora.logorio}.`);
      if (!(p.logora.ogniOre >= 1)) err("35", `proprietà ${p.id}`, "Un ambiente che logora sale ogni tante ore: almeno una.");
    }
  }
  for (const l of [...amb.luoghi, ...amb.momenti]) {
    const dove = "zona" in l ? `luogo ${l.id}` : `momento ${l.id}`;
    for (const id of l.proprieta) if (!proprieta.has(id)) err("rimandi", dove, `Proprietà inesistente: ${id}.`);
    for (const riga of l.righe ?? []) if (!valoriOk(riga.valore)) err("14", dove, `Il valore della riga «${riga.testo}» deve essere −1, 0 o +1.`);
  }
  // Controllo 13: ogni luogo, in almeno un momento, ha un ambito a −1.
  for (const l of amb.luoghi) {
    const buono = amb.momenti.some((m) => {
      const ids = new Set(l.proprieta);
      for (const id of m.proprieta) if (!(l.sospende ?? []).some((s) => s.proprieta === id && (!s.momento || s.momento === m.id))) ids.add(id);
      return [...ambiti].some((a) => {
        let v = 0;
        for (const id of ids) v += proprieta.get(id)?.valori[a] ?? 0;
        for (const riga of [...(l.righe ?? []), ...(m.righe ?? [])]) if (riga.ambito === a) v += riga.valore;
        return v < 0;
      });
    });
    if (!buono) err("13", `luogo ${l.id}`, "In nessun momento un ambito vale −1: il luogo non è buono per niente.");
  }
  if (amb.aggravanti.length < 3 || amb.aggravanti.length > 5) err("scheda 9", "aggravanti", "Le aggravanti devono essere da 3 a 5.");
  for (const a of amb.aggravanti) leggiTratti(a.quando);
  if (amb.preparazioni.length < 3 || amb.preparazioni.length > 6) err("scheda 10", "preparazioni", "Le preparazioni devono essere da 3 a 6.");
  // Il catalogo (controlli 9 e 17)
  for (const v of amb.catalogo) {
    for (const s of v.sposta ?? []) {
      leggiTratti(s.se);
      rimandi(s.se, `catalogo ${v.id}`);
      for (const x of condizioni(s.se)) if ("notizia" in x && notizie.get(x.notizia)?.verita === "falsa") err("17", `catalogo ${v.id}`, `Una notizia falsa sposta la soglia: ${x.notizia}.`);
    }
    if (v.serve) {
      for (const c of v.serve.una) leggiTratti(c);
      const delCorpo = v.serve.una.some((c) => "tratto" in c && tratti.get(c.tratto)?.delCorpo);
      if (delCorpo && v.serve.una.length < 2) err("9", `catalogo ${v.id}`, "Un tratto del corpo che manca chiude la via senza alternativa.");
    }
  }
  // Controllo 7
  const rimedi = new Set<string>();
  for (const l of amb.logorii) {
    if (!l.rimedio) err("7", `logorio ${l.id}`, "Manca il rimedio.");
    if (rimedi.has(l.rimedio)) err("7", `logorio ${l.id}`, "Lo stesso rimedio cura due logorii.");
    rimedi.add(l.rimedio);
  }
  // Controllo 20
  for (const s of amb.statiAnimo) {
    if (!s.passa.ore && !s.passa.inLuogoTranquillo && !s.passa.alPrimoNonRiesci) err("20", `stato d'animo ${s.id}`, "Non dice come passa.");
    for (const x of s.sposta ?? []) leggiTratti(x.se);
  }
  // Controllo 6
  for (const a of amb.armi) {
    if (!ambiti.has(a.colpisce)) err("6", `arma ${a.id}`, "La ferita non dice quale ambito impedisce.");
    if (a.segno) trattiLetti.add(a.segno);
  }
  // Controlli 25 e movente
  for (const a of amb.avversari) {
    if (!a.movente.vuole || !a.movente.smette) err("25", `avversario ${a.id}`, "Il movente è incompleto.");
    if (!a.pericolo.arma && !a.pericolo.sociale) err("25", `avversario ${a.id}`, "Manca il pericolo.");
    if (a.pericolo.arma && !a.sogliaDifesa) err("25", `avversario ${a.id}`, "Un avversario armato deve dire quanto è difficile difendersi.");
    if (a.persona && !persone.has(a.persona)) err("rimandi", `avversario ${a.id}`, `Persona inesistente: ${a.persona}.`);
    const ambitiDeboli = new Set(a.puntiDeboli.map((p) => capacita.get(p.capacita)?.ambito));
    if (a.puntiDeboli.length < 2 || ambitiDeboli.size < 2) err("25", `avversario ${a.id}`, "Servono almeno due punti deboli con capacità di ambiti diversi.");
    for (const p of a.puntiDeboli) {
      if (!capacita.has(p.capacita)) err("rimandi", `avversario ${a.id}`, `Capacità inesistente: ${p.capacita}.`);
      if (!catalogo.has(p.soglia)) err("15", `avversario ${a.id}`, `Soglia non in catalogo: ${p.soglia}.`);
      rimandi(p.requisito, `avversario ${a.id}`);
    }
  }
  // I posti (§7.3)
  if (amb.posti) {
    if (!(amb.posti.aManiVuote >= 1)) err("scheda 11", "posti", "A mani vuote si porta almeno una cosa.");
    if (amb.posti.ferita && !ambiti.has(amb.posti.ferita.ambito)) err("rimandi", "posti", `Ambito inesistente: ${amb.posti.ferita.ambito}.`);
  }
  // Controllo 37: la mappa (§11.5). Ogni strada collega due luoghi diversi che esistono, una volta sola, in ore intere.
  const coppie = new Set<string>();
  for (const [i, st] of (amb.strade ?? []).entries()) {
    const dove = `strada ${st.tra?.join("–") ?? i + 1}`;
    if (!Array.isArray(st.tra) || st.tra.length !== 2) {
      err("37", `strada ${i + 1}`, "Una strada collega due luoghi: scrivili in «tra».");
      continue;
    }
    for (const l of st.tra) if (!luoghi.has(l)) err("37", dove, `Luogo inesistente: ${l}.`);
    if (st.tra[0] === st.tra[1]) err("37", dove, "Una strada collega due luoghi diversi.");
    if (!Number.isInteger(st.ore) || st.ore < 0) err("37", dove, "Le ore di una strada sono un numero intero, zero o più.");
    const k = [...st.tra].sort().join("|");
    if (coppie.has(k)) err("37", dove, "Due strade collegano gli stessi due luoghi.");
    coppie.add(k);
    rimandi(st.se, dove);
    if (st.richiede && !st.se) avviso("37", dove, "Dice che cosa richiede, ma niente la chiude.");
  }
  for (const z of new Set(amb.luoghi.map((l) => l.zona))) {
    if (!amb.repertorio.some((v) => v.zona === z && !v.vai && !v.quando && v.tipo !== "prezzo")) avviso("repertorio", `zona ${z}`, "Nessuna complicazione sempre disponibile per il Non riesci in vista.");
  }
  for (const v of amb.repertorio) rimandiEffetti(v.effetti, `repertorio ${v.id}`);

  // --- La storia ------------------------------------------------------------
  if (storia.ambientazione !== amb.id) err("rimandi", "storia", `La storia chiede l'ambientazione ${storia.ambientazione}.`);
  if (!scene.has(storia.inizio)) err("rimandi", "storia", `Scena iniziale inesistente: ${storia.inizio}.`);
  if (!scene.has(storia.morte)) err("rimandi", "storia", `Scena della morte inesistente: ${storia.morte}.`);
  if (!amb.momenti.some((m) => m.id === storia.momentoIniziale)) err("rimandi", "storia", "Momento iniziale inesistente.");
  for (const s of storia.scadenze) {
    if (!s.alScadere && !s.effetti?.length) err("34", `scadenza ${s.id}`, "Una scadenza dice che cosa succede quando è piena: una scena, o degli effetti.");
    if (s.alScadere && !scene.has(s.alScadere)) err("rimandi", `scadenza ${s.id}`, `Scena inesistente: ${s.alScadere}.`);
    rimandiEffetti(s.effetti ?? [], `scadenza ${s.id}`);
  }
  // Gli stati del mondo (§11.4): valori, proprietà e luoghi esistenti, righe da −1 a +1, durate positive.
  for (const st of storia.stati ?? []) {
    const dove = `stato ${st.id}`;
    const valori = new Set(st.valori.map((v) => v.id));
    if (!valori.has(st.iniziale)) err("33", dove, `Il valore iniziale non c'è: ${st.iniziale}.`);
    if (st.valori.length < 2) err("33", dove, "Uno stato che ha un solo valore non cambia mai.");
    for (const l of st.dove?.luoghi ?? []) if (!luoghi.has(l)) err("rimandi", dove, `Luogo inesistente: ${l}.`);
    if (st.dove?.allAperto && !amb.luoghi.some((l) => l.allAperto)) avviso("33", dove, "Vale all'aperto, ma nessun luogo è all'aperto.");
    for (const v of st.valori) {
      for (const id of [...(v.aggiungi ?? []), ...(v.togli ?? [])]) if (!proprieta.has(id)) err("rimandi", dove, `Proprietà inesistente: ${id}.`);
      for (const riga of v.righe ?? []) {
        if (!valoriOk(riga.valore)) err("33", dove, `Il valore della riga «${riga.testo}» deve essere −1, 0 o +1.`);
        if (!ambiti.has(riga.ambito)) err("rimandi", dove, `Ambito inesistente: ${riga.ambito}.`);
      }
      if (v.dura !== undefined && !(v.dura >= 1)) err("33", dove, `Il valore ${v.id} dura almeno un'ora.`);
      if (v.poi && !valori.has(v.poi)) err("rimandi", dove, `Valore inesistente: ${v.poi}.`);
      rimandiEffetti(v.entrando ?? [], dove);
    }
  }
  // Le cose (§7.3): condizioni per la forza e per riconoscerle, posti non negativi.
  for (const c of storia.cose) {
    const dove = `cosa ${c.id}`;
    for (const x of [...(c.pesante?.una ?? []), ...(c.riconosci?.una ?? [])]) rimandi(x, dove);
    if ((c.posti ?? 0) < 0 || (c.contiene ?? 0) < 0) err("31", dove, "I posti non sono mai negativi.");
    if (!amb.posti && (c.posti !== undefined || c.contiene)) avviso("31", dove, "L'ambientazione non conta i posti: questo numero non serve.");
  }
  for (const v of amb.repertorio) if (v.vai && !scene.has(v.vai)) err("rimandi", `repertorio ${v.id}`, `Scena inesistente: ${v.vai}.`);
  for (const t of storia.personaggio.tratti) if (!tratti.has(t)) err("rimandi", "personaggio", `Tratto inesistente: ${t}.`);
  for (const c of storia.personaggio.convinzioni) if (!storia.convinzioni.some((k) => k.id === c)) err("rimandi", "personaggio", `Convinzione inesistente: ${c}.`);
  for (const c of Object.keys(storia.personaggio.cose)) if (!cose.has(c)) err("rimandi", "personaggio", `Cosa inesistente: ${c}.`);

  // Controllo 18: ogni notizia falsa si può smentire.
  const verificate = new Set<string>();
  for (const s of storia.scene) for (const e of effettiDellaScena(s)) if ("verifica" in e) verificate.add(e.verifica);
  for (const n of storia.notizie) {
    if (n.verita === "falsa" && !(n.smentitaDa ?? []).length) err("18", `notizia ${n.id}`, "Una notizia falsa deve dire da che cosa è smentita.");
    for (const x of n.smentitaDa ?? []) {
      if (!notizie.has(x)) err("rimandi", `notizia ${n.id}`, `Notizia inesistente: ${x}.`);
      else if (notizie.get(x)!.verita === "falsa") err("18", `notizia ${n.id}`, `È smentita da un'altra notizia falsa: ${x}.`);
    }
    if (n.verita !== "falsa" && (n.smentitaDa ?? []).length) err("18", `notizia ${n.id}`, "Una notizia vera non può essere smentita.");
  }
  // Controllo 19: ogni convinzione dichiara che cosa la mette in dubbio.
  for (const c of storia.convinzioni) {
    if (!Array.isArray(c.dubbioDa)) err("19", `convinzione ${c.id}`, "Non dichiara che cosa la mette in dubbio.");
    for (const x of c.dubbioDa ?? []) if (!notizie.has(x)) err("rimandi", `convinzione ${c.id}`, `Notizia inesistente: ${x}.`);
  }
  for (const d of storia.deduzioni) {
    for (const x of [...d.da, d.notizia]) if (!notizie.has(x)) err("rimandi", `deduzione ${d.id}`, `Notizia inesistente: ${x}.`);
    if (notizie.get(d.notizia)?.verita === "falsa") err("17", `deduzione ${d.id}`, "Una deduzione non dà una notizia falsa.");
  }
  for (const c of storia.combinazioni) for (const x of [...c.da, c.cosa]) if (!cose.has(x)) err("rimandi", `combinazione ${c.id}`, `Cosa inesistente: ${x}.`);
  // I compagni (§33): da due a quattro capacità, uno o due tratti.
  for (const pers of storia.persone) {
    const c = pers.compagno;
    if (!c) continue;
    const n = Object.keys(c.capacita).length;
    if (n < 2 || n > 4) err("33", `persona ${pers.id}`, `Un compagno ha da due a quattro capacità: ne ha ${n}.`);
    if (c.tratti.length < 1 || c.tratti.length > 2) err("33", `persona ${pers.id}`, `Un compagno ha uno o due tratti: ne ha ${c.tratti.length}.`);
    for (const k of Object.keys(c.capacita)) if (!capacita.has(k)) err("rimandi", `persona ${pers.id}`, `Capacità inesistente: ${k}.`);
    for (const t of c.tratti) {
      if (!tratti.has(t)) err("rimandi", `persona ${pers.id}`, `Tratto inesistente: ${t}.`);
      trattiLetti.add(t);
    }
  }
  // Controllo 21: chi può tradire lo dichiara.
  for (const pers of storia.persone) {
    for (const re of pers.reazioni ?? []) rimandi(re.se, `persona ${pers.id}`);
    const avv = amb.avversari.find((a) => a.persona === pers.id);
    if (pers.puoTradire && avv && avv.movente.mantieneLaParola) err("21", `persona ${pers.id}`, "Può tradire, ma il suo movente dice che mantiene la parola.");
  }

  const scritte = { fatti: new Set<string>(), notizie: new Set<string>() };
  const lette = { fatti: new Set<string>(), notizie: new Set<string>() };
  const notizieNonRiesci = new Set<string>();
  const leggi = (c: Condizione) => {
    if ("fatto" in c) lette.fatti.add(c.fatto);
    if ("nonFatto" in c) lette.fatti.add(c.nonFatto);
    if ("notizia" in c) lette.notizie.add(c.notizia);
    if ("nonNotizia" in c) lette.notizie.add(c.nonNotizia);
  };
  const leggiTutto = (c: Condizione | undefined) => {
    for (const x of condizioni(c)) leggi(x);
    leggiTratti(c);
  };
  for (const v of amb.repertorio) leggiTutto(v.quando);
  for (const a of amb.avversari) for (const p of a.puntiDeboli) leggiTutto(p.requisito);
  for (const l of amb.luoghi) for (const st of l.stati ?? []) leggiTutto(st.se);
  for (const st of amb.strade ?? []) leggiTutto(st.se);
  for (const pers of storia.persone) for (const v of pers.routine ?? []) leggiTutto(v.se);
  for (const v of amb.catalogo) for (const s of v.sposta ?? []) leggiTutto(s.se);
  for (const s of storia.scadenze) leggiTutto(s.salvoSe);
  for (const pers of storia.persone) for (const re of pers.reazioni ?? []) leggiTutto(re.se);
  for (const c of storia.cose) for (const x of [...(c.pesante?.una ?? []), ...(c.riconosci?.una ?? [])]) leggiTutto(x);
  for (const d of storia.deduzioni) for (const x of d.da) lette.notizie.add(x);
  for (const c of storia.convinzioni) for (const x of c.dubbioDa) lette.notizie.add(x);
  for (const n of storia.notizie) for (const x of [...(n.smentitaDa ?? []), ...(n.contrasto ?? [])]) lette.notizie.add(x);
  for (const t of storia.personaggio.tratti) if (tratti.get(t)?.sposta?.length) trattiLetti.add(t);

  for (const s of storia.scene) {
    const dove = `scena ${s.id}`;
    if (!luoghi.has(s.luogo)) err("rimandi", dove, `Luogo inesistente: ${s.luogo}.`);
    for (const d of destinazioni(s)) if (!scene.has(d)) err("rimandi", dove, `Rimanda a una scena inesistente: ${d}.`);
    for (const c of condizioniDelTesto(s.testo)) {
      leggi(c);
      leggiTratti(c);
    }
    const effetti = effettiDellaScena(s);
    rimandiEffetti(effetti, dove);
    for (const e of effetti) {
      if ("fatto" in e) scritte.fatti.add(e.fatto);
      if ("notizia" in e) scritte.notizie.add(e.notizia);
      if ("verifica" in e) scritte.notizie.add(e.verifica);
      if ("tratto" in e) trattiLetti.add(e.tratto);
      if ("togliTratto" in e) trattiLetti.add(e.togliTratto);
    }
    if (!s.finale && (s.scelte ?? []).length === 0 && !s.confronto) err("vicolo cieco", dove, "Una scena senza scelte e senza finale.");
    for (const c of s.cose ?? []) {
      if (!cose.has(c.cosa)) err("rimandi", dove, `Cosa inesistente: ${c.cosa}.`);
      if (c.quante !== undefined && !(c.quante >= 1)) err("31", dove, `Una cosa del luogo c'è almeno una volta: ${c.cosa}.`);
      rimandi(c.nascosta?.se, dove);
      leggiTutto(c.nascosta?.se);
      if (s.finale) avviso("finale", dove, "Una cosa in una scena finale: non la prenderà nessuno.");
    }

    const scelte = s.scelte ?? [];
    const prove = scelte.filter((c) => c.prova);
    for (const c of scelte) {
      const qui = `${dove}, scelta ${c.id}`;
      leggiTutto(c.requisito);
      rimandi(c.requisito, qui);
      if (c.requisito && !c.nascondiSeChiusa && !c.richiede) avviso("14.3", qui, "Una scelta chiusa si mostra: scrivi che cosa richiede.");
      // Controllo 29
      if (/^[A-ZÀ-Ú]?[a-zà-ú']+(are|ere|ire|arsi|ersi|irsi|arti|erti|irti)\b/.test(c.testo)) avviso("29", qui, `La scelta sembra all'infinito: «${c.testo}». Si scrive in prima persona.`);
      // Controllo 9: un tratto del corpo che chiude la via, e l'ostacolo senza ripiego.
      const delCorpo = [...positive(c.requisito)].some((x) => "tratto" in x && tratti.get(x.tratto)?.delCorpo);
      if (delCorpo && !scelte.some((x) => x.ripiego)) err("9", qui, "Un tratto del corpo chiude questa via, e l'ostacolo non ha un ripiego.");
      const p = c.prova;
      if (!p) continue;
      if (!capacita.has(p.capacita)) err("rimandi", qui, `Capacità inesistente: ${p.capacita}.`);
      const voce = catalogo.get(p.soglia);
      if (!voce) err("15", qui, `Soglia non in catalogo: ${p.soglia}.`);
      // Controllo 15: al massimo uno scatto per parte, anche per l'autore.
      if ((p.sposta ?? []).filter((x) => x.scatti < 0).length > 1 || (p.sposta ?? []).filter((x) => x.scatti > 0).length > 1) avviso("15", qui, "Più di uno scatto per parte: le righe in più non conteranno.");
      if (p.persona && !persone.has(p.persona)) err("rimandi", qui, `Persona inesistente: ${p.persona}.`);
      if (p.aiuto && !persone.has(p.aiuto)) err("rimandi", qui, `Persona inesistente: ${p.aiuto}.`);
      // Controllo 10
      if (!p.nonRiesci.notizia) err("10", qui, "Manca la notizia del Non riesci.");
      else {
        notizieNonRiesci.add(p.nonRiesci.notizia);
        if (!notizie.has(p.nonRiesci.notizia)) err("rimandi", qui, `Notizia inesistente: ${p.nonRiesci.notizia}.`);
      }
      // Controllo 11: una prova che può essere allo scoperto ha un rovescio. Lo sono tutte, salvo il Fondo e le tabelle: lo chiediamo sempre.
      if (!p.rovescio) err("11", qui, "Manca il rovescio.");
      // Controllo 4: una prova che può uccidere lo dice nella posta.
      const uccide = [p.riesci, p.nonRiesci, ...(p.rovescio ? [p.rovescio] : [])].some((e) => scene.get(e.vai)?.finale?.tipo === "morte" || (e.effetti ?? []).some((x) => "ferita" in x && (x.ferita.gravita === "mortale" || x.ferita.gravita === "morte")));
      if (uccide && !/vita/i.test(p.posta)) err("4", qui, "Questa prova può uccidere, e la posta non lo dice.");
      if (!p.posta) err("4", qui, "Manca la posta.");
      // Controllo 28: al coperto il dado non può rovinarti; in vista il peggio è una complicazione.
      if (scene.get(p.nonRiesci.vai)?.finale) err("28", qui, "Un Non riesci al coperto o in vista porta a un finale: solo il rovescio può chiudere la storia.");
      if ((p.nonRiesci.effetti ?? []).some((x) => "ferita" in x)) err("28", qui, "Un Non riesci al coperto o in vista produce una ferita.");
      // La metà presa da un ripiego che esiste.
      if (p.meta && "ripiego" in p.meta && !scelte.some((x) => x.id === (p.meta as { ripiego: string }).ripiego && x.ripiego)) err("rimandi", qui, "La metà rimanda a un ripiego che non c'è.");
      if (voce?.serve) for (const x of voce.serve.una) leggiTratti(x);
    }
    if (prove.length > 0) {
      // Controllo 1
      if (!scelte.some((c) => c.ripiego && !c.prova)) err("1", dove, "L'ostacolo non ha un ripiego.");
      // Controllo 2
      // Le strade della mappa portano via dall'ostacolo, non lo superano: non contano come vie.
      const vie = scelte.filter((c) => !c.strada);
      for (const c of prove) if (c.prova!.unColpoSolo && vie.length < 2) err("2", `${dove}, scelta ${c.id}`, "Una prova da una volta sola è l'unica via.");
      // Controllo 26
      for (let i = 0; i < prove.length; i++)
        for (let j = i + 1; j < prove.length; j++) {
          const a = prove[i].prova!, b = prove[j].prova!;
          const ca = capacita.get(a.capacita), cb = capacita.get(b.capacita);
          if (a.capacita !== b.capacita && ca && cb && ca.ambito === cb.ambito && ca.partenza === cb.partenza && ca.fondo === cb.fondo && a.soglia === b.soglia && a.riesci.vai === b.riesci.vai && a.nonRiesci.vai === b.nonRiesci.vai)
            avviso("26", dove, `Le vie ${prove[i].id} e ${prove[j].id} differiscono solo per la capacità.`);
        }
    }
    // Controllo 22: le scelte che danno qualcosa si esauriscono, a meno che non siano «sempre».
    for (const c of scelte) if (c.sempre && !c.ripiego && !(c.effetti ?? []).some((e) => "rimedio" in e || "cura" in e)) avviso("22", `${dove}, scelta ${c.id}`, "Segnata come sempre disponibile: è voluto?");
    if (s.confronto) {
      const conf = s.confronto;
      const avv = amb.avversari.find((a) => a.id === conf.avversario);
      if (!avv) err("rimandi", dove, `Avversario inesistente: ${conf.avversario}.`);
      // Controllo 3: l'andarsene c'è per costruzione; qui si controlla che costi.
      if (conf.andarsene.effetti.length === 0) avviso("3", dove, "Andarsene non costa niente: un ripiego deve costare.");
      if (avv?.pericolo.sociale && !conf.seTiPrende) err("rimandi", dove, "Il pericolo sociale non dice dove porta.");
      if (conf.fini.length === 0) err("32", dove, "La finestra non offre nessuna fine.");
      leggiTutto(conf.parlare?.requisito);
      // Controllo 5
      if (s.tag?.includes("agguato") && avv?.copertura === 2) err("5", dove, "Un agguato comincia con la finestra aperta per l'avversario.");
    }
    if (s.finale && (s.scelte ?? []).length > 0) avviso("finale", dove, "Una scena finale con delle scelte: le scelte non verranno mostrate.");
  }
  // Controllo 38: un ingresso per luogo, al massimo; l'ingresso e le scene con le uscite non sono confronti né finali.
  const ingresso = ingressi(grezza);
  const conIngresso = (l: string) => stradeDa(amb, l).filter((x) => ingresso.has(x.verso));
  for (const s of grezza.scene) {
    const dove = `scena ${s.id}`;
    if (s.ingresso && ingresso.get(s.luogo) !== s.id) err("38", dove, `Il luogo ${s.luogo} ha già una scena d'ingresso: ${ingresso.get(s.luogo)}.`);
    if ((s.ingresso || s.uscite) && (s.confronto || s.finale)) err("38", dove, `${s.confronto ? "Un confronto" : "Un finale"} non può essere un ingresso, né avere le uscite della mappa.`);
    if (s.ingresso && !stradeDa(amb, s.luogo).length) avviso("38", dove, "È l'ingresso di un luogo a cui non arriva nessuna strada.");
    if (s.uscite && !s.ingresso && !conIngresso(s.luogo).length) avviso("38", dove, "Ha le uscite, ma dal suo luogo nessuna strada porta a un luogo con una scena d'ingresso.");
  }
  // Controllo 39, avviso: una scelta scritta a mano che rifà una strada della mappa.
  for (const s of grezza.scene) {
    if (!(s.ingresso || s.uscite)) continue;
    for (const c of s.scelte ?? []) {
      if (c.prova || c.requisito || !c.vai) continue;
      const doppia = conIngresso(s.luogo).find((x) => ingresso.get(x.verso) === c.vai && !x.strada.se);
      const l = doppia && amb.luoghi.find((x) => x.id === doppia.verso);
      if (l) avviso("39", `scena ${s.id}, scelta ${c.id}`, `La mappa offre già questa strada: «Vado ${andarci(l)}». Si può togliere.`);
    }
  }
  // Controllo 40: ogni voce di una routine porta in un luogo con una scena d'ingresso, o in una scena, che esistono, in momenti che esistono.
  const momenti = new Set(amb.momenti.map((m) => m.id));
  for (const pers of storia.persone) {
    for (const [i, v] of (pers.routine ?? []).entries()) {
      const dove = `persona ${pers.id}, routine ${i + 1}`;
      if (!!v.luogo === !!v.scena) err("40", dove, "Una voce della routine dice un luogo oppure una scena: uno dei due.");
      if (v.luogo && !luoghi.has(v.luogo)) err("40", dove, `Luogo inesistente: ${v.luogo}.`);
      else if (v.luogo && !ingresso.has(v.luogo)) err("40", dove, `Il luogo ${v.luogo} non ha una scena d'ingresso: scrivi la scena.`);
      if (v.scena && !scene.has(v.scena)) err("40", dove, `Scena inesistente: ${v.scena}.`);
      for (const m of v.momenti ?? []) if (!momenti.has(m)) err("40", dove, `Momento inesistente: ${m}.`);
      if (v.momenti && !v.momenti.length) err("40", dove, "Una voce senza momenti non vale mai: togli «momenti», se vale sempre.");
      rimandi(v.se, dove);
    }
  }
  // Controllo 41, avviso: una presenza chiesta dove la routine non porta mai la persona. Vale anche per le prove fatte con lei.
  for (const s of storia.scene) {
    const chieste = new Set<string>();
    const raccogli = (c: Condizione | undefined) => {
      for (const x of condizioni(c)) if ("qui" in x) chieste.add(x.qui);
    };
    condizioniDelTesto(s.testo).forEach(raccogli);
    for (const c of s.scelte ?? []) raccogli(c.requisito);
    for (const c of s.cose ?? []) raccogli(c.nascosta?.se);
    raccogli(s.confronto?.parlare?.requisito);
    for (const x of chieste) {
      const pe = storia.persone.find((k) => k.id === x);
      if (pe?.routine?.length && !pe.compagno && presenza(amb, storia, x, s.id) === false) avviso("41", `scena ${s.id}`, `La routine non porta mai ${x} in questa scena: ciò che chiede che ci sia non si apre mai.`);
    }
  }
  // Le domande per argomento e le bugie (§31).
  const argomenti = new Set((storia.argomenti ?? []).map((a) => a.id));
  for (const n of storia.notizie) if (n.argomento && !argomenti.has(n.argomento)) err("rimandi", `notizia ${n.id}`, `Argomento inesistente: ${n.argomento}.`);
  for (const a of storia.argomenti ?? []) {
    if (!storia.notizie.some((n) => n.argomento === a.id)) avviso("argomenti", `argomento ${a.id}`, "Nessuna notizia lo nomina: non lo si chiede mai.");
    if (a.persona && !persone.has(a.persona)) err("rimandi", `argomento ${a.id}`, `Persona inesistente: ${a.persona}.`);
  }
  for (const pers of storia.persone) {
    const dove = `persona ${pers.id}`;
    if (pers.risposte?.length && !pers.routine?.length && !pers.compagno) avviso("argomenti", dove, "Ha delle risposte, ma non ha una routine e non viaggia con te: non le si chiede mai niente.");
    for (const r of pers.risposte ?? []) {
      if (!argomenti.has(r.argomento)) err("rimandi", dove, `Argomento inesistente: ${r.argomento}.`);
      rimandi(r.se, dove);
      leggiTutto(r.se);
      const eff = [...(r.effetti ?? []), ...(r.meno?.effetti ?? [])];
      rimandiEffetti(eff, dove);
      for (const e of eff) {
        if ("fatto" in e) scritte.fatti.add(e.fatto);
        if ("notizia" in e) scritte.notizie.add(e.notizia);
        if ("verifica" in e) scritte.notizie.add(e.verifica);
      }
    }
  }
  for (const b of storia.bugie ?? []) {
    const dove = `bugia ${b.id}`;
    if (!persone.has(b.persona)) err("rimandi", dove, `Persona inesistente: ${b.persona}.`);
    rimandi(b.scoperta, dove);
    leggiTutto(b.scoperta);
    rimandiEffetti(b.effetti ?? [], dove);
    if (!bugieDette.has(b.id)) avviso("bugie", dove, "Nessuna scena la fa dire: non la crederà mai nessuno.");
  }
  // Controllo 8
  for (const t of amb.tratti) if (!trattiLetti.has(t.id)) avviso("8", `tratto ${t.id}`, "Nessuna scena, voce del catalogo o proprietà lo legge.");
  // Controllo 23
  for (const f of scritte.fatti) if (!lette.fatti.has(f)) avviso("23", `fatto ${f}`, "Viene scritto ma nessuna scena lo legge.");
  for (const k of scritte.notizie) if (!lette.notizie.has(k) && !notizieNonRiesci.has(k)) avviso("23", `notizia ${k}`, "Viene scritta ma nessuna scena la legge.");
  for (const k of storia.notizie) if (!scritte.notizie.has(k.id) && !storia.deduzioni.some((d) => d.notizia === k.id)) avviso("23", `notizia ${k.id}`, "È dichiarata ma nessuna scena la dà.");
  // Controllo 27
  if (storia.scadenze.length === 0 && !amb.logorii.some((l) => l.ogniOre > 0)) err("27", "storia", "Nessuna pressione: restare al coperto sarebbe gratis.");
  // Uno stato del mondo che niente cambia è una riga morta.
  for (const st of storia.stati ?? []) if (!statiCambiati.has(st.id)) avviso("36", `stato ${st.id}`, "Nessuna scena, scadenza o imprevisto lo cambia.");
  // Il personaggio parte con cose che può portare.
  if (amb.posti) {
    const porta = Object.entries(storia.personaggio.cose).reduce((n, [id, q]) => {
      const c = cose.get(id);
      return n + (q > 0 ? c?.posti ?? (c?.contiene || c?.proprieta?.includes("piccola") ? 0 : c?.proprieta?.includes("ingombrante") ? 2 : 1) : 0);
    }, 0);
    const posti = amb.posti.aManiVuote + Object.keys(storia.personaggio.cose).reduce((n, id) => n + (cose.get(id)?.contiene ?? 0), 0);
    if (porta > posti) err("32", "personaggio", `Parte con ${porta} posti occupati, e ne ha ${posti}.`);
  }

  // Raggiungibilità
  const viste = new Set<string>([storia.inizio, storia.morte, ...storia.scadenze.flatMap((s) => (s.alScadere ? [s.alScadere] : [])), ...amb.repertorio.flatMap((v) => (v.vai ? [v.vai] : []))]);
  const coda = [...viste];
  while (coda.length) {
    const s = scene.get(coda.pop()!);
    if (!s) continue;
    for (const d of destinazioni(s)) if (!viste.has(d)) {
      viste.add(d);
      coda.push(d);
    }
  }
  for (const s of storia.scene) if (!viste.has(s.id)) avviso("raggiungibilità", `scena ${s.id}`, "Nessuna scelta porta qui.");
  if (!storia.scene.some((s) => s.finale)) err("finale", "storia", "La storia non ha nessun finale.");
  return r;
}

export type { Scelta };
