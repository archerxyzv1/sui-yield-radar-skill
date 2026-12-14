# Swap module

Answers: what will I actually receive swapping X for Y on Sui, which route
or venue is best, price impact and slippage sanity checks, spot price of a
token.

## Live data (verified 2026-12-14)

1. Cetus aggregator route quote, no key needed:
   `GET https://api-sui.cetus.zone/router_v2/find_routes?from={coinType}&target={coinType}&amount={rawAmount}&by_amount_in=true`
   Returns `data.amount_in`, `data.amount_out`, and `data.routes[].path[]`
   with `provider` per hop (for example FLOWX, AFTERMATH, CETUS).
   Sample 2026-12-14: 1 SUI quoted 0.578 USDC out via FLOWX.
   Reference implementation: `fetchSwapQuote()` in `lib/sui.ts`.
2. Spot price cross check:
   `GET https://coins.llama.fi/prices/current/sui:{coinType}`
   Sample 2026-12-14: SUI 0.582 USD. If the quote implies a price far from
   spot (over about 2 percent on a liquid pair), warn about price impact,
   thin liquidity, or a wrong or fake token type.
3. Coin identity: Sui GraphQL `coinMetadata(coinType)` returns official
   name, symbol, decimals, icon. Always resolve decimals from here before
   converting raw amounts; never assume.

Not verified as public no key sources on 2026-12-14: direct Aftermath
router API and Bluefin swap API did not return usable public quotes in
testing. Do not invent endpoints for them. The Cetus aggregator already
routes across venues including Aftermath pools, so quote through it and
name the providers it chose.

Well known coin types (verify with coinMetadata before use):
SUI `0x2::sui::SUI` (9 decimals);
USDC `0xdba34672e30cb065b1f93e3ab55318768fd6fef66c15942c9f7cb846e2f900e7::usdc::USDC`
(6 decimals, Circle native).

## Method

Quote exact input amount, convert with real decimals, compare implied
price with DefiLlama spot, state price impact, list route providers, and
recommend a slippage tolerance in plain language (tight for stable pairs,
wider only when the user accepts the risk). For large orders relative to
pool depth, suggest splitting or limit style execution on the official
venue instead of one market swap.

## Output

You send, you receive (minimum after slippage), implied price versus spot,
route providers, and the safety line: verify the token type address, fake
tokens copy real symbols. This module quotes only; it never builds or
signs a transaction. The user swaps on the official venue site.

## Rules

A quote is a snapshot that expires in seconds. Never promise execution at
the quoted number. Research, not financial advice.
