# Capítulo 1: Chegada

# A estação
label scene_estacao:
    $ enter("estacao")
    scene bg estacao with dissolve
    "O comboio deixa-te na vila da tua avó às onze em ponto. Cheira a sal e a pão quente."
    $ appear("ana", face="laugh", at=22)
    with dissolve
    ana "[player]! Cresceste. Ou fui eu que encolhi?"
    "A Ana. Três verões sem a ver, e continua a falar antes de pensar."
    menu:
        "Dar-lhe um abraço":
            $ add(ana=2)
            $ appear("ana", face="happy")
            with move
            ana "Pronto, pronto. Também tive saudades."
            jump scene_cafe
        "Acenar de longe":
            $ appear("ana", face="worried")
            with move
            ana "Ah. Um aceno. Muito bem."
            jump scene_cafe

# Um envelope na mesa
label scene_cafe:
    $ enter("cafe")
    scene bg cafe with dissolve
    show avo happy at spot(78)
    with dissolve
    avo "Senta-te, que já te trago o leite-creme."
    hide avo with dissolve
    "Debaixo do açucareiro há um envelope. Lá dentro, uma frase: {i}“Este verão, não me deixes ficar calada.”{/i} Não está assinada."
    $ appear("ana", at=22)
    with dissolve
    menu:
        "Mostrar a carta à Ana":
            $ add(ana=2, flag="carta")
            $ appear("ana", face="surprised")
            with move
            ana "Uma carta a sério? Em papel? Temos de descobrir de quem é."
            jump scene_guardada
        "Guardar a carta sem dizer nada":
            $ add(ana=-1, coragem=-1, flag="carta")
            jump scene_guardada
        "Deixá-la onde estava":
            jump scene_praia

# A carta no bolso
label scene_guardada:
    $ enter("guardada")
    scene bg quarto with dissolve
    "À noite relês a frase até a saberes de cor. A letra inclina-se para a esquerda."
    jump scene_praia
