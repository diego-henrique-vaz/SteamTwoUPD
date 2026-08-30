#!/usr/bin/env node
import { createPool } from "../server/db/pool.js";
import { createRepositories } from "../server/db/repositories.js";
import { config } from "../server/config.js";
import { mockGames } from "../server/mock/games.js";

if (!config.databaseUrl) throw new Error("DATABASE_URL é obrigatória para popular o catálogo demo.");

const pool = createPool(config.databaseUrl, { allowExitOnIdle: true });
const repository = createRepositories(pool);
const capturedAt = new Date("2026-08-24T18:00:00.000Z");

try {
  const saved = [];
  for (const game of mockGames) {
    const persisted = await repository.games.upsert({
      slug: game.slug,
      title: game.title,
      summary: game.summary,
      coverUrl: game.coverUrl,
      heroUrl: game.heroUrl,
      igdbPopularity: game.historicalPopularity,
      releasedAt: game.releaseDate,
    });
    await repository.games.replaceGenres(persisted.id, game.genres.map((name) => ({
      name,
      slug: name.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, ""),
    })));
    for (const listing of game.stores) {
      const externalId = listing.url.match(/(?:app|p)\/([^/?]+)/)?.[1] ?? game.slug;
      await repository.games.upsertListing({ gameId: persisted.id, store: listing.store, externalId, url: listing.url });
    }
    saved.push({ game, gameId: persisted.id });
  }

  await repository.rankings.replace({
    period: "now",
    store: "all",
    asOf: capturedAt,
    entries: [...saved].sort((a, b) => b.game.score - a.game.score).map(({ game, gameId }, index) => ({
      gameId,
      rank: index + 1,
      score: game.score,
      metric: game.currentPlayers,
      trend: game.trend,
    })),
  });
  console.log(`Catálogo demo persistido: ${saved.length} jogos.`);
} finally {
  await pool.end();
}
