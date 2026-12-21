// Keep the newest purchase of each product for each customer and pet record.
export function latestProductPurchases(rows) {
  const sorted = [...rows].sort((a, b) =>
    b.purchase.purchasedAt.localeCompare(a.purchase.purchasedAt) ||
    b.purchase.createdAt.localeCompare(a.purchase.createdAt) ||
    b.purchase.id.localeCompare(a.purchase.id)
  );
  const latest = new Map();
  for (const row of sorted) {
    const key = JSON.stringify([row.customer.id, row.purchase.category.trim().toLowerCase(), row.purchase.product.trim().toLowerCase()]);
    if (!latest.has(key)) latest.set(key, row);
  }
  return [...latest.values()];
}
