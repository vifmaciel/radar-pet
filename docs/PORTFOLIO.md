# Radar Pet Assistido — material de portfólio

Repositório público: https://github.com/vifmaciel/radar-pet

## Resumo curto

MVP de CRM para pet shops focado em recompra recorrente, desenvolvido com React, Next.js, TypeScript, Cloudflare D1 e n8n. O sistema centraliza clientes e compras, calcula oportunidades e prepara contatos assistidos via WhatsApp. Testado com plano documentado em `docs/QA.md`: 15 cenários (14 passados e 1 concluído por raciocínio), 13 asserts de API no Postman, suíte Playwright (6 testes) e 3 testes E2E no Cypress, todos passando em 28/12/2026. 12 defeitos encontrados e documentados, 9 corrigidos e retestados, 3 em aberto. Trabalho acompanhado em 37 tickets no Jira (projeto Radar Pet, chave KAN), 30 concluídos.

## Descrição para currículo

Desenvolvi um CRM de recompra recorrente para pet shops com painel responsivo, API REST, persistência em Cloudflare D1 e automações n8n. Modelei o fluxo de cadastro, cálculo idempotente de oportunidades, priorização comercial, mensagens assistidas via WhatsApp e documentação de produto, segurança e operação. Documentei 15 cenários de teste em `docs/QA.md` (14 passados, 1 concluído por raciocínio), 13 asserts de API no Postman, suíte Playwright com 6 testes e 3 testes E2E no Cypress, e acompanhei o trabalho em 37 tickets no Jira (projeto Radar Pet, chave KAN, 30 concluídos).

## Descrição para LinkedIn ou portfólio

O Radar Pet Assistido nasceu de um problema comum em pequenos pet shops: clientes compram ração, areia, antipulgas e outros produtos recorrentes, mas a loja raramente possui um processo para entrar em contato no momento da reposição.

Criei um MVP full stack que registra clientes e compras, estima a próxima recompra, monta uma fila priorizada e permite que a equipe revise a mensagem antes de abrir o WhatsApp. A aplicação utiliza Cloudflare D1 como fonte de verdade. O n8n está previsto como agendador do processo diário; hoje o motor é disparado manualmente por `POST /api/n8n/radar` com chave, porque o workflow do n8n está inativo.

Além do desenvolvimento, estruturei oferta comercial, limites do serviço, operação mensal, conformidade, arquitetura e roadmap. O projeto também documenta de forma transparente os pontos ainda necessários antes de uma operação multiempresa.

## Competências demonstradas

- Descoberta e modelagem de produto.
- Desenvolvimento full stack com TypeScript.
- Modelagem relacional e migrações.
- APIs REST e integração com n8n.
- Idempotência e prevenção de duplicidades.
- Interface responsiva orientada a operação.
- Segurança de credenciais e autorização de contato.
- Documentação técnica e comercial.
- Evolução de protótipo local para persistência em nuvem.
- Testes de API no Postman (coleção em `postman/`).
- Teste E2E no Cypress (`cypress/e2e/Radar-Pet.cy.ts`).
- Suíte de testes com Playwright (API + cadastro na tela).
- Validação por SQL direto no banco D1 e análise de logs/observabilidade.
- Casos de borda no Postman (compra futura, compra muito vencida, ciclo zero, categoria desconhecida, duas compras do mesmo produto, data inválida).
- Ambiente de desenvolvimento em Docker.
- Gestão de testes e defeitos no Jira (projeto Radar Pet, KAN), com rastreabilidade pública em `docs/QA.md`.

## Rastreabilidade — cenários e defeitos no Jira

O board do Jira é privado e não pode ser aberto por quem não foi convidado. A rastreabilidade é pública assim: cada cenário e cada defeito abaixo cita a chave do ticket (KAN-...) e o status, e o detalhe com evidências está em `docs/QA.md`.

### Cenários (CT-01 a CT-15)

