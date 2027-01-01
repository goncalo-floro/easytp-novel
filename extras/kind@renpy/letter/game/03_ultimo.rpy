# Capítulo 3: Antes do comboio

# O terraço
label scene_terraco:
    $ enter("terraco")
    scene bg terraco with dissolve
    $ appear("ana", at=22)
    with dissolve
    $ appear("rui", at=78)
    with dissolve
    ana "Não conseguimos dormir. E tu?"
    if stat.rui >= 3:
        rui "Descobri um fim para a música. Mais ou menos."
    menu:
        "Mostrar a carta à Ana: “Estou a ouvir-te.”" (locked=not (has("letra") and stat.ana >= 4), needs="Falta: saber de quem é a letra, Amizade 4 ou mais"):
            jump end_ana
        "Pedir ao Rui que toque até ao fim" (locked=not (stat.rui >= 3 and stat.coragem >= 2), needs="Falta: À-vontade 3 ou mais, Coragem 2 ou mais"):
            jump end_rui
        "Dar as boas-noites":
            jump scene_partida

# A gaveta
label scene_gaveta:
    $ enter("gaveta")
    scene bg quarto with dissolve
    "No fundo da gaveta está um caderno teu, de há três verões. Faltam-lhe páginas."
    show avo smirk at spot(50)
    with dissolve
    avo "Demoraste. Ela copiou a tua frase, sabes? Mas a primeira carta foste tu que a escreveste."
    jump end_tu

# Onze em ponto
label scene_partida:
    $ enter("partida")
    scene bg estacao with dissolve
    $ appear("ana", at=22)
    with dissolve
    if stat.ana >= 5:
        $ appear("ana", face="sad")
        with move
        ana "Para o ano voltas. Não é uma pergunta."
    if stat.ana < 5:
        ana "Boa viagem."
    jump end_comboio
