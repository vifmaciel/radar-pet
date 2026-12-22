# Robot Framework — primeiro teste da API do Radar Pet
# Como instalar (no terminal, dentro de qualquer pasta):
#   pip install robotframework robotframework-requests
# Como rodar (com o servidor local rodando: npm run dev):
#   robot radar-api.robot
# Pré-requisito: o servidor em http://localhost:3000 precisa estar no ar,
# e a Fila precisa ter a oportunidade do Cliente Teste Fila (ver docs/QA.md, CT-01).

*** Settings ***
Library    RequestsLibrary

*** Variables ***
${BASE_URL}    http://localhost:3000

*** Test Cases ***
Fila mostra Cliente Teste Fila com Prioridade Alta
    Create Session    radar    ${BASE_URL}
    ${resposta}=    GET On Session    radar    /api/radar    expected_status=200
    ${corpo}=    Set Variable    ${resposta.json()}
    Should Be Equal    ${corpo}[queue][0][priority]    Alta
    Should Contain    ${resposta.text}    Cliente Teste Fila
