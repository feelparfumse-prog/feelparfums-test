import { boolean, index, integer, jsonb, pgTable, primaryKey, real, text, timestamp, uniqueIndex } from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import type { Localized, LocalizedList } from "@/config/site";
import type { Concentration, Family, Gender, Mood, OrderStatus, PaymentStatus } from "@/config/commerce";

const created = () => timestamp("created_at", { withTimezone: true }).notNull().defaultNow();

export const brands = pgTable("brands", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  description: jsonb("description").$type<Localized>().notNull(),
  isDemo: boolean("is_demo").notNull().default(false),
});

export const categories = pgTable("categories", {
  id: text("id").primaryKey(), // doubles as the URL slug
  name: jsonb("name").$type<Localized>().notNull(),
  description: jsonb("description").$type<Localized>().notNull(),
  sort: integer("sort").notNull().default(0),
});

export type ProductImage = { src: string; alt?: Localized };

export const products = pgTable("products", {
  id: text("id").primaryKey(),
  slug: text("slug").notNull(),
  name: text("name").notNull(),
  brandId: text("brand_id").notNull().references(() => brands.id, { onDelete: "restrict" }),
  gender: text("gender").$type<Gender>().notNull(),
  concentration: text("concentration").$type<Concentration>().notNull(),
  family: text("family").$type<Family>().notNull(),
  moods: jsonb("moods").$type<Mood[]>().notNull().default([]),
  summary: jsonb("summary").$type<Localized>().notNull(),
  description: jsonb("description").$type<Localized>().notNull(),
  topNotes: jsonb("top_notes").$type<LocalizedList>().notNull(),
  heartNotes: jsonb("heart_notes").$type<LocalizedList>().notNull(),
  baseNotes: jsonb("base_notes").$type<LocalizedList>().notNull(),
  images: jsonb("images").$type<ProductImage[]>().notNull().default([]),
  /** Ingredient list and EU responsible person: required information for real cosmetics. */
  ingredients: text("ingredients").notNull().default(""),
  responsiblePerson: text("responsible_person").notNull().default(""),
  isPublished: boolean("is_published").notNull().default(true),
  isFeatured: boolean("is_featured").notNull().default(false),
  isNew: boolean("is_new").notNull().default(false),
  isBestSeller: boolean("is_best_seller").notNull().default(false),
  isDemo: boolean("is_demo").notNull().default(false),
  popularity: integer("popularity").notNull().default(0),
  demoRating: real("demo_rating"),
  createdAt: created(),
}, (t) => [uniqueIndex("products_slug").on(t.slug)]);

export const variants = pgTable("variants", {
  id: text("id").primaryKey(), // SKU
  productId: text("product_id").notNull().references(() => products.id, { onDelete: "cascade", onUpdate: "cascade" }),
  volumeMl: integer("volume_ml").notNull(),
  priceCents: integer("price_cents").notNull(),
  /** Lowest price of the 30 days before the discount (EU price-indication rules). */
  compareAtCents: integer("compare_at_cents"),
  stock: integer("stock").notNull().default(0),
}, (t) => [index("variants_product").on(t.productId)]);

export const productCategories = pgTable("product_categories", {
  productId: text("product_id").notNull().references(() => products.id, { onDelete: "cascade" }),
  categoryId: text("category_id").notNull().references(() => categories.id, { onDelete: "cascade" }),
}, (t) => [primaryKey({ columns: [t.productId, t.categoryId] })]);

export const users = pgTable("users", {
  id: text("id").primaryKey(),
  email: text("email").notNull(),
  name: text("name").notNull().default(""),
  passwordHash: text("password_hash").notNull(),
  role: text("role").$type<"customer" | "admin">().notNull().default("customer"),
  createdAt: created(),
}, (t) => [uniqueIndex("users_email").on(t.email)]);

