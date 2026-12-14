// Sui Yield Radar — live data fetchers for the Sui network modules.
// No dependencies. Node 22+ (native TypeScript type stripping + fetch).
//
// Every endpoint here was verified live on 2026-12-14:
//   Sui GraphQL      https://graphql.mainnet.sui.io/graphql
//   DefiLlama yields https://yields.llama.fi/pools
//   DefiLlama borrow https://yields.llama.fi/lendBorrow (join on pool id)
//   DefiLlama prices https://coins.llama.fi/prices/current/{keys}
//   Cetus aggregator https://api-sui.cetus.zone/router_v2/find_routes
//
// Read only. Nothing here signs, sends, or asks for keys.

const GRAPHQL = "https://graphql.mainnet.sui.io/graphql";
export const SUI_TYPE = "0x2::sui::SUI";
export const USDC_TYPE =
  "0xdba34672e30cb065b1f93e3ab55318768fd6fef66c15942c9f7cb846e2f900e7::usdc::USDC";
const MIST = 1e9;

async function gql<T>(query: string): Promise<T> {
  const res = await fetch(GRAPHQL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ query }),
  });
  if (!res.ok) throw new Error(`Sui GraphQL HTTP ${res.status}`);
  const body = (await res.json()) as { data?: T; errors?: { message: string }[] };
  if (body.errors?.length) throw new Error(body.errors.map((e) => e.message).join("; "));
  return body.data as T;
}

async function getJson<T>(url: string): Promise<T> {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`${url} HTTP ${res.status}`);
  return (await res.json()) as T;
}

export interface NetworkState {
  epochId: number;
  referenceGasPriceMist: number;
  epochStart: string;
  checkpoint: number;
  checkpointTime: string;
  transactionsThisEpoch: number;
}

export async function fetchNetwork(): Promise<NetworkState> {
  const d = await gql<{
    epoch: { epochId: number; referenceGasPrice: string; startTimestamp: string; totalTransactions: number };
    checkpoint: { sequenceNumber: number; timestamp: string };
  }>(`{ epoch { epochId referenceGasPrice startTimestamp totalTransactions }
       checkpoint { sequenceNumber timestamp } }`);
  return {
    epochId: d.epoch.epochId,
    referenceGasPriceMist: Number(d.epoch.referenceGasPrice),
    epochStart: d.epoch.startTimestamp,
    checkpoint: d.checkpoint.sequenceNumber,
    checkpointTime: d.checkpoint.timestamp,
    transactionsThisEpoch: d.epoch.totalTransactions,
  };
}

export interface Validator {
  name: string;
  address: string;
  projectUrl: string;
  imageUrl: string;
  stakeSui: number;
  votingPowerPct: number;
  commissionPct: number;
  gasPriceMist: number;
  atRisk: number;
}

export async function fetchValidators(): Promise<Validator[]> {
  type Page = {
    epoch: {
      validatorSet: {
        activeValidators: {
          pageInfo: { hasNextPage: boolean; endCursor: string | null };
          nodes: { atRisk: number; contents: { json: Record<string, any> } }[];
        };
      };
    };
  };
  const nodes: Page["epoch"]["validatorSet"]["activeValidators"]["nodes"] = [];
  let cursor: string | null = null;
  for (;;) {
    const after = cursor ? `, after: "${cursor}"` : "";
    const d: Page = await gql<Page>(
      `{ epoch { validatorSet { activeValidators(first: 50${after}) {
           pageInfo { hasNextPage endCursor }
           nodes { atRisk contents { json } } } } } }`,
    );
    const page = d.epoch.validatorSet.activeValidators;
    nodes.push(...page.nodes);
    if (!page.pageInfo.hasNextPage) break;
    cursor = page.pageInfo.endCursor;
  }
  return nodes
    .map((n) => {
      const j = n.contents.json;
      return {
        name: j.metadata?.name ?? "Unknown",
        address: j.metadata?.sui_address ?? "",
        projectUrl: j.metadata?.project_url ?? "",
        imageUrl: j.metadata?.image_url ?? "",
        stakeSui: Number(j.staking_pool?.sui_balance ?? 0) / MIST,
        votingPowerPct: Number(j.voting_power ?? 0) / 100,
        commissionPct: Number(j.commission_rate ?? 0) / 100,
        gasPriceMist: Number(j.gas_price ?? 0),
        atRisk: n.atRisk,
      };
    })
    .sort((a, b) => b.stakeSui - a.stakeSui);
}

export interface StakingEstimate {
  epochId: number;
  rewardsSuiLastEpoch: number;
  totalStakeSui: number;
  grossApyPct: number; // estimate, before validator commission
  note: string;
}

// Native staking has no single published APY. Estimate from the last
// completed epoch: rewards paid x 365 / total stake. Label it an estimate.
export async function fetchStakingEstimate(): Promise<StakingEstimate> {
  const net = await fetchNetwork();
  const prev = await gql<{ epoch: { totalStakeRewards: string } }>(
    `{ epoch(epochId: ${net.epochId - 1}) { totalStakeRewards } }`,
  );
  const validators = await fetchValidators();
  const totalStakeSui = validators.reduce((s, v) => s + v.stakeSui, 0);
  const rewardsSui = Number(prev.epoch.totalStakeRewards) / MIST;
  return {
    epochId: net.epochId - 1,
    rewardsSuiLastEpoch: Math.round(rewardsSui),
    totalStakeSui: Math.round(totalStakeSui),
    grossApyPct: Math.round(((rewardsSui * 365) / totalStakeSui) * 10000) / 100,
    note: "Estimate from last epoch rewards over total stake, before validator commission. Epochs are about 24 hours; rewards vary.",
  };
}

