"use strict";
// As regras da história, sem ecrã: o que acontece a seguir, o que cada escolha muda e o que está trancado. Corre no jogo, na interface e no comando.
globalThis.Story = (() => {
  const list = v => v === undefined || v === null || v === "" ? [] : Array.isArray(v) ? v : [v];
  const TERM = /^(not\s+)?(?:(has|seen|ended)\s+([\w-]+)|([\w-]+)\s*(>=|<=|==|!=|>|<|=)\s*(-?\d+(?:\.\d+)?))$/;
  /** "coragem >= 3", "has carta", "seen praia", "ended feliz", com "not" à frente se for ao contrário. Um "or" no meio: basta um. */
  function term(text) { const m = TERM.exec(String(text).trim()); return m && (m[2] ? { kind: m[2], id: m[3], not: Boolean(m[1]) } : { kind: "stat", id: m[4], op: m[5] === "=" ? "==" : m[5], n: Number(m[6]), not: Boolean(m[1]) }); }
  /** Uma condição fica sempre uma lista de listas: todas as de fora, e pelo menos uma de cada lista de dentro. null onde não se percebe. */
  const cond = value => list(value).flatMap(t => (t && typeof t === "object" ? list(t.any).join(" or ") : String(t)).split(/\s+and\s+/)).filter(t => t.trim()).map(t => t.split(/\s+or\s+/).map(term));
  const OPS = { ">=": (a, b) => a >= b, "<=": (a, b) => a <= b, ">": (a, b) => a > b, "<": (a, b) => a < b, "==": (a, b) => a === b, "!=": (a, b) => a !== b };
  const holds = (t, s) => t && (t.kind === "stat" ? OPS[t.op](s.stats[t.id] ?? 0, t.n) : t.kind === "has" ? s.flags.includes(t.id) : t.kind === "seen" ? s.seen.includes(t.id) : (s.ended ?? []).includes(t.id)) !== t.not;
  const test = (value, s) => cond(value).every(any => any.some(t => holds(t, s)));

  const chapterOf = (story, scene) => story.chapters.find(c => c.scenes.includes(scene));
  const endingOf = to => /^end:/.test(to ?? "") ? to.slice(4) : null;
  /** O que é preciso para entrar num sítio: o da própria cena e o do capítulo. Quem já lá está dentro não volta a precisar do capítulo. */
  const gate = (story, to, from) => { const end = endingOf(to); if (end !== null) return list(story.endings?.[end]?.if); const c = chapterOf(story, to); return [...list(story.scenes[to]?.if), ...(c && c !== chapterOf(story, from) ? list(c.if) : [])]; };
  const opens = (story, to, s, from) => test(gate(story, to, from), s);

  const range = d => [d?.min ?? 0, d?.max ?? 10];
  const levelOf = (story, id, s) => { const levels = [...(story.stats?.[id]?.levels ?? [])].sort((a, b) => a.from - b.from); let now = -1; levels.forEach((l, i) => { if ((s.stats[id] ?? 0) >= l.from) now = i; }); return now < 0 ? null : { ...levels[now], index: now }; };
  /** O que as stats de uma personagem lhe fazem agora: a expressão normal, e se deixou de aparecer. */
  function mood(story, who, s) { const out = {}; for (const [id, d] of Object.entries(story.stats ?? {})) if (d.of === who) { const l = levelOf(story, id, s); if (l?.face) out.face = l.face; if (l?.away) out.away = true; } return out; }
  const faceOf = (story, who, s, face) => { const faces = story.characters[who]?.faces ?? {}; return face && faces[face] ? face : (m => m && faces[m] ? m : Object.keys(faces)[0])(mood(story, who, s).face); };

  const fresh = (story, ended = []) => { const s = { scene: story.chapters[0].scenes[0], at: 0, queue: null, stats: Object.fromEntries(Object.entries(story.stats ?? {}).map(([k, d]) => [k, d.start ?? 0])), flags: [], seen: [], reached: [], stage: { place: "", who: {} }, music: "", ended }; for (const id of Object.keys(s.stats)) { const l = levelOf(story, id, s); if (l) s.reached.push(`${id}:${l.from}`); } return s; };
  /** Muda stats e marcas. Ao chegar a um nível pela primeira vez, também acontece o que ele diz. Devolve o que mudou, para se mostrar. */
  function change(story, s, what, log = []) {
    for (const [id, n] of Object.entries(what.add ?? {})) {
      const d = story.stats?.[id]; if (!d) continue; const [min, max] = range(d), before = s.stats[id], after = Math.max(min, Math.min(max, before + n)); if (after === before) continue;
      s.stats[id] = after; log.push({ stat: id, by: after - before, now: after });
      const l = levelOf(story, id, s), key = l && `${id}:${l.from}`; if (l && !s.reached.includes(key)) { s.reached.push(key); log.push({ stat: id, level: l.name ?? "" }); if (l.add || l.flag) change(story, s, { add: l.add, flag: l.flag }, log); }
    }
    for (const f of list(what.flag)) if (!s.flags.includes(f)) { s.flags.push(f); log.push({ flag: f }); }
    for (const f of list(what.unflag)) s.flags = s.flags.filter(x => x !== f);
    return log;
  }

  /** Se uma escolha se pode fazer. O que ela própria dá já conta para entrar no sítio aonde leva: apanhar a chave abre a porta. */
  function allowed(story, s, from, c) {
    return test(c.if, s) && !shut(story, s, from, c).length; }
  /** O que o sítio aonde uma escolha leva ainda pede, já a contar com o que ela dá. */
  function shut(story, s, from, c) {
    const need = c.to === undefined ? [] : gate(story, c.to, from); if (!need.length) return need;
    const t = { ...s, stats: { ...s.stats }, flags: [...s.flags], seen: [...s.seen], reached: [...s.reached] }; change(story, t, c); for (const x of c.steps ?? []) if (x.if === undefined || test(x.if, t)) change(story, t, x); return need.filter(n => !test(n, t));
  }

  const SPOTS = { left: 22, center: 50, right: 78 }, spot = at => typeof at === "number" ? at : SPOTS[at] ?? 50;
  /** Um lugar livre para quem entra sem dizer onde. */
  const free = who => [50, 22, 78, 36, 64].find(x => !Object.values(who).some(p => Math.abs(p.at - x) < 14)) ?? 50;

  /** Um texto em pedaços: **forte**, *inclinado* e o nome de quem joga em {player}: [{ text, b, i }]. */
  const rich = (text, player = "") => { const out = []; let b = false, i = false; for (const part of String(text ?? "").replace(/\{player\}/g, () => player).split(/(\*\*|\*)/)) { if (part === "**") b = !b; else if (part === "*") i = !i; else if (part) out.push({ text: part, b, i }); } return out; };

  /** O jogo. next() avança até haver alguma coisa para ver: { type: "say" | "chapter" | "wait" | "choices" | "end" }, sempre com { changes }. */
  class Session {
    constructor(story, { ended = [], state, from } = {}) { this.story = story; this.s = state ? structuredClone(state) : fresh(story, ended); if (!state) { if (from) this.s.scene = from; this.begin = true; } this.past = []; this.now = null; }
    get scene() { return this.story.scenes[this.s.scene]; }
    save() { const { ended, ...rest } = structuredClone(this.s); return rest; }
    test(c) { return test(c, this.s); }
    enter(id) {
      const s = this.s, old = chapterOf(this.story, s.scene), c = chapterOf(this.story, id); if (!this.begin) s.scene = id; s.at = 0; s.queue = null; if (!s.seen.includes(id)) s.seen.push(id); const first = this.begin; this.begin = false;
      const scene = this.story.scenes[id]; if (scene.place !== undefined && scene.place !== s.stage.place) { s.stage.place = scene.place; s.stage.move = scene.move ?? "fade"; if (!scene.keep) s.stage.who = {}; } else if (!scene.keep) s.stage.who = {}; if (scene.music !== undefined) s.music = scene.music;
      return c && (first || c !== old) ? c : null;
    }
    steps() { return this.s.queue?.steps ?? this.scene.steps ?? []; }
    /** Aplica um passo ao palco. Devolve true se é preciso parar nele. */
    apply(step, changes) {
      const s = this.s, who = step.who ?? step.show, stage = s.stage; if (step.if !== undefined && !this.test(step.if)) return false;
      if (step.place !== undefined) { stage.place = step.place; stage.move = step.move ?? "fade"; if (!step.keep) stage.who = {}; }
      if (step.hide) { for (const h of list(step.hide)) { if (h === "all") stage.who = {}; else delete stage.who[h]; } }
      if (who && this.story.characters[who] && !(step.who && step.off)) {
        const gone = mood(this.story, who, s).away, p = stage.who[who]; if (gone) delete stage.who[who];
        else if (step.show || p || step.face || step.at !== undefined) stage.who[who] = { at: step.at !== undefined ? spot(step.at) : p?.at ?? (this.story.characters[who].at !== undefined ? spot(this.story.characters[who].at) : free(stage.who)), face: step.face ? faceOf(this.story, who, s, step.face) : p?.set ? p.face : faceOf(this.story, who, s), set: Boolean(step.face) || Boolean(p?.set), size: step.size ?? p?.size ?? 1, flip: step.flip ?? p?.flip ?? false, move: step.move ?? (p ? "slide" : "fade") };
      }
      if (step.music !== undefined) s.music = step.music; if (step.add || step.flag || step.unflag) { change(this.story, s, step, changes); this.faces(); }
      return step.text !== undefined || step.wait !== undefined;
    }
    /** Quem está no palco sem uma expressão escolhida fica com a do nível em que está. */
    faces() { for (const [id, p] of Object.entries(this.s.stage.who)) { const m = mood(this.story, id, this.s); if (m.away) delete this.s.stage.who[id]; else if (!p.set) p.face = faceOf(this.story, id, this.s); } }
    next() {
      const changes = []; let sound = "", chapter = this.begin ? this.enter(this.s.scene) : null;
      if (this.now?.type === "choices" || this.now?.type === "end") return this.now; if (this.now) this.past.push(this.back); if (this.past.length > 200) this.past.shift(); if (chapter) return this.stop({ type: "chapter", chapter, changes });
      for (let n = 0; n < 5000; n++) {
        const s = this.s, steps = this.steps();
        if (s.at < steps.length) { const step = steps[s.at++]; const halt = this.apply(step, changes); if (step.sound && (step.if === undefined || this.test(step.if))) sound = step.sound; if (halt) return this.stop(step.text !== undefined ? { type: "say", who: step.who ?? "", text: step.text, changes, sound } : { type: "wait", seconds: step.wait, changes, sound }); continue; }
        let to; if (s.queue) { to = s.queue.to; s.queue = null; if (to === undefined || to === null) { s.at = (this.scene.steps ?? []).length; continue; } } else { // uma escolha sem destino volta às escolhas
          const all = this.choices(); if (all.length) { if (!all.some(c => c.open)) return this.stop({ type: "end", ending: null, stuck: true, changes }); return this.stop({ type: "choices", choices: all.filter(c => c.open || c.shown), ask: this.scene.ask ?? "", changes, sound }); }
          to = this.follow(); }
        if (to === null || to === undefined) return this.stop({ type: "end", ending: null, stuck: true, changes });
        const end = endingOf(to); if (end !== null) { if (!s.ended.includes(end)) s.ended.push(end); const e = this.story.endings[end]; if (e.place !== undefined) { s.stage.place = e.place; s.stage.who = {}; } if (e.music !== undefined) s.music = e.music; return this.stop({ type: "end", ending: end, changes, sound }); }
        chapter = this.enter(to); if (chapter) return this.stop({ type: "chapter", chapter, changes, sound });
      }
      return this.stop({ type: "end", ending: null, stuck: true, changes });
    }
    stop(now) { this.back = { state: structuredClone(this.s), now }; return this.now = now; }
    choices() { return (this.scene.choices ?? []).map((c, index) => { const open = allowed(this.story, this.s, this.s.scene, c) && !(c.once && this.s.flags.includes(`once:${this.s.scene}:${index}`)); return { index, text: c.text, hint: c.hint ?? "", open, shown: !c.hidden && !(c.once && this.s.flags.includes(`once:${this.s.scene}:${index}`)), needs: [...list(c.if), ...shut(this.story, this.s, this.s.scene, c)] }; }); }
    follow() { const next = this.scene.next; if (next === undefined) return null; if (typeof next === "string") return opens(this.story, next, this.s, this.s.scene) ? next : null; return next.find(n => test(n.if, this.s) && opens(this.story, n.to, this.s, this.s.scene))?.to ?? null; }
    choose(index) { const c = this.scene.choices[index], changes = []; this.past.push(this.back); if (c.once) this.s.flags.push(`once:${this.s.scene}:${index}`); change(this.story, this.s, c, changes); this.faces(); this.s.queue = { steps: c.steps ?? [], to: c.to ?? null }; this.s.at = 0; this.now = null; const now = this.next(); now.changes = [...changes, ...now.changes]; return now; }
    /** Volta uma fala atrás, com tudo como estava. */
    undo() { const last = this.past.pop(); if (!last) return null; const ended = this.s.ended; this.s = structuredClone(last.state); this.s.ended = ended; this.back = last; return this.now = last.now; }
  }
  return { list, term, cond, test, gate, opens, chapterOf, endingOf, range, rich, levelOf, mood, faceOf, fresh, change, allowed, spot, SPOTS, Session };
})();
