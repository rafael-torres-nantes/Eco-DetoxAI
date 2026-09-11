# Project-DetoxAI

## 👨‍💻 Projeto desenvolvido por:
[Rafael Torres Nantes](https://github.com/rafael-torres-nantes)

## Índice

* [📚 Contextualização do projeto](#-contextualização-do-projeto)
* [🛠️ Tecnologias/Ferramentas utilizadas](#%EF%B8%8F-tecnologiasferramentas-utilizadas)
* [🖥️ Funcionamento do sistema](#%EF%B8%8F-funcionamento-do-sistema)
* [🔀 Arquitetura da aplicação](#arquitetura-da-aplicação)
* [📁 Estrutura do projeto](#estrutura-do-projeto)
* [📌 Como executar o projeto](#como-executar-o-projeto)
* [🕵️ Dificuldades Encontradas](#%EF%B8%8F-dificuldades-encontradas)

## 📚 Contextualização do projeto

O **DetoxAI** implementa o **Protocolo 60/25/15**, um método pessoal pra disciplinar o uso de IA durante sessões de estudo/trabalho: a sessão é dividida em 3 blocos com nível de permissão de IA diferente — **Bloco A** (tentativa autônoma, IA proibida), **Bloco B** (auditoria socrática, IA restrita) e **Bloco C** (uso irrestrito). Os padrões de 30/15/9 minutos vêm das frações 50/25/15% de uma sessão de referência de 60 minutos, mas cada bloco agora roda como um temporizador independente com duração própria editável — o relógio circular mostra o progresso do bloco ativo e força a passagem pela tentativa autônoma antes de liberar a IA. A fundamentação formal do protocolo (frações de tempo, matriz de permissões, racional de dopamina/recompensa variável e métricas de aderência) está documentada em `files/latex.tex`.

## 🛠️ Tecnologias/Ferramentas utilizadas

[<img src="https://img.shields.io/badge/HTML5-E34F26?logo=html5&logoColor=white">](https://developer.mozilla.org/docs/Web/HTML)
[<img src="https://img.shields.io/badge/CSS3-1572B6?logo=css3&logoColor=white">](https://developer.mozilla.org/docs/Web/CSS)
[<img src="https://img.shields.io/badge/JavaScript-F7DF1E?logo=javascript&logoColor=black">](https://developer.mozilla.org/docs/Web/JavaScript)
[<img src="https://img.shields.io/badge/LaTeX-008080?logo=latex&logoColor=white">](https://www.latex-project.org/)

## 🖥️ Funcionamento do sistema

Frontend estático, sem build nem dependência externa — HTML/CSS/JS puro:

* **`frontend/clock.html`**: estrutura da página — 3 abas (A/B/C), anel SVG único de progresso, campo de duração do bloco ativo e os controles de Começar/Pausar/Reiniciar.
* **`frontend/assets/js/counter.js`**: máquina de estado do timer — mantém um estado independente por bloco (`estado_blocos`, minutos + segundos restantes), persiste duração customizada em `localStorage`, desenha o anel de progresso do bloco ativo, atualiza a contagem regressiva a cada segundo e sincroniza o tempo restante de cada bloco nas 3 abas.
* **`frontend/assets/js/utils.js`**: funções puras de apoio — formatação de tempo (`format_tempo`) e trigonometria do anel SVG (`ponto_no_circulo`, `descrever_arco`).
* **`frontend/assets/css/style.css`**: paleta de cores dos 3 blocos (reaproveitada nas abas, no anel e no destaque do bloco ativo), layout responsivo e os estados visuais de aba ativa/concluída.
* **`files/latex.tex`**: documento LaTeX com a fundamentação formal do protocolo — modelo em frações de T, definição dos blocos A/B/C/R, matriz de permissões, racional de dopamina/recompensa variável, métricas de aderência e regra de espaçamento entre sessões.

## 🔀 Arquitetura da aplicação

Sem servidor: o navegador carrega `clock.html`, que importa `utils.js` e depois `counter.js`. No boot, `counter.js` lê durações salvas em `localStorage` (chave `detoxai_duracoes_blocos`) ou aplica os padrões de 30/15/9 minutos por bloco, monta o estado de cada bloco em memória e renderiza o Bloco A como ativo. Daí em diante o estado em memória é a única fonte de verdade: clicar numa aba pausa o timer do bloco anterior e troca o bloco ativo; editar a duração ou clicar "usar padrão" reescreve o estado do bloco atual e persiste no `localStorage`; o `setInterval` de 1 segundo decrementa o bloco ativo, redesenha o anel via `descrever_arco` e atualiza o tempo restante nas 3 abas.

## 📁 Estrutura do projeto

```
.
├── files/
│   └── latex.tex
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

- **Troca de duração apagava o progresso da sessão:** no design anterior, com presets globais de 30–240 min aplicados a uma sessão única, trocar a duração no meio do timer resetava tudo sem aviso. Resolvido reestruturando os 3 blocos como temporizadores independentes (`estado_blocos`) — cada aba guarda seu próprio tempo restante, e trocar de bloco só pausa o anterior, nunca descarta o progresso dele.
- **CSS ficou órfão depois da reescrita da interface:** ao migrar dos presets fixos para as abas A/B/C com duração editável, o HTML e o JS foram reescritos primeiro e o CSS ficou apontando pra classes que não existiam mais (`.presets`, `.arco-a/b/c`, `.legenda`), quebrando o layout visualmente. Resolvido remapeando cada classe nova (`.aba`, `.anel-progresso`, `.duracao`) reaproveitando os mesmos tokens de cor dos blocos, sem introduzir paleta nova.
