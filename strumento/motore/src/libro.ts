/**
 * Dal formato dati al librogame (§48.1): regole, scheda, tabelle e paragrafi
 * numerati, in Markdown, pronti per la catena Typst del repository.
 * Il libro e il gioco digitale leggono gli stessi dati: nessuna regola cambia.
 */

import type { Setting, Condition, Effect, Check, Scene, Choice, Story, Text } from "./tipi.ts";
import { intero } from "./dadi.ts";
import { bandsPercent } from "./dadi.ts";
import { completa } from "./completa.ts";
import { esplicita, nomeInFrase, presenza } from "./routine.ts";
import { condizioni } from "./condizioni.ts";
import { SEVERITY_NAMES } from "./stato.ts";

/**
 * Il librogame non può chiedere al motore dove sta una persona: in ogni scena la condizione
 * `here` diventa il momento e la memoria in cui la routine la porta lì (§11.6). Se vale
 * sempre sparisce; se non vale mai resta com'è, e si legge «c'è Bressan».
 */
function presenzePerEsteso(amb: Setting, storia: Story): Story {
  const scene = storia.scenes.map((sc) => {
    const qui = (x: string) => presenza(amb, storia, x, sc.id);
    const e = (c: Condition): Condition | undefined => {
      const r = esplicita(c, qui);
      return r === true ? undefined : r === false ? c : r;
    };
    const testo: Text = typeof sc.text === "string" ? sc.text : sc.text.map((b) => (b.if ? { ...b, if: e(b.if) } : b));
    const scelte = sc.choices?.map((s) => (s.requires ? { ...s, requires: e(s.requires) } : s));
    const cose = sc.items?.map((c) => {
      if (!c.hidden) return c;
      const se = e(c.hidden.if);
      if (se) return { ...c, hidden: { ...c.hidden, if: se } };
      const { hidden: _, ...visibile } = c; // si vede sempre
      return visibile;
    });
    const parlare = sc.confrontation?.talk;
    const confronto = parlare?.requires ? { ...sc.confrontation!, talk: { ...parlare, requires: e(parlare.requires) } } : sc.confrontation;
    return { ...sc, text: testo, ...(scelte ? { choices: scelte } : {}), ...(cose ? { items: cose } : {}), ...(confronto ? { confrontation: confronto } : {}) };
  });
  return { ...storia, scenes: scene };
}

const NUMERI = ["zero", "un'", "due", "tre", "quattro", "cinque", "sei", "sette", "otto", "nove", "dieci", "undici", "dodici"];
const SOGLIA_NOME: Record<number, string> = { 4: "sotto Facile", 6: "Facile", 8: "Impegnativa", 10: "Ardua", 12: "Estrema", 14: "oltre Estrema" };
const DIMENSIONI = { trust: "fiducia", debt: "debito", fear: "paura", affection: "affetto", grudge: "rancore" } as const;

function segno(n: number): string {
  return n > 0 ? `+${n}` : n < 0 ? `−${-n}` : "0";
}

/** Il numero di paragrafo di ogni scena: l'inizio è l'1, il resto mescolato in modo riproducibile. */
export function paragraphNumbers(storia: Story, seme = 7): Map<string, number> {
  const altre = storia.scenes.filter((s) => s.id !== storia.start).map((s) => s.id);
  let rng = seme;
  for (let i = altre.length - 1; i > 0; i--) {
    const r = intero(rng, 0, i);
    rng = r.stato;
    [altre[i], altre[r.valore]] = [altre[r.valore], altre[i]];
  }
  return new Map<string, number>([[storia.start, 1], ...altre.map((id, i) => [id, i + 2] as [string, number])]);
}

/** Il numero di ogni voce del taccuino, mescolato: l'ordine non deve raccontare la storia. */
export function numerazioneVoci(storia: Story, seme = 11): Map<string, number> {
  const ids = storia.clues.map((k) => k.id);
  let rng = seme;
  for (let i = ids.length - 1; i > 0; i--) {
    const r = intero(rng, 0, i);
    rng = r.stato;
    [ids[i], ids[r.valore]] = [ids[r.valore], ids[i]];
  }
  return new Map(ids.map((id, i) => [id, i + 1] as [string, number]));
}

