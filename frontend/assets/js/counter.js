const BLOCOS = [
  { id: 'A', nome: 'Bloco A — Tentativa Autônoma', fracao: 0.5, permissao: 'IA proibida' },
  { id: 'B', nome: 'Bloco B — Auditoria Socrática', fracao: 0.25, permissao: 'IA socrática restrita' },
  { id: 'C', nome: 'Bloco C — Uso Irrestrito', fracao: 0.15, permissao: 'IA irrestrita' },
];

const FRACAO_VISIVEL = BLOCOS.reduce((soma, bloco) => soma + bloco.fracao, 0);
const RAIO_ANEL = 85;
const JANELA_CONFIRMACAO_MS = 4000;

const elemento_tempo = document.getElementById('tempo');
const elemento_bloco_nome = document.getElementById('bloco-nome');
const elemento_permissao = document.getElementById('permissao');
const elemento_ponteiro = document.getElementById('ponteiro');
const elemento_relogio = document.getElementById('relogio');
const elemento_nota_r = document.getElementById('nota-r');
const botao_iniciar = document.getElementById('iniciar');
const botao_pausar = document.getElementById('pausar');
const botao_reiniciar = document.getElementById('reiniciar');
const botoes_preset = document.querySelectorAll('.preset');
const arcos_por_bloco = {
  A: document.getElementById('arco-a'),
  B: document.getElementById('arco-b'),
  C: document.getElementById('arco-c'),
};

let minutos_sessao = 60;
let segundos_totais_sessao = calcular_segundos_visiveis(minutos_sessao);
let segundos_restantes_sessao = segundos_totais_sessao;
let intervalo_id = null;
let botao_pendente_confirmacao = null;
let temporizador_confirmacao = null;

function calcular_segundos_visiveis(minutos_totais) {
  return Math.round(FRACAO_VISIVEL * minutos_totais * 60);
}

function segundos_do_bloco(bloco, minutos_totais) {
  return Math.round(bloco.fracao * minutos_totais * 60);
}

function desenhar_anel() {
  let angulo_acumulado = 0;
  BLOCOS.forEach((bloco) => {
    const fracao_no_anel = bloco.fracao / FRACAO_VISIVEL;
    const angulo_final = angulo_acumulado + fracao_no_anel * 360;
    arcos_por_bloco[bloco.id].setAttribute(
      'd',
      descrever_arco(100, 100, RAIO_ANEL, angulo_acumulado, angulo_final)
    );
    angulo_acumulado = angulo_final;
  });
}

function bloco_pelo_segundo(segundo_decorrido, minutos_totais) {
  let acumulado = 0;
  for (let indice = 0; indice < BLOCOS.length; indice += 1) {
    const duracao = segundos_do_bloco(BLOCOS[indice], minutos_totais);
    acumulado += duracao;
    if (segundo_decorrido < acumulado) {
      return { bloco: BLOCOS[indice], segundos_restantes_bloco: acumulado - segundo_decorrido };
    }
  }
  return null;
}

function posicionar_ponteiro(segundo_decorrido) {
  const progresso = Math.min(segundo_decorrido / segundos_totais_sessao, 1);
  const ponto = ponto_no_circulo(100, 100, RAIO_ANEL, progresso * 360);
  elemento_ponteiro.setAttribute('cx', ponto.x);
  elemento_ponteiro.setAttribute('cy', ponto.y);
}

function atualizar_tela() {
  const segundo_decorrido = segundos_totais_sessao - segundos_restantes_sessao;
  const info_bloco = bloco_pelo_segundo(segundo_decorrido, minutos_sessao);

  posicionar_ponteiro(segundo_decorrido);

  if (!info_bloco) {
    finalizar_sessao();
    return;
  }

  elemento_bloco_nome.textContent = info_bloco.bloco.nome;
  elemento_permissao.textContent = info_bloco.bloco.permissao;
  elemento_tempo.textContent = format_tempo(info_bloco.segundos_restantes_bloco);
}

function contar_um_segundo() {
  segundos_restantes_sessao -= 1;
  atualizar_tela();
}

function iniciar_timer() {
  if (intervalo_id !== null) return;
  intervalo_id = setInterval(contar_um_segundo, 1000);
  botao_iniciar.disabled = true;
  botao_pausar.disabled = false;
}

function pausar_timer() {
  clearInterval(intervalo_id);
  intervalo_id = null;
  botao_iniciar.disabled = false;
  botao_pausar.disabled = true;
}

function reiniciar_timer() {
  pausar_timer();
  segundos_restantes_sessao = segundos_totais_sessao;
  elemento_relogio.classList.remove('concluido');
  elemento_nota_r.classList.remove('destaque');
  atualizar_tela();
}

function finalizar_sessao() {
  pausar_timer();
  elemento_bloco_nome.textContent = 'Blocos A/B/C concluídos';
  elemento_permissao.textContent = 'Inicie o Bloco R sem IA e sem timer';
  elemento_tempo.textContent = '00:00';
  elemento_relogio.classList.add('concluido');
  elemento_nota_r.classList.add('destaque');
}

function progresso_existente() {
  return segundos_restantes_sessao !== segundos_totais_sessao;
}

function selecionar_preset(minutos) {
  minutos_sessao = minutos;
  segundos_totais_sessao = calcular_segundos_visiveis(minutos_sessao);
  reiniciar_timer();
}

function limpar_confirmacao_pendente() {
  clearTimeout(temporizador_confirmacao);
  if (botao_pendente_confirmacao) {
    botao_pendente_confirmacao.classList.remove('confirmando');
    botao_pendente_confirmacao.textContent = `${botao_pendente_confirmacao.dataset.minutos} min`;
  }
  botao_pendente_confirmacao = null;
}

function ao_clicar_preset(botao) {
  const minutos = Number(botao.dataset.minutos);

  if (progresso_existente() && botao_pendente_confirmacao !== botao) {
    limpar_confirmacao_pendente();
    botao_pendente_confirmacao = botao;
    botao.classList.add('confirmando');
    botao.textContent = 'Confirmar?';
    temporizador_confirmacao = setTimeout(limpar_confirmacao_pendente, JANELA_CONFIRMACAO_MS);
    return;
  }

  limpar_confirmacao_pendente();
  botoes_preset.forEach((outro) => outro.classList.remove('ativo'));
  botao.classList.add('ativo');
  selecionar_preset(minutos);
}

botoes_preset.forEach((botao) => {
  botao.addEventListener('click', () => ao_clicar_preset(botao));
});

botao_iniciar.addEventListener('click', iniciar_timer);
botao_pausar.addEventListener('click', pausar_timer);
botao_reiniciar.addEventListener('click', reiniciar_timer);

desenhar_anel();
atualizar_tela();
