# Capítulo 1: O relógio parado

# Doze badaladas
label scene_salao:
    $ enter("salao")
    scene bg salao with dissolve
    "O relógio do castelo bate a décima primeira badalada. A décima segunda não chega."
    $ appear("iris", face="worried", at=22)
    with dissolve
    iris "A rainha desapareceu. E tu és a única pessoa acordada."
    $ appear("iris", face="serious")
    with move
    iris "Sabes ler mapas, ou só sabes fazer perguntas?"
    menu:
        "“As duas coisas. Vamos.”":
            $ add(coragem=1, iris=1)
            jump scene_guarda
        "“Quem és tu, afinal?”":
            $ appear("iris", face="surprised")
            with move
            iris "A maga do castelo. Ou o que sobra dela."
            jump scene_livros

# O guarda a dormir
label scene_guarda:
    $ enter("guarda")
    scene bg salao with dissolve
    $ appear("guarda", face="sleepy", at=50)
    with dissolve
    "O guarda ressona em pé. A chave do portão brilha-lhe no cinto."
    menu:
        "Tirar a chave devagarinho" (locked=not (trial(lambda: has("chave"), dict(coragem=1, flag="chave"))), needs=""):
            $ add(coragem=1, flag="chave")
            jump scene_floresta
        "Acordá-lo com o feitiço" (locked=not (has("livro") and trial(lambda: has("chave"), dict(iris=1, coragem=1, flag="chave", when=lambda: has("livro")))), needs="Falta: o feitiço do livro"):
            $ add(iris=1, coragem=1, flag="chave")
            $ appear("guarda", face="surprised")
            with move
            guarda "Minha senhora! A rainha foi para a floresta. Levem a chave!"
            jump scene_floresta
        "Esperar que amanheça":
            jump end_sono

# O livro aberto
label scene_livros:
    $ enter("livros")
    scene bg biblioteca with dissolve
    $ appear("iris", at=78)
    with dissolve
    iris "Alguém leu este feitiço hoje. Ainda está quente."
    menu:
        "Aprender o feitiço":
            $ add(iris=2, flag="livro")
            $ appear("iris", face="happy")
            with move
            iris "À primeira? Tens jeito para isto."
            jump scene_guarda
        "Fechar o livro e fugir dali":
            $ add(coragem=-1)
            jump scene_guarda
