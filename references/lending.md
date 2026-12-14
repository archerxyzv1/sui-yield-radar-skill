# Lending module

Answers: best supply rate for an asset, cheapest borrow rate, LTV limits,
comparing NAVI, Suilend, Scallop, Current, Fluid and other Sui lending
markets, liquidation risk basics.

## Live data (verified 2026-12-14)

1. `GET https://yields.llama.fi/pools` filtered to `chain == "Sui"` for
   supply APY (`apy`, `apyBase`, `apyReward`), TVL and asset.
2. `GET https://yields.llama.fi/lendBorrow` for borrow side. This feed has
   no chain field; join it to the pools feed on the `pool` id. Verified
   2026-12-14: 61 of 202 Sui pools carry a borrow row. Fields:
   `apyBaseBorrow`, `apyRewardBorrow`, `totalSupplyUsd`, `totalBorrowUsd`,
   `ltv`, `borrowable`.
3. `GET https://api.llama.fi/protocols` for official URL, audits, logo.

Reference implementation: `fetchLending()` in `lib/sui.ts`.
Sample 2026-12-14: Current USDC supply 6.78 percent, borrow 4.07 percent,
LTV 0.70, TVL about 17.1M USD. NAVI SUI supply 1.77 percent, borrow 2.46
percent, LTV 0.75.

Known gap, stated plainly: Suilend did not appear in the DefiLlama Sui
yields feed on 2026-12-14, so this module cannot quote Suilend rates from
that source. Say so and point to the official site from the protocols API
instead of inventing a number.

## Method

Compare like with like: same asset, supply APY split into base and reward
(reward heavy supply rates follow the yield module risk flags), borrow APY
net of any borrow rewards, LTV, market TVL depth, audits, protocol age.
A borrow rate below the supply rate on the same asset usually means reward
emissions on one side; name that explicitly, it is not free money and it
ends when emissions end.

## Output

Table per asset: protocol, supply APY (base plus reward), borrow APY, LTV,
TVL. Then the plain language read: where supplying is best after risk,
where borrowing is cheapest, and the liquidation warning: borrowed
positions can be liquidated if collateral value falls; keep a health buffer
and never borrow at maximum LTV. Official site links only.

## Rules

Rates move with utilisation, sometimes within hours; date stamp every
quote. Never promise a rate stays. Research, not financial advice.
