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
- CT-03 executado manualmente em 21/12/2026: passou na tela (bloqueio de consentimento). CT-05 executado manualmente em 21/12/2026: passou (oportunidade velha sumiu). CT-07 concluído por raciocínio em 21/12/2026, sem execução manual. Agora são 6 cenários passados (CT-01, 02, 03, 04, 05, 06) e 1 concluído por raciocínio (CT-07). Novos defeitos 5, 6 e 7 registrados.
- Postman, 21/12/2026: 6 testes manuais, todos passaram — ver "Testes de API no Postman" abaixo. Coleção pronta em `postman/radar-pet.postman_collection.json` (4 requests) e ambiente em `postman/radar-pet-local.postman_environment.json`, no GitHub no commit 61e5240.
- Cypress E2E, 21/12/2026: 1 teste, passou — `cypress/e2e/Radar-Pet.cy.ts`, ver "Teste E2E no Cypress" abaixo. Prova negativa feita: com a compra da Maia em 21/11/2026 o teste falhou como esperado; com a data restaurada para 18/12/2026, passou de novo.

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

### CT-03 — Sem consentimento de WhatsApp, não aparece — PASSOU (na tela)

- **Pré-condição:** cliente com compra vencida, mas sem consentimento de WhatsApp.
- **Ação:** tentar salvar o cliente no painel sem marcar a caixa de consentimento.
- **Esperado:** nenhuma oportunidade criada para esse cliente. O formulário
  já exige produto e consentimento para salvar o cliente, por desenho.
- **Obtido:** executado manualmente por Vinícius em 21/12/2026: sem marcar a caixa,
  o botão Salvar travou e mostrou "Selecione esta caixa se pretender continuar."
  O cliente não foi salvo e não entrou na Fila. Com a caixa marcada, salvou.
  Prova na API feita no Postman em 21/12/2026: POST /api/radar com `"authorized": false` devolveu 400 "Confirme a autorização de contato."; com o campo `authorized` omitido, o mesmo 400 — o código só aceita `authorized` exatamente `true`. Ver Defeito 5.
- **Evidência:** prints de 21/12/2026 (Failed to fetch do servidor caído + aviso de consentimento). Servidor dev caiu durante o teste e foi reiniciado com `npm run dev`.

### CT-04 — Rodar duas vezes não duplica — PASSOU

- **Pré-condição:** CT-01 já executado, 1 oportunidade na Fila.
- **Ação:** disparar `POST /api/n8n/radar` de novo, sem mudar nada.
- **Esperado:** 0 oportunidades criadas.
- **Obtido:** 0 oportunidades criadas (processedCustomers 2), às 12:53 em 21/12.
- **Defeito que este cenário prova:** dedup frágil (ver Defeito 1 abaixo).

### CT-05 — Editar a compra esconde a oportunidade velha — PASSOU

- **Pré-condição:** cliente com oportunidade na Fila (Cliente Teste Fila / Rex, Ração, compra 21/11/2026).
- **Ação:** editar a data da compra (testadas 01/11, 18/11, 19/11, 20/11 e 22/11) e recarregar o painel.
- **Esperado:** a oportunidade antiga, com a data antiga, não aparece mais.
- **Obtido:** executado manualmente por Vinícius em 21/12/2026: ao mudar a data e salvar,
  a oportunidade antiga sumiu da Fila em todos os testes. Ressalva registrada em 21/12:
  nenhuma data nova entrou na Fila sozinha, porque o motor não foi disparado de novo
  após a edição — a oportunidade nova só nasce com `POST /api/n8n/radar`. Prova pelo
  JSON de `GET /api/radar` (opportunityId null após a edição) ainda a fazer.
- **Defeito que este cenário prova:** oportunidade velha (ver Defeito 2 abaixo).

### CT-06 — A prioridade aparece certa na tela — PASSOU

- **Pré-condição:** oportunidade criada pelo motor, com prioridade calculada.
- **Ação:** abrir o painel em http://localhost:3000 e olhar a Fila.
- **Esperado:** a Fila mostra "Prioridade: Alta" (ou Média/Baixa), igual ao
  que o motor calculou e gravou no banco.
- **Obtido:** painel mostra "Prioridade: Alta" para o Cliente Teste Fila.
  O build passou, provando que a mudança no painel compila.
- **Defeito que este cenário prova:** prioridade sumida (ver Defeito 3 abaixo).

### CT-07 — Cada categoria tem sua janela — CONCLUÍDO POR RACIOCÍNIO (sem execução manual)

- **Pré-condição:** produtos de categorias diferentes (Ração, Antipulgas,
  Banho e tosa).
- **Ação:** disparar o motor para cada um e conferir a data prevista.
- **Esperado:** padrão 3 dias de antecedência / 30 dias de ciclo; Antipulgas 5
  dias; Banho e tosa 2 dias. Mudar uma categoria não muda as outras.
- **Obtido:** configuração por categoria aplicada no código em 21/12 e teste
  do motor alinhado para 3 dias. Vinícius validou o raciocínio por voz em 21/12:
  com compra em 24/11 e vencimento em 24/12, Antipulgas entra em 19/12, Ração em
  21/12 e Banho e tosa só em 22/12 — ou seja, em 21/12 o de Banho e tosa ainda
  não estaria na Fila. Execução manual com dois clientes não foi feita, a pedido
  dele — ele preferiu concluir pelo raciocínio e seguir para o Postman.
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
- **Prova:** CT-05, executado manualmente em 21/12/2026 (oportunidade velha sumiu do painel ao editar a data).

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
- **Prova:** CT-07, concluído por raciocínio em 21/12/2026 (execução manual com dois clientes não feita, a pedido do Vinícius).

