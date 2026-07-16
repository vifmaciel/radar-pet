# Workflow do Radar Pet Assistido

Arquivo para importação: `Radar-Pet-Assistido.workflow.json`.

## Depois de importar

1. Abra cada node do Google Sheets e selecione a credencial `Google Sheets account`.
2. Confirme se o documento e a aba aparecem corretamente.
3. Execute pelo node `Executar manualmente`.
4. Verifique as abas `Fila de hoje` e `Erros`.
5. Ative o workflow somente depois do teste.

O agendamento está configurado para 09:00 no fuso `America/Sao_Paulo`.
O fluxo não envia WhatsApp; ele somente prepara a fila para contato assistido.
