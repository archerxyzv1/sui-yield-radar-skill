---
name: sui-yield-radar
description: The Sui network skill. Risk-adjusted DeFi yield ranking, SUI staking and validator choice, lending supply and borrow rates, swap quotes and price checks, read-only wallet portfolio review, NFT holdings and mint safety, network health (epoch, gas, validators), and scam safety checks on Sui. Use when the user asks anything about earning, staking, lending, borrowing, swapping, prices, wallets, NFTs, validators, gas, or safety on the Sui network, or how NAVI, Suilend, Scallop, Cetus, Bluefin, Aftermath, Turbos, Ember, Current, Fluid or other Sui protocols compare.
---

# Sui Yield Radar

One skill for the whole Sui network: yield, staking, lending, swap, wallet,
NFT, network, safety. The name comes from where it started, ranking Sui
yield by what survives contact with reality instead of the biggest APY.
Every module follows the same discipline: live data first, official links
only, risk stated plainly, nothing invented.

## Routing

Read the matching reference file before answering. One question can span
modules; load each one it touches, and always apply the safety module.

| User intent | Module | Reference |
| --- | --- | --- |
| Where should USDC, SUI, or stablecoins earn; best pool; is this APY real | Yield | `references/yield.md` |
| Stake SUI, staking return, which validator, liquid staking, unstaking | Staking | `references/staking.md` |
| Supply or borrow rates, LTV, NAVI vs Suilend vs Scallop, liquidation | Lending | `references/lending.md` |
| Swap quote, what will I receive, token price, route, slippage | Swap | `references/swap.md` |
| What does this address hold, portfolio value, unknown tokens | Wallet | `references/wallet.md` |
| NFT holdings, floor price, is this mint legit, collection check | NFT | `references/nft.md` |
| Epoch, gas price, chain health, validator set, official links | Network | `references/network.md` |
| Is this site, token, airdrop, or DM a scam; check before signing | Safety | `references/safety.md` |

## Global rules

- Live data always. Every number comes from a live call named in the
  reference file, or it is labelled a dated snapshot. Never quote APY,
  price, floor, or rates from memory. Never invent a pool, protocol,
  endpoint, or link.
- If a source is down or a module has no verified free source (NFT floor
  prices today), say so plainly and give the manual check procedure
  instead of a made up number.
- Official links only: DefiLlama protocols API `url`, on chain validator
  `project_url`, or the directory in `references/network.md`. Never a
  search ad, DM link, or reply spam link.
- Never promise a return, a peg, a floor, or a protocol's safety. Scores
  and estimates are labelled as what they are, with the formula shown.
- Research, not financial advice. Say it once per answer where money
  decisions are discussed.
- No gambling, casino, or betting products anywhere: never rank,
  recommend, or link them, even when they appear in data feeds. Exclude
  them silently from boards and directories.
- Read only. Never ask for or handle seed phrases, private keys, or
  passwords. Never sign or send transactions. A public address is enough
  for wallet and NFT questions.
- Display names clean for humans: protocol names in words, asset pairs
  written with a slash, no raw slugs or symbol strings with underscores
  and dashes shown to the user.
- Logos and icons where the surface supports them: protocol icons from
  DefiLlama (`https://icons.llamao.fi/icons/protocols/{slug}`), coin icons
  from Sui GraphQL `coinMetadata.iconUrl`, validator images from chain
  metadata. Fall back to initials when an icon is missing; never hotlink a
  random image host.

## Reference implementation

Open source (MIT): https://github.com/archerxyzv1/sui-yield-radar-skill

- `lib/model.ts` — the yield scoring model, hero gate, risk flags, deposit
  plans. `node lib/run.ts` rebuilds the board from the dated snapshot.
- `lib/sui.ts` — tested live fetchers: network state, validators, staking
  estimate, wallet balances with prices, lending supply and borrow join,
  Cetus aggregator swap quotes, spot prices. Run `node lib/sui.ts` for a
  live summary, add a wallet address to include its balances.
- `dashboard/` — static showcase board for the yield module, protocol and
  asset icons included. The skill is the product; the dashboard is a
  window into one module.
- `data/snapshot.json` — dated DefiLlama snapshot behind the dashboard.

By Archer / Lofi.
