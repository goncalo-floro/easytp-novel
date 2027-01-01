"use strict";
// O que toda a interface usa: textos em várias línguas, estado, desfazer, imagens, palco e campos.
const $ = id => document.getElementById(id);
const el = (tag, props = {}, ...children) => { const n = document.createElement(tag); for (const [k, v] of Object.entries(props ?? {})) if (v !== undefined && v !== false) k in n && k !== "list" ? n[k] = v : n.setAttribute(k, v); n.append(...children.flat(3).filter(c => c !== null && c !== undefined && c !== false && c !== "")); return n; };
let lang = "pt";
/** Um texto da interface. As outras línguas estão em lang.js. */
const L = (pt, en, vars) => textIn(lang, pt, en, vars);
const named = pair => textIn(lang, pair[0], pair[1]);
const button = (text, onclick, className = "", props = {}) => el("button", { type: "button", onclick, className, ...props }, text);
const ICONS = { tree: "M5.500 1.500h5v3.500h-5zM1.500 11h5v3.500h-5zM9.500 11h5v3.500h-5zM8 5v3M4 11V8h8v3", set: "M2 5h6M11 5h3M2 11h3M8 11h6M9.5 3.5v3M6.500 9.500v3", lock: "M4.5 7V5a3.5 3.5 0 0 1 7 0v2M3 7h10v7H3z", fold: "M4 6l4 4 4-4", play: "M5 3l8 5-8 5z", up: "M8 13V3M4 7l4-4 4 4", down: "M8 3v10M4 9l4 4 4-4", trash: "M3 4h10M6 4V2.5h4V4M4.5 4l.6 9.5h5.8l.6-9.5", plus: "M8 3v10M3 8h10", link: "M3 4v4a2 2 0 0 0 2 2h8M10 7l3 3-3 3", eye: "M1.5 8S4 3.5 8 3.5 14.500 8 14.500 8 12 12.500 8 12.500 1.500 8 1.500 8zM2.500 14L13.500 2", key: "M10.500 2.500a3 3 0 1 0 .01 0M8.200 7.700L3 13M4.500 11.500l1.500 1.500", image: "M2 3h12v10H2zM2 11l4-4 3 3 2-2 3 3", sound: "M3 6h2l3.500-3v10L5 10H3zM11 6a3 3 0 0 1 0 4", out: "M9 3h4v10H9M10 8H2M5 5L2 8l3 3", clock: "M8 2a6 6 0 1 0 .01 0M8 5v3l2 1.500", text: "M3 4h10M3 8h10M3 12h6" };
const icon = name => { const s = document.createElementNS("http://www.w3.org/2000/svg", "svg"), p = document.createElementNS("http://www.w3.org/2000/svg", "path"); s.setAttribute("viewBox", "0 0 16 16"); s.setAttribute("class", "icon"); s.setAttribute("aria-hidden", "true"); p.setAttribute("d", ICONS[name]); s.append(p); return s; };
const tool = (name, label, onclick, props = {}) => button(icon(name), onclick, "tool", { title: label, ariaLabel: label, ...props });

