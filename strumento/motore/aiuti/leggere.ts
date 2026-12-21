/** Ciò che serve ai test che leggono quello che legge chi gioca: partite a caso, e tutte le parole di una vista e dei suoi eventi. */

import { act, newGame, view, type Engine, type Event, type Frame, type View } from "../src/index.ts";

/** Partite a caso: ogni vista e gli eventi che la seguono. */
export function* partite(g: Engine, quante: number, passi = 90): Generator<{ v: View; events: Event[] }> {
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
export function* daLeggere(v: View, events: Event[]): Generator<[string, string | undefined]> {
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
