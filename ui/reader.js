// Lê a história sozinho, para os testes: segue as escolhas até um final, ou pára na primeira. Não faz parte do jogo.
globalThis.Reader = (() => {
  const wait = ms => new Promise(done => setTimeout(done, ms));
  /** Joga até chegar a um final, com estas escolhas. ended são os finais já vistos antes. */
  async function reach(game, ending, choices, ended = []) {
    game.begin?.({ ended }); const left = [...choices]; for (let n = 0; n < 3000; n++) { const now = game.session?.now; if (!now) { await wait(20); continue; } if (now.type === "end") { if (now.ending !== ending) throw new Error(`Chegou a “${now.ending ?? "lado nenhum"}” em vez de “${ending}”`); return true; } if (now.type === "choices") { if (!left.length) throw new Error(`Acabaram-se as escolhas em “${game.session.s.scene}”`); const i = left.shift(); if (!now.choices.some(c => c.index === i && c.open)) throw new Error(`A escolha ${i + 1} de “${game.session.s.scene}” está trancada`); game.choose(i); } else game.next(); } throw new Error("Não acaba");
  }
  /** Lê até às primeiras escolhas, ou até ao fim se não as houver. */
  async function toChoice(game) { for (let n = 0; n < 3000; n++) { const t = game.session?.now?.type; if (t === "choices" || t === "end") return true; if (t) game.next(); else await wait(20); } return false; }
  return { reach, toChoice };
})();
