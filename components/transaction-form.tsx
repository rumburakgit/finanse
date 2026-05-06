'use client'

import { useState } from 'react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { addTransaction, updateTransaction } from '@/lib/actions'
import type { Transaction } from '@/db/schema'

const CATEGORIES = [
  'Rent/Mortgage',
  'Subscriptions',
  'Insurance',
  'Food',
  'Transport',
  'Entertainment',
  'Shopping',
  'IT',
  'Other',
]

interface Props {
  editing?: Transaction & { amount: number }
  onDone?: () => void
}

export function TransactionForm({ editing, onDone }: Props) {
  const today = new Date().toISOString().slice(0, 10)
  const [date, setDate] = useState(editing?.date ?? today)
  const [description, setDescription] = useState(editing?.description ?? '')
  const [amount, setAmount] = useState(editing ? String(editing.amount) : '')
  const [category, setCategory] = useState(editing?.category ?? 'Food')
  const [type, setType] = useState<'income' | 'expense'>(editing?.type ?? 'expense')
  const [isRecurring, setIsRecurring] = useState(editing?.isRecurring ?? false)
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    const parsed = parseFloat(amount)
    if (!description || isNaN(parsed) || parsed <= 0) {
      toast.error('Please fill in all fields with valid values.')
      return
    }
    setLoading(true)
    try {
      const data = { date, description, amount: parsed, category, type, isRecurring }
      if (editing) {
        await updateTransaction(editing.id, data)
        toast.success('Transaction updated.')
      } else {
        await addTransaction(data)
        toast.success('Transaction added.')
        setDescription('')
        setAmount('')
      }
      onDone?.()
    } catch {
      toast.error('Something went wrong.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-3">
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="text-xs text-muted-foreground mb-1 block">Date</label>
          <Input type="date" value={date} onChange={(e) => setDate(e.target.value)} required />
        </div>
        <div>
          <label className="text-xs text-muted-foreground mb-1 block">Amount (PLN)</label>
          <Input
            type="number"
            step="0.01"
            min="0.01"
            placeholder="0.00"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            required
          />
        </div>
      </div>
      <div>
        <label className="text-xs text-muted-foreground mb-1 block">Description</label>
        <Input placeholder="e.g. Grocery run" value={description} onChange={(e) => setDescription(e.target.value)} required />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="text-xs text-muted-foreground mb-1 block">Category</label>
          <Select value={category} onValueChange={(v) => v && setCategory(v)}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              {CATEGORIES.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
        <div>
          <label className="text-xs text-muted-foreground mb-1 block">Type</label>
          <Select value={type} onValueChange={(v) => setType(v as 'income' | 'expense')}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="income">Income</SelectItem>
              <SelectItem value="expense">Expense</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>
      <label className="flex items-center gap-2 text-sm cursor-pointer">
        <input type="checkbox" checked={isRecurring} onChange={(e) => setIsRecurring(e.target.checked)} className="rounded" />
        Recurring (monthly)
      </label>
      <Button type="submit" disabled={loading}>
        {loading ? 'Saving…' : editing ? 'Update' : 'Add Transaction'}
      </Button>
    </form>
  )
}
