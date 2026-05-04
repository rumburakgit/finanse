import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { TransactionForm } from '@/components/transaction-form'
import { TransactionList } from '@/components/transaction-list'
import { getMonthlySummary, getTransactions } from '@/lib/actions'

export const dynamic = 'force-dynamic'

export default async function LedgerPage() {
  const now = new Date()
  const month = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`
  const [transactions, summary] = await Promise.all([
    getTransactions(),
    getMonthlySummary(month),
  ])

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <h1 className="text-2xl font-bold">Ledger</h1>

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
        <CardHeader><CardTitle>Add Transaction</CardTitle></CardHeader>
        <CardContent><TransactionForm /></CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle>All Transactions</CardTitle></CardHeader>
        <CardContent className="p-0">
          <TransactionList transactions={transactions} />
        </CardContent>
      </Card>
    </div>
  )
}
