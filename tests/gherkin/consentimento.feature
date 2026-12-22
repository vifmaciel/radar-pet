# language: pt
# Consentimento de WhatsApp — Radar Pet
# ATENÇÃO: o comportamento mudou na Sprint 3 (21/12/2026, defeitos 5 e 6).
# Antes, sem consentimento o cadastro era bloqueado com 400.
# Agora, sem consentimento o cliente e a compra SÃO salvos (201), e só a
# entrada na Fila é bloqueada. O CT-03 antigo descrevia o comportamento
# antigo; o CT-08 descreve o comportamento atual. Não misturar os dois.

Funcionalidade: Consentimento de contato por WhatsApp

  Contexto:
    Dado que o servidor local está rodando em http://localhost:3000

  Cenário: CT-08 — Salvar sem consentimento: entra na lista, não entra na Fila
    Dado que cadastro um cliente novo com a caixa de consentimento desmarcada
    Quando salvo o cadastro
    Então a API devolve 201 e o cliente aparece na aba Clientes
    Quando o motor é disparado com POST /api/n8n/radar
    Então nenhuma oportunidade é criada para esse cliente
    E ele não aparece na Fila

  Cenário: CT-09 — A caixa de consentimento envia o valor de verdade
    Dado que cadastro um cliente com a caixa de consentimento desmarcada
    Então GET /api/radar mostra esse cliente com authorized false
    Dado que cadastro outro cliente com a caixa de consentimento marcada
    Então GET /api/radar mostra esse cliente com authorized true