/** story é a história que se está a fazer. at é a pasta aberta, e line a fala (script: null nas da cena, ou o número da escolha) ou a escolha. */
const App = { story: null, tab: "story", at: { kind: "scene", id: "" }, line: null, person: "", folded: new Set(), past: [], future: [], last: "", issues: [], solved: null };
const Tale = () => App.story;
const snapshot = () => JSON.stringify(Tale());
let settling = 0, saving = 0;
/** Chama-se depois de qualquer mudança. Mudanças seguidas contam como uma. */
function touch() { clearTimeout(settling); settling = setTimeout(settle, 450); Scene.stage(); buttons(); }
/** Uma mudança que também muda o que está à volta: botões, listas, pastas. */
function change(act) { act?.(); touch(); refresh(); }
function settle() { clearTimeout(settling); const now = snapshot(); if (now === App.last) return; App.past.push(App.last); App.past.splice(0, App.past.length - 100); App.future = []; App.last = now; buttons(); save(); inspect(); }
function restore(text) { App.story = JSON.parse(text); App.last = text; App.line = null; settled(); save(); refresh(); inspect(); }
/** O que estava aberto pode já não existir. */
function settled() { const s = Tale(), { kind, id } = App.at; if (!(kind === "chapter" ? s.chapters.some(c => c.id === id) : kind === "ending" ? s.endings?.[id] : s.scenes[id])) { App.at = { kind: "scene", id: s.chapters.flatMap(c => c.scenes)[0] }; App.line = null; } if (!s.characters[App.person]) App.person = Object.keys(s.characters)[0] ?? ""; }
const undo = () => { settle(); if (App.past.length) { App.future.push(App.last); restore(App.past.pop()); } }, redo = () => { settle(); if (App.future.length) { App.past.push(App.last); restore(App.future.pop()); } };
const draftOf = () => JSON.stringify({ story: Tale(), at: App.at, folded: [...App.folded], seen: Tutorial.seen });
const save = () => { clearTimeout(saving); saving = setTimeout(() => easytp.save(draftOf()), 800); };
const buttons = () => { $("undo").disabled = !App.past.length && snapshot() === App.last; $("redo").disabled = !App.future.length; };
const notice = (text, time = 6000) => { $("notice").textContent = text; clearTimeout(notice.timer); notice.timer = setTimeout(() => { $("notice").textContent = ""; }, time); };

// ---------- imagens ----------
const Pics = {
  cache: new Map(),
  own: v => new URL(easytp.url(v.file ?? v), document.baseURI).href,
  keep(key, make) { let url = this.cache.get(key); if (!url) { if (this.cache.size > 400) this.cache.clear(); this.cache.set(key, url = `data:image/svg+xml,${encodeURIComponent(Draw.svg(make()))}`); } return url; },
  person: (look, mood) => Pics.keep(`p:${mood}:${JSON.stringify(look)}`, () => People.draw(look, mood)),
  scene: (scene, time, color) => Pics.keep(`s:${scene}:${time}:${color}`, () => Places.draw(scene ?? "plain", time, color)),
  /** Um desenho pequeno, num canvas: muito mais leve do que um SVG quando há muitos no ecrã. */
  small(key, make) { let c = this.cache.get(key); if (!c) { if (this.cache.size > 400) this.cache.clear(); this.cache.set(key, c = make()); } const out = el("canvas", { width: c.width, height: c.height }); out.getContext("2d").drawImage(c, 0, 0); return out; },
  head: (look, mood) => Pics.small(`h:${mood}:${JSON.stringify(look)}`, () => Draw.canvas(People.draw(look, mood), 184 / 337, [152, 118, 337, 337])),
  body: look => Pics.small(`b:${JSON.stringify(look)}`, () => Draw.canvas(People.draw(look, "calm"), 132 / 492, [74, 305, 492, 492])),
  spot: (scene, time, color, w = 92) => Pics.small(`v${w}:${scene}:${time}:${color}`, () => Draw.canvas(Places.draw(scene ?? "plain", time, color), w / 1280)),
  /** A capa de um exemplo: o cenário com gente à frente. */
  cover(story) { const k = story.look ?? {}, p = story.places[k.title ?? Object.keys(story.places)[0]], w = 480, h = 270, c = this.spot(p.scene, p.time, p.color, w), g = c.getContext("2d"), all = (Story.list(k.cast).length ? Story.list(k.cast) : Object.keys(story.characters)).slice(0, 2), tall = h * .92, wide = tall * .64; all.forEach((id, i) => { const who = story.characters[id], v = Object.values(who.faces)[0]; g.drawImage(Draw.canvas(People.draw(who.look, v.mood), tall / 1000 * 1.5), (all.length > 1 ? [.3, .7][i] : .5) * w - wide / 2, h - tall, wide, tall); }); return c; },
  /** Os endereços das imagens e dos sons, para o palco e para o jogo. */
  of(story = Tale()) { return { place: id => { const p = story.places?.[id]; return !p ? "" : p.file ? Pics.own(p) : Pics.scene(p.scene, p.time, p.color); }, face: (who, f) => { const c = story.characters[who], v = c?.faces[f] ?? Object.values(c?.faces ?? {})[0]; return !v ? "" : v.file ? Pics.own(v) : Pics.person(c.look, v.mood); }, sound: id => story.sounds?.[id] ? Pics.own(story.sounds[id]) : "", font: id => story.fonts?.[id] ? Pics.own(story.fonts[id]) : "" }; }
};
/** A cara de uma personagem, num quadrado pequeno. */
const mug = (who, face, story = Tale()) => { const c = story.characters[who], f = c?.faces[face] ? face : Object.keys(c?.faces ?? {})[0], own = c?.faces[f]?.file; return el("span", { className: own ? "mug own" : "mug", ariaHidden: "true" }, f && (own ? el("img", { src: Pics.of(story).face(who, f), alt: "", loading: "lazy" }) : Pics.head(c.look, c.faces[f].mood))); };
const view = (id, story = Tale(), wide = 92) => el("span", { className: "view", ariaHidden: "true" }, story.places?.[id] && (p => p.file ? el("img", { src: Pics.own(p), alt: "", loading: "lazy" }) : Pics.spot(p.scene, p.time, p.color, wide))(story.places[id]));
const PICTURES = [".png", ".jpg", ".jpeg", ".webp", ".gif", ".svg"], SOUNDS = [".ogg", ".mp3", ".wav", ".m4a"], LETTERS = [".ttf", ".otf", ".woff2", ".woff"];
/** Pede ficheiros da pessoa: [{ file, picture }], picture é o nome que tinha. */
const pick = async (kinds, many) => (await easytp.pick(kinds, many)).map(f => ({ file: f.file, picture: f.name }));

