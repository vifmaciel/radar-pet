# Arquitetura técnica

## MVP sem custo

```text
Google Form / importação
          ↓
     Google Sheets
          ↓
   n8n no computador
          ↓
Fila de hoje + resumo
          ↓
WhatsApp assistido
```

## Responsabilidades

- Google Sheets: dados operacionais.
- n8n: regras, agendamento, fila, alertas e relatórios.
- Computador: hospeda o n8n inicialmente e deve estar ligado no horário.
- Cloudflare/Sites: demonstração visual, não banco do MVP.

## Webhook

Não é necessário no MVP. Será usado quando uma interface precisar registrar dados imediatamente, um sistema externo emitir eventos ou a API oficial do WhatsApp devolver respostas/status.

## Evolução

1. n8n local + Sheets.
2. n8n em VPS e backups.
3. API oficial do WhatsApp.
4. Aplicação com login e banco multiempresa.

