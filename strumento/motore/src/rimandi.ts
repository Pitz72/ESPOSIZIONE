/**
 * I rimandi fra i dati: ogni condizione e ogni effetto nomina fatti, notizie, persone, momenti,
 * zone, e un nome scritto male non dà errori nel gioco. La condizione non vale mai, e una via
 * resta chiusa per sempre. Qui si trovano tutte le condizioni e tutti gli effetti, dovunque stiano:
 * lo schema dice quali pezzi dei dati lo sono, quindi non ne scappa nessuno, nemmeno quelli che
 * il formato avrà domani. E si controlla che ogni elenco abbia id tutti diversi.
 */

import type { Condition, Effect, Setting, Story } from "./tipi.ts";
import { trovaNeiDati } from "./schema.ts";

export interface Trovato<T> {
  dove: string;
  valore: T;
}
export interface Rilievo {
  dove: string;
  testo: string;
}

export function condizioniOvunque(amb: Setting, storia: Story): Array<Trovato<Condition>> {
  return [...trovaNeiDati<Condition>(amb, "ambientazione", "Condition"), ...trovaNeiDati<Condition>(storia, "storia", "Condition")];
}
export function effettiOvunque(amb: Setting, storia: Story): Array<Trovato<Effect>> {
  return [...trovaNeiDati<Effect>(amb, "ambientazione", "Effect"), ...trovaNeiDati<Effect>(storia, "storia", "Effect")];
}

/** Che cosa nomina ogni chiave, e come si dice quando non c'è. */
type Che = "fatto" | "misura" | "cosa" | "notizia" | "convinzione" | "tratto" | "stato d'animo" | "persona" | "compagno" | "zona" | "momento" | "luogo" | "logorio" | "filo" | "scadenza" | "bugia" | "proprietà" | "ambito" | "capacità" | "preparazione" | "soglia" | "arma" | "protezione";
const MANCA: Record<Che, string> = {
  fatto: "Fatto non dichiarato", misura: "Misura inesistente", cosa: "Cosa inesistente", notizia: "Notizia inesistente", convinzione: "Convinzione inesistente",
  tratto: "Tratto inesistente", "stato d'animo": "Stato d'animo inesistente", persona: "Persona inesistente", compagno: "Non è un compagno", zona: "Zona inesistente",
  momento: "Momento inesistente", luogo: "Luogo inesistente", logorio: "Logorio inesistente", filo: "Filo inesistente", scadenza: "Scadenza inesistente",
  bugia: "Bugia inesistente", proprietà: "Proprietà inesistente", ambito: "Ambito inesistente", capacità: "Capacità inesistente", preparazione: "Preparazione inesistente",
  soglia: "Soglia non in catalogo", arma: "Arma inesistente", protezione: "Protezione inesistente",
};
const NELLE_CONDIZIONI: Record<string, Che> = {
  fact: "fatto", notFact: "fatto", measure: "misura", item: "cosa", clue: "notizia", notClue: "notizia", trait: "tratto", belief: "convinzione", mood: "stato d'animo",
  person: "persona", know: "persona", wouldBetray: "persona", companion: "compagno", here: "persona", companionTrait: "tratto", trace: "zona", period: "momento", place: "luogo",
  strain: "logorio", thread: "filo", deadline: "scadenza", lie: "bugia", lieFound: "bugia", property: "proprietà",
};
const NEGLI_EFFETTI: Record<string, Che> = {
  fact: "fatto", removeFact: "fatto", measure: "misura", item: "cosa", break: "cosa", find: "cosa", recognize: "cosa", clue: "notizia", verify: "notizia", belief: "convinzione",
  removeBelief: "convinzione", trait: "tratto", removeTrait: "tratto", person: "persona", know: "persona", companion: "compagno", dismiss: "compagno", mood: "stato d'animo",
  endMood: "stato d'animo", trace: "zona", strain: "logorio", remedy: "logorio", thread: "filo", deadline: "scadenza", preparation: "preparazione", mark: "capacità", lie: "bugia",
};

