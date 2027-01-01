// {{nome}}
VAR player = ""
VAR e_fim = false // põe a true nos jogos seguintes, se já foi visto

-> inicio

=== inicio ===
# chapter: c1 # place: inicio
Era uma vez...
Ana: Olá! Escreve aqui o que eu digo. # show: ana happy 50 # who: ana
-> end_fim

=== end_fim ===
~ e_fim = true
Fim # ending: fim
-> END
