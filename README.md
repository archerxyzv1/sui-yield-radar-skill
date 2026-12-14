# Sui Yield Radar

<img src="dashboard/assets/logo-1024.png" alt="Sui Yield Radar logo" width="120">

**The Sui network skill: yield, staking, lending, swap, wallet, NFT,
network, safety. Live data, official links, risk stated plainly.**

It started as a yield radar that ranks Sui DeFi pools by risk-adjusted
score instead of raw APY, because the highest APY on Sui is usually a thin
pool paying in a reward token that can halve before you claim it. It is now
one agent skill for the whole Sui network, built on the same discipline in
every module: fetch live data, show the method, name the risk, never invent
a number.

By Archer / Lofi.

Landing page: https://winterplay.online/yieldradar/ ·
Live yield board: https://winterplay.online/yieldradar/board/

Project logo (1024 x 1024, for CLAY and listings):
`dashboard/assets/logo-1024.png`, also live at
https://winterplay.online/yieldradar/assets/logo-1024.png

## Modules

| Module | What it answers | Reference |
| --- | --- | --- |
| Yield | Where USDC, SUI, and stablecoins should earn; hero pick, top 5, best venue per asset, deposit plans | `references/yield.md` |
| Staking | Native staking return estimate, validator choice by commission and stake, liquid staking trade offs | `references/staking.md` |
| Lending | Supply and borrow rates with LTV across NAVI, Scallop, Current, Fluid and more | `references/lending.md` |
| Swap | Live route quotes across venues, implied price versus spot, slippage sanity | `references/swap.md` |
| Wallet | Read-only balances, portfolio value, unknown and copycat token flags | `references/wallet.md` |
| NFT | Holdings by collection, mint safety checks, honest floor price limits | `references/nft.md` |
| Network | Epoch, gas price, checkpoint health, validator set, official directory | `references/network.md` |
| Safety | Scam patterns, fake sites, dust airdrops, before-signing checklist | `references/safety.md` |

`SKILL.md` is the master skill with the routing table and global rules.
Each reference file carries its verified live data sources, fields that
matter, method, output format, and risk flags.

## Data sources

All public, no keys, each verified live on 2026-12-14:

- Sui GraphQL `https://graphql.mainnet.sui.io/graphql` for epoch, gas,
  validators, balances, objects, coin metadata
- DefiLlama yields `https://yields.llama.fi/pools` for Sui pool APY and TVL
- DefiLlama borrow `https://yields.llama.fi/lendBorrow`, joined on pool id
- DefiLlama protocols `https://api.llama.fi/protocols` for official URLs,
  audits, logos
- DefiLlama prices `https://coins.llama.fi/prices/current/{keys}`
- Cetus aggregator `https://api-sui.cetus.zone/router_v2/find_routes` for
  swap quotes across venues

Known limit, stated honestly: no free no-key Sui NFT floor price source
verified working on 2026-12-14, so the NFT module gives holdings and mint
safety from chain data plus a manual floor check procedure. It never
invents a floor.

## The yield method

Every pool scored by the same function (`lib/model.ts`, model
`sui yield 1`); no protocol is ever special-cased.

```
Yield Score (0 to 100) =
    25  sustainable APY    base APY + 0.5 x reward APY, log scaled, capped at 25%
  + 20  TVL depth          log scale, $100k = 0, $30M = full marks
  + 20  reward independence  share of APY from fees or interest, not emissions
  + 15  IL and exposure    single asset, no impermanent loss = full marks
  + 10  APY stability      30 day APY drift; unreported drift earns half
  + 10  maturity           protocol age on DefiLlama + recorded audits
```

The hero pick is gated: stablecoin, single asset, no impermanent loss
risk, TVL at least $1M, headline APY at most 30%. A volatile LP farm can
rank on the board, but it can never headline. Native staking return is
estimated from last epoch rewards over total stake and labelled an
estimate, before validator commission.

## Use it

Give your agent this skill and ask anything Sui:

- "Where should my USDC earn on Sui this week, and what is the plan?"
- "Which validator should I stake with, and what will I actually earn?"
- "Cheapest place to borrow USDC against SUI right now?"
- "What do I get swapping 100 SUI to USDC, and is that price fair?"
- "What does this address hold, and is anything in it risky?"
- "Is this mint legit?"

The agent loads the matching module, refreshes live data, and answers with
the numbers, the method, and the risk flags.

Run the reference fetchers directly:

```
node lib/sui.ts                 live network, staking, lending, swap summary
node lib/sui.ts 0x...           plus that wallet's balances and value
node lib/run.ts                 rebuild the yield board from the snapshot
```

## Dashboard

`dashboard/` holds the landing page (`index.html`, all modules, method,
live sample numbers, GitHub link) and a static showcase of the yield
module (`board.html`: hero pick with reasoning, top 5, best venue per
asset, searchable board, detail drawer with score breakdown, risk flags,
and deposit plan). Protocol icons load from DefiLlama, names are written
clean for humans. The skill is the product; the page is its front door.
Live at https://winterplay.online/yieldradar/

## Layout

| Path | What |
| --- | --- |
| `SKILL.md` | Master skill: routing table and global rules |
| `references/` | One file per module with sources, method, output, risks |
| `lib/model.ts` | Yield scoring model, hero gate, risk flags, deposit plans |
| `lib/sui.ts` | Tested live fetchers for network, staking, wallet, lending, swap |
| `lib/run.ts` | Scores `data/snapshot.json` into board and dashboard data |
| `dashboard/` | Static yield board with protocol icons |
| `data/snapshot.json` | Dated live DefiLlama snapshot, top 60 Sui pools by TVL |
| `data/board.json` | The scored board |

## Safety

Read only: no keys, no signing, no transactions. Official links only.
Gambling products are excluded everywhere, even when data feeds list them.
Research, not financial advice: APY, prices, and floors move constantly,
and a contract bug, depeg, or bridge failure can lose the whole deposit.

## License

MIT, see [LICENSE](LICENSE).
