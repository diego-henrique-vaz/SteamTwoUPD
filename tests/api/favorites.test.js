import request from "supertest";
import { describe, expect, it, vi } from "vitest";
import { createApp } from "../../server/app.js";
import { createApiRouter } from "../../server/routes/index.js";

const gameId = "00000000-0000-4000-8000-000000000001";

function fakeFavoritesRepository() {
  const saved = new Map();
  return {
    saved,
    list: vi.fn(async () => [...saved.values()]),
    add: vi.fn(async (id) => {
      if (id !== gameId) return null;
      const existing = saved.get(id);
      if (existing) return { ...existing, created: false };
      const item = { gameId: id, createdAt: "2026-08-30T12:00:00.000Z", created: true };
      saved.set(id, item);
      return item;
    }),
    remove: vi.fn(async (id) => {
      const item = saved.get(id);
      if (!item) return null;
      saved.delete(id);
      return { ...item, removed: true };
    }),
  };
}

describe("favoritos e saúde da API", () => {
  it("lista favoritos e começa vazio", async () => {
    const repository = fakeFavoritesRepository();
    const app = createApp({ apiRouter: createApiRouter({ favoriteRepository: repository }) });
    const response = await request(app).get("/api/favorites").expect(200);
    expect(response.body).toEqual({ items: [], total: 0 });
  });

  it("adiciona um favorito válido", async () => {
    const repository = fakeFavoritesRepository();
    const app = createApp({ apiRouter: createApiRouter({ favoriteRepository: repository }) });
    const response = await request(app).post("/api/favorites").send({ gameId }).expect(201);
    expect(response.body).toMatchObject({ created: true, item: { gameId } });
  });

  it("rejeita identificador inválido com erro consistente", async () => {
    const app = createApp({ apiRouter: createApiRouter({ favoriteRepository: fakeFavoritesRepository() }) });
    const response = await request(app).post("/api/favorites").send({ gameId: "nao-e-uuid" }).expect(400);
    expect(response.body.code).toBe("VALIDATION_ERROR");
    expect(response.body.error).toBeTruthy();
  });

  it("trata duplicidade sem criar dois registros", async () => {
    const repository = fakeFavoritesRepository();
    const app = createApp({ apiRouter: createApiRouter({ favoriteRepository: repository }) });
    await request(app).post("/api/favorites").send({ gameId }).expect(201);
    const duplicate = await request(app).post("/api/favorites").send({ gameId }).expect(200);
    expect(duplicate.body).toMatchObject({ created: false, item: { gameId } });
    expect(repository.saved.size).toBe(1);
  });

  it("remove favorito e retorna 404 se ele não existir", async () => {
    const repository = fakeFavoritesRepository();
    const app = createApp({ apiRouter: createApiRouter({ favoriteRepository: repository }) });
    await request(app).post("/api/favorites").send({ gameId }).expect(201);
    await request(app).delete(`/api/favorites/${gameId}`).expect(200);
    const missing = await request(app).delete(`/api/favorites/${gameId}`).expect(404);
    expect(missing.body.code).toBe("FAVORITE_NOT_FOUND");
  });

  it("retorna 503 quando o banco de favoritos não está configurado", async () => {
    const app = createApp({ apiRouter: createApiRouter() });
    const response = await request(app).get("/api/favorites").expect(503);
    expect(response.body.code).toBe("DATABASE_UNAVAILABLE");
  });

  it("retorna saúde segura com banco conectado", async () => {
    const app = createApp({ apiRouter: createApiRouter({ healthCheck: vi.fn(async () => "connected") }) });
    const response = await request(app).get("/api/health").expect(200);
    expect(response.body).toMatchObject({ status: "ok", database: "connected" });
    expect(response.body).not.toHaveProperty("connectionString");
  });

  it("sinaliza indisponibilidade do banco sem expor stack trace", async () => {
    const app = createApp({ apiRouter: createApiRouter({ healthCheck: vi.fn(async () => { throw new Error("senha interna"); }) }) });
    const response = await request(app).get("/api/health").expect(503);
    expect(response.body).toEqual({ status: "error", database: "disconnected", code: "DATABASE_UNAVAILABLE" });
    expect(JSON.stringify(response.body)).not.toContain("senha interna");
  });
});