- CT-01 Cliente elegível aparece na Fila — PASSOU — KAN-1 Done
- CT-02 Antes da janela, não aparece — PASSOU — KAN-2 Done
- CT-03 Sem consentimento, não aparece — PASSOU — KAN-3 Done
- CT-04 Rodar duas vezes não duplica — PASSOU — KAN-4 Done
- CT-05 Editar a compra esconde a oportunidade velha — PASSOU — KAN-5 Done
- CT-06 A prioridade aparece certa na tela — PASSOU — KAN-6 Done
- CT-07 Cada categoria tem sua janela — CONCLUÍDO POR RACIOCÍNIO — KAN-7 Done
- CT-08 Salvar sem consentimento: entra na lista, não na Fila — PASSOU — KAN-18 Done
- CT-09 Cliente sem consentimento não entra na Fila (API) — PASSOU — KAN-19 Done
- CT-10 Servidor fora mostra mensagem amigável — PASSOU — KAN-20 Done
- CT-11 Suíte Playwright (API + cadastro na tela) — PASSOU — KAN-27 Done
- CT-12 Validação por SQL no D1 — PASSOU — KAN-28 Done
- CT-13 Cypress: cadastro completo e edição de compra — PASSOU — KAN-24 Done
- CT-14 Suite de casos de borda (6 casos) — 4 PASSOU, 2 com achado — KAN-29 Done
- CT-15 Suíte de regressão (KAN-30) — PASSOU COM ACHADO (Defeito 12) — KAN-30 Done

### Defeitos (1 a 12)

- Defeito 1 Dedup frágil — Corrigido — KAN-8 Done
- Defeito 2 Oportunidade velha ao editar a compra — Corrigido — KAN-9 Done
- Defeito 3 Prioridade não aparecia no painel — Corrigido — KAN-10 Done
- Defeito 4 Janela e ciclo fixos no código — Corrigido — KAN-11 Done
- Defeito 5 Caixa de consentimento não ligada ao envio — Corrigido (21/12, commit 63dadf6) — KAN-12 Done
- Defeito 6 Consentimento bloqueia o cadastro inteiro — Corrigido (21/12, commit 63dadf6) — KAN-13 Done
- Defeito 7 Failed to fetch sem mensagem amigável — Corrigido (21/12, commit 63dadf6) — KAN-14 Done
- Defeito 8 Editar a data da compra não faz o cliente entrar na Fila — Corrigido (22/12, commit 0571d72, reteste passou 23/12) — KAN-26 Done
- Defeito 9 Cadastrar compra nova num cliente existente sobrescreve o consentimento — Corrigido (27/12, commit f1209bd, reteste passou 27/12) — KAN-32 Done
- Defeito 10 Ciclo 0 é tratado como 30 em silêncio no POST — Em aberto — KAN-33 To Do
- Defeito 11 POST aceita data de compra inválida com 201 — Em aberto — KAN-34 To Do
- Defeito 12 Oportunidade criada não aparece na Fila com duas compras iguais no mesmo dia — Em aberto — KAN-37 To Do

Jira: 37 tickets (KAN-1 a KAN-37), 30 Done, 7 To Do (KAN-23 API.md, KAN-25 deploy + post, KAN-33 Defeito 10, KAN-34 Defeito 11, KAN-35 CV v7, KAN-36 CT-09/CT-10 no QA.md, KAN-37 Defeito 12).

## Resultados e provas — 21/12/2026

- `npm run test:radar`: 7 testes do motor, 0 falha.
- `npm test`: build passou nas 5 etapas, 9 testes, 0 falha (7 do motor + 2 de HTML renderizado).
- `npm run lint`: zerado.
- Plano de testes em `docs/QA.md`: CT-01 a CT-06 passados, CT-07 concluído por raciocínio (sem execução manual com dois clientes).
- 4 defeitos da Fila corrigidos com antes/depois: dedup frágil, oportunidade velha ao editar a compra, prioridade fora do painel e janela/ciclo fixos no código.
- Postman: 6 testes manuais, todos passaram — GET 200, POST 201, disparo do motor 200 com dedup (2º disparo criou 0), sem chave 401, sem consentimento 400, sem campo obrigatório 400.
- Cypress E2E: 1 teste, passou — Fila mostra Cliente Teste Fila / Rex com Prioridade Alta e Pendente, e Maia não aparece. Prova negativa: com a compra da Maia em 21/11/2026 o teste falhou como esperado; com a data restaurada para 18/12/2026, passou de novo.
- Prova manual da Fila: 1º disparo criou 1 oportunidade, 2º disparo criou 0.
- Jira: 17 tickets criados (CT-01 a CT-07, Defeitos 1 a 7 e Cypress KAN-15 a KAN-17), com os testes de Cypress documentados e concluídos.
- GitHub Actions: pipeline em `.github/workflows/ci.yml` que roda `npm test` a cada push na main e em pull requests, no Node 22.

