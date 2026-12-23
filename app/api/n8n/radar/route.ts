import { env } from "cloudflare:workers";
import { and, desc, eq } from "drizzle-orm";
import { getDb } from "../../../../db";
import { customers, opportunities, purchases, shops } from "../../../../db/schema";
import { buildProductOpportunities } from "../../../../automation/product-opportunities.mjs";

const SHOP_ID = "shop-piloto";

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
  // Busca o que já existe no banco e entrega para o motor.
  // Sem isso, o motor não tem como saber que a oportunidade já foi criada.
  const existing = await db.select({ purchaseId: opportunities.purchaseId, expectedAt: opportunities.expectedAt })
    .from(opportunities).where(eq(opportunities.shopId, SHOP_ID));
  const { queue, errors } = buildProductOpportunities(rows, { today: new Date(), shopName: shop.name, defaultDdd: shop.defaultDdd, existingQueue: existing });
  const created: string[] = [];
  const updated: string[] = [];
  for (const item of queue) {
    const opportunityId = `opo-${crypto.randomUUID()}`;
    // A data da compra pode ter sido editada depois da oportunidade existir: a dedup (compra + data prevista) nao reconhece a antiga e o motor criaria outra linha para a mesma compra. Atualiza a oportunidade Pendente mais recente dessa compra com a data nova.
    const same = await db.select({ id: opportunities.id }).from(opportunities).where(and(eq(opportunities.purchaseId, item.compra_id), eq(opportunities.expectedAt, item.data_prevista))).get();
    if (same) continue;
    const prior = await db.select({ id: opportunities.id }).from(opportunities).where(and(eq(opportunities.purchaseId, item.compra_id), eq(opportunities.status, "Pendente"))).orderBy(desc(opportunities.createdAt)).get();
    if (prior) { await db.update(opportunities).set({ expectedAt: item.data_prevista, priority: item.prioridade, message: item.mensagem, updatedAt: new Date().toISOString() }).where(eq(opportunities.id, prior.id)); updated.push(prior.id); continue; }
    const inserted = await db.insert(opportunities).values({ id: opportunityId, shopId: SHOP_ID, customerId: item.cliente_id, purchaseId: item.compra_id, expectedAt: item.data_prevista, priority: item.prioridade, message: item.mensagem, status: "Pendente", createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() }).onConflictDoNothing().returning({ id: opportunities.id });
    if (inserted.length) created.push(opportunityId);
  }
  return Response.json({ ok: true, processedCustomers: new Set(rows.map(row => row.customer.id)).size, createdOpportunities: created.length, opportunityIds: created, updatedOpportunities: updated.length, updatedOpportunityIds: updated, errors, executedAt: new Date().toISOString() });
}
