export async function buscarEndereco(cep) {
  const somenteNumeros = cep.replace(/\D/g, '');
  const resposta = await fetch(`https://viacep.com.br/ws/${somenteNumeros}/json/`);
  if (!resposta.ok) {
    throw new Error(`O ViaCEP respondeu ${resposta.status}`);
  }

  const endereco = await resposta.json();
  if (endereco.erro) {
    return null;
  }
  return endereco;
}
