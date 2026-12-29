import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const { query, poolOptions } = vi.hoisted(() => ({
  query: vi.fn(),
  poolOptions: [],
}));

vi.mock("pg", () => ({
  Pool: vi.fn(function Pool(options) {
    poolOptions.push(options);
    return { query };
  }),
}));

import { GET } from "../app/api/v1/status/route.js";

describe("GET /api/v1/status", () => {
  beforeEach(() => {
    query.mockReset();
    poolOptions.length = 0;
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    vi.resetModules();
    vi.restoreAllMocks();
  });

  it("retorna horário e informações do banco", async () => {
    const updatedAt = new Date("2026-12-29T18:00:00.000Z");
    query.mockResolvedValueOnce({
      rows: [
        {
          updated_at: updatedAt,
          version: "PostgreSQL 19.0",
          max_connections: 100,
          opened_connections: 3,
        },
      ],
    });

    const response = await GET();
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(body).toEqual({
      updated_at: updatedAt.toISOString(),
      dependencies: {
        database: {
          version: "PostgreSQL 19.0",
          max_connections: 100,
          opened_connections: 3,
        },
      },
    });
    expect(query).toHaveBeenCalledOnce();
    expect(query.mock.calls[0][0]).toContain("pg_stat_activity");
  });

  it("retorna 503 quando o banco não responde", async () => {
    query.mockRejectedValueOnce(new Error("connection failed"));
    vi.spyOn(console, "error").mockImplementation(() => {});

    const response = await GET();
    const body = await response.json();

    expect(response.status).toBe(503);
    expect(body).toEqual({ error: "Banco de dados indisponível." });
    expect(console.error).toHaveBeenCalledOnce();
  });

  it("prefere DATABASE_URL e habilita SSL para URLs remotas", async () => {
    vi.stubEnv(
      "DATABASE_URL",
      "postgresql://user:password@database.example.com/app",
    );
    vi.stubEnv("PGHOST", "separate-host");
    vi.resetModules();

    await import("../app/api/v1/status/route.js");

    expect(poolOptions).toEqual([
      {
        connectionString: "postgresql://user:password@database.example.com/app",
        ssl: true,
      },
    ]);
  });

  it("usa as configurações PG* quando DATABASE_URL não existe", async () => {
    vi.stubEnv("DATABASE_URL", "");
    vi.stubEnv("PGHOST", "database.example.com");
    vi.stubEnv("PGUSER", "user");
    vi.resetModules();

    await import("../app/api/v1/status/route.js");

    expect(poolOptions).toEqual([{}]);
  });

  it("não força SSL para conexões locais", async () => {
    vi.stubEnv(
      "DATABASE_URL",
      "postgresql://tabnews:tabnews_local_dev@127.0.0.1:5432/clone_tabnews",
    );
    vi.resetModules();

    await import("../app/api/v1/status/route.js");

    expect(poolOptions).toEqual([
      {
        connectionString:
          "postgresql://tabnews:tabnews_local_dev@127.0.0.1:5432/clone_tabnews",
      },
    ]);
  });
});