export interface WalletBalance {
  coinType: string;
  symbol: string;
  decimals: number;
  amount: number;
  priceUsd: number | null;
  valueUsd: number | null;
  iconUrl: string | null;
}

export async function fetchWallet(address: string): Promise<WalletBalance[]> {
  if (!/^0x[0-9a-fA-F]{64}$/.test(address)) throw new Error("Not a Sui address (0x + 64 hex).");
  const d = await gql<{
    address: { balances: { nodes: { coinType: { repr: string }; totalBalance: string }[] } };
  }>(`{ address(address: "${address}") {
         balances(first: 50) { nodes { coinType { repr } totalBalance } } } }`);
  const rows = d.address.balances.nodes.filter((n) => BigInt(n.totalBalance) > 0n);
  const out: WalletBalance[] = [];
  for (const n of rows) {
    const type = n.coinType.repr.replace(/^0x0+2::/, "0x2::");
    const meta = await gql<{
      coinMetadata: { symbol: string; decimals: number; iconUrl: string | null } | null;
    }>(`{ coinMetadata(coinType: "${type}") { symbol decimals iconUrl } }`).catch(() => ({
      coinMetadata: null,
    }));
    const decimals = meta.coinMetadata?.decimals ?? 9;
    const amount = Number(BigInt(n.totalBalance)) / 10 ** decimals;
    let priceUsd: number | null = null;
    try {
      const p = await getJson<{ coins: Record<string, { price: number }> }>(
        `https://coins.llama.fi/prices/current/sui:${type}`,
      );
      priceUsd = Object.values(p.coins)[0]?.price ?? null;
    } catch { /* unpriced coin, report amount only */ }
    out.push({
      coinType: type,
      symbol: meta.coinMetadata?.symbol ?? type.split("::").pop() ?? "?",
      decimals,
      amount,
      priceUsd,
      valueUsd: priceUsd == null ? null : amount * priceUsd,
      iconUrl: meta.coinMetadata?.iconUrl ?? null,
    });
  }
  return out.sort((a, b) => (b.valueUsd ?? 0) - (a.valueUsd ?? 0));
}

export interface LendingRate {
  project: string;
  symbol: string;
  supplyApy: number | null;
  borrowApy: number | null;
  ltv: number | null;
  tvlUsd: number;
}

// Supply APY from DefiLlama yields; borrow APY joined from lendBorrow on
// pool id (the lendBorrow feed has no chain field). Verified 2026-12-14:
// 61 of 202 Sui pools carry a borrow row.
export async function fetchLending(): Promise<LendingRate[]> {
  const [pools, borrow] = await Promise.all([
    getJson<{ data: any[] }>("https://yields.llama.fi/pools"),
    getJson<any[]>("https://yields.llama.fi/lendBorrow"),
  ]);
  const borrowByPool = new Map(borrow.map((r) => [r.pool, r]));
  return pools.data
    .filter((p) => p.chain === "Sui" && borrowByPool.has(p.pool))
    .map((p) => ({
      project: p.project,
      symbol: p.symbol,
      supplyApy: p.apy,
      borrowApy: borrowByPool.get(p.pool).apyBaseBorrow,
      ltv: borrowByPool.get(p.pool).ltv,
      tvlUsd: p.tvlUsd,
    }))
    .sort((a, b) => b.tvlUsd - a.tvlUsd);
}

export interface SwapQuote {
  amountIn: string;
  amountOut: string;
  providers: string[];
}

// Cetus aggregator route quote. Read only: a quote, never a transaction.
export async function fetchSwapQuote(
  fromType: string,
  toType: string,
  amountInRaw: string,
): Promise<SwapQuote> {
  const url =
    "https://api-sui.cetus.zone/router_v2/find_routes" +
    `?from=${encodeURIComponent(fromType)}&target=${encodeURIComponent(toType)}` +
    `&amount=${amountInRaw}&by_amount_in=true`;
  const d = await getJson<{ code: number; data: any }>(url);
  if (d.code !== 200) throw new Error(`Cetus aggregator code ${d.code}`);
  const providers = [
    ...new Set(
      (d.data.routes ?? []).flatMap((r: any) => (r.path ?? []).map((s: any) => s.provider)),
    ),
  ] as string[];
  return { amountIn: String(d.data.amount_in), amountOut: String(d.data.amount_out), providers };
}

export async function fetchPrice(coinType: string): Promise<number | null> {
  const p = await getJson<{ coins: Record<string, { price: number }> }>(
    `https://coins.llama.fi/prices/current/sui:${coinType}`,
  );
  return Object.values(p.coins)[0]?.price ?? null;
}

// CLI: node lib/sui.ts [walletAddress]
if (import.meta.url === `file://${process.argv[1]}`) {
  const [net, staking, validators, lending, quote, suiPrice] = await Promise.all([
    fetchNetwork(),
    fetchStakingEstimate(),
    fetchValidators(),
    fetchLending(),
    fetchSwapQuote(SUI_TYPE, USDC_TYPE, "1000000000"),
    fetchPrice(SUI_TYPE),
  ]);
  console.log(JSON.stringify({
    fetchedAt: new Date().toISOString(),
    network: net,
    suiPriceUsd: suiPrice,
    staking,
    topValidators: validators.slice(0, 5),
    validatorCount: validators.length,
    lendingTop: lending.slice(0, 5),
    swapQuote1SuiToUsdc: quote,
  }, null, 1));
  const addr = process.argv[2];
  if (addr) console.log("wallet", JSON.stringify(await fetchWallet(addr), null, 1));
}