### Defeito 5 — Caixa de consentimento não ligada ao envio (novo, 21/12)

- **Antes / agora:** em `app/page.tsx`, o `AddModal` tem `<input required type="checkbox"/>`
  sem `checked` e sem `onChange`, e o estado do formulário nem tem `authorized`.
  O `addCustomer` sempre manda `{...form, authorized: true}`.
- **Efeito:** o bloqueio do CT-03 só existe por validação do navegador. Se ela for
  contornada, o cliente seria salvo como autorizado. A API (`POST /api/radar`)
  rejeita `authorized !== true` com 400, mas o painel nunca manda `false`.
- **Prova feita:** caso negativo no Postman em 21/12/2026 — POST /api/radar com `"authorized": false` devolveu 400 "Confirme a autorização de contato."; com o campo omitido, o mesmo 400. Defeito documentado e marcado como Done no Jira (KAN-12) em 21/12/2026. A correção no painel (ligar a caixa ao envio) ainda não foi feita — o painel continua mandando sempre `authorized: true`.
- **Arquivos:** `app/page.tsx`.

### Defeito 6 — Consentimento bloqueia o cadastro inteiro (novo, 21/12)

- **Agora:** sem consentimento não dá nem para registrar a compra. Vinícius apontou:
  se o cliente não autorizou, ele ainda pode comprar — só não pode receber o
  contato de recompra no WhatsApp.
- **O certo seria:** salvar cliente + compra sem consentimento, e só bloquear a
  entrada na Fila / o envio da mensagem.
- **Arquivos:** `app/page.tsx`, `app/api/radar/route.ts`.

### Defeito 7 — Failed to fetch sem mensagem amigável (novo, 21/12)

- **Agora:** o `addCustomer` em `app/page.tsx` não tem `try/catch`. Quando o dev
  server caiu, o salvar quebrou com "UNHANDLED PROMISE REJECTION — Failed to fetch".
- **O certo seria:** mostrar "Não foi possível salvar. Verifique se o servidor está rodando."
  como o `loadRadar` já faz com `setError`.
- **Prova:** print de 21/12/2026, servidor dev caído, reiniciado com `npm run dev`.
- **Arquivos:** `app/page.tsx`.

### Observação — Cliente duplicado por telefone + pet (UX, 21/12)

- **Observado:** ao cadastrar Vinicius / Maia de novo no Postman com outro telefone (11212141214 em vez de 11999999999), a API devolveu `existingCustomer: false` e criou um segundo registro do mesmo cliente e do mesmo pet.
- **Por quê:** a dedup de cliente é por telefone + pet, não por nome — regra do sistema, não é bug de dedup.
- **Melhoria sugerida:** um cliente deveria ter um só cadastro, com as compras dentro dele; o mesmo nome com telefone diferente virando um cliente novo confunde quem usa o painel.
- **Arquivos:** `app/api/radar/route.ts`.

## Testes de API no Postman — 21/12/2026

Coleção manual "Radar Pet - Manual" (no app Postman) + coleção pronta em `postman/radar-pet.postman_collection.json` (4 requests). Servidor local em http://localhost:3000. Todos os 6 testes passaram:

1. GET /api/radar — 200. Customers com Anubis, Maia e Rex; queue só com Rex, Prioridade Alta. Maia e Anubis com opportunityId null.
2. POST /api/radar — 201 Created. `{ok: true, customerId, purchaseId, existingCustomer: false}`. Só salvar não cria oportunidade.
3. POST /api/n8n/radar com a chave (header `x-radar-key`) — 200. Nesta execução, createdOpportunities 0, porque a oportunidade do Rex já existia (dedup).
4. POST /api/n8n/radar sem a chave — 401, `{"error": "Não autorizado"}`.
5. POST /api/radar com `"authorized": false` — 400, `{"error": "Confirme a autorização de contato."}`. Com o campo omitido, o mesmo 400. Prova do Defeito 5.
6. POST /api/radar sem produto ou outro campo obrigatório — 400, "Preencha todos os campos obrigatórios."

Atenção: a coleção pronta foi corrigida antes do push — o disparo do motor usava o header errado `x-api-key`; o certo é `x-radar-key`, que é o que `app/api/n8n/radar/route.ts` lê. A chave vem do `.env.local` e nunca é commitada.

## Teste E2E no Cypress — 21/12/2026

- **Arquivo:** `cypress/e2e/Radar-Pet.cy.ts` (Cypress 16.6.0, Chrome, E2E). Commit 61e5240 no GitHub.
- **Teste:** visita http://localhost:3000 e confere que Cliente Teste Fila, Rex, "Prioridade: Alta" e "Pendente" existem na Fila, e que Maia não existe.
- **Resultado:** PASSOU — visit, GET 200 /api/radar e todas as checagens verdes.
- **Prova negativa:** ao mudar a compra da Maia para 21/11/2026 e disparar o motor, a Maia entrou na Fila e o teste FALHOU como esperado (`cy.contains('Maia').should('not.exist')` — AssertionError, "Expected not to find content: 'Maia' but continuously found it."). Com a data restaurada para 18/12/2026 e o motor disparado de novo, o teste passou novamente.
- **Jira:** KAN-16 Done, com o relato registrado pelo Vinícius; KAN-17 Done (commit + push).
