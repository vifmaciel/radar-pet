# API do Radar Pet

Base local: `http://localhost:3000` (Docker: `docker compose up -d --build`). Loja piloto: `shop-piloto` ("Meu Pet Shop").

## GET /api/radar

Retorna o painel completo, sem autenticação.

Resposta 200:

```json
{
  "shop": { "id": "shop-piloto", "name": "Meu Pet Shop" },
  "customers": [ ... ],
  "queue": [ ... ],
  "results": [ ... ]
}
```

Cada item de `customers` traz: `id`, `name`, `phone`, `pet`, `kind` (espécie), `authorized`, `product`, `category`, `lastPurchase`, `cycle`, `purchaseId`, `status`, `opportunityId`, `expectedAt`, `priority`, `message`.

Regras:

- Só clientes ativos da loja piloto.
- Oportunidade velha fica escondida: quando a data prevista da oportunidade não bate com a última compra + ciclo (a compra foi editada depois), o GET mostra `opportunityId`, `expectedAt`, `priority` e `message` como nulos e o status como `Pendente`. A oportunidade continua no banco; o próximo disparo do motor cria a certa.
- Em empate de duas compras no mesmo dia, vale a mais recente (data da compra, data de criação, id — o mesmo critério do motor).
- `queue` traz as oportunidades vivas, uma por produto/categoria.
- `results` traz o histórico de resultados, do mais recente ao mais antigo.

Erro: 500 `{ "error": "..." }`.

## POST /api/radar

Cadastra um cliente e uma compra. Sem autenticação.

Body (JSON):

| Campo | Obrigatório | Regra |
| --- | --- | --- |
| `name` | sim | texto |
| `phone` | sim | só dígitos, mínimo 10 |
| `pet` | sim | nome do pet |
| `kind` | sim | espécie |
| `product` | sim | produto comprado |
| `lastPurchase` | sim | data real de calendário, AAAA-MM-DD |
| `category` | não | padrão `"Outros"` |
| `cycle` | não | inteiro maior que zero; padrão 30 |
| `authorized` | não | booleano; padrão `false` |

Validações (400):

- Campo obrigatório vazio: `"Preencha todos os campos obrigatórios."`
- Telefone com menos de 10 dígitos: `"Telefone inválido."`
- Data inválida (ex.: `2026-13-40`): `"Data da compra inválida."`
- Ciclo 0, negativo, decimal ou texto: `"Ciclo inválido: informe um número inteiro maior que zero."`

Dedup: o cliente é identificado por telefone + pet. Se já existir, o POST atualiza só nome, espécie e ativo — nunca muda o `authorized`. Só a edição explícita (PATCH `update_customer`) muda o consentimento. Uma compra nova é sempre criada, mesmo para cliente existente.

Resposta 201: `{ "ok": true, "customerId": "cli-...", "purchaseId": "com-...", "existingCustomer": true|false }`.

Erro: 500 `{ "error": "..." }`.

## PATCH /api/radar

Sem autenticação. Dois usos:

### Editar cliente e compra (`action: "update_customer"`)

Body: `customerId`, `purchaseId` + os mesmos campos do POST (mesmas validações). Atualiza o cliente — incluindo o `authorized` — e a compra. Resposta: `{ "ok": true }`.

### Atualizar o status de uma oportunidade

Body: `opportunityId` + `status` (um de `Pendente`, `Enviado`, `Respondeu`, `Vendeu`). Se o status for diferente de `Pendente`, registra um resultado (com `saleValue`, quando informado). Status fora da lista ou sem `opportunityId`: 400 `"Atualização inválida."` Resposta: `{ "ok": true }`.

## POST /api/n8n/radar

Dispara o motor (cria e atualiza as oportunidades). Chamado pelo n8n ou manualmente.

Autenticação: header `x-radar-key` com a chave configurada na variável `N8N_API_KEY`. Sem a chave ou com a chave errada: 401 `{ "error": "Não autorizado" }`.

Se a loja ainda não foi inicializada (abrir o painel uma vez): 409 `{ "error": "Loja ainda não inicializada. Abra o painel uma vez." }`.

Só processa clientes ativos com `authorized = true`. O cadastro não depende do consentimento, mas a entrada na Fila, sim.

Resposta 200:

```json
{
  "ok": true,
  "processedCustomers": 19,
  "createdOpportunities": 2,
  "opportunityIds": ["opo-..."],
  "updatedOpportunities": 1,
  "updatedOpportunityIds": ["opo-..."],
  "errors": [],
  "executedAt": "2026-12-28T..."
}
```

Se a data da compra foi editada depois da oportunidade existir, o motor atualiza a oportunidade `Pendente` mais recente daquela compra em vez de criar outra.

## Segurança

- A chave do `x-radar-key` (variável `N8N_API_KEY`) nunca vai para o GitHub nem para prints.
- O `POST /api/radar` e o `PATCH /api/radar` não têm autenticação — são para uso local/piloto.
