# Automações n8n

## Workflow 1 — Radar diário

`Schedule Trigger → Clientes → Compras → Configurações → Normalização → Cálculo → Filtro → Prioridade → Mensagem → Fila → Resumo`

## Workflow 2 — Follow-up

Seleciona contatos sem resposta após o intervalo configurado e cria no máximo um novo acompanhamento por oportunidade.

## Workflow 3 — Resumo

Informa oportunidades, atrasados, follow-ups e receita potencial por e-mail ou Telegram.

## Workflow 4 — Relatório mensal

Consolida contatos, respostas, vendas, receita recuperada e conversão por categoria.

## Tratamento de erros

- Linha inválida vai para `Erros` com motivo.
- Execução não apaga dados de origem.
- Fila usa chave idempotente para não duplicar oportunidade.
- Falha gera alerta ao operador.

## Prioridade do MVP

Construir e validar primeiro o Radar diário. Os demais entram somente após a fila funcionar com dados reais.

