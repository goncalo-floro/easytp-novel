# Capítulo 2: Para lá dos muros

# Entre as árvores
label scene_floresta:
    $ enter("floresta")
    scene bg floresta with dissolve
    $ appear("iris", face="worried", at=22)
    with dissolve
    iris "Está ali uma luz. Pode ser ela. Pode ser outra coisa."
    menu:
        "Ir à frente" (locked=not (stat.coragem >= 3), needs="Falta: Coragem 3 ou mais"):
            $ add(iris=1)
            jump scene_rainha
        "Dar a mão à Íris e ir com ela" (locked=not (stat.iris >= 3), needs="Falta: Confiança 3 ou mais"):
            $ add(coragem=1)
            jump scene_rainha
        "Voltar para trás":
            jump end_sono

# A rainha
label scene_rainha:
    $ enter("rainha")
    scene bg floresta with dissolve
    "A rainha está sentada numa pedra, com o ponteiro do relógio na mão."
    "“Só queria que esta noite durasse mais um bocadinho”, diz ela."
    menu:
        "Pedir-lhe que volte":
            jump end_manha
        "Sentar-te ao lado dela" (hint="A Íris tem de estar do teu lado, e o feitiço contigo", locked=not (stat.iris >= 3 and has("livro"))):
            jump end_noite
