import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, timestamp, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const urls = pgTable("urls", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  originalUrl: text("original_url").notNull(),
  shortCode: varchar("short_code", { length: 50 }).notNull().unique(),
  customShortcode: boolean("custom_shortcode").default(false),
  validityMinutes: integer("validity_minutes").notNull().default(30),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  expiresAt: timestamp("expires_at").notNull(),
  clicks: integer("clicks").notNull().default(0),
  isActive: boolean("is_active").notNull().default(true),
  tags: text("tags").array(),
});

export const clicks = pgTable("clicks", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  urlId: varchar("url_id").notNull().references(() => urls.id),
  clickedAt: timestamp("clicked_at").notNull().defaultNow(),
  userAgent: text("user_agent"),
  ipAddress: varchar("ip_address"),
  referer: text("referer"),
});

export const insertUrlSchema = createInsertSchema(urls).pick({
  originalUrl: true,
  shortCode: true,
  customShortcode: true,
  validityMinutes: true,
  tags: true,
}).extend({
  originalUrl: z.string().url("Must be a valid URL"),
  shortCode: z.string().min(1).max(50).regex(/^[a-zA-Z0-9-_]+$/, "Only alphanumeric characters, hyphens, and underscores allowed").optional(),
  validityMinutes: z.number().min(1).max(43200).optional(), // Max 30 days
  tags: z.array(z.string()).optional(),
});

export const insertClickSchema = createInsertSchema(clicks).pick({
  urlId: true,
  userAgent: true,
  ipAddress: true,
  referer: true,
});

export type InsertUrl = z.infer<typeof insertUrlSchema>;
export type Url = typeof urls.$inferSelect;
export type InsertClick = z.infer<typeof insertClickSchema>;
export type Click = typeof clicks.$inferSelect;
