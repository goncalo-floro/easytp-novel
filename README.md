# Novela

Uma ferramenta para o [Easy Templates](https://github.com/goncalo-floro/easy_templates) que faz visual novels: personagens com expressões, escolhas que contam, stats que mudam quem está à tua frente, e vários finais. Escreves a história e joga-se logo.

### [▶ Abrir a Novela](https://goncalo-floro.github.io/easytp-novel/) · [Instalar no Claude](https://claude.ai/customize/plugins/id/d8079d1e-c0a3-44eb-84f6-733afae31953%40anthropic-plugin-directory?via=directory)

![A história em pastas à esquerda, o palco ao meio com três escolhas, e o que a escolha muda à direita](demo/interface.png)

## O que traz

- **A história em pastas.** Cada capítulo é uma pasta, cada escolha abre outra com o que só lá se alcança, e os finais são carimbos. Um cadeado mostra o que é preciso para entrar.
- **Stats feitas por ti.** Podem ser de uma personagem. Cada nível diz que cara ela faz, se deixa de aparecer, e o que se ganha ao lá chegar. Vês o que muda cada uma e o que ela abre.
- **Objetos e segredos**, cenas por onde se passou e finais já vistos também trancam e abrem escolhas, cenas, capítulos e finais.
- **Personagens desenhadas** com 12 expressões, cabelo, roupa e cores à escolha, e 11 cenários de dia, ao pôr do sol e à noite. Ou as tuas imagens.
- **Tudo muda:** letras, caixa das falas, cores, ecrã do título, música e sons teus. Nada toca por omissão.
- **A partir de um desenho.** Um esquema num papel, com caixas e linhas, passa a cenas, escolhas e finais já ligados.
- **Diz se falta alguma coisa.** A cada mudança, a história é jogada por todos os caminhos: avisa se algum não tem saída, e mostra como se chega a cada final.

![O jogo: o título, uma fala, as escolhas e uma escolha trancada](demo/jogo.jpg)

## O que sai

- **Browser, telemóvel e Windows:** uma pasta que abre com dois cliques e vem pronta para o GitHub Pages. Grava, volta atrás, tem histórico, leitura automática e galeria de finais.
- **Ren'Py 8:** um projeto com um ficheiro por capítulo, para continuares lá ou fazeres programas para Windows, Mac, Linux e Android.
- **ink:** a história para usar no Unity, no Godot ou no Unreal.
- **Guião e falas:** um texto para ler e uma tabela para dobrar ou traduzir.

## Usar

```bash
easytp install novel
easytp novel                          # abre a interface
easytp help novel                     # os comandos todos
```

Ou sem a app:

```bash
npx github:goncalo-floro/easytp-novel example letter > story.json
npx github:goncalo-floro/easytp-novel new story.json
npx github:goncalo-floro/easytp-novel draw esquema.jpg story.json
```

Para a mostrares, o Exportar também leva imagens para a [Montra](https://github.com/goncalo-floro/easytp-showcase), que faz as capas, o vídeo e os textos. No terminal, `easytp showcase all story.json` faz também um vídeo da história a ler-se sozinha e um site com ela lá dentro.

## Para uma IA

Um ficheiro curto descreve a história toda. Está no [GUIDE.md](GUIDE.md) e no [FORMAT.md](FORMAT.md), e um comando diz o que está mal e como se chega a cada final, sem ser preciso jogar.

<details>
<summary>Para quem mexe na ferramenta</summary>

- `ui/story.js` são as regras, `ui/core.js` confirma a história e arruma-a em pastas, `ui/people.js` e `ui/places.js` desenham, `ui/play.js` é o ecrã do jogo. A interface está em `tree.js`, `scene.js`, `panels.js` e `app.js`.
- `ui/renpy.js` e `ui/ink.js` escrevem os outros formatos. O que mudar nas regras muda também lá: `node tests/renpy.mjs` e `node tests/ink.mjs` jogam os mesmos jogos dos dois lados e comparam.
- `node making/build.mjs` copia para `bases/` e `extras/` o que vem de `ui/`. `node making/lang.mjs` confirma as traduções. `node making/tests.mjs` traz os testes da ferramenta [Testes](https://github.com/goncalo-floro/easytp-tests).
- `ui/drawn.js` acha as caixas e as linhas de um esquema. Quem lê as letras vem do [Rabisco](https://github.com/goncalo-floro/easytp-scribble), com `node making/drawing.mjs`.
- `node tests/command.mjs` testa o comando, e `sh tests/own.sh` a interface.

</details>

## Licença

[MIT](LICENSE). As letras têm licenças próprias, em [ui/fonts/LICENCES.txt](ui/fonts/LICENCES.txt).
