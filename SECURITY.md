# Política de segurança

## Dados e credenciais

- Não publique arquivos `.env`.
- Não coloque chaves diretamente nos workflows do n8n.
- Use valores de exemplo nos arquivos versionados.
- Rotacione imediatamente qualquer chave exposta em commit, captura de tela ou mensagem pública.
- Utilize apenas dados fictícios em demonstrações e screenshots.

## Antes de um ambiente comercial

- Migrar o projeto para infraestrutura pertencente ao responsável.
- Implementar autenticação e autorização por loja.
- Garantir isolamento por `shop_id` em todas as operações.
- Adicionar limites de requisição, auditoria e backups.
- Revisar LGPD, autorização, revogação e exclusão de dados.

## Relato de vulnerabilidade

Não abra uma issue pública contendo tokens, dados pessoais ou detalhes exploráveis. Entre em contato de forma privada com o mantenedor do repositório.
