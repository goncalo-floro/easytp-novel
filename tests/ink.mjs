// O ink compila, e joga a mesma história. Precisa do inkjs: INKJS=/caminho/node_modules/inkjs node tests/ink.mjs
import assert from "node:assert/strict";
import { createRequire } from "node:module";
for (const f of ["story", "core", "draw", "people", "places", "play", "ink", "examples"]) await import(`../ui/${f}.js`);
const ink = createRequire(import.meta.url)(`${process.env.INKJS ?? "inkjs"}/dist/ink-full.js`), Compiler = ink.Compiler ?? ink.default?.Compiler;
const marks = { name: "Marcas", language: "pt", stats: { a: { start: 0, max: 3, levels: [{ from: 2, flag: "alto", add: { b: 1 } }] }, b: { start: 1, min: -2 } }, characters: { x: { name: "X", faces: { n: { mood: "calm" } } } }, places: {}, chapters: [{ id: "c", scenes: ["um", "fim-do-dia"] }], scenes: { um: { steps: [{ text: "- {chaveta} [x] | ~ # // -> ok" }, { who: "x", text: "**a** *b*" }], choices: [{ text: "Mais [1]", add: { a: 1 }, steps: [{ text: "mais" }] }, { text: "Uma vez", once: true, add: { b: -2 } }, { text: "Sair", if: ["has alto", "b <= 2"], to: "fim-do-dia" }] }, "fim-do-dia": { steps: [{ if: "seen um", text: "= sim" }], next: [{ if: "b == 2", to: "end:bom" }, { to: "end:mau" }] } }, endings: { bom: { title: "Bom" }, mau: { title: "Mau" } } };
let games = 0; for (const story of [Examples.make("letter", "pt"), Examples.make("castle", "en"), marks]) {
  const errors = [], code = Ink.write(story, Play.wordsOf(story)); let made; try { made = new Compiler(code, { errorHandler: (m, t) => { if (!/TODO/.test(m)) errors.push(m); } }).Compile(); } catch (e) { errors.push(e.message); } assert.deepEqual(errors, [], code.split("\n").map((l, i) => `${i + 1} ${l}`).join("\n")); const json = made.ToJson();
  for (let seed = 1; seed <= 30; seed++) {
    const ended = seed % 3 ? [] : Object.keys(story.endings), theirs = new ink.Story(json), mine = new Story.Session(story, { ended: [...ended] }); for (const e of ended) theirs.variablesState[`e_${Ink.id(e)}`] = true; let roll = seed * 7919, now = mine.next();
    for (let n = 0; n < 300; n++) {
      const said = []; while (now.type !== "choices" && now.type !== "end") { if (now.type === "say") said.push(Story.rich(now.text, story.player?.name).map(p => p.text).join("").replace(/\s+/g, " ").trim()); now = mine.next(); } let last = []; const heard = []; while (theirs.canContinue) { const l = theirs.Continue().replace(/<\/?[bi]>/g, "").trim(); last = theirs.currentTags; if (l) heard.push(l); }
      for (const t of said) assert.ok(heard.some(h => h.endsWith(t)), `${story.name}: “${t}” em ${JSON.stringify(heard)}`); assert.deepEqual(Object.fromEntries(Object.keys(story.stats).map(k => [k, theirs.variablesState[`s_${Ink.id(k)}`]])), mine.s.stats);
      if (now.type === "end") { assert.ok(heard.includes(story.endings[now.ending].title), JSON.stringify([now, heard])); assert.equal(theirs.currentChoices.length, 0); games++; break; } const open = now.choices.filter(c => c.open); assert.deepEqual(theirs.currentChoices.map(c => c.text), open.map(c => c.text)); roll = roll * 16807 % 2147483647; const i = roll % open.length; now = mine.choose(open[i].index); theirs.ChooseChoiceIndex(i);
    }
  }
} console.log(`OK: ${games} jogos iguais no ink e no browser`);
