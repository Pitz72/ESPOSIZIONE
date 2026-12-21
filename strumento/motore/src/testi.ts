/**
 * I testi e le loro chiavi (§48.5). Ogni testo che chi gioca legge o ascolta ha una chiave, ricavata
 * dagli id dei dati: «story.scenes.archivio.choices.sottrarre.text». L'autore non la scrive e non ci
 * pensa: continua a mettere le parole accanto alle regole, nella sua lingua. La traduzione e la voce si
 * legano alla chiave.
 *
 * Una traduzione è un file a parte: per ogni chiave, il testo di partenza e quello tradotto. Il testo di
 * partenza serve a due cose. Chi traduce lo ha sotto gli occhi; e quando l'autore corregge una frase, la
 * traduzione rimasta indietro si riconosce, invece di dire una cosa vecchia.
 *
 * Quali campi sono testi lo dice schema/testi.json, ricavato dai tipi: sono quelli di tipo `Words` in src/tipi.ts.
 */

import type { Setting, Story } from "./tipi.ts";
import mappa from "../schema/testi.json" with { type: "json" };
import type { Schema } from "./schema.ts";

/** Una traduzione di un'ambientazione o di una storia. */
export interface Translation {
  /** Di che cosa: l'id dell'ambientazione o della storia. */
  of: string;
  part: "setting" | "story";
  /** La lingua in cui si traduce: «en». */
  language: string;
  texts: Record<string, TranslatedText>;
}
export interface TranslatedText {
  /** Il testo nella lingua dell'autore, com'era quando si è tradotto. */
  source: string;
  /** Il testo tradotto. Vuoto se manca: il gioco usa quello di partenza. */
  text: string;
  /** Il testo di partenza è cambiato dopo la traduzione: va rivista. */
  review?: true;
}

type Parte = "setting" | "story";

/** Come si chiama un elemento di un elenco: il suo id; una risposta, dal suo argomento; una strada, dai suoi luoghi; se no, il suo posto. */
function nomeElemento(x: unknown, i: number, visti: Map<string, number>): string {
  const o = (x && typeof x === "object" ? x : {}) as { id?: unknown; topic?: unknown; between?: unknown };
  const base = typeof o.id === "string" ? o.id : typeof o.topic === "string" ? o.topic : Array.isArray(o.between) ? o.between.join("-") : undefined;
  if (base === undefined) return String(i + 1);
  // Due risposte sullo stesso argomento: la prima tiene il nome, le altre prendono un numero.
  const n = (visti.get(base) ?? 0) + 1;
  visti.set(base, n);
  return n === 1 ? base : `${base}-${n}`;
}

/** Percorre i dati seguendo la mappa dei testi, e per ogni testo chiama `f` con la sua chiave. Restituisce i dati con i testi che `f` risponde. */
function percorri<T>(dati: T, parte: Parte, f: (chiave: string, testo: string) => string): T {
  const radice = mappa[parte] as unknown as Schema;
  const definizione = (s: Schema): { s: Schema; nome?: string } => {
    if (!s.$ref) return { s };
    return { s: radice.$defs![s.$ref], nome: s.$ref };
  };
  const passo = (v: unknown, s0: Schema, chiave: string): unknown => {
    const { s, nome } = definizione(s0);
    if (nome === "Words") return typeof v === "string" ? f(chiave, v) : v;
    if (s.anyOf) {
      const tipo = Array.isArray(v) ? "array" : typeof v;
      const variante = s.anyOf.find((x) => {
        const d = definizione(x);
        if (d.s.type !== tipo) return false;
        return tipo !== "object" || (Object.keys(v as object).every((k) => k in (d.s.properties ?? {})) && (d.s.required ?? []).every((k) => k in (v as object)));
      });
      return variante ? passo(v, variante, chiave) : v;
    }
    if (Array.isArray(v)) {
      const visti = new Map<string, number>();
      return v.map((x, i) => {
        const sx = s.prefixItems?.[i] ?? s.items;
        return sx ? passo(x, sx, `${chiave}.${nomeElemento(x, i, visti)}`) : x;
      });
    }
    if (v && typeof v === "object") {
      return Object.fromEntries(Object.entries(v).map(([k, x]) => {
        const sx = s.properties?.[k] ?? (typeof s.additionalProperties === "object" ? s.additionalProperties : undefined);
        return [k, sx && k !== "$schema" ? passo(x, sx, `${chiave}.${k}`) : x];
      }));
    }
    return v;
  };
  return passo(dati, radice, parte) as T;
}

