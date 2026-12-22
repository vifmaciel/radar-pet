# language: pt
# Janelas por categoria — Radar Pet
# Fonte: docs/QA.md (CT-07), concluído por raciocínio em 21/12/2026.
# Configuração no código: automation/product-opportunities.mjs
# (padrão 3 dias de antecedência / 30 dias de ciclo; Antipulgas 5; Banho e tosa 2).

Funcionalidade: Cada categoria tem sua própria janela de entrada na Fila

  Cenário: CT-07 — Categorias entram na Fila em dias diferentes
    Dado que três clientes compraram em 24/11/2026 com ciclo de 30 dias
    E um comprou "Antipulgas", outro "Ração" e outro "Banho e tosa"
    E a recompra de todos vence em 24/12/2026
    Quando o motor é disparado em 21/12/2026
    Então o cliente de "Antipulgas" já está na Fila
    E o cliente de "Ração" já está na Fila
    E o cliente de "Banho e tosa" ainda não está na Fila

  Cenário: CT-07 — Mudar uma categoria não muda as outras
    Dado que a antecedência de "Antipulgas" é 5 dias
    Quando a antecedência de "Antipulgas" muda para 7 dias
    Então a janela de "Ração" continua 3 dias
    E a janela de "Banho e tosa" continua 2 dias
