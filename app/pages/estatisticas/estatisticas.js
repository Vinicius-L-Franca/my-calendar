import { listarEventos } from '../../service/eventos-service.js';
import { CATEGORIAS } from '../../model/evento.js';
import { hojeISO, somarDias } from '../../util/datas.js';
import { mostrarAviso } from '../../util/avisos.js';

carregarEstatisticas();

async function carregarEstatisticas() {
  try {
    const eventos = await listarEventos();
    mostrarResumo(eventos);
    mostrarCategorias(eventos);
  } catch (erro) {
    mostrarAviso(
      '#avisos',
      'danger',
      'Não foi possível carregar as estatísticas agora. Confira se o JSON Server está ligado em localhost:3000.',
    );
  }
}

function porcentagem(parte, total) {
  if (total === 0) {
    return 0;
  }
  return Math.round((parte / total) * 100);
}

function mostrarResumo(eventos) {
  const hoje = hojeISO();
  const daquiASeteDias = somarDias(hoje, 7);
  const mesAtual = hoje.slice(0, 7);

  const concluidos = eventos.filter((evento) => evento.concluido);
  const pendentes = eventos.filter((evento) => !evento.concluido);
  const pendentesDaSemana = pendentes.filter((evento) => evento.data >= hoje && evento.data <= daquiASeteDias);
  const eventosDoMes = eventos.filter((evento) => evento.data.startsWith(mesAtual));

  $('#total-eventos').text(eventos.length);
  $('#total-mes').text(`${eventosDoMes.length} neste mês`);
  $('#total-concluidos').text(concluidos.length);
  $('#taxa-conclusao').text(`${porcentagem(concluidos.length, eventos.length)}% de taxa de conclusão`);
  $('#total-pendentes').text(pendentes.length);
  $('#pendentes-semana').text(`${pendentesDaSemana.length} nos próximos 7 dias`);
}

function mostrarCategorias(eventos) {
  const contagens = Object.keys(CATEGORIAS).map((categoria) => ({
    categoria: categoria,
    quantidade: eventos.filter((evento) => evento.categoria === categoria).length,
  }));
  contagens.sort((a, b) => b.quantidade - a.quantidade);

  contagens.forEach((item) => {
    const nome = CATEGORIAS[item.categoria];
    const valor = porcentagem(item.quantidade, eventos.length);
    const $item = $($('#modelo-categoria').html());

    $item.addClass(`categoria-${item.categoria}`);
    $item.find('.nome-categoria').text(nome);
    $item.find('.contagem-categoria').text(`${item.quantidade} (${valor}%)`);
    $item.find('.progress').attr({ 'aria-label': nome, 'aria-valuenow': valor });
    $item.find('.progress-bar').css('width', `${valor}%`);
    $('#lista-categorias').append($item);
    $item.hide().fadeIn(400);
  });
}
