import { integer, real, sqliteTable, text, uniqueIndex } from "drizzle-orm/sqlite-core";

export const shops = sqliteTable("shops", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  slug: text("slug").notNull().unique(),
  defaultDdd: text("default_ddd").notNull().default("11"),
  createdAt: text("created_at").notNull(),
});

export const customers = sqliteTable("customers", {
  id: text("id").primaryKey(),
  shopId: text("shop_id").notNull().references(() => shops.id),
  name: text("name").notNull(),
  phone: text("phone").notNull(),
  pet: text("pet").notNull(),
  species: text("species").notNull(),
  authorized: integer("authorized", { mode: "boolean" }).notNull().default(false),
  active: integer("active", { mode: "boolean" }).notNull().default(true),
  createdAt: text("created_at").notNull(),
}, table => [uniqueIndex("customers_shop_phone_pet_idx").on(table.shopId, table.phone, table.pet)]);

export const purchases = sqliteTable("purchases", {
  id: text("id").primaryKey(),
  shopId: text("shop_id").notNull().references(() => shops.id),
  customerId: text("customer_id").notNull().references(() => customers.id),
  product: text("product").notNull(),
  category: text("category").notNull(),
  purchasedAt: text("purchased_at").notNull(),
  cycleDays: integer("cycle_days").notNull(),
  value: real("value"),
  createdAt: text("created_at").notNull(),
});

export const opportunities = sqliteTable("opportunities", {
  id: text("id").primaryKey(),
  shopId: text("shop_id").notNull().references(() => shops.id),
  customerId: text("customer_id").notNull().references(() => customers.id),
  purchaseId: text("purchase_id").notNull().references(() => purchases.id),
  expectedAt: text("expected_at").notNull(),
  priority: text("priority").notNull(),
  message: text("message").notNull(),
  status: text("status").notNull().default("Pendente"),
  createdAt: text("created_at").notNull(),
  updatedAt: text("updated_at").notNull(),
}, table => [uniqueIndex("opportunities_purchase_expected_idx").on(table.purchaseId, table.expectedAt)]);

export const results = sqliteTable("results", {
  id: text("id").primaryKey(),
  shopId: text("shop_id").notNull().references(() => shops.id),
  opportunityId: text("opportunity_id").notNull().references(() => opportunities.id),
  outcome: text("outcome").notNull(),
  saleValue: real("sale_value"),
  notes: text("notes"),
  createdAt: text("created_at").notNull(),
});
