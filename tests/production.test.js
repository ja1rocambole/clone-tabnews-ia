import { spawn } from "node:child_process";
import { createServer } from "node:net";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

const pageTitle = "Coisas que eu aprendi até meus 24 anos";
const startTimeout = 30000;

let server;
let serverUrl;
let serverOutput = "";
let serverError;

async function findAvailablePort() {
  const portServer = createServer();

  await new Promise((resolve, reject) => {
    portServer.once("error", reject);
    portServer.listen(0, "127.0.0.1", resolve);
  });

  const { port } = portServer.address();
  await new Promise((resolve, reject) => {
    portServer.close((error) => (error ? reject(error) : resolve()));
  });

  return port;
}

async function waitForServer() {
  const deadline = Date.now() + startTimeout;
  let connectionError;

  while (Date.now() < deadline) {
    if (serverError) {
      throw new Error("Não foi possível iniciar o servidor Next.js.", {
        cause: serverError,
      });
    }

    if (server.exitCode !== null) {
      throw new Error(
        `O servidor Next.js encerrou antes de ficar pronto.\n${serverOutput}`,
      );
    }

    try {
      await fetch(serverUrl, { signal: AbortSignal.timeout(1000) });
      return;
    } catch (error) {
      connectionError = error;
    }

    await new Promise((resolve) => setTimeout(resolve, 250));
  }

  throw new Error(`O servidor Next.js não iniciou a tempo.\n${serverOutput}`, {
    cause: connectionError,
  });
}

beforeAll(async () => {
  const port = await findAvailablePort();
  serverUrl = `http://127.0.0.1:${port}`;
  server = spawn(
    "next",
    ["start", "--hostname", "127.0.0.1", "--port", String(port)],
    {
      stdio: ["ignore", "pipe", "pipe"],
      env: {
        ...process.env,
        DATABASE_URL:
          process.env.DATABASE_URL ??
          "postgresql://tabnews:tabnews_local_dev@127.0.0.1:5432/clone_tabnews",
      },
    },
  );

  server.on("error", (error) => {
    serverError = error;
  });

  for (const stream of [server.stdout, server.stderr]) {
    stream.on("data", (chunk) => {
      serverOutput = `${serverOutput}${chunk}`.slice(-4000);
    });
  }

  await waitForServer();
});

afterAll(async () => {
  if (!server || server.exitCode !== null || server.signalCode !== null) {
    return;
  }

  const exited = new Promise((resolve) => server.once("exit", resolve));
  server.kill("SIGTERM");

  let timeout;
  const timedOut = await Promise.race([
    exited.then(() => false),
    new Promise((resolve) => {
      timeout = setTimeout(() => resolve(true), 5000);
    }),
  ]);
  clearTimeout(timeout);

  if (timedOut && server.exitCode === null && server.signalCode === null) {
    server.kill("SIGKILL");
    await exited;
  }
});

describe("servidor de produção", () => {
  it("responde 200 na home e inclui o título da página", async () => {
    const response = await fetch(serverUrl, {
      signal: AbortSignal.timeout(5000),
    });
    const html = await response.text();
    const heading = html.match(/<h1>(.*?)<\/h1>/)?.[1];

    expect(response.status).toBe(200);
    expect(html).toContain(`<title>${pageTitle}</title>`);
    expect(heading).toBe("Algumas coisas que eu aprendi até meus 24 anos");
  });

  it("responde 404 para uma rota inexistente", async () => {
    const response = await fetch(`${serverUrl}/rota-inexistente`, {
      redirect: "manual",
      signal: AbortSignal.timeout(5000),
    });

    expect(response.status).toBe(404);
  });

  it("consulta o status usando o servidor e o banco de dados", async () => {
    const response = await fetch(`${serverUrl}/api/v1/status`, {
      signal: AbortSignal.timeout(5000),
    });
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(Date.parse(body.updated_at)).not.toBeNaN();
    expect(body.dependencies.database.version).toContain("PostgreSQL 19.0");
    expect(body.dependencies.database.max_connections).toBeGreaterThan(0);
    expect(body.dependencies.database.opened_connections).toBeGreaterThan(0);
  });
});
