import { buscarEvento, criarEvento, atualizarEvento } from '../../service/eventos-service.js';
import { buscarEndereco } from '../../service/viacep-service.js';
import { mostrarAviso } from '../../util/avisos.js';

const REGEX_CEP = /^\d{5}-\d{3}$/;
const idEmEdicao = new URLSearchParams(window.location.search).get('id');

$('#cep').mask('00000-000', { onComplete: preencherEndereco });

$('#botao-buscar-cep').on('click', preencherEndereco);
$('input[name="modalidade"]').on('change', mostrarOuEsconderEndereco);
$('#recorrencia').on('change', mostrarOuEsconderDataFim);
$('#form-evento').on('input change', validarRegrasExtras);
$('#form-evento').on('submit', salvarEvento);

if (idEmEdicao) {
  carregarEventoParaEdicao();
}

function validarRegrasExtras() {
  const horaInicio = $('#hora-inicio').val();
  const horaFim = $('#hora-fim').val();
  const horaFimInvalida = horaInicio !== '' && horaFim !== '' && horaFim <= horaInicio;
  $('#hora-fim')[0].setCustomValidity(horaFimInvalida ? 'A hora de fim precisa ser depois do início.' : '');

  const data = $('#data').val();
  const dataFim = $('#data-fim-recorrencia').val();
  const dataFimInvalida = data !== '' && dataFim !== '' && dataFim <= data;
  $('#data-fim-recorrencia')[0].setCustomValidity(
    dataFimInvalida ? 'A repetição precisa terminar depois do evento.' : '',
  );

  const cep = $('#cep').val();
  const cepInvalido = cep !== '' && !REGEX_CEP.test(cep);
  $('#cep')[0].setCustomValidity(cepInvalido ? 'Digite o CEP completo, no formato 00000-000.' : '');
}

async function salvarEvento(e) {
  e.preventDefault();
  validarRegrasExtras();

  const $formulario = $('#form-evento');
  if (!$formulario[0].checkValidity()) {
    $formulario.addClass('was-validated');
    mostrarAviso('#avisos', 'danger', 'Confira os campos destacados em vermelho.');
    $formulario.find('.form-control:invalid, .form-select:invalid').first().trigger('focus');
    return;
  }

  const evento = lerFormulario();
  $('#botao-salvar').prop('disabled', true);

  try {
    if (idEmEdicao) {
      await atualizarEvento(idEmEdicao, evento);
      mostrarAviso('#avisos', 'success', 'Alterações salvas! ').append(linkParaAgenda());
    } else {
      await criarEvento(evento);
      mostrarAviso('#avisos', 'success', 'Evento salvo com sucesso! ').append(linkParaAgenda());
      limparFormulario();
    }
  } catch (erro) {
    mostrarAviso('#avisos', 'danger', 'Não foi possível salvar o evento agora. Confira se o JSON Server está ligado.');
  } finally {
    $('#botao-salvar').prop('disabled', false);
  }
}

function lerFormulario() {
  const recorrencia = $('#recorrencia').val();
  const modalidade = $('input[name="modalidade"]:checked').val();
  const presencial = modalidade === 'presencial';

  return {
    titulo: $('#titulo').val().trim(),
    data: $('#data').val(),
    horaInicio: $('#hora-inicio').val(),
    horaFim: $('#hora-fim').val(),
    descricao: $('#descricao').val().trim(),
    categoria: $('#categoria').val(),
    recorrencia: recorrencia,
    dataFimRecorrencia: recorrencia === 'nenhuma' ? null : $('#data-fim-recorrencia').val(),
    modalidade: modalidade,
    concluido: $('#concluido').is(':checked'),
    cep: presencial ? $('#cep').val() : '',
    logradouro: presencial ? $('#logradouro').val().trim() : '',
    bairro: presencial ? $('#bairro').val().trim() : '',
    cidade: presencial ? $('#cidade').val().trim() : '',
    uf: presencial ? $('#uf').val().toUpperCase() : '',
  };
}

function linkParaAgenda() {
  return $('<a class="alert-link" href="../../index.html">Ver na agenda</a>');
}

function limparFormulario() {
  const $formulario = $('#form-evento');
  $formulario[0].reset();
  $formulario.removeClass('was-validated');
  $('#cep-status').text('');
  mostrarOuEsconderEndereco();
  mostrarOuEsconderDataFim();
}

function mostrarOuEsconderEndereco() {
  const presencial = $('input[name="modalidade"]:checked').val() === 'presencial';
  $('#grupo-endereco').prop('disabled', !presencial);

  if (presencial) {
    $('#grupo-endereco').slideDown(300);
  } else {
    $('#grupo-endereco').slideUp(300);
  }
}

function mostrarOuEsconderDataFim() {
  const repete = $('#recorrencia').val() !== 'nenhuma';
  $('#data-fim-recorrencia').prop('disabled', !repete);

  if (repete) {
    $('#grupo-data-fim').slideDown(300);
  } else {
    $('#grupo-data-fim').slideUp(300);
  }
}

async function preencherEndereco() {
  const cep = $('#cep').val();
  if (!REGEX_CEP.test(cep)) {
    mostrarStatusCep('Digite o CEP completo para buscar o endereço.', 'text-danger');
    return;
  }

  mostrarStatusCep('Buscando o endereço...', 'text-body-secondary');

  try {
    const endereco = await buscarEndereco(cep);
    if (endereco === null) {
      mostrarStatusCep('CEP não encontrado. Preencha o endereço à mão.', 'text-danger');
      return;
    }

    $('#logradouro').val(endereco.logradouro);
    $('#bairro').val(endereco.bairro);
    $('#cidade').val(endereco.localidade);
    $('#uf').val(endereco.uf);
    mostrarStatusCep('Endereço preenchido pelo ViaCEP.', 'text-success');
  } catch (erro) {
    mostrarStatusCep('Não foi possível consultar o CEP agora. Preencha o endereço à mão.', 'text-danger');
  }
}

function mostrarStatusCep(mensagem, cor) {
  $('#cep-status').text(mensagem).removeClass('text-danger text-success text-body-secondary').addClass(cor);
}

async function carregarEventoParaEdicao() {
  $('#titulo-pagina').text('Editar evento');
  $('#botao-salvar').text('Salvar alterações');

  try {
    const evento = await buscarEvento(idEmEdicao);
    $('#titulo').val(evento.titulo);
    $('#data').val(evento.data);
    $('#hora-inicio').val(evento.horaInicio);
    $('#hora-fim').val(evento.horaFim);
    $('#descricao').val(evento.descricao);
    $('#categoria').val(evento.categoria);
    $('#recorrencia').val(evento.recorrencia);
    $('#data-fim-recorrencia').val(evento.dataFimRecorrencia);
    $(`input[name="modalidade"][value="${evento.modalidade}"]`).prop('checked', true);
    $('#concluido').prop('checked', evento.concluido);
    $('#cep').val(evento.cep);
    $('#logradouro').val(evento.logradouro);
    $('#bairro').val(evento.bairro);
    $('#cidade').val(evento.cidade);
    $('#uf').val(evento.uf);
    mostrarOuEsconderEndereco();
    mostrarOuEsconderDataFim();
  } catch (erro) {
    mostrarAviso(
      '#avisos',
      'danger',
      'Não foi possível carregar o evento agora. Confira se o JSON Server está ligado.',
    );
  }
}
