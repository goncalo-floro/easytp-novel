window.STORY = {
  "name": "{{nome}}",
  "language": "pt",
  "description": "O relógio parou e a rainha desapareceu. Tens até de manhã.",
  "look": { "font":"playfair","box":"#241433","accent":"#f0c04c","style":"band","title":"salao","cast":["iris"] },
  "stats": {
    "coragem": {
      "name": "Coragem",
      "start": 1,
      "max": 5,
      "color": "#f0c04c",
      "levels": [{"from":0,"name":"A tremer"},{"from":3,"name":"De cabeça erguida"}]
    },
    "iris": {
      "name": "Confiança",
      "of": "iris",
      "start": 1,
      "max": 5,
      "color": "#9a7bd6",
      "levels": [{"from":0,"name":"Desconfiada","face":"serious"},{"from":3,"name":"Do teu lado","face":"happy"}]
    }
  },
  "characters": {
    "iris": {
      "name": "Íris",
      "color": "#7f5cc4",
      "look": { "skin":"#9c6644","hair":"#2b2230","eyes":"#8a5cc4","cut":"curly","top":"coat","color":"#4a3a86","under":"#e9dff6","extras":["earrings"] },
      "faces": {
        "serious": { "mood":"serious","name":"Séria" },
        "happy": { "mood":"happy","name":"Contente" },
        "surprised": { "mood":"surprised","name":"Surpreendida" },
        "worried": { "mood":"worried","name":"Preocupada" },
        "angry": { "mood":"angry","name":"Zangada" }
      }
    },
    "guarda": {
      "name": "Guarda",
      "color": "#3f7a58",
      "size": 1.05,
      "look": { "skin":"#f4cdb0","hair":"#8b8f9c","cut":"short","top":"coat","color":"#3f5a7c","build":"broad","extras":["beard"] },
      "faces": {
        "serious": { "mood":"serious","name":"Séria" },
        "sleepy": { "mood":"sleepy","name":"Com sono" },
        "surprised": { "mood":"surprised","name":"Surpreendida" }
      }
    }
  },
  "places": {
    "salao": { "name":"Salão","scene":"castle","time":"night" },
    "biblioteca": { "name":"Biblioteca","scene":"library","time":"night" },
    "floresta": { "name":"Floresta","scene":"forest","time":"night" },
    "manha": { "name":"Salão, de manhã","scene":"castle","time":"day" }
  },
  "flags": { "chave":"a chave do guarda","livro":"o feitiço do livro" },
  "chapters": [
    {
      "id": "noite",
      "title": "O relógio parado",
      "scenes": ["salao","guarda","livros"]
    },
    {
      "id": "fora",
      "title": "Para lá dos muros",
      "if": "has chave",
      "scenes": ["floresta","rainha"]
    }
  ],
  "scenes": {
    "salao": {
      "title": "Doze badaladas",
      "place": "salao",
      "steps": [
        { "text":"O relógio do castelo bate a décima primeira badalada. A décima segunda não chega." },
        { "who":"iris","face":"worried","at":"left","text":"A rainha desapareceu. E tu és a única pessoa acordada." },
        { "who":"iris","face":"serious","text":"Sabes ler mapas, ou só sabes fazer perguntas?" }
      ],
      "choices": [
        { "text":"“As duas coisas. Vamos.”","add":{"coragem":1,"iris":1},"to":"guarda" },
        {
          "text": "“Quem és tu, afinal?”",
          "to": "livros",
          "steps": [{"who":"iris","face":"surprised","text":"A maga do castelo. Ou o que sobra dela."}]
        }
      ]
    },
    "livros": {
      "title": "O livro aberto",
      "place": "biblioteca",
      "steps": [{"who":"iris","at":"right","text":"Alguém leu este feitiço hoje. Ainda está quente."}],
      "choices": [
        {
          "text": "Aprender o feitiço",
          "flag": "livro",
          "add": { "iris":2 },
          "to": "guarda",
          "steps": [{"who":"iris","face":"happy","text":"À primeira? Tens jeito para isto."}]
        },
        { "text":"Fechar o livro e fugir dali","add":{"coragem":-1},"to":"guarda" }
      ]
    },
    "guarda": {
      "title": "O guarda a dormir",
      "place": "salao",
      "steps": [{"show":"guarda","face":"sleepy","at":"center"},{"text":"O guarda ressona em pé. A chave do portão brilha-lhe no cinto."}],
      "choices": [
        { "text":"Tirar a chave devagarinho","flag":"chave","add":{"coragem":1},"to":"floresta" },
        {
          "text": "Acordá-lo com o feitiço",
          "if": "has livro",
          "flag": "chave",
          "add": { "iris":1,"coragem":1 },
          "to": "floresta",
          "steps": [{"who":"guarda","face":"surprised","text":"Minha senhora! A rainha foi para a floresta. Levem a chave!"}]
        },
        { "text":"Esperar que amanheça","to":"end:sono" }
      ]
    },
    "floresta": {
      "title": "Entre as árvores",
      "place": "floresta",
      "steps": [{"who":"iris","face":"worried","at":"left","text":"Está ali uma luz. Pode ser ela. Pode ser outra coisa."}],
      "choices": [
        { "text":"Ir à frente","if":"coragem >= 3","add":{"iris":1},"to":"rainha" },
        { "text":"Dar a mão à Íris e ir com ela","if":"iris >= 3","add":{"coragem":1},"to":"rainha" },
        { "text":"Voltar para trás","to":"end:sono" }
      ]
    },
    "rainha": {
      "title": "A rainha",
      "place": "floresta",
      "steps": [
        { "text":"A rainha está sentada numa pedra, com o ponteiro do relógio na mão." },
        { "text":"“Só queria que esta noite durasse mais um bocadinho”, diz ela." }
      ],
      "choices": [
        { "text":"Pedir-lhe que volte","to":"end:manha" },
        {
          "text": "Sentar-te ao lado dela",
          "if": ["iris >= 3","has livro"],
          "to": "end:noite",
          "hint": "A Íris tem de estar do teu lado, e o feitiço contigo"
        }
      ]
    }
  },
  "endings": {
    "sono": {
      "title": "O castelo adormecido",
      "kind": "bad",
      "place": "salao",
      "text": "A manhã nunca chegou. Ninguém deu por isso.",
      "hint": "Há noites que não se podem deixar passar"
    },
    "manha": {
      "title": "A décima segunda badalada",
      "kind": "good",
      "place": "manha",
      "text": "O relógio bate. O sol entra pelas janelas, e a Íris ri-se pela primeira vez."
    },
    "noite": {
      "title": "Mais um bocadinho",
      "kind": "secret",
      "place": "floresta",
      "text": "Ficaram as três a ver as estrelas. A manhã soube esperar.",
      "hint": "Nem toda a gente quer ser salva"
    }
  }
};
