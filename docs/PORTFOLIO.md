# Radar Pet Assistido — material de portfólio

## Resumo curto

MVP de CRM para pet shops focado em recompra recorrente, desenvolvido com React, Next.js, TypeScript, Cloudflare D1 e n8n. O sistema centraliza clientes e compras, calcula oportunidades e prepara contatos assistidos via WhatsApp.

## Descrição para currículo

Desenvolvi um CRM de recompra recorrente para pet shops com painel responsivo, API REST, persistência em Cloudflare D1 e automações n8n. Modelei o fluxo de cadastro, cálculo idempotente de oportunidades, priorização comercial, mensagens assistidas via WhatsApp e documentação de produto, segurança e operação.

## Descrição para LinkedIn ou portfólio

O Radar Pet Assistido nasceu de um problema comum em pequenos pet shops: clientes compram ração, areia, antipulgas e outros produtos recorrentes, mas a loja raramente possui um processo para entrar em contato no momento da reposição.

Criei um MVP full stack que registra clientes e compras, estima a próxima recompra, monta uma fila priorizada e permite que a equipe revise a mensagem antes de abrir o WhatsApp. A aplicação utiliza Cloudflare D1 como fonte de verdade e o n8n como agendador do processo diário.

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

`TypeScript` `React` `Next.js` `Cloudflare Workers` `D1` `Drizzle ORM` `n8n` `API REST` `CRM` `Automação`

## Próximos estudos que valorizam o projeto

- Testes de integração da API com D1 local.
- Autenticação e autorização multi-tenant.
- Observabilidade e trilha de auditoria.
- Pipeline de CI no GitHub Actions.
- Deploy em infraestrutura Cloudflare própria.
