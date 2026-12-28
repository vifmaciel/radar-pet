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
npm run test:playwright  # suíte Playwright: API + cadastro na tela (CT-11)
npx cypress run          # testes E2E no Cypress (CT-13, KAN-24)
```

Servidor local: `npm run dev` e abrir http://localhost:3000

Disparo manual do motor: `POST /api/n8n/radar` com a chave `N8N_API_KEY`
do `.env.local` (nunca commitar esse arquivo).

Consulta direta no banco local: `npx wrangler d1 execute DB --local --config scripts/wrangler.local.jsonc --persist-to .wrangler/state --command "SELECT ..."` (ver CT-12).

## Resultados — 21/12/2026

- `npm run test:radar`: 7 testes, 0 falha.
- `npm test`: build passou nas 5 etapas, 9 testes, 0 falha (7 do motor + 2 de HTML).
- `npm run lint`: zerado (1 erro pré-existente silenciado só naquela linha,
  com comentário explicando — React 19 setState-in-effect em page.tsx:31).
- Prova manual da Fila: 1º disparo criou 1 oportunidade, 2º disparo criou 0.
- CT-03 executado manualmente em 21/12/2026: passou na tela (bloqueio de consentimento). CT-05 executado manualmente em 21/12/2026: passou (oportunidade velha sumiu). CT-07 concluído por raciocínio em 21/12/2026, sem execução manual. Agora são 6 cenários passados (CT-01, 02, 03, 04, 05, 06) e 1 concluído por raciocínio (CT-07). Novos defeitos 5, 6 e 7 registrados.
- Postman, 21/12/2026: 6 testes manuais, todos passaram — ver "Testes de API no Postman" abaixo. Coleção pronta em `postman/radar-pet.postman_collection.json` (4 requests) e ambiente em `postman/radar-pet-local.postman_environment.json`, no GitHub no commit 61e5240.
- Cypress E2E, 21/12/2026: 1 teste, passou — `cypress/e2e/Radar-Pet.cy.ts`, ver "Teste E2E no Cypress" abaixo. Prova negativa feita: com a compra da Maia em 21/11/2026 o teste falhou como esperado; com a data restaurada para 18/12/2026, passou de novo.

## Resultados — 22/12/2026

- Correções dos Defeitos 5, 6 e 7 commitadas e no GitHub: commit 63dadf6 ("fix(consentimento): salva sem consentimento fora da Fila e mensagem amigável com servidor fora"), push 11ea070..63dadf6.
- `npm test` em 22/12/2026: 9 testes, 0 falha. `npm run lint`: 0 erros, 2 avisos (cypress.config.ts, 'on'/'config' sem uso — pré-existente, sem efeito).
- CT-08 executado manualmente em 22/12/2026: PASSOU (ver abaixo), com teste de controle. Agora são 8 cenários: 7 passados (CT-01, 02, 03, 04, 05, 06, 08) e 1 concluído por raciocínio (CT-07).
- Defeito 8 encontrado em 22/12/2026 durante o CT-08 (ver abaixo), registrado no Jira como KAN-26, em aberto.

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

### CT-08 — Salvar sem consentimento: cliente entra na lista, mas não entra na Fila — PASSOU

- **Pré-condição:** cliente novo, sem consentimento de WhatsApp, compra em 22/12/2026.
- **Ação:** salvar o cliente sem marcar a caixa e disparar `POST /api/n8n/radar`.
- **Esperado:** o cliente aparece na lista de clientes, mas nenhuma oportunidade é criada para ele.
- **Obtido:** executado manualmente por Vinícius em 22/12/2026: cliente "teste com caixa desmarcada" (pet Mística, produto sache) salvo, aparece na lista de clientes (5 registros), e o motor não criou oportunidade para ele. O cliente foi autorizado depois (caixa marcada, data editada para 22/11/2026) e o motor disparado de novo — continuou sem oportunidade (processedCustomers 5, createdOpportunities 0). Ver Defeito 8.
- **Controle:** cliente novo "Teste CT08 B" (pet Thor, produto Areia, compra 22/11/2026, ciclo 30, autorizado) entrou na Fila no disparo seguinte (processedCustomers 6, createdOpportunities 1, opo-1d0568d3, Prioridade Alta, "Hoje"). Isso prova que o fluxo funciona e que o problema é só com o registro editado. Os dois clientes de teste foram renomeados para "Teste CT08 B caixa desmarcada" (Mística) e "Teste CT08 B caixa marcada" (Thor).
- **Defeito que este cenário prova:** Defeito 8 (ver abaixo).
- **Jira:** KAN-18 Done em 22/12/2026, com o comentário do teste registrado.

### CT-09 — Cliente salvo sem consentimento não entra na Fila — PASSOU em 23/12/2026

- **Pré-condição:** cliente novo, sem consentimento de WhatsApp, compra em
  23/11/2026, ciclo de 30 dias (dentro da janela: recompra prevista para
  23/12/2026).
- **Ação:** salvar o cliente no painel sem marcar a caixa de consentimento e
  disparar `POST /api/n8n/radar`.
- **Esperado:** o cliente é salvo, mas nenhuma oportunidade é criada para ele
  e a Fila não muda.
- **Obtido:** executado manualmente por Vinícius em 23/12/2026: cliente
  "CT-09 — Checkbox desmarcado envia authorized false" (pet CT-09, produto
  Sache, compra 23/11/2026, ciclo 30) salvo sem marcar a caixa; o GET
  /api/radar mostra `authorized: false`, lastPurchase 2026-11-23 e
  opportunityId null; o motor processou 6 e criou 0; a Fila continuou com
  3 oportunidades. Detalhe do teste: a compra primeiro foi lançada com a data
  de hoje, e ele percebeu que uma compra de hoje não prova nada sobre o
  consentimento pelo motor — editou a data para 23/11 para colocar a compra
  dentro da janela.
- **Reteste (CT-15, 28/12/2026):** cliente novo "Regressão CT-09"
  (11977778888, pet Regressão, Gato, Sache, 2026-11-22, ciclo 30,
  authorized false) → POST 201, existingCustomer false; GET com authorized
  false e opportunityId null; motor created 0.
- **Defeito que este cenário prova:** Defeito 6 (ver abaixo) — a correção é
  o commit 63dadf6 (22/12/2026).
- **Jira:** KAN-19 Done em 23/12/2026, com o comentário do teste registrado.

### CT-10 — Servidor fora mostra mensagem amigável — PASSOU em 23/12/2026

- **Pré-condição:** servidor dev parado.
- **Ação:** tentar salvar um cliente no painel com o servidor fora.
- **Esperado:** o painel mostra "Não foi possível salvar. Verifique se o
  servidor está rodando." em vez do erro cru "Failed to fetch".
- **Obtido:** executado manualmente por Vinícius em 23/12/2026: com o
  servidor parado, salvar no painel mostrou a mensagem amigável, e não o
  "Failed to fetch" de antes.
- **Reteste (CT-15, 28/12/2026):** container parado com `docker compose down`;
  salvar no painel já aberto mostrou "Não foi possível salvar. Verifique se o
  servidor está rodando."; o app não quebrou e o cliente "teste" não foi salvo;
  restart com `docker compose up -d`; GET 200, Fila com 6, Rex com expectedAt
  2026-12-20.
- **Defeito que este cenário prova:** Defeito 7 (ver abaixo) — a correção é
  o commit 63dadf6 (22/12/2026).
- **Jira:** KAN-20 Done em 23/12/2026, com o comentário do teste registrado.

### CT-11 — Suíte Playwright (API + cadastro na tela) — PASSOU em 26/12/2026

- Arquivos: `playwright.config.ts`, `tests/playwright/radar-pet.spec.ts`
- 6 testes, 6 passaram: POST cria cliente com autorização (201), POST sem autorização salva o cadastro e não entra na Fila, POST sem nome (400), POST com telefone inválido (400), GET lista clientes e fila, cadastro na tela aparece na lista de Clientes.
- Comando: `npm run test:playwright` (6 passed em 7,0s).
- Ajustes durante a execução: o seletor do campo WhatsApp achou também o checkbox de consentimento (o texto contém "WhatsApp") — trocado para `getByRole("textbox")`; o clique em "Novo cliente" caiu antes da hidratação do React e o modal não abriu — o teste agora clica até o modal aparecer.
- **Jira:** KAN-27 Done em 26/12/2026, com o comentário do teste registrado.

### CT-12 — Validação por SQL (cliente, compra e oportunidades) — PASSOU em 26/12/2026

- Objetivo: provar direto no banco local (D1) que a Mística tem 1 compra só e 3 oportunidades para essa mesma compra — a evidência do Defeito 8.
- Comando: `npx wrangler d1 execute DB --local --config scripts/wrangler.local.jsonc --persist-to .wrangler/state --command "SELECT ..."`
- Consulta 1 — cliente: `SELECT id, name, phone, pet, authorized, active FROM customers WHERE pet LIKE '%Mistic%';` — 1 linha: Teste CT-08 B caixa desmarcada, pet Mistica, authorized 1, active 1.
- Consulta 2 — compras: `SELECT id, product, category, purchased_at, cycle_days FROM purchases WHERE customer_id = 'cli-310f9ab6-2f29-4aab-9615-77dc5b3345af';` — 1 linha: sache, Sachês, 2026-11-22, ciclo 30.
- Consulta 3 — oportunidades: `SELECT id, expected_at, priority, status FROM opportunities WHERE purchase_id = 'com-a5031f76-8b7a-42cd-a9f6-f50dab66bfa0';` — 3 linhas, todas Pendente, Alta: previsto 2026-12-20, 2026-12-21 e 2026-12-22.
- Veredito: PASSOU. Os dados confirmam a causa do Defeito 8: cada disparo do motor criou uma oportunidade nova porque a data editada mudou o expectedAt e a dedup por (purchaseId, expectedAt) não reconheceu a antiga.
- **Jira:** KAN-28 Done em 26/12/2026, com o comentário do teste registrado.

### CT-13 — Cypress: cadastro completo e edição de compra (KAN-24) — PASSOU em 26/12/2026

- Arquivo: `cypress/e2e/cadastro-edicao.cy.ts`
- 2 testes, 2 passaram: cadastro completo pelo painel aparece na lista de Clientes; edição da compra do cliente cadastrado aparece na lista de Clientes.
- Comando: `npx cypress run` (3 testes no total com o antigo da Fila, 3 passaram em 7s).
- Detalhe: o teste espera a Fila carregar antes de clicar em "Novo cliente" — a Fila só renderiza depois da hidratação do React e do carregamento da API, então o clique nunca cai antes da hora. O cliente de teste usa nome com timestamp para não duplicar em reexecuções.
- Correção 27/12/2026: o `clear()` não limpa input number no Cypress — o ciclo do cliente de teste ficou 150 em vez de 15; trocado por `.invoke('val', '').type('15')`, reexecução 3/3 verde, commit 2e44318 (push 780370f..2e44318). Ciclo 15 confirmado no GET /api/radar.
- **Jira:** KAN-24, parte do Cypress pronta em 26/12/2026; asserts no Postman feitos em 27/12/2026 (ver "Testes de API no Postman" abaixo) — registrado e movido para Done em 27/12/2026.

### CT-14 — Suite de casos de borda (Postman + painel + motor) — 27/12/2026

- Objetivo: testar os limites da API e do motor — entradas no limite onde o sistema costuma quebrar. 6 casos, executados à mão no Postman (coleção "Radar Pet - Manual"), com POST, motor e GET em cada um. Requests "Borda 1" a "Borda 6" na coleção.
- Borda 1, compra no futuro (lastPurchase 2026-12-28, ciclo 30): PASSOU — POST 201 (cliente Borda Futuro, 11988880001, purchaseId com-2fb11c9d), motor 200, GET mostra opportunityId null, expectedAt null — fora da Fila.
- Borda 2, compra muito vencida (lastPurchase 2026-09-28, ciclo 30): PASSOU — POST 201 (cliente Borda Vencida, 11988880002, purchaseId com-92c10dcf), motor criou opo-d2139b55, expectedAt 2026-10-28, prioridade Alta, na Fila.
- Borda 3, ciclo 0 (lastPurchase 2026-11-22, ciclo 0): CONCLUÍDO COM ACHADO — POST 201 (cliente Borda Ciclo Zero, 11988880003, purchaseId com-e3789da8), mas o GET mostra cycle 30: o ciclo 0 é substituído pelo padrão em silêncio. O motor criou opo-505c1fbc (expectedAt 2026-12-22, Alta). Virou o Defeito 10 (KAN-33).
- Borda 4, categoria fora da lista (produto Brinquedo Mordedor, categoria Brinquedos, lastPurchase 2026-11-25, ciclo 30): PASSOU — POST 201 (cliente Borda Categoria, 11988880004, purchaseId com-b3a86b92), motor criou opo-5dfd74c5, expectedAt 2026-12-25 (ciclo padrão de 30 dias), prioridade Alta, na Fila.
- Borda 5, duas compras do mesmo produto: PASSOU — 1ª compra (lastPurchase 2026-11-22) criou opo-9e895c04 (expectedAt 2026-12-22, Alta); 2ª compra (lastPurchase 2026-12-10, mesmo cliente e produto, existingCustomer true, purchaseId com-e8357c68) não criou oportunidade nova — só vence 09/01/2027, elegível a partir de 06/01 (lead de 3 dias); a cliente aparece 1 vez só no GET, com a compra mais recente, e saiu da Fila. Observação: a oportunidade antiga (opo-9e895c04) continua Pendente no banco, sem aparecer na Fila.
- Borda 6, data inválida (lastPurchase 2026-13-40): CONCLUÍDO COM ACHADO — POST aceitou com 201 e gravou a data impossível (cliente Borda Data Invalida, 11988880006, purchaseId com-47464d98); o motor não quebrou — processou 17 clientes, criou 0 e registrou o erro em errors (origem Compras, motivo "Compra, cliente, data ou categoria inválida"); o GET mostra a cliente com lastPurchase "2026-13-40", opportunityId null, fora da Fila. Virou o Defeito 11 (KAN-34).
- Veredito: 4 casos passaram, 2 com achado (Defeitos 10 e 11, em aberto). Nenhum caso quebrou o motor ou a API.
- **Jira:** KAN-29 Done em 27/12/2026, com o comentário do teste registrado.

### CT-15 — Suíte de regressão (KAN-30) — 28/12/2026

- Objetivo: rodar a regressão completa depois do conserto do Defeito 9, antes de cada commit — perna automatizada (npm test, Playwright, Cypress) + perna manual (CT-01, CT-04, CT-05, CT-08, CT-09, CT-10 e reteste do Defeito 9).
- Perna automatizada, 28/12/2026, tudo verde: `npm test` 9/9 (build passou nas 5 etapas, 306,9ms); Playwright 6/6 (5,2s); Cypress 3/3 (5s: cadastro-edicao 2 + Radar-Pet 1).
- CT-01 — PASSOU (09:58): Fila com 6 oportunidades (Borda Vencida 61d, Rex 8d, Mística 6d, Thor 6d, Borda Ciclo Zero 6d, Borda Categoria 3d), todas Alta/Pendente; Maia fora da Fila; 24 clientes na lista.
- CT-04 — PASSOU (09:59): motor 2 vezes, processed 19, created 0 nas duas.
- CT-09 — PASSOU (10:02): cliente novo "Regressão CT-09" (11977778888, pet Regressão, Gato, Sache, 2026-11-22, ciclo 30, authorized false) → POST 201, existingCustomer false; GET com authorized false e opportunityId null; motor created 0.
- Reteste do Defeito 9 — PASSOU (10:03): POST Vinicius/Maia (11212141214, Ração, 2026-12-28, ciclo 30, authorized false) → 201, existingCustomer true; motor created 0; GET com authorized ainda true e compra nova com-78f15deb — o POST não sobrescreveu o consentimento.
- CT-08 — PASSOU COM ACHADO (10:05–10:08): cliente novo "Regressão CT-08" (11977779999, mesmo formato, 2026-11-22, ciclo 30, authorized false) → POST 201; motor created 0; edição no painel (caixa marcada) → authorized true; motor created 1 (opo-cf856082). Achado: a oportunidade criada não aparece na Fila nem no GET — virou o Defeito 12 (ver abaixo). No meio, o reenvio do POST com authorized: true criou uma segunda compra (com-e5873ab5) e provou que o POST não autoriza cliente existente (GET continuou authorized false).
- CT-05 — PASSOU (10:10–10:14): compra do Rex editada de 21/11 para 20/11 (ciclo 29 mantido); motor atualizou a oportunidade (updated 1, opo-3fb0e508, expectedAt 2026-12-19, created 0); ao restaurar para 21/11, a oportunidade sumiu da Fila (5 itens, Rex fora, opportunityId null); motor atualizou de volta (updated 1, expectedAt 2026-12-20) e o Rex voltou à Fila com 6. Achado: o ciclo do Rex é 29, não 30 — resquício do histórico de edições do CT-05; ao editar, manter o ciclo em 29.
- CT-10 — PASSOU (10:15–10:16): container parado com `docker compose down`; salvar no painel já aberto mostrou "Não foi possível salvar. Verifique se o servidor está rodando."; o app não quebrou e o cliente "teste" não foi salvo; restart com `docker compose up -d`; GET 200, Fila com 6, Rex com expectedAt 2026-12-20.
- Observações: a última compra da Maia agora é 2026-12-28 (reteste do Defeito 9), recompra prevista para 27/01/2027 — cada reteste por POST cria uma compra nova e move essa data. O erro da Borda Data Inválida ("Compra, cliente, data ou categoria inválida", com-47464d98) apareceu em todos os disparos do motor (Defeito 11, em aberto).
- Veredito: regressão passou, com 1 defeito novo (Defeito 12).
- **Jira:** KAN-30 Done em 28/12/2026, com o comentário do teste registrado.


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

- **Correção feita no código em 21/12/2026 e commitada em 22/12/2026 (commit 63dadf6):** checkbox ligada ao estado `authorized` e `addCustomer` manda o valor real. Com a correção, POST /api/radar com `"authorized": false` devolve 201 e o cliente é salvo fora da Fila — a regra do 400 deixou de existir por decisão do Defeito 6. Ver CT-08.

### Defeito 6 — Consentimento bloqueia o cadastro inteiro (novo, 21/12)

- **Agora:** sem consentimento não dá nem para registrar a compra. Vinícius apontou:
  se o cliente não autorizou, ele ainda pode comprar — só não pode receber o
  contato de recompra no WhatsApp.
- **O certo seria:** salvar cliente + compra sem consentimento, e só bloquear a
  entrada na Fila / o envio da mensagem.
- **Arquivos:** `app/page.tsx`, `app/api/radar/route.ts`.

- **Correção feita em 21/12/2026, commit 63dadf6 (22/12):** o `required` foi removido da caixa, a API não bloqueia mais sem consentimento (`authorized: false` devolve 201) e a rota do motor já filtra só `authorized = true`, então o cliente salvo sem consentimento nunca entra na Fila. Ver CT-08.

### Defeito 7 — Failed to fetch sem mensagem amigável (novo, 21/12)

- **Agora:** o `addCustomer` em `app/page.tsx` não tem `try/catch`. Quando o dev
  server caiu, o salvar quebrou com "UNHANDLED PROMISE REJECTION — Failed to fetch".
- **O certo seria:** mostrar "Não foi possível salvar. Verifique se o servidor está rodando."
  como o `loadRadar` já faz com `setError`.
- **Prova:** print de 21/12/2026, servidor dev caído, reiniciado com `npm run dev`.
- **Arquivos:** `app/page.tsx`.

- **Correção feita em 21/12/2026, commit 63dadf6 (22/12):** `addCustomer` agora tem `try/catch` e mostra "Não foi possível salvar. Verifique se o servidor está rodando." Teste manual (CT-10) passou em 23/12/2026 (KAN-20 Done).

### Defeito 8 — Editar a data da compra não faz o cliente entrar na Fila (novo, 22/12)

- **Agora:** ao editar a data da compra de um cliente (de 22/12/2026 para 22/11/2026) e marcar a autorização, o painel mostra a data nova e o GET /api/radar confirma lastPurchase 2026-11-22 e authorized true, mas o motor não cria a oportunidade em duas execuções (processedCustomers 5 e depois 6, createdOpportunities 0 para ela).
- **Controle:** o cliente Thor, cadastrado do zero com a mesma data (22/11/2026) e autorizado, entrou na Fila no disparo seguinte (opo-1d0568d3, Prioridade Alta). A reprodução do motor com os dados exatos do JSON cria a oportunidade da Mística (prevista 21/12/2026, Alta), então o motor está certo e a rota alimenta o motor com um dado diferente do que o painel mostra.
- **Causa confirmada em 22/12/2026 (consulta direta no D1):** a Mistia tem 1 compra so (22/11/2026, ciclo 30) e 3 oportunidades para essa mesma compra (previstas 21/12, 22/12 e 19/12, todas Pendente, criadas as 08:54:31, 08:54:44 e 08:55:11). Cada disparo do motor criou uma oportunidade nova porque a data da compra foi editada entre os disparos e a dedup e por compra + data prevista. Mudando a data, a dedup nao reconhece a oportunidade antiga. O GET junta uma linha por oportunidade e fica com a primeira, e o teste de velha esconde a cliente porque a primeira oportunidade (21/12) nao bate com a prevista atual (22/12), mesmo existindo a oportunidade certa (22/12). Cliente autorizado (1) e ativo (1), descartado. Correcao a fazer: o motor deve atualizar a oportunidade da compra em vez de criar outra, e o GET deve escolher a oportunidade com a data prevista atual.
- **Correção feita em 22/12/2026, commit 0571d72 (push 23/12, 9e770b7..0571d72):** a rota do motor (`app/api/n8n/radar/route.ts`) agora, antes de inserir, verifica se já existe oportunidade com o mesmo `purchaseId + expectedAt` (pula) ou alguma oportunidade Pendente para a compra (atualiza a mais recente: expectedAt, prioridade, mensagem, updatedAt); a resposta também informa `updatedOpportunities` / `updatedOpportunityIds`. O GET (`app/api/radar/route.ts`) prefere, entre as linhas da mesma compra, a que tem o expectedAt igual ao previsto atual. O motor em si não mudou.
- **Reteste em 23/12/2026 — PASSOU:** `npm test` 9/9; com a Mística autorizada, o motor processou 6, criou 0 e ela apareceu na Fila; sem autorização, processou 5 e ela continuou na Fila (desmarcar não apaga a oportunidade que já existe); com a data editada para 20/11/2026 e autorizada, o motor atualizou 1 (opo-27e7835e), criou 0 e ela voltou à Fila com previsto 20/12; com a data restaurada para 22/11/2026, processou 6, criou 0 e atualizou 0 (a oportunidade de 22/12 já existia) e ela ficou na Fila com 22/12, 1 dia atrasada, Prioridade Alta.
- **Prova:** prints e JSON de 22/12 e 23/12/2026 (GET /api/radar, Postman e painel). Registrado no Jira como KAN-26 — reteste passou em 23/12/2026 e o KAN-26 está Done.
- **Arquivos:** `app/page.tsx`, `app/api/radar/route.ts`, `automation/purchase-selection.mjs`.

### Defeito 9 — Cadastrar compra nova num cliente existente sobrescreve o consentimento (novo, 27/12)

- **Agora:** o `POST /api/radar` reutiliza o cliente existente quando o telefone + pet já existem (`existingCustomer: true`) e grava o `authorized` com o valor que veio no corpo da request.
- **Efeito:** lançar uma compra nova num cliente que já autorizou, com `"authorized": false` no corpo, vira o `authorized` dele para `false` sem avisar — o cliente deixa de entrar na Fila. Prova em 27/12/2026: o cliente Vinicius / Maia (cli-bebe1613) estava com `authorized: true`; depois do POST "Cadastro Sem consentimento" (`authorized: false`), o GET /api/radar mostrou `authorized: false` para ele; reenviando o Cadastro com `"authorized": true`, voltou para `true` — o sobrescrito funciona nos dois sentidos, confirmando o comportamento.
- **Impacto:** se ficasse `false`, o Vinicius / Maia não entraria na Fila em janeiro (recompra vence em 17/01/2027). Dado restaurado em 27/12/2026 (`authorized: true` de novo, confirmado no GET).
- **O certo seria:** lançar uma compra nova não deveria mudar o consentimento do cliente; o `authorized` só deveria mudar numa edição explícita (tela de edição / PATCH).
- **Correção feita em 27/12/2026:** no `POST /api/radar` (`app/api/radar/route.ts`), ao reutilizar um cliente existente o update não grava mais o `authorized` — só nome, espécie e ativo. O insert de cliente novo continua usando o `authorized` do corpo, e o PATCH (edição explícita) continua podendo mudar o consentimento — esse é o caminho certo para mudar. `npm test` depois da correção: 9/9.
- **Reteste em 27/12/2026 — PASSOU:** servidor local reiniciado na porta 3000 com o código novo (a porta estava ocupada pelo container Docker radar-pet-1, parado com `docker compose down`); POST "Cadastro Sem consentimento" (`authorized: false`) devolveu 201 (2/2 asserts, `existingCustomer: true`, compra nova com-b8d8d5cd) e o GET /api/radar mostrou o Vinicius / Maia com `authorized: true` — o consentimento não foi sobrescrito.
- **Jira:** KAN-32, registrado em 27/12/2026.
- **Arquivos:** `app/api/radar/route.ts`.

### Defeito 10 — Ciclo 0 é tratado como 30 em silêncio no POST (novo, 27/12)

- **Agora:** o `POST /api/radar` com `cycle` 0 retorna 201 e grava a compra, mas o GET /api/radar devolve `cycle` 30 para essa mesma compra — o valor enviado é substituído pelo padrão sem nenhum aviso.
- **Prova:** CT-14 Borda 3, em 27/12/2026 — POST com lastPurchase 2026-11-22 e cycle 0 (cliente Borda Ciclo Zero, 11988880003, purchaseId com-e3789da8) devolveu 201; o GET mostrou `cycle` 30; o motor criou opo-505c1fbc com expectedAt 2026-12-22 (22/11 + 30 dias), prioridade Alta.
- **O certo seria:** ou rejeitar cycle 0 com 400, ou gravar 0. Decisão 28/12: rejeitar com 400.
- **Correção (28/12):** `parseCycle` em `app/api/radar/route.ts` — sem ciclo, 30; com ciclo, tem que ser inteiro maior que zero, senão 400. Vale para o POST e para o PATCH.
- **Reteste (28/12):** PASSOU — Borda 3 reenviada no Postman devolveu 400 com o erro "Ciclo inválido: informe um número inteiro maior que zero."; edição no painel com ciclo 0 não salvou.
- **Jira:** KAN-33, Done em 28/12/2026.
- **Arquivos:** `app/api/radar/route.ts`.

### Defeito 11 — POST aceita data de compra inválida com 201 (novo, 27/12)

- **Agora:** o `POST /api/radar` com `lastPurchase` "2026-13-40" (mês 13, dia 40) retorna 201 e grava a data impossível no banco.
- **Prova:** CT-14 Borda 6, em 27/12/2026 — POST com lastPurchase 2026-13-40 (cliente Borda Data Invalida, 11988880006, purchaseId com-47464d98) devolveu 201; o GET mostra a cliente com lastPurchase "2026-13-40", opportunityId null, fora da Fila; o motor processou 17 clientes, criou 0 e registrou o erro em errors (origem Compras, motivo "Compra, cliente, data ou categoria inválida") — o motor se defende bem e não quebra.
- **O certo seria:** o POST validar a data e devolver 400 para data inválida, em vez de gravar e deixar o motor rejeitar depois.
- **Correção (28/12):** `isValidDate` em `app/api/radar/route.ts` — a data tem que existir no calendário (AAAA-MM-DD), senão 400. Vale para o POST e para o PATCH.
- **Reteste (28/12):** PASSOU — Borda 6 reenviada no Postman devolveu 400 com o erro "Data da compra inválida."
- **Jira:** KAN-34, Done em 28/12/2026.
- **Arquivos:** `app/api/radar/route.ts`.

### Defeito 12 — Oportunidade criada não aparece na Fila quando há duas compras iguais no mesmo dia (novo, 28/12)

- **Agora:** quando um cliente tem duas compras do mesmo produto na mesma data, o motor cria a oportunidade na compra mais recente, mas o GET /api/radar mostra a primeira compra — e a oportunidade fica invisível na lista de clientes e na Fila.
- **Prova:** CT-15 (regressão do CT-08), em 28/12/2026 — cliente "Regressão CT-08" (11977779999, pet Regressão, Gato, Sache, 2026-11-22, ciclo 30): 1ª compra com-a1bed56e (POST 201) e 2ª compra com-e5873ab5 (reenvio do POST com authorized: true, também 201); após autorizar no painel, o motor criou opo-cf856082 (processed 20, created 1); o GET mostra a cliente com purchaseId com-a1bed56e e opportunityId null, e a Fila continua com 6 — a oportunidade não aparece em lugar nenhum.
- **Causa provável:** o motor escolhe a compra mais recente (por data de criação) e o GET desempata as compras de mesma data pela primeira que encontra — os dois discordam sobre qual compra é "a mais recente".
- **O certo seria:** o GET desempatar compras de mesma data pela data de criação (a mais recente), igual ao motor, para a oportunidade aparecer.
- **Correção (28/12):** o GET em `app/api/radar/route.ts` passou a ordenar por data da compra, data de criação e id — o mesmo desempate do motor (`automation/purchase-selection.mjs`).
- **Reteste (28/12):** PASSOU — GET mostrou o Regressão CT-08 com purchaseId com-e5873ab5 e opportunityId opo-cf856082, e a Fila com 7 itens.
- **Jira:** KAN-37, Done em 28/12/2026.
- **Arquivos:** `app/api/radar/route.ts`.


### Observação — Cliente duplicado por telefone + pet (UX, 21/12)

- **Observado:** ao cadastrar Vinicius / Maia de novo no Postman com outro telefone (11212141214 em vez de 11999999999), a API devolveu `existingCustomer: false` e criou um segundo registro do mesmo cliente e do mesmo pet.
- **Por quê:** a dedup de cliente é por telefone + pet, não por nome — regra do sistema, não é bug de dedup.
- **Melhoria sugerida:** um cliente deveria ter um só cadastro, com as compras dentro dele; o mesmo nome com telefone diferente virando um cliente novo confunde quem usa o painel.
- **Arquivos:** `app/api/radar/route.ts`.

## Melhoria de projeto — Selecionar cliente existente por telefone (documentada em 22/12/2026, para a Sprint 4)

- **Problema:** hoje o painel só permite cadastrar cliente novo, e cada cadastro novo sempre cria uma compra. Não há como escolher um cliente que já existe e lançar uma compra nova nele. O painel mostra só a compra mais recente de cada cliente; as compras anteriores ficam escondidas.
- **Proposta:** selecionar o cliente existente por telefone (o contato é por WhatsApp), mostrando nome e pet para confirmar. Nome e nome de pet repetem, então não servem sozinhos como identificação. Lançar a compra nova dentro do cliente selecionado, sem cadastrar de novo. Mostrar o histórico de compras do cliente no painel.
- **Nota técnica:** o banco já aceita várias compras por cliente (tabela de compras com customerId); é mudança de interface e de API, não de banco.
- **Custo:** mudar a interface invalida os testes manuais de cadastro e edição (CT-03, CT-05, CT-09, CT-10), que teriam que ser refeitos como regressão na Sprint 4. Os testes da Fila e os automatizados (motor, Postman, Cypress) não mudam.
- **Status:** documentado em 22/12/2026. Fazer na Sprint 4, depois de fechar a Sprint 3 (tickets a criar).

## Testes de API no Postman — 21/12/2026

Coleção manual "Radar Pet - Manual" (no app Postman) + coleção pronta em `postman/radar-pet.postman_collection.json` (4 requests). Servidor local em http://localhost:3000. Todos os 6 testes passaram:

1. GET /api/radar — 200. Customers com Anubis, Maia e Rex; queue só com Rex, Prioridade Alta. Maia e Anubis com opportunityId null.
2. POST /api/radar — 201 Created. `{ok: true, customerId, purchaseId, existingCustomer: false}`. Só salvar não cria oportunidade.
3. POST /api/n8n/radar com a chave (header `x-radar-key`) — 200. Nesta execução, createdOpportunities 0, porque a oportunidade do Rex já existia (dedup).
4. POST /api/n8n/radar sem a chave — 401, `{"error": "Não autorizado"}`.
5. POST /api/radar com `"authorized": false` — 400, `{"error": "Confirme a autorização de contato."}`. Com o campo omitido, o mesmo 400. Prova do Defeito 5.
6. POST /api/radar sem produto ou outro campo obrigatório — 400, "Preencha todos os campos obrigatórios."

Atenção: a coleção pronta foi corrigida antes do push — o disparo do motor usava o header errado `x-api-key`; o certo é `x-radar-key`, que é o que `app/api/n8n/radar/route.ts` lê. A chave vem do `.env.local` e nunca é commitada.

## Asserts automatizados no Postman — 27/12/2026 (KAN-24)

Os 6 testes manuais de 21/12 viraram asserts na coleção manual "Radar Pet - Manual" (no app Postman), escritos à mão, um status + um de conteúdo por request. 13 asserts, 13 passaram:

1. GET /api/radar — 3 asserts, 3 passaram: status 200; corpo tem `customers` e `queue`; tempo de resposta menor que 500ms (377ms). O assert de tempo foi sugerido pelo próprio Postman e aprovado.
2. POST /api/radar (Cadastro) — 3 asserts, 3 passaram: status 201; `ok` true e `customerId`; `purchaseId` e `existingCustomer` (o terceiro sugerido pelo Postman e aplicado). O corpo da request estava com `"authorized": false` por engano — corrigido para `true` antes de enviar. O POST reutilizou o cliente Vinicius existente (`existingCustomer: true`) e lançou uma compra nova nele.
3. POST /api/radar (Cadastro Sem consentimento) — 3 asserts, 3 passaram: status 201 (não 400 — a regra antiga acabou no conserto do Defeito 6); corpo é JSON válido; corpo tem `ok` true, `customerId`, `purchaseId` e `existingCustomer`.
4. POST /api/n8n/radar com a chave — 2 asserts, 2 passaram: status 200; corpo tem `processedCustomers` e `createdOpportunities`. Nesta execução, processed 11, created 0, `errors` vazio — certo, nenhum cliente novo vencendo.
5. POST /api/n8n/radar sem a chave — 1 assert, 1 passou: status 401, `{"error": "Não autorizado"}`. Atenção: na primeira tentativa a request voltou 200 porque ainda estava mandando o header `x-radar-key` — a chave foi removida dos Headers e o 401 veio. As sugestões do Postman para "corrigir" o assert para 200 e para adicionar a chave de volta não foram aplicadas: o teste estava certo e a request estava errada.
6. POST /api/radar sem campo obrigatório — 1 assert, 1 passou: status 400, `{"error": "Preencha todos os campos obrigatórios."}`. Request nova na coleção ("Cadastro sem campo"), duplicada do Cadastro com o campo `phone` removido do corpo.

A prova de que o sem consentimento salva `authorized: false` está no GET /api/radar — e revelou o Defeito 9 (ver acima): o POST sobrescreveu o `authorized` do cliente Vinicius existente para `false`, restaurado depois para `true`.

Atenção: a coleção manual vive só no app Postman, não está no GitHub — e não deve ser exportada para lá como está, porque a request do motor tem a chave `x-radar-key` nos Headers. A coleção pronta do repo (`postman/radar-pet.postman_collection.json`) continua separada, sem chave.

## Teste E2E no Cypress — 21/12/2026

- **Arquivo:** `cypress/e2e/Radar-Pet.cy.ts` (Cypress 16.6.0, Chrome, E2E). Commit 61e5240 no GitHub.
- **Teste:** visita http://localhost:3000 e confere que Cliente Teste Fila, Rex, "Prioridade: Alta" e "Pendente" existem na Fila, e que Maia não existe.
- **Resultado:** PASSOU — visit, GET 200 /api/radar e todas as checagens verdes.
- **Prova negativa:** ao mudar a compra da Maia para 21/11/2026 e disparar o motor, a Maia entrou na Fila e o teste FALHOU como esperado (`cy.contains('Maia').should('not.exist')` — AssertionError, "Expected not to find content: 'Maia' but continuously found it."). Com a data restaurada para 18/12/2026 e o motor disparado de novo, o teste passou novamente.
- **Jira:** KAN-16 Done, com o relato registrado pelo Vinícius; KAN-17 Done (commit + push).

## Cenários em Gherkin e teste Robot — 22/12/2026

- Os cenários da Fila também estão escritos em Gherkin (BDD), em `tests/gherkin/`: `fila.feature` (CT-01, CT-02, CT-04, CT-06), `consentimento.feature` (CT-08, CT-09) e `categorias.feature` (CT-07). São especificações — ainda não estão ligadas a um executor (Robot/Cucumber).
- Primeiro teste Robot da API em `tests/robot/radar-api.robot`: GET /api/radar e confere se a Fila tem prioridade Alta. Para rodar: `pip install robotframework robotframework-requests` e `robot radar-api.robot` com o servidor dev rodando. Execução no PC ainda a fazer.
- Commit 11ea070 no GitHub.

## Logs e observabilidade — como analisar (KAN-31, 26/12/2026)

Não há Datadog, CloudWatch ou Sentry no projeto — os logs são lidos onde são produzidos. O que existe:

- **Resposta do motor (`POST /api/n8n/radar`):** o principal observável. Devolve `processedCustomers`, `createdOpportunities`, `updatedOpportunities`, `errors` e `executedAt`. O campo `errors` mostra as falhas por cliente; `errors: {}` vazio significa que nenhum item falhou. Exemplos reais: CT-08 (processed 4/5/6, created 0/1) e o reteste do Defeito 8 (updated 1, created 0).
- **Terminal do dev server (`npm run dev` ou `docker compose logs`):** subida do vinext, URL local, erros de inicialização. Exemplos reais: o `workerd ENOENT` no Docker com a base Alpine (trocada para node:22-slim) e os erros `SIGTERM` quando o container é parado com Ctrl+C.
- **Painel (navegador):** erros de API viram mensagem amigável no topo do painel ("Não foi possível salvar. Verifique se o servidor está rodando.") — não há `console.*` instrumentado no código; o erro é mostrado na tela, não no console.
- **GitHub Actions:** cada push roda o CI; o log de cada execução mostra qual etapa falhou. 16 execuções, todas verdes até 23/12/2026.
- **Testes:** Playwright grava `test-results/.../error-context.md` com o snapshot da página na falha e trace na primeira repetição; Cypress Cloud guarda Test Replay e prints das execuções gravadas.
- **Banco local:** o resultado dos comandos `wrangler d1 execute` (ver CT-12) é o log da consulta.

**Limite conhecido:** sem ferramenta centralizada, não há alerta automático nem retenção de logs — a análise é manual, na hora do teste ou do incidente.
