import { integer, sqliteTable, text } from 'drizzle-orm/sqlite-core';
import { user } from "./auth.schema";

export const apiToken = sqliteTable("api_token", {
  id: integer().primaryKey({ autoIncrement: true }),
  userId: text()
    .notNull()
    .references(() => user.id, { onDelete: "cascade" }),
  tokenHash: text().notNull().unique(),
  createdAt: integer({ mode: "timestamp" }).notNull(),
});

export * from "./auth.schema";

