"use strict";
// Faz uma história a partir de um esquema em papel: cada caixa é uma cena, cada linha uma escolha, e uma caixa de onde nada sai é um final.
// Quem lê as letras é o Rabisco (drawing/). As caixas e as linhas procuram-se aqui, porque num esquema tocam umas nas outras.
globalThis.Drawn = (() => {
  const SCENES = {
    castle: "castelo palácio palacio rei rainha trono castle palace king queen throne castillo rey reina château palais roi schloss burg könig", forest: "floresta bosque mata árvores forest woods trees bosque selva forêt bois wald", beach: "praia mar ilha beach sea island playa isla plage île strand insel", cafe: "café bar restaurante padaria cafe restaurant bakery",
    classroom: "escola aula sala professor turma school class classroom teacher escuela clase école classe schule klasse", bedroom: "quarto casa cama sonho acordar bedroom home house room bed dream habitación cama chambre maison lit zimmer haus bett", street: "rua cidade beco aldeia vila loja street city alley village town shop calle ciudad rue ville straße stadt dorf",
    park: "parque jardim park garden parc jardin garten", library: "biblioteca livro livros carta library book books letter libro bibliothèque livre bibliothek buch", rooftop: "terraço telhado torre rooftop roof tower azotea tejado torre toit tour dach turm", station: "estação comboio viagem station train trip estación tren gare bahnhof zug"
  };
  const ENDS = { good: "vitória vitoria ganhar ganhas feliz amor amigos tesouro salvo victory win happy love friends treasure saved victoria ganar feliz amigos tesoro victoire gagner heureux amour sieg glücklich liebe schatz", bad: "derrota morte morres perder perdes sozinho preso triste defeat death die lose lost alone trapped sad muerte perder solo mort perdre seul tod verloren allein", secret: "segredo secreto secret geheim" };
  const MORE = "início inicio começo começar fim final entrar sair fugir ficar lutar falar ajudar abrir fechar correr esperar sim não esquerda direita verdade mentira porta chave dragão monstro fantasma gruta ponte noite manhã start begin end enter leave run stay fight talk help open close wait yes no left right truth lie door key dragon monster ghost cave bridge night morning".split(" ");
  const words = () => [...new Set([...Words.list(SCENES), ...Words.list(ENDS), ...MORE])];

  // ---------- ver ----------
  /** Onde há traço, numa imagem pequena: { w, h, by, ink }. by é quantas vezes a original é maior. */
  function inked({ width, height, data }, most = 1000) {
    const by = Math.max(1, Math.max(width, height) / most), w = Math.floor(width / by), h = Math.floor(height / by), lum = new Float32Array(w * h), sum = new Float64Array((w + 1) * (h + 1)), ink = new Uint8Array(w * h);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { let t = 0, n = 0; for (let v = Math.floor(y * by), b = Math.min(height, Math.max(v + 1, Math.floor((y + 1) * by))); v < b; v++) for (let u = Math.floor(x * by), r = Math.min(width, Math.max(u + 1, Math.floor((x + 1) * by))); u < r; u++) { const i = (v * width + u) * 4, a = data[i + 3] / 255; t += Math.min(data[i], data[i + 1], data[i + 2]) * a + 255 * (1 - a); n++; } lum[y * w + x] = t / n; } // a cor mais escura das três: um traço amarelo também conta
    for (let y = 0; y < h; y++) { let row = 0; for (let x = 0; x < w; x++) { row += lum[y * w + x]; sum[(y + 1) * (w + 1) + x + 1] = sum[y * (w + 1) + x + 1] + row; } }
    let light = 0; for (const v of lum) light += v; const dark = light / lum.length < 110 ? -1 : 1, R = Math.round(Math.max(w, h) / 32); // giz num quadro é ao contrário
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const a = Math.max(0, x - R), b = Math.min(w, x + R + 1), c = Math.max(0, y - R), d = Math.min(h, y + R + 1), mean = (sum[d * (w + 1) + b] - sum[c * (w + 1) + b] - sum[d * (w + 1) + a] + sum[c * (w + 1) + a]) / ((b - a) * (d - c)); if ((mean - lum[y * w + x]) * dark > Math.max(16, mean * .1)) ink[y * w + x] = 1; }
    return { w, h, by, ink };
  }
  const grow = (from, w, h, r) => { const line = new Uint8Array(w * h), out = new Uint8Array(w * h); for (let y = 0; y < h; y++) for (let x = 0, last = -9; x < w + r; x++) { if (x < w && from[y * w + x]) last = x; if (x - r >= 0 && last >= x - 2 * r) line[y * w + x - r] = 1; } for (let x = 0; x < w; x++) for (let y = 0, last = -9; y < h + r; y++) { if (y < h && line[y * w + x]) last = y; if (y - r >= 0 && last >= y - 2 * r) out[(y - r) * w + x] = 1; } return out; };
  /** Os bocados ligados de uma máscara: [{ x0, y0, x1, y1, n, at }]. */
  function pieces(mask, w, h, value, corners) {
    const seen = new Uint8Array(w * h), out = [], step = corners ? [-1, 1, -w, w, -w - 1, -w + 1, w - 1, w + 1] : [-1, 1, -w, w];
    for (let i = 0; i < mask.length; i++) { if (seen[i] || mask[i] !== value) continue; const at = [i], p = { x0: w, y0: h, x1: 0, y1: 0, n: 0, at }; seen[i] = 1;
      for (let k = 0; k < at.length; k++) { const j = at[k], x = j % w, y = j / w | 0; p.x0 = Math.min(p.x0, x); p.x1 = Math.max(p.x1, x); p.y0 = Math.min(p.y0, y); p.y1 = Math.max(p.y1, y); for (const s of step) { const t = j + s, tx = t % w; if (t < 0 || t >= mask.length || Math.abs(tx - x) > 1 || seen[t] || mask[t] !== value) continue; seen[t] = 1; at.push(t); } }
      p.n = at.length; out.push(p); }
    return out;
  }
  const mid = b => [(b.x0 + b.x1) / 2, (b.y0 + b.y1) / 2], within = ([x, y], b) => x >= b.x0 && x <= b.x1 && y >= b.y0 && y <= b.y1, away = (x, y, b) => Math.hypot(Math.max(b.x0 - x, 0, x - b.x1), Math.max(b.y0 - y, 0, y - b.y1));
  const overlap = (a, b) => { const x = Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0), y = Math.min(a.y1, b.y1) - Math.max(a.y0, b.y0); return x > 0 && y > 0 ? x * y / Math.min((a.x1 - a.x0) * (a.y1 - a.y0), (b.x1 - b.x0) * (b.y1 - b.y0)) : 0; };

  /** As caixas e as linhas de um esquema: { nodes: [{ name, box }], links: [{ from, to, label, line }], title }. result é o que o Rabisco leu na mesma imagem. */
  function look(result, image) {
    const { w, h, by, ink } = inked(image), k = image.width / result.width / by, big = Math.max(w, h), closed = grow(ink, w, h, 2);
    const texts = result.texts.map(t => ({ text: t.text, sure: t.sure, x0: t.x * k, y0: t.y * k, x1: (t.x + t.w) * k, y1: (t.y + t.h) * k })), inner = new Map();
    // Uma caixa é papel fechado por um traço: assim não faz mal que as setas lhe toquem
    let boxes = pieces(closed, w, h, 0).filter(p => p.x0 > 0 && p.y0 > 0 && p.x1 < w - 1 && p.y1 < h - 1 && p.n > w * h * .002 && (p.x1 - p.x0) * (p.y1 - p.y0) < w * h * .16).map(p => { const held = texts.filter(t => within(mid(t), p)), area = (p.x1 - p.x0 + 1) * (p.y1 - p.y0 + 1); return { ...p, held, full: (p.n + held.reduce((a, t) => a + (Math.min(t.x1, p.x1) - Math.max(t.x0, p.x0)) * (Math.min(t.y1, p.y1) - Math.max(t.y0, p.y0)) * .8, 0)) / area }; }).filter(p => p.full > (p.held.length ? .42 : .8) && p.x1 - p.x0 > big * .03 && p.y1 - p.y0 > big * .02);
    boxes.sort((a, b) => a.n - b.n); boxes = boxes.filter((b, i) => !boxes.some((o, j) => j !== i && (b.held.length ? j < i && o.held.length : o.held.length || j < i) && overlap(o, b) > .5)); for (const b of boxes) for (const t of b.held) inner.set(t, b);
    const sizes = boxes.filter(b => b.held.length).map(b => b.n).sort((a, b) => a - b), usual = sizes[sizes.length >> 1]; boxes = boxes.filter(b => b.held.length || !usual || b.n > usual * .3); // um quadradinho entre linhas que se cruzam não é uma caixa
    const nodes = boxes.map(b => ({ name: [...b.held].sort((a, c) => a.y0 - c.y0 || a.x0 - c.x0).map(t => t.text).join(" "), sure: Math.min(1, ...b.held.map(t => t.sure)), box: { x0: b.x0 - 3, y0: b.y0 - 3, x1: b.x1 + 3, y1: b.y1 + 3 } })), loose = texts.filter(t => !inner.has(t)).map(t => ({ name: t.text, sure: t.sure, loose: true, box: { x0: t.x0, y0: t.y0, x1: t.x1, y1: t.y1 } })), all = [...nodes, ...loose];
    if (!all.length) return null;
    // O que sobra depois de tirar as caixas e as letras são as linhas
    const rest = Uint8Array.from(ink), wipe = (b, m) => { for (let y = Math.max(0, Math.floor(b.y0 - m)); y <= Math.min(h - 1, b.y1 + m); y++) for (let x = Math.max(0, Math.floor(b.x0 - m)); x <= Math.min(w - 1, b.x1 + m); x++) rest[y * w + x] = 0; }; for (const n of nodes) wipe(n.box, big * .006); for (const n of loose) wipe(n.box, 1);
    const fat = grow(rest, w, h, 3), near = big * .032, lines = pieces(grow(rest, w, h, 1), w, h, 1, true).filter(p => Math.hypot(p.x1 - p.x0, p.y1 - p.y0) > big * .025);
    const covered = (a, b) => { const n = Math.ceil(Math.hypot(a[0] - b[0], a[1] - b[1])); let on = 0; for (let i = 0; i <= n; i++) on += fat[Math.round(a[1] + (b[1] - a[1]) * i / n) * w + Math.round(a[0] + (b[0] - a[0]) * i / n)]; return on / (n + 1); };
    /** As ligações, com esta ordem de leitura. */
    const join = order => { const links = []; for (const line of lines) {
      const ends = all.map(n => ({ n, at: line.at.map(i => [i % w, i / w | 0]).filter(([x, y]) => away(x, y, n.box) < (!n.loose ? near : nodes.length ? near * .6 : near * 1.5)) })).filter(e => e.at.length), firm = ends.filter(e => !e.n.loose); let use = nodes.length ? firm : ends;
      if (use.length < 2 && ends.length >= 2) use = [...firm, ...ends.filter(e => e.n.loose).sort((a, b) => reach(b, firm[0]) - reach(a, firm[0])).slice(0, 2 - firm.length)]; // um nome sem caixa na ponta de uma linha também é uma cena
      if (use.length < 2) continue; const found = [], spread = ({ n, at }) => { const by = at.sort((a, b) => away(...a, n.box) - away(...b, n.box)).slice(0, Math.max(12, at.length >> 1)).sort((a, b) => a[0] - b[0] || a[1] - b[1]); return Array.from({ length: Math.min(14, by.length) }, (_, i) => by[Math.floor(i * by.length / Math.min(14, by.length))]); };
      if (use.length === 2) found.push([use[0], use[1], use[0].at[0], use[1].at[0]]);
      else {
        const tips = use.map(spread); for (let i = 0; i < use.length; i++) for (let j = i + 1; j < use.length; j++) { let best = null; for (const a of tips[i]) for (const b of tips[j]) { const c = Math.hypot(a[0] - b[0], a[1] - b[1]) < big * .02 ? 0 : covered(a, b); if (!best || c > best[0]) best = [c, a, b]; } if (best[0] > .93) found.push([use[i], use[j], best[1], best[2]]); }
        const top = [...use].sort((a, b) => order.get(a.n) - order.get(b.n))[0]; for (const e of use) if (e !== top && !found.some(f => f[0] === e || f[1] === e)) found.push([top, e, top.at[0], e.at[0]]); // um garfo: o de cima vai para todos os outros
      }
      for (const [a, b, p, q] of found) { const first = order.get(a.n) < order.get(b.n); links.push({ from: first ? a.n : b.n, to: first ? b.n : a.n, line: first ? [p, q] : [q, p] }); }
    } return links; };
    // Um esquema feito da esquerda para a direita tem as caixas separadas para o lado, e não para baixo
    let order = rank(all), links = join(order); const gap = (a, b) => links.reduce((sum, { from: { box: p }, to: { box: q } }) => sum + Math.max(0, q[a] - p[b], p[a] - q[b]), 0), sideways = gap("x0", "x1") > gap("y0", "y1") * 1.2; if (sideways) { order = rank(all, true); links = join(order); }
    const used = all.filter(n => !n.loose || links.some(l => l.from === n || l.to === n) || !nodes.length && loose.length < 2), free = loose.filter(n => !used.includes(n)); let list = links.filter((l, i) => links.findIndex(o => o.from === l.from && o.to === l.to) === i), title = "";
    if (!nodes.length && !list.length) { used.splice(0, used.length, ...loose); free.length = 0; }
    const top = Math.min(...used.map(n => n.box.y0)), side = ([x, y], [[a, b], [c, d]]) => { const t = Math.max(0, Math.min(1, ((x - a) * (c - a) + (y - b) * (d - b)) / ((c - a) ** 2 + (d - b) ** 2 || 1))); return Math.hypot(x - a - t * (c - a), y - b - t * (d - b)); };
    for (const t of free) { if (t.box.y1 < top && !title) { title = t.name; continue; } const at = list.filter(l => !l.label).map(l => [side(mid(t.box), l.line) - (t.box.x1 - t.box.x0) * .3, l]).sort((a, b) => a[0] - b[0])[0]; if (at && at[0] < big * .09) at[1].label = t.name; }
    used.sort((a, b) => order.get(a) - order.get(b)); const full = ([x, y]) => [Math.round(x / k), Math.round(y / k)], at = n => used.indexOf(n);
    return { title, ...(sideways && { sideways }), nodes: used.map(n => ({ name: n.name, sure: n.sure, x: Math.round(n.box.x0 / k), y: Math.round(n.box.y0 / k), w: Math.round((n.box.x1 - n.box.x0) / k), h: Math.round((n.box.y1 - n.box.y0) / k) })), links: list.map(l => ({ from: at(l.from), to: at(l.to), ...(l.label && { label: l.label }), line: l.line.map(full) })).sort((a, b) => a.from - b.from || a.to - b.to) };
  }
  const reach = (e, from) => from ? Math.min(...e.at.map(([x, y]) => away(x, y, e.n.box))) * -1 + Math.hypot(mid(e.n.box)[0] - mid(from.n.box)[0], mid(e.n.box)[1] - mid(from.n.box)[1]) : 0;
  /** A ordem de leitura: de cima para baixo, e na mesma fila da esquerda para a direita. sideways é ao contrário. */
  function rank(list, sideways) { const main = sideways ? 0 : 1, [from, to] = sideways ? ["x0", "x1"] : ["y0", "y1"], all = [...list].sort((a, b) => mid(a.box)[main] - mid(b.box)[main]), rows = []; for (const n of all) { const row = rows.at(-1), y = mid(n.box)[main], tall = n.box[to] - n.box[from]; if (row && y - row.y < Math.max(row.tall, tall) * .6) { row.list.push(n); row.y += (y - row.y) / row.list.length; } else rows.push({ y, tall, list: [n] }); } return new Map(rows.flatMap(r => r.list.sort((a, b) => mid(a.box)[1 - main] - mid(b.box)[1 - main])).map((n, i) => [n, i])); }

  // ---------- escrever a história ----------
  const nice = t => t.trim().replace(/^./, c => c.toUpperCase());
  /** A história do que se viu. names troca o nome de uma caixa pelo número dela: { 2: "O beco" }. Uma caixa com o nome vazio fica de fora. */
  function build(seen, { lang = "en", name, names = {}, say = (pt, en) => en } = {}) {
    const title = i => names[i] !== undefined ? nice(names[i]) : nice(seen.nodes[i].name) || say(`Cena ${i + 1}`, `Scene ${i + 1}`), keep = seen.nodes.map((_, i) => i).filter(title); if (!keep.length) return null;
    let links = seen.links.filter(l => keep.includes(l.from) && keep.includes(l.to)); if (!links.length) links = keep.slice(1).map((to, i) => ({ from: keep[i], to })); // sem linhas, é tudo seguido
    const out = i => links.filter(l => l.from === i), goes = new Set(links.map(l => l.to)), first = keep.find(i => out(i).length && !goes.has(i)) ?? keep[0], last = i => i !== first && !out(i).length, ids = new Map(), taken = { scene: [], end: [] };
    for (const i of keep) { const kind = last(i) ? "end" : "scene", id = Edit.slug(title(i), taken[kind]); taken[kind].push(id); ids.set(i, kind === "end" ? `end:${id}` : id); }
    const places = {}, scenes = {}, endings = {}, where = new Map(), place = scene => { places[scene] ??= { name: say(...Places.SCENES[scene]), scene, time: "day" }; return scene; };
    for (const i of [first, ...keep.filter(i => i !== first)]) {
      const from = links.find(l => l.to === i)?.from, spot = Words.meaning(title(i), SCENES) || where.get(from) || "street", id = ids.get(i); where.set(i, spot);
      if (last(i)) { endings[id.slice(4)] = { title: title(i), kind: Words.meaning(title(i), ENDS) || "open", place: place(spot) }; continue; }
      const ways = out(i); scenes[id] = { title: title(i), place: place(spot), steps: [{ text: say("Escreve aqui o que acontece.", "Write what happens here.") }], ...(ways.length > 1 || ways[0]?.label ? { choices: ways.map(l => ({ text: nice(l.label ?? title(l.to)), to: ids.get(l.to) })) } : ways.length ? { next: ids.get(ways[0].to) } : { next: "end:fim" }) };
      if (!ways.length) endings.fim = { title: say("Fim", "The end"), kind: "open" };
    }
    return { name: name ?? (nice(seen.title ?? "") || say("A história do desenho", "The drawn story")), language: lang, look: { font: "newsreader", box: "#1b1530", accent: "#ffb95e" }, stats: {}, characters: {}, places, chapters: [{ id: "c1", title: say("Capítulo 1", "Chapter 1"), scenes: Object.keys(scenes) }], scenes, endings };
  }
  return { words, look, build };
})();
