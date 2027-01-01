# {{nome}}

- **Falas e escolhas:** um ficheiro por capítulo, em `game/`.
- **Personagens, cenários e finais:** `game/script.rpy`.
- **Stats e o que elas fazem:** `game/novel.rpy`, em `STATS`.
- **Cores, letras e menus:** `game/screens.rpy`.
- **Imagens:** troca as de `game/images/` por outras com o mesmo nome.

O `story.json` é a mesma história para a abrires outra vez na ferramenta. O que mudares no Ren'Py não passa para lá.

Nas falas usa-se o Ren'Py normal. `$ add(coragem=1, flag="carta")` muda stats e marcas. `stat.coragem >= 3`, `has("carta")`, `seen("cena")` e `ended("final")` são as condições. Numa escolha, `(locked=not (...), needs="...")` mostra-a trancada. `$ appear("ana")` mostra alguém com a expressão que as stats lhe dão. `renpy.sh . lint` diz o que está mal.
