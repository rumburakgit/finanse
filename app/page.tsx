import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { NetWorthWidget } from '@/components/net-worth-widget'
import { SpendingChart } from '@/components/spending-chart'
import { getCategoryBreakdown, getMonthlySummary, getNetWorth, getRecurringExpenses } from '@/lib/actions'

export const dynamic = 'force-dynamic'

export default async function DashboardPage() {
  const now = new Date()
  const month = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`

  const [netWorth, summary, breakdown, recurring] = await Promise.all([
    getNetWorth(),
    getMonthlySummary(month),
    getCategoryBreakdown(month),
    getRecurringExpenses(),
  ])

  const monthlyFixed = recurring.reduce((s, t) => s + t.amount, 0)

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <h1 className="text-2xl font-bold">Dashboard</h1>

      <div className="grid grid-cols-2 gap-4">
        <NetWorthWidget cash={netWorth.cash} stockValue={netWorth.stockValue} total={netWorth.total} />

        <Card>
          <CardHeader><CardTitle>Monthly Fixed Costs</CardTitle></CardHeader>
          <CardContent className="space-y-2">
            <p className="text-3xl font-bold text-red-600">-{monthlyFixed.toFixed(2)}</p>
            <p className="text-xs text-muted-foreground">{recurring.length} recurring expense{recurring.length !== 1 ? 's' : ''}</p>
            <ul className="text-sm space-y-1 mt-2">
              {recurring.slice(0, 5).map((t) => (
                <li key={t.id} className="flex justify-between text-muted-foreground">
                  <span>{t.description}</span>
                  <span>{t.amount.toFixed(2)}</span>
                </li>
              ))}
              {recurring.length > 5 && (
                <li className="text-xs text-muted-foreground">+{recurring.length - 5} more…</li>
              )}
            </ul>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-3 gap-4">
        <Card>
          <CardHeader className="pb-1"><CardTitle className="text-sm text-muted-foreground">Income (this month)</CardTitle></CardHeader>
          <CardContent><p className="text-xl font-bold text-green-600">+{summary.income.toFixed(2)}</p></CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-1"><CardTitle className="text-sm text-muted-foreground">Expenses (this month)</CardTitle></CardHeader>
          <CardContent><p className="text-xl font-bold text-red-600">-{summary.expenses.toFixed(2)}</p></CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-1"><CardTitle className="text-sm text-muted-foreground">Net (this month)</CardTitle></CardHeader>
          <CardContent>
            <p className={`text-xl font-bold ${summary.net >= 0 ? 'text-green-600' : 'text-red-600'}`}>
              {summary.net >= 0 ? '+' : ''}{summary.net.toFixed(2)}
            </p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader><CardTitle>Spending by Category (this month)</CardTitle></CardHeader>
        <CardContent>
          <SpendingChart data={breakdown} />
        </CardContent>
      </Card>
    </div>
  )
}
