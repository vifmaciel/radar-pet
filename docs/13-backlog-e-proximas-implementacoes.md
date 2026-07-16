# Backlog e próximas implementações

Documento de continuidade do Radar Pet Assistido. Nenhum item abaixo está autorizado para implementação automática; deve ser escolhido e executado manualmente em uma próxima etapa.

## Estado atual

- Painel privado publicado pelo OpenAI Sites.
- Dados persistidos em Cloudflare D1 gerenciado pelo Sites.
- Cadastro e edição de cliente, pet e compra mais recente.
- n8n V2 chama a API diariamente e cria oportunidades.
- WhatsApp é aberto manualmente.
- Google Sheets e workflow antigo estão desativados e fora do fluxo atual.
- Estrutura atual opera como piloto de uma loja.

## P0 — indispensável antes de cliente pagante

### 1. Modelo correto de clientes, pets e compras

- Um tutor pode ter vários pets.
- Um pet pode consumir vários produtos e serviços recorrentes.
- Cada produto pode ter ciclo e data de compra próprios.
- Registrar uma nova compra sem sobrescrever o histórico.
- Tela específica `Adicionar compra` em cliente existente.
- Histórico cronológico de compras por pet.
- Alterar ou cancelar uma compra lançada incorretamente.
- Evitar duplicidade por loja + telefone + pet, sem impedir novas compras.

### 2. Fila composta somente por oportunidades reais

- Não mostrar todo cliente na fila.
- Exibir somente registros da tabela `opportunities`.
- Separar `Próximos`, `Hoje`, `Atrasados`, `Contatados` e `Concluídos`.
- Não alterar status quando não houver oportunidade.
- Recalcular ou encerrar oportunidade quando a compra-base for editada.
- Encerrar oportunidade após nova compra confirmada.

### 3. Resultado comercial completo

- Ao marcar `Vendeu`, solicitar valor, produto, data e observação.
- Ao marcar `Respondeu`, permitir próximo contato.
- Registrar `Sem resposta`, `Não quer contato` e `Número inválido`.
- Histórico de tentativas por oportunidade.
- Receita recuperada, conversão e ticket médio.
- Não criar resultados duplicados ao trocar o status repetidamente.

### 4. Operação e segurança

- Migrar infraestrutura para conta Cloudflare pertencente ao responsável pelo produto.
- Banco D1, deploy, domínio, variáveis e backups sob controle próprio.
- Rotacionar as chaves compartilhadas durante o desenvolvimento.
- Autenticação real para cada pet shop.
- Separação de dados por `shop_id` em todas as consultas e gravações.
- Política de backup e exportação.
- Registro de autorização, revogação e pedido de exclusão.

## P1 — necessário para um piloto comercial utilizável

### Cadastro e balcão

- Busca rápida por telefone.
- Cadastro de tutor separado do cadastro do pet.
- Cadastro de vários pets.
- Produtos favoritos e observações.
- Campos opcionais de raça, porte, peso e aniversário.
- Importação inicial por CSV com pré-visualização e validação.
- Exportação de clientes, compras, oportunidades e resultados.
- Desativar cliente sem apagar histórico.

### Regras de recorrência

- Categorias configuráveis por loja.
- Ciclo padrão por categoria e ciclo específico por compra.
- Antecedência configurável.
- Produtos não recorrentes fora do Radar.
- Serviços recorrentes, como banho e tosa.
- Sazonalidade e pausa temporária.
- Um produto comprado novamente reinicia somente o ciclo daquele produto.
- Priorização por atraso, valor provável e histórico de resposta.

### Comunicação assistida

- Modelos de mensagem por categoria.
- Variáveis de tutor, pet, produto e loja.
- Pré-visualização e edição antes do WhatsApp.
- Registro do horário em que o WhatsApp foi aberto.
- Limite de tentativas e follow-up.
- Opt-out imediato.
- Não enviar automaticamente no MVP.

### Painel e relatórios

- Indicadores baseados em oportunidades e resultados reais.
- Receita recuperada por período e categoria.
- Funil: oportunidade, contato, resposta e venda.
- Filtro por atendente.
- Relatório semanal e mensal.
- Alertas de dados incompletos e falhas do n8n.
- Tela de saúde da automação e última execução.

## P2 — evolução após validação e receita

- Várias lojas e vários usuários.
- Papéis: proprietário, gerente e atendente.
- Limites por plano e cobrança.
- Onboarding guiado.
- Domínio próprio e identidade visual por cliente.
- Notificação diária por e-mail ou Telegram.
- Integração com sistema de vendas/ERP quando houver API.
- API oficial do WhatsApp como adicional pago.
- Webhooks de entrega, leitura e resposta.
- Filas de atendimento humano.
- Auditoria de alterações.
- Painel administrativo do prestador.
- Suspensão por inadimplência sem excluir dados.

## Produto e comercial

- Definir claramente implantação, mensalidade e adicionais.
- Limites de clientes, lojas, importações, relatórios e suporte.
- Termo do piloto de 30 dias.
- Roteiro de diagnóstico e demonstração.
- Métrica principal: receita recuperada comprovada.
- Treinamento curto para equipe do balcão.
- Checklist de Google Business Profile como produto separado.
- Não prometer disparo automático no plano assistido.

## Testes obrigatórios antes de vender

1. Um tutor com dois pets.
2. Um pet com dois produtos e datas diferentes.
3. Nova compra reinicia apenas o ciclo do produto comprado.
4. Cliente sem autorização não entra na fila.
5. Execução repetida do n8n não duplica oportunidade.
6. Venda registra valor e encerra oportunidade.
7. Erro de cadastro pode ser corrigido sem perder histórico.
8. Dados de uma loja nunca aparecem para outra.
9. Backup pode ser restaurado.
10. Computador/n8n desligado não corrompe dados; apenas atrasa o processamento.

## Ordem recomendada para retomada

1. Modelar `tutors`, `pets`, `products` e recorrências separadas.
2. Criar `Adicionar compra` e histórico por pet/produto.
3. Corrigir a fila para usar apenas oportunidades reais.
4. Completar o registro de resultados e receita.
5. Testar o ciclo completo com dados fictícios.
6. Migrar para Cloudflare própria.
7. Implementar autenticação e isolamento por pet shop.
8. Fazer piloto real antes de adicionar automação oficial do WhatsApp.

## Decisões preservadas

- D1 é a fonte de verdade; Sheets não faz parte da arquitetura atual.
- n8n agenda e chama a API; não deve conter toda a regra de negócio.
- WhatsApp permanece manual no MVP.
- Alterações futuras serão feitas somente após escolha explícita do responsável.
- Priorizar ciclo comercial completo antes de recursos sofisticados.
