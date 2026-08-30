const DEFAULT_USER_KEY = "local";

function mapFavorite(row) {
  return {
    gameId: row.gameId,
    createdAt: row.createdAt,
    game: row.slug ? {
      id: row.gameId,
      slug: row.slug,
      title: row.title,
      coverUrl: row.coverUrl,
      heroUrl: row.heroUrl,
    } : undefined,
  };
}

/** PostgreSQL boundary for the local user's favorites. Every value is bound. */
export function createFavoritesRepository(pool, { userKey = DEFAULT_USER_KEY } = {}) {
  const findFavorite = async (gameId) => {
    const result = await pool.query(`
      SELECT f.game_id AS "gameId", f.created_at AS "createdAt",
        g.slug, g.title, g.cover_url AS "coverUrl", g.hero_url AS "heroUrl"
      FROM favorites f JOIN games g ON g.id = f.game_id
      WHERE f.user_key = $1 AND f.game_id = $2
    `, [userKey, gameId]);
    return result.rows[0] ? mapFavorite(result.rows[0]) : null;
  };

  return {
    async list() {
      const result = await pool.query(`
        SELECT f.game_id AS "gameId", f.created_at AS "createdAt",
          g.slug, g.title, g.cover_url AS "coverUrl", g.hero_url AS "heroUrl"
        FROM favorites f
        JOIN games g ON g.id = f.game_id
        WHERE f.user_key = $1
        ORDER BY f.created_at DESC, g.title ASC
      `, [userKey]);
      return result.rows.map(mapFavorite);
    },

    async add(gameId) {
      const game = await pool.query("SELECT id FROM games WHERE id = $1", [gameId]);
      if (!game.rows[0]) return null;

      const inserted = await pool.query(`
        INSERT INTO favorites (user_key, game_id)
        VALUES ($1, $2)
        ON CONFLICT (user_key, game_id) DO NOTHING
        RETURNING game_id AS "gameId", created_at AS "createdAt"
      `, [userKey, gameId]);

      const favorite = await findFavorite(gameId);
      return favorite ? { ...favorite, created: Boolean(inserted.rows[0]) } : null;
    },

    async remove(gameId) {
      const favorite = await findFavorite(gameId);
      if (!favorite) return null;
      const result = await pool.query(`
        DELETE FROM favorites
        WHERE user_key = $1 AND game_id = $2
        RETURNING game_id AS "gameId", created_at AS "createdAt"
      `, [userKey, gameId]);
      return result.rows[0] ? { ...favorite, removed: true } : null;
    },
  };
}

export { DEFAULT_USER_KEY };