/** «La Santa Rita» → «della Santa Rita»: la preposizione giusta davanti al nome di un luogo. */
function diLuogo(nome: string): string {
  const art: Array<[RegExp, string]> = [[/^La /, "della "], [/^Il /, "del "], [/^I /, "dei "], [/^L'/, "dell'"], [/^Lo /, "dello "], [/^Gli /, "degli "], [/^Le /, "delle "]];
  for (const [re, di] of art) if (re.test(nome)) return nome.replace(re, di);
  return `di ${nome}`;
}

const maiuscola = (t: string) => t.replace(/^./, (x) => x.toUpperCase());

export function gamebook(amb: Setting, grezza: Story, seme = 7): string {
  // Le strade della mappa diventano scelte come le altre (§11.5): nel libro «Torno» vale per il luogo dell'inizio.
  // Le presenze delle routine diventano condizioni sul momento e sulla memoria (§11.6).
  const storia = presenzePerEsteso(amb, completa(amb, grezza));
  const numero = paragraphNumbers(storia, seme);
  const numeriVoci = numerazioneVoci(storia);
  const n = (id: string) => `**${numero.get(id) ?? "?"}**`;

  const cap = (id: string) => amb.skills.find((c) => c.id === id)!;
  const luogo = (id: string) => amb.places.find((l) => l.id === id)!;
  // La Traccia è di una zona, che può avere più luoghi: sulla scheda c'è una riga per zona, con i nomi dei suoi luoghi.
  const zone = [...new Set(amb.places.map((l) => l.zone))];
  const luoghiDi = (zona: string) => amb.places.filter((l) => l.zone === zona).map((l) => l.name);
  const nomeZona = (zona: string) => luoghiDi(zona).join(", ");
  const tracciaDi = (zona: string) => (luoghiDi(zona).length === 1 ? `la Traccia ${diLuogo(nomeZona(zona))}` : `la Traccia di «${nomeZona(zona)}»`);
  /** Fra quanto e quanto deve stare un numero: «è almeno 2», «è al massimo 1», «è fra 1 e 2». */
  const fra = (c: { atLeast?: number; atMost?: number }) =>
    c.atMost === undefined ? `almeno ${c.atLeast ?? 0}` : c.atLeast === undefined ? `al massimo ${c.atMost}` : c.atLeast === c.atMost ? `${c.atMost}` : `fra ${c.atLeast} e ${c.atMost}`;
  const momentoBreve = (id: string) => amb.periods.find((m) => m.id === id)!.name.split(",")[0];
  const voce = (id: string) => numeriVoci.get(id) ?? 0;
  const notizia = (id: string) => `la voce ${voce(id)} del taccuino`;
  const parola = (id: string) => storia.facts.find((f) => f.id === id)?.keyword ?? id.toUpperCase();
  const cosa = (id: string) => storia.items.find((o) => o.id === id)?.name ?? id;
  const misura = (id: string) => storia.measures.find((m) => m.id === id)?.name ?? id;
  const logorio = (id: string) => amb.strains.find((l) => l.id === id)!;
  const tratto = (id: string) => amb.traits.find((t) => t.id === id)?.name.toUpperCase() ?? id;
  const persona = (id: string) => storia.people.find((p) => p.id === id)?.name.split(",")[0] ?? id;
  const personaInFrase = (id: string) => {
    const x = storia.people.find((y) => y.id === id);
    return x ? nomeInFrase(x) : id;
  };
  // «al nostromo», «a Bressan»: la preposizione si unisce all'articolo.
  const aChi = (id: string) => {
    const n = personaInFrase(id);
    const m = /^(il|lo|la|l'|i|gli|le)( |)/.exec(n);
    const unite: Record<string, string> = { il: "al", lo: "allo", la: "alla", "l'": "all'", i: "ai", gli: "agli", le: "alle" };
    return m ? `${unite[m[1]]}${m[2]}${n.slice(m[0].length)}` : `a ${n}`;
  };
  const pronome = (id: string) => (storia.people.find((y) => y.id === id)?.feminine ? "le" : "gli");
  const bugia = (id: string) => (storia.lies ?? []).find((b) => b.id === id)!;
  const convinzione = (id: string) => storia.beliefs.find((c) => c.id === id)?.text ?? id;
  const stato = (id: string) => amb.moods.find((s) => s.id === id)?.name.toLowerCase() ?? id;
  const ore = (k: number) => (k === 1 ? "un'ora" : `${NUMERI[k] ?? k} ore`);
  const mondo = (id: string) => (storia.states ?? []).find((s) => s.id === id)!;
  const valoreMondo = (id: string, v: string) => mondo(id).values.find((x) => x.id === v)?.name ?? v;
  const proprietaNome = (id: string) => amb.properties.find((x) => x.id === id)?.name.toLowerCase() ?? id;
  const postiParola = (n: number) => (n === 0 ? "nessun posto" : n === 1 ? "un posto" : `${NUMERI[n] ?? n} posti`);
  const postiDi = (id: string) => {
    const c = storia.items.find((o) => o.id === id);
    if (!c) return 1;
    if (c.slots !== undefined) return c.slots;
    if (c.holds || c.properties?.includes("piccola")) return 0;
    return c.properties?.includes("ingombrante") ? 2 : 1;
  };

  /**
   * Una condizione su uno stato del mondo, detta come la vede chi legge: sulla scheda
   * c'è una casella per ogni valore tranne quello iniziale, che vale finché non ne hai
   * segnata nessuna. «Il portone è chiuso» diventa «non hai segnato: forzato».
   */
  const statoSegnato = (id: string, valori: string[], vero: boolean): string => {
    const st = mondo(id);
    const altri = st.values.filter((v) => v.id !== st.initial);
    // Chi chiede il valore iniziale chiede che non sia segnato nessuno degli altri valori che non chiede.
    const segnati = valori.includes(st.initial) ? altri.filter((v) => !valori.includes(v.id)).map((v) => v.id) : valori;
    const positivo = valori.includes(st.initial) ? !vero : vero;
    const nomi = segnati.map((v) => valoreMondo(id, v)).join(" o ");
    return `${positivo ? "hai segnato" : "non hai segnato"} «${st.name}: ${nomi}»`;
  };

  // ---- condizioni ed effetti a parole
  const frase = (c: Condition): string => {
    if ("all" in c) return c.all.map(frase).join(" e ");
    if ("any" in c) return c.any.map(frase).join(" oppure ");
    if ("not" in c) {
      const x = c.not;
      if ("period" in x) return `non è ${[x.period].flat().map(momentoBreve).join(" né ")}`;
      if ("trace" in x) return `${tracciaDi(x.trace)} è meno di ${x.atLeast}`;
      if ("belief" in x) return `non credi più che «${convinzione(x.belief)}»`;
      if ("trait" in x) return `non hai il tratto ${tratto(x.trait)}`;
      if ("property" in x) {
        const pr = amb.properties.find((k) => k.id === x.property);
        return `non c'è ${proprietaNome(x.property)}${pr?.cancelledBy ? `, oppure ${frase(pr.cancelledBy.if)}` : ""}`;
      }
      if ("state" in x) return statoSegnato(x.state, [x.value].flat(), false);
      return `non vale: ${frase(x)}`;
    }
    if ("fact" in c) return `hai la parola chiave ${parola(c.fact)}`;
    if ("notFact" in c) return `non hai la parola chiave ${parola(c.notFact)}`;
    if ("measure" in c) return `${misura(c.measure)} è ${fra(c)}`;
    if ("item" in c) return (c.atLeast ?? 1) > 1 ? `hai almeno ${c.atLeast} ${cosa(c.item).toLowerCase()}` : `hai ${cosa(c.item).replace(/^./, (x) => x.toLowerCase())}`;
    if ("itemProperty" in c) return c.itemProperty === "luce" ? "hai una luce accesa" : `hai una cosa ${c.itemProperty}`;
    if ("clue" in c) return `hai segnato ${notizia(c.clue)}, e non l'hai cancellata`;
    if ("notClue" in c) return `non hai segnato ${notizia(c.notClue)}`;
    if ("trait" in c) return `hai il tratto ${tratto(c.trait)}`;
    if ("belief" in c) return `credi che «${convinzione(c.belief)}»`;
    if ("mood" in c) return `sei ${stato(c.mood)}`;
    if ("person" in c) return `${persona(c.person)} ha ${DIMENSIONI[c.dimension]} ${fra(c)}`;
    if ("know" in c) return `conosci ${persona(c.know)}`;
    if ("wouldBetray" in c) return `${persona(c.wouldBetray)} ha rancore 3, oppure paura 2 e rancore 2`;
    if ("companion" in c) return `${persona(c.companion)} è con te`;
    if ("here" in c) return `c'è ${persona(c.here)}`;
    if ("companionTrait" in c) return `con te c'è qualcuno con il tratto ${tratto(c.companionTrait)}`;
    if ("trace" in c) return `${tracciaDi(c.trace)} è almeno ${c.atLeast}`;
    if ("traceHere" in c) return `la Traccia di questo luogo è almeno ${c.traceHere}`;
    if ("period" in c) {
      // Più della metà dei momenti si dice al contrario: «non è la notte».
      const sono = [c.period].flat();
      const fuori = amb.periods.map((m) => m.id).filter((m) => !sono.includes(m));
      return sono.length * 2 > amb.periods.length && fuori.length ? `non è ${fuori.map(momentoBreve).join(" né ")}` : `è ${sono.map(momentoBreve).join(" o ")}`;
    }
    if ("place" in c) return `sei ${[c.place].flat().map((l) => luogo(l).name).join(" o ")}`;
    if ("strain" in c) return `${logorio(c.strain).name} è almeno «${logorio(c.strain).stages[c.atLeast - 1]}»`;
    if ("wound" in c) return `hai una ferita almeno ${SEVERITY_NAMES[c.wound]}`;
    if ("thread" in c) return `${storia.threads.find((f) => f.id === c.thread)?.name ?? c.thread} è almeno ${c.atLeast}`;
    if ("deadline" in c) return `«${storia.deadlines.find((x) => x.id === c.deadline)?.name ?? c.deadline}» ha almeno ${c.atLeast === 1 ? "una casella annerita" : `${NUMERI[c.atLeast] ?? c.atLeast} caselle annerite`}`;
    if ("state" in c) return statoSegnato(c.state, [c.value].flat(), true);
    if ("property" in c) return `c'è ${proprietaNome(c.property)}`;
    if ("lie" in c) return `${personaInFrase(bugia(c.lie).person)} crede ancora ${bugia(c.lie).text}`;
    if ("lieFound" in c) return `${personaInFrase(bugia(c.lieFound).person)} ha scoperto che ${pronome(bugia(c.lieFound).person)} hai mentito`;
    return "(condizione di prova)";
  };
  const effetto = (e: Effect): string => {
    if ("time" in e) return ore(e.time);
    if ("item" in e) return `${segno(e.amount)} ${cosa(e.item)}`;
    if ("break" in e) return `${cosa(e.break)} scende di uno stato`;
    if ("fact" in e) return `la parola chiave ${parola(e.fact)}`;
    if ("removeFact" in e) return `cancella la parola chiave ${parola(e.removeFact)}`;
    if ("clue" in e) return notizia(e.clue);
    if ("verify" in e) return `${notizia(e.verify)}, verificata: scrivi una V accanto`;
    if ("belief" in e) return `la convinzione «${convinzione(e.belief)}»`;
    if ("removeBelief" in e) return `cancella la convinzione «${convinzione(e.removeBelief)}»`;
    if ("trait" in e) return `il tratto ${tratto(e.trait)}${e.origin ? ` (${e.origin})` : ""}`;
    if ("removeTrait" in e) return `cancella il tratto ${tratto(e.removeTrait)}`;
    if ("person" in e) return `${persona(e.person)}: ${Object.entries(e.change).map(([d, v]) => `${DIMENSIONI[d as keyof typeof DIMENSIONI]} ${segno(v!)}`).join(", ")}`;
    if ("know" in e) return `conosci ${persona(e.know)}`;
    if ("companion" in e) return `${persona(e.companion)} viene con te: segnala fra i compagni`;
    if ("dismiss" in e) return `${persona(e.dismiss)} non è più con te`;
    if ("mood" in e) return `sei ${stato(e.mood)}`;
    if ("endMood" in e) return `non sei più ${stato(e.endMood)}`;
    if ("measure" in e) return `${misura(e.measure)} ${segno(e.amount)}`;
    if ("trace" in e) return `${segno(e.amount)} Traccia (${e.trace === "qui" ? "questo luogo" : nomeZona(e.trace).replace(/^./, (x) => x.toLowerCase())})`;
    if ("strain" in e) return `${logorio(e.strain).name} sale di uno stadio`;
    if ("remedy" in e) return `${logorio(e.remedy).name} torna «${logorio(e.remedy).stages[0]}»`;
    if ("wound" in e) return `ferita ${SEVERITY_NAMES[e.wound.severity]}: ${e.wound.name} (${e.wound.domain})`;
    if ("heal" in e) return "la ferita più grave migliora di un grado";
    if ("deadline" in e) {
      const sc = storia.deadlines.find((x) => x.id === e.deadline);
      return `${e.text ? `${e.text} ` : ""}${sc?.name ?? e.deadline}: annerisci subito ${e.amount === 1 ? "una casella" : `${NUMERI[e.amount] ?? e.amount} caselle`}`;
    }
    if ("thread" in e) return `${storia.threads.find((f) => f.id === e.thread)?.name ?? e.thread} ${segno(e.amount)}`;
    if ("preparation" in e) return `preparazione: «${amb.preparations.find((p) => p.id === e.preparation)?.text}»`;
    if ("mark" in e) return `una tacca a ${cap(e.mark).name}`;
    if ("state" in e) {
      const v = mondo(e.state).values.find((x) => x.id === e.value);
      return `«${mondo(e.state).name}: ${v?.name ?? e.value}»${v?.lasts ? `, per ${ore(v.lasts)}` : ""}`;
    }
    if ("find" in e) return `adesso vedi ${cosa(e.find).toLowerCase()}`;
    if ("recognize" in e) return `adesso riconosci ${cosa(e.recognize).toLowerCase()}`;
    if ("lie" in e) return `la bugia: ${personaInFrase(bugia(e.lie).person)} crede ${bugia(e.lie).text}`;
    return "";
  };
  // Chi può reagire a ciò che segni (§30.1–30.2): le persone con una reazione che nomina una
  // parola chiave appena segnata, o la Traccia di un luogo che sale.
  // e le bugie che ciò che segni può far scoprire (§31): una parola chiave, la Traccia, uno stato del mondo.
  const nominate = (effetti: Effect[]) => {
    const fatti = new Set(effetti.flatMap((e) => ("fact" in e ? [e.fact] : [])));
    const tracce = new Set(effetti.flatMap((e) => ("trace" in e && e.amount > 0 ? [e.trace] : [])));
    const stati = new Set(effetti.flatMap((e) => ("state" in e ? [`${e.state}:${e.value}`] : [])));
    const bugieDette = new Set(effetti.flatMap((e) => ("lie" in e ? [e.lie] : [])));
    return (c: Condition) =>
      ("fact" in c && fatti.has(c.fact)) || ("trace" in c && tracce.has(c.trace)) || ("state" in c && [c.value].flat().some((v) => stati.has(`${c.state}:${v}`))) || ("lie" in c && bugieDette.has(c.lie));
  };
  const reagiscono = (effetti: Effect[]): string[] => {
    const nomina = nominate(effetti);
    return storia.people.filter((x) => (x.reactions ?? []).some((r) => [...condizioni(r.if)].some(nomina))).map((x) => persona(x.id));
  };
  const scoprono = (effetti: Effect[]): string[] => {
    const nomina = nominate(effetti);
    const dette = new Set(effetti.flatMap((e) => ("lie" in e ? [e.lie] : [])));
    return (storia.lies ?? []).filter((b) => dette.has(b.id) || [...condizioni(b.discovery)].some(nomina)).map((b) => personaInFrase(b.person));
  };
  const segna = (effetti: Effect[] | undefined) => {
    const utili = (effetti ?? []).filter((e) => effetto(e));
    if (!utili.length) return "";
    const chi = reagiscono(utili);
    const scopre = [...new Set(scoprono(utili))];
    const parti = [
      chi.length ? `se ${chi.join(" o ")} ${chi.length === 1 ? "reagisce" : "reagiscono"}` : "",
      scopre.length ? `se ${scopre.join(" o ")} ${scopre.length === 1 ? "scopre la bugia" : "scoprono le bugie"}` : "",
    ].filter(Boolean);
    const guarda = parti.length ? `; poi guarda ${parti.join(", e ")}` : "";
    return ` *Segna: ${utili.map(effetto).join("; ")}${guarda}.*`;
  };
  const testo = (t: Text) => (typeof t === "string" ? t : t.map((b) => (b.if ? `*Se ${frase(b.if)}:* ${b.text}` : b.text)).join("\n\n"));
  // Gli snodi (§15.5): le scelte senza ritorno, che il libro segnala come tali.
  const haSnodi = storia.scenes.some((s) => (s.choices ?? []).some((c) => c.noReturn) || (s.confrontation?.endings ?? []).some((f) => f.noReturn));
  // Le prove che, riuscendo, chiudono la storia: allo scoperto nel Quasi non si prende tutto (§28.3).
  const tuttoNegato = storia.scenes.some((s) => (s.choices ?? []).some((c) => c.check && storia.scenes.find((x) => x.id === c.check!.success.goTo)?.ending));
  const senzaRitorno = (snodo: boolean | undefined) => (snodo ? "*Senza ritorno:* " : "");

  // I momenti in cui una scelta è possibile, guardando solo le condizioni sul momento.
  const momentiAmmessi = (c: Condition | undefined): string[] => {
    const valuta = (x: Condition, m: string): boolean => {
      if ("all" in x) return x.all.every((y) => valuta(y, m));
      if ("any" in x) return x.any.some((y) => valuta(y, m));
      if ("not" in x) return "period" in x.not ? ![x.not.period].flat().includes(m) : true;
      if ("period" in x) return [x.period].flat().includes(m);
      return true;
    };
    return amb.periods.map((m) => m.id).filter((m) => !c || valuta(c, m));
  };

  /** Le proprietà che valgono in un luogo, in un momento. */
  const proprietaIn = (l: string, m: string): string[] => {
    const lu = luogo(l);
    const mo = amb.periods.find((x) => x.id === m)!;
    const ids = new Set(lu.properties);
    for (const id of mo.properties) if (!(lu.suspends ?? []).some((s) => s.property === id && (!s.period || s.period === m))) ids.add(id);
    return [...ids];
  };
  /** Se una proprietà può esserci in un luogo: in qualche momento, o portata da uno stato del luogo o del mondo. */
  const puoEsserci = (l: string, id: string): boolean => {
    const lu = luogo(l);
    if (amb.periods.some((m) => proprietaIn(l, m.id).includes(id))) return true;
    if ((lu.states ?? []).some((st) => st.add?.includes(id))) return true;
    return (storia.states ?? []).some((st) => (!st.where || st.where.places?.includes(l) || (st.where.outdoors && lu.outdoors)) && st.values.some((v) => v.id !== st.initial && v.add?.includes(id)));
  };
  /** Chi annulla una proprietà, detto in testa alla frase: «con una luce accesa», «se hai il tratto OCCHI DI GATTO,». */
  const annullaCon = (c: Condition): string => ("itemProperty" in c ? (c.itemProperty === "luce" ? "con una luce accesa" : `con una cosa ${c.itemProperty}`) : `se ${frase(c)},`);
  /**
   * Il nome di una proprietà con il suo articolo, preso da come l'autore la scrive nella frase che la
   * annulla («il buio non conta: …» → «il buio»); se la frase non comincia così, il nome fra caporali.
   */
  const proprietaInFrase = (pa: (typeof amb.properties)[number]): string => {
    const nome = pa.name.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const m = new RegExp(`^(?:(?:il|lo|la|i|gli|le) |l')${nome}`, "i").exec(pa.cancelledBy?.text ?? "");
    return m ? m[0].replace(/^./, (x) => x.toLowerCase()) : `«${pa.name}»`;
  };
  /** Il costo di partenza: capacità e ambiente, per momento. */
  const costoDi = (capId: string, l: string, m: string, righe: number) => {
    const c = cap(capId);
    let amb_ = 0;
    for (const id of proprietaIn(l, m)) amb_ += amb.properties.find((x) => x.id === id)?.values[c.domain] ?? 0;
    for (const r of [...(luogo(l).lines ?? []), ...(amb.periods.find((x) => x.id === m)!.lines ?? [])]) if (r.domain === c.domain) amb_ += r.value;
    return c.base + Math.max(-2, Math.min(2, amb_)) + righe;
  };
  /** La soglia con le proprietà del luogo e del momento: uno scatto al massimo per parte. */
  const sogliaDi = (capId: string, sogliaId: string, l: string, m: string) => {
    const v = amb.catalog.find((x) => x.id === sogliaId)!;
    const generi = v.kinds ?? [];
    let su = false;
    let giu = false;
    for (const id of proprietaIn(l, m)) {
      for (const s of amb.properties.find((x) => x.id === id)?.shifts ?? []) {
        if (s.if) continue;
        if (!(s.kinds?.some((x) => generi.includes(x)) || s.skills?.includes(capId))) continue;
        if (s.steps > 0) su = true;
        else giu = true;
      }
    }
    return v.threshold + (su ? 2 : 0) - (giu ? 2 : 0);
  };
  const perMomento = (valori: Array<{ m: string; v: string }>) => {
    const tutti = new Set(valori.map((x) => x.v));
    return tutti.size === 1 ? valori[0].v : valori.map((x) => `${momentoBreve(x.m)} ${x.v}`).join(" · ");
  };
  /** Le proprietà che uno stato aggiunge o toglie: che cosa cambiano per questa prova, nel costo e nella soglia. */
  const cambiDi = (capId: string, generi: string[], aggiungi: string[], togli: string[], righe: Array<{ domain: string; value: number }>) => {
    const c = cap(capId);
    let costo = righe.filter((r) => r.domain === c.domain).reduce((n, r) => n + r.value, 0);
    let soglia = 0;
    for (const [ids, verso] of [[aggiungi, 1], [togli, -1]] as const) {
      for (const id of ids) {
        const pr = amb.properties.find((x) => x.id === id);
        costo += verso * (pr?.values[c.domain] ?? 0);
        for (const s of pr?.shifts ?? []) if (!s.if && (s.kinds?.some((x) => generi.includes(x)) || s.skills?.includes(capId))) soglia += verso * s.steps * 2;
      }
    }
    return { costo, soglia };
  };
  /** Gli stati del luogo e del mondo che cambiano questa prova (§11.3, §11.4). */
  const perStati = (capId: string, sogliaId: string, l: string): { soglia: string[]; costo: string[] } => {
    const generi = amb.catalog.find((x) => x.id === sogliaId)!.kinds ?? [];
    const lu = luogo(l);
    const out = { soglia: [] as string[], costo: [] as string[] };
    const scrivi = (cambi: { costo: number; soglia: number }, quando: string, perche?: string) => {
      if (perche) quando = `${quando} (${perche})`;
      if (cambi.costo) out.costo.push(`${segno(cambi.costo)} se ${quando}`);
      if (cambi.soglia) out.soglia.push(`${segno(cambi.soglia)} alla soglia se ${quando}`);
    };
    for (const st of lu.states ?? []) scrivi(cambiDi(capId, generi, (st.add ?? []).filter((id) => !lu.properties.includes(id)), (st.remove ?? []).filter((id) => lu.properties.includes(id)), []), frase(st.if), st.phrase);
    for (const st of storia.states ?? []) {
      const qui = !st.where || st.where.places?.includes(l) || (st.where.outdoors && lu.outdoors);
      if (!qui) continue;
      for (const v of st.values) {
        if (v.id === st.initial) continue;
        scrivi(cambiDi(capId, generi, (v.add ?? []).filter((id) => !lu.properties.includes(id)), v.remove ?? [], v.lines ?? []), `hai segnato «${st.name}: ${v.name}»`);
      }
    }
    return out;
  };
  /** Una cosa detta per il libro: il nome, i posti, e che cosa serve per riconoscerla o sollevarla. */
  const cosaInLibro = (id: string) => {
    const c = storia.items.find((o) => o.id === id)!;
    const extra = [amb.slots ? postiParola(postiDi(id)) : "", c.holds ? `aggiunge ${postiParola(c.holds)}` : "", c.heavy ? `${c.heavy.text}` : "", c.recognize ? `se non ${c.recognize.any.map(frase).join(" e non ")}, per te è «${c.recognize.name.replace(/^./, (x) => x.toLowerCase())}» e non la puoi usare per ciò che è` : ""].filter(Boolean);
    return `${c.name.replace(/^./, (x) => x.toLowerCase())}${extra.length ? ` (${extra.join("; ")})` : ""}`;
  };

  /** Le ragioni che spostano la soglia e dipendono da chi legge: notizie, tratti, persone, stati d'animo, attrezzi, aiuti. */
  const variazioni = (capId: string, sogliaId: string, l: string, pr?: Check) => {
    const v = amb.catalog.find((x) => x.id === sogliaId)!;
    const generi = v.kinds ?? [];
    const out: string[] = [];
    for (const s of v.shifts ?? []) out.push(`${s.steps < 0 ? "−2" : "+2"} alla soglia se ${frase(s.if)}`);
    for (const t of amb.traits) for (const s of t.shifts ?? []) if (s.kinds?.some((x) => generi.includes(x)) || s.skills?.includes(capId)) if (!s.if || !("place" in s.if) || [s.if.place].flat().includes(l)) out.push(`${s.steps < 0 ? "−2" : "+2"} alla soglia se hai il tratto ${t.name.toUpperCase()}`);
    for (const st of amb.moods) for (const s of st.shifts ?? []) if (s.kinds?.some((x) => generi.includes(x)) || s.skills?.includes(capId)) out.push(`${s.steps < 0 ? "−2" : "+2"} alla soglia se sei ${st.name.toLowerCase()}`);
    // Le proprietà che una condizione annulla, come il buio con una luce accesa: se qui possono esserci e toccano questa prova.
    for (const pa of amb.properties) {
      if (!pa.cancelledBy || !puoEsserci(l, pa.id)) continue;
      if (pa.shifts?.some((s) => s.kinds?.some((x) => generi.includes(x)) || s.skills?.includes(capId))) out.push(`${annullaCon(pa.cancelledBy.if)} ignora ${proprietaInFrase(pa)}`);
    }
    for (const o of storia.items) if (o.tool && (o.tool.skills?.includes(capId) || o.tool.kinds?.some((x) => generi.includes(x)))) out.push(`+1 al tiro se hai ${o.name.toLowerCase()}`);
    if (pr?.person) {
      if (amb.socialSkills.trust.includes(capId)) out.push(`−2 alla soglia se ${persona(pr.person)} ha fiducia almeno 2, +2 se ha rancore almeno 2`);
      if (amb.socialSkills.fear.includes(capId)) out.push(`−2 alla soglia se ${persona(pr.person)} ha paura almeno 2`);
    }
    if (pr?.helper) out.push(`+1 al tiro con l'aiuto di ${persona(pr.helper)}, se ha fiducia almeno 2 o ti deve un favore; poi il debito scende di 1`);
    for (const s of pr?.shifts ?? []) out.push(`${s.steps < 0 ? "−2" : "+2"} alla soglia: ${s.text}`);
    if (v.needs) out.push(`${v.needs.text.split(":")[0]}: ${v.needs.any.map(frase).join(", oppure ")}`);
    out.push(...perStati(capId, sogliaId, l).soglia);
    return out;
  };

  const out: string[] = [];
  const p = (s = "") => out.push(s);

  // ---- testata
  p(`# ${storia.title}`);
  p();
  p(`### Un librogame di prova per ESPOSIZIONE 3.0`);
  p();
  p(`*Generato da \`strumento/motore\` a partire dagli stessi dati che si giocano sullo schermo. Ambientazione: ${amb.title}.*`);
  p();

  // ---- regole
  p(`## Come si gioca`);
  p();
  p(`Ti servono due dadi a sei facce, una matita e la scheda che trovi più avanti. Comincia dal paragrafo **1**. Ogni paragrafo racconta una situazione e ti offre delle scelte: scegline una e vai al paragrafo indicato.`);
  p();
  p(`**Le scelte chiuse.** Alcune scelte dicono «solo se…». Se la condizione non vale, non puoi sceglierle, ma ti dicono che cosa ti manca. Se una scelta non ti darebbe niente che non hai già, non serve sceglierla.${haSnodi ? " Una scelta segnata *senza ritorno* non si disfa: dopo averla presa, non si torna indietro." : ""}`);
  p();
  p(`**Il tempo.** Il tempo si misura in ore. Quando un paragrafo ti dice di segnare delle ore, annerisci le caselle del tempo sulla scheda e fai, in quest'ordine, le cose della sezione «Quando passa il tempo».`);
  p();
  p(`**Le prove.** Quando una scelta è una prova, prima di tirare ti fai il quadro, con quattro domande.`);
  p();
  p(`1. **Puoi?** Se la prova dice «serve…» e non hai quello che serve, non puoi tentarla.`);
  p(`2. **Ci riesci?** Prendi la soglia scritta nel paragrafo: se dice «qui», vale il numero di qui, per il momento del giorno in cui sei. Toglile 2 o aggiungile 2 per le ragioni scritte fra parentesi che valgono per te, ma **al massimo 2 in giù e 2 in su**. Questi 2 punti sono uno **scatto**: «uno scatto in più» vuol dire +2 alla soglia. Poi aggiungi al tiro il livello della capacità (Inesperto +0, Pratico +1, Esperto +2, Maestro +3), +1 per ogni attrezzo o aiuto (al massimo +2), −1 per ogni ferita lieve all'ambito della capacità, per ogni logorio allo stremo e per ogni stato d'animo che lo dice (al massimo −3). Se la soglia scende sotto 6, non tiri: riesci.`);
  p(`3. **Quanto ti costa?** Prendi il *costo di partenza* scritto nel paragrafo, aggiungi 1 per ogni aggravante vera, togli 1 per ogni preparazione. Il grado è il risultato, ma non sotto il Fondo della capacità e non sopra 2: **0 al coperto, 1 in vista, 2 allo scoperto**.`);
  p(`4. **Che cosa cambia?** Leggi la posta, cioè che cosa rischi. Se non ti piace, puoi ancora scegliere un'altra via.`);
  p();
  p(`Poi tiri due dadi e aggiungi i tuoi bonus. Confronta il totale con la soglia:`);
  p();
  p(`> **Supera la soglia di 4: in pieno. La raggiungi: riesci. Manca 1 o 2: quasi. Di più: non riesci.**`);
  p();
  p(`Il paragrafo ti dice dove andare in ogni caso. Poi segni il costo del tuo grado, con la tabella «Dopo il tiro».`);
  p();
  p(`**Il Quasi.** Quando manca 1 o 2, scegli tu fra tre possibilità. **Tutto**: vai al paragrafo del Riesci, e paghi come chi riesce allo scoperto, cioè una tacca di Traccia e il prezzo; se eri già allo scoperto, segna ciò che il Riesci ti dà e vai al paragrafo del rovescio${tuttoNegato ? " (ma non se il Riesci è la fine della storia: allora allo scoperto non puoi prendere tutto)" : ""}. **La metà**, se il paragrafo la offre: vai al suo paragrafo e paghi il costo del tuo grado. **Lasci perdere**: non ottieni niente, segni la voce del taccuino che avresti scoperto non riuscendo, e paghi solo una tacca di Traccia se eri in vista o allo scoperto.`);
  p();
  p(`**Ritentare.** Se non sei riuscito al coperto o in vista, o se hai lasciato perdere, puoi tornare al paragrafo della prova e ritentare: rifai il quadro, tiri, e dopo il tiro segni un'ora in più. Le prove segnate «una volta sola» non si ritentano.`);
  p();
  p(`**Il taccuino.** Quando un paragrafo ti dice di segnare una voce del taccuino, scrivi il suo numero nel taccuino della scheda e leggila fra «Le voci del taccuino», in fondo al libro: è una cosa che hai sentito dire. Leggi soltanto le voci che segni. Se un paragrafo te la fa verificare, scrivi una V accanto al numero. Alcune voci ti dicono di cancellarne un'altra: vuol dire che quella non era vera. Non tutto quello che si sente dire è vero.`);
  p();
  p(`**Le convinzioni.** Sulla scheda ci sono le cose che credi. Alcune scelte sono chiuse finché ci credi. In un luogo tranquillo, se hai segnato una voce che mette in dubbio una convinzione, puoi ripensarci: segna un'ora, e decidi se lasciarla andare o tenerla.`);
  p();
  if (storia.deductions.length) {
    p(`**Mettere insieme.** In un luogo tranquillo, se hai segnato certe voci del taccuino, puoi metterle insieme: segna un'ora e la voce nuova. ${storia.deductions.map((d) => `Le voci ${d.from.map(voce).sort((a, b) => a - b).join(" e ")} danno la voce ${voce(d.clue)}.`).join(" ")}`);
    p();
  }
  if (storia.combinations.length) {
    p(`**Le cose.** ${storia.combinations.map((c) => `${c.text}: se hai ${c.from.map((x) => cosa(x).toLowerCase()).join(" e ")}, cancellale e segna ${cosa(c.item).toLowerCase()}.`).join(" ")} Una cosa fragile usata come attrezzo si rovina a ogni «non riesci»; rovinata funziona ancora, rotta no.`);
    p();
  }
  if (amb.slots) {
    const conte = Object.keys(storia.protagonist.items).filter((id) => storia.items.find((o) => o.id === id)?.holds);
    p(`**Prendere e lasciare.** Quando un paragrafo dice «Qui c'è», puoi prendere quella cosa: segnala fra le tue cose, e scrivi accanto, nel paragrafo, «presa»; se ci torni, non c'è più. Una cosa nascosta la prendi solo se vale la condizione scritta accanto. Prendere non costa tempo, ma costa posto: a mani vuote porti ${postiParola(amb.slots.emptyHanded)}${conte.length ? `, e ${conte.map((id) => `${cosa(id).toLowerCase()} ne aggiunge ${NUMERI[storia.items.find((o) => o.id === id)!.holds!] ?? storia.items.find((o) => o.id === id)!.holds}`).join(", ")}` : ""}. Una cosa occupa un posto, una ingombrante due, le cose piccole nessuno; lo dice accanto a ogni cosa. Se non hai posto, per prendere devi lasciare qualcosa: cancellala dalla scheda e scrivi il suo nome nel margine del paragrafo in cui sei, e la ritrovi lì. Allo stesso modo puoi lasciare una cosa quando vuoi. Se un paragrafo ti dà una cosa per cui non hai posto, la cosa resta lì allo stesso modo.${amb.slots.wound ? ` ${amb.slots.wound.text.replace(/^./, (x) => x.toUpperCase())}.` : ""}${storia.people.some((x) => x.companion) ? " Un compagno ha i suoi posti: gli puoi dare le tue cose, e finché è con te le puoi usare come se le avessi tu. Se se ne va, lascia dove siete ciò che portava." : ""}`);
    p();
  }
  if (storia.states?.length) {
    p(`**Lo stato del mondo.** Alcuni paragrafi ti dicono di segnare uno stato del mondo. Spunta la sua casella sulla scheda; se dura qualche ora, scrivi le ore accanto e cancellane una ogni ora che passa: a zero, lo stato torna com'era. Finché lo hai segnato, cambia i luoghi: ${(storia.states ?? []).flatMap((st) => st.values.filter((v) => v.id !== st.initial && (v.add?.length || v.remove?.length || v.lines?.length)).map((v) => `«${st.name}: ${v.name}» ${[v.add?.length ? `porta ${v.add.map(proprietaNome).join(" e ")}` : "", v.remove?.length ? `toglie ${v.remove.map(proprietaNome).join(" e ")}` : "", ...(v.lines ?? []).map((r) => `${r.text} (${r.domain} ${segno(r.value)})`)].filter(Boolean).join(", ")} ${!st.where ? "in tutti i luoghi" : st.where.outdoors ? `nei luoghi all'aperto (${amb.places.filter((l) => l.outdoors).map((l) => l.name.replace(/^./, (x) => x.toLowerCase())).join(", ")})` : `in questi luoghi: ${st.where.places!.map((l) => luogo(l).name.replace(/^./, (x) => x.toLowerCase())).join(", ")}`}`)).join("; ")}.${(storia.states ?? []).flatMap((st) => st.values.filter((v) => v.onEnter?.length).map((v) => ` Quando segni «${st.name}: ${v.name}», segna anche: ${v.onEnter!.map(effetto).join("; ")}.`)).join("")} Gli altri stati li leggono i paragrafi. Le prove dicono quanto cambiano il costo e la soglia.`);
    p();
  }
  const compagni = storia.people.filter((x) => x.companion);
  if (compagni.length) {
    p(`**I compagni.** Qualcuno può venire con te. Finché è con te, in ogni prova in cui conosce la capacità puoi chiedergli di **aiutarti** (+1 al tiro, se si fida di te almeno 2 o ti deve un favore; poi il debito scende di 1) oppure di **farla al posto tuo**: usa il suo livello e i suoi tratti al posto dei tuoi, e se finisce in un rovescio le ferite sono sue e il suo rancore sale di 1. Se il rancore di un compagno arriva a 3, se ne va. Le sue ferite guariscono e peggiorano come le tue. ${compagni.map((x) => `${persona(x.id)}: ${Object.entries(x.companion!.skills).map(([k, v]) => `${cap(k).name} ${["Inesperta", "Pratica", "Esperta", "Maestra"][v]}`.replace(/a$/, x.feminine ? "a" : "o")).join(", ")}; ${x.companion!.traits.map(tratto).join(", ")}.`).join(" ")}`);
    p();
  }
  p(`**Le persone.** Sulla scheda ogni persona ha le sue caselle: fiducia, debito, paura, affetto, rancore. Chi si fida di te almeno 2 ti aiuta, se glielo chiedi; chi ce l'ha con te almeno 2 non ti aiuta. Quando un paragrafo ti dice di cambiare una casella, fallo.`);
  p();
  const conReazioni = storia.people.filter((x) => x.reactions?.length);
  if (conReazioni.length) {
    const reazione = (x: (typeof conReazioni)[number], r: NonNullable<(typeof x)["reactions"]>[number]) =>
      `${persona(x.id)}, se ${frase(r.if)}: ${Object.entries(r.change).map(([d, v]) => `${DIMENSIONI[d as keyof typeof DIMENSIONI]} ${segno(v!)}`).join(", ")} (${r.text}).`;
    p(`**Le reazioni.** Alcune persone reagiscono da sole a quello che fai, una volta sola, appena vale ciò che le fa reagire. Controlla qui quando un paragrafo ti dice di guardare se qualcuno reagisce, e ogni volta che segni qualcosa che una reazione nomina, come la Traccia di un luogo. Se una reazione scatta, cambia le caselle e fai un segno accanto, qui: non scatta più. ${conReazioni.flatMap((x) => x.reactions!.map((r) => reazione(x, r))).join(" ")}`);
    p();
  }
  const parlanti = storia.people.filter((x) => x.answers?.length);
  if (parlanti.length && storia.topics?.length) {
    // L'esempio è il primo argomento, nell'ordine dell'autore, con cui finisce almeno una voce.
    const esempio = storia.topics.find((a) => storia.clues.some((k) => k.topic === a.id));
    p(`**Le domande.** Alcune persone rispondono alle tue domande: ${parlanti.map((x) => personaInFrase(x.id)).join(", ").replace(/, ([^,]*)$/, " e $1")}. Molte voci del taccuino finiscono con un argomento${esempio ? `, per esempio «Puoi chiedere ${esempio.text}»` : ""}: se hai segnato una voce con quell'argomento, puoi chiederne a quelle persone nei paragrafi in cui ci sono, tranne a chi l'argomento riguarda. Una domanda non costa tempo. Cerca la persona fra «Le risposte», in fondo al libro, e leggi la risposta su quell'argomento: quella piena, se si fida di te quanto dice, altrimenti l'altra; se di quell'argomento non sa niente, leggi che cosa dice quando non sa. Se per un argomento ci sono più risposte, vale la prima che fa per te. Fai un segno accanto alla risposta che hai letto: non te la ridice, ma se poi si fida di più puoi tornare a chiedere.`);
    p();
  }
  if (storia.lies?.length) {
    const effettiBugia = (b: (typeof storia.lies)[number]) => (b.effects ? segna(b.effects).replace(/^ \*Segna: /, "").replace(/\.\*$/, "") : "fiducia −1, rancore +1");
    p(`**Le bugie.** Quando un paragrafo ti fa dire una bugia, scrivila fra le bugie della scheda: la persona ci crede. Appena vale ciò che gliela fa scoprire, ha scoperto che le hai mentito: scrivi «scoperta» accanto alla bugia e cambia le sue caselle. Controlla quando un paragrafo te lo ricorda. ${storia.lies.map((b) => `La bugia ${aChi(b.person)} (${b.text}): la scopre se ${frase(b.discovery)}; ${effettiBugia(b)}.`).join(" ")}`);
    p();
  }
  p(`**Crescere.** Ogni prova finita in «in pieno» o «riesci» dà una tacca alla capacità usata (una per paragrafo). Con ${amb.growth.marks[0]} tacche un Inesperto diventa Pratico, con altre ${amb.growth.marks[1]} un Pratico diventa Esperto. Maestro non si diventa senza un maestro.`);
  p();
  for (const s of storia.deadlines) {
    const cosaSuccede = [s.effects?.length ? `segna ${s.effects.map(effetto).join(", ")}` : "", s.onExpiry ? `vai subito al ${n(s.onExpiry)}` : ""].filter(Boolean).join(", e ");
    p(`**La scadenza.** ${s.name}: annerisci una casella ogni ${s.everyHours} ore. Quando anneriresti l'ultima${s.unless ? `, salvo se ${frase(s.unless)},` : ","} ${cosaSuccede}.`);
    p();
  }
  p(`**La morte.** Se muori, vai al ${n(storia.death)}. Nessuna prova può ucciderti senza che la sua posta lo dica prima.`);
  p();

  // ---- il tempo
  p(`### Quando passa il tempo`);
  p();
  const logorano = amb.properties.filter((x) => x.drains);
  // Dove vale una proprietà: i luoghi, raggruppati per i momenti in cui c'è. «la notte: la banchina, i magazzini».
  const doveVale = (id: string) => {
    const gruppi = new Map<string, string[]>();
    for (const l of amb.places) {
      const m = amb.periods.filter((x) => proprietaIn(l.id, x.id).includes(id)).map((x) => momentoBreve(x.id));
      if (!m.length) continue;
      const k = m.length === amb.periods.length ? "sempre" : m.join(" e ");
      gruppi.set(k, [...(gruppi.get(k) ?? []), l.name.replace(/^./, (x) => x.toLowerCase())]);
    }
    return [...gruppi].map(([k, l]) => `${k}: ${l.join(", ")}`).join("; ");
  };
  if (storia.states?.some((st) => st.values.some((v) => v.lasts))) p(`0. **Stati del mondo**: cancella un'ora dagli stati che durano; a zero, tornano com'erano.`);
  p(`1. **Scadenza**: se è il suo turno, annerisci una casella.`);
  p(`2. **Logorio**: ${amb.strains.filter((l) => l.everyHours > 0).map((l) => `${l.name} sale di uno stadio ogni ${l.everyHours} ore senza rimedio`).join("; ")}.${logorano.length ? ` ${logorano.map((x) => `Dove c'è ${x.name.toLowerCase()} (${doveVale(x.id)}), la ${amb.strains.find((l) => l.id === x.drains!.strain)!.name.toLowerCase()} sale di uno stadio anche ogni ${x.drains!.everyHours} ore passate lì di fila.`).join(" ")}` : ""} Se un logorio è allo stremo, fai una prova di ${cap(amb.endurance).name}: due dadi più il livello, meno 1, contro 8. Con «quasi» perdi un'ora; con «non riesci» succede quello che dice la tabella dei logorii.`);
  p(`3. **Stati d'animo**: quelli che passano col tempo passano.`);
  p(`4. **Ferite**: una ferita lieve guarisce dopo ${amb.wounds.lightHealsIn} ore; una grave non curata diventa mortale dopo ${amb.wounds.seriousTurnsMortalIn} ore; una ferita mortale non curata uccide dopo ${amb.wounds.mortalKillsIn} ore.`);
  p(`5. **Traccia**: in ogni luogo dove non hai lasciato Traccia nuova da ${amb.trace.fadesEveryHours} ore, la Traccia cala di uno.`);
  p(`6. **Imprevisto**, una volta sola per scelta: tira due dadi. Se il risultato è al massimo ${amb.trace.mishapUpTo.map((x, i) => `${x} (Traccia ${i})`).join(", ")} secondo la Traccia del luogo in cui sei, tira un dado sulla tabella degli imprevisti di quel luogo.`);
  p();

  // ---- confronto
  p(`### Il confronto`);
  p();
  p(`Alcuni paragrafi mettono davanti a te un avversario. Segna sulla scheda la sua **copertura** (al coperto, in vista, allo scoperto) e procedi a scambi:`);
  p();
  p(`1. Scegli una delle vie del paragrafo: una prova contro un punto debole, parlare (una volta sola), oppure andartene (non si tira).`);
  p(`2. Contro un punto debole: con «riesci» la sua copertura scende di quanto dice il punto debole, con «in pieno» di un grado in più; con «quasi» scegli se scoprirlo salendo tu di un grado, o lasciar perdere; con «non riesci» non lo scopri.`);
  p(`3. Se ora è allo scoperto si apre la finestra: scegli una delle fini del paragrafo, senza tirare.`);
  p(`4. Altrimenti reagisce. **Chi si chiude**, se la tua prova non è riuscita, si ricopre di un grado; se eri allo scoperto, scatta il suo pericolo. **Chi avanza** scende di un grado da solo; quando è in vista o allo scoperto ti è addosso e colpisce: fai una prova di difesa con ${amb.defense.map((x) => cap(x).name).join(" o ")}, al grado della tua ultima azione. Con «riesci» eviti il colpo; con «in pieno» lo eviti e lui si scopre di un grado; con «quasi» scegli fra la ferita dell'arma un grado più lieve e perdere qualcosa; con «non riesci» subisci la ferita dell'arma. Al coperto non ti raggiunge.`);
  p();

  // ---- scheda
  p(`## La tua scheda`);
  p();
  p(`| Capacità | Ambito | Partenza | Fondo | Livello | Tacche | Com'è andata la prima volta |`);
  p(`|---|---|---|---|---|---|---|`);
  for (const c of amb.skills) p(`| ${c.name} | ${c.domain} | ${c.base} | ${c.floor} | ${["Inesperto", "Pratico", "Esperto", "Maestro"][storia.protagonist.levels[c.id] ?? 0]} | | |`);
  p();
  p(`**Tratti:** ${storia.protagonist.traits.map(tratto).join(" · ")}. Tratti guadagnati: \_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_`);
  p();
  p(`**Cose:** ${Object.entries(storia.protagonist.items).map(([id, q]) => `${cosa(id)}${q > 1 ? ` (${q})` : ""}${amb.slots ? ` [${storia.items.find((o) => o.id === id)?.holds ? `aggiunge ${postiParola(storia.items.find((o) => o.id === id)!.holds!)}` : postiParola(postiDi(id))}]` : ""}`).join(", ")}.`);
  p();
  if (amb.slots) {
    const extra = Object.keys(storia.protagonist.items).reduce((k, id) => k + (storia.items.find((o) => o.id === id)?.holds ?? 0), 0);
    p(`**Posti:** ${"☐".repeat(amb.slots.emptyHanded)}${extra ? ` ┆ ${"☐".repeat(extra)} (con ${Object.keys(storia.protagonist.items).filter((id) => storia.items.find((o) => o.id === id)?.holds).map((id) => cosa(id).toLowerCase()).join(" e ")})` : ""}`);
    p();
  }
  if (storia.states?.length) {
    p(`**Il mondo:** ${storia.states.map((st) => `${st.name} ${st.values.filter((v) => v.id !== st.initial).map((v) => `☐ ${v.name}${v.lasts ? ", ore: \_\_\_\_\_\_" : ""}`).join(" ")}`).join(" · ")}`);
    p();
  }
  p(`**Protezioni:** ${storia.protagonist.protections.map((id) => `${amb.protections.find((x) => x.id === id)?.name}: ☐ intatta ☐ rovinata ☐ rotta`).join("; ")}. Una protezione declassa una ferita (${amb.protections.map((x) => x.against.join(", ")).join("; ")}) di un grado e scende di uno stato.`);
  p();
  p(`**Convinzioni:** ${storia.protagonist.beliefs.map((c) => `☐ «${convinzione(c)}»`).join(" · ")}`);
  p();
  p(`**Logorio:** ${amb.strains.map((l) => `${l.name}: ☐ ${l.stages.join(" ☐ ")}`).join(" · ")}`);
  p();
  p(`**Stati d'animo:** \_\_\_\_\_\_\_\_\_\_\_\_\_\_ (al massimo due)`);
  p();
  p(`**Ferite:** \_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_`);
  p();
  p(`**Traccia:** ${zone.map((z) => `${nomeZona(z)} ☐☐☐`).join(" · ")}${zone.length < amb.places.length ? ". I luoghi scritti insieme hanno una Traccia sola" : ""}`);
  p();
  p(`**Tempo:** ${amb.periods.map((m) => `${momentoBreve(m.id)} ${"☐".repeat(m.hours)}`).join(" · ")} (poi si ricomincia)`);
  p();
  for (const s of storia.deadlines) p(`**${s.name}:** ${"☐".repeat(s.boxes)}`);
  p();
  p(`**Parole chiave:** \_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_`);
  p();
  if (storia.lies?.length) {
    p(`**Bugie:** \_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_`);
    p();
  }
  if (storia.people.some((x) => x.companion)) {
    p(`**Con te:** \_\_\_\_\_\_\_\_\_\_\_\_ · ferite del compagno: \_\_\_\_\_\_\_\_\_\_\_\_`);
    p();
  }
  p(`**Le persone**`);
  p();
  p(`| Persona | Fiducia | Debito | Paura | Affetto | Rancore |`);
  p(`|---|---|---|---|---|---|`);
  for (const x of storia.people) {
    const d = (k: keyof typeof DIMENSIONI) => (k in x.bond ? `${x.bond[k]}` : "—");
    p(`| ${x.name} | ${d("trust")} | ${d("debt")} | ${d("fear")} | ${d("affection")} | ${d("grudge")} |`);
  }
  p();
  p(`**Il taccuino.** Scrivi qui il numero di ogni voce che segni; una V accanto quando la verifichi; una riga sopra quando la cancelli. Le voci si leggono in fondo al libro.`);
  p();
  p(Array.from({ length: Math.ceil(storia.clues.length / 8) }, () => Array.from({ length: 8 }, () => "\_\_\_\_\_\_").join(" · ")).join("  \n"));
  p();

  // ---- tabelle
  p(`## Le tabelle`);
  p();
  p(`### Le fasce`);
  p();
  p(`Quanto devono fare i dadi, cioè la soglia meno i tuoi bonus, e che cosa ti aspetta su 100 tiri:`);
  p();
  p(`| I dadi devono fare | In pieno | Riesci | Quasi | Non riesci |`);
  p(`|---|---|---|---|---|`);
  for (let d = 3; d <= 12; d++) {
    const f = bandsPercent(d);
    p(`| ${d} | ${f.full} | ${f.success} | ${f.almost} | ${f.failure} |`);
  }
  p();
  p(`### Dopo il tiro`);
  p();
  p(`| | Al coperto | In vista | Allo scoperto |`);
  p(`|---|---|---|---|`);
  p(`| **In pieno** | ottieni, e qualcosa in più | + una tacca di Traccia | + una tacca di Traccia e il prezzo |`);
  p(`| **Riesci** | ottieni | + una tacca di Traccia | + una tacca di Traccia e il prezzo |`);
  p(`| **Quasi** | tutto (+1 Traccia e il prezzo) · la metà · lasci perdere (la voce) | tutto (+1 Traccia e il prezzo) · la metà (+1 Traccia) · lasci perdere (la voce, +1 Traccia) | tutto (+1 Traccia e il rovescio) · la metà (+1 Traccia e il prezzo) · lasci perdere (la voce, +1 Traccia) |`);
  // Il travestimento (§28.5) è la cosa di una preparazione che vale finché la porti: senza, non c'è niente da perdere.
  p(`| **Non riesci** | segni la voce del taccuino | + una tacca di Traccia e un imprevisto del luogo | + una tacca di Traccia, sale il logorio del suo ambito,${amb.preparations.some((x) => x.duration === "item") ? " perdi il travestimento," : ""} vai al paragrafo del rovescio |`);
  p();
  p(`Il **prezzo** si paga riuscendo allo scoperto, o prendendo tutto nel Quasi. Se il paragrafo non lo dice, è la voce «prezzo» degli imprevisti del luogo. La Traccia non sale mai più di una tacca per prova.`);
  p();
  p(`### Le proprietà dei luoghi`);
  p();
  p(`Ti servono per capire perché la soglia e il costo cambiano. I paragrafi li hanno già calcolati.`);
  p();
  for (const pr of amb.properties) {
    const val = Object.entries(pr.values).filter(([, v]) => v).map(([a, v]) => `${a} ${segno(v!)}`).join(", ");
    const sp = maiuscola((pr.shifts ?? []).map((s) => `${s.text}: ${s.steps < 0 ? "−2" : "+2"} alla soglia`).join("; "));
    const lg = pr.drains ? `la ${amb.strains.find((l) => l.id === pr.drains!.strain)!.name.toLowerCase()} sale di uno stadio ogni ${pr.drains.everyHours} ore passate qui` : "";
    p(`- **${pr.name}**${val ? ` (costo: ${val})` : ""}${sp ? `. ${sp}` : ""}${pr.needs?.length ? `. ${maiuscola(pr.needs.map((s) => s.text).join("; "))}` : ""}${pr.cancelledBy ? `. ${maiuscola(pr.cancelledBy.text)}` : ""}${lg ? `. ${maiuscola(lg)}` : ""}.`);
  }
  p();
  p(`| Luogo | Proprietà | ${amb.periods.map((m) => momentoBreve(m.id)).join(" | ")} |`);
  p(`|---|---|${amb.periods.map(() => "---").join("|")}|`);
  for (const l of amb.places) p(`| ${l.name} | ${l.properties.map((id) => amb.properties.find((x) => x.id === id)?.name.toLowerCase()).join(", ") || "—"} | ${amb.periods.map((m) => proprietaIn(l.id, m.id).map((id) => amb.properties.find((x) => x.id === id)?.name.toLowerCase()).join(", ") || "—").join(" | ")} |`);
  p();
  p(`### I tratti`);
  p();
  for (const t of amb.traits) p(`- **${t.name}**: ${t.effectsText}.`);
  p();
  p(`### Gli stati d'animo`);
  p();
  for (const s of amb.moods) p(`- **${s.name}**: ${s.effectsText}. Passa ${s.fades.text}.`);
  p();
  p(`### Aggravanti (+1 ciascuna)`);
  p();
  for (const ag of amb.aggravators) {
    const q = ag.when;
    const quando = "traceHere" in q ? `la Traccia del luogo in cui sei è almeno ${q.traceHere}` : "strainOnDomain" in q ? "un logorio che tocca l'ambito della capacità è almeno al secondo stadio" : "sceneTag" in q ? `il paragrafo dice «${ag.text}»` : "itemProperty" in q ? `porti ${storia.items.filter((o) => o.properties?.includes(q.itemProperty)).map((o) => o.name.replace(/^./, (x) => x.toLowerCase())).join(" o ")}` : frase(q);
    p(`- *${ag.text}*: se ${quando}.`);
  }
  p();
  p(`### Preparazioni (−1 ciascuna, una per tipo)`);
  p();
  for (const x of amb.preparations) p(`- *${x.text}*: ${x.cost}; ${x.duration === "place" ? "vale finché resti nel luogo" : x.duration === "check" ? "vale per una prova" : `vale finché hai ${cosa(x.item!).toLowerCase()}`}.`);
  p();
  p(`### Logorii`);
  p();
  for (const l of amb.strains) p(`- **${l.name}** (${l.domains.join(", ")}): ${l.stages.join(" · ")}. Rimedio: ${l.remedy}. Se crolli: ${l.collapse.text}${segna(l.collapse.effects)}`);
  p();
  p(`### Armi`);
  p();
  p(`| Arma | Se sei in vista | Se sei allo scoperto |`);
  p(`|---|---|---|`);
  for (const ar of amb.weapons) p(`| ${ar.name} | ${SEVERITY_NAMES[ar.inSight]} | ${SEVERITY_NAMES[ar.inTheOpen]} |`);
  p();
  p(`### Imprevisti e prezzi`);
  p();
  for (const l of amb.places) {
    const voci = amb.repertoire.filter((v) => v.zone === l.zone && v.kind !== "price");
    const prezzi = amb.repertoire.filter((v) => v.zone === l.zone && v.kind === "price");
    if (!voci.length) continue;
    p(`**${l.name}** (tira un dado; se la voce non vale o il dado supera le voci, non succede niente):`);
    p();
    voci.forEach((v, i) => p(`${i + 1}. ${v.when ? `*Solo se ${frase(v.when)}:* ` : ""}${v.text}${segna(v.effects)}${v.goTo ? ` Vai al ${n(v.goTo)}.` : ""}`));
    for (const v of prezzi) p(`- *Prezzo:* ${v.text}${segna(v.effects)}`);
    p();
  }

  // ---- paragrafi
  p(`## I paragrafi`);
  p();
  const ordinate = [...storia.scenes].sort((a, b) => numero.get(a.id)! - numero.get(b.id)!);
  const provaInRiga = (s: Scene, c: Choice, pr: Check, req: string) => {
    const ammessi = momentiAmmessi(c.requires);
    const righe = (pr.lines ?? []).reduce((x, r) => x + r.value, 0);
    const sog = perMomento(ammessi.map((m) => ({ m, v: String(sogliaDi(pr.skill, pr.threshold, s.place, m)) })));
    const cost = perMomento(ammessi.map((m) => ({ m, v: segno(costoDi(pr.skill, s.place, m, righe)).replace("+", "") })));
    const costoStati = perStati(pr.skill, pr.threshold, s.place).costo;
    const nomeSoglia = SOGLIA_NOME[amb.catalog.find((x) => x.id === pr.threshold)!.threshold];
    const vari = variazioni(pr.skill, pr.threshold, s.place, pr);
    const c_ = cap(pr.skill);
    const meta = pr.half ? ("fallback" in pr.half ? (s.choices ?? []).find((x) => x.id === (pr.half as { fallback: string }).fallback)?.goTo : pr.half.goTo) : undefined;
    const dono = pr.bonus ? `segna anche: ${pr.bonus.text}${segna(pr.bonus.effects)}` : `segna anche ${notizia(pr.failure.clue)}`;
    const quasi = [`tutto (${n(pr.success.goTo)}, e paghi il prezzo)`, meta ? `la metà (${n(meta)})` : "", `lasci perdere (segna ${notizia(pr.failure.clue)} e resta qui)`].filter(Boolean).join(", ");
    const extra = [pr.oneShot ? "Una volta sola." : "", pr.price ? `Il prezzo, allo scoperto o prendendo tutto nel Quasi: ${pr.price.text}${segna(pr.price.effects)}` : ""].filter(Boolean).join(" ");
    const sogliaBase = amb.catalog.find((x) => x.id === pr.threshold)!.threshold;
    const sogliaTesto = `${nomeSoglia} (${sogliaBase})${sog === String(sogliaBase) ? "" : `, qui ${sog}`}`;
    return `- ${senzaRitorno(c.noReturn)}**Prova: ${c.text}**${req}. ${c_.name} (${c_.domain}, Fondo ${c_.floor}). Soglia ${sogliaTesto}${vari.length ? ` (${vari.join("; ")})` : ""}. Costo di partenza: ${cost}${(pr.lines ?? []).map((r) => ` (compresa la riga «${r.text}», ${segno(r.value)})`).join("")}${costoStati.length ? ` (${costoStati.join("; ")})` : ""}. *${pr.stake}* **In pieno**: ${n(pr.success.goTo)}, e ${dono} · **Riesci**: ${n(pr.success.goTo)}${segna(pr.success.effects)} · **Quasi**: scegli fra ${quasi} · **Non riesci**: segna ${notizia(pr.failure.clue)}, vai al ${n(pr.failure.goTo)}${segna(pr.failure.effects)}${pr.reversal ? `; allo scoperto, rovescio: ${n(pr.reversal.goTo)}${segna(pr.reversal.effects)}` : ""}.${extra ? ` ${extra}` : ""}`;
  };
  for (const s of ordinate) {
    const lu = luogo(s.place);
    p(`### ${numero.get(s.id)}`);
    p();
    // Le aggravanti che dipendono da un'etichetta della scena le dice il paragrafo: «Qui sono in tanti a guardare».
    const dette = amb.aggravators.flatMap((ag) => ("sceneTag" in ag.when && s.tags?.includes(ag.when.sceneTag) ? [/^qui /i.test(ag.text) ? maiuscola(ag.text) : `Qui ${ag.text}`] : []));
    p(`*${lu.name}.*${dette.map((d) => ` *${d}.*`).join("")}`);
    p();
    p(testo(s.text));
    if (s.onEnter?.length) {
      p();
      p(segna(s.onEnter).trim());
    }
    if (s.items?.length) {
      p();
      p(`*Qui c'è:* ${s.items.map((c) => `${cosaInLibro(c.item)}${(c.count ?? 1) > 1 ? ` ×${c.count}` : ""}${c.hidden ? `, *solo se ${frase(c.hidden.if)}*` : ""}`).join(" · ")}.`);
    }
    // Le persone a cui qui si possono fare domande (§31), con la loro presenza detta per esteso.
    if (!s.ending && storia.topics?.length) {
      for (const x of storia.people.filter((y) => y.answers?.length)) {
        const c = presenza(amb, storia, x.id, s.id);
        if (c === false) continue;
        p();
        p(`*${c === true ? "Qui" : `Se ${frase(c)}, qui`} c'è ${personaInFrase(x.id)}: puoi far${pronome(x.id)} domande su ciò che sai (vedi «Le risposte», in fondo).*`);
      }
    }
    p();
    if (s.ending) {
      p(`**Fine.** ${{ victory: "Ce l'hai fatta.", defeat: "La storia finisce qui.", death: "La tua storia finisce qui." }[s.ending.kind]}`);
      p();
      continue;
    }
    for (const c of s.choices ?? []) {
      const req = c.requires ? ` *(solo se ${frase(c.requires)})*` : "";
      if (c.check) p(provaInRiga(s, c, c.check, req));
      else p(`- ${c.fallback ? `*Ripiego, non si tira${c.noReturn ? ", senza ritorno" : ""}:* ` : senzaRitorno(c.noReturn)}${c.text}${req}.${segna(c.effects)} Vai al ${n(c.goTo ?? s.id)}.`);
    }
    if (lu.quiet && !s.confrontation) p(`- *Luogo tranquillo:* qui puoi ripensare a una convinzione o mettere insieme le voci del taccuino (un'ora), poi torni a questo paragrafo.`);
    if (s.confrontation) {
      const conf = s.confrontation;
      const avv = amb.opponents.find((x) => x.id === conf.opponent)!;
      const arma = avv.danger.weapon ? amb.weapons.find((x) => x.id === avv.danger.weapon) : undefined;
      p(`**Confronto con ${avv.name}**: ${avv.nature === "advances" ? "chi avanza" : "chi si chiude"}, parte ${["al coperto", "in vista", "allo scoperto"][avv.cover]}. Pericolo: ${arma ? `${arma.name} (in vista: ${SEVERITY_NAMES[arma.inSight]}; allo scoperto: ${SEVERITY_NAMES[arma.inTheOpen]})${avv.defenseThreshold ? `, difesa ${SOGLIA_NOME[amb.catalog.find((x) => x.id === avv.defenseThreshold)!.threshold]}` : ""}` : `${avv.danger.social} (vai al ${n(conf.ifCaught!)})`}. Vuole ${avv.motive.wants}; smette ${avv.motive.stopsIf}; ${avv.motive.keepsWord ? "mantiene la parola" : "non mantiene la parola"}.`);
      p();
      const cost = (capId: string) => perMomento(amb.periods.map((m) => ({ m: m.id, v: segno(costoDi(capId, s.place, m.id, 0)).replace("+", "") })));
      for (const pd of avv.weakPoints) {
        const sog = perMomento(amb.periods.map((m) => ({ m: m.id, v: String(sogliaDi(pd.skill, pd.threshold, s.place, m.id)) })));
        p(`- **Punto debole: ${pd.text}**${pd.requires ? ` *(solo se ${frase(pd.requires)})*` : ""}. ${cap(pd.skill).name}, soglia ${sog}, costo di partenza ${cost(pd.skill)}. Se riesci, lo scopri di ${pd.grades === 1 ? "un grado" : "due gradi"}.`);
      }
      if (conf.talk) p(`- **Parlare, una volta sola: ${conf.talk.text}**${conf.talk.requires ? ` *(solo se ${frase(conf.talk.requires)})*` : ""}. ${cap(conf.talk.skill).name}, soglia ${perMomento(amb.periods.map((m) => ({ m: m.id, v: String(sogliaDi(conf.talk!.skill, conf.talk!.threshold, s.place, m.id)) })))}, costo di partenza ${cost(conf.talk.skill)}. Se riesci, vai al ${n(conf.talk.success.goTo)}.${segna(conf.talk.success.effects)} Se non riesci, reagisce.`);
      p(`- *Ripiego, non si tira:* ${conf.leave.text}.${segna(conf.leave.effects)} Vai al ${n(conf.leave.goTo)}.`);
      p(`- **Finestra** (quando è allo scoperto, senza tirare): ${conf.endings.map((f) => `${senzaRitorno(f.noReturn)}${f.text}${segna(f.effects)} → ${n(f.goTo)}`).join(" · ")}.`);
    }
    p();
  }

  // ---- le voci del taccuino, da leggere soltanto quando le segni
  p(`## Le voci del taccuino`);
  p();
  p(`*Leggi una voce soltanto quando un paragrafo ti dice di segnarla.*`);
  p();
  const perNumero = [...storia.clues].sort((a, b) => voce(a.id) - voce(b.id));
  for (const k of perNumero) {
    const smentisce = storia.clues.filter((x) => x.disprovedBy?.includes(k.id)).map((x) => voce(x.id));
    const contrasto = (k.conflictsWith ?? []).map(voce);
    const dubbi = storia.beliefs.filter((c) => c.doubtedBy.includes(k.id)).map((c) => `«${c.text}»`);
    const note = [
      smentisce.length ? `Se hai segnato ${smentisce.length === 1 ? `la voce ${smentisce[0]}` : `le voci ${smentisce.join(" e ")}`}, cancella${smentisce.length === 1 ? "la" : "le"}: non era vera.` : "",
      contrasto.length ? `Non può essere vera insieme ${contrasto.length === 1 ? `alla voce ${contrasto[0]}` : `alle voci ${contrasto.join(" e ")}`}.` : "",
      dubbi.length ? `Mette in dubbio la convinzione ${dubbi.join(" e ")}.` : "",
      k.topic ? `Puoi chiedere ${storia.topics?.find((a) => a.id === k.topic)?.text}.` : "",
    ].filter(Boolean);
    p(`**${voce(k.id)}.** ${k.text}${note.length ? ` *${note.join(" ")}*` : ""}`);
    p();
  }

  // ---- le risposte alle domande (§31)
  const conRisposte = storia.people.filter((x) => x.answers?.length);
  if (conRisposte.length && storia.topics?.length) {
    p(`## Le risposte`);
    p();
    p(`*Leggi una risposta soltanto quando fai la domanda, e fai un segno accanto.*`);
    p();
    const maiuscola = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);
    for (const x of conRisposte) {
      p(`**${x.name}.** Quando non sa: ${x.dontKnow ?? "«Non ne so niente.»"}`);
      p();
      for (const r of x.answers!) {
        const arg = storia.topics.find((a) => a.id === r.topic)!;
        const fid = r.trust ?? 2;
        const altrimenti = r.guarded ? ` · Altrimenti: ${r.guarded.text}${segna(r.guarded.effects)}` : fid > 0 ? " · Altrimenti, risponde come quando non sa." : "";
        p(`- *${maiuscola(arg.text)}*${r.if ? ` (se ${frase(r.if)})` : ""}. ${fid > 0 ? `Se si fida di te almeno ${fid}: ` : ""}${r.text}${segna(r.effects)}${altrimenti}`);
      }
      p();
    }
  }
  return out.join("\n");
}
