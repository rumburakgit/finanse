# Finanse

Osobisty tracker finansów i portfela akcji. Pozwala śledzić przychody i wydatki, przeglądać historię transakcji oraz monitorować wartość posiadanych akcji.

## Funkcje

- **Dashboard** — podsumowanie majątku netto, miesięczne przychody/wydatki, wykres wydatków wg kategorii, cykliczne wydatki
- **Ledger** — historia transakcji z możliwością dodawania, edycji i usuwania, filtrowanie po miesiącach
- **Portfolio** — tabela posiadanych akcji z odświeżaniem cen (Alpha Vantage)

## Uruchomienie

```bash
npm install
npm run dev
```

Aplikacja dostępna pod [http://localhost:3000](http://localhost:3000).

Wymagany klucz API w `.env.local`:

```
ALPHAVANTAGE_API_KEY=twój_klucz
```

## Stack

- Next.js (App Router) + TypeScript
- Drizzle ORM + SQLite (`sqlite.db`)
- Tailwind CSS v4 + shadcn/ui
- Recharts (wykresy)

## Baza danych

```bash
npx drizzle-kit generate   # generuj migracje po zmianie schematu
npx drizzle-kit migrate    # zastosuj migracje
npx drizzle-kit studio     # przeglądarka bazy danych
```
