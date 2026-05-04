import { integer, real, sqliteTable, text } from 'drizzle-orm/sqlite-core'

export const transactions = sqliteTable('transactions', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  date: text('date').notNull(),
  amount: integer('amount').notNull(),
  category: text('category').notNull(),
  description: text('description').notNull(),
  type: text('type', { enum: ['income', 'expense'] }).notNull(),
  isRecurring: integer('is_recurring', { mode: 'boolean' }).notNull().default(false),
})

export const stocks = sqliteTable('stocks', {
  symbol: text('symbol').primaryKey(),
  shares: real('shares').notNull(),
  lastPrice: integer('last_price').notNull().default(0),
  updatedAt: text('updated_at').notNull(),
})

export type Transaction = typeof transactions.$inferSelect
export type NewTransaction = typeof transactions.$inferInsert
export type Stock = typeof stocks.$inferSelect
export type NewStock = typeof stocks.$inferInsert
