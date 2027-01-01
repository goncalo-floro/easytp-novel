window.STORY = {
  "name": "{{nome}}",
  "language": "pt",
  "description": "Um verão, uma carta que não diz de quem é, e três dias para descobrir.",
  "look": { "font":"newsreader","box":"#1d2340","accent":"#ffb95e","title":"praia","cast":["rui","ana"] },
  "player": { "name":"Alex","ask":"Como te chamas?" },
  "stats": {
    "ana": {
      "name": "Amizade",
      "of": "ana",
      "start": 2,
      "max": 10,
      "color": "#e2607a",
      "levels": [
        { "from":0,"name":"Magoada","face":"sad" },
        { "from":2,"name":"Curiosa","face":"calm" },
        { "from":5,"name":"Cúmplice","face":"happy","text":"Conta-te tudo." }
      ]
    },
    "rui": {
      "name": "À-vontade",
      "of": "rui",
      "start": 0,
      "max": 10,
      "color": "#4a9c8f",
      "levels": [{"from":0,"name":"Fechado","face":"shy"},{"from":3,"name":"Mais solto","face":"happy","add":{"coragem":1}}]
    },
    "coragem": {
      "name": "Coragem",
      "start": 0,
      "max": 5,
      "color": "#f0a93c",
      "levels": [{"from":0,"name":"Na sombra"},{"from":2,"name":"Passo em frente"}]
    }
  },
  "characters": {
    "ana": {
      "name": "Ana",
      "color": "#c2415b",
      "look": { "skin":"#f4cdb0","hair":"#7a4a2c","eyes":"#4f8a5c","cut":"tail","top":"overalls","color":"#4a78b8","under":"#f6e3d3","extras":["freckles"] },
      "faces": {
        "calm": { "mood":"calm","name":"Normal" },
        "happy": { "mood":"happy","name":"Contente" },
        "laugh": { "mood":"laugh","name":"A rir" },
        "sad": { "mood":"sad","name":"Triste" },
        "surprised": { "mood":"surprised","name":"Surpreendida" },
        "shy": { "mood":"shy","name":"Envergonhada" },
        "worried": { "mood":"worried","name":"Preocupada" }
      }
    },
    "rui": {
      "name": "Rui",
      "color": "#2f7f74",
      "look": { "skin":"#c98d66","hair":"#2b2230","eyes":"#7a4a2c","cut":"spiky","top":"shirt","color":"#4a9c8f","extras":["glasses"] },
      "faces": {
        "shy": { "mood":"shy","name":"Envergonhada" },
        "happy": { "mood":"happy","name":"Contente" },
        "calm": { "mood":"calm","name":"Normal" },
        "surprised": { "mood":"surprised","name":"Surpreendida" },
        "smirk": { "mood":"smirk","name":"Matreira" }
      }
    },
    "avo": {
      "name": "Avó Lena",
      "color": "#8a5aa8",
      "look": { "skin":"#fbe0cf","hair":"#8b8f9c","eyes":"#4a7a9c","cut":"bun","top":"sweater","color":"#8a5aa8","extras":["earrings","glasses"] },
      "faces": { "happy":{"mood":"happy","name":"Contente"},"smirk":{"mood":"smirk","name":"Matreira"},"serious":{"mood":"serious","name":"Séria"} }
    }
  },
  "places": {
    "estacao": { "name":"Estação","scene":"station","time":"day" },
    "cafe": { "name":"Café da avó","scene":"cafe","time":"day" },
    "praia": { "name":"Praia","scene":"beach","time":"dusk" },
    "biblioteca": { "name":"Biblioteca","scene":"library","time":"dusk" },
    "terraco": { "name":"Terraço","scene":"rooftop","time":"night" },
    "quarto": { "name":"O teu quarto","scene":"bedroom","time":"night" }
  },
  "flags": { "carta":"a carta","letra":"saber de quem é a letra" },
  "chapters": [
    {
      "id": "chegada",
      "title": "Chegada",
      "text": "Primeiro dia",
      "scenes": ["estacao","cafe","guardada"]
    },
    {
      "id": "pistas",
      "title": "Pistas",
      "text": "Segundo dia",
      "scenes": ["praia","musica","biblioteca","letra","noite"]
    },
    {
      "id": "ultimo",
      "title": "Antes do comboio",
      "text": "Último dia",
      "scenes": ["terraco","gaveta","partida"]
    }
  ],
  "scenes": {
    "estacao": {
      "title": "A estação",
      "place": "estacao",
      "steps": [
        { "text":"O comboio deixa-te na vila da tua avó às onze em ponto. Cheira a sal e a pão quente." },
        { "who":"ana","face":"laugh","at":"left","text":"{player}! Cresceste. Ou fui eu que encolhi?" },
        { "text":"A Ana. Três verões sem a ver, e continua a falar antes de pensar." }
      ],
      "choices": [
        {
          "text": "Dar-lhe um abraço",
          "add": { "ana":2 },
          "to": "cafe",
          "steps": [{"who":"ana","face":"happy","text":"Pronto, pronto. Também tive saudades."}]
        },
        {
          "text": "Acenar de longe",
          "to": "cafe",
          "steps": [{"who":"ana","face":"worried","text":"Ah. Um aceno. Muito bem."}]
        }
      ]
    },
    "cafe": {
      "title": "Um envelope na mesa",
      "place": "cafe",
      "steps": [
        { "who":"avo","face":"happy","at":"right","text":"Senta-te, que já te trago o leite-creme." },
        { "hide":"avo" },
        { "text":"Debaixo do açucareiro há um envelope. Lá dentro, uma frase: *“Este verão, não me deixes ficar calada.”* Não está assinada." },
        { "show":"ana","at":"left" }
      ],
      "choices": [
        {
          "text": "Mostrar a carta à Ana",
          "flag": "carta",
          "add": { "ana":2 },
          "to": "guardada",
          "steps": [{"who":"ana","face":"surprised","text":"Uma carta a sério? Em papel? Temos de descobrir de quem é."}]
        },
        { "text":"Guardar a carta sem dizer nada","flag":"carta","add":{"ana":-1,"coragem":-1},"to":"guardada" },
        { "text":"Deixá-la onde estava","to":"praia" }
      ]
    },
    "guardada": {
      "title": "A carta no bolso",
      "place": "quarto",
      "steps": [{"text":"À noite relês a frase até a saberes de cor. A letra inclina-se para a esquerda."}],
      "next": "praia"
    },
    "praia": {
      "title": "O Rui e a guitarra",
      "place": "praia",
      "steps": [
        { "show":"rui","at":"right" },
        { "text":"Ao fim da tarde há alguém a tocar na praia. Pára mal te vê." },
        { "who":"rui","text":"Não era para ninguém ouvir." }
      ],
      "choices": [
        { "text":"“Toca outra vez?”","add":{"rui":3},"to":"musica" },
        {
          "text": "Perguntar-lhe pela carta",
          "if": "has carta",
          "add": { "coragem":1,"rui":1 },
          "to": "biblioteca",
          "steps": [{"who":"rui","face":"surprised","text":"Não é minha. Mas conheço essa letra. Já a vi nas fichas da biblioteca."}]
        },
        { "text":"Pedir desculpa e ir embora","to":"noite" }
      ]
    },
    "musica": {
      "title": "A música sem fim",
      "place": "praia",
      "steps": [
        { "who":"rui","face":"happy","at":"right","text":"Falta-lhe o fim. Nunca sei como acabar as coisas." },
        { "text":"Ficam até a maré vos chegar aos pés." },
        { "if":"has carta","who":"rui","face":"calm","text":"Essa carta que tens no bolso... vê a letra das fichas da biblioteca." }
      ],
      "next": [{"if":"has carta","to":"biblioteca"},{"to":"noite"}]
    },
    "biblioteca": {
      "title": "As fichas antigas",
      "place": "biblioteca",
      "steps": [{"text":"Centenas de fichas, todas escritas à mão. Uma letra inclina-se para a esquerda."}],
      "choices": [
        { "text":"Comparar letra a letra","flag":"letra","add":{"coragem":1},"to":"letra" },
        { "text":"Não querer saber assim","add":{"ana":1},"to":"noite" }
      ]
    },
    "letra": {
      "title": "Era dela",
      "place": "biblioteca",
      "steps": [{"text":"É a letra da Ana. Trabalhou aqui no inverno."},{"text":"*“Não me deixes ficar calada.”* E tu a achares que ela dizia sempre tudo."}],
      "next": "noite"
    },
    "noite": {
      "title": "Não dormir",
      "place": "quarto",
      "steps": [{"text":"Amanhã há comboio. Da janela vê-se luz no terraço da avó."}],
      "choices": [
        { "text":"Subir ao terraço","add":{"coragem":1},"to":"terraco" },
        { "text":"Abrir a gaveta da cómoda","if":["ended ana","ended rui"],"hint":"Já conheces os outros dois segredos","hidden":true,"to":"gaveta" },
        { "text":"Fechar os olhos","to":"partida" }
      ]
    },
    "terraco": {
      "title": "O terraço",
      "place": "terraco",
      "steps": [
        { "show":"ana","at":"left" },
        { "show":"rui","at":"right" },
        { "who":"ana","text":"Não conseguimos dormir. E tu?" },
        { "who":"rui","if":"rui >= 3","text":"Descobri um fim para a música. Mais ou menos." }
      ],
      "choices": [
        { "text":"Mostrar a carta à Ana: “Estou a ouvir-te.”","if":["has letra","ana >= 4"],"to":"end:ana" },
        { "text":"Pedir ao Rui que toque até ao fim","if":["rui >= 3","coragem >= 2"],"to":"end:rui" },
        { "text":"Dar as boas-noites","to":"partida" }
      ]
    },
    "gaveta": {
      "title": "A gaveta",
      "place": "quarto",
      "steps": [
        { "text":"No fundo da gaveta está um caderno teu, de há três verões. Faltam-lhe páginas." },
        { "who":"avo","face":"smirk","at":"center","text":"Demoraste. Ela copiou a tua frase, sabes? Mas a primeira carta foste tu que a escreveste." }
      ],
      "next": "end:tu"
    },
    "partida": {
      "title": "Onze em ponto",
      "place": "estacao",
      "steps": [
        { "show":"ana","at":"left" },
        { "who":"ana","if":"ana >= 5","face":"sad","text":"Para o ano voltas. Não é uma pergunta." },
        { "who":"ana","if":"ana < 5","text":"Boa viagem." }
      ],
      "next": "end:comboio"
    }
  },
  "endings": {
    "ana": {
      "title": "Em voz alta",
      "kind": "good",
      "place": "terraco",
      "text": "A Ana falou até o sol nascer. Perdeste o comboio. Nenhum dos dois se importou.",
      "hint": "Alguém está à espera que a oiças"
    },
    "rui": {
      "title": "O fim da música",
      "kind": "good",
      "place": "praia",
      "text": "O Rui tocou até ao fim. Era só ter alguém a ouvir.",
      "hint": "Há coisas que só acabam com companhia"
    },
    "comboio": {
      "title": "O comboio das onze",
      "kind": "open",
      "place": "estacao",
      "text": "A vila fica mais pequena na janela. Ainda dá tempo, para o ano.",
      "hint": "O mais fácil de todos"
    },
    "tu": {
      "title": "Foste tu",
      "kind": "secret",
      "place": "quarto",
      "text": "*“Este verão, não me deixes ficar calada.”* Três verões depois, respondeste.",
      "hint": "Só se abre a quem já ouviu os outros dois"
    }
  }
};
