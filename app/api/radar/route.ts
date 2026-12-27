import { and, desc, eq } from "drizzle-orm";
import { getDb } from "../../../db";
import { customers, opportunities, purchases, results, shops } from "../../../db/schema";

const SHOP_ID = "shop-piloto";
const now = () => new Date().toISOString();
const id = (prefix: string) => `${prefix}-${crypto.randomUUID()}`;
const digits = (value: unknown) => String(value ?? "").replace(/\D/g, "");

async function ensureShop() {
  const db = getDb();
  await db.insert(shops).values({ id: SHOP_ID, name: "Meu Pet Shop", slug: "piloto", defaultDdd: "11", createdAt: now() }).onConflictDoNothing();
}

export async function GET() {
  try {
    await ensureShop();
    const db = getDb();
    const rows = await db.select({
      id: customers.id, name: customers.name, phone: customers.phone, pet: customers.pet,
      kind: customers.species, authorized: customers.authorized, product: purchases.product,
      category: purchases.category, lastPurchase: purchases.purchasedAt, cycle: purchases.cycleDays,
      purchaseId: purchases.id, status: opportunities.status, opportunityId: opportunities.id,
      expectedAt: opportunities.expectedAt, priority: opportunities.priority, message: opportunities.message,
    }).from(customers)
      .leftJoin(purchases, eq(purchases.customerId, customers.id))
      .leftJoin(opportunities, and(eq(opportunities.purchaseId, purchases.id), eq(opportunities.shopId, SHOP_ID)))
      .where(and(eq(customers.shopId, SHOP_ID), eq(customers.active, true)))
      .orderBy(desc(purchases.purchasedAt));

    // Oportunidade velha: a data prevista da oportunidade tem que bater com
    // a data que a compra atual prevê (última compra + ciclo). Se não bater,
    // a compra foi editada depois e a oportunidade antiga fica órfã.
    const DAY_MS = 86_400_000;
    const expectedFor = (row: typeof rows[number]) => {
      if (!row.lastPurchase || row.cycle == null) return null;
      const bought = new Date(`${String(row.lastPurchase).slice(0, 10)}T12:00:00`);
      return new Date(bought.getTime() + Number(row.cycle) * DAY_MS).toISOString().slice(0, 10);
    };
    const isStale = (row: typeof rows[number]) => Boolean(row.opportunityId && row.expectedAt && expectedFor(row) && String(row.expectedAt).slice(0, 10) !== expectedFor(row));
    // Uma compra pode ter mais de uma oportunidade (a data foi editada e o
    // motor criou outra). Entre as linhas da mesma compra, fica a que bate
    // com a data prevista atual; a velha continua escondida como antes.
    const latest = new Map<string, typeof rows[number]>();
    for (const row of rows) {
      const current = latest.get(row.id);
      if (!current) { latest.set(row.id, row); continue; }
      if (current.purchaseId === row.purchaseId && isStale(current) && !isStale(row)) latest.set(row.id, row);
    }
    const customerRows = [...latest.values()].map(row => {
      if (!isStale(row)) return { ...row, status: row.status ?? "Pendente" };
      // Oportunidade velha: esconde como se não existisse.
      // Ela continua no banco (órfã); o próximo disparo do motor cria a certa.
      return { ...row, status: "Pendente" as const, opportunityId: null, expectedAt: null, priority: null, message: null };
    });
    const resultRows = await db.select().from(results).where(eq(results.shopId, SHOP_ID)).orderBy(desc(results.createdAt));
    const latestProducts = new Map<string, typeof rows[number]>();
    for (const row of rows) {
      if (!row.purchaseId) continue;
      const key = JSON.stringify([row.id, row.category?.trim().toLowerCase(), row.product?.trim().toLowerCase()]);
      const current = latestProducts.get(key);
      if (!current) { latestProducts.set(key, row); continue; }
      if (current.purchaseId === row.purchaseId && isStale(current) && !isStale(row)) latestProducts.set(key, row);
    }
    const queue = [...latestProducts.values()].filter(row => row.opportunityId !== null && !isStale(row));
    return Response.json({ shop: { id: SHOP_ID, name: "Meu Pet Shop" }, customers: customerRows, queue, results: resultRows });
  } catch (error) {
    return Response.json({ error: error instanceof Error ? error.message : "Falha ao carregar o Radar" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    await ensureShop();
    const body = await request.json() as Record<string, unknown>;
    const required = ["name", "phone", "pet", "kind", "product", "lastPurchase"];
    if (required.some(key => !String(body[key] ?? "").trim())) return Response.json({ error: "Preencha todos os campos obrigatórios." }, { status: 400 });
    const phone = digits(body.phone);
    if (phone.length < 10) return Response.json({ error: "Telefone inválido." }, { status: 400 });
    // O consentimento não bloqueia o cadastro: o cliente e a compra são salvos
    // com ou sem autorização. Só a entrada na Fila é bloqueada — o motor
    // (POST /api/n8n/radar) só processa clientes com authorized = true.
    const authorized = body.authorized === true;
    const db = getDb();
    const existingCustomer = await db.select({ id: customers.id }).from(customers)
      .where(and(eq(customers.shopId, SHOP_ID), eq(customers.phone, phone), eq(customers.pet, String(body.pet).trim())))
      .get();
    const customerId = existingCustomer?.id ?? id("cli");
    const purchaseId = id("com");
    const createdAt = now();
    // Defeito 9 (27/12): lançar uma compra nova não muda o consentimento —
    // o authorized do cliente existente é mantido; só a edição explícita (PATCH) muda.
    if (existingCustomer) {
      await db.update(customers).set({ name: String(body.name).trim(), species: String(body.kind), active: true }).where(eq(customers.id, customerId));
    } else {
      await db.insert(customers).values({ id: customerId, shopId: SHOP_ID, name: String(body.name).trim(), phone, pet: String(body.pet).trim(), species: String(body.kind), authorized, active: true, createdAt });
    }
    await db.insert(purchases).values({ id: purchaseId, shopId: SHOP_ID, customerId, product: String(body.product).trim(), category: String(body.category ?? "Outros"), purchasedAt: String(body.lastPurchase).slice(0, 10), cycleDays: Math.max(1, Number(body.cycle) || 30), createdAt });
    return Response.json({ ok: true, customerId, purchaseId, existingCustomer: Boolean(existingCustomer) }, { status: 201 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Falha ao salvar cliente";
    return Response.json({ error: message }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  try {
    const body = await request.json() as Record<string, unknown>;
    if (body.action === "update_customer") {
      const customerId = String(body.customerId ?? "");
      const purchaseId = String(body.purchaseId ?? "");
      const required = ["name", "phone", "pet", "kind", "product", "lastPurchase"];
      if (!customerId || !purchaseId || required.some(key => !String(body[key] ?? "").trim())) return Response.json({ error: "Preencha todos os campos obrigatórios." }, { status: 400 });
      const phone = digits(body.phone);
      if (phone.length < 10) return Response.json({ error: "Telefone inválido." }, { status: 400 });
      const db = getDb();
      await db.batch([
        db.update(customers).set({ name: String(body.name).trim(), phone, pet: String(body.pet).trim(), species: String(body.kind), authorized: body.authorized === true }).where(and(eq(customers.id, customerId), eq(customers.shopId, SHOP_ID))),
        db.update(purchases).set({ product: String(body.product).trim(), category: String(body.category ?? "Outros"), purchasedAt: String(body.lastPurchase).slice(0, 10), cycleDays: Math.max(1, Number(body.cycle) || 30) }).where(and(eq(purchases.id, purchaseId), eq(purchases.shopId, SHOP_ID))),
      ]);
      return Response.json({ ok: true });
    }
    const opportunityId = String(body.opportunityId ?? "");
    const status = String(body.status ?? "");
    const allowed = new Set(["Pendente", "Enviado", "Respondeu", "Vendeu"]);
    if (!opportunityId || !allowed.has(status)) return Response.json({ error: "Atualização inválida." }, { status: 400 });
    const db = getDb();
    await db.update(opportunities).set({ status, updatedAt: now() }).where(and(eq(opportunities.id, opportunityId), eq(opportunities.shopId, SHOP_ID)));
    if (status !== "Pendente") await db.insert(results).values({ id: id("res"), shopId: SHOP_ID, opportunityId, outcome: status, saleValue: Number(body.saleValue) || null, createdAt: now() });
    return Response.json({ ok: true });
  } catch (error) {
    return Response.json({ error: error instanceof Error ? error.message : "Falha ao atualizar" }, { status: 500 });
  }
}
