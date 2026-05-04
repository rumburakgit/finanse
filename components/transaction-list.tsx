'use client'

import { useState } from 'react'
import { toast } from 'sonner'
import { Pencil, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { deleteTransaction } from '@/lib/actions'
import { TransactionForm } from './transaction-form'
import type { Transaction } from '@/db/schema'

type DisplayTransaction = Omit<Transaction, 'amount'> & { amount: number }

export function TransactionList({ transactions }: { transactions: DisplayTransaction[] }) {
  const [editing, setEditing] = useState<DisplayTransaction | null>(null)

  async function handleDelete(id: number) {
    if (!confirm('Delete this transaction?')) return
    try {
      await deleteTransaction(id)
      toast.success('Deleted.')
    } catch {
      toast.error('Could not delete.')
    }
  }

  return (
    <>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Date</TableHead>
            <TableHead>Description</TableHead>
            <TableHead>Category</TableHead>
            <TableHead>Type</TableHead>
            <TableHead className="text-right">Amount</TableHead>
            <TableHead />
          </TableRow>
        </TableHeader>
        <TableBody>
          {transactions.length === 0 && (
            <TableRow>
              <TableCell colSpan={6} className="text-center text-muted-foreground py-8">
                No transactions yet.
              </TableCell>
            </TableRow>
          )}
          {transactions.map((t) => (
            <TableRow key={t.id}>
              <TableCell className="text-sm">{t.date}</TableCell>
              <TableCell className="text-sm">
                {t.description}
                {t.isRecurring && (
                  <Badge variant="secondary" className="ml-2 text-xs">recurring</Badge>
                )}
              </TableCell>
              <TableCell className="text-sm text-muted-foreground">{t.category}</TableCell>
              <TableCell>
                <Badge variant={t.type === 'income' ? 'default' : 'destructive'}>
                  {t.type}
                </Badge>
              </TableCell>
              <TableCell className={`text-right font-mono font-medium ${t.type === 'income' ? 'text-green-600' : 'text-red-600'}`}>
                {t.type === 'income' ? '+' : '-'}{t.amount.toFixed(2)}
              </TableCell>
              <TableCell className="text-right">
                <div className="flex items-center justify-end gap-1">
                  <Button variant="ghost" size="icon" onClick={() => setEditing(t)}>
                    <Pencil className="h-4 w-4" />
                  </Button>
                  <Button variant="ghost" size="icon" onClick={() => handleDelete(t.id)}>
                    <Trash2 className="h-4 w-4 text-destructive" />
                  </Button>
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>

      <Dialog open={!!editing} onOpenChange={(open) => !open && setEditing(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Transaction</DialogTitle>
          </DialogHeader>
          {editing && (
            <TransactionForm editing={editing} onDone={() => setEditing(null)} />
          )}
        </DialogContent>
      </Dialog>
    </>
  )
}
