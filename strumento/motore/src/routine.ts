/**
 * Le routine delle persone (§11.6). L'autore dice una volta dove sta ciascuno: Bressan
 * all'archivio all'alba, di giorno e di sera; Zeno sempre al Gallo; Teodoro nella stiva
 * finché nessuno lo mette fuori combattimento. Il motore ne ricava tre cose:
 *
 * - la condizione `{ "here": "bressan" }`, che vale quando la persona è nella scena in cui sei;
 * - le prove fatte con una persona, o con il suo aiuto, che si chiudono da sole quando lei
 *   non c'è: l'autore non deve ripetere in ogni scelta a che ora la si trova;
 * - per il librogame, che non può chiedere al motore, le stesse presenze scritte per esteso
 *   come condizioni sul momento e sulla memoria.
 *
 * Dove sta una persona adesso lo dice `doveSta`, in stato.ts, che legge la partita.
 */

import type { Ambientazione, Condizione, Persona, Storia, VoceRoutine } from "./tipi.ts";
import { ingressi } from "./mappa.ts";

/** La scena di una voce della routine: quella scritta, oppure la scena d'ingresso del luogo. */
export function scenaDellaVoce(v: VoceRoutine, ingresso: Map<string, string>): string | undefined {
  return v.scene ?? (v.place ? ingresso.get(v.place) : undefined);
}

