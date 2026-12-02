const CHAVE = 'my-calendar:preferencias';

export function lerPreferencias() {
  const texto = localStorage.getItem(CHAVE);
  if (texto === null) {
    return { categoria: 'todas', ocultarConcluidos: false };
  }

  try {
    return JSON.parse(texto);
  } catch {
    return { categoria: 'todas', ocultarConcluidos: false };
  }
}

export function salvarPreferencias(preferencias) {
  localStorage.setItem(CHAVE, JSON.stringify(preferencias));
}
