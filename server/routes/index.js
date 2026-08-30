import { Router } from "express";
import { z } from "zod";
import { createCatalogService } from "../services/catalog-service.js";

const storeSchema = z.enum(["all", "steam", "epic"]).default("all");
const periodSchema = z.enum(["now", "week", "all-time"]).default("now");
const pageSchema = z.coerce.number().int().min(1).default(1);
const limitSchema = z.coerce.number().int().min(1).max(100).default(20);
const gameIdSchema = z.string().uuid();
const favoritesSchema = z.union([
  z.boolean(),
  z.enum(["true", "false", "1", "0"]).transform((value) => value === "true" || value === "1"),
]).default(false);

const methodology = {
  name: "Índice SteamTwo",
  formula: "100 × (N - posição + 1) / N",
  rules: [
    "Jogos presentes nas duas lojas recebem a média das notas disponíveis.",
    "Ausência em uma coleta válida vale zero; indisponibilidade da fonte é excluída.",
    "A semana representa a média dos sete snapshots diários válidos.",
    "De sempre é popularidade histórica, não uma contagem de horas jogadas.",
  ],
  sources: ["Steam Charts", "Epic Games Store — Mais jogados", "IGDB PopScore"],
};

export function createApiRouter({ catalogService = createCatalogService(), favoriteRepository = null, healthCheck } = {}) {
  const router = Router();

  router.get("/health", async (_request, response, next) => {
    try {
      const database = healthCheck ? await healthCheck() : "not-configured";
      response.json({ status: "ok", database, timestamp: new Date().toISOString() });
    } catch (error) {
      console.error("SteamTwo health check failed", error);
      response.status(503).json({ status: "error", database: "disconnected", code: "DATABASE_UNAVAILABLE" });
    }
  });

  router.get("/dashboard", async (request, response, next) => {
    try {
      const { store } = z.object({ store: storeSchema }).parse(request.query);
      response.json(await catalogService.dashboard({ store }));
    } catch (error) {
      next(error);
    }
  });

  router.get("/rankings", async (request, response, next) => {
    try {
      const query = z.object({
        period: periodSchema,
        store: storeSchema,
        page: pageSchema,
        limit: limitSchema,
      }).parse(request.query);
      response.json(await catalogService.rankings(query));
    } catch (error) {
      next(error);
    }
  });

  router.get("/games", async (request, response, next) => {
    try {
      const query = z.object({
        q: z.string().max(100).default(""),
        genre: z.string().max(60).optional(),
        store: storeSchema,
        sort: z.enum(["popularity", "name"]).default("popularity"),
        favorites: favoritesSchema,
        page: pageSchema,
        limit: limitSchema.default(12),
      }).parse(request.query);
      response.json(await catalogService.games(query));
    } catch (error) {
      next(error);
    }
  });

  router.get("/games/:slug", async (request, response, next) => {
    try {
      const slug = z.string().regex(/^[a-z0-9-]+$/).parse(request.params.slug);
      const game = await catalogService.game(slug);
      if (!game) return response.status(404).json({ error: "Jogo não encontrado", code: "GAME_NOT_FOUND" });
      return response.json(game);
    } catch (error) {
      return next(error);
    }
  });

  router.get("/favorites", async (_request, response, next) => {
    try {
      if (!favoriteRepository) return next(Object.assign(new Error("Favoritos indisponíveis sem PostgreSQL"), { status: 503, code: "DATABASE_UNAVAILABLE" }));
      const items = await favoriteRepository.list();
      response.json({ items, total: items.length });
    } catch (error) {
      next(error);
    }
  });

  router.post("/favorites", async (request, response, next) => {
    try {
      if (!favoriteRepository) return next(Object.assign(new Error("Favoritos indisponíveis sem PostgreSQL"), { status: 503, code: "DATABASE_UNAVAILABLE" }));
      const { gameId } = z.object({ gameId: gameIdSchema }).parse(request.body);
      const item = await favoriteRepository.add(gameId);
      if (!item) return response.status(404).json({ error: "Jogo não encontrado", code: "GAME_NOT_FOUND" });
      response.status(item.created === false ? 200 : 201).json({ item, created: item.created !== false });
    } catch (error) {
      next(error);
    }
  });

  router.delete("/favorites/:gameId", async (request, response, next) => {
    try {
      if (!favoriteRepository) return next(Object.assign(new Error("Favoritos indisponíveis sem PostgreSQL"), { status: 503, code: "DATABASE_UNAVAILABLE" }));
      const gameId = gameIdSchema.parse(request.params.gameId);
      const item = await favoriteRepository.remove(gameId);
      if (!item) return response.status(404).json({ error: "Favorito não encontrado", code: "FAVORITE_NOT_FOUND" });
      response.json({ removed: true, item });
    } catch (error) {
      next(error);
    }
  });

  router.get("/methodology", (_request, response) => response.json(methodology));

  return router;
}
