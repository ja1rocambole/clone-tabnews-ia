import { Pool } from "pg";

const databaseUrl = process.env.DATABASE_URL;
const parsedDatabaseUrl = databaseUrl ? new URL(databaseUrl) : undefined;
const isLocalDatabase = ["localhost", "127.0.0.1", "[::1]"].includes(
  parsedDatabaseUrl?.hostname,
);
const pool = new Pool({
  ...(databaseUrl ? { connectionString: databaseUrl } : {}),
  ...(parsedDatabaseUrl &&
  !isLocalDatabase &&
  !parsedDatabaseUrl.searchParams.has("sslmode")
    ? { ssl: true }
    : {}),
});

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const { rows } = await pool.query(`
      SELECT
        NOW() AS updated_at,
        version(),
        current_setting('max_connections')::integer AS max_connections,
        (
          SELECT count(*)::integer
          FROM pg_stat_activity
        ) AS opened_connections
    `);
    const [status] = rows;

    return Response.json({
      updated_at: status.updated_at,
      dependencies: {
        database: {
          version: status.version,
          max_connections: status.max_connections,
          opened_connections: status.opened_connections,
        },
      },
    });
  } catch (error) {
    console.error("Falha ao consultar o status do banco de dados:", error);

    return Response.json(
      { error: "Banco de dados indisponível." },
      { status: 503 },
    );
  }
}
