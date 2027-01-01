// Lê a história sozinho, para os testes e para a filmar. Não faz parte do jogo.
globalThis.Reader = (() => {
  const wait = ms => new Promise(done => setTimeout(done, ms));
  /** Joga até chegar a um final, com estas escolhas. ended são os finais já vistos antes. */
  async function reach(game, ending, choices, ended = []) {
    game.begin?.({ ended }); const left = [...choices]; for (let n = 0; n < 3000; n++) { const now = game.session?.now; if (!now) { await wait(20); continue; } if (now.type === "end") { if (now.ending !== ending) throw new Error(`Chegou a “${now.ending ?? "lado nenhum"}” em vez de “${ending}”`); return true; } if (now.type === "choices") { if (!left.length) throw new Error(`Acabaram-se as escolhas em “${game.session.s.scene}”`); const i = left.shift(); if (!now.choices.some(c => c.index === i && c.open)) throw new Error(`A escolha ${i + 1} de “${game.session.s.scene}” está trancada`); game.choose(i); } else game.next(); } throw new Error("Não acaba");
  }
  /** Lê até às primeiras escolhas, ou até ao fim se não as houver. */
  async function toChoice(game) { for (let n = 0; n < 3000; n++) { const t = game.session?.now?.type; if (t === "choices" || t === "end") return true; if (t) game.next(); else await wait(20); } return false; }
  /** Lê a história às escondidas, por vários caminhos, e guarda como estava tudo em cada fala e em cada escolha. */
  function walks(story) {
    const all = []; let roll = 7; for (let n = 0; n < 40; n++) {
      const ses = new Story.Session(story, {}), walk = []; for (let i = 0; i < 1500; i++) { const before = structuredClone(ses.s), now = ses.next(); if (now.type === "end") break; const c = story.chapters.find(c => c.scenes.includes(ses.s.scene)); walk.push({ before, now, chapter: c?.id, people: Object.keys(ses.s.stage.who).length }); if (now.type !== "choices") continue; const open = now.choices.filter(c => c.open), fresh = open.filter(c => { const to = story.scenes[ses.s.scene].choices[c.index].to; return to && !ses.s.seen.includes(to); }); roll = roll * 16807 % 2147483647; const list = fresh.length ? fresh : open, pick = list[roll % list.length].index; walk.at(-1).pick = pick; const queued = structuredClone(ses.s); ses.choose(pick); walk.push({ before: queued, now: ses.now, after: true, chapter: c?.id, people: Object.keys(ses.s.stage.who).length }); if (ses.now.type === "end") { walk.pop(); break; } if (ses.now.type === "choices") break; }
      all.push(walk); } return all.sort((a, b) => b.filter(m => m.pick !== undefined).length - a.filter(m => m.pick !== undefined).length);
  }
  /** Põe o jogo que está no ecrã num destes momentos. */
  function put(game, moment) { if (!game.session) game.begin(); const live = game.session; if (game.typing) game.next(); live.s = { ...structuredClone(moment.before), ended: [...live.s.ended] }; live.begin = live.s.at === 0 && !live.s.seen.length; live.now = null; live.past = []; game.next(); }
  const typed = async (game, most) => { const end = Date.now() + most; while (game.typing && Date.now() < end) await wait(40); if (game.typing) game.next(); };
  /** Um bom momento para uma fotografia: a fala de um capítulo com mais gente, uma escolha, ou só o desenho do título, sem letras, para a capa. */
  async function show(game, { chapter, choice, cover } = {}) {
    if (cover) { if (game.session) game.title(); await wait(600); for (const n of document.querySelectorAll(".vn-over, .vn-bar, .vn-low")) n.style.visibility = "hidden"; return true; }
    const all = walks(game.story).flat().filter(m => choice ? m.pick !== undefined : m.now.type === "say" && !m.after && m.chapter === chapter), best = all.reduce((a, b) => { const score = m => choice ? m.now.choices.length + (m.now.choices.some(c => !c.open) ? 2 : 0) + m.people * .1 : m.people * 2 + (m.now.who ? 1 : 0) + Math.min(1, m.now.text.length / 60); return !a || score(b) > score(a) ? b : a; }, null);
    if (!best) { if (!game.session) game.begin(); return true; } put(game, best); await typed(game, 0); await wait(900); document.querySelector(".vn-notes")?.replaceChildren(); return true;
  }
  /** Joga para o filme: o princípio, e mais duas escolhas pelo caminho. Pára antes do fim, para não o contar a ninguém. */
  async function film(game) {
    const walk = walks(game.story)[0], picks = walk.flatMap((m, i) => m.pick !== undefined ? [i] : []), chosen = [...new Set([0, Math.floor((picks.length - 1) / 2), picks.length - 2].filter(i => i >= 0 && i < picks.length))].map(i => picks[i]), read = async (now, most = 2600) => { await typed(game, most); await wait(now.type === "chapter" ? 1500 : Math.min(1500, 500 + (now.text?.length ?? 0) * 14)); };
    if (!game.session) { await wait(1200); game.begin(); } else game.begin(); const line = async m => { put(game, m); await read(m.now); };
    for (let i = 0; i < Math.min(3, walk.length) && walk[i].now.type !== "choices"; i++) await line(walk[i]);
    for (const at of chosen) {
      for (const i of [at - 1]) if (walk[i]?.now.type === "say" && i > 2) await line(walk[i]);
      put(game, walk[at]); await wait(1300); const now = walk[at].now, n = now.choices.findIndex(c => c.index === walk[at].pick); document.querySelectorAll(".vn-choices button")[n]?.focus(); await wait(700); game.choose(walk[at].pick);
      if (game.session.now.type === "say" || game.session.now.type === "chapter") await read(game.session.now); } if (!chosen.length) for (const m of walk.slice(3, 9)) await line(m);
    await wait(300); game.title(); await wait(1800); return true;
  }
  return { reach, toChoice, show, film };
})();
