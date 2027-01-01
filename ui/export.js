"use strict";
// Junta os ficheiros de um projeto em cada formato. É igual na interface e no comando.
globalThis.Export = (() => {
  const BASES = ["web", "renpy", "ink", "script"], S = Story, list = S.list;
  const safe = t => String(t ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]), ext = (from, other) => /\.\w+$/.exec(from ?? "")?.[0].toLowerCase() ?? other;
  const fontOf = v => v?.file ?? v, OURS = { newsreader: 1, nunito: 1, playfair: 1, elite: 0, kalam: 1 };
  /** O desenho nosso de uma expressão ou de um cenário. */
  const person = (c, f) => People.draw(c.look, c.faces[f].mood), place = p => Places.draw(p.scene ?? "plain", p.time, p.color);
  /** As letras nossas que a história usa. */
  const fontsUsed = story => [...new Set([story.look?.font ?? "newsreader", story.look?.titleFont, ...Object.values(story.characters).map(c => c.font)].filter(f => f && Object.hasOwn(OURS, f)))];

  /** { caminho: texto, { shapes } para um desenho nosso, { media } para um ficheiro da pessoa, ou { ours } para um ficheiro da ferramenta }. */
  /** Uma história pode não ter personagens, sítios ou stats: ficam vazios, para ninguém ter de perguntar. */
  const whole = story => ({ ...story, characters: story.characters ?? {}, places: story.places ?? {}, stats: story.stats ?? {} });
  function build(story, base) { story = whole(story);
    const files = {}, own = structuredClone(story), w = Play.wordsOf(story), root = base === "renpy" ? "game/" : "", art = base === "renpy" ? ".png" : ".svg", media = (at, v, name) => { files[`${root}${at}`] = { media: v }; return at; };
    if (base === "web" || base === "renpy") {
      for (const [id, c] of Object.entries(story.characters)) for (const [f, v] of Object.entries(c.faces)) { const at = `images/people/${id}-${f}`; if (v.file) own.characters[id].faces[f].file = media(at + ext(v.name2 ?? v.picture ?? v.file, ".png"), v.file); else files[`${root}${at}${art}`] = person(c, f); }
      for (const [id, p] of Object.entries(story.places ?? {})) if (p.file) own.places[id].file = media(`images/places/${id}${ext(p.picture ?? p.file, ".png")}`, p.file); else files[`${root}images/places/${id}${art}`] = place(p);
      for (const [id, v] of Object.entries(story.sounds ?? {})) own.sounds[id] = { ...(v.file && v), file: media(`sounds/${id}${ext(v.picture ?? v.file ?? v, ".ogg")}`, v.file ?? v) };
      for (const [id, v] of Object.entries(story.fonts ?? {})) own.fonts[id] = { ...(v.file && v), file: media(`fonts/${id}${ext(v.picture ?? v.file ?? v, ".ttf")}`, v.file ?? v) };
      for (const part of [own.sounds, own.fonts, own.places, ...Object.values(own.characters).map(c => c.faces)]) for (const v of Object.values(part ?? {})) delete v.picture;
    }
    if (base === "web") {
      files["story.js"] = `window.STORY = ${Core.text(own)};\n`; files["index.html"] = page(story); files["icon.svg"] = icon(story); files["play.css"] = { ours: "ui/play.css", cut: fontsUsed(story) }; for (const f of fontsUsed(story)) files[`fonts/${f}.woff2`] = { ours: `ui/fonts/${f}.woff2` };
    }
    if (base === "renpy") {
      const paths = Play.files(own), url = { place: id => own.places[id].file ?? `images/places/${id}.png`, face: (c, f) => own.characters[c].faces[f].file ?? `images/people/${c}-${f}.png`, sound: paths.sound, font: (id, bold) => own.fonts?.[id] ? own.fonts[id].file : Object.hasOwn(OURS, id) ? `fonts/${id}-${bold && OURS[id] ? "bold" : "regular"}.ttf` : "DejaVuSans.ttf" }, look = { ...own.look, musicFile: own.look?.music && url.sound(own.look.music) };
      for (const f of fontsUsed(story)) { files[`game/fonts/${f}-regular.ttf`] = { ours: `ui/fonts/ttf/${f}-regular.ttf` }; if (OURS[f]) files[`game/fonts/${f}-bold.ttf`] = { ours: `ui/fonts/ttf/${f}-bold.ttf` }; }
      Object.assign(files, Renpy.script(own, url, w), Renpy.gui(own.look ?? {}), { "game/novel.rpy": Renpy.rules(own), "game/screens.rpy": Renpy.screens(own, url.font, w), "game/options.rpy": Renpy.options({ ...own, look }, story.name), "game/gui/icon.png": iconShapes(story) });
    }
    if (base === "ink") files["story.ink"] = Ink.write(story, w);
    if (base === "script") { files["guiao.md"] = Script.read(story, w); files["falas.csv"] = Script.table(story); }
    if (base !== "web") files["story.json"] = Core.text(own) + "\n"; return files;
  }
  const iconShapes = story => { const a = story.look?.accent ?? "#ffb95e", b = story.look?.box ?? "#1b1530"; return { w: 128, h: 128, shapes: [{ d: Draw.box(0, 0, 128, 128, 28), fill: b }, { d: "M26 34L102 34Q112 34 112 44L112 80Q112 90 102 90L62 90L40 110L42 90L26 90Q16 90 16 80L16 44Q16 34 26 34Z", fill: a }, { d: "M64 78C52 68 44 62 44 54C44 46 56 42 64 52C72 42 84 46 84 54C84 62 76 68 64 78Z", fill: b }] }; }, icon = story => Draw.svg(iconShapes(story));
  const page = story => `<!DOCTYPE html>
<html lang="${safe(story.language ?? "en")}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <title>${safe(story.name)}</title>
  <meta name="description" content="${safe(story.description ?? story.name)}">
  <meta name="theme-color" content="#0c0914">
  <link rel="icon" href="icon.svg">
  <link rel="stylesheet" href="play.css">
  <style>html, body { height: 100%; margin: 0; background: #0c0914; overscroll-behavior: none; } #game { position: fixed; inset: 0; }</style>
</head>
<body>
  <main id="game"></main>
  <script src="rules.js"></script>
  <script src="play.js"></script>
  <script src="story.js"></script>
  <script>window.game = Play.start(document.getElementById("game"), STORY);</script>
</body>
</html>
`;
  /** Os testes que vão com a história: abre, chega a cada final, grava, volta atrás e joga-se com os dedos. */
  function tests(story, say) {
    const w = Play.wordsOf(story), r = Core.solve(story), again = r.again ?? {}, name = story.player ? [`click ${JSON.stringify(w.go)}`] : [], begin = [`open /`, `click ${JSON.stringify(w.start)}`, ...name, "js Boolean(game.session)"];
    return JSON.stringify({ speak: say("pt", "en"), tests: [
      { name: say("A história começa", "The story starts"), do: [...begin, "press Space", "js Boolean(game.session.now)"] },
      ...Object.entries(story.endings).filter(([id]) => r.ends.has(id)).map(([id, e]) => ({ name: say(`Final: ${e.title}`, `Ending: ${e.title}`), do: ["open /", "js await import(new URL('web-tests/reader.js', document.baseURI).href), true", `js Reader.reach(game, ${JSON.stringify(id)}, ${JSON.stringify((r.routes[`end:${id}`] ?? []).map(p => p.choice))}${again[id] ? `, ${JSON.stringify([...r.ends].filter(x => !again[x]))}` : ""})`, `see ${e.title}`] })),
      { name: say("Gravar e continuar", "Save and continue"), do: [...begin, "js await import(new URL('web-tests/reader.js', document.baseURI).href), Reader.toChoice(game)", "js (globalThis.before = game.session.s.scene, sessionStorage.setItem('at', before), true)", "reload", ...(Object.values(story.scenes).some(s => s.choices?.length) ? [`click ${JSON.stringify(w.go)}`, "js game.session.s.scene === sessionStorage.getItem('at')"] : [])] },
      { name: say("Voltar atrás", "Going back"), do: [...begin, "js (game.next(), game.next(), game.next(), game.next(), globalThis.n = game.session.past.length, game.undo(), game.session.past.length < n)"] },
      { name: say("Dedos, no telemóvel", "Fingers, on a phone"), do: ["phone", ...begin, "js (globalThis.n = game.session.past.length, true)", "click .vn-view", "click .vn-view", "click .vn-view", "js game.session.past.length > n"] }
    ] }, null, 2) + "\n";
  }
  function docs(base, name, say, tested = false) {
    const made = say("Uma história feita com a ferramenta [Novela](https://github.com/goncalo-floro/easytp-novel).", "A story made with the [Novel](https://github.com/goncalo-floro/easytp-novel) tool."), T = { web: [say("Abre o `index.html` com dois cliques. Funciona em Windows, Mac, Linux e telemóveis, sem instalar nada.", "Open `index.html` with a double click. It works on Windows, Mac, Linux and phones, with nothing to install."), say("- **História, personagens e stats:** estão em `story.js`. Também o podes abrir na ferramenta.\n- **Imagens:** troca as de `images/` por outras com o mesmo nome.", "- **Story, characters and stats:** they're in `story.js`. You can also open it in the tool.\n- **Pictures:** replace the ones in `images/` with others that have the same name."), say("`rules.js` são as regras e `play.js` o ecrã. Abre-se sem compilar nada. Muda só o `story.js`.", "`rules.js` is the rules and `play.js` the screen. Nothing to compile. Change only `story.js`.")],
      renpy: [say("1. Instala o [Ren'Py 8](https://www.renpy.org/latest.html).\n2. Põe esta pasta dentro da pasta de projetos do Ren'Py.\n3. Escolhe-a na lista e carrega em **Launch Project**.\n\nPara fazeres o jogo para Windows, Mac, Linux, Android ou browser, usa **Build Distributions**, **Android** ou **Web** no Ren'Py.", "1. Install [Ren'Py 8](https://www.renpy.org/latest.html).\n2. Put this folder inside Ren'Py's projects folder.\n3. Choose it in the list and press **Launch Project**.\n\nTo make the game for Windows, Mac, Linux, Android or browsers, use **Build Distributions**, **Android** or **Web** in Ren'Py."), say("- **Falas e escolhas:** um ficheiro por capítulo, em `game/`.\n- **Personagens, cenários e finais:** `game/script.rpy`.\n- **Stats e o que elas fazem:** `game/novel.rpy`, em `STATS`.\n- **Cores, letras e menus:** `game/screens.rpy`.\n- **Imagens:** troca as de `game/images/` por outras com o mesmo nome.\n\nO `story.json` é a mesma história para a abrires outra vez na ferramenta. O que mudares no Ren'Py não passa para lá.", "- **Lines and choices:** one file per chapter, in `game/`.\n- **Characters, places and endings:** `game/script.rpy`.\n- **Stats and what they do:** `game/novel.rpy`, in `STATS`.\n- **Colors, fonts and menus:** `game/screens.rpy`.\n- **Pictures:** replace the ones in `game/images/` with others that have the same name.\n\n`story.json` is the same story, to open it again in the tool. What you change in Ren'Py doesn't go back to it."), say("Nas falas usa-se o Ren'Py normal. `$ add(coragem=1, flag=\"carta\")` muda stats e marcas. `stat.coragem >= 3`, `has(\"carta\")`, `seen(\"cena\")` e `ended(\"final\")` são as condições. Numa escolha, `(locked=not (...), needs=\"...\")` mostra-a trancada. `$ appear(\"ana\")` mostra alguém com a expressão que as stats lhe dão. `renpy.sh . lint` diz o que está mal.", "Dialogue is plain Ren'Py. `$ add(courage=1, flag=\"letter\")` changes stats and flags. `stat.courage >= 3`, `has(\"letter\")`, `seen(\"scene\")` and `ended(\"ending\")` are the conditions. In a choice, `(locked=not (...), needs=\"...\")` shows it locked. `$ appear(\"ana\")` shows someone with the expression their stats give them. `renpy.sh . lint` says what is wrong.")],
      ink: [say("O `story.ink` abre-se no [Inky](https://github.com/inkle/inky/releases), e liga-se ao Unity, ao Godot ou ao Unreal com os plugins do ink.", "`story.ink` opens in [Inky](https://github.com/inkle/inky/releases), and connects to Unity, Godot or Unreal with the ink plugins."), say("Cada cena é um nó com o mesmo nome. O que aparece no ecrã vai em etiquetas: `# place: cafe`, `# show: ana happy 22`, `# hide: ana`, `# music: tema`, `# sound: porta` e `# ending: feliz`. Nas falas, `# who: ana` diz quem fala.", "Each scene is a knot with the same name. What is on screen goes in tags: `# place: cafe`, `# show: ana happy 22`, `# hide: ana`, `# music: theme`, `# sound: door` and `# ending: happy`. In lines, `# who: ana` says who is speaking."), say("As stats mudam com `~ add_coragem(1)`, que respeita os limites e os níveis.", "Stats change with `~ add_courage(1)`, which respects limits and levels.")],
      script: [say("O `guiao.md` é a história inteira para ler, rever ou imprimir, com o mapa dos caminhos até cada final. O `falas.csv` tem uma fala por linha, para dobrar ou traduzir, e abre-se no Excel ou no Google Sheets.", "`guiao.md` is the whole story to read, review or print, with the route to each ending. `falas.csv` has one line of dialogue per row, for voice acting or translation, and opens in Excel or Google Sheets."), say("O `story.json` é a mesma história, para a abrires na ferramenta.", "`story.json` is the same story, to open it in the tool."), ""] }[base];
    const github = base === "web" ? `\n## ${say("Publicar no GitHub Pages", "Publish on GitHub Pages")}\n\n1. ${say("Cria um repositório no GitHub e envia para lá esta pasta, no ramo `main`.", "Create a repository on GitHub and push this folder to it, on the `main` branch.")}\n2. ${say("Nele, abre **Settings > Pages** e escolhe **GitHub Actions** em **Source**.", "In it, open **Settings > Pages** and choose **GitHub Actions** under **Source**.")}\n3. ${say("Abre **Actions > Publicar** e carrega em **Run workflow**. A partir daí, publica-se sozinho.", "Open **Actions > Publicar** and press **Run workflow**. From then on it publishes by itself.")}\n` : "";
    return { "README.md": `# ${name}\n\n${made}\n\n## ${base === "web" ? say("Jogar", "Play") : say("Usar", "Use")}\n\n${T[0]}\n\n## ${say("Mudar", "Change")}\n\n${T[1]}\n${github}`, "AGENTS.md": `# ${name}\n\n${[T[1], T[2]].filter(Boolean).join("\n\n")}\n${tested ? `\n${say("Depois de uma mudança, `node web-tests/run.mjs` diz em poucas linhas se ficou tudo bem.", "After a change, `node web-tests/run.mjs` says in a few lines whether all is well.")}\n` : ""}`, "CLAUDE.md": "@AGENTS.md\n" };
  }
  /** Lê um story.js, um story.json, ou o que uma IA escreveu à volta dele. */
  const parse = text => JSON.parse(text.replace(/^\uFEFF/, "").replace(/^[^{]*?(?=\{)/, "").replace(/\}[^}]*$/, "}"));
  /** O play.css só com as letras usadas. */
  const cutFonts = (css, keep) => css.replace(/@font-face \{[^}]*\}\n?/g, m => keep.some(f => m.includes(`fonts/${f}.woff2`)) ? m : "");
  return { BASES, build, docs, tests, parse, person, place, fontsUsed, cutFonts, iconShapes, icon };
})();
