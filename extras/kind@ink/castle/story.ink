// {{nome}}
VAR player = ""
VAR s_coragem = 1
VAR s_iris = 1
VAR f_livro = false
VAR f_chave = false
VAR e_sono = false // põe a true nos jogos seguintes, se já foi visto
VAR e_manha = false // põe a true nos jogos seguintes, se já foi visto
VAR e_noite = false // põe a true nos jogos seguintes, se já foi visto

-> salao

=== function add_coragem(n) ===
~ s_coragem = s_coragem + n
{ s_coragem < 0:
    ~ s_coragem = 0
}
{ s_coragem > 5:
    ~ s_coragem = 5
}

=== function add_iris(n) ===
~ s_iris = s_iris + n
{ s_iris < 0:
    ~ s_iris = 0
}
{ s_iris > 5:
    ~ s_iris = 5
}

=== salao ===
# chapter: noite # place: salao
O relógio do castelo bate a décima primeira badalada. A décima segunda não chega.
Íris: A rainha desapareceu. E tu és a única pessoa acordada. # show: iris worried 22 # who: iris
Íris: Sabes ler mapas, ou só sabes fazer perguntas? # show: iris serious # who: iris
+ [“As duas coisas. Vamos.”]
    ~ add_coragem(1)
    ~ add_iris(1)
    -> guarda
+ [“Quem és tu, afinal?”]
    Íris: A maga do castelo. Ou o que sobra dela. # show: iris surprised # who: iris
    -> livros

=== guarda ===
# chapter: noite # place: salao
# show: guarda sleepy 50
O guarda ressona em pé. A chave do portão brilha-lhe no cinto.
+ [Tirar a chave devagarinho]
    ~ add_coragem(1)
    ~ f_chave = true
    -> floresta
+ { f_livro } [Acordá-lo com o feitiço]
    ~ add_iris(1)
    ~ add_coragem(1)
    ~ f_chave = true
    Guarda: Minha senhora! A rainha foi para a floresta. Levem a chave! # show: guarda surprised # who: guarda
    -> floresta
+ [Esperar que amanheça]
    -> end_sono

=== livros ===
# chapter: noite # place: biblioteca
Íris: Alguém leu este feitiço hoje. Ainda está quente. # show: iris 78 # who: iris
+ [Aprender o feitiço]
    ~ add_iris(2)
    ~ f_livro = true
    Íris: À primeira? Tens jeito para isto. # show: iris happy # who: iris
    -> guarda
+ [Fechar o livro e fugir dali]
    ~ add_coragem(-1)
    -> guarda

=== floresta ===
# chapter: fora # place: floresta
Íris: Está ali uma luz. Pode ser ela. Pode ser outra coisa. # show: iris worried 22 # who: iris
+ { s_coragem >= 3 } [Ir à frente]
    ~ add_iris(1)
    -> rainha
+ { s_iris >= 3 } [Dar a mão à Íris e ir com ela]
    ~ add_coragem(1)
    -> rainha
+ [Voltar para trás]
    -> end_sono

=== rainha ===
# chapter: fora # place: floresta
A rainha está sentada numa pedra, com o ponteiro do relógio na mão.
“Só queria que esta noite durasse mais um bocadinho”, diz ela.
+ [Pedir-lhe que volte]
    -> end_manha
+ { s_iris >= 3 and f_livro } [Sentar-te ao lado dela]
    -> end_noite

=== end_sono ===
~ e_sono = true
O castelo adormecido # ending: sono # place: salao
A manhã nunca chegou. Ninguém deu por isso.
-> END

=== end_manha ===
~ e_manha = true
A décima segunda badalada # ending: manha # place: manha
O relógio bate. O sol entra pelas janelas, e a Íris ri-se pela primeira vez.
-> END

=== end_noite ===
~ e_noite = true
Mais um bocadinho # ending: noite # place: floresta
Ficaram as três a ver as estrelas. A manhã soube esperar.
-> END