/** Tutti i testi di un'ambientazione o di una storia, con la loro chiave, nell'ordine in cui sono scritti. */
export function textsOf(dati: Setting | Story, parte: Parte): Map<string, string> {
  const out = new Map<string, string>();
  percorri(dati, parte, (chiave, testo) => {
    out.set(chiave, testo);
    return testo;
  });
  return out;
}

/** I dati con i testi di una traduzione al posto dei loro. Dove la traduzione manca, o è di un'altra frase, resta il testo dell'autore. */
export function traduci<T extends Setting | Story>(dati: T, parte: Parte, t: Translation | undefined): T {
  if (!t) return dati;
  if (t.part !== parte || t.of !== dati.id) throw new Error(`Questa traduzione è di «${t.of}»: qui serve quella di «${dati.id}».`);
  // Se un pezzo ha cambiato posto senza cambiare parole, la sua traduzione lo segue anche prima che il file sia aggiornato.
  const perTesto = new Map(Object.values(t.texts).filter((x) => x.text && !x.review).map((x) => [x.source, x.text]));
  return percorri(dati, parte, (chiave, testo) => {
    const x = t.texts[chiave];
    return x && x.text && x.source === testo && !x.review ? x.text : perTesto.get(testo) ?? testo;
  });
}

/**
 * Il file di una traduzione, nuovo o da aggiornare. Si tiene tutto ciò che vale ancora. Se una frase è cambiata,
 * la sua traduzione resta e si segna da rivedere. Se una frase ha cambiato posto senza cambiare parole (un pezzo
 * di testo aggiunto prima, un paragrafo spostato), la traduzione la segue.
 */
export function translationFor(dati: Setting | Story, parte: Parte, language: string, prima?: Translation): Translation {
  const vecchi = prima?.texts ?? {};
  const perTesto = new Map<string, TranslatedText>();
  for (const x of Object.values(vecchi)) if (x.text && !x.review && !perTesto.has(x.source)) perTesto.set(x.source, x);
  const texts: Record<string, TranslatedText> = {};
  const ora = textsOf(dati, parte), frasi = new Set(ora.values());
  for (const [chiave, source] of ora) {
    const v = vecchi[chiave];
    if (v && v.source === source) texts[chiave] = v;
    else if (perTesto.has(source)) texts[chiave] = { source, text: perTesto.get(source)!.text };
    // Se la frase di prima c'è ancora altrove, questa è nuova: ha soltanto preso il suo posto.
    else if (v?.text && !frasi.has(v.source)) texts[chiave] = { source, text: v.text, review: true };
    else texts[chiave] = { source, text: "" };
  }
  return { of: dati.id, part: parte, language, texts };
}

/** Come sta una traduzione rispetto ai testi di adesso: quanti ne ha, quali mancano, quali sono da rivedere, quali non servono più. */
export function translationReport(dati: Setting | Story, parte: Parte, t: Translation): { total: number; missing: string[]; review: string[]; unused: string[] } {
  const ora = textsOf(dati, parte);
  const missing: string[] = [], review: string[] = [];
  for (const [chiave, testo] of ora) {
    const x = t.texts[chiave];
    if (!x || !x.text) missing.push(chiave);
    else if (x.review || x.source !== testo) review.push(chiave);
  }
  return { total: ora.size, missing, review, unused: Object.keys(t.texts).filter((k) => !ora.has(k)) };
}

/**
 * La chiave di ogni oggetto dei dati, per dirla accanto ai testi nella vista e negli eventi. Vale per i dati
 * con cui il motore gioca: le scelte della mappa, che il motore aggiunge da sé, non hanno un testo dell'autore.
 */
export function chiaviDegliOggetti(amb: Setting, storia: Story): WeakMap<object, string> {
  const m = new WeakMap<object, string>();
  const scorri = (x: unknown, chiave: string): void => {
    if (!x || typeof x !== "object") return;
    if (Array.isArray(x)) {
      const visti = new Map<string, number>();
      x.forEach((y, i) => scorri(y, `${chiave}.${nomeElemento(y, i, visti)}`));
      return;
    }
    if ("route" in x) return;
    m.set(x, chiave);
    for (const [k, y] of Object.entries(x)) scorri(y, `${chiave}.${k}`);
  };
  scorri(amb, "setting");
  scorri(storia, "story");
  return m;
}