/** Il nome di una persona dentro una frase: «Bressan, l'archivista» → «Bressan»; «Il capitano Serra» → «il capitano Serra». */
export function nomeInFrase(p: Persona): string {
  const n = p.name.split(",")[0];
  return /^(Il |Lo |La |L'|I |Gli |Le )/.test(n) ? n.charAt(0).toLowerCase() + n.slice(1) : n;
}

/** I momenti di una voce, oppure niente se valgono tutti. */
function momentiDi(amb: Ambientazione, v: VoceRoutine): string[] | undefined {
  if (!v.periods) return undefined;
  return amb.periods.every((m) => v.periods!.includes(m.id)) ? undefined : v.periods;
}

/** La condizione di una voce: il momento e la memoria. `true` se vale sempre. */
function condizioneVoce(amb: Ambientazione, v: VoceRoutine): Condizione | true {
  const parti: Condizione[] = [];
  const m = momentiDi(amb, v);
  if (m) parti.push({ period: m });
  if (v.if) parti.push(v.if);
  return parti.length === 0 ? true : parti.length === 1 ? parti[0] : { all: parti };
}

/**
 * Quando la routine mette una persona in una scena, detto come condizione: `true` se c'è
 * sempre, `false` se non c'è mai. Conta la prima voce che vale, quindi una voce precedente
 * che porta altrove, se vale, tiene la persona lontana: la si nega, tranne quando i suoi
 * momenti non hanno niente in comune con quelli della voce. Il compagno non conta qui.
 */
export function presenza(amb: Ambientazione, storia: Storia, persona: string, scena: string): Condizione | boolean {
  const def = storia.people.find((x) => x.id === persona);
  const ingresso = ingressi(storia);
  const voci = def?.routine ?? [];
  const casi: Condizione[] = [];
  for (const [i, v] of voci.entries()) {
    const c = condizioneVoce(amb, v);
    if (scenaDellaVoce(v, ingresso) === scena) {
      const mie = momentiDi(amb, v);
      const prima: Condizione[] = [];
      for (const w of voci.slice(0, i)) {
        if (scenaDellaVoce(w, ingresso) === scena) continue; // già contata: se valeva, eri qui comunque
        const sue = momentiDi(amb, w);
        if (mie && sue && !sue.some((m) => mie.includes(m))) continue; // non possono valere insieme
        const cw = condizioneVoce(amb, w);
        if (cw === true) return casi.length ? (casi.length === 1 ? casi[0] : { any: casi }) : false;
        prima.push({ not: cw });
      }
      const parti = [...prima, ...(c === true ? [] : [c])];
      if (parti.length === 0) return true;
      casi.push(parti.length === 1 ? parti[0] : { all: parti });
    } else if (c === true) break; // una voce che vale sempre: quelle dopo non contano
  }
  return casi.length === 0 ? false : casi.length === 1 ? casi[0] : { any: casi };
}

/**
 * Una condizione con le presenze scritte per esteso: `here` diventa il momento e la memoria
 * in cui la routine porta la persona nella scena. Serve a chi non può chiedere al motore,
 * il librogame (§48.1). `true` e `false` dicono che la condizione vale sempre, o mai.
 */
export function esplicita(c: Condizione, qui: (persona: string) => Condizione | boolean): Condizione | boolean {
  if ("here" in c) return qui(c.here);
  if ("all" in c) {
    const xs = c.all.map((x) => esplicita(x, qui));
    if (xs.includes(false)) return false;
    const r = xs.filter((x): x is Condizione => x !== true);
    return r.length === 0 ? true : r.length === 1 ? r[0] : { all: r };
  }
  if ("any" in c) {
    const xs = c.any.map((x) => esplicita(x, qui));
    if (xs.includes(true)) return true;
    const r = xs.filter((x): x is Condizione => x !== false);
    return r.length === 0 ? false : r.length === 1 ? r[0] : { any: r };
  }
  if ("not" in c) {
    const x = esplicita(c.not, qui);
    return x === true ? false : x === false ? true : nega(x);
  }
  return c;
}

/** Il contrario di una condizione, nella forma più semplice: «non ha la parola chiave» invece di «non vale: ha la parola chiave». */
function nega(c: Condizione): Condizione {
  if ("fact" in c) return { notFact: c.fact };
  if ("notFact" in c) return { fact: c.notFact };
  if ("not" in c) return c.not;
  return { not: c };
}

/** C'è una condizione `here` per questa persona? */
function chiede(c: Condizione | undefined, persona: string): boolean {
  if (!c) return false;
  if ("here" in c) return c.here === persona;
  if ("all" in c) return c.all.some((x) => chiede(x, persona));
  if ("any" in c) return c.any.some((x) => chiede(x, persona));
  if ("not" in c) return chiede(c.not, persona);
  return false;
}

/** «l'alba, il giorno o la sera»; se i momenti sono più della metà, «sempre, tranne la notte». */
export function quandoAParole(amb: Ambientazione, momenti: string[]): string {
  const breve = (id: string) => amb.periods.find((m) => m.id === id)?.name.split(",")[0] ?? id;
  const elenco = (ids: string[], e: string) => (ids.length <= 1 ? ids.map(breve).join("") : `${ids.slice(0, -1).map(breve).join(", ")} ${e} ${breve(ids[ids.length - 1])}`);
  const fuori = amb.periods.map((m) => m.id).filter((m) => !momenti.includes(m));
  return momenti.length * 2 > amb.periods.length ? `sempre, tranne ${elenco(fuori, "e")}` : elenco(momenti, "o");
}

/** Che cosa serve, detto a chi gioca, perché una persona sia qui: «che ci sia Bressan (sempre, tranne la notte)». */
function chiServe(amb: Ambientazione, storia: Storia, persona: string, scena: string): string {
  const def = storia.people.find((x) => x.id === persona)!;
  const c = presenza(amb, storia, persona, scena);
  const quando = typeof c === "object" && "period" in c ? ` (${quandoAParole(amb, [c.period].flat())})` : "";
  return `che ci sia ${nomeInFrase(def)}${quando}`;
}

/**
 * La storia con le presenze al loro posto: una prova fatta con una persona che ha una
 * routine, o con il suo aiuto, chiede che la persona sia qui. Se l'autore non ha scritto
 * che cosa manca, lo scrive il motore. Non tocca le scelte che già chiedono `here` per
 * quella persona, né quelle dove la persona c'è sempre.
 */
export function conRoutine(amb: Ambientazione, storia: Storia): Storia {
  const conVoci = new Set(storia.people.filter((x) => x.routine?.length).map((x) => x.id));
  if (!conVoci.size) return storia;
  const scene = storia.scenes.map((sc) => {
    let cambiata = false;
    const scelte = (sc.choices ?? []).map((s) => {
      const chi = [s.check?.person, s.check?.helper].filter((x): x is string => !!x && conVoci.has(x));
      const da = [...new Set(chi)].filter((x) => presenza(amb, storia, x, sc.id) !== true && !chiede(s.requires, x));
      if (!da.length) return s;
      cambiata = true;
      const qui: Condizione[] = da.map((x) => ({ here: x }));
      const tutte = [...(s.requires ? [s.requires] : []), ...qui];
      const requisito = tutte.length === 1 ? tutte[0] : { all: tutte };
      const serve = da.map((x) => chiServe(amb, storia, x, sc.id)).join(", e ");
      const richiede = s.hideIfClosed ? s.requiresText : s.requiresText ? `${s.requiresText}, e ${serve}` : serve;
      return { ...s, requires: requisito, ...(richiede ? { requiresText: richiede } : {}) };
    });
    return cambiata ? { ...sc, choices: scelte } : sc;
  });
  return { ...storia, scenes: scene };
}
