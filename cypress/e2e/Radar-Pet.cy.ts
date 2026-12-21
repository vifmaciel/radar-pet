describe('Fila de recompra', () => {
  it('mostra Cliente Teste Fila com Prioridade Alta e Pendente, e Maia não aparece', () => {
    cy.visit('http://localhost:3000')
    cy.contains('Cliente Teste Fila').should('exist')
    cy.contains('Rex').should('exist')
    cy.contains('Prioridade: Alta').should('exist')
    cy.contains('Pendente').should('exist')
    cy.contains('Maia').should('not.exist')
  })
})
