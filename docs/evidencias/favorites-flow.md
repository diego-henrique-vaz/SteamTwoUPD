# Fluxo real React → Express → PostgreSQL

Banco limpo, migrações aplicadas e catálogo demo carregado. O UUID abaixo foi consultado do PostgreSQL para o jogo `elden-ring`.

```text
GAME_ID=900629a6-3175-4d4a-83fb-3920ab8544ca
ADD_STATUS=201
ADD_BODY={"item":{"gameId":"900629a6-3175-4d4a-83fb-3920ab8544ca","createdAt":"2026-08-30T15:52:46.034Z","game":{"id":"900629a6-3175-4d4a-83fb-3920ab8544ca","slug":"elden-ring","title":"Elden Ring","coverUrl":"https://cdn.cloudflare.steamstatic.com/steam/apps/1245620/library_600x900_2x.jpg","heroUrl":"https://cdn.cloudflare.steamstatic.com/steam/apps/1245620/library_hero.jpg"},"created":true},"created":true}
DUPLICATE_STATUS=200
DUPLICATE_BODY={"item":{"gameId":"900629a6-3175-4d4a-83fb-3920ab8544ca","createdAt":"2026-08-30T15:52:46.034Z","game":{"id":"900629a6-3175-4d4a-83fb-3920ab8544ca","slug":"elden-ring","title":"Elden Ring","coverUrl":"https://cdn.cloudflare.steamstatic.com/steam/apps/1245620/library_600x900_2x.jpg","heroUrl":"https://cdn.cloudflare.steamstatic.com/steam/apps/1245620/library_hero.jpg"},"created":false},"created":false}
FILTER_TOTAL=1; FILTER_IS_FAVORITE=True
SQL_ROW=local|900629a6-3175-4d4a-83fb-3920ab8544ca|2026-08-30 12:52:46.034596-03
INVALID_STATUS=400
INVALID_BODY={"error":"Dados inválidos","code":"VALIDATION_ERROR","details":[{"path":["gameId"],"message":"Invalid UUID"}]}
MISSING_STATUS=404
MISSING_BODY={"error":"Favorito não encontrado","code":"FAVORITE_NOT_FOUND"}
REMOVE_STATUS=200
REMOVE_BODY={"removed":true,"item":{"gameId":"900629a6-3175-4d4a-83fb-3920ab8544ca","createdAt":"2026-08-30T15:52:46.034Z","game":{"id":"900629a6-3175-4d4a-83fb-3920ab8544ca","slug":"elden-ring","title":"Elden Ring","coverUrl":"https://cdn.cloudflare.steamstatic.com/steam/apps/1245620/library_600x900_2x.jpg","heroUrl":"https://cdn.cloudflare.steamstatic.com/steam/apps/1245620/library_hero.jpg"},"removed":true}}
AFTER_BODY={"items":[],"total":0}
SQL_COUNT_AFTER=0
```

Na interface, a captura `03-jogo-favorito.jpg` mostra o sucesso ao adicionar; `04-somente-favoritos.jpg` mostra o filtro; `05-detalhe-favorito.jpg` mostra o controle na página de detalhes. A atualização da página e a reinicialização da API foram executadas antes da remoção; o estado permaneceu marcado após ambas.