export const sessions = pgTable("sessions", {
  tokenHash: text("token_hash").primaryKey(),
  userId: text("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
});

export type Address = { firstName: string; lastName: string; phone: string; street: string; houseNumber: string; extra: string; postalCode: string; city: string; country: string };

export const orders = pgTable("orders", {
  id: text("id").primaryKey(), // human readable order number
  /** Unguessable key for the status page, so an order number alone reveals nothing. */
  accessToken: text("access_token").notNull(),
  checkoutId: text("checkout_id").notNull(),
  userId: text("user_id").references(() => users.id, { onDelete: "set null" }),
  email: text("email").notNull(),
  address: jsonb("address").$type<Address>().notNull(),
  locale: text("locale").notNull(),
  status: text("status").$type<OrderStatus>().notNull(),
  paymentStatus: text("payment_status").$type<PaymentStatus>().notNull(),
  paymentProvider: text("payment_provider"),
  paymentRef: text("payment_ref"),
  shippingMethod: text("shipping_method").notNull(),
  subtotalCents: integer("subtotal_cents").notNull(),
  shippingCents: integer("shipping_cents").notNull(),
  vatRate: real("vat_rate").notNull(),
  vatCents: integer("vat_cents").notNull(),
  totalCents: integer("total_cents").notNull(),
  /** Set when paid stock could not be fully deducted, so staff can act. */
  needsAttention: boolean("needs_attention").notNull().default(false),
  createdAt: created(),
}, (t) => [uniqueIndex("orders_token").on(t.accessToken), uniqueIndex("orders_checkout").on(t.checkoutId), index("orders_email").on(t.email), index("orders_payment").on(t.paymentRef)]);

export const orderItems = pgTable("order_items", {
  id: text("id").primaryKey(),
  orderId: text("order_id").notNull().references(() => orders.id, { onDelete: "cascade" }),
  variantId: text("variant_id").notNull(),
  name: text("name").notNull(),
  brand: text("brand").notNull(),
  image: text("image").notNull(),
  volumeMl: integer("volume_ml").notNull(),
  unitCents: integer("unit_cents").notNull(),
  quantity: integer("quantity").notNull(),
}, (t) => [index("items_order").on(t.orderId)]);

export const reviews = pgTable("reviews", {
  id: text("id").primaryKey(),
  productId: text("product_id").notNull().references(() => products.id, { onDelete: "cascade" }),
  orderId: text("order_id").notNull(),
  author: text("author").notNull(),
  rating: integer("rating").notNull(),
  body: text("body").notNull(),
  approved: boolean("approved").notNull().default(false),
  createdAt: created(),
}, (t) => [index("reviews_product").on(t.productId), uniqueIndex("reviews_once").on(t.productId, t.orderId)]);

export const subscribers = pgTable("subscribers", {
  email: text("email").primaryKey(),
  locale: text("locale").notNull(),
  /** Exact wording agreed to, kept as proof of consent. */
  consentText: text("consent_text").notNull(),
  createdAt: created(),
});

/** Contact messages and withdrawal declarations. */
export const messages = pgTable("messages", {
  id: text("id").primaryKey(),
  kind: text("kind").$type<"contact" | "withdrawal">().notNull(),
  name: text("name").notNull(),
  email: text("email").notNull(),
  orderId: text("order_id"),
  body: text("body").notNull(),
  handled: boolean("handled").notNull().default(false),
  createdAt: created(),
});

export const settings = pgTable("settings", { key: text("key").primaryKey(), value: jsonb("value").notNull() });

export const productRelations = relations(products, ({ one, many }) => ({
  brand: one(brands, { fields: [products.brandId], references: [brands.id] }),
  variants: many(variants), categories: many(productCategories),
}));
export const variantRelations = relations(variants, ({ one }) => ({ product: one(products, { fields: [variants.productId], references: [products.id] }) }));
export const pcRelations = relations(productCategories, ({ one }) => ({
  product: one(products, { fields: [productCategories.productId], references: [products.id] }),
  category: one(categories, { fields: [productCategories.categoryId], references: [categories.id] }),
}));
export const orderRelations = relations(orders, ({ many }) => ({ items: many(orderItems) }));
export const itemRelations = relations(orderItems, ({ one }) => ({ order: one(orders, { fields: [orderItems.orderId], references: [orders.id] }) }));
