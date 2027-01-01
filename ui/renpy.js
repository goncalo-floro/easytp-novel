"use strict";
// A mesma história num projeto do Ren'Py, escrito para se continuar à mão: um ficheiro por capítulo, com falas e menus normais.
globalThis.Renpy = (() => {
  const S = Story, list = S.list, TAKEN = new Set("add after all and appear as at bg break call class clear config continue def default define del each elif else ended enter except extend finally for from global gui hide if image import in init is jump label lambda list max menu min name narrator next nonlocal not None True False or pass persistent player python raise renpy return say scene screen seen has show start stat store style text transform try ui while window with yield chapter change_place reach spot trial places people stats".split(" "));
  const py = id => { const t = String(id).replace(/-/g, "_"); return /^\d/.test(t) || TAKEN.has(t) ? `v_${t}` : t; };
  const raw = t => JSON.stringify(String(t ?? "")).replace(/\\u([0-9a-f]{4})/g, (m) => m), q = raw;
  /** Uma fala: as marcas **forte** e *inclinado* passam às do Ren'Py, e o resto fica à letra. */
  const line = t => { const safe = v => v.replace(/[\[{]/g, c => c + c), hole = "\u0001"; return q(S.rich(String(t ?? "").replace(/\{player\}/g, hole)).map(({ text, b, i }) => { let v = safe(text).split(hole).join("[player]"); if (i) v = `{i}${v}{/i}`; if (b) v = `{b}${v}{/b}`; return v; }).join("")); };
  const termOf = t => { const v = t.kind === "stat" ? `stat.${py(t.id)} ${t.op} ${t.n}` : `${t.kind}(${q(t.id)})`; return t.not ? `not ${t.kind === "stat" ? `(${v})` : v}` : v; };
  const expr = c => S.cond(c).map(any => any.length > 1 ? `(${any.map(termOf).join(" or ")})` : termOf(any[0])).join(" and ");
  const change = x => [...Object.entries(x.add ?? {}).map(([k, n]) => `${py(k)}=${n}`), ...(x.flag ? [`flag=${q(list(x.flag).join(" "))}`] : []), ...(x.unflag ? [`unflag=${q(list(x.unflag).join(" "))}`] : [])].join(", ");
  const changes = x => x.add || x.flag || x.unflag;
  const word = id => `"${id}"`;

  function script(story, url, w) {
    const moody = new Set(Object.values(story.stats ?? {}).filter(d => d.of && (d.levels ?? []).some(l => l.face || l.away)).map(d => d.of)), first = id => Object.keys(story.characters[id].faces)[0], files = {};
    const all = Object.values(story.scenes).flatMap(x => [x, ...(x.steps ?? []), ...(x.choices ?? []).flatMap(c => c.steps ?? [])]), keeps = all.some(x => x.keep); // quem entra sem dizer onde, ou atravessa cenários, precisa de ser seguido
    for (const [id, c] of Object.entries(story.characters)) if (keeps || c.at === undefined && all.some(x => (x.show === id || x.who === id && x.face) && x.at === undefined) || all.some(x => (x.who ?? x.show) === id && x.at === undefined && (x.flip !== undefined || x.size !== undefined))) moody.add(id);
    const label = to => { const e = S.endingOf(to); return e !== null ? `end_${py(e)}` : `scene_${py(to)}`; };
    /** Os passos de uma cena, em linhas. on são as personagens que de certeza já lá estão. */
    function steps(all, pad, on, out) {
      for (const x of all ?? []) {
        const inner = [], who = x.who ?? x.show, p = x.if === undefined ? pad : `${pad}    `, sure = x.if === undefined;
        if (x.place !== undefined) { const how = { fade: " with dissolve", slide: " with moveinright", none: "" }[x.move ?? "fade"] ?? " with dissolve"; if (x.keep) inner.push(`$ change_place(${q(py(x.place))}, keep=True)`); else { inner.push(x.place ? `scene bg ${py(x.place)}${how}` : "scene black"); inner.push("$ clear()"); if (sure) on.clear(); } }
        for (const h of list(x.hide)) { if (h === "all") { inner.push("$ clear()"); inner.push("with dissolve"); if (sure) on.clear(); } else { inner.push(`hide ${py(h)} with dissolve`); on.delete(h); } }
        if (who && story.characters[who] && !(x.who && x.off)) {
          const c = story.characters[who], known = on.has(who), at = x.at !== undefined ? S.spot(x.at) : c.at !== undefined && !known ? S.spot(c.at) : undefined, place = known || at !== undefined, extras = [x.flip !== undefined ? `flip=${x.flip ? "True" : "False"}` : "", x.size !== undefined ? `size=${x.size}` : ""].filter(Boolean), moves = { fade: "dissolve", slide: "move", none: "" }[x.move ?? (known ? "slide" : "fade")] ?? "dissolve";
          if (x.show || x.face || x.at !== undefined || on.has(who) && (x.flip !== undefined || x.size !== undefined)) { if (moody.has(who) || !place || extras.length && at === undefined) inner.push(`$ appear(${[q(py(who)), x.face ? `face=${q(py(x.face))}` : "", x.at !== undefined ? `at=${S.spot(x.at)}` : "", ...extras].filter(Boolean).join(", ")})`); else inner.push(`show ${py(who)} ${py(x.face ?? (known ? "" : first(who)))}`.trimEnd() + (at !== undefined ? ` at spot(${[at, ...extras, c.size ? `big=${c.size}` : ""].filter(v => v !== "").join(", ")})` : "")); if (moves) inner.push(`with ${moves}`); if (sure) on.add(who); }
        }
        if (x.music !== undefined) inner.push(x.music ? `play music ${q(url.sound(x.music))} fadein 1.0` : "stop music fadeout 1.0"); if (x.sound) inner.push(`play sound ${q(url.sound(x.sound))}`); if (changes(x)) inner.push(`$ add(${change(x)})`);
        if (x.text !== undefined) inner.push(`${who && story.characters[who] && x.who ? `${py(who)} ` : ""}${line(x.text)}`); if (x.wait !== undefined) inner.push("window hide", `pause ${Number(x.wait).toFixed(1)}`, "window auto");
        if (!inner.length) continue; if (!sure) out.push(`${pad}if ${expr(x.if)}:`); for (const l of inner) out.push(p + l);
      }
    }
    for (const [n, c] of story.chapters.entries()) {
      const out = [`# ${w.chapter} ${n + 1}: ${c.title ?? c.id}`.replace(/\n/g, " "), ""];
      for (const id of c.scenes) {
        const s = story.scenes[id], on = new Set(), pad = "    "; out.push(`# ${(s.title ?? id).replace(/\n/g, " ")}`, `label ${label(id)}:`); if (s.place !== undefined) out.push(`${pad}$ enter(${q(id)}${s.keep ? ", keep=True" : ""})`, ...(s.keep ? [`${pad}$ change_place(${q(py(s.place))}, keep=True)`] : [`${pad}scene bg ${py(s.place)}${{ slide: " with moveinright", none: "" }[s.move] ?? " with dissolve"}`])); else out.push(`${pad}$ enter(${q(id)}${s.keep ? ", keep=True" : ""})`); if (s.keep) for (const k of Object.keys(story.characters)) on.delete(k);
        if (s.music !== undefined) out.push(pad + (s.music ? `play music ${q(url.sound(s.music))} fadein 1.0 if_changed` : "stop music fadeout 1.0")); steps(s.steps, pad, on, out);
        if (s.choices?.length) {
          if (s.choices.some(c => c.to === undefined)) out.push("", `label ${label(id)}_choices:`); out.push(`${pad}menu:`); if (s.ask) out.push(`${pad}${pad}${line(s.ask)}`);
          s.choices.forEach((c, i) => {
            const once = `once:${id}:${i}`, gate = c.to === undefined ? [] : S.gate(story, c.to, id), given = [c, ...(c.steps ?? [])].filter(changes), open = [c.if !== undefined ? expr(c.if) : "", gate.length ? given.length ? `trial(lambda: ${expr(gate)}, ${given.map(x => `dict(${change(x)}${x.if !== undefined ? `, when=lambda: ${expr(x.if)}` : ""})`).join(", ")})` : expr(gate) : ""].filter(Boolean).join(" and "), args = [c.hint ? `hint=${q(c.hint)}` : "", open && !c.hidden ? `locked=not (${open})` : "", open && !c.hidden && !c.hint ? `needs=${q(Play.needs(story, [...list(c.if), ...gate.filter(g => !given.some(x => S.cond(g).some(any => any.some(t => t?.kind === "has" && list(x.flag).includes(t.id)))))], { stats: {}, flags: [], seen: [], ended: [] }, w))}` : ""].filter(Boolean), when = [open && c.hidden ? open : "", c.once ? `not has(${q(once)})` : ""].filter(Boolean).join(" and ");
            out.push(`${pad}${pad}${line(c.text)}${args.length ? ` (${args.join(", ")})` : ""}${when ? ` if ${when}` : ""}:`); const p = pad.repeat(3); if (c.once) out.push(`${p}$ add(flag=${q(once)}, quiet=True)`); if (changes(c)) out.push(`${p}$ add(${change(c)})`); steps(c.steps, p, new Set(on), out); out.push(`${p}jump ${c.to === undefined ? `${label(id)}_choices` : label(c.to)}`);
          }); if (s.choices.every(c => c.once || c.hidden && (c.if !== undefined || c.to !== undefined && S.gate(story, c.to, id).length))) out.push(`${pad}jump stuck`);
        } else {
          const next = list(s.next).map(n => typeof n === "string" ? { to: n } : n), rows = next.map(n => [[n.if !== undefined ? expr(n.if) : "", S.gate(story, n.to, id).length ? expr(S.gate(story, n.to, id)) : ""].filter(Boolean).join(" and "), n.to]); let open = true; for (const [i, [when, to]] of rows.entries()) { if (!open) break; if (when) out.push(`${pad}if ${when}:`, `${pad}${pad}jump ${label(to)}`); else { out.push(`${pad}jump ${label(to)}`); open = false; } } if (open) out.push(`${pad}jump stuck`);
        } out.push("");
      }
      files[`game/${String(n + 1).padStart(2, "0")}_${py(c.id)}.rpy`] = out.join("\n").trimEnd() + "\n";
    }
    const main = [`# ${story.name}`.replace(/\n/g, " "), "", "# " + (w === Play.WORDS.pt ? "Personagens" : "Characters"), ...Object.entries(story.characters).map(([id, c]) => `define ${py(id)} = Character(${line(c.name ?? id)}, image=${q(py(id))}, who_background=${q(c.color ?? story.look?.accent ?? "#ffb95e")}${c.font ? `, what_font=${q(url.font(c.font))}` : ""})`), "", ...Object.entries(story.characters).flatMap(([id, c]) => Object.keys(c.faces).map(f => `image ${py(id)} ${py(f)} = ${q(url.face(id, f))}`)), "", "# " + (w === Play.WORDS.pt ? "Cenários" : "Places"), ...Object.keys(story.places ?? {}).map(id => `image bg ${py(id)} = Transform(${q(url.place(id))}, xysize=(1280, 720), fit="cover")`), "", `default player = ${q(story.player?.name ?? "")}`, "", "label start:", ...(story.player ? [`    call screen ask_name(${q(story.player.ask || w.name)}, ${q(story.player.name ?? "")})`, `    $ player = _return.strip() or ${q(story.player.name ?? "…")}`] : []), `    jump ${label(story.chapters[0].scenes[0])}`, "", "# " + (w === Play.WORDS.pt ? "Finais" : "Endings"), ...Object.entries(story.endings).flatMap(([id, e]) => [`label end_${py(id)}:`, ...(e.place !== undefined ? [`    scene bg ${py(e.place)} with dissolve`] : []), ...(e.music !== undefined ? [e.music ? `    play music ${q(url.sound(e.music))} fadein 1.0 if_changed` : "    stop music fadeout 1.0"] : []), "    window hide", `    $ reach(${q(id)})`, `    call screen ending(${q(id)})`, "    return", ""]), "label stuck:", "    window hide", "    call screen ending(None)", "    return", ""]; files["game/script.rpy"] = main.join("\n"); return files;
  }

  const val = v => v === null || v === undefined ? "None" : v === true ? "True" : v === false ? "False" : typeof v === "string" ? q(v) : Array.isArray(v) ? `[${v.map(val).join(", ")}]` : typeof v === "object" ? `{${Object.entries(v).map(([k, x]) => `${q(k)}: ${val(x)}`).join(", ")}}` : String(v);
  function rules(story) {
    const stats = Object.entries(story.stats ?? {}).map(([id, d]) => { const [min, max] = S.range(d); return `    ${q(py(id))}: ${val({ name: d.name ?? id, of: d.of ? py(d.of) : "", who: d.of ? story.characters[d.of]?.name ?? "" : "", start: d.start ?? 0, min, max, show: d.show !== false, color: d.color ?? story.look?.accent ?? "#ffb95e", levels: [...(d.levels ?? [])].sort((a, b) => a.from - b.from).map(l => ({ from: l.from, name: l.name ?? "", text: l.text ?? "", face: l.face ? py(l.face) : "", away: Boolean(l.away), add: Object.fromEntries(Object.entries(l.add ?? {}).map(([k, v]) => [py(k), v])), flag: list(l.flag) })) })},`; });
    return `# As regras: stats, marcas e quem está no palco. Para mudares os valores das stats, muda STATS.
# The rules: stats, flags and who is on stage. To change the stats, change STATS.

define STATS = {
${stats.join("\n")}
}
define SPEAKERS = {${Object.entries(story.characters).map(([id, c]) => `${q(py(id))}: {"first": ${q(py(Object.keys(c.faces)[0]))}, "at": ${c.at === undefined ? "None" : S.spot(c.at)}, "size": ${c.size ?? 1}}`).join(", ")}}
define CHAPTERS = [${story.chapters.map(c => val({ title: c.title ?? "", text: c.text ?? "", scenes: c.scenes })).join(", ")}]
define ENDINGS = {${Object.entries(story.endings).map(([id, e]) => `${q(id)}: ${val({ title: e.title, text: e.text ?? "", kind: e.kind ?? "", hint: e.hint ?? "" })}`).join(", ")}}

default stat = Stats()
default flags = []
default been = []
default reached = first_levels()
default cast = {}
default chapter_now = None
default persistent.endings = []

init -10 python:
    class Stats(object):
        def __init__(self):
            for k, d in STATS.items():
                setattr(self, k, d["start"])

    def has(x):
        return x in store.flags

    def seen(x):
        return x in store.been

    def ended(x):
        return x in (persistent.endings or [])

    def level_of(k):
        now = None
        for l in STATS[k]["levels"]:
            if getattr(store.stat, k) >= l["from"]:
                now = l
        return now

    def first_levels():
        out = []
        for k, d in STATS.items():
            now = None
            for l in d["levels"]:
                if d["start"] >= l["from"]:
                    now = l
            if now:
                out.append("%s:%s" % (k, now["from"]))
        return out

    def add(flag="", unflag="", quiet=False, **stats):
        """add(coragem=1, flag="carta"): muda stats e marcas, e mostra o que mudou."""
        for k, n in stats.items():
            d = STATS[k]
            before = getattr(store.stat, k)
            now = max(d["min"], min(d["max"], before + n))
            if now == before:
                continue
            setattr(store.stat, k, now)
            if d["show"] and not quiet:
                renpy.notify(("+%s %s" if now > before else "%s %s") % (now - before, d["name"]))
            l = level_of(k)
            if l and "%s:%s" % (k, l["from"]) not in store.reached:
                store.reached.append("%s:%s" % (k, l["from"]))
                if l["add"] or l["flag"]:
                    add(flag=" ".join(l["flag"]), quiet=quiet, **l["add"])
        for f in flag.split():
            if f not in store.flags:
                store.flags.append(f)
        for f in unflag.split():
            if f in store.flags:
                store.flags.remove(f)
        if not quiet:
            faces()

    def trial(test, *changes):
        """O que aconteceria se estas mudanças já tivessem sido feitas."""
        keep = (dict(store.stat.__dict__), list(store.flags), list(store.reached))
        try:
            for c in changes:
                c = dict(c)
                when = c.pop("when", None)
                if when is None or when():
                    add(quiet=True, **c)
            return bool(test())
        finally:
            store.stat.__dict__.update(keep[0])
            store.flags[:] = keep[1]
            store.reached[:] = keep[2]

    # ---------- o palco ----------
    def mood(who):
        face, away = "", False
        for k, d in STATS.items():
            if d["of"] == who:
                l = level_of(k)
                if l and l["face"]:
                    face = l["face"]
                if l and l["away"]:
                    away = True
        return face, away

    def appear(who, face="", at=None, flip=None, size=None):
        """Mostra alguém. Sem face, fica com a do nível em que a stat dessa pessoa está."""
        usual, away = mood(who)
        if away:
            return leave(who)
        old = store.cast.get(who) if renpy.showing(who) else None
        new = dict(old) if old else {"at": None, "flip": False, "size": 1, "set": False, "face": ""}
        if face:
            new["face"], new["set"] = face, True
        elif not new["set"]:
            new["face"] = usual or SPEAKERS[who]["first"]
        if at is not None:
            new["at"] = at
        elif new["at"] is None:
            new["at"] = SPEAKERS[who]["at"]
            if new["at"] is None:
                taken = [c["at"] for w, c in store.cast.items() if w != who and renpy.showing(w)]
                new["at"] = next((x for x in (50, 22, 78, 36, 64) if not any(abs(x - t) < 14 for t in taken)), 50)
        if flip is not None:
            new["flip"] = flip
        if size is not None:
            new["size"] = size
        store.cast[who] = new
        renpy.show((who, new["face"]), at_list=[spot(new["at"], new["flip"], new["size"], SPEAKERS[who]["size"])])

    def leave(who):
        store.cast.pop(who, None)
        renpy.hide(who)

    def clear():
        for who in SPEAKERS:
            if renpy.showing(who):
                renpy.hide(who)
        store.cast = {}

    def faces():
        for who, c in list(store.cast.items()):
            if renpy.showing(who) and not c["set"]:
                face, away = mood(who)
                if away:
                    leave(who)
                elif face and face != c["face"]:
                    appear(who)

    def change_place(place, keep=False):
        renpy.scene()
        renpy.show(("bg", place))
        if keep:
            for who, c in list(store.cast.items()):
                appear(who)
        else:
            store.cast = {}

    def enter(scene, keep=False):
        if scene not in store.been:
            store.been.append(scene)
        if not keep:
            clear()
        for i, c in enumerate(CHAPTERS):
            if scene in c["scenes"] and store.chapter_now != i:
                store.chapter_now = i
                renpy.call_screen("chapter_card", i + 1, c["title"], c["text"])

    def reach(ending):
        if ending not in persistent.endings:
            persistent.endings = persistent.endings + [ending]

transform spot(x=50, flip=False, size=1, big=1):
    anchor (0.5, 1.0)
    pos (x / 100.0, 1.0)
    xysize (424, 662)
    fit "contain"
    xzoom (-1.0 if flip else 1.0)
    zoom size * big
`;
  }

  /** As imagens das caixas: cantos redondos na cor da história. */
  const gui = look => { const box = (c, a, line) => ({ w: 48, h: 48, shapes: [{ d: Draw.box(1.5, 1.5, 45, 45, 12), fill: c, a }, ...(line ? [{ d: Draw.box(2, 2, 44, 44, 12), line, w: 2, a: .22 }] : [])] }), solid = look.box ?? "#1b1530", accent = look.accent ?? "#ffb95e"; return { "game/gui/box.png": box(solid, look.opacity ?? .88, "#ffffff"), "game/gui/button.png": box(solid, .92, "#ffffff"), "game/gui/button_hover.png": box(accent, 1), "game/gui/panel.png": box(solid, .98, "#ffffff"), "game/gui/name.png": { w: 24, h: 24, shapes: [{ d: Draw.box(0, 0, 24, 24, 7), fill: "#ffffff" }] } }; };
  const bright = c => { const [r, g, b] = Draw.rgb(c); return r * .3 + g * .59 + b * .11 > 140; };

  function screens(story, font, w) {
    const k = story.look ?? {}, accent = k.accent ?? "#ffb95e", ink = k.text ?? "#fdf8ef", on = bright(accent) ? "#1d1526" : "#ffffff", style = k.style ?? "panel", size = Math.round(27 * (k.size ?? 1)), T = q, text = font(k.font ?? "newsreader"), title = font(k.titleFont ?? k.font ?? "newsreader", true), names = font(k.font ?? "newsreader", true), cast = (k.cast ?? []).filter(id => story.characters[id]), place = k.title ?? story.scenes[story.chapters[0].scenes[0]].place, many = Object.keys(story.endings).length > 1, stats = Object.values(story.stats ?? {}).some(d => d.show !== false);
    return `# Os ecrãs: a caixa das falas, as escolhas e os menus. As cores e as letras estão logo aqui em cima.
# The screens: the dialogue box, the choices and the menus. Colors and fonts are right here at the top.

define ACCENT = ${T(accent)}
define INK = ${T(ink)}
define ON_ACCENT = ${T(on)}
define FONT = ${T(text)}
define BOLD = ${T(names)}
define TITLE = ${T(title)}

init python:
    renpy.config.font_replacement_map[FONT, True, False] = (BOLD, False, False)

style default:
    font FONT
    size ${size}
    color INK
    language "unicode"
    line_spacing 2

style button_text:
    color INK
    hover_color ACCENT
    selected_color ACCENT
    insensitive_color "#ffffff66"

style bar:
    left_bar Solid(ACCENT)
    right_bar Solid("#ffffff33")
    thumb None
    ysize 12

style slider is bar
style slider:
    hover_left_bar Solid(INK)
    ysize 22

style vscrollbar:
    xsize 8
    base_bar Solid("#ffffff22")
    thumb Solid(ACCENT)
    unscrollable "hide"

# ---------- as falas ----------
screen say(who, what):
    window:
        id "window"
        text what id "what"
        if who is not None:
            window:
                id "namebox"
                style "namebox"
                text who id "who"

style window:
    xalign 0.5
    yalign 1.0
${style === "panel" ? `    xsize 1200
    ysize 176
    yoffset -36
    background Frame("gui/box.png", 16, 16)
    padding (42, 30, 42, 16)` : style === "band" ? `    xfill True
    ysize 212
    background Composite((1280, 212), (0, 0), Transform(Solid(${T(k.box ?? "#1b1530")}), alpha=${k.opacity ?? .88}), (0, 0), Solid(ACCENT, xysize=(1280, 3)))
    padding (150, 34, 150, 40)` : `    xfill True
    ysize 230
    background Transform(Solid(${T(k.box ?? "#1b1530")}), alpha=0.72)
    padding (90, 44, 90, 40)`}

style namebox:
    xpos ${style === "panel" ? -8 : 0}
    ypos ${style === "panel" ? -52 : -56}
    background None
    padding (0, 0)

style say_label:
    font BOLD
    size ${Math.round(size * 1.02)}
    color "#ffffff"
    outlines [(2, "#00000055", 0, 1)]

style say_dialogue:
    size ${Math.round(size * 1.05)}
    layout "subtitle"
    text_align 0.0

init python:
    config.window_icon = "gui/icon.png"
    config.character_id_prefixes = ["namebox"]
    _real_character = Character

    def Character(name=None, kind=adv, **args):
        """who_background é a cor da etiqueta com o nome."""
        color = args.pop("who_background", None)
        if color and name is not None:
            args["namebox_background"] = Frame(Transform("gui/name.png", matrixcolor=TintMatrix(color)), 8, 8)
            args["namebox_padding"] = (16, 3, 16, 5)
        return _real_character(name, kind=kind, **args)

# ---------- as escolhas ----------
screen choice(items):
    style_prefix "choice"
    add Solid("#00000055")
    vbox:
        for i in items:
            $ closed = i.kwargs.get("locked", False)
            $ small = i.kwargs.get("hint") or (i.kwargs.get("needs") if closed else "")
            button:
                action (NullAction() if closed else i.action)
                if closed:
                    background Transform(Frame("gui/button.png", 16, 16), alpha=0.6)
                    hover_background Transform(Frame("gui/button.png", 16, 16), alpha=0.6)
                vbox:
                    style "vbox"
                    xalign 0.5
                    if closed:
                        text ${T(`${w.locked}: `)} + i.caption style "choice_locked"
                    else:
                        text i.caption style "choice_open"
                    if small:
                        text small style ("choice_hint" if closed else "choice_open_hint")

style choice_vbox:
    xalign 0.5
    ypos 250
    yanchor 0.5
    spacing 12

style choice_button:
    xsize 760
    padding (26, 12, 26, 14)
    background Frame("gui/button.png", 16, 16)
    hover_background Frame("gui/button_hover.png", 16, 16)

style choice_open:
    xalign 0.5
    text_align 0.5
    hover_color ON_ACCENT

style choice_open_hint is choice_open:
    size ${Math.round(size * .74)}

style choice_locked:
    xalign 0.5
    text_align 0.5
    color "#ffffffaa"

style choice_hint is choice_locked:
    size ${Math.round(size * .74)}

# ---------- a barra de baixo ----------
init python:
    config.overlay_screens.append("quick_menu")

default quick_menu = True

screen quick_menu():
    zorder 100
    if quick_menu and not main_menu and not any(renpy.get_screen(s) for s in ("chapter_card", "ending", "ask_name")):
        hbox:
            style_prefix "quick"
            xalign 0.5
            yalign 1.0
            yoffset -4
            spacing 4
            textbutton ${T(w.back)} action Rollback()
            textbutton ${T(w.log)} action ShowMenu("history")
            textbutton ${T(w.auto)} action Preference("auto-forward", "toggle")
            textbutton ${T(w.skip)} action Skip() alternate Skip(fast=True, confirm=True)
${stats ? `            textbutton ${T(w.stats)} action ShowMenu("how_things_are")\n` : ""}            textbutton ${T(w.save)} action ShowMenu("save")
            textbutton ${T(w.load)} action ShowMenu("load")
            textbutton ${T(w.settings)} action ShowMenu("preferences")
            textbutton ${T(w.title)} action MainMenu()

style quick_button:
    padding (9, 2)

style quick_button_text:
    size 17
    outlines [(1, "#000000aa", 0, 1)]

# ---------- o início ----------
screen main_menu():
    tag menu
    add ${place ? `"bg ${py(place)}"` : 'Solid("#120d1c")'}
${cast.map((id, i) => `    add "${py(id)} ${py(Object.keys(story.characters[id].faces)[0])}" at spot(${cast.length === 1 ? 74 : 86 - (cast.length - 1 - i) * 24}, big=${story.characters[id].size ?? 1})\n`).join("")}    add Transform(Solid("#08050e"), alpha=0.62) xsize ${cast.length ? 620 : 1280}
    vbox:
        xpos 76
        yalign 0.5
        xsize ${cast.length ? 500 : 800}
        spacing 12
        text ${line(story.name)} style "big_title"
${story.description ? `        text ${line(story.description)}\n        null height 8\n` : ""}        vbox:
            style_prefix "main"
            spacing 9
            textbutton ${T(w.start)} action Start()
            textbutton ${T(w.load)} action ShowMenu("load")
${many ? `            textbutton ${T(w.endings)} + " %d/%d" % (len(persistent.endings), len(ENDINGS)) action ShowMenu("gallery")\n` : ""}            textbutton ${T(w.settings)} action ShowMenu("preferences")
            if renpy.variant("pc"):
                textbutton ${T(w.close)} action Quit(confirm=False)
${story.by ? `        text ${line(story.by)} size 20\n` : ""}
style big_title:
    font TITLE
    size 64
    line_leading 2
    outlines [(3, "#00000066", 0, 2)]

style main_button:
    xsize 280
    padding (18, 8)
    background Frame("gui/button.png", 16, 16)
    hover_background Frame("gui/button_hover.png", 16, 16)

style main_button_text:
    color INK
    hover_color ON_ACCENT

# ---------- as janelas ----------
screen sheet(title):
    modal True
    add Transform(Solid("#05030a"), alpha=0.66)
    key "game_menu" action Return()
    frame:
        background Frame("gui/panel.png", 16, 16)
        align (0.5, 0.5)
        xsize 900
        ysize 610
        padding (36, 22, 36, 28)
        vbox:
            spacing 14
            fixed:
                ysize 54
                text title font TITLE size 40
                textbutton ${T(w.close)} action Return() xalign 1.0 yalign 0.5
            transclude

screen file_slots(title):
    use sheet(title):
        grid 3 2:
            spacing 16
            for i in range(1, 7):
                button:
                    xsize 265
                    padding (10, 10)
                    background Solid("#ffffff18")
                    hover_background Solid("#ffffff33")
                    action FileAction(i)
                    vbox:
                        spacing 4
                        fixed:
                            xysize (245, 138)
                            add FileScreenshot(i, empty=Solid("#00000055")) xysize (245, 138) fit "cover"
                        text FileTime(i, format="%d/%m/%Y, %H:%M", empty=${T(w.empty)}) size 20

screen save():
    tag menu
    use file_slots(${T(w.save)})

screen load():
    tag menu
    use file_slots(${T(w.load)})

screen preferences():
    tag menu
    use sheet(${T(w.settings)}):
        vbox:
            spacing 12
            text ${T(w.speed)}
            bar value Preference("text speed") style "slider"
            text ${T(w.auto)}
            bar value Preference("auto-forward time") style "slider"
            text ${T(w.music)}
            bar value Preference("music volume") style "slider"
            text ${T(w.sound)}
            bar value Preference("sound volume") style "slider"
            null height 6
            hbox:
                spacing 24
                textbutton ${T(w.full)} action Preference("display", "toggle")
                if not main_menu:
                    textbutton ${T(w.title)} action MainMenu()

screen history():
    tag menu
    predict False
    use sheet(${T(w.log)}):
        viewport:
            mousewheel True
            draggable True
            scrollbars "vertical"
            yinitial 1.0
            vbox:
                spacing 14
                xsize 790
                for h in _history_list:
                    vbox:
                        if h.who:
                            text h.who font BOLD color ACCENT
                        text renpy.filter_text_tags(h.what, allow=["i", "b"]) substitute False

define config.history_length = 200

screen how_things_are():
    tag menu
    use sheet(${T(w.stats)}):
        viewport:
            mousewheel True
            draggable True
            scrollbars "vertical"
            vbox:
                spacing 16
                xsize 790
                for k, d in STATS.items():
                    if d["show"]:
                        $ value = getattr(stat, k)
                        $ level = level_of(k)
                        vbox:
                            spacing 3
                            hbox:
                                text (d["who"] + ": " if d["who"] else "") + d["name"] xsize 730
                                text str(value) font BOLD
                            bar:
                                value StaticValue(value - d["min"], d["max"] - d["min"])
                                left_bar Solid(d["color"])
                            if level and (level["name"] or level["text"]):
                                text ". ".join(x for x in (level["name"], level["text"]) if x) size 21 color "#ffffffbb"

screen gallery():
    tag menu
    use sheet(${T(w.endings)}):
        viewport:
            mousewheel True
            draggable True
            scrollbars "vertical"
            vbox:
                spacing 10
                xsize 790
                for k, e in ENDINGS.items():
                    frame:
                        background Solid("#ffffff22" if ended(k) else "#ffffff0d")
                        xfill True
                        padding (18, 10)
                        vbox:
                            text (e["title"] if ended(k) else "? ? ?") font BOLD
                            text (ENDING_KINDS.get(e["kind"], ${T(w.end)}) if ended(k) else e["hint"] or ${T(w.unknown)}) size 21 color "#ffffffbb"

define ENDING_KINDS = ${val(w.kinds)}

screen ending(k):
    modal True
    add Transform(Solid("#08050e"), alpha=0.8)
    vbox:
        align (0.5, 0.5)
        xmaximum 800
        spacing 20
        if k:
            text ENDING_KINDS.get(ENDINGS[k]["kind"], ${T(w.end)}) xalign 0.5 color ACCENT
            text ENDINGS[k]["title"] font TITLE size 64 xalign 0.5 text_align 0.5
            text renpy.substitute(ENDINGS[k]["text"]) xalign 0.5 text_align 0.5
            text ${T(w.found)}.replace("{n}", str(len(persistent.endings))).replace("{m}", str(len(ENDINGS))) size 22 xalign 0.5 color "#ffffffbb" substitute False
        else:
            text ${T(w.stuck)} font TITLE size 48 xalign 0.5
        hbox:
            style_prefix "main"
            xalign 0.5
            spacing 14
            textbutton ${T(w.back)} action Rollback()
            textbutton ${T(w.title)} action Return()

screen chapter_card(n, title, text):
    modal True
    add Transform(Solid("#08050e"), alpha=0.86)
    button:
        xfill True
        yfill True
        action Return()
        vbox:
            align (0.5, 0.5)
            spacing 12
            if len(CHAPTERS) > 1:
                text ${T(w.chapter)} + " %d" % n color ACCENT xalign 0.5
            text title font TITLE size 64 xalign 0.5 text_align 0.5
            if text:
                text text xalign 0.5 color "#ffffffcc"
    key "dismiss" action Return()
    if _preferences.afm_enable:
        timer 2.4 action Return()

screen ask_name(question, default_name):
    default typed = default_name
    add Solid("#120d1c")
    vbox:
        align (0.5, 0.45)
        spacing 26
        text question font TITLE size 52 xalign 0.5
        frame:
            background Solid("#ffffff22")
            padding (20, 12)
            xsize 440
            xalign 0.5
            input value ScreenVariableInputValue("typed", returnable=True) length 24 xalign 0.5 color INK
        textbutton ${T(w.go)} action Return(typed) xalign 0.5 style "main_button" text_style "main_button_text"

screen confirm(message, yes_action, no_action):
    modal True
    zorder 200
    add Transform(Solid("#05030a"), alpha=0.66)
    frame:
        background Frame("gui/panel.png", 16, 16)
        align (0.5, 0.5)
        xsize 620
        padding (36, 30)
        vbox:
            spacing 24
            text _(message) xalign 0.5 text_align 0.5
            hbox:
                xalign 0.5
                spacing 60
                textbutton "OK" action yes_action
                textbutton ${T(w.back)} action no_action
    key "game_menu" action no_action

screen notify(message):
    zorder 100
    frame at notify_in:
        background Frame("gui/button.png", 16, 16)
        pos (26, 22)
        padding (20, 8, 20, 10)
        text message size 22
    timer 2.6 action Hide("notify")

transform notify_in:
    on show:
        alpha 0 xoffset -20
        linear .2 alpha 1 xoffset 0
    on hide:
        linear .3 alpha 0

screen skip_indicator():
    zorder 100
    text ${T(w.skip)} + "..." pos (26, 80) size 20
`;
  }
  const options = (story, name) => `init -2 python:
    gui.init(1280, 720)

define _game_menu_screen = "preferences"
define config.name = ${q(name)}
define gui.show_name = False
define config.version = "1.0"
define build.name = ${q(name.normalize("NFD").replace(/[^A-Za-z0-9]+/g, "") || "Novel")}
define config.save_directory = ${q(`${name.normalize("NFD").replace(/[^A-Za-z0-9]+/g, "") || "Novel"}-${[...name].reduce((n, c) => (n * 31 + c.codePointAt(0)) % 2147483647, 7)}`)}
define config.has_sound = True
define config.has_music = True
define config.has_voice = False
define config.main_menu_music = ${story.look?.music ? q(story.look.musicFile) : "None"}
define config.enter_transition = dissolve
define config.exit_transition = dissolve
define config.after_load_transition = dissolve
define config.end_game_transition = dissolve
define config.window = "auto"
define config.old_substitutions = False
default preferences.text_cps = 45
default preferences.afm_time = 15

init python:
    build.classify("**~", None)
    build.classify("**.bak", None)
    build.classify("**/.**", None)
    build.classify("**/#**", None)
    build.documentation("*.md")
`;
  return { py, line, expr, script, rules, screens, options, gui, val };
})();
