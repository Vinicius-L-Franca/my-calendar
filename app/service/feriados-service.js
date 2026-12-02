export async function buscarFeriados(ano) {
  const resposta = await fetch(`https://date.nager.at/api/v3/PublicHolidays/${ano}/BR`);
  if (!resposta.ok) {
    throw new Error(`A Date Nager respondeu ${resposta.status}`);
  }

  const feriados = await resposta.json();
  return feriados.filter((feriado) => feriado.global);
}
