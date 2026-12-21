# Plano de testes — Radar Pet

## O que é este documento

Este é o plano de testes do Radar Pet, um CRM de recompra para pet shops
(React/TypeScript, API, Cloudflare D1, n8n).

Cada cenário tem: o que já estava pronto, o que foi feito, o que era esperado,
o que aconteceu de verdade, e se passou ou falhou. Quando falha, o defeito é
documentado com antes e depois.

## Como rodar os testes

```bash
npm run test:radar   # testes do motor: node --test automation/*.test.mjs
npm test             # build + todos os testes (motor + HTML renderizado)
npm run lint         # lint
```

Servidor local: `npm run dev` e abrir http://localhost:3000

Disparo manual do motor: `POST /api/n8n/radar` com a chave `N8N_API_KEY`
do `.env.local` (nunca commitar esse arquivo).

## Resultados — 21/12/2026

- `npm run test:radar`: 7 testes, 0 falha.
- `npm test`: build passou nas 5 etapas, 9 testes, 0 falha (7 do motor + 2 de HTML).
- `npm run lint`: zerado (1 erro pré-existente silenciado só naquela linha,
  com comentário explicando — React 19 setState-in-effect em page.tsx:31).
- Prova manual da Fila: 1º disparo criou 1 oportunidade, 2º disparo criou 0.

## Cenários

### CT-01 — Cliente elegível aparece na Fila — PASSOU

- **Pré-condição:** Cliente Teste Fila, pet Rex, produto Ração, última compra
  em 21/11/2026, ciclo de 30 dias, consentimento de WhatsApp dado.
- **Ação:** salvar o cliente e disparar `POST /api/n8n/radar`.
- **Esperado:** 1 oportunidade criada, Prioridade Alta, status Pendente.
- **Obtido:** 1 oportunidade criada (opo-3fb0e508-dee6-49a9-bf10-c84bf82e9e9d),
  Fila mostra Cliente Teste Fila, Rex, Ração, Prioridade Alta, Pendente.
- **Evidência:** disparo às 12:51 em 21/12 (processedCustomers 2,
  createdOpportunities 1, errors {}); painel conferido às 12:52.

### CT-02 — Antes da janela, não aparece — PASSOU

- **Pré-condição:** Vinicius Fernandes Maciel, pet Maia (gata), produto Ração,
  compra em 18/12/2026, ciclo de 30 dias. Recompra vence em 17/01/2027,
  janela abre em 14/01/2027.
- **Ação:** disparar `POST /api/n8n/radar`.
- **Esperado:** Maia não aparece na Fila e nenhuma oportunidade é criada para ela.
- **Obtido:** Maia não aparece; a única oportunidade criada foi a do Cliente
  Teste Fila. Isso é o comportamento certo, não é bug.

### CT-03 — Sem consentimento de WhatsApp, não aparece — A EXECUTAR

- **Pré-condição:** cliente com compra vencida, mas sem consentimento de WhatsApp.
- **Ação:** disparar `POST /api/n8n/radar`.
- **Esperado:** nenhuma oportunidade criada para esse cliente. O formulário
  já exige produto e consentimento para salvar o cliente, por desenho.
- **Obtido:** ainda não executado manualmente. Fazer no Sprint 2 e registrar
  o resultado aqui.

### CT-04 — Rodar duas vezes não duplica — PASSOU

- **Pré-condição:** CT-01 já executado, 1 oportunidade na Fila.
- **Ação:** disparar `POST /api/n8n/radar` de novo, sem mudar nada.
- **Esperado:** 0 oportunidades criadas.
- **Obtido:** 0 oportunidades criadas (processedCustomers 2), às 12:53 em 21/12.
- **Defeito que este cenário prova:** dedup frágil (ver Defeito 1 abaixo).

### CT-05 — Editar a compra esconde a oportunidade velha — A EXECUTAR

- **Pré-condição:** cliente com oportunidade na Fila.
- **Ação:** editar a data da compra e recarregar o painel.
- **Esperado:** a oportunidade antiga, com a data antiga, não aparece mais.
- **Obtido:** correção aplicada no código em 21/12 (GET /api/radar confere a
  data), mas ainda não executada manualmente. Fazer no Sprint 2 e registrar
  o resultado aqui.
