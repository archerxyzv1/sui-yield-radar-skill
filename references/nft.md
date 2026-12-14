# NFT module

Answers: what NFTs does this wallet hold, is this mint legitimate, what is
known about a collection, floor price questions, mint safety checks.

## Live data status (checked 2026-12-14, honest limits)

No free no key public API for Sui NFT floor prices verified working on
2026-12-14:

- TradePort public API and indexer GraphQL did not return usable responses
  in testing (empty responses, HTTP 502 from the indexer host).
- DefiLlama NFT collections route returned "Route not found".

So this module must never invent a floor price, sales volume, or holder
count. When a user asks for floor or volume, say plainly that no verified
free source is available in this skill today, then give the manual check
procedure below with official marketplace links only. If a source is added
later, verify it live and date the verification here before quoting it.

What does work live, via Sui GraphQL
(`POST https://graphql.mainnet.sui.io/graphql`, verified 2026-12-14):

- Wallet NFT holdings: address objects query (see `references/wallet.md`),
  group by `contents.type.repr` to list collections held.
- Object lookup by id for a specific NFT: type, owner, display fields
  where present. Verify the package address in the type matches the
  collection the user thinks it is; copycat collections reuse names and
  images with a different package.

## Manual floor check procedure

1. Open the marketplace only from its official site, typed or from a
   trusted directory link in `references/network.md`, never from a DM,
   search ad, or mint announcement link.
2. Search the collection name, then verify the collection page links back
   to the project's official X or site, and that the package or collection
   id matches what the project published.
3. Read floor, listed count, and recent sales on that page; report them as
   "as shown on {marketplace} at {time}", not as skill verified data.

## Mint safety checks

- Mint announced only on the project's official channels, with the exact
  site URL spelled out; lookalike domains are the main Sui mint scam.
- A real mint never DMs first, never asks for seed phrase, never requires
  sending SUI to an address to "verify" or "unlock".
- Check the wallet prompt before signing: what package, what does it take,
  what does it give. A mint that asks to take unrelated coins or objects
  is a drain; stop.
- Free mint plus high gas or a surprise approval is a red flag, not a gift.
- New collection, no audits, anonymous team, copied art: say the risk
  plainly. NFT value can go to zero and stay there.

## Rules

Never promise resale value or floor movement. Research, not financial
advice.
