# Dados e planilha

## Entidades

### Clientes

Identidade do tutor, telefone, pet e autorização de contato. Telefone é o identificador operacional principal, mas cada registro recebe um ID interno.

### Compras

Cada compra é independente. Não sobrescrever histórico anterior.

### Configurações

Ciclos padrão, antecedência, mensagem e ativação por categoria.

### Fila

Saída calculada pelo n8n; não é fonte de verdade.

### Resultados

Registra contato, resposta, venda, valor e reagendamento.

## Regras

- Datas em `YYYY-MM-DD`.
- Telefones normalizados com DDI 55.
- Valores numéricos, sem `R$` no dado bruto.
- IDs nunca reutilizados.
- Campos categóricos usam listas fechadas.
- Cliente sem autorização não entra na fila.
- Duplicidade é verificada por telefone + pet.

O modelo executável está em `artifacts/Radar-Pet-Assistido-MVP.xlsx`.