- **Defeito que este cenário prova:** oportunidade velha (ver Defeito 2 abaixo).

### CT-06 — A prioridade aparece certa na tela — PASSOU

- **Pré-condição:** oportunidade criada pelo motor, com prioridade calculada.
- **Ação:** abrir o painel em http://localhost:3000 e olhar a Fila.
- **Esperado:** a Fila mostra "Prioridade: Alta" (ou Média/Baixa), igual ao
  que o motor calculou e gravou no banco.
- **Obtido:** painel mostra "Prioridade: Alta" para o Cliente Teste Fila.
  O build passou, provando que a mudança no painel compila.
- **Defeito que este cenário prova:** prioridade sumida (ver Defeito 3 abaixo).

### CT-07 — Cada categoria tem sua janela — A EXECUTAR

- **Pré-condição:** produtos de categorias diferentes (Ração, Antipulgas,
  Banho e tosa).
- **Ação:** disparar o motor para cada um e conferir a data prevista.
- **Esperado:** padrão 3 dias de antecedência / 30 dias de ciclo; Antipulgas 5
  dias; Banho e tosa 2 dias. Mudar uma categoria não muda as outras.
- **Obtido:** configuração por categoria aplicada no código em 21/12 e teste
  do motor alinhado para 3 dias; prova manual por categoria ainda não feita.
  Fazer no Sprint 2 e registrar o resultado aqui.
- **Defeito que este cenário prova:** janela fixa no código (ver Defeito 4 abaixo).

## Defeitos corrigidos — antes e depois

### Defeito 1 — Dedup frágil

- **Antes:** o motor comparava um ID que ele mesmo inventava (`OPO-...`) com o
  ID do banco (`opo-uuid`). Eles nunca são iguais, então a dedup não
  funcionava — só o índice único do banco evitava a duplicata.
- **Depois:** dedup por `purchaseId + expectedAt`, a mesma chave do índice
  único do banco. A rota do n8n busca as oportunidades existentes antes de
  chamar o motor.
- **Arquivos:** `automation/radar-engine.mjs`,
  `automation/product-opportunities.mjs`, `app/api/n8n/radar/route.ts`.
- **Prova:** teste novo "não duplica oportunidade que já existe no banco
  (formato opo-uuid)" + CT-04 (2º disparo criou 0).

### Defeito 2 — Oportunidade velha ao editar a compra

- **Antes:** o `GET /api/radar` juntava a oportunidade só pelo `purchaseId`.
  Ao editar a data da compra, a oportunidade antiga continuava ligada, mas
  o painel recalculava a data pela compra nova. A data mostrada ficava errada.
- **Depois:** o GET confere se a data prevista bate com a compra atual e
  esconde a oportunidade velha, na lista de clientes e na Fila.
- **Arquivos:** `app/api/radar/route.ts`.
- **Prova:** CT-05 (a executar manualmente no Sprint 2).

### Defeito 3 — Prioridade não aparecia no painel

- **Antes:** o motor calculava Alta/Média/Baixa e gravava no banco, mas o
  `page.tsx` ignorava e recalculava tudo pela data da compra.
- **Depois:** o painel usa `expectedAt` e `priority` que a API devolve
  (com fallback para lastPurchase + ciclo) e mostra
  "Prioridade: Alta/Média/Baixa" no cartão da Fila.
- **Arquivos:** `app/page.tsx`.
- **Prova:** CT-06 + build passando no `npm test`.

### Defeito 4 — Janela e ciclo fixos no código

- **Antes:** antecedência de 3 dias e ciclo padrão de 30 dias estavam escritos
  direto no código, iguais para tudo. O teste do motor usava 2 dias — teste e
  produção discordavam.
- **Depois:** configuração por categoria em `product-opportunities.mjs`
  (padrão 3/30; Antipulgas 5; Banho e tosa 2). Teste do motor alinhado para
  3 dias.
- **Arquivos:** `automation/product-opportunities.mjs`,
  `automation/radar-engine.test.mjs`.
- **Prova:** CT-07 (a executar manualmente no Sprint 2).
