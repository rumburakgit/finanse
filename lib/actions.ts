'use server'

import { revalidatePath } from 'next/cache'
import { and, eq, gte, lte, sql } from 'drizzle-orm'
import { db } from '@/db'
import { stocks, transactions } from '@/db/schema'
import { fetchPrice } from './stock-api'

// ─── Transactions ──────────────────────────────────────────────────────────

export async function addTransaction(data: {
  date: string
  description: string
  amount: number
  category: string
  type: 'income' | 'expense'
  isRecurring: boolean
}) {
  await db.insert(transactions).values({
    ...data,
    amount: Math.round(data.amount * 100),
  })
  revalidatePath('/')
  revalidatePath('/ledger')
}

export async function updateTransaction(
  id: number,
  data: {
    date: string
    description: string
    amount: number
    category: string
    type: 'income' | 'expense'
    isRecurring: boolean
  }
) {
  await db
    .update(transactions)
    .set({ ...data, amount: Math.round(data.amount * 100) })
    .where(eq(transactions.id, id))
  revalidatePath('/')
  revalidatePath('/ledger')
}

export async function deleteTransaction(id: number) {
  await db.delete(transactions).where(eq(transactions.id, id))
  revalidatePath('/')
  revalidatePath('/ledger')
}

export async function getTransactions(month?: string) {
  let rows
  if (month) {
    rows = await db
      .select()
      .from(transactions)
      .where(
        and(
          gte(transactions.date, `${month}-01`),
          lte(transactions.date, `${month}-31`)
        )
      )
      .orderBy(sql`${transactions.date} desc`)
  } else {
    rows = await db
      .select()
      .from(transactions)
      .orderBy(sql`${transactions.date} desc`)
  }
  return rows.map((t) => ({ ...t, amount: t.amount / 100 }))
}

export async function getMonthlySummary(month: string) {
  const rows = await db
    .select()
    .from(transactions)
    .where(
      and(
        gte(transactions.date, `${month}-01`),
        lte(transactions.date, `${month}-31`)
      )
    )
  const income = rows.filter((t) => t.type === 'income').reduce((s, t) => s + t.amount, 0) / 100
  const expenses = rows.filter((t) => t.type === 'expense').reduce((s, t) => s + t.amount, 0) / 100
  return { income, expenses, net: income - expenses }
}

export async function getCategoryBreakdown(month: string) {
  const rows = await db
    .select()
    .from(transactions)
    .where(
      and(
        eq(transactions.type, 'expense'),
        gte(transactions.date, `${month}-01`),
        lte(transactions.date, `${month}-31`)
      )
    )
  const map: Record<string, number> = {}
  for (const t of rows) {
    map[t.category] = (map[t.category] ?? 0) + t.amount / 100
  }
  return Object.entries(map).map(([name, value]) => ({ name, value }))
}

export async function getRecurringExpenses() {
  const rows = await db
    .select()
    .from(transactions)
    .where(and(eq(transactions.isRecurring, true), eq(transactions.type, 'expense')))
    .orderBy(sql`${transactions.date} desc`)
  return rows.map((t) => ({ ...t, amount: t.amount / 100 }))
}

// ─── Stocks ────────────────────────────────────────────────────────────────

export async function addStock(symbol: string, shares: number) {
  const upperSymbol = symbol.toUpperCase().trim()
  const lastPrice = await fetchPrice(upperSymbol)
  await db
    .insert(stocks)
    .values({ symbol: upperSymbol, shares, lastPrice, updatedAt: new Date().toISOString() })
    .onConflictDoUpdate({
      target: stocks.symbol,
      set: { shares, lastPrice, updatedAt: new Date().toISOString() },
    })
  revalidatePath('/')
  revalidatePath('/portfolio')
}

export async function deleteStock(symbol: string) {
  await db.delete(stocks).where(eq(stocks.symbol, symbol))
  revalidatePath('/')
  revalidatePath('/portfolio')
}

export async function getStocks() {
  return db.select().from(stocks)
}

export async function refreshPrices() {
  const allStocks = await db.select().from(stocks)
  const cutoff = Date.now() - 24 * 60 * 60 * 1000
  const stale = allStocks.filter((s) => new Date(s.updatedAt).getTime() < cutoff)

  await Promise.all(
    stale.map(async (s) => {
      try {
        const lastPrice = await fetchPrice(s.symbol)
        await db
          .update(stocks)
          .set({ lastPrice, updatedAt: new Date().toISOString() })
          .where(eq(stocks.symbol, s.symbol))
      } catch {
        // skip stale symbols that can't be fetched
      }
    })
  )
  revalidatePath('/')
  revalidatePath('/portfolio')
}

// ─── Net Worth ─────────────────────────────────────────────────────────────

export async function getNetWorth() {
  const [allTx, allStocks] = await Promise.all([
    db.select().from(transactions),
    db.select().from(stocks),
  ])
  const cash =
    allTx.reduce((s, t) => (t.type === 'income' ? s + t.amount : s - t.amount), 0) / 100
  const stockValue = allStocks.reduce((s, st) => s + (st.shares * st.lastPrice) / 100, 0)
  return { cash, stockValue, total: cash + stockValue }
}
