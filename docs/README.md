# Radar Pet — documentação do projeto

Esta pasta é a fonte de verdade do produto e da operação. O objetivo é impedir que o projeto cresça sem limites antes de existir validação comercial.

## Ordem de leitura

1. [Visão do negócio](01-visao-do-negocio.md)
2. [Catálogo, preços e limites](02-catalogo-precos-limites.md)
3. [Prospecção e diagnóstico](03-prospeccao-e-diagnostico.md)
4. [Radar Pet Assistido](04-radar-pet-assistido.md)
5. [Operação mensal](05-operacao-mensal.md)
6. [Arquitetura técnica](06-arquitetura-tecnica.md)
7. [Dados e planilha](07-dados-e-planilha.md)
8. [Automações n8n](08-automacoes-n8n.md)
9. [WhatsApp](09-whatsapp.md)
10. [Google local](10-google-local.md)
11. [Roadmap e critérios de aceite](11-roadmap.md)
12. [Riscos e conformidade](12-riscos-e-conformidade.md)
13. [Backlog e próximas implementações](13-backlog-e-proximas-implementacoes.md)

## Contexto do produto e implementação atual

- O primeiro nicho é pet shop e casa de ração de bairro.
- O produto principal é serviço gerenciado, não software genérico.
- A proposta inicial de serviço gerenciado usava Google Sheets como fonte de dados. O aplicativo atual usa Cloudflare D1 como fonte de dados, conforme o [README principal](../README.md).
- n8n roda nos bastidores e não é acessado pelo cliente.
- WhatsApp assistido é o padrão inicial; API oficial é adicional.
- O painel atual é um MVP de demonstração com persistência em D1. A autenticação e o isolamento entre lojas continuam no backlog.
- Nenhum plano inclui trabalho ilimitado ou garantia de faturamento/posicionamento.
