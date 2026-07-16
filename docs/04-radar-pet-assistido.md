# Radar Pet Assistido

## Resultado esperado

Entregar diariamente uma lista priorizada de clientes com motivo do contato, mensagem pronta, link do WhatsApp e forma de registrar resultado.

## Jornada

1. Cliente compra.
2. Funcionário identifica pelo telefone e registra a compra.
3. n8n lê os registros em horário programado.
4. Motor estima a próxima recompra.
5. Oportunidades entram na fila.
6. Funcionário revisa e envia manualmente.
7. Resultado e valor são registrados.
8. Relatório demonstra receita recuperada.

## Primeira versão

- Fonte de verdade: Google Sheets.
- Entrada: formulário, cadastro rápido ou importação.
- Execução: agendada; não depende de webhook.
- Saída: aba `Fila de hoje` e resumo por e-mail/Telegram.
- Canal: WhatsApp em um clique.

## Métricas

- Oportunidades encontradas.
- Clientes contatados, respondidos, vendidos e reagendados.
- Receita potencial e recuperada.
- Tempo até o contato.
- Conversão por categoria e mensagem.

## Critério de sucesso do piloto

- Equipe registra ao menos 30 compras/contatos válidos.
- Fila é consultada em pelo menos 70% dos dias úteis.
- Resultados são marcados.
- Existe ao menos uma venda identificada ou aprendizado operacional claro.

