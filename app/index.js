import { listarEventos, marcarConcluido, excluirEvento } from './service/eventos-service.js';
import { buscarFeriados } from './service/feriados-service.js';
import { CATEGORIAS, RECORRENCIAS } from './model/evento.js';
import { formatarData, formatarDiaEMes } from './util/datas.js';
import { lerPreferencias, salvarPreferencias } from './util/preferencias.js';
import { mostrarAviso } from './util/avisos.js';

let $colunaParaExcluir = null;

const preferencias = lerPreferencias();
$('#filtro-categoria').val(preferencias.categoria);
$('#filtro-ocultar-concluidos').prop('checked', preferencias.ocultarConcluidos);

$('#busca').on('input', aplicarFiltros);

$('#filtro-categoria, #filtro-ocultar-concluidos').on('change', function () {
  salvarPreferencias({
    categoria: $('#filtro-categoria').val(),
    ocultarConcluidos: $('#filtro-ocultar-concluidos').is(':checked'),
  });
  aplicarFiltros();
});

$('#lista-eventos').on('click', '.botao-concluir', async function () {
  const $coluna = $(this).closest('.coluna-evento');
  const evento = $coluna.data('evento');

  try {
    await marcarConcluido(evento.id, !evento.concluido);
    evento.concluido = !evento.concluido;
    mostrarConclusao($coluna, evento.concluido);
    aplicarFiltros();
  } catch (erro) {
    mostrarAviso(
      '#avisos',
      'danger',
      'Não foi possível atualizar o evento agora. Confira se o JSON Server está ligado.',
    );
  }
});

$('#lista-eventos').on('click', '.botao-excluir', function () {
  $colunaParaExcluir = $(this).closest('.coluna-evento');
});

$('#botao-confirmar-exclusao').on('click', async function () {
  const evento = $colunaParaExcluir.data('evento');

  try {
    await excluirEvento(evento.id);
    $colunaParaExcluir.fadeOut(400, function () {
      $(this).remove();
      aplicarFiltros();
    });
  } catch (erro) {
    mostrarAviso('#avisos', 'danger', 'Não foi possível excluir o evento agora. Confira se o JSON Server está ligado.');
  }
});

carregarEventos();

async function carregarEventos() {
  try {
    const eventos = await listarEventos();
    eventos.forEach((evento) => criarCard(evento).insertBefore('#coluna-adicionar'));
    aplicarFiltros();
    $('#lista-eventos').fadeIn(400);
    mostrarFeriados(eventos);
  } catch (erro) {
    mostrarAviso(
      '#avisos',
      'danger',
      'Não foi possível carregar os eventos agora. Confira se o JSON Server está ligado em localhost:3000.',
    );
  } finally {
    $('#carregando').hide();
  }
}

function criarCard(evento) {
  const $coluna = $($('#modelo-card').html());
  $coluna.data('evento', evento);
  $coluna.attr('data-dia', evento.data);

  $coluna.find('.card-evento').addClass(`categoria-${evento.categoria}`);
  $coluna.find('.badge').text(CATEGORIAS[evento.categoria]);
  $coluna.find('.card-title').text(evento.titulo);
  $coluna.find('.link-editar').attr('href', `pages/evento/index.html?id=${evento.id}`);

  const $detalhes = $coluna.find('.evento-detalhes');
  $detalhes.append(criarLinha('bi-clock', `${formatarData(evento.data)} · ${evento.horaInicio} – ${evento.horaFim}`));

  if (evento.modalidade === 'online') {
    $detalhes.append(criarLinha('bi-camera-video', 'Online'));
  } else if (evento.logradouro || evento.cidade) {
    const endereco = [evento.logradouro, evento.bairro, evento.cidade].filter((parte) => parte).join(', ');
    $detalhes.append(criarLinha('bi-geo-alt', endereco));
  }

  if (evento.recorrencia !== 'nenhuma') {
    const repeticao = `${RECORRENCIAS[evento.recorrencia]}, até ${formatarDiaEMes(evento.dataFimRecorrencia)}`;
    $detalhes.append(criarLinha('bi-arrow-repeat', repeticao));
  }

  if (evento.descricao) {
    $detalhes.append(criarLinha('bi-card-text', evento.descricao));
  }

  mostrarConclusao($coluna, evento.concluido);
  return $coluna;
}

function criarLinha(icone, texto) {
  const $icone = $('<i class="bi me-2"></i>').addClass(icone);
  const $texto = $('<span></span>').text(texto);
  return $('<p class="card-text text-body-secondary small mb-1"></p>').append($icone, $texto);
}

function mostrarConclusao($coluna, concluido) {
  $coluna.find('.card-evento').toggleClass('concluido', concluido);
  $coluna.find('.evento-concluido').toggle(concluido);
  $coluna.find('.botao-concluir').text(concluido ? 'Desmarcar conclusão' : 'Marcar como concluído');
}

function aplicarFiltros() {
  const busca = $('#busca').val().trim().toLowerCase();
  const categoria = $('#filtro-categoria').val();
  const ocultarConcluidos = $('#filtro-ocultar-concluidos').is(':checked');
  let visiveis = 0;

  $('.coluna-evento').each(function () {
    const evento = $(this).data('evento');
    const texto = `${evento.titulo} ${evento.descricao}`.toLowerCase();

    const passaNaBusca = texto.includes(busca);
    const passaNaCategoria = categoria === 'todas' || evento.categoria === categoria;
    const passaNaConclusao = !(ocultarConcluidos && evento.concluido);
    const mostrar = passaNaBusca && passaNaCategoria && passaNaConclusao;

    $(this).toggle(mostrar);
    if (mostrar) {
      visiveis++;
    }
  });

  $('#lista-vazia').toggle(visiveis === 0);
}

async function mostrarFeriados(eventos) {
  const anos = new Set(eventos.map((evento) => evento.data.slice(0, 4)));

  try {
    for (const ano of anos) {
      const feriados = await buscarFeriados(ano);
      feriados.forEach((feriado) => {
        const $linha = criarLinha('bi-flag', `Feriado: ${feriado.localName}`).addClass('fw-medium');
        $(`.coluna-evento[data-dia="${feriado.date}"] .evento-detalhes`).append($linha);
      });
    }
  } catch (erro) {
    mostrarAviso(
      '#avisos',
      'warning',
      'Não foi possível consultar os feriados agora. Os eventos aparecem sem o aviso de feriado.',
    );
  }
}
