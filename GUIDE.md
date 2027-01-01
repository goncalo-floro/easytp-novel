# Fazer uma visual novel a partir de uma descrição

Escreve um `story.json` com as personagens, as cenas, as escolhas e os finais. O resto (ecrã, menus, gravar, voltar atrás, histórico, galeria de finais, telemóvel, desenhos) já vem feito.

```bash
node novel.mjs check   story.json                      # diz o que está mal, e como se chega a cada final
node novel.mjs tree    story.json                      # a história em pastas, com o que está trancado
node novel.mjs new     story.json [pasta] --base web   # web, renpy, ink ou script
node novel.mjs update  "pasta/A minha história"        # depois de mudar o story.js (ou o story.json) do projeto
node novel.mjs draw    esquema.jpg story.json          # um esquema em papel passa a história, por escrever
node novel.mjs example letter                          # uma história inteira: letter, castle ou blank
```

O `new` cria uma pasta com o nome da história. O `check` joga todos os caminhos: diz se algum fica sem saída, que cenas e escolhas nunca se alcançam, e um caminho até cada final. Não é preciso jogar para confirmar.

## Como escrever

1. Decide os finais primeiro, e que stats ou objetos os distinguem. Dois a quatro chegam para começar.
2. Divide em capítulos de duas a cinco cenas. Uma cena tem três a dez falas e acaba em escolhas, ou segue para outra.
3. Cada escolha deve mudar alguma coisa: uma stat, um objeto, ou o sítio aonde leva.
4. Dá a cada personagem as expressões que as falas usam, e níveis nas stats, para a cara dela mudar sozinha.
5. Usa `hidden` só para segredos. Uma escolha trancada que se vê, com o que falta, dá vontade de jogar outra vez.

## De um esquema em papel

`draw` lê uma fotografia ou um desenho: cada caixa é uma cena, cada linha uma escolha, e uma caixa de onde nada sai é um final. O que estiver escrito ao lado de uma linha é o texto da escolha. Lê-se de cima para baixo, ou da esquerda para a direita: as pontas das setas não contam. Escreve o que percebeu, com um número por caixa, e `--names "2=O beco"` corrige um nome mal lido. Não abras a imagem. Falta depois escrever as falas, no lugar de "Escreve aqui o que acontece.".

O formato está a seguir, em inglês, com um exemplo.