/** Um palco pequeno, que não mexe: o cenário, quem lá está, uma fala ou escolhas. */
function still(box, story, { stage, say, choices, over } = {}) {
  const url = Pics.of(story); box.classList.add("vn"); Play.dress(box, story, url.font); let all = box.querySelector(".vn-view"); if (!all) { all = el("div", { className: "vn-view" }, Play.frame(), el("div", { className: "vn-choices" }), el("div", { className: "vn-low" }, el("div", { className: "vn-talk" }, el("b", { className: "vn-name" }), el("p", { className: "vn-text" }))), el("div", { className: "vn-over", hidden: true })); box.append(all); }
  Play.stage(all, story, { ...stage, move: "none" }, url, { calm: true, who: say?.who }); const talk = all.querySelector(".vn-talk"), name = all.querySelector(".vn-name"), c = story.characters[say?.who], words = (text, at) => at.replaceChildren(...Story.rich(text, story.player?.name || L("Nome", "Name")).map(p => { let n = document.createTextNode(p.text); if (p.i) n = el("em", {}, n); if (p.b) n = el("strong", {}, n); return n; }));
  talk.hidden = !say; if (say) { name.textContent = c?.name ?? ""; name.hidden = !c; talk.classList.toggle("teller", !c); talk.style.setProperty("--who", c?.color ?? "var(--accent)"); talk.style.setProperty("--voice", Play.family(story, c?.font) || "var(--font)"); words(say.text ?? "", all.querySelector(".vn-text")); } box.classList.toggle("choosing", Boolean(choices?.length)); all.querySelector(".vn-choices").replaceChildren(...(choices ?? []).map(c => { const b = el("button", { type: "button", tabIndex: -1, className: c.locked ? "locked" : "" }, el("span", {})); words(c.text || "…", b.firstChild); if (c.hint) b.append(el("small", {}, c.hint)); return b; })); const top = all.querySelector(".vn-over"); top.hidden = !over; top.className = `vn-over ${over?.className ?? ""}`; top.replaceChildren(...(over?.nodes ?? []));
}

