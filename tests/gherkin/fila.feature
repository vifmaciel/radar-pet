# language: pt
# Cenários da Fila de recompra — Radar Pet
# Fonte: docs/QA.md (CT-01, CT-02, CT-04, CT-06), executados e aprovados em 21/12/2026.
# Como usar: estes cenários são a especificação em Gherkin. Eles ainda não
# estão ligados a nenhum executor — o passo seguinte é rodá-los com Robot
# Framework ou Cucumber, quando o projeto tiver essa automação.

Funcionalidade: Fila de recompra do Radar Pet

  Contexto:
    Dado que o servidor local está rodando em http://localhost:3000

  Cenário: CT-01 — Cliente elegível aparece na Fila
    Dado que o cliente "Cliente Teste Fila" tem o pet Rex
    E comprou "Ração" em 21/11/2026 com ciclo de 30 dias
    E autorizou o contato por WhatsApp
    Quando o motor é disparado com POST /api/n8n/radar
    Então 1 oportunidade é criada
    E a Fila mostra "Cliente Teste Fila", "Rex", "Ração"
    E a Fila mostra "Prioridade: Alta" e status "Pendente"

  Cenário: CT-02 — Antes da janela, o cliente não aparece na Fila
    Dado que o cliente "Vinicius Fernandes Maciel" tem a pet Maia
    E comprou "Ração" em 18/12/2026 com ciclo de 30 dias
    E a recompra vence em 17/01/2027 e a janela abre em 14/01/2027
    Quando o motor é disparado com POST /api/n8n/radar
    Então nenhuma oportunidade é criada para a Maia
    E a Maia não aparece na Fila

  Cenário: CT-04 — Rodar o motor duas vezes não duplica a oportunidade
    Dado que o CT-01 já foi executado e há 1 oportunidade na Fila
    Quando o motor é disparado de novo com POST /api/n8n/radar sem mudar nada
    Então 0 oportunidades são criadas

  Cenário: CT-06 — A prioridade aparece certa na tela
    Dado que o motor criou uma oportunidade com prioridade calculada
    Quando abro o painel em http://localhost:3000 e olho a Fila
    Então a Fila mostra "Prioridade: Alta", igual ao que o motor gravou no banco
