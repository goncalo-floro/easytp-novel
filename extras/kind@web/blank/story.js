window.STORY = {
  "name": "{{nome}}",
  "language": "pt",
  "look": { "font":"newsreader","box":"#1b1530","accent":"#ffb95e" },
  "stats": {},
  "characters": {
    "ana": {
      "name": "Ana",
      "color": "#c2415b",
      "look": { "skin":"#f4cdb0","hair":"#4a3126","cut":"bob","top":"hoodie","color":"#d9694f" },
      "faces": { "calm":{"mood":"calm","name":"Normal"},"happy":{"mood":"happy","name":"Alegria"},"sad":{"mood":"sad","name":"Tristeza"} }
    }
  },
  "places": { "inicio":{"name":"Rua","scene":"street","time":"day"} },
  "chapters": [
    {
      "id": "c1",
      "title": "O começo",
      "scenes": ["inicio"]
    }
  ],
  "scenes": {
    "inicio": {
      "title": "Primeira cena",
      "place": "inicio",
      "steps": [{"text":"Era uma vez..."},{"who":"ana","face":"happy","at":"center","text":"Olá! Escreve aqui o que eu digo."}],
      "next": "end:fim"
    }
  },
  "endings": { "fim":{"title":"Fim","kind":"good"} }
};
