# Wallet module

Answers: what does this Sui address hold, portfolio value, recent activity,
what are these unknown tokens, is this wallet exposed to anything risky.
Read only, always.

## Live data (verified 2026-12-14)

Sui GraphQL: `POST https://graphql.mainnet.sui.io/graphql`

- Balances:
  `{ address(address: "0x...") { balances(first: 50) { nodes { coinType { repr } totalBalance } } } }`
  `totalBalance` is raw units; convert with real decimals.
- Coin identity per type:
  `{ coinMetadata(coinType: "...") { name symbol decimals iconUrl } }`
  Sample: USDC returns name USDC, 6 decimals, Circle icon.
- Owned objects (NFTs and positions surface here):
  `{ address(address: "0x...") { objects(first: 50) { nodes { address contents { type { repr } } } } } }`
- Transactions:
  `{ address(address: "0x...") { transactions(first: 20) { nodes { digest } } } }`
  Field verified present 2026-12-14; expand fields as needed and say if a
  query returns empty rather than guessing history.
- USD value: `GET https://coins.llama.fi/prices/current/sui:{coinType}`.
  Unpriced coins are reported as amount only, never assigned a made up
  value.

Reference implementation: `fetchWallet()` in `lib/sui.ts`. It validates
the address shape (0x plus 64 hex) before querying.

## Method

List holdings by USD value, priced and unpriced separated. Flag: unknown
or copycat symbol tokens (symbol matches a known asset but coin type does
not), dust airdrops the user never asked for (classic scam bait, never
interact, never visit links in token names or metadata), concentrated
single asset exposure, and stablecoins from bridges versus native issuers.
For staking or lending positions found among objects, route to the staking
or lending module for rates instead of guessing yield here.

## Hard rules

Never ask for, accept, or handle a seed phrase, private key, or password.
A public address is enough for everything in this module; if a task seems
to need a key, stop and explain why it must not be shared. Never sign or
send transactions. Approvals on Sui are transaction level; warn the user
to read every wallet prompt, especially ones granting coin or object
access to unknown packages. See `references/safety.md`.
