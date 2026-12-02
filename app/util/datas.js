const DIAS_DA_SEMANA = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
const MESES = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];

function paraData(dataISO) {
  const [ano, mes, dia] = dataISO.split('-').map(Number);
  return new Date(ano, mes - 1, dia);
}

function paraISO(data) {
  const mes = String(data.getMonth() + 1).padStart(2, '0');
  const dia = String(data.getDate()).padStart(2, '0');
  return `${data.getFullYear()}-${mes}-${dia}`;
}

export function formatarData(dataISO) {
  const data = paraData(dataISO);
  return `${DIAS_DA_SEMANA[data.getDay()]}, ${data.getDate()} ${MESES[data.getMonth()]}`;
}

export function formatarDiaEMes(dataISO) {
  const data = paraData(dataISO);
  return `${data.getDate()} ${MESES[data.getMonth()]}`;
}

export function hojeISO() {
  return paraISO(new Date());
}

export function somarDias(dataISO, dias) {
  const data = paraData(dataISO);
  data.setDate(data.getDate() + dias);
  return paraISO(data);
}
