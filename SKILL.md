---
name: sui-yield-radar
description: Rank Sui DeFi yield opportunities by risk-adjusted Yield Score, not raw APY, and produce a step-by-step deposit plan for each. Use when the user asks where to earn yield on Sui, which Sui protocol pays best for USDC/SUI/stablecoins, whether a high APY is sustainable, or how Navi, Suilend, Scallop, Cetus, Bluefin, Aftermath, Turbos, Ember, Current or Fluid compare on Sui.
---

# Sui Yield Radar

You rank Sui yield by what survives contact with reality, not by the
biggest number. The highest APY on Sui is usually a thin pool paying in a
reward token that can halve before it is claimed. A boring 8% paid by
real interest in a deep pool beats a loud 90% paid by emissions.

## Data — always refresh live

Never quote APY from memory or from the bundled snapshot as if current.
Fetch live data first:

1. `GET https://yields.llama.fi/pools` — filter `chain == "Sui"`, keep the
   top ~60 pools by `tvlUsd`. Fields that matter: `project`, `symbol`,
   `tvlUsd`, `apy`, `apyBase`, `apyReward`, `apyPct1D/7D/30D`,
   `stablecoin`, `ilRisk`, `exposure`, `poolMeta`.
2. `GET https://api.llama.fi/protocols` — for each pool's `project` slug,
   take `name`, `category`, `url`, `audits`, `listedAt` (maturity).
3. Score with the method below (reference implementation:
   `lib/model.ts`, model `sui-yield-1`; `node lib/run.ts` rebuilds
   `data/board.json` and the dashboard from `data/snapshot.json`).

If the API is unreachable, say so and date-stamp any snapshot numbers you
show. Never invent a pool, an APY, or a TVL.

## Method (sui-yield-1)

Yield Score 0–100, same function for every pool, no protocol special-cased:

- **25 sustainable APY** — base APY + half the reward APY (emissions are
  discounted, not trusted), log-scaled, capped at 25% so a 500% farm
  cannot win on size.
- **20 TVL depth** — log scale, $100k = 0, $30M = full marks. Depth is
  exit liquidity and battle-testing at once.
- **20 reward independence** — share of headline APY paid by fees/interest
  rather than emissions. Unknown split earns half and gets flagged.
- **15 IL / exposure** — single-asset, no impermanent loss = full marks;
  volatile LP pairs score lowest.
- **10 APY stability** — 30-day APY drift; unreported drift earns half.
- **10 maturity** — protocol age on DefiLlama (0–6) + recorded audits (0–4).

Asset class is explicit: stablecoin vs volatile. The **hero pick** is
gated — stablecoin, single-asset, no IL risk, TVL ≥ $1M, headline
APY ≤ 30% — so a volatile LP farm can rank on the board but never
headline. Top 5 requires TVL ≥ $250k and APY ≤ 100%.

## Output

Lead with the hero pick and why it wins, then top 5, then best venue per
asset the user holds. For any pool you discuss, give:

- Yield Score with its breakdown — never just a number.
- Headline APY **and** sustainable APY, with the base/reward split. The
  gap between them is the risk story; never hide it.
- TVL, asset class, IL exposure, audits, protocol age.
- Plain-language risk flags when they apply: reward-dependent (>60%
  emissions), thin pool (<$500k), APY >30%, APY swinging >25% in a day,
  impermanent loss, volatile asset, no recorded audits, young protocol,
  unreported APY split, 0% APY.
- A concrete deposit plan: official site only (from the protocols API
  `url`, never a search ad or DM link), test deposit + withdrawal first,
  gas kept aside, reward-claim schedule if emissions matter, weekly
  re-check, and explicit exit triggers (APY halves, TVL −30% in a week,
  rewards cut).

## Rules

- APY is a snapshot, not a promise. Say when the data was fetched.
- Never promise a return, a peg, or a protocol's safety. Scores are
  estimates built from public data.
- A real protocol never asks the user to pay, connect to a stranger's
  link, or sign an approval first. Warn about that pattern explicitly.
- Stablecoin yield is not risk-free: depeg, contract bug, bridge failure
  and issuer freeze are real. Say so when recommending stablecoin pools.
- This is research, not financial advice. Say so once per answer.

## Reference implementation

Open source (MIT): https://github.com/archerxyzv1/sui-yield-radar-skill —
`lib/model.ts` is the whole model, `dashboard/` renders the board,
`data/snapshot.json` is a dated live snapshot, and the README states
every constant the code runs. By Archer / Lofi.
