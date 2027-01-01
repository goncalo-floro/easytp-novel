"use strict";
// Mudanças que tocam em mais do que um sítio da história: apagar uma personagem, juntar uma cena, mexer nas condições. Não toca no ecrã.
globalThis.Edit = (() => {
  const S = Story, list = S.list, WORDS = ["and", "or", "not", "has", "seen", "ended", "all", "end", "left", "center", "right"];
  const slug = (text, taken = []) => { const base = String(text).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 28).replace(/-$/, "") || "x"; let out = base; for (let i = 2; taken.includes(out) || WORDS.includes(out); i++) out = `${base}-${i}`; return out; };
  /** Todas as listas de passos: as das cenas e as que vêm depois de cada escolha. */
  const scripts = story => Object.values(story.scenes).flatMap(s => [s, ...(s.choices ?? [])]).filter(x => x.steps);
  const word = t => `${t.not ? "not " : ""}${t.kind === "stat" ? `${t.id} ${t.op} ${t.n}` : `${t.kind} ${t.id}`}`;
  /** Guarda uma condição, vinda de Story.cond, da maneira mais simples de ler. */
  const setIf = (at, rows) => { const all = rows.map(any => any.filter(Boolean).map(word).join(" or ")).filter(Boolean); if (!all.length) delete at.if; else at.if = all.length === 1 ? all[0] : all; };
  const holders = story => [...story.chapters, ...Object.values(story.scenes), ...Object.values(story.endings ?? {}), ...scripts(story).flatMap(x => x.steps), ...Object.values(story.scenes).flatMap(s => [...(s.choices ?? []), ...(Array.isArray(s.next) ? s.next : [])])].filter(x => x && typeof x === "object" && x.if !== undefined);
  const drop = (story, kind, id) => { for (const at of holders(story)) { const rows = S.cond(at.if), left = rows.map(any => any.filter(t => t && !(t.kind === kind && t.id === id))); if (left.flat().length !== rows.flat().length) setIf(at, left.filter(any => any.length)); } };
  const changes = story => [...scripts(story).flatMap(x => x.steps), ...Object.values(story.scenes).flatMap(s => s.choices ?? []), ...Object.values(story.stats ?? {}).flatMap(d => d.levels ?? [])];
  const tidy = story => { for (const x of scripts(story)) x.steps = x.steps.filter(s => Object.keys(s).some(k => !["if", "at", "face", "move", "flip", "size"].includes(k))); };
  const lose = (x, key, id) => { const left = list(x[key]).filter(v => v !== id); if (left.length) x[key] = left.length === 1 ? left[0] : left; else delete x[key]; };

  function leave(story, to) { for (const s of Object.values(story.scenes)) { for (const c of s.choices ?? []) if (c.to === to) delete c.to; if (s.next === to) delete s.next; else if (Array.isArray(s.next)) { s.next = s.next.filter(n => n.to !== to); if (!s.next.length) delete s.next; } } }
  const remove = {
    scene(story, id) { leave(story, id); drop(story, "seen", id); for (const c of story.chapters) c.scenes = c.scenes.filter(s => s !== id); delete story.scenes[id]; },
    ending(story, id) { leave(story, `end:${id}`); drop(story, "ended", id); delete story.endings[id]; },
    chapter(story, id) { const i = story.chapters.findIndex(c => c.id === id), [gone] = story.chapters.splice(i, 1), near = story.chapters[Math.max(0, i - 1)]; near.scenes.push(...gone.scenes); },
    /** As falas de quem sai ficam, contadas pelo narrador. */
    character(story, id) { for (const x of scripts(story)) for (const s of x.steps) { if (s.who === id) for (const k of ["who", "face", "at", "flip", "size", "off"]) delete s[k]; if (s.show === id) for (const k of ["show", "face", "at", "flip", "size"]) delete s[k]; if (s.hide) lose(s, "hide", id); } for (const d of Object.values(story.stats ?? {})) if (d.of === id) { delete d.of; for (const l of d.levels ?? []) { delete l.face; delete l.away; } } if (story.look?.cast) lose(story.look, "cast", id), story.look.cast !== undefined && (story.look.cast = list(story.look.cast)); delete story.characters[id]; tidy(story); },
    face(story, who, face) { for (const x of scripts(story)) for (const s of x.steps) if ((s.who ?? s.show) === who && s.face === face) delete s.face; for (const d of Object.values(story.stats ?? {})) if (d.of === who) for (const l of d.levels ?? []) if (l.face === face) delete l.face; delete story.characters[who].faces[face]; },
    place(story, id) { for (const at of [...Object.values(story.scenes), ...Object.values(story.endings ?? {}), ...scripts(story).flatMap(x => x.steps)]) if (at.place === id) delete at.place; if (story.look?.title === id) delete story.look.title; delete story.places[id]; tidy(story); },
    stat(story, id) { drop(story, "stat", id); for (const x of changes(story)) if (x.add) { delete x.add[id]; if (!Object.keys(x.add).length) delete x.add; } delete story.stats[id]; tidy(story); },
    flag(story, id) { drop(story, "has", id); for (const x of changes(story)) for (const k of ["flag", "unflag"]) if (x[k]) lose(x, k, id); if (story.flags) delete story.flags[id]; tidy(story); },
    sound(story, id) { for (const at of [...Object.values(story.scenes), ...Object.values(story.endings ?? {}), ...scripts(story).flatMap(x => x.steps), story.look ?? {}]) for (const k of ["music", "sound"]) if (at[k] === id) delete at[k]; delete story.sounds[id]; tidy(story); },
    font(story, id) { for (const k of ["font", "titleFont"]) if (story.look?.[k] === id) delete story.look[k]; for (const c of Object.values(story.characters)) if (c.font === id) delete c.font; delete story.fonts[id]; }
  };
  const add = {
    scene(story, title, chapter, after) { const id = slug(title, Object.keys(story.scenes)), c = story.chapters.find(c => c.id === chapter) ?? story.chapters[0], i = c.scenes.indexOf(after); story.scenes[id] = { title, steps: [] }; const near = story.scenes[after]?.place; if (near) story.scenes[id].place = near; c.scenes.splice(i < 0 ? c.scenes.length : i + 1, 0, id); return id; },
    ending(story, title) { const id = slug(title, Object.keys(story.endings ??= {})); story.endings[id] = { title, kind: "open" }; return id; },
    chapter(story, title) { const id = slug(title, story.chapters.map(c => c.id)); story.chapters.push({ id, title, scenes: [] }); return id; },
    flag(story, name) { const id = slug(name, Core.flags(story).concat(Object.keys(story.flags ?? {}))); (story.flags ??= {})[id] = name; return id; }
  };
  function moveScene(story, id, chapter) { for (const c of story.chapters) c.scenes = c.scenes.filter(s => s !== id); story.chapters.find(c => c.id === chapter).scenes.push(id); }
  /** Tira o que ficou vazio, para a história exportada não trazer restos. */
  function clean(story) { const s = structuredClone(story); for (const x of scripts(s)) { x.steps = x.steps.filter(p => p.text !== "" || Object.keys(p).some(k => !["text", "who", "if", "face", "at"].includes(k))); for (const p of x.steps) if (p.text === "") delete p.text; } for (const x of Object.values(s.scenes)) { if (x.choices && !x.choices.length) delete x.choices; if (Array.isArray(x.next) && x.next.length === 1 && x.next[0].if === undefined) x.next = x.next[0].to; if (x.choices) { delete x.next; for (const c of x.choices) if (c.steps && !c.steps.length) delete c.steps; } } for (const k of ["sounds", "fonts", "flags"]) if (s[k] && !Object.keys(s[k]).length) delete s[k]; return s; }
  return { slug, scripts, word, setIf, remove, add, moveScene, clean };
})();
