const BLOCOS = [
  { id: 'A', nome: 'Tentativa Autônoma', permissao: 'IA proibida', minutos_padrao: 30 },
  { id: 'B', nome: 'Auditoria Socrática', permissao: 'IA socrática restrita', minutos_padrao: 15 },
  { id: 'C', nome: 'Uso Irrestrito', permissao: 'IA irrestrita', minutos_padrao: 9 },
];

const CHAVE_ARMAZENAMENTO = 'detoxai_duracoes_blocos';
const RAIO_ANEL = 85;

const elemento_tempo = document.getElementById('tempo');
const elemento_bloco_nome = document.getElementById('bloco-nome');
const elemento_permissao = document.getElementById('permissao');
const elemento_relogio = document.getElementById('relogio');
const elemento_nota_r = document.getElementById('nota-r');
const elemento_anel_progresso = document.getElementById('anel-progresso');
const elemento_duracao_input = document.getElementById('duracao-input');
const elemento_duracao_label = document.getElementById('duracao-label');
const botao_duracao_padrao = document.getElementById('duracao-padrao');
const botao_iniciar = document.getElementById('iniciar');
const botao_pausar = document.getElementById('pausar');
const botao_reiniciar = document.getElementById('reiniciar');
const abas = document.querySelectorAll('.aba');

function bloco_por_id(id) {
  return BLOCOS.find((bloco) => bloco.id === id);
}

function carregar_duracoes_salvas() {
  try {
    const bruto = localStorage.getItem(CHAVE_ARMAZENAMENTO);
    return bruto ? JSON.parse(bruto) : {};
  } catch (erro) {
    return {};
  }
}

function salvar_duracoes() {
  try {
    const duracoes = {};
    BLOCOS.forEach((bloco) => {
      duracoes[bloco.id] = estado_blocos[bloco.id].minutos;
    });
    localStorage.setItem(CHAVE_ARMAZENAMENTO, JSON.stringify(duracoes));
  } catch (erro) {
    // localStorage indisponivel (aba privada, quota cheia) — segue sem persistir
  }
}

const duracoes_salvas = carregar_duracoes_salvas();
const estado_blocos = {};
BLOCOS.forEach((bloco) => {
  const minutos = duracoes_salvas[bloco.id] || bloco.minutos_padrao;
  estado_blocos[bloco.id] = { minutos, segundos_restantes: minutos * 60 };
});

let bloco_ativo_id = 'A';
let intervalo_id = null;

function desenhar_anel_progresso() {
  const estado = estado_blocos[bloco_ativo_id];
  const duracao_total = estado.minutos * 60;
  const fracao = duracao_total > 0 ? estado.segundos_restantes / duracao_total : 0;
  const fracao_limitada = Math.max(0, Math.min(1, fracao));
  const angulo = fracao_limitada * 359.9;
  elemento_anel_progresso.setAttribute(
    'd',
    angulo > 0.1 ? descrever_arco(100, 100, RAIO_ANEL, 0, angulo) : ''
  );
}

function atualizar_abas() {
  BLOCOS.forEach((bloco) => {
    const estado = estado_blocos[bloco.id];
    const aba_tempo = document.getElementById(`aba-tempo-${bloco.id}`);
    aba_tempo.textContent = format_tempo(Math.max(0, estado.segundos_restantes));
    const aba = document.querySelector(`.aba[data-bloco="${bloco.id}"]`);
    aba.classList.toggle('concluida', estado.segundos_restantes <= 0);
  });
}

function atualizar_tela() {
  const bloco = bloco_por_id(bloco_ativo_id);
  const estado = estado_blocos[bloco_ativo_id];

  elemento_bloco_nome.textContent = `Bloco ${bloco.id} — ${bloco.nome}`;
  elemento_permissao.textContent = bloco.permissao;
  elemento_tempo.textContent = format_tempo(Math.max(0, estado.segundos_restantes));
  elemento_duracao_label.textContent = `Duração do bloco ${bloco.id}`;
  elemento_duracao_input.value = estado.minutos;
  elemento_duracao_input.disabled = intervalo_id !== null;
  elemento_relogio.classList.toggle('concluido', estado.segundos_restantes <= 0);

  desenhar_anel_progresso();
  atualizar_abas();
}

function selecionar_bloco(id) {
  if (id === bloco_ativo_id) return;
  pausar_timer();
  bloco_ativo_id = id;

  abas.forEach((aba) => {
    const selecionada = aba.dataset.bloco === id;
    aba.classList.toggle('ativa', selecionada);
    aba.setAttribute('aria-selected', String(selecionada));
  });

  elemento_relogio.classList.remove('ativo-A', 'ativo-B', 'ativo-C');
  elemento_relogio.classList.add(`ativo-${id}`);
  elemento_anel_progresso.classList.remove('cor-A', 'cor-B', 'cor-C');
  elemento_anel_progresso.classList.add(`cor-${id}`);

  atualizar_tela();
}

function contar_um_segundo() {
  const estado = estado_blocos[bloco_ativo_id];
  estado.segundos_restantes -= 1;
  if (estado.segundos_restantes <= 0) {
    estado.segundos_restantes = 0;
    atualizar_tela();
    pausar_timer();
    return;
  }
  atualizar_tela();
}

function iniciar_timer() {
  if (intervalo_id !== null) return;
  if (estado_blocos[bloco_ativo_id].segundos_restantes <= 0) return;
  intervalo_id = setInterval(contar_um_segundo, 1000);
  botao_iniciar.disabled = true;
  botao_pausar.disabled = false;
  elemento_duracao_input.disabled = true;
}

function pausar_timer() {
  clearInterval(intervalo_id);
  intervalo_id = null;
  botao_iniciar.disabled = false;
  botao_pausar.disabled = true;
  elemento_duracao_input.disabled = false;
}

function reiniciar_timer() {
  pausar_timer();
  const estado = estado_blocos[bloco_ativo_id];
  estado.segundos_restantes = estado.minutos * 60;
  atualizar_tela();
}

function aplicar_duracao(minutos_novos) {
  const minutos_validos = Math.max(1, Math.min(999, Math.round(minutos_novos) || 1));
  const bloco_editado = bloco_por_id(bloco_ativo_id);
  const fator_escala = minutos_validos / bloco_editado.minutos_padrao;

  BLOCOS.forEach((bloco) => {
    const minutos_recalculados = Math.max(1, Math.min(999, Math.round(bloco.minutos_padrao * fator_escala)));
    const estado = estado_blocos[bloco.id];
    estado.minutos = minutos_recalculados;
    estado.segundos_restantes = minutos_recalculados * 60;
  });

  salvar_duracoes();
  atualizar_tela();
}

elemento_duracao_input.addEventListener('change', () => {
  aplicar_duracao(Number(elemento_duracao_input.value));
});

botao_duracao_padrao.addEventListener('click', () => {
  aplicar_duracao(bloco_por_id(bloco_ativo_id).minutos_padrao);
});

abas.forEach((aba) => {
  aba.addEventListener('click', () => selecionar_bloco(aba.dataset.bloco));
});

botao_iniciar.addEventListener('click', iniciar_timer);
botao_pausar.addEventListener('click', pausar_timer);
botao_reiniciar.addEventListener('click', reiniciar_timer);

atualizar_tela();
