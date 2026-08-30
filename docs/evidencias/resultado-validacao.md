# Resultado real da validação — 30/08/2026

## Testes automatizados

Comando executado:

```text
pnpm test
```

Resultado observado:

```text
Test Files  6 passed (6)
Tests       31 passed (31)
```

Arquivos cobertos: API existente e favoritos, domínio, repositório de jobs e integrações. A cobertura nova inclui listagem vazia, inclusão válida, UUID inválido, duplicidade, remoção, remoção inexistente, saúde conectada, saúde indisponível sem stack trace e banco de favoritos não configurado.

## Build e Sites

```text
pnpm run build
vite v6.4.2 building for production...
4570 modules transformed.
✓ built in 5.85s
Prepared Sites build: dist/server/index.js and dist/.openai/hosting.json

pnpm run test:sites
tests 4
pass 4
fail 0
```

## PostgreSQL

- PostgreSQL 17.9 real, instância isolada na porta 55432.
- Migrações 001 e 002 executadas em banco limpo.
- Rollback da 002 executado e confirmado pela ausência da tabela; migração reaplicada.
- Catálogo demo carregado com 10 jogos.
- `/api/health` respondeu `status=ok` e `database=connected`.
- Favorito persistiu após atualização da página e reinicialização da API.
- Remoção confirmou `total=0` na API e `count=0` no PostgreSQL.

## Limitações registradas

- O ambiente não tinha executável `npm` no PATH. Os mesmos scripts do `package.json` foram executados com o `pnpm` compatível disponibilizado pelo runtime; o README deixa essa diferença explícita.
- O serviço PostgreSQL do sistema estava ativo, mas rejeitou a senha demonstrativa do `.env.example`. Para não alterar a configuração existente, a validação usou uma instância PostgreSQL local isolada e sem credenciais reais.
- Como o ZIP recebido não continha `.git`, não havia objetos de commit do projeto-base para transportar; a referência original está documentada no README e em `docs/base-provenance.md`.
