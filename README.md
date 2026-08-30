# SteamTwoUPD

Nova versão autoral do SteamTwo: catálogo de jogos com dashboard de popularidade, API Node.js/Express, PostgreSQL e favoritos persistidos para um usuário local único.

Integrantes: Diego Henrique Pereira Gaiguerra Vaz; Bruno Lealdine Rodrigues de Araujo; Miguel França Vita.

Novo repositório público: https://github.com/diego-henrique-vaz/SteamTwoUPD

## Projeto-base

Este trabalho evolui o projeto público [SteamTwo](https://github.com/DavidSilvaProg/steamtwo). A cópia recebida em ZIP não continha a pasta `.git`; por isso, a procedência é mantida nesta referência e em `docs/base-provenance.md`, enquanto o novo repositório recebe o histórico local desta versão.

## Funcionalidades

- dashboard com rankings atuais, semanais e históricos;
- catálogo pesquisável e filtrável por loja, gênero e “Somente favoritos”;
- busca com debounce e filtros preservados na URL;
- página de detalhes com link para a loja e controle de favorito;
- favoritos persistidos no PostgreSQL, sem duplicidade;
- estados de carregamento, erro, lista vazia, sucesso e ausência de favoritos;
- integração com Steam, Epic Games e IGDB, com fallback visual quando o banco não está configurado;
- migrações reversíveis e testes automatizados de API, domínio, integrações e Sites.

## Tecnologias

React 19, Vite 6, Express 5, Node.js 20+, PostgreSQL 17, `pg`, Zod, Vitest, Supertest, node-pg-migrate e Docker Compose.

## Pré-requisitos

- Node.js 20 ou mais recente;
- PostgreSQL 17 ou Docker Desktop;
- Git para versionamento.

## Configuração

```bash
npm install
copy .env.example .env
```

Edite `.env` somente com valores locais. `DATABASE_URL` deve apontar para o banco PostgreSQL. O arquivo `.env.example` contém apenas valores demonstrativos e não deve receber credenciais reais.

## PostgreSQL e migrações

Com Docker:

```bash
docker compose up -d postgres
npm run db:migrate
npm run db:seed
```

`db:seed` carrega o catálogo demo da aplicação para permitir a validação local da integração. Para desfazer a última migração:

```bash
npm run db:rollback
```

As migrações existentes criam o domínio do catálogo. `migrations/002_create_favorites.js` cria `favorites` com `user_key`, chave estrangeira para `games`, data de criação e chave primária composta (`user_key`, `game_id`). O rollback remove somente essa tabela.

## Executar a aplicação

Em terminais separados:

```bash
npm run dev:api
npm run dev
```

Frontend: http://127.0.0.1:5173/  
API: http://127.0.0.1:3001/api/health

Também é possível servir o build integrado com `npm start` depois de `npm run build`.

Para enriquecer o catálogo com a IGDB, preencha `TWITCH_CLIENT_ID` e `TWITCH_CLIENT_SECRET` no `.env` e execute `npm run sync:catalog`, `npm run sync:rankings` e `npm run sync:popularity`.

## Favoritos

O projeto-base não possui autenticação. Para manter o escopo seguro e pequeno, esta versão usa um usuário local determinístico (`user_key = local`). Não há login nem credencial de usuário. O vínculo com o jogo é protegido pela chave estrangeira e o par usuário/jogo é único; portanto, uma segunda inclusão é tratada como idempotente.

Endpoints:

| Método | Rota | Uso |
| --- | --- | --- |
| GET | `/api/health` | saúde segura da API e do banco |
| GET | `/api/games` | catálogo; aceita `q`, `genre`, `store`, `sort`, `page`, `limit` e `favorites=true` |
| GET | `/api/favorites` | lista favoritos do usuário local |
| POST | `/api/favorites` | adiciona `{ "gameId": "<UUID_DO_JOGO>" }` |
| DELETE | `/api/favorites/:gameId` | remove pelo UUID do jogo |

Exemplos:

```bash
curl http://127.0.0.1:3001/api/health
curl "http://127.0.0.1:3001/api/games?favorites=true"
curl http://127.0.0.1:3001/api/favorites
curl -X POST http://127.0.0.1:3001/api/favorites \
  -H "Content-Type: application/json" \
  -d '{"gameId":"<UUID_DO_JOGO>"}'
curl -X DELETE http://127.0.0.1:3001/api/favorites/<UUID_DO_JOGO>
```

Body, parâmetros e query são validados com Zod. Identificadores inválidos retornam `400` com `code: "VALIDATION_ERROR"`; jogo inexistente retorna `404`; duplicidade não cria uma segunda linha; indisponibilidade do PostgreSQL retorna `503`. Erros inesperados são registrados no servidor sem stack trace na resposta.

## Fluxo React → Express → PostgreSQL

O React consulta `/api/dashboard`, `/api/games` e `/api/favorites`. Ao marcar um card ou a página de detalhes, envia `POST /api/favorites`; ao desfazer, envia `DELETE /api/favorites/:gameId`. O Express valida a entrada, chama repositórios com consultas parametrizadas e o `pg` grava ou consulta `favorites`. Na atualização da página, o React recarrega a lista persistida e marca o jogo novamente. O filtro “Somente favoritos” usa a coluna `isFavorite` produzida pela consulta do catálogo.

## Como os rankings funcionam

Cada posição de uma fonte é normalizada por `100 × (N - posição + 1) / N`. O índice combinado é a média das fontes disponíveis. Ausência em uma coleta válida vale zero; se a fonte inteira estiver indisponível, ela é excluída do cálculo. A semana representa a média de sete snapshots diários válidos; “de sempre” é um proxy de popularidade histórica da IGDB e não representa horas jogadas.

## Testes e build

```bash
npm test
npm run build
npm run test:sites
```

Na máquina de validação desta entrega, o executável `npm` não estava instalado no PATH; os mesmos scripts foram executados com o `pnpm` compatível fornecido pelo ambiente. Resultado observado em 30/08/2026: `pnpm test` aprovou 31 testes em 6 arquivos; `pnpm run build` concluiu o bundle Vite e a preparação do Sites; `pnpm run test:sites` aprovou 4 testes. O registro detalhado está em `docs/evidencias/resultado-validacao.md`.

## Evidências

As capturas e registros reais ficam em [`docs/evidencias`](docs/evidencias). A pasta contém dashboard, catálogo filtrado, favorito marcado, filtro de favoritos, detalhe, respostas HTTP, consultas SQL, migrações, testes e build.

## Solução de problemas

- **`DATABASE_URL` ausente:** copie `.env.example` para `.env` ou exporte a variável no terminal.
- **Banco não responde:** confirme `docker compose ps`, `pg_isready`, porta, usuário e banco; depois execute `npm run db:migrate`.
- **Tabela inexistente:** rode todas as migrações antes da API; `npm run db:seed` é necessário para dados demo.
- **Porta ocupada:** altere `PORT` no `.env` para a API ou a porta do Vite no comando de desenvolvimento.
- **Imagens remotas indisponíveis:** a interface usa uma imagem de fallback; o catálogo e a persistência continuam locais.
- **Credenciais:** nunca versione `.env`, tokens ou senhas; use apenas variáveis de ambiente.

## Autoria

Diego Henrique Pereira Gaiguerra Vaz · Bruno Lealdine Rodrigues de Araujo · Miguel França Vita.
