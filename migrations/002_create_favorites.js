/**
 * Local-only favorites. SteamTwo currently has no authentication layer, so
 * user_key keeps the model ready for a future account system while making the
 * single local user's scope explicit and deterministic.
 */
export async function up(pgm) {
  pgm.createTable("favorites", {
    user_key: { type: "text", notNull: true, default: "local" },
    game_id: { type: "uuid", notNull: true, references: '"games"', onDelete: "cascade" },
    created_at: { type: "timestamptz", notNull: true, default: pgm.func("now()") },
  }, { constraints: { primaryKey: ["user_key", "game_id"] } });
  pgm.createIndex("favorites", ["user_key", { name: "created_at", sort: "DESC" }]);
}

export async function down(pgm) {
  pgm.dropTable("favorites");
}
