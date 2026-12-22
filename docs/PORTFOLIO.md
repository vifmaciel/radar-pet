# Radar Pet Assistido — material de portfólio

Repositório público: https://github.com/vifmaciel/radar-pet

## Resumo curto

MVP de CRM para pet shops focado em recompra recorrente, desenvolvido com React, Next.js, TypeScript, Cloudflare D1 e n8n. O sistema centraliza clientes e compras, calcula oportunidades e prepara contatos assistidos via WhatsApp. Testado com plano de testes documentado em `docs/QA.md`: 8 cenários, 7 passados e 1 concluído por raciocínio, 6 testes de API no Postman e 1 teste E2E no Cypress, todos passando em 22/12/2026.

## Descrição para currículo

Desenvolvi um CRM de recompra recorrente para pet shops com painel responsivo, API REST, persistência em Cloudflare D1 e automações n8n. Modelei o fluxo de cadastro, cálculo idempotente de oportunidades, priorização comercial, mensagens assistidas via WhatsApp e documentação de produto, segurança e operação. Documentei 8 cenários de teste em `docs/QA.md` (7 passados, 1 concluído por raciocínio), 6 testes de API no Postman e 1 teste E2E no Cypress, e acompanhei o trabalho em 26 tickets no Jira (projeto Radar Pet, chave KAN).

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
- Gestão de testes e defeitos no Jira (projeto Radar Pet, KAN).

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
- Defeito 8 encontrado em 22/12/2026 durante o CT-08: editar a data da compra não faz o cliente entrar na Fila — registrado no Jira como KAN-26, em aberto.
- Gherkin: cenários da Fila, do consentimento e das categorias em `tests/gherkin/`; primeiro teste Robot da API em `tests/robot/radar-api.robot` (commit 11ea070).
- Jira: 26 tickets (KAN-1 a KAN-26), 18 Done.

## Pontos em aberto (honestidade do projeto)

- Defeito 8 (novo, 22/12): editar a data da compra não faz o cliente entrar na Fila — registrado no Jira como KAN-26, em aberto.
- Defeito 6 (corrigido em 21/12, commit 63dadf6): sem consentimento o cadastro agora é salvo e só a entrada na Fila / o envio da mensagem é bloqueada. Ver CT-08.
- Defeito 7 (corrigido em 21/12, commit 63dadf6): salvar com o servidor fora agora mostra mensagem amigável. Teste manual CT-10 ainda a fazer.
- Defeito 5 (corrigido em 21/12, commit 63dadf6): a caixa de consentimento do painel agora está ligada ao envio e o painel manda o valor real. Ver CT-08.
- O workflow do n8n está inativo; o disparo do motor hoje é manual.
- CT-07 foi concluído por raciocínio, sem execução manual com dois clientes.

## Resultados técnicos

- Separação entre painel, API, banco e automação.
- Motor de recompra testado com cenários de autorização, duplicidade e janela de contato.
- Workflow reduzido para uma chamada segura à API, evitando multiplicação de itens no n8n.
- Banco preparado para clientes, compras, oportunidades e resultados.
- Backlog priorizado para evolução multi-pet, multi-produto e multi-loja.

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

`TypeScript` `React` `Next.js` `Cloudflare Workers` `D1` `Drizzle ORM` `n8n` `API REST` `CRM` `Automação` `Postman` `Cypress` `Jira`

## Próximos estudos que valorizam o projeto

- Testes de integração da API com D1 local.
- Autenticação e autorização multi-tenant.
- Observabilidade e trilha de auditoria.
- Corrigir o Defeito 8 (edição da compra não entra na Fila).
- Docker para o ambiente de desenvolvimento.
- Deploy em infraestrutura Cloudflare própria.
