function format_tempo(segundos_totais) {
  const minutos = Math.floor(segundos_totais / 60);
  const segundos = Math.floor(segundos_totais % 60);
  const minutos_texto = String(minutos).padStart(2, '0');
  const segundos_texto = String(segundos).padStart(2, '0');
  return `${minutos_texto}:${segundos_texto}`;
}

function ponto_no_circulo(centro_x, centro_y, raio, angulo_graus) {
  const angulo_radianos = ((angulo_graus - 90) * Math.PI) / 180;
  return {
    x: centro_x + raio * Math.cos(angulo_radianos),
    y: centro_y + raio * Math.sin(angulo_radianos),
  };
}

function descrever_arco(centro_x, centro_y, raio, angulo_inicio, angulo_fim) {
  const ponto_inicial = ponto_no_circulo(centro_x, centro_y, raio, angulo_inicio);
  const ponto_final = ponto_no_circulo(centro_x, centro_y, raio, angulo_fim);
  const arco_grande = angulo_fim - angulo_inicio > 180 ? 1 : 0;
  return `M ${ponto_inicial.x} ${ponto_inicial.y} A ${raio} ${raio} 0 ${arco_grande} 1 ${ponto_final.x} ${ponto_final.y}`;
}