/** I rimandi a cose che non ci sono, con il punto preciso dei dati in cui stanno. */
export function rimandiRotti(amb: Setting, storia: Story): Rilievo[] {
  const ids = (xs: Array<{ id: string }> | undefined) => new Set((xs ?? []).map((x) => x.id));
  const capacita = ids(amb.skills);
  const ci: Record<Che, Set<string>> = {
    // Un maestro si dichiara con un fatto «maestro:capacità», che il motore legge da sé (§39).
    fatto: new Set([...ids(storia.facts), ...[...capacita].map((c) => `maestro:${c}`)]),
    misura: ids(storia.measures), cosa: ids(storia.items), notizia: ids(storia.clues), convinzione: ids(storia.beliefs), tratto: ids(amb.traits),
    "stato d'animo": ids(amb.moods), persona: ids(storia.people), compagno: ids(storia.people.filter((x) => x.companion)), zona: new Set(amb.places.map((l) => l.zone)),
    momento: ids(amb.periods), luogo: ids(amb.places), logorio: ids(amb.strains), filo: ids(storia.threads), scadenza: ids(storia.deadlines), bugia: ids(storia.lies),
    proprietà: ids(amb.properties), ambito: ids(amb.domains), capacità: capacita, preparazione: ids(amb.preparations), soglia: ids(amb.catalog), arma: ids(amb.weapons),
    protezione: ids(amb.protections),
  };
  const out: Rilievo[] = [];
  const guarda = (che: Che, id: string | undefined, dove: string) => {
    if (id !== undefined && !ci[che].has(id)) out.push({ dove, testo: `${MANCA[che]}: ${id}.` });
  };
  const stati = new Map((storia.states ?? []).map((s) => [s.id, s]));
  const statoOk = (id: string, valori: string[], dove: string) => {
    const s = stati.get(id);
    if (!s) out.push({ dove, testo: `Stato del mondo inesistente: ${id}.` });
    else for (const v of valori) if (!s.values.some((x) => x.id === v)) out.push({ dove, testo: `Lo stato ${id} non ha il valore ${v}.` });
  };
  const ognuno = (x: object, tavola: Record<string, Che>, dove: string) => {
    // La prima chiave di una condizione o di un effetto dice che cos'è.
    const k = Object.keys(x).find((y) => y in tavola);
    if (k) for (const id of [(x as Record<string, unknown>)[k]].flat()) if (typeof id === "string") guarda(tavola[k], id, dove);
  };

  for (const { dove, valore: c } of condizioniOvunque(amb, storia)) {
    ognuno(c, NELLE_CONDIZIONI, dove);
    if ("state" in c) statoOk(c.state, [c.value].flat(), dove);
    if ("itemProperty" in c && !storia.items.some((o) => o.properties?.includes(c.itemProperty))) out.push({ dove, testo: `Nessuna cosa della storia ha la proprietà «${c.itemProperty}».` });
  }
  for (const { dove, valore: e } of effettiOvunque(amb, storia)) {
    if (!("trace" in e && e.trace === "qui")) ognuno(e, NEGLI_EFFETTI, dove);
    if ("state" in e) statoOk(e.state, [e.value], dove);
    if ("wound" in e) {
      guarda("ambito", e.wound.domain, dove);
      guarda("tratto", e.wound.scar, dove);
    }
  }

  // Ciò che si nomina fuori dalle condizioni e dagli effetti, e che nel gioco darebbe un errore o non farebbe niente.
  for (const s of storia.scenes) {
    const t = s.confrontation?.talk;
    if (t) {
      guarda("capacità", t.skill, `scena ${s.id}, parlare`);
      guarda("soglia", t.threshold, `scena ${s.id}, parlare`);
    }
  }
  for (const c of amb.defense) guarda("capacità", c, "difesa");
  guarda("capacità", amb.endurance, "resistenza");
  for (const c of [...amb.socialSkills.trust, ...amb.socialSkills.fear]) guarda("capacità", c, "capacità sociali");
  for (const a of amb.opponents) {
    guarda("arma", a.danger.weapon, `avversario ${a.id}`);
    guarda("soglia", a.defenseThreshold, `avversario ${a.id}`);
  }
  for (const a of amb.weapons) guarda("tratto", a.scar, `arma ${a.id}`);
  for (const l of amb.places) for (const x of l.suspends ?? []) {
    guarda("proprietà", x.property, `luogo ${l.id}`);
    guarda("momento", x.period, `luogo ${l.id}`);
  }
  for (const v of amb.repertoire) guarda("zona", v.zone, `repertorio ${v.id}`);
  for (const o of storia.items) for (const c of o.tool?.skills ?? []) guarda("capacità", c, `cosa ${o.id}`);
  for (const c of Object.keys(storia.protagonist.levels)) guarda("capacità", c, "personaggio");
  for (const c of storia.protagonist.protections) guarda("protezione", c, "personaggio");
  return out;
}

/** Gli id che il motore non può distinguere: due uguali nello stesso elenco, o con dentro i segni delle sue sigle. */
export function idAmbigui(amb: Setting, storia: Story): Rilievo[] {
  const out: Rilievo[] = [];
  // Le scelte che il motore aggiunge da sé (§48.4): una scelta scritta con lo stesso id non si potrebbe mai fare.
  const riservati = new Set(["retry", "talk", "leave", "takeHit"]);
  const scorri = (x: unknown, dove: string[]) => {
    if (Array.isArray(x)) {
      const visti = new Set<string>();
      for (const y of x) {
        const id = y && typeof y === "object" ? (y as { id?: unknown }).id : undefined;
        if (typeof id !== "string") {
          scorri(y, dove);
          continue;
        }
        const qui = [...dove, id];
        if (visti.has(id)) out.push({ dove: qui.join(", "), testo: `Due elementi dello stesso elenco hanno l'id «${id}»: il motore ne vede uno solo.` });
        visti.add(id);
        if (/[:@.]/.test(id) && !id.startsWith("maestro:")) out.push({ dove: qui.join(", "), testo: `Un id non può contenere «:», «@» o «.»: il motore li usa nelle sue sigle («take:leva», «tetto@help:lucia») e nelle chiavi dei testi.` });
        if (dove[dove.length - 1] === "choices" && riservati.has(id)) out.push({ dove: qui.join(", "), testo: `L'id «${id}» è del motore: dai un altro nome a questa scelta.` });
        scorri(y, qui);
      }
    } else if (x && typeof x === "object") for (const [k, y] of Object.entries(x)) if (y && typeof y === "object") scorri(y, [...dove, k]);
  };
  scorri(amb, ["ambientazione"]);
  scorri(storia, ["storia"]);
  return out;
}
