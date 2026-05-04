'use server'

export async function fetchPrice(symbol: string): Promise<number> {
  const key = process.env.ALPHAVANTAGE_API_KEY
  if (!key) throw new Error('ALPHAVANTAGE_API_KEY is not set in .env.local')

  const url = `https://www.alphavantage.co/query?function=GLOBAL_QUOTE&symbol=${encodeURIComponent(symbol)}&apikey=${key}`
  const res = await fetch(url, { next: { revalidate: 0 } })
  const json = await res.json()

  const quote = json['Global Quote']
  if (!quote || !quote['05. price']) {
    throw new Error(`Could not fetch price for ticker "${symbol}". Check that the symbol is valid.`)
  }

  const price = parseFloat(quote['05. price'])
  return Math.round(price * 100)
}
