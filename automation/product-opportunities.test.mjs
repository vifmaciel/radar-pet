import test from "node:test";
import assert from "node:assert/strict";
import { buildProductOpportunities } from "./product-opportunities.mjs";

const customer = { id: "c1", name: "Ana", phone: "11987654321", pet: "Lua", active: true, authorized: true };
const purchase = (id, product, date) => ({
  id, customerId: customer.id, product, category: "Ração", purchasedAt: date,
  createdAt: date, cycleDays: 30,
});

test("considera produtos distintos e somente a compra mais recente de cada produto", () => {
  const rows = [
    { customer, purchase: purchase("a", "Ração A", "2026-06-01") },
    { customer, purchase: purchase("b", "Ração A", "2026-06-16") },
    { customer, purchase: purchase("c", "Ração B", "2026-06-16") },
  ];
  const { queue } = buildProductOpportunities(rows, { today: "2026-07-16", shopName: "Loja", defaultDdd: "11" });
  assert.deepEqual(queue.map(item => item.compra_id).sort(), ["b", "c"]);
});

test("não gera oportunidades para cadastro sem autorização", () => {
  const rows = [{ customer: { ...customer, authorized: false }, purchase: purchase("a", "Ração A", "2026-06-16") }];
  const { queue } = buildProductOpportunities(rows, { today: "2026-07-16", shopName: "Loja", defaultDdd: "11" });
  assert.equal(queue.length, 0);
});
