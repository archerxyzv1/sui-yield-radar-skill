# sui-yield-radar

**Where should your Sui stablecoins actually earn — and what exactly should you do about it?**

A yield radar for the Sui network that ranks DeFi pools by *risk-adjusted*
score, not raw APY. The highest APY on Sui is usually a thin pool paying in
a reward token that can halve before you claim it. This radar separates a
boring 8% paid by real interest in a deep pool from a loud 90% paid by
emissions — and shows its work.

By Archer / Lofi.

## How it works

Every pool is scored by the same function (`lib/model.ts`, model
`sui-yield-1`); no protocol is ever special-cased.

```
Yield Score (0-100) =
    25  sustainable APY    base APY + 0.5 x reward APY, log-scaled, capped at 25%
  + 20  TVL depth          log scale, $100k = 0, $30M = full marks
  + 20  reward independence  share of APY from fees/interest, not emissions
  + 15  IL / exposure      single-asset, no impermanent loss = full marks
  + 10  APY stability      30-day APY drift; unreported drift earns half
  + 10  maturity           protocol age on DefiLlama + recorded audits
```

- **Sustainable APY is the insight.** Headline APY mixes real fees/interest
  with token emissions. The model counts emissions at half value and caps
  the scoring input at 25%, so a 500% farm cannot outrank a deep, honest
  pool on size alone. Both numbers are always shown; the gap is the risk
  story.
- **The hero pick is gated.** Stablecoin, single-asset, no impermanent-loss
  risk, TVL at least $1M, headline APY at most 30%. A volatile LP farm can
  rank on the board, but it can never headline.
- **Risk flags in plain language** on every pool: reward-dependent, thin
  pool, unsustainable APY, unstable rate, impermanent loss, volatile asset,
  no recorded audits, young protocol, unreported APY split.
- **Every pool gets a deposit plan** derived from its own record: official
  site only, test deposit and withdrawal first, reward-claim schedule when
  emissions matter, weekly re-check, explicit exit triggers.

## Data

Live from DefiLlama's public APIs — no keys, no scraping:

- `https://yields.llama.fi/pools` filtered to `chain == "Sui"`, top 60
  pools by TVL
- `https://api.llama.fi/protocols` for protocol name, category, official
  URL, audit count and listing date

`data/snapshot.json` is a dated snapshot of that fetch;
`node lib/run.ts` scores it into `data/board.json` and refreshes the
dashboard. Re-fetch before quoting any number as current — APY moves.

## The dashboard

Static, no framework, no network, no external assets (`dashboard/`):
hero pick with reasoning, top 5 by Yield Score, best venue per asset, a
searchable/filterable/sortable board (stablecoin vs volatile, four sort
orders), a detail drawer per pool with the full score breakdown, risk
flags and deposit plan, and a methodology section stating every constant
the code runs.

## Use it

Give your agent this skill and ask: "Where should my USDC earn on Sui this
week, and what is the plan?" The agent refreshes live DefiLlama data,
applies the method in `SKILL.md` (model in `lib/model.ts`), and answers
with the hero pick, top 5, best venue per asset and a step-by-step deposit
plan with risk flags. The `dashboard/` folder is the static board for
browsing the full table.

## Layout

| Path | What |
| --- | --- |
| `SKILL.md` | The method packaged as an agent skill |
| `lib/model.ts` | The scoring model, hero gate, risk flags, deposit plans |
| `lib/run.ts` | Scores `data/snapshot.json` into board + dashboard data |
| `dashboard/` | The static radar board (`index.html`, `app.css`, `app.js`, `data.js`) |
| `data/snapshot.json` | Dated live DefiLlama snapshot (top 60 Sui pools by TVL) |
| `data/board.json` | The scored board |

## License

MIT — see [LICENSE](LICENSE). A model, not financial advice: APY changes
constantly, and a contract bug, depeg or bridge failure can lose the whole
deposit.
