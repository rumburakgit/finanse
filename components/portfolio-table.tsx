'use client'

import { useState } from 'react'
import { toast } from 'sonner'
import { Trash2, RefreshCw } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { deleteStock, refreshPrices } from '@/lib/actions'
import type { Stock } from '@/db/schema'

export function PortfolioTable({ stocks }: { stocks: Stock[] }) {
  const [refreshing, setRefreshing] = useState(false)

  async function handleDelete(symbol: string) {
    if (!confirm(`Remove ${symbol} from portfolio?`)) return
    try {
      await deleteStock(symbol)
      toast.success(`${symbol} removed.`)
    } catch {
      toast.error('Could not remove.')
    }
  }

  async function handleRefresh() {
    setRefreshing(true)
    try {
      await refreshPrices()
      toast.success('Prices refreshed.')
    } catch {
      toast.error('Some prices could not be updated.')
    } finally {
      setRefreshing(false)
    }
  }

  const totalValue = stocks.reduce((s, st) => s + (st.shares * st.lastPrice) / 100, 0)

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">
          Total stock value: <span className="font-bold text-foreground">{totalValue.toFixed(2)}</span>
        </p>
        <Button variant="outline" size="sm" onClick={handleRefresh} disabled={refreshing}>
          <RefreshCw className={`h-4 w-4 mr-2 ${refreshing ? 'animate-spin' : ''}`} />
          Refresh Prices
        </Button>
      </div>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Ticker</TableHead>
            <TableHead className="text-right">Shares</TableHead>
            <TableHead className="text-right">Price</TableHead>
            <TableHead className="text-right">Total Value</TableHead>
            <TableHead className="text-right">Last Updated</TableHead>
            <TableHead />
          </TableRow>
        </TableHeader>
        <TableBody>
          {stocks.length === 0 && (
            <TableRow>
              <TableCell colSpan={6} className="text-center text-muted-foreground py-8">
                No holdings yet.
              </TableCell>
            </TableRow>
          )}
          {stocks.map((s) => (
            <TableRow key={s.symbol}>
              <TableCell className="font-mono font-bold">{s.symbol}</TableCell>
              <TableCell className="text-right">{s.shares}</TableCell>
              <TableCell className="text-right font-mono">{(s.lastPrice / 100).toFixed(2)}</TableCell>
              <TableCell className="text-right font-mono font-medium">
                {((s.shares * s.lastPrice) / 100).toFixed(2)}
              </TableCell>
              <TableCell className="text-right text-xs text-muted-foreground">
                {new Date(s.updatedAt).toLocaleDateString()}
              </TableCell>
              <TableCell className="text-right">
                <Button variant="ghost" size="icon" onClick={() => handleDelete(s.symbol)}>
                  <Trash2 className="h-4 w-4 text-destructive" />
                </Button>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  )
}
