'use client'

import { useState } from 'react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { addStock } from '@/lib/actions'

export function StockForm() {
  const [symbol, setSymbol] = useState('')
  const [shares, setShares] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    const parsedShares = parseFloat(shares)
    if (!symbol.trim() || isNaN(parsedShares) || parsedShares <= 0) {
      toast.error('Enter a valid ticker and share count.')
      return
    }
    setLoading(true)
    try {
      await addStock(symbol.trim(), parsedShares)
      toast.success(`${symbol.toUpperCase()} added to portfolio.`)
      setSymbol('')
      setShares('')
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Could not add stock.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex items-end gap-3">
      <div>
        <label className="text-xs text-muted-foreground mb-1 block">Ticker Symbol</label>
        <Input
          placeholder="e.g. AAPL"
          value={symbol}
          onChange={(e) => setSymbol(e.target.value.toUpperCase())}
          className="w-32 uppercase"
        />
      </div>
      <div>
        <label className="text-xs text-muted-foreground mb-1 block">Shares</label>
        <Input
          type="number"
          step="0.0001"
          min="0.0001"
          placeholder="10"
          value={shares}
          onChange={(e) => setShares(e.target.value)}
          className="w-28"
        />
      </div>
      <Button type="submit" disabled={loading}>
        {loading ? 'Fetching price…' : 'Add Stock'}
      </Button>
    </form>
  )
}
