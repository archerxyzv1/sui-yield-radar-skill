# Safety module

Applies inside every other module. Answers: is this site, token, mint,
airdrop, or DM legitimate; what can go wrong with this deposit; how do I
check before signing.

## Scam patterns on Sui, warn by name

- Fake sites and lookalike domains copying a real protocol or mint, pushed
  through search ads, DMs, and reply spam. Defence: official link only,
  from the DefiLlama protocols API `url`, the validator `project_url`, or
  typed by hand from the project's official channel.
- "Verify your wallet", "unlock your airdrop", "claim by sending SUI"
  flows. A real protocol never asks the user to pay, connect to a stranger
  link, or sign an approval first.
- Dust airdrop tokens with links in the name or metadata. Never visit,
  never swap them on a site they suggest; ignore or hide them.
- Copycat tokens and NFT collections reusing a real symbol, name, or art
  with a different coin type or package address. Always compare the full
  type address, not the symbol.
- Support impersonators in DMs and comment sections. Real support never
  asks for a seed phrase, private key, password, or screen share.
- Yield that is mostly emissions from a young protocol presented as stable
  income. Route to `references/yield.md` risk flags.

## Before signing checklist

1. Site URL matches the official one character for character.
2. Wallet prompt read fully: which package, what coins or objects leave,
   what arrives. Anything unexpected means stop.
3. Amounts and token types match the intention; fake tokens copy symbols.
4. First interaction with any protocol: small test amount, confirm exit
   works, then size up.
5. Keep gas SUI aside so exit is always possible.

## Structural risks, stated plainly when relevant

- Smart contract bug can lose the whole deposit, audits reduce but never
  remove this.
- Stablecoin depeg, bridge failure, and issuer freeze are real; native
  issuer stablecoins and bridged ones are different risks, name which.
- Liquid staking and LP positions add depeg and impermanent loss risk on
  top of the base asset.
- Borrowing can be liquidated when collateral falls; health buffer is not
  optional.
- APY, floor prices, and rewards are snapshots that move; nothing in this
  skill is a promise of return or safety.

## Hard rules

Never ask for or handle seed phrases, private keys, or passwords. Never
sign or send transactions for the user. No gambling, casino, or betting
products recommended, ranked, or linked, ever. Research, not financial
advice, said once per answer where money decisions are discussed.
