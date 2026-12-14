# Network module

Answers: current epoch, gas price, is Sui healthy right now, validator set
state, SUI price, official links for Sui ecosystem services.

## Live data (verified 2026-12-14)

Sui GraphQL: `POST https://graphql.mainnet.sui.io/graphql`

- `{ epoch { epochId referenceGasPrice startTimestamp totalTransactions } checkpoint { sequenceNumber timestamp } }`
  Sample 2026-12-14: epoch 1341 started 2026-12-14T00:05:46Z, reference
  gas price 100 MIST, checkpoint 355,907,446, about 8.98M transactions so
  far in the epoch.
- Validator set: see `references/staking.md` for the paginated query.
  Sample: 122 active validators, none flagged at risk in the top set.
- SUI price: `GET https://coins.llama.fi/prices/current/sui:0x2::sui::SUI`
  Sample 2026-12-14: 0.582 USD.

Reference implementation: `fetchNetwork()`, `fetchValidators()`,
`fetchPrice()` in `lib/sui.ts`.

Health read in plain language: checkpoint timestamp seconds old means the
chain is live; reference gas price near 100 MIST is normal low congestion
territory on the sample date, but always report the live number rather
than assuming. If GraphQL is unreachable, say the check failed; never
declare the network down or healthy from memory.

## Official directory

Only official links, typed from the projects themselves. When unsure a
link is official, verify through the DefiLlama protocols API `url` field
or the validator `project_url` on chain, and say how it was verified.

- Sui official site: https://sui.io
- Sui documentation: https://docs.sui.io
- Sui explorer (Suiscan): https://suiscan.xyz
- Sui explorer (SuiVision): https://suivision.xyz
- Slush wallet: https://slush.app
- DefiLlama Sui overview: https://defillama.com/chain/Sui

Protocol official sites come from `GET https://api.llama.fi/protocols`
`url` per slug at answer time, not from memory. Examples verified
2026-12-14: NAVI https://www.naviprotocol.io, Cetus https://www.cetus.zone,
Scallop https://app.scallop.io, Suilend https://www.suilend.fi,
Bluefin https://bluefin.io, Ember https://ember.so.

## Rules

No gambling, casino, or betting services in the directory or any answer,
even if they appear in ecosystem lists. Date stamp network numbers.
