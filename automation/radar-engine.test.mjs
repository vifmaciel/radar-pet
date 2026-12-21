import test from "node:test";
import assert from "node:assert/strict";
import { buildRadarQueue } from "./radar-engine.mjs";

const settings = [{
  categoria: "Ração", ciclo_padrao_dias: 30, antecedencia_dias: 3, ativa: "Sim",
  modelo: "Oi, {nome}! A {produto} do(a) {pet} pode estar acabando. Quer reservar?",
  nome_loja: "Pet Bairro", ddd_padrao: "11",
}];

test("gera oportunidade elegível e link do WhatsApp", () => {
  const result = buildRadarQueue({
    today: "2026-07-16",
    customers: [{ cliente_id: "CLI-1", nome: "Ana Paula", telefone: "11987654321", pet: "Mingau", autorizado: "Sim", ativo: "Sim" }],
    purchases: [{ compra_id: "COM-1", cliente_id: "CLI-1", data_compra: "2026-06-16", produto: "Ração 10 kg", categoria: "Ração" }],
    settings,
  });
  assert.equal(result.queue.length, 1);
  assert.equal(result.queue[0].telefone, "5511987654321");
  assert.equal(result.queue[0].data_prevista, "2026-07-16");
  assert.match(result.queue[0].mensagem, /Ana/);
  assert.match(result.queue[0].link_whatsapp, /^https:\/\/wa\.me\/55/);
});

test("não inclui cliente sem autorização", () => {
  const result = buildRadarQueue({
    today: "2026-07-16",
    customers: [{ cliente_id: "CLI-1", nome: "Ana", telefone: "11987654321", pet: "Mingau", autorizado: "Não", ativo: "Sim" }],
    purchases: [{ compra_id: "COM-1", cliente_id: "CLI-1", data_compra: "2026-06-16", produto: "Ração", categoria: "Ração" }],
    settings,
  });
  assert.equal(result.queue.length, 0);
  assert.equal(result.errors[0].motivo, "Cliente sem autorização de contato");
});

test("não duplica oportunidade já existente", () => {
  const base = {
    today: "2026-07-16",
    customers: [{ cliente_id: "CLI-1", nome: "Ana", telefone: "11987654321", pet: "Mingau", autorizado: "Sim", ativo: "Sim" }],
    purchases: [{ compra_id: "COM-1", cliente_id: "CLI-1", data_compra: "2026-06-16", produto: "Ração", categoria: "Ração" }],
    settings,
  };
  const first = buildRadarQueue(base);
  const second = buildRadarQueue({ ...base, existingQueue: first.queue });
  assert.equal(second.queue.length, 0);
});

test("ignora compra antes da janela de antecedência", () => {
  const result = buildRadarQueue({
    today: "2026-06-20",
    customers: [{ cliente_id: "CLI-1", nome: "Ana", telefone: "11987654321", pet: "Mingau", autorizado: "Sim", ativo: "Sim" }],
    purchases: [{ compra_id: "COM-1", cliente_id: "CLI-1", data_compra: "2026-06-16", produto: "Ração", categoria: "Ração" }],
    settings,
  });
  assert.equal(result.queue.length, 0);
});

test("não duplica oportunidade que já existe no banco (formato opo-uuid)", () => {
  const result = buildRadarQueue({
    today: "2026-07-16",
    customers: [{ cliente_id: "CLI-1", nome: "Ana", telefone: "11987654321", pet: "Mingau", autorizado: "Sim", ativo: "Sim" }],
    purchases: [{ compra_id: "COM-1", cliente_id: "CLI-1", data_compra: "2026-06-16", produto: "Ração", categoria: "Ração" }],
    settings,
    existingQueue: [{ id: "opo-0000-uuid-qualquer", purchaseId: "COM-1", expectedAt: "2026-07-16" }],
  });
  assert.equal(result.queue.length, 0);
});

