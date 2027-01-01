// Põe em bases/ e em extras/ o que se calcula a partir de ui/. Uso: node making/build.mjs
import { copyFileSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
for (const f of ['story', 'core', 'draw', 'people', 'places', 'play', 'examples', 'renpy', 'ink', 'export']) await import(`../ui/${f}.js`);
const { write } = await import('../cli/files.mjs');

const root = fileURLToPath(new URL('..', import.meta.url)), put = (file, data) => { const at = path.join(root, file); mkdirSync(path.dirname(at), { recursive: true }); writeFileSync(at, data); };
copyFileSync(path.join(root, 'ui/story.js'), path.join(root, 'bases/web/rules.js')); copyFileSync(path.join(root, 'ui/play.js'), path.join(root, 'bases/web/play.js'));
const licences = readFileSync(path.join(root, 'ui/fonts/LICENCES.txt')); put('bases/web/fonts/LICENCES.txt', licences); put('bases/renpy/game/fonts/LICENCES.txt', licences);
mkdirSync(path.join(root, 'extras/tests@web/web-tests'), { recursive: true }); copyFileSync(path.join(root, 'ui/reader.js'), path.join(root, 'extras/tests@web/web-tests/reader.js'));
for (const base of Export.BASES) for (const [file, data] of Object.entries(Export.docs(base, '{{nome}}', pt => pt, base === 'web'))) put(`bases/${base}/${file}`, data);
// Os exemplos, para quem cria sem abrir a interface
for (const base of Export.BASES) {
    rmSync(path.join(root, `extras/kind@${base}`), { recursive: true, force: true });
    for (const kind of Object.keys(Examples.KINDS)) {
        const files = Export.build({ ...Examples.make(kind, 'pt'), name: '{{nome}}' }, base), options = 'game/options.rpy';
        if (files[options]) files[options] = files[options].replace(/(build\.name|save_directory) = ".*"/g, '$1 = "{{slug}}"'); // estes dois não podem ter espaços
        write(path.join(root, `extras/kind@${base}/${kind}`), files, root);
    }
}
