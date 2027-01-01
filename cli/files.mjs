// Escreve os ficheiros de um projeto: textos, desenhos nossos (em SVG ou PNG), e cópias.
import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { png } from "./png.mjs";
const ROOT = fileURLToPath(new URL("..", import.meta.url));
/** O conteúdo de um ficheiro de Export.build, tirando os que são da pessoa. */
export function content(name, v) {
  if (typeof v === "string") return v; if (v.ours) { const at = path.join(ROOT, v.ours); return v.cut ? Export.cutFonts(readFileSync(at, "utf8"), v.cut) : readFileSync(at); }
  return name.endsWith(".svg") ? Draw.svg(v) : png(Draw.pixels(v, name.includes("images/people/") ? .8 : 1)); // as personagens vêem-se mais pequenas do que foram desenhadas
}
export function write(target, files, beside, missing = f => { throw new Error(f); }) {
  for (const [name, v] of Object.entries(files)) { const to = path.join(target, name); mkdirSync(path.dirname(to), { recursive: true }); if (!v.media) { writeFileSync(to, content(name, v)); continue; } const from = path.resolve(beside, v.media); if (!existsSync(from)) missing(from); if (from !== to) copyFileSync(from, to); }
}
