export function mostrarAviso(seletor, tipo, mensagem) {
  const $aviso = $('<div class="alert" role="alert"></div>').addClass(`alert-${tipo}`).text(mensagem);
  $(seletor).empty().append($aviso);
  $aviso.hide().fadeIn(300);
  return $aviso;
}