// ---------- campos ----------
const grow = input => { input.style.height = "auto"; input.style.height = `${input.scrollHeight + 3}px`; };
const Field = {
  text(label, target, key, { long = false, hint, placeholder = "", after, rows = 2 } = {}) { const input = el(long ? "textarea" : "input", { ...(long ? { rows } : { type: "text" }), value: target[key] ?? "", placeholder }); input.addEventListener("input", () => { if (input.value) target[key] = input.value; else delete target[key]; touch(); after?.(input.value); }); return el("label", { className: "field" }, el("span", {}, label), input, hint && el("small", {}, hint)); },
  select(label, value, options, change, bare) { const option = ([v, text]) => Array.isArray(text) ? el("optgroup", { label: v }, text.map(option)) : el("option", { value: v }, text), input = el("select", bare ? { ariaLabel: label } : {}, options.map(option)); input.value = value ?? ""; input.addEventListener("input", () => change(input.value)); return bare ? input : el("label", { className: "field" }, el("span", {}, label), input); },
  check(label, value, change) { const input = el("input", { type: "checkbox", checked: Boolean(value) }); input.addEventListener("input", () => change(input.checked)); return el("label", { className: "check" }, input, el("span", {}, label)); },
  chips: (label, value, options, change) => el("fieldset", { className: "chips" }, el("legend", {}, label), options.map(([v, text]) => button(text, () => change(v), "", { ariaPressed: String(v === value) }))),
  range(label, value, min, max, step, put, show = v => v) { const out = el("output", {}, show(value)), input = el("input", { type: "range", min, max, step, value }); input.addEventListener("input", () => { const v = Number(input.value); out.textContent = show(v); put(v); touch(); }); return el("label", { className: "field range" }, el("span", {}, label, out), input); },
  number(label, value, change, bare) { const input = el("input", { type: "number", value, ...(bare && { ariaLabel: label }) }); input.addEventListener("change", () => { const v = Number(input.value); if (Number.isFinite(v)) change(Math.round(v * 10) / 10); }); return bare ? input : el("label", { className: "field number" }, el("span", {}, label), input); },
  /** Cores já escolhidas, e uma qualquer. */
  colors(label, value, options, change) { const mine = el("input", { type: "color", value: value ?? "#888888", title: L("Outra cor", "Another color"), ariaLabel: `${label}: ${L("Outra cor", "Another color")}` }); mine.addEventListener("input", () => { change(mine.value); touch(); }); mine.addEventListener("change", () => refresh()); return el("fieldset", { className: "colors" }, el("legend", {}, label), options.map(c => { const b = button("", () => { change(c); touch(); refresh(); }, "", { ariaPressed: String(c === value), ariaLabel: `${label}: ${c}` }); b.style.background = c; return b; }), mine); }
};
const window_ = (className, ...children) => { const d = el("dialog", { className }, ...children); d.addEventListener("close", () => d.remove()); document.body.append(d); d.showModal(); return d; };
const ask = (title, text, yes) => new Promise(done => { const d = window_("", el("form", { method: "dialog" }, el("h2", {}, title), text && el("p", {}, text), el("div", { className: "bar" }, el("button", { value: "yes", className: "main" }, yes), el("button", { value: "" }, L("Cancelar", "Cancel"))))); d.addEventListener("close", () => done(d.returnValue === "yes")); });
/** Pede um nome. */
const askName = (title, value, yes, hint) => new Promise(done => { const input = el("input", { type: "text", value, required: true, ariaLabel: title, maxLength: 80 }), d = window_("", el("form", { method: "dialog" }, el("h2", {}, title), input, hint && el("p", { className: "hint" }, hint), el("div", { className: "bar" }, el("button", { value: "yes", className: "main" }, yes), button(L("Cancelar", "Cancel"), () => d.close(""))))); input.select(); d.addEventListener("close", () => done(d.returnValue === "yes" ? input.value.trim() : "")); });
