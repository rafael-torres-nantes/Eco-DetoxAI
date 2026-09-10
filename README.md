# Project-DetoxAI

## 👨‍💻 Projeto desenvolvido por:
[Rafael Torres Nantes](https://github.com/rafael-torres-nantes)

## Índice

* [📚 Contextualização do projeto](#-contextualização-do-projeto)
* [🛠️ Tecnologias/Ferramentas utilizadas](#%EF%B8%8F-tecnologiasferramentas-utilizadas)
* [🖥️ Funcionamento do sistema](#%EF%B8%8F-funcionamento-do-sistema)
* [📁 Estrutura do projeto](#estrutura-do-projeto)
* [📌 Como executar o projeto](#como-executar-o-projeto)
* [🕵️ Dificuldades Encontradas](#%EF%B8%8F-dificuldades-encontradas)

## 📚 Contextualização do projeto

O **DetoxAI** implementa o **Protocolo 60/25/15**, um método pessoal pra disciplinar o uso de IA durante sessões de estudo/trabalho: a sessão é dividida em blocos com nível de permissão de IA diferente — **Bloco A** (tentativa autônoma, 50% do tempo, IA proibida), **Bloco B** (auditoria socrática, 25%, IA só responde com perguntas/dicas) e **Bloco C** (uso irrestrito, 15%). O relógio circular mostra visualmente essa proporção e força o usuário a passar pela tentativa autônoma antes de liberar a IA.

## 🛠️ Tecnologias/Ferramentas utilizadas

[<img src="https://img.shields.io/badge/HTML5-E34F26?logo=html5&logoColor=white">](https://developer.mozilla.org/docs/Web/HTML)
[<img src="https://img.shields.io/badge/CSS3-1572B6?logo=css3&logoColor=white">](https://developer.mozilla.org/docs/Web/CSS)
[<img src="https://img.shields.io/badge/JavaScript-F7DF1E?logo=javascript&logoColor=black">](https://developer.mozilla.org/docs/Web/JavaScript)

## 🖥️ Funcionamento do sistema

Frontend estático, sem build nem dependência externa — HTML/CSS/JS puro:

* **`frontend/clock.html`**: estrutura da página — presets de duração agrupados (curtas: 30/45/60/90 min; longas: 120/150/180/240 min), anel SVG com 3 arcos proporcionais aos blocos, e os controles de Começar/Pausar/Reiniciar.
* **`frontend/assets/js/counter.js`**: máquina de estado do timer — calcula a duração de cada bloco a partir da fração do tempo total (`FRACAO_VISIVEL`), desenha os arcos do anel, atualiza a contagem regressiva a cada segundo, e pede confirmação antes de trocar de preset com progresso em andamento.
* **`frontend/assets/js/utils.js`**: funções puras de apoio — formatação de tempo (`format_tempo`) e trigonometria do anel SVG (`ponto_no_circulo`, `descrever_arco`).
* **`frontend/assets/css/style.css`**: paleta de cores dos 3 blocos, layout responsivo do anel e dos presets, e os estados visuais de confirmação e conclusão de sessão.

## 📁 Estrutura do projeto

```
.
├── frontend/
│   ├── assets/
│   │   ├── css/
│   │   │   └── style.css
│   │   └── js/
│   │       ├── counter.js
│   │       └── utils.js
│   └── clock.html
├── .gitignore
└── README.md
```

## 📌 Como executar o projeto

1. **Clone o repositório:**
   ```bash
   git clone https://github.com/rafael-torres-nantes/Project-DetoxAI.git
   ```

2. **Abra o relógio no navegador:**
   ```bash
   cd Project-DetoxAI/frontend
   python -m http.server 8000
   ```
   Depois acesse `http://127.0.0.1:8000/clock.html`.

## 🕵️ Dificuldades Encontradas

- **Presets de duração quebrando em tela estreita:** com 8 botões numa única linha sem `flex-wrap`, os presets extremos (30 min e 240 min) ficavam parcial ou totalmente fora da viewport em telas de celular (~390px), sem scroll pra alcançá-los. Resolvido agrupando em duas fileiras ("curtas"/"longas") com `flex-wrap: wrap`.
- **Perda de progresso ao trocar de preset:** trocar a duração no meio de uma sessão resetava o timer sem aviso, descartando tempo de estudo real por um clique acidental. Resolvido com um fluxo de confirmação em dois cliques — o primeiro clique num preset diferente mostra "Confirmar?" por alguns segundos antes de efetivar a troca.
