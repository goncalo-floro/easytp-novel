#!/usr/bin/env node
// Faz uma visual novel sem abrir a interface. Uso: node novel.mjs help
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { start } from "./cli/help.mjs";
import { content, write as writeFiles } from "./cli/files.mjs";
for (const f of ["story", "core", "draw", "people", "places", "play", "examples", "renpy", "ink", "export"]) await import(`./ui/${f}.js`);

const ROOT = path.dirname(fileURLToPath(import.meta.url)), TOOL = JSON.parse(readFileSync(path.join(ROOT, "tool.json"), "utf8")), portuguese = /^pt/i.test(process.env.EASY_TEMPLATES_LANG || process.env.LC_ALL || process.env.LANG || Intl.DateTimeFormat().resolvedOptions().locale), say = (pt, en) => portuguese ? pt : en, stop = text => { console.error(text); process.exit(1); };
const { values, positionals: [command = "help", file, where] } = start(ROOT, { "": ["GUIDE.md", "FORMAT.md"] }, { base: { type: "string" }, name: { type: "string" }, "no-tests": { type: "boolean" } });
const folderName = name => String(name).replace(/[<>:"/\\|?*\u0000-\u001f]+/g, " ").replace(/\s+/g, " ").replace(/^[. ]+|[. ]+$/g, "").replace(/^(con|prn|aux|nul|com\d|lpt\d)$/i, "$1 1").slice(0, 80).trim();

/** Diz o que está mal e pára se for grave. */
function inspect(story) { const list = Core.check(story, say); for (const e of list) console.error(`${e.warn ? say("aviso", "warning") : say("erro", "error")}  ${e.at ? `${e.at}: ` : ""}${e.text}`); if (list.some(e => !e.warn)) process.exit(1); return list; }
function load(from) { if (!from || !existsSync(from)) stop(say(`Não encontro ${from ?? "a descrição"}`, `Can't find ${from ?? "the description"}`)); try { return Export.parse(readFileSync(from, "utf8")); } catch (e) { stop(`${from}: ${e.message}`); } }
const sha = data => createHash("sha1").update(data).digest("hex").slice(0, 12), drawnOf = files => Object.fromEntries(Object.entries(files).filter(([f, v]) => v.shapes && /images\/(people|places)\//.test(f)).map(([f, v]) => [f, sha(content(f, v))])); // o que foi desenhado aqui: se ninguém lhe mexeu, volta a desenhar-se
const all = folder => existsSync(folder) ? readdirSync(folder, { recursive: true }).filter(f => !/node_modules|\.results/.test(f) && statSync(path.join(folder, f)).isFile()) : [];
const write = (target, files, beside) => writeFiles(target, files, beside, from => stop(say(`Não encontro ${from}`, `Can't find ${from}`)));

/** A história em pastas, no terminal. */
function tree(story) {
  const out = [], w = Play.wordsOf(story), name = id => story.scenes[id]?.title ?? id, words = c => Story.list(c).length ? `  [${say("só se", "only if")} ${Story.cond(c).map(any => any.map(t => `${t.not ? "not " : ""}${t.kind === "stat" ? `${t.id} ${t.op} ${t.n}` : `${t.kind} ${t.id}`}`).join(" or ")).join(", ")}]` : "";
  const line = n => n.kind === "chapter" ? (c => `${c.title ?? c.id}/${words(c.if)}`)(story.chapters.find(c => c.id === n.id)) : n.kind === "loose" ? say("Por ligar/", "Not linked/") : n.kind === "scene" ? `${name(n.id)}${words(story.scenes[n.id].if)}` : n.kind === "choice" ? (c => `${c.text}/${Object.entries(c.add ?? {}).map(([k, v]) => ` ${v > 0 ? "+" : ""}${v} ${k}`).join("")}${Story.list(c.flag).map(f => ` +${f}`).join("")}${words(c.if)}`)(story.scenes[n.id].choices[n.index]) : n.kind === "link" ? `-> ${name(n.id)}` : `** ${w.end}: ${story.endings[n.id]?.title}${words(story.endings[n.id]?.if)}`;
  const walk = (all, pad) => all.forEach((n, i) => { const last = i === all.length - 1; out.push(`${pad}${last ? "└ " : "├ "}${line(n)}`); walk(n.children ?? [], `${pad}${last ? "  " : "│ "}`); }); for (const n of Core.tree(story)) { out.push(line(n)); walk(n.children, ""); } return out.join("\n");
}

if (command === "example") { const kind = file ?? "letter"; if (!Object.hasOwn(Examples.KINDS, kind)) stop(say(`Há estes exemplos: ${Object.keys(Examples.KINDS).join(", ")}`, `There are these examples: ${Object.keys(Examples.KINDS).join(", ")}`)); console.log(Core.text({ ...Examples.make(kind, portuguese ? "pt" : "en"), ...(values.name && { name: values.name }) }).trimEnd()); }
else if (command === "tree") { const story = load(file), bad = Core.check(story, say, { deep: false }).filter(e => !e.warn); if (bad.length) inspect(story); console.log(tree(story)); }
else if (command === "check") {
  const story = load(file); const r = inspect(story).solved, n = Object.keys(story.endings).length; console.log(`OK: ${Object.keys(story.scenes).length} ${say("cenas", "scenes")}, ${Core.words(story)} ${say("palavras", "words")}. ${r.full ? say(`Todos os caminhos têm fim, e chega-se a ${r.ends.size} de ${n} finais:`, `Every path reaches an ending, and ${r.ends.size} of ${n} endings can be reached:`) : say("A história tem caminhos a mais para os ver todos. Chega-se pelo menos a:", "The story has too many paths to see them all. At least these can be reached:")}`);
  for (const [id, e] of Object.entries(story.endings)) { const way = r.routes[`end:${id}`]; if (way && r.ends.has(id)) console.log(`- ${e.title}${r.again?.[id] ? say(" (só a jogar outra vez)", " (only when playing again)") : ""}: ${way.map(p => p.text).join(" > ") || say("sem escolher nada", "without choosing anything")}`); }
}
else if (command === "new") {
  const story = load(file), base = values.base ?? "web", tested = base === "web" && !values["no-tests"]; if (values.name) story.name = values.name; if (!Export.BASES.includes(base)) stop(say(`--base tem de ser ${Export.BASES.join(", ")}`, `--base must be ${Export.BASES.join(", ")}`)); inspect(story);
  const name = folderName(story.name) || say("A minha história", "My story"), target = path.resolve(where ?? ".", name), tl = story.language === "pt" ? pt => pt : (pt, en) => en; if (existsSync(target)) stop(say(`Já existe ${target}. Para o atualizar: node novel.mjs update ${file} "${target}"`, `${target} already exists. To update it: node novel.mjs update ${file} "${target}"`));
  for (const from of [path.join(ROOT, "bases", base), ...(tested ? [path.join(ROOT, "extras", "tests@web")] : [])]) for (const f of all(from)) { const to = path.join(target, f); mkdirSync(path.dirname(to), { recursive: true }); writeFileSync(to, readFileSync(path.join(from, f))); }
  const built = Export.build(story, base); write(target, { ...built, ...Export.docs(base, story.name, tl, tested), ...(tested && { "web-tests/tests.json": Export.tests(story, say) }), ".easytp.json": JSON.stringify({ tool: TOOL.id, version: TOOL.version, base, drawn: drawnOf(built) }, null, 2) + "\n" }, path.dirname(path.resolve(file))); console.log(target);
} else if (command === "update") {
  const target = path.resolve(where ?? file ?? "."), book = path.join(target, ".easytp.json"); let mark = {}; try { mark = JSON.parse(readFileSync(book, "utf8")); } catch { /* um projeto sem registo */ }
  const base = mark.base ?? (existsSync(path.join(target, "story.js")) ? "web" : existsSync(path.join(target, "game", "novel.rpy")) ? "renpy" : existsSync(path.join(target, "story.ink")) ? "ink" : existsSync(path.join(target, "falas.csv")) ? "script" : ""); if (!Export.BASES.includes(base)) stop(say(`${target} não é uma história feita com esta ferramenta`, `${target} isn't a story made with this tool`)); const own = path.join(target, base === "web" ? "story.js" : "story.json"), story = load(where ? file : own); inspect(story);
  const files = Export.build(story, base), images = path.join(target, base === "renpy" ? "game/images" : "images"), fresh = drawnOf(files), old = mark.drawn ?? {}; for (const f of all(images)) { const id = path.relative(target, path.join(images, f)).split(path.sep).join("/"), now = sha(readFileSync(path.join(images, f))); if (files[id]?.shapes) { if (now !== old[id]) { delete files[id]; delete fresh[id]; } } else if (!files[id] && now === old[id]) rmSync(path.join(images, f)); } // o que a pessoa trocou fica como está
  // as imagens da pessoa já estão no sítio, com o caminho que o projeto usa
  const beside = where ? path.dirname(path.resolve(file)) : base === "renpy" ? path.join(target, "game") : target; write(target, { ...files, ...(mark.tool && { ".easytp.json": JSON.stringify({ ...mark, drawn: fresh }, null, 2) + "\n" }), ...(existsSync(path.join(target, "web-tests/tests.json")) && { "web-tests/tests.json": Export.tests(story, say) }) }, beside); console.log(target);
} else stop(say(`Não conheço “${command}”. Vê: node novel.mjs help`, `I don't know “${command}”. See: node novel.mjs help`));
