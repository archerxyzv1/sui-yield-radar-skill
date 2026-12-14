# Staking module

Answers: current SUI staking return, which validator to choose, native
staking versus liquid staking (haSUI, vSUI and similar), unstaking timing,
commission comparison.

## Live data (verified 2026-12-14)

Sui GraphQL: `POST https://graphql.mainnet.sui.io/graphql`

- Current epoch and gas:
  `{ epoch { epochId referenceGasPrice startTimestamp totalTransactions } }`
  Sample 2026-12-14: epoch 1341, reference gas price 100 MIST.
- Validators (page size max 50, paginate with `after` cursor):
  `{ epoch { validatorSet { activeValidators(first: 50) { pageInfo { hasNextPage endCursor } nodes { atRisk contents { json } } } } } }`
  From `contents.json`: `metadata.name`, `metadata.sui_address`,
  `metadata.project_url`, `metadata.image_url`, `voting_power` (basis
  points of total, divide by 100 for percent), `commission_rate` (basis
  points, divide by 100 for percent), `gas_price`,
  `staking_pool.sui_balance` (MIST, divide by 1e9 for SUI).
  Sample 2026-12-14: 122 active validators; largest Mysten 2 with about
  220.8M SUI staked and 2 percent commission; Coinbase 10 percent
  commission.
- Last epoch rewards:
  `{ epoch(epochId: N) { totalStakeRewards } }` in MIST.
  Sample: epoch 1340 paid 256,466 SUI.

Reference implementation: `fetchValidators()` and
`fetchStakingEstimate()` in `lib/sui.ts`.

## Method

Native staking has no single published APY. Estimate it and label it an
estimate:

```
gross APY = last epoch rewards x 365 / total stake
net APY for a validator = gross APY x (1 - commission)
```

Sample 2026-12-14: gross estimate 1.33 percent before commission. Epochs
are about 24 hours and rewards vary epoch to epoch, so never present this
as a promised rate. Recompute live every time.

Validator selection order: commission (lower keeps more), stake share
(avoid concentrating in the very largest; decentralisation matters),
`atRisk` must be 0, gas price near the reference price, recognisable
operator with a real project URL. Never recommend a validator only because
it is biggest.

Liquid staking tokens (haSUI, vSUI and similar) appear in the yield module
data (`references/yield.md`) as pools; compare their APY there, and warn
that the liquid token adds smart contract and depeg risk on top of staking
risk, in exchange for instant exit. Native unstaking settles at epoch
boundaries, not instantly; say so before the user stakes money they may
need same day.

## Output

Gross estimate with its formula and epoch, then a short validator table
(name, commission, stake, voting power, net estimate), then native versus
liquid trade off in plain language. Official links only: validator
`project_url` from chain data, Sui official docs for staking mechanics.

## Rules

Rewards vary; never promise a rate. Staked SUI is locked until unstake
settles. Research, not financial advice.
