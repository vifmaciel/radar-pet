// KAN-24: 2 testes Cypress — cadastro completo e edição de compra.
const nomeCliente = `Cypress KAN24 ${Date.now()}`
const pet = 'Bidu'

describe('Cadastro e edição (KAN-24)', () => {
  it('cadastra um cliente completo pelo painel e ele aparece em Clientes', () => {
    cy.visit('http://localhost:3000')
    // A fila só renderiza depois da hidratação e do carregamento da API,
    // então este assert garante que o botão "Novo cliente" já funciona.
    cy.contains('Cliente Teste Fila').should('be.visible')

    cy.contains('Novo cliente').click()
    cy.contains('Novo cliente e compra').should('be.visible')

    cy.get('form.modal').within(() => {
      cy.contains('label', 'Nome do cliente').find('input').type(nomeCliente)
      cy.get('input[type="tel"]').type('11999990001')
      cy.contains('label', 'Nome do pet').find('input').type(pet)
      cy.contains('label', 'Produto ou serviço').find('input').type('Ração Premium')
      cy.get('input[type="checkbox"]').check()
      cy.contains('Salvar cliente').click()
    })

    cy.get('nav').contains('Clientes').click()
    cy.contains(nomeCliente).should('exist')
    cy.contains(pet).should('exist')
  })

  it('edita a compra do cliente cadastrado e a alteração aparece em Clientes', () => {
    cy.visit('http://localhost:3000')
    cy.contains('Cliente Teste Fila').should('be.visible')

    cy.get('nav').contains('Clientes').click()
    cy.contains('tr', nomeCliente).contains('Editar').click()
    cy.contains('Editar cadastro').should('be.visible')

    cy.get('form.modal').within(() => {
      cy.contains('label', 'Produto ou serviço').find('input').clear().type('Ração Premium Editada')
      cy.contains('label', 'Ciclo em dias').find('input').invoke('val', '').type('15') // clear() não limpa input number no Cypress — por isso o ciclo ficou 150
      cy.contains('Salvar alterações').click()
    })

    cy.contains('Ração Premium Editada').should('exist')
  })
})
