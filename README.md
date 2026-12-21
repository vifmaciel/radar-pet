# Radar Pet Assistido

CRM de recompra recorrente para pet shops. O sistema organiza clientes, pets e compras, identifica oportunidades no momento certo e apoia o contato manual pelo WhatsApp.

> Projeto em fase de MVP/portfólio. A arquitetura atual demonstra o ciclo principal, mas ainda possui itens de evolução documentados antes do uso comercial em múltiplas lojas.

## Problema

Pet shops perdem vendas recorrentes porque as compras ficam espalhadas, a equipe não sabe quando um produto deve acabar e o acompanhamento depende da memória de quem atende.

O Radar Pet transforma data da compra e ciclo estimado em uma fila comercial priorizada.

## Principais funcionalidades

- Cadastro e edição de clientes, pets e compras.
- Registro de autorização para contato.
- Persistência em Cloudflare D1.
- API REST para painel e automações.
- Motor idempotente de oportunidades de recompra.
- Priorização por proximidade e atraso.
- Mensagem editável e abertura manual do WhatsApp.
- Registro básico de contato e resultado.
- Workflow n8n com execução manual ou agendada.
- Documentação de produto, operação, conformidade e roadmap.

## Tecnologias

- React 19 e Next.js 16
- TypeScript
- Vinext/Vite para Cloudflare Workers
- Cloudflare D1
- Drizzle ORM
- n8n
- Node.js Test Runner

## Arquitetura

```mermaid
flowchart LR
    U["Equipe do pet shop"] --> P["Painel Radar Pet"]
    P --> A["API REST"]
    A --> D[("Cloudflare D1")]
    N["n8n agendado"] --> R["Endpoint protegido do Radar"]
    R --> D
    D --> F["Fila de oportunidades"]
    F --> W["Contato manual no WhatsApp"]
```

O D1 é a fonte de verdade. O workflow atual do n8n apenas agenda a execução e chama o motor na API; ele não contém credenciais reais no repositório.

## Como executar localmente

### Requisitos

- Node.js `>=22.13.0`
- npm

### Instalação

```bash
git clone https://github.com/vifmaciel/radar-pet.git
cd radar-pet
npm ci
copy .env.example .env.local
npm run db:local
npm run dev
```

Abra `http://localhost:3000`.

`npm run db:local` aplica as migrações ao D1 local do Wrangler. Execute novamente após adicionar migrações. O banco local começa vazio.

Para encerrar o servidor, pressione Ctrl+C no terminal.

No Linux/macOS, substitua `copy` por `cp`.

Se você já tem a pasta do projeto, entre nela pelo terminal e comece em `npm ci`. O comando instala as versões registradas em `package-lock.json`.

As migrações existentes ficam em `drizzle/`. Para gerar novas migrações após alterar o schema, use `npm run db:generate`.

### Variáveis de ambiente

```env
N8N_API_KEY=gere-uma-chave-longa-e-aleatoria
```

Substitua o valor de exemplo por uma chave longa e aleatória no `.env.local` — sem ela, o endpoint `/api/n8n/radar` responde 401 Não autorizado. Nunca salve tokens, chaves do n8n ou credenciais de hospedagem no Git.

## Comandos

```bash
npm run dev          # ambiente local
npm run build        # build de produção
npm run start        # inicia a versão compilada
npm run lint         # verifica o código com ESLint
npm run test:radar   # testes do motor de recompra
npm test             # build e testes do projeto
npm run db:generate  # gera migrações após alterar o schema
```

## Estrutura relevante

```text
app/           painel e rotas da API
automation/    motor de recompra e testes
db/            schema e acesso ao D1
drizzle/       migrações versionadas
n8n/           workflows sem credenciais reais
docs/          produto, operação, riscos e roadmap
artifacts/     planilha histórica do primeiro protótipo
```

## Estado do projeto

O MVP comprova cadastro, persistência, cálculo de recorrência, criação de oportunidade e contato assistido. Antes de produção comercial, os principais próximos passos são:

- separar tutor, pets, produtos e compras recorrentes;
- permitir vários pets e produtos com ciclos independentes;
- completar resultados, receita e histórico;
- implementar autenticação e isolamento por pet shop;
- migrar a infraestrutura para uma conta Cloudflare controlada pelo responsável.

Veja o [backlog completo](docs/13-backlog-e-proximas-implementacoes.md).

## Decisões de segurança

- Nenhuma credencial real é versionada.
- O endpoint do n8n exige chave própria.
- Clientes sem autorização não devem entrar na fila.
- WhatsApp permanece manual no MVP.
- Dados de demonstração não devem representar pessoas reais.

Consulte [SECURITY.md](SECURITY.md) e a documentação de [riscos e conformidade](docs/12-riscos-e-conformidade.md).

## Documentação

O índice completo está em [docs/README.md](docs/README.md). Para apresentação profissional, veja [docs/PORTFOLIO.md](docs/PORTFOLIO.md).

## Licença

Código disponibilizado para demonstração de portfólio. Consulte [LICENSE](LICENSE) antes de copiar, redistribuir ou utilizar comercialmente.
