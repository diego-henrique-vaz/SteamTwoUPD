# Evidências reais da validação

As imagens desta pasta foram capturadas da aplicação local executando com a API Express e o PostgreSQL real isolado em `127.0.0.1:55432`. Os arquivos JPG são capturas da interface; os arquivos de texto/JSON registram respostas e comandos observados.

1. `01-dashboard.jpg` — dashboard carregado com dados vindos do banco.
2. `02-catalogo-busca-filtros.jpg` — catálogo com busca `Elden`, loja Steam e gênero RPG.
3. `03-jogo-favorito.jpg` — Elden Ring marcado, botão em estado “Favoritado”.
4. `04-somente-favoritos.jpg` — filtro “Somente favoritos” marcado e resultado persistido.
5. `05-detalhe-favorito.jpg` — página de detalhes com o mesmo controle de favorito.
6. `health-response.json` — resposta real do endpoint de saúde.
7. `favorites-flow.md` — sequência real de inclusão, duplicidade, consulta, remoção e SQL.
8. `schema-sql.txt` — tabelas e colunas observadas após as migrações.
9. `migrations-output.txt` — migrações, rollback e reexecução observados.
10. `resultado-validacao.md` — testes, build, Sites e limitações do ambiente.
