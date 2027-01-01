# Capítulo 2: Pistas

# O Rui e a guitarra
label scene_praia:
    $ enter("praia")
    scene bg praia with dissolve
    $ appear("rui", at=78)
    with dissolve
    "Ao fim da tarde há alguém a tocar na praia. Pára mal te vê."
    rui "Não era para ninguém ouvir."
    menu:
        "“Toca outra vez?”":
            $ add(rui=3)
            jump scene_musica
        "Perguntar-lhe pela carta" (locked=not (has("carta")), needs="Falta: a carta"):
            $ add(coragem=1, rui=1)
            $ appear("rui", face="surprised")
            with move
            rui "Não é minha. Mas conheço essa letra. Já a vi nas fichas da biblioteca."
            jump scene_biblioteca
        "Pedir desculpa e ir embora":
            jump scene_noite

# A música sem fim
label scene_musica:
    $ enter("musica")
    scene bg praia with dissolve
    $ appear("rui", face="happy", at=78)
    with dissolve
    rui "Falta-lhe o fim. Nunca sei como acabar as coisas."
    "Ficam até a maré vos chegar aos pés."
    if has("carta"):
        $ appear("rui", face="calm")
        with move
        rui "Essa carta que tens no bolso... vê a letra das fichas da biblioteca."
    if has("carta"):
        jump scene_biblioteca
    jump scene_noite

# As fichas antigas
label scene_biblioteca:
    $ enter("biblioteca")
    scene bg biblioteca with dissolve
    "Centenas de fichas, todas escritas à mão. Uma letra inclina-se para a esquerda."
    menu:
        "Comparar letra a letra":
            $ add(coragem=1, flag="letra")
            jump scene_letra
        "Não querer saber assim":
            $ add(ana=1)
            jump scene_noite

# Era dela
label scene_letra:
    $ enter("letra")
    scene bg biblioteca with dissolve
    "É a letra da Ana. Trabalhou aqui no inverno."
    "{i}“Não me deixes ficar calada.”{/i} E tu a achares que ela dizia sempre tudo."
    jump scene_noite

# Não dormir
label scene_noite:
    $ enter("noite")
    scene bg quarto with dissolve
    "Amanhã há comboio. Da janela vê-se luz no terraço da avó."
    menu:
        "Subir ao terraço":
            $ add(coragem=1)
            jump scene_terraco
        "Abrir a gaveta da cómoda" (hint="Já conheces os outros dois segredos") if ended("ana") and ended("rui"):
            jump scene_gaveta
        "Fechar os olhos":
            jump scene_partida
