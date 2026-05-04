import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { StockForm } from '@/components/stock-form'
import { PortfolioTable } from '@/components/portfolio-table'
import { getStocks } from '@/lib/actions'

export const dynamic = 'force-dynamic'

export default async function PortfolioPage() {
  const stocks = await getStocks()

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <h1 className="text-2xl font-bold">Portfolio</h1>

      <Card>
        <CardHeader><CardTitle>Add Holding</CardTitle></CardHeader>
        <CardContent>
          <StockForm />
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle>Holdings</CardTitle></CardHeader>
        <CardContent>
          <PortfolioTable stocks={stocks} />
        </CardContent>
      </Card>
    </div>
  )
}
