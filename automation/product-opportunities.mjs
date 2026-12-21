import { buildRadarQueue } from "./radar-engine.mjs";
import { latestProductPurchases } from "./purchase-selection.mjs";

// Configuração por categoria: antecedência (dias antes da data prevista em que
// a oportunidade entra na Fila) e ciclo padrão (dias entre compras).
// Antes esses dois valores estavam fixos no código (3 e 30) para toda categoria.
// O padrão é 3 dias de antecedência e 30 dias de ciclo quando a categoria
// não tem configuração própria.
const DEFAULT_CONFIG = { antecedencia_dias: 3, ciclo_padrao_dias: 30 };
const CATEGORY_CONFIG = {
  "Ração": { antecedencia_dias: 3, ciclo_padrao_dias: 30 },
  "Areia": { antecedencia_dias: 3, ciclo_padrao_dias: 30 },
  "Antipulgas": { antecedencia_dias: 5, ciclo_padrao_dias: 30 },
  "Sachês": { antecedencia_dias: 3, ciclo_padrao_dias: 30 },
  "Banho e tosa": { antecedencia_dias: 2, ciclo_padrao_dias: 30 },
  "Outros": { antecedencia_dias: 3, ciclo_padrao_dias: 30 },
};

export function buildProductOpportunities(rows, { today, shopName, defaultDdd, existingQueue = [] }) {
  const latest = latestProductPurchases(rows);
  const customers = [...new Map(latest.map(({ customer }) => [customer.id, {
    cliente_id: customer.id, nome: customer.name, telefone: customer.phone,
    pet: customer.pet, ativo: customer.active ? "Sim" : "Não",
    autorizado: customer.authorized ? "Sim" : "Não",
  }])).values()];
  const purchases = latest.map(({ purchase }) => ({
    compra_id: purchase.id, cliente_id: purchase.customerId, produto: purchase.product,
    categoria: purchase.category, data_compra: purchase.purchasedAt, ciclo_dias: purchase.cycleDays,
  }));
  const settings = [...new Set(purchases.map(p => p.categoria))].map(categoria => ({
    categoria, ativa: "Sim", ...(CATEGORY_CONFIG[categoria] ?? DEFAULT_CONFIG),
    nome_loja: shopName, ddd_padrao: defaultDdd,
    modelo: "Oi, {nome}! A reposição de {produto} do(a) {pet} está próxima. Quer que eu deixe separado?",
  }));
  const { queue, errors } = buildRadarQueue({ customers, purchases, settings, existingQueue, today });
  const purchaseById = new Map(latest.map(({ purchase }) => [purchase.id, purchase]));
  return { queue: queue.map(item => {
    const purchaseId = item.compra_id;
    return { ...item, purchaseId, purchase: purchaseById.get(purchaseId) };
  }), errors };
}
