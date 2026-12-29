import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const { query } = vi.hoisted(() => ({ query: vi.fn() }));

vi.mock("pg", () => ({
  Pool: vi.fn(function Pool() {
    return { query };
  }),
}));

import { GET } from "../app/api/v1/status/route.js";

describe("GET /api/v1/status", () => {
  beforeEach(() => {
    query.mockReset();
  });

  afterEach(() => {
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
});
