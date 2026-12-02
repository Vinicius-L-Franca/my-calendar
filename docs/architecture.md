# 🛠️ Especificação Técnica (Tech Spec) - My Calendar

Este documento detalha o modelo de dados e os contratos de API (via JSON Server) necessários para o funcionamento da agenda My Calendar.

## 1. Modelo de Dados (Diagrama ER)

Abaixo está o Diagrama Entidade-Relacionamento (DER) que representa a estrutura do nosso "banco de dados" (`db.json`). A agenda tem uma única entidade, o evento, que se relaciona com ela mesma para representar a recorrência.

```mermaid
erDiagram
EVENTO ||--o{ EVENTO : "gera ocorrências (recorrência)"
EVENTO {
string id PK "Gerado automaticamente"
string titulo "De 3 a 100 caracteres"
string data "Formato ISO (AAAA-MM-DD)"
string horaInicio "Formato HH:MM"
string horaFim "Depois da horaInicio"
string descricao "Opcional"
string categoria "trabalho, pessoal, saude, estudos ou outro"
string recorrencia "nenhuma, diaria, semanal, mensal ou anual"
string dataFimRecorrencia "Só em eventos recorrentes"
string idEventoPai FK "Evento original da ocorrência (previsto)"
string modalidade "presencial ou online"
boolean concluido
string cep "Opcional, formato 00000-000"
string logradouro
string bairro
string cidade
string uf
}
```

## 2. Dicionário de Dados

Breve explicação da tabela principal:

- **Eventos:** Cada compromisso da agenda. Guarda o que vai aparecer no card da página inicial e alimenta os números da página de estatísticas.
  - id: Identificador único gerado pelo JSON Server.
  - titulo: Obrigatório, de 3 a 100 caracteres (RN-01).
  - data, horaInicio e horaFim: Data no formato AAAA-MM-DD e horas no formato HH:MM. A horaFim precisa ser depois da horaInicio (RN-02 e RN-05).
  - categoria: Aceita apenas os valores "trabalho", "pessoal", "saude", "estudos" ou "outro" (RN-06). Define a cor do card.
  - recorrencia: Aceita apenas "nenhuma", "diaria", "semanal", "mensal" ou "anual".
  - dataFimRecorrencia: Até quando o evento se repete. Obrigatória quando a recorrência não é "nenhuma"; caso contrário, fica `null` (RN-03).
  - idEventoPai: Chave estrangeira que liga cada ocorrência gerada ao evento original. No evento original, fica `null`. Cada ocorrência é um evento completo, que pode ser editado ou excluído sozinho (RN-07). **Previsto:** a geração das ocorrências ainda não foi implementada; por enquanto, o evento recorrente guarda a regra (`recorrencia` e `dataFimRecorrencia`) e o card a mostra.
  - modalidade: `"presencial"` ou `"online"`, escolhida por um radio no formulário. No evento online, o endereço não é pedido e fica vazio.
  - concluido: `true` ou `false`. Marcar ou desmarcar não altera os outros campos (RN-09).
  - cep, logradouro, bairro, cidade e uf: Endereço opcional do evento presencial. Ao informar o CEP, os outros campos são preenchidos pela API ViaCEP (RN-08). Quando não há endereço, os campos ficam com texto vazio (`""`).

## 3. Rotas da API (JSON Server)

A aplicação consome a API local simulada pelo JSON Server. Abaixo os principais endpoints:

- `GET /eventos?_sort=data,horaInicio` - Retorna todos os eventos, ordenados pela data e pela hora de início (lista da página inicial e números das estatísticas). A busca, o filtro por categoria e o "Ocultar concluídos" são feitos no navegador, sobre essa lista.
- `GET /eventos?categoria=trabalho` - Retorna só os eventos de uma categoria (previsto; hoje o filtro é feito no navegador).
- `GET /eventos/1` - Retorna um evento específico, para preencher o formulário de edição.
- `POST /eventos` - Cadastra um novo evento (formulário Novo Evento).
- `PUT /eventos/1` - Salva todas as alterações de um evento editado no formulário.
- `PATCH /eventos/1` - Atualiza só o campo `concluido` (marcar ou desmarcar como concluído).
- `DELETE /eventos/1` - Exclui um evento, depois da confirmação no modal.
- `GET /eventos?idEventoPai=1` - Retorna as ocorrências de um evento recorrente, para excluir "esta e todas as futuras" (RN-04). Previsto, junto com a geração das ocorrências.

