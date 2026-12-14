# Yield module

Answers: where should USDC / SUI / stablecoins earn on Sui, which pool pays
best after risk, whether a high APY is sustainable, how Sui protocols
compare for a given asset.

## Live data (verified 2026-12-14)

1. `GET https://yields.llama.fi/pools` — filter `chain == "Sui"` (202 pools
   on 2026-12-14), keep the top ~60 by `tvlUsd`. Fields: `project`,
   `symbol`, `tvlUsd`, `apy`, `apyBase`, `apyReward`, `apyPct1D/7D/30D`,
   `stablecoin`, `ilRisk`, `exposure`, `poolMeta`, `underlyingTokens`.
2. `GET https://api.llama.fi/protocols` — per `project` slug: `name`,
   `category`, `url` (official site), `audits`, `listedAt`, `logo`.

Never quote APY from memory or from the bundled snapshot as current. If the
API is unreachable, say so and date-stamp any snapshot numbers.

Exclude gambling products entirely, even if they appear in the feed (for
example casino or betting pools). Never rank, recommend, or link them.

## Method (model sui yield 1, `lib/model.ts`)

Yield Score 0 to 100, same function for every pool, no protocol
special-cased:

- 25 sustainable APY: base APY plus half the reward APY, log scaled,
  capped at 25 percent so a huge farm cannot win on size.
- 20 TVL depth: log scale, 100k USD scores 0, 30M USD earns full marks.
- 20 reward independence: share of APY paid by fees or interest rather
  than emissions. Unknown split earns half and gets flagged.
- 15 IL and exposure: single asset with no impermanent loss earns full
  marks; volatile LP pairs score lowest.
- 10 APY stability: 30 day APY drift; unreported drift earns half.
- 10 maturity: protocol age on DefiLlama (0 to 6) plus recorded audits
  (0 to 4).

Hero pick gate: stablecoin, single asset, no IL risk, TVL at least 1M USD,
headline APY at most 30 percent. Top 5 requires TVL at least 250k USD and
APY at most 100 percent.

## Output

Lead with the hero pick and why it wins, then top 5, then best venue per
asset the user holds. For every pool discussed give:

- Yield Score with its breakdown, never just a number.
- Headline APY and sustainable APY with the base and reward split. The gap
  is the risk story; never hide it.
- TVL, asset class, IL exposure, audits, protocol age.
- Plain language risk flags: reward dependent (over 60 percent emissions),
  thin pool (under 500k USD), APY over 30 percent, APY swinging over 25
  percent in a day, impermanent loss, volatile asset, no recorded audits,
  young protocol, unreported APY split, 0 percent APY.
- A deposit plan: official site only (protocols API `url`, never a search
  ad or DM link), test deposit and withdrawal first, gas kept aside,
  reward claim schedule if emissions matter, weekly recheck, explicit exit
  triggers (APY halves, TVL down 30 percent in a week, rewards cut).

## Rules

APY is a snapshot, not a promise. Say when data was fetched. Stablecoin
yield is not risk free: depeg, contract bug, bridge failure, issuer freeze.
Research, not financial advice, said once per answer.
