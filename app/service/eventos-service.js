const URL_EVENTOS = 'http://localhost:3000/eventos';

export async function listarEventos() {
  const resposta = await fetch(`${URL_EVENTOS}?_sort=data,horaInicio`);
  if (!resposta.ok) {
    throw new Error(`O JSON Server respondeu ${resposta.status}`);
  }
  return resposta.json();
}

export async function buscarEvento(id) {
  const resposta = await fetch(`${URL_EVENTOS}/${id}`);
  if (!resposta.ok) {
    throw new Error(`O JSON Server respondeu ${resposta.status}`);
  }
  return resposta.json();
}

export async function criarEvento(evento) {
  const resposta = await fetch(URL_EVENTOS, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(evento),
  });
  if (!resposta.ok) {
    throw new Error(`O JSON Server respondeu ${resposta.status}`);
  }
  return resposta.json();
}

export async function atualizarEvento(id, evento) {
  const resposta = await fetch(`${URL_EVENTOS}/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(evento),
  });
  if (!resposta.ok) {
    throw new Error(`O JSON Server respondeu ${resposta.status}`);
  }
  return resposta.json();
}

export async function marcarConcluido(id, concluido) {
  const resposta = await fetch(`${URL_EVENTOS}/${id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ concluido }),
  });
  if (!resposta.ok) {
    throw new Error(`O JSON Server respondeu ${resposta.status}`);
  }
  return resposta.json();
}

export async function excluirEvento(id) {
  const resposta = await fetch(`${URL_EVENTOS}/${id}`, { method: 'DELETE' });
  if (!resposta.ok) {
    throw new Error(`O JSON Server respondeu ${resposta.status}`);
  }
}
