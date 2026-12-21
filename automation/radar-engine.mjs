/**
 * Motor puro do Radar Pet Assistido.
 * Pode ser usado em testes locais e adaptado para um Code node do n8n.
 */

const DAY_MS = 86_400_000;

function onlyDigits(value) {
  return String(value ?? "").replace(/\D/g, "");
}

function normalizePhone(value, defaultDdd = "11") {
  let phone = onlyDigits(value);
  if (phone.startsWith("55") && phone.length >= 12) return phone;
  if (phone.length === 8 || phone.length === 9) phone = `${defaultDdd}${phone}`;
  return phone.length >= 10 ? `55${phone}` : "";
}

function utcDate(value) {
  if (!value) return null;
  const date = value instanceof Date ? new Date(value) : new Date(`${String(value).slice(0, 10)}T12:00:00Z`);
  return Number.isNaN(date.getTime()) ? null : date;
}

function isoDate(value) {
  return value ? value.toISOString().slice(0, 10) : "";
}

function replaceTokens(template, data) {
  return String(template ?? "")
    .replaceAll("{nome}", data.nome.split(" ")[0] || data.nome)
    .replaceAll("{pet}", data.pet)
    .replaceAll("{produto}", data.produto.toLowerCase())
    .replaceAll("{loja}", data.loja);
}

function opportunityId(customerId, purchaseId, expectedDate) {
  return `OPO-${customerId}-${purchaseId}-${expectedDate}`;
}

/**
 * @param {object} input
 * @param {Array<object>} input.customers
 * @param {Array<object>} input.purchases
 * @param {Array<object>} input.settings
 * @param {Array<object>} [input.existingQueue]
 * @param {Date|string} [input.today]
 */
export function buildRadarQueue({ customers, purchases, settings, existingQueue = [], today = new Date() }) {
  const now = utcDate(today) ?? new Date();
  now.setUTCHours(12, 0, 0, 0);
  const customerById = new Map(customers.map(customer => [String(customer.cliente_id), customer]));
  const settingByCategory = new Map(settings.map(setting => [String(setting.categoria), setting]));
  const existingIds = new Set(existingQueue.map(item => String(item.oportunidade_id)));
  // Chave real de duplicata: mesma compra + mesma data prevista.
  // É a mesma chave do índice único do banco (purchaseId, expectedAt).
  // O ID gerado (OPO-...) nunca é igual ao ID do banco (opo-uuid),
  // por isso comparar só por ID não protege contra o que já está gravado.
  function dedupKey(item) {
    const purchase = item.purchaseId ?? item.purchase_id ?? item.compra_id ?? "";
    const expected = item.expectedAt ?? item.expected_at ?? item.data_prevista ?? "";
    if (!purchase || !expected) return null;
    return `${purchase}|${String(expected).slice(0, 10)}`;
  }
  const existingKeys = new Set(existingQueue.map(dedupKey).filter(Boolean));
  const queue = [];
  const errors = [];

  for (const purchase of purchases) {
    const purchaseId = String(purchase.compra_id ?? "");
    const customerId = String(purchase.cliente_id ?? "");
    const customer = customerById.get(customerId);
    const setting = settingByCategory.get(String(purchase.categoria ?? ""));
    const purchaseDate = utcDate(purchase.data_compra);

    if (!purchaseId || !customerId || !customer || !purchaseDate || !setting) {
      errors.push({ origem: "Compras", linha_id: purchaseId || customerId || "sem-id", motivo: "Compra, cliente, data ou categoria inválida" });
      continue;
    }
    if (String(customer.ativo).toLowerCase() !== "sim") continue;
    if (String(customer.autorizado).toLowerCase() !== "sim") {
      errors.push({ origem: "Clientes", linha_id: customerId, motivo: "Cliente sem autorização de contato" });
      continue;
    }
    if (String(setting.ativa).toLowerCase() !== "sim") continue;

    const phone = normalizePhone(customer.telefone, setting.ddd_padrao || "11");
    if (!phone) {
      errors.push({ origem: "Clientes", linha_id: customerId, motivo: "Telefone inválido" });
      continue;
    }

    const cycle = Number(purchase.ciclo_dias || setting.ciclo_padrao_dias);
    const lead = Number(setting.antecedencia_dias || 0);
    if (!Number.isFinite(cycle) || cycle <= 0) {
      errors.push({ origem: "Configurações", linha_id: String(purchase.categoria), motivo: "Ciclo inválido" });
      continue;
    }

    const expected = new Date(purchaseDate.getTime() + cycle * DAY_MS);
    const eligibleFrom = new Date(expected.getTime() - lead * DAY_MS);
    if (now < eligibleFrom) continue;

    const daysLate = Math.floor((now.getTime() - expected.getTime()) / DAY_MS);
    const expectedIso = isoDate(expected);
    const id = opportunityId(customerId, purchaseId, expectedIso);
    if (existingIds.has(id) || existingKeys.has(`${purchaseId}|${expectedIso}`)) continue;

    const priority = daysLate >= 0 ? "Alta" : daysLate >= -3 ? "Média" : "Baixa";
    const context = {
      nome: String(customer.nome ?? ""),
      pet: String(customer.pet ?? "seu pet"),
      produto: String(purchase.produto ?? "produto"),
      loja: String(setting.nome_loja ?? "a loja"),
    };
    const message = replaceTokens(setting.modelo, context);

    queue.push({
      oportunidade_id: id,
      compra_id: purchaseId,
      data_fila: isoDate(now),
      cliente_id: customerId,
      nome: context.nome,
      telefone: phone,
      pet: context.pet,
      categoria: String(purchase.categoria),
      produto: String(purchase.produto),
      data_prevista: expectedIso,
      dias_atraso: daysLate,
      prioridade: priority,
      mensagem: message,
      link_whatsapp: `https://wa.me/${phone}?text=${encodeURIComponent(message)}`,
      status: "Pendente",
    });
  }

  queue.sort((a, b) => b.dias_atraso - a.dias_atraso || a.nome.localeCompare(b.nome, "pt-BR"));
  return { queue, errors };
}

