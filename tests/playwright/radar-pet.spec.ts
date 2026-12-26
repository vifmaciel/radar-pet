import { test, expect } from "@playwright/test";

// Radar Pet — primeira suíte Playwright (@playwright/test).
// Cobre a API de clientes (POST/GET /api/radar) e o fluxo de cadastro na tela.
// Roda contra o servidor de desenvolvimento em http://localhost:3000
// (o playwright.config.ts sobe o `npm run dev` sozinho, se ainda não estiver no ar).

function uniquePhone() {
  // Telefone único por execução: evita bater no mesmo cliente da execução anterior
  // (o POST reaproveita cliente com mesmo telefone + pet).
  return `119${String(Date.now()).slice(-8)}`;
}

function newClient(authorized = true) {
  const stamp = Date.now();
  return {
    name: `Playwright Teste ${stamp}`,
    phone: uniquePhone(),
    pet: "Teste",
    kind: "Cachorro",
    product: "Ração Teste",
    category: "Ração",
    lastPurchase: new Date().toISOString().slice(0, 10),
    cycle: 30,
    authorized,
  };
}

test.describe("API /api/radar", () => {
  test("POST cria cliente com autorização e retorna 201", async ({ request }) => {
    const client = newClient(true);
    const res = await request.post("/api/radar", { data: client });
    expect(res.status()).toBe(201);
    const body = await res.json();
    expect(body.ok).toBe(true);
    expect(body.customerId).toBeTruthy();
    expect(body.purchaseId).toBeTruthy();
  });

  test("POST cria cliente sem autorização (cadastro salvo, só a Fila é bloqueada)", async ({ request }) => {
    const client = newClient(false);
    const res = await request.post("/api/radar", { data: client });
    expect(res.status()).toBe(201);

    const list = await request.get("/api/radar");
    expect(list.status()).toBe(200);
    const data = await list.json();
    const saved = data.customers.find((c: { phone: string }) => c.phone === client.phone);
    expect(saved).toBeTruthy();
    expect(saved.authorized).toBe(false);
  });

  test("POST sem nome retorna 400", async ({ request }) => {
    const res = await request.post("/api/radar", { data: { ...newClient(), name: "" } });
    expect(res.status()).toBe(400);
  });

  test("POST com telefone inválido retorna 400", async ({ request }) => {
    const res = await request.post("/api/radar", { data: { ...newClient(), phone: "123" } });
    expect(res.status()).toBe(400);
  });

  test("GET lista clientes e fila", async ({ request }) => {
    const res = await request.get("/api/radar");
    expect(res.status()).toBe(200);
    const data = await res.json();
    expect(Array.isArray(data.customers)).toBe(true);
    expect(Array.isArray(data.queue)).toBe(true);
  });
});

test.describe("Cadastro na tela", () => {
  test("Novo cliente aparece na lista de Clientes", async ({ page }) => {
    const client = newClient(true);
    await page.goto("/");
    // O botão vem no HTML antes da hidratação; o clique pode cair antes do
    // React anexar o handler. Clica até o modal abrir.
    await expect(async () => {
      await page.getByRole("button", { name: "Novo cliente" }).click();
      await expect(page.getByLabel("Nome do cliente")).toBeVisible({ timeout: 2_000 });
    }).toPass({ timeout: 15_000 });
    await page.getByLabel("Nome do cliente").fill(client.name);
    await page.getByRole("textbox", { name: "WhatsApp" }).fill(client.phone);
    await page.getByLabel("Nome do pet").fill(client.pet);
    await page.getByLabel("Produto ou serviço").fill(client.product);
    await page.getByLabel("Data da compra").fill(client.lastPurchase);
    await page.getByLabel("Ciclo em dias").fill(String(client.cycle));
    await page
      .getByLabel("Cliente autorizou contato de recompra pelo WhatsApp")
      .check();
    await page.getByRole("button", { name: "Salvar cliente" }).click();

    // O modal fecha quando o cadastro salva; só então dá para trocar de aba.
    await expect(page.getByText("Novo cliente e compra")).toBeHidden();
    await page.getByRole("button", { name: "Clientes" }).click();
    await expect(page.getByText(client.name)).toBeVisible();
  });
});