Os nomes das rotas são os nomes das coleções do `db.json` (seção 4): `eventos`. Os filtros `?categoria=` e `?idEventoPai=` usam os mesmos nomes dos campos do evento.

A aplicação também consome duas APIs públicas, que não precisam de chave de acesso:

- `GET https://viacep.com.br/ws/{cep}/json/` - Retorna o endereço do CEP digitado no formulário. Para um CEP que não existe, responde com `"erro": true`.
- `GET https://date.nager.at/api/v3/PublicHolidays/{ano}/BR` - Retorna os feriados do ano, com o nome em português (`localName`), para o aviso de feriado no card (US-12). A resposta também traz feriados estaduais (com `global: false`); a aplicação fica só com os nacionais (`global: true`).

## 4. Estrutura do Banco de Dados (db.json)

Esta é a representação em formato JSON do banco de dados simulado. O arquivo completo, com os eventos de exemplo, é o [`db.json`](../db.json) da raiz do projeto, que o JSON Server lê e grava (`npm run api`). Os ids dos eventos de exemplo são `"1"` a `"7"`; os eventos cadastrados pelo formulário recebem um id de texto aleatório, gerado pelo JSON Server.

```JSON
{
  "eventos": [
    {
      "id": "2",
      "titulo": "Aula de inglês",
      "data": "2026-11-24",
      "horaInicio": "18:00",
      "horaFim": "19:00",
      "descricao": "",
      "categoria": "estudos",
      "recorrencia": "semanal",
      "dataFimRecorrencia": "2026-12-15",
      "modalidade": "presencial",
      "concluido": true,
      "cep": "80020-000",
      "logradouro": "Rua Voluntários da Pátria",
      "bairro": "Centro",
      "cidade": "Curitiba",
      "uf": "PR"
    },
    {
      "id": "5",
      "titulo": "Reunião de alinhamento",
      "data": "2026-12-07",
      "horaInicio": "10:00",
      "horaFim": "11:30",
      "descricao": "Revisão das metas do trimestre",
      "categoria": "trabalho",
      "recorrencia": "mensal",
      "dataFimRecorrencia": "2027-06-07",
      "modalidade": "online",
      "concluido": false,
      "cep": "",
      "logradouro": "",
      "bairro": "",
      "cidade": "",
      "uf": ""
    }
  ]
}
```

## 5. Dados guardados no navegador (Web Storage)

A página inicial lembra os filtros de quem a visita, no `localStorage`, numa única chave:

| Chave | Valor (texto JSON) | Quando é gravado | Quando é lido |
| --- | --- | --- | --- |
| `my-calendar:preferencias` | `{"categoria":"estudos","ocultarConcluidos":true}` | Ao trocar a categoria do filtro ou o "Ocultar concluídos" | Ao abrir a página inicial, para voltar os filtros ao que estavam |

O texto da busca não é guardado: ele serve para uma consulta rápida, e não é uma preferência.

## 6. Organização dos Arquivos

```
index.html                    porta de entrada: redireciona para app/index.html (o GitHub Pages abre a raiz)
db.json                       os dados da API Fake (JSON Server)
app/
├── index.html  index.js      página inicial: a lista de eventos, a busca e os filtros
├── pages/                    uma pasta por página, com o HTML e o JavaScript dela
│   ├── evento/               index.html  evento.js         o formulário de cadastro e edição
│   └── estatisticas/         index.html  estatisticas.js   os números da agenda
├── model/                    evento.js: as categorias e recorrências que um evento aceita
├── service/                  a conversa com as APIs: eventos (JSON Server), ViaCEP e feriados (Date Nager)
└── util/                     funções de apoio: datas, avisos na tela e preferências (Web Storage)
assets/
├── scss/                     o Sass do Design System, um parcial por componente
├── css/                      o main.css compilado, usado por todas as páginas
└── img/                      as imagens do banner, em WebP
docs/                         PRD, especificação técnica, Design System e telas
```

Os arquivos JavaScript são módulos (`<script type="module">`): cada um declara com `export` o que oferece e com `import` o que usa de outro arquivo. Assim, o que é comum a várias páginas (falar com a API, formatar uma data, mostrar um aviso) fica num arquivo só, em `service/` ou `util/`, e cada página tem o seu próprio JavaScript na pasta dela.
