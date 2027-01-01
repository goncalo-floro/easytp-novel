// {{nome}}
VAR player = "Alex"
VAR s_ana = 2
VAR s_rui = 0
VAR s_coragem = 0
VAR f_carta = false
VAR f_letra = false
VAR e_ana = false // põe a true nos jogos seguintes, se já foi visto
VAR e_rui = false // põe a true nos jogos seguintes, se já foi visto
VAR e_comboio = false // põe a true nos jogos seguintes, se já foi visto
VAR e_tu = false // põe a true nos jogos seguintes, se já foi visto
VAR l_rui_1 = false

-> estacao

=== function add_ana(n) ===
~ s_ana = s_ana + n
{ s_ana < 0:
    ~ s_ana = 0
}
{ s_ana > 10:
    ~ s_ana = 10
}

=== function add_rui(n) ===
~ s_rui = s_rui + n
{ s_rui < 0:
    ~ s_rui = 0
}
{ s_rui > 10:
    ~ s_rui = 10
}
{ not l_rui_1 and s_rui >= 3:
    ~ l_rui_1 = true
    ~ add_coragem(1)
}

=== function add_coragem(n) ===
~ s_coragem = s_coragem + n
{ s_coragem < 0:
    ~ s_coragem = 0
}
{ s_coragem > 5:
    ~ s_coragem = 5
}

=== estacao ===
# chapter: chegada # place: estacao
O comboio deixa-te na vila da tua avó às onze em ponto. Cheira a sal e a pão quente.
Ana: {player}! Cresceste. Ou fui eu que encolhi? # show: ana laugh 22 # who: ana
A Ana. Três verões sem a ver, e continua a falar antes de pensar.
+ [Dar-lhe um abraço]
    ~ add_ana(2)
    Ana: Pronto, pronto. Também tive saudades. # show: ana happy # who: ana
    -> cafe
+ [Acenar de longe]
    Ana: Ah. Um aceno. Muito bem. # show: ana worried # who: ana
    -> cafe

=== cafe ===
# chapter: chegada # place: cafe
Avó Lena: Senta-te, que já te trago o leite-creme. # show: avo happy 78 # who: avo
# hide: avo
Debaixo do açucareiro há um envelope. Lá dentro, uma frase: <i>“Este verão, não me deixes ficar calada.”</i> Não está assinada.
# show: ana 22
+ [Mostrar a carta à Ana]
    ~ add_ana(2)
    ~ f_carta = true
    Ana: Uma carta a sério? Em papel? Temos de descobrir de quem é. # show: ana surprised # who: ana
    -> guardada
+ [Guardar a carta sem dizer nada]
    ~ add_ana(-1)
    ~ add_coragem(-1)
    ~ f_carta = true
    -> guardada
+ [Deixá-la onde estava]
    -> praia

=== guardada ===
# chapter: chegada # place: quarto
À noite relês a frase até a saberes de cor. A letra inclina-se para a esquerda.
-> praia

=== praia ===
# chapter: pistas # place: praia
# show: rui 78
Ao fim da tarde há alguém a tocar na praia. Pára mal te vê.
Rui: Não era para ninguém ouvir. # who: rui
+ [“Toca outra vez?”]
    ~ add_rui(3)
    -> musica
+ { f_carta } [Perguntar-lhe pela carta]
    ~ add_coragem(1)
    ~ add_rui(1)
    Rui: Não é minha. Mas conheço essa letra. Já a vi nas fichas da biblioteca. # show: rui surprised # who: rui
    -> biblioteca
+ [Pedir desculpa e ir embora]
    -> noite

=== musica ===
# chapter: pistas # place: praia
Rui: Falta-lhe o fim. Nunca sei como acabar as coisas. # show: rui happy 78 # who: rui
Ficam até a maré vos chegar aos pés.
{ f_carta:
    Rui: Essa carta que tens no bolso... vê a letra das fichas da biblioteca. # show: rui calm # who: rui
}
{ f_carta: -> biblioteca }
-> noite

=== biblioteca ===
# chapter: pistas # place: biblioteca
Centenas de fichas, todas escritas à mão. Uma letra inclina-se para a esquerda.
+ [Comparar letra a letra]
    ~ add_coragem(1)
    ~ f_letra = true
    -> letra
+ [Não querer saber assim]
    ~ add_ana(1)
    -> noite

=== letra ===
# chapter: pistas # place: biblioteca
É a letra da Ana. Trabalhou aqui no inverno.
<i>“Não me deixes ficar calada.”</i> E tu a achares que ela dizia sempre tudo.
-> noite

=== noite ===
# chapter: pistas # place: quarto
Amanhã há comboio. Da janela vê-se luz no terraço da avó.
+ [Subir ao terraço]
    ~ add_coragem(1)
    -> terraco
+ { e_ana and e_rui } [Abrir a gaveta da cómoda]
    -> gaveta
+ [Fechar os olhos]
    -> partida

=== terraco ===
# chapter: ultimo # place: terraco
# show: ana 22
# show: rui 78
Ana: Não conseguimos dormir. E tu? # who: ana
{ s_rui >= 3:
    Rui: Descobri um fim para a música. Mais ou menos. # who: rui
}
+ { f_letra and s_ana >= 4 } [Mostrar a carta à Ana: “Estou a ouvir-te.”]
    -> end_ana
+ { s_rui >= 3 and s_coragem >= 2 } [Pedir ao Rui que toque até ao fim]
    -> end_rui
+ [Dar as boas-noites]
    -> partida

=== gaveta ===
# chapter: ultimo # place: quarto
No fundo da gaveta está um caderno teu, de há três verões. Faltam-lhe páginas.
Avó Lena: Demoraste. Ela copiou a tua frase, sabes? Mas a primeira carta foste tu que a escreveste. # show: avo smirk 50 # who: avo
-> end_tu

=== partida ===
# chapter: ultimo # place: estacao
# show: ana 22
{ s_ana >= 5:
    Ana: Para o ano voltas. Não é uma pergunta. # show: ana sad # who: ana
}
{ s_ana < 5:
    Ana: Boa viagem. # who: ana
}
-> end_comboio

=== end_ana ===
~ e_ana = true
Em voz alta # ending: ana # place: terraco
A Ana falou até o sol nascer. Perdeste o comboio. Nenhum dos dois se importou.
-> END

=== end_rui ===
~ e_rui = true
O fim da música # ending: rui # place: praia
O Rui tocou até ao fim. Era só ter alguém a ouvir.
-> END

=== end_comboio ===
~ e_comboio = true
O comboio das onze # ending: comboio # place: estacao
A vila fica mais pequena na janela. Ainda dá tempo, para o ano.
-> END

=== end_tu ===
~ e_tu = true
Foste tu # ending: tu # place: quarto
<i>“Este verão, não me deixes ficar calada.”</i> Três verões depois, respondeste.
-> END