## Resultados e provas — 22/12/2026

- `npm test` em 22/12/2026: 9 testes, 0 falha. `npm run lint`: 0 erros, 2 avisos (cypress.config.ts, pré-existente, sem efeito).
- CT-08 passou em 22/12/2026: cliente salvo sem consentimento entra na lista, mas não entra na Fila; controle com cliente autorizado entrou na Fila (opo-1d0568d3, Prioridade Alta).
- Defeitos 5, 6 e 7 corrigidos no código em 21/12/2026 e commitados em 22/12/2026 (commit 63dadf6): caixa de consentimento ligada ao envio, cadastro salvo sem consentimento fora da Fila, mensagem amigável com servidor fora.
- Defeito 8 encontrado em 22/12/2026 durante o CT-08: editar a data da compra não faz o cliente entrar na Fila — corrigido em 22/12/2026 (commit 0571d72), reteste passou em 23/12/2026, KAN-26 Done.
- Gherkin: cenários da Fila, do consentimento e das categorias em `tests/gherkin/`; primeiro teste Robot da API em `tests/robot/radar-api.robot` (commit 11ea070).
- Jira: 26 tickets (KAN-1 a KAN-26), 18 Done.

## Resultados e provas — 23/12 a 27/12/2026

- CT-09 passou em 23/12/2026 (KAN-19 Done): cliente salvo sem consentimento, com compra vencida, não entra na Fila — GET /api/radar mostra authorized false, opportunityId null.
- CT-10 passou em 23/12/2026 (KAN-20 Done): com o servidor parado, salvar mostra "Não foi possível salvar. Verifique se o servidor está rodando."
- GitHub Actions (KAN-21 Done): pipeline em `.github/workflows/ci.yml` roda `npm test` a cada push; 16 execuções, todas verdes até 23/12/2026. Cypress Cloud: projeto je2s66, segunda execução gravada passou 1/1 (https://cloud.cypress.io/projects/je2s66/runs/2).
- Docker (KAN-22 Done, 26/12/2026, commit 08c98fb): container sobe com `docker compose up -d` e serve o app em localhost:3000; o `vinext dev` força host "localhost" por linha de comando, então o compose passa `-H 0.0.0.0`.
- CT-11 Playwright passou em 26/12/2026 (KAN-27 Done, commit 1ef3d8c): 6 testes, 6 passaram em 7,0s (5 de API, 1 de cadastro na tela).
- CT-12 validação por SQL passou em 26/12/2026 (KAN-28 Done, commit f543b5c): 1 cliente, 1 compra, 3 oportunidades para a mesma compra — prova do Defeito 8 no banco.
- Logs e observabilidade documentados em 26/12/2026 (KAN-31 Done, commit f543b5c): resposta do motor, logs do dev server, artefatos de teste. Sem Datadog, CloudWatch ou Sentry — análise manual, sem alerta automático.
- CT-13 Cypress passou em 26/12/2026 (KAN-24 Done): 3 testes, 3 passaram em 7s — cadastro completo e edição de compra. Correção em 27/12/2026 (commit 2e44318): `clear()` não limpa input number no Cypress; ciclo corrigido de 150 para 15, reexecução 3/3 verde.
- Asserts no Postman feitos em 27/12/2026 (KAN-24 Done, commit aef9400): 13 asserts, 13 passaram — GET 3/3, Cadastro 3/3, Sem consentimento 3/3, Motor com senha 2/2, Motor sem senha 1/1 (401), Sem campo 1/1 (400).
- Defeito 9 encontrado, corrigido e retestado em 27/12/2026 (KAN-32 Done, commit f1209bd): cadastrar compra nova num cliente existente sobrescrevia o consentimento; o POST não grava mais o `authorized` de cliente existente; reteste passou (`npm test` 9/9, GET confirmou `authorized: true`).
- CT-14 suite de casos de borda feita em 27/12/2026 (KAN-29 Done): 6 casos no Postman — compra no futuro (PASSOU), compra muito vencida (PASSOU), ciclo 0 (achado: vira 30 em silêncio — Defeito 10, KAN-33), categoria fora da lista (PASSOU, cai no padrão de 30 dias), duas compras do mesmo produto (PASSOU, só a mais recente vale), data inválida (achado: POST aceita 2026-13-40 com 201 — Defeito 11, KAN-34; o motor não quebra e registra o erro em `errors`).

## Resultados e provas — 28/12/2026

- CT-15 suíte de regressão feita em 28/12/2026 (KAN-30 Done): perna automatizada verde — `npm test` 9/9, Playwright 6/6 (5,2s), Cypress 3/3 (5s); perna manual — CT-01, CT-04, CT-09, reteste do Defeito 9, CT-08, CT-05 e CT-10, todos passaram.
- Defeito 12 encontrado em 28/12/2026 durante o CT-08 da regressão (KAN-37, em aberto): com duas compras do mesmo produto na mesma data, o motor cria a oportunidade na mais recente, mas o GET mostra a primeira — a oportunidade fica invisível na Fila.
- CT-05 na regressão confirmou que o ciclo do Rex é 29, não 30 (resquício do histórico de edições); a última compra da Maia passou para 28/12/2026 (reteste do Defeito 9), com recompra prevista para 27/01/2027.
- CT-10 refeito na regressão: com o container parado, salvar mostra a mensagem amigável; restart com `docker compose up -d` e GET 200.

## Pontos em aberto (honestidade do projeto)

- Defeito 10 (novo, 27/12): ciclo 0 é tratado como 30 em silêncio no POST — KAN-33, em aberto. Decisão pendente: rejeitar com 400 ou gravar 0.
- Defeito 11 (novo, 27/12): POST aceita data de compra inválida com 201 — KAN-34, em aberto. O motor rejeita depois (registra em `errors`), mas o POST deveria validar e devolver 400.
- Defeito 12 (novo, 28/12): oportunidade criada não aparece na Fila com duas compras iguais no mesmo dia — KAN-37, em aberto. Correção provável: o GET desempatar compras de mesma data pela data de criação.
- KAN-23: `docs/API.md` ainda a escrever. KAN-25: deploy público no Cloudflare + post no LinkedIn.
- O workflow do n8n está inativo; o disparo do motor hoje é manual.
- CT-07 foi concluído por raciocínio, sem execução manual com dois clientes.
- Oportunidade antiga fica Pendente no banco quando há compra mais recente do mesmo produto (CT-14 Borda 5): não aparece na Fila, mas não é fechada — observação, não defeito.

## Resultados técnicos

- Separação entre painel, API, banco e automação.
- Motor de recompra testado com cenários de autorização, duplicidade e janela de contato.
- Workflow reduzido para uma chamada segura à API, evitando multiplicação de itens no n8n.
- Banco preparado para clientes, compras, oportunidades e resultados.
- Backlog priorizado para evolução multi-pet, multi-produto e multi-loja.
- Casos de borda cobertos (CT-14) e validação por SQL direto no banco (CT-12).
- Ambiente de desenvolvimento em Docker com o app servindo em localhost:3000.

## Sugestão de apresentação

Use de três a cinco imagens:

1. Dashboard com indicadores e fila.
2. Cadastro ou edição de cliente.
3. Tela de clientes.
4. Workflow V2 no n8n.
5. Diagrama de arquitetura do README.

Antes de capturar as telas, utilize somente dados fictícios e esconda tokens, URLs privadas e credenciais.

## Título sugerido

**Radar Pet Assistido — CRM de recompra com Next.js, Cloudflare D1 e n8n**

## Tags sugeridas

`TypeScript` `React` `Next.js` `Cloudflare Workers` `D1` `Drizzle ORM` `n8n` `API REST` `CRM` `Automação` `Postman` `Cypress` `Playwright` `Jira`

## Próximos estudos que valorizam o projeto

- Corrigir os Defeitos 10, 11 e 12 (validação de ciclo e de data no POST; desempate de compras de mesma data no GET).
- `docs/API.md` (KAN-23).
- Deploy público no Cloudflare + post no LinkedIn (KAN-25).
- Testes de integração da API com D1 local.
- Autenticação e autorização multi-tenant.
- Observabilidade e trilha de auditoria.
