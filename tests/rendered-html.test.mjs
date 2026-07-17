import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

const root = new URL("../", import.meta.url);

test("mantém identidade e fluxo principal do Radar Pet", async () => {
  const [page, layout, schema, workflow] = await Promise.all([
    readFile(new URL("app/page.tsx", root), "utf8"),
    readFile(new URL("app/layout.tsx", root), "utf8"),
    readFile(new URL("db/schema.ts", root), "utf8"),
    readFile(new URL("n8n/Radar-Pet-Assistido-V2-API.workflow.json", root), "utf8"),
  ]);

  assert.match(layout, /Carteira Ativa|Radar Pet/i);
  assert.match(page, /Radar Pet/);
  assert.match(page, /Novo cliente/);
  assert.match(page, /Preparar mensagem/);
  assert.match(schema, /customers/);
  assert.match(schema, /purchases/);
  assert.match(schema, /opportunities/);
  assert.match(workflow, /COLE_AQUI_A_CHAVE_DO_RADAR/);
  assert.match(workflow, /COLE_AQUI_O_TOKEN_DE_ACESSO_DO_SITE/);
});

test("documenta o projeto para publicação segura", async () => {
  const [readme, security, envExample] = await Promise.all([
    readFile(new URL("README.md", root), "utf8"),
    readFile(new URL("SECURITY.md", root), "utf8"),
    readFile(new URL(".env.example", root), "utf8"),
  ]);

  assert.match(readme, /Cloudflare D1/);
  assert.match(readme, /n8n/);
  assert.match(security, /Não publique arquivos `.env`/);
  assert.match(envExample, /gere-uma-chave-longa-e-aleatoria/);
});
