'use client'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

interface Props {
  cash: number
  stockValue: number
  total: number
}

export function NetWorthWidget({ cash, stockValue, total }: Props) {
  const cashPct = total !== 0 ? Math.round((cash / total) * 100) : 0
  const stockPct = total !== 0 ? 100 - cashPct : 0

  return (
    <Card className="col-span-2">
      <CardHeader><CardTitle>Net Worth</CardTitle></CardHeader>
      <CardContent className="space-y-4">
        <p className={`text-4xl font-bold ${total >= 0 ? 'text-green-600' : 'text-red-600'}`}>
          {total >= 0 ? '+' : ''}{total.toFixed(2)}
        </p>
        <div className="flex gap-6 text-sm">
          <div>
            <p className="text-muted-foreground">Cash</p>
            <p className={`font-semibold ${cash >= 0 ? 'text-green-600' : 'text-red-600'}`}>
              {cash.toFixed(2)} ({cashPct}%)
            </p>
          </div>
          <div>
            <p className="text-muted-foreground">Stocks</p>
            <p className="font-semibold">{stockValue.toFixed(2)} ({stockPct}%)</p>
          </div>
        </div>
        <div className="w-full h-2 bg-muted rounded-full overflow-hidden">
          <div
            className="h-full bg-green-500 float-left"
            style={{ width: `${cashPct}%` }}
          />
        </div>
      </CardContent>
    </Card>
  )
}
