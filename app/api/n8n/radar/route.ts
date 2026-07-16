import { env } from "cloudflare:workers";
import { and, desc, eq } from "drizzle-orm";
import { getDb } from "../../../../db";
import { customers, opportunities, purchases, shops } from "../../../../db/schema";

const SHOP_ID = "shop-piloto";
const DAY = 86_400_000;
const iso = (date: Date) => date.toISOString().slice(0, 10);

function authorized(request: Request) {
  const configured = (env as unknown as { N8N_API_KEY?: string }).N8N_API_KEY;
  return Boolean(configured && request.headers.get("x-radar-key") === configured);
}

export async function POST(request: Request) {
  if (!authorized(request)) return Response.json({ error: "Não autorizado" }, { status: 401 });
  const db = getDb();
  const shop = await db.select().from(shops).where(eq(shops.id, SHOP_ID)).get();
  if (!shop) return Response.json({ error: "Loja ainda não inicializada. Abra o painel uma vez." }, { status: 409 });

  const rows = await db.select({ customer: customers, purchase: purchases })
    .from(purchases).innerJoin(customers, eq(customers.id, purchases.customerId))
    .where(and(eq(purchases.shopId, SHOP_ID), eq(customers.active, true), eq(customers.authorized, true)))
    .orderBy(desc(purchases.purchasedAt));
  const latest = new Map<string, typeof rows[number]>();
  for (const row of rows) if (!latest.has(row.customer.id)) latest.set(row.customer.id, row);

  const today = new Date(); today.setHours(12, 0, 0, 0);
  const created: string[] = [];
  for (const { customer, purchase } of latest.values()) {
    const bought = new Date(`${purchase.purchasedAt.slice(0, 10)}T12:00:00`);
    const expected = new Date(bought.getTime() + purchase.cycleDays * DAY);
    const expectedAt = iso(expected);
    if (today < new Date(expected.getTime() - 3 * DAY)) continue;
    const existing = await db.select({ id: opportunities.id }).from(opportunities)
      .where(and(eq(opportunities.purchaseId, purchase.id), eq(opportunities.expectedAt, expectedAt))).get();
    if (existing) continue;
    const daysLate = Math.floor((today.getTime() - expected.getTime()) / DAY);
    const firstName = customer.name.trim().split(/\s+/)[0];
    const message = `Oi, ${firstName}! A reposição de ${purchase.product.toLowerCase()} do(a) ${customer.pet} está próxima. Quer que eu deixe separado?`;
    const opportunityId = `opo-${crypto.randomUUID()}`;
    await db.insert(opportunities).values({ id: opportunityId, shopId: SHOP_ID, customerId: customer.id, purchaseId: purchase.id, expectedAt, priority: daysLate >= 0 ? "Alta" : "Média", message, status: "Pendente", createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() });
    created.push(opportunityId);
  }

  return Response.json({ ok: true, processedCustomers: latest.size, createdOpportunities: created.length, opportunityIds: created, executedAt: new Date().toISOString() });
}
