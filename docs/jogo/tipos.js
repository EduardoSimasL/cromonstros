// Gerado por "npm run tipos" a partir de https://pokeapi.co. Não edite à mão.
// forte = dano dobrado, fraco = metade, nulo = sem efeito.
export const TABELA = {
  "normal": {
    "forte": [],
    "fraco": [
      "pedra",
      "aco"
    ],
    "nulo": [
      "fantasma"
    ]
  },
  "fogo": {
    "forte": [
      "inseto",
      "aco",
      "planta",
      "gelo"
    ],
    "fraco": [
      "pedra",
      "fogo",
      "agua",
      "dragao"
    ],
    "nulo": []
  },
  "agua": {
    "forte": [
      "terra",
      "pedra",
      "fogo"
    ],
    "fraco": [
      "agua",
      "planta",
      "dragao"
    ],
    "nulo": []
  },
  "planta": {
    "forte": [
      "terra",
      "pedra",
      "agua"
    ],
    "fraco": [
      "voador",
      "veneno",
      "inseto",
      "aco",
      "fogo",
      "planta",
      "dragao"
    ],
    "nulo": []
  },
  "eletrico": {
    "forte": [
      "voador",
      "agua"
    ],
    "fraco": [
      "planta",
      "eletrico",
      "dragao"
    ],
    "nulo": [
      "terra"
    ]
  },
  "gelo": {
    "forte": [
      "voador",
      "terra",
      "planta",
      "dragao"
    ],
    "fraco": [
      "aco",
      "fogo",
      "agua",
      "gelo"
    ],
    "nulo": []
  },
  "lutador": {
    "forte": [
      "normal",
      "pedra",
      "aco",
      "gelo",
      "sombrio"
    ],
    "fraco": [
      "voador",
      "veneno",
      "inseto",
      "psiquico",
      "fada"
    ],
    "nulo": [
      "fantasma"
    ]
  },
  "veneno": {
    "forte": [
      "planta",
      "fada"
    ],
    "fraco": [
      "veneno",
      "terra",
      "pedra",
      "fantasma"
    ],
    "nulo": [
      "aco"
    ]
  },
  "terra": {
    "forte": [
      "veneno",
      "pedra",
      "aco",
      "fogo",
      "eletrico"
    ],
    "fraco": [
      "inseto",
      "planta"
    ],
    "nulo": [
      "voador"
    ]
  },
  "voador": {
    "forte": [
      "lutador",
      "inseto",
      "planta"
    ],
    "fraco": [
      "pedra",
      "aco",
      "eletrico"
    ],
    "nulo": []
  },
  "psiquico": {
    "forte": [
      "lutador",
      "veneno"
    ],
    "fraco": [
      "aco",
      "psiquico"
    ],
    "nulo": [
      "sombrio"
    ]
  },
  "inseto": {
    "forte": [
      "planta",
      "psiquico",
      "sombrio"
    ],
    "fraco": [
      "lutador",
      "voador",
      "veneno",
      "fantasma",
      "aco",
      "fogo",
      "fada"
    ],
    "nulo": []
  },
  "pedra": {
    "forte": [
      "voador",
      "inseto",
      "fogo",
      "gelo"
    ],
    "fraco": [
      "lutador",
      "terra",
      "aco"
    ],
    "nulo": []
  },
  "fantasma": {
    "forte": [
      "fantasma",
      "psiquico"
    ],
    "fraco": [
      "sombrio"
    ],
    "nulo": [
      "normal"
    ]
  },
  "dragao": {
    "forte": [
      "dragao"
    ],
    "fraco": [
      "aco"
    ],
    "nulo": [
      "fada"
    ]
  },
  "sombrio": {
    "forte": [
      "fantasma",
      "psiquico"
    ],
    "fraco": [
      "lutador",
      "sombrio",
      "fada"
    ],
    "nulo": []
  },
  "aco": {
    "forte": [
      "pedra",
      "gelo",
      "fada"
    ],
    "fraco": [
      "aco",
      "fogo",
      "agua",
      "eletrico"
    ],
    "nulo": []
  },
  "fada": {
    "forte": [
      "lutador",
      "dragao",
      "sombrio"
    ],
    "fraco": [
      "veneno",
      "aco",
      "fogo"
    ],
    "nulo": []
  }
};
