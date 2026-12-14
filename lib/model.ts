// Sui Yield Radar — risk-adjusted yield model (sui-yield-1).
// No dependencies. Node 22+ (native TypeScript type stripping).
//
// Raw APY is a trap: the highest number on Sui is usually a thin pool
// paying in a reward token that can halve before you claim it. This model
// scores every pool 0-100 on what survives contact with reality:
//
//   25  sustainable APY   base APY + half the reward APY, log-scaled,
//                         capped at 25% so a 500% farm cannot win on size
//   20  TVL depth         log scale, $100k = 0, $30M = full marks
//   20  reward independence  share of APY paid by real fees/interest,
//                         not emissions
//   15  IL / exposure     single-asset, no impermanent loss = full marks
//   10  APY stability     30-day APY drift from DefiLlama; missing = half
//   10  maturity          protocol age on DefiLlama + audit count
//
// The hero pick is gated: stablecoin, single-asset, no IL risk,
// TVL >= $1M, headline APY <= 30%. A volatile 200% LP farm can rank on
// the board, but it can never headline.

export interface Pool {
  pool: string;
  project: string;
  projectName: string;
  category: string | null;
  url: string | null;
  audits: number;
  listedAt: number | null; // unix seconds, DefiLlama listing date
  symbol: string;
  tvlUsd: number;
  apy: number | null;
  apyBase: number | null;
  apyReward: number | null;
  apyPct1D: number | null;
  apyPct7D: number | null;
  apyPct30D: number | null;
  stablecoin: boolean;
  ilRisk: string | null; // "yes" | "no"
  exposure: string | null; // "single" | "multi"
  poolMeta: string | null;
  sigma: number | null;
}

export interface ScoredPool extends Pool {
  assetClass: "stablecoin" | "volatile";
  sustainableApy: number; // base + 0.5 * reward
  rewardShare: number | null; // 0..1, null when split unknown
  score: number; // 0..100
  breakdown: {
    sustainableApy: number;
    tvlDepth: number;
    rewardIndependence: number;
    ilExposure: number;
    stability: number;
    maturity: number;
  };
  flags: string[];
  plan: string[];
}

const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const round1 = (x: number) => Math.round(x * 10) / 10;

export function scorePool(p: Pool, nowSec: number): ScoredPool {
  const apy = p.apy ?? 0;
  const base = p.apyBase ?? (p.apyReward == null ? apy : Math.max(0, apy - p.apyReward));
  const reward = p.apyReward ?? Math.max(0, apy - base);
  const sustainableApy = base + 0.5 * reward;
  const rewardShare = apy > 0 ? clamp01(reward / apy) : null;

  // 25 — sustainable APY, log-scaled, capped at 25%
  const apyPts = 25 * clamp01(Math.log1p(Math.min(sustainableApy, 25)) / Math.log1p(25));

  // 20 — TVL depth, $100k..$30M log scale
  const tvlPts = 20 * clamp01(Math.log10(Math.max(p.tvlUsd, 1) / 1e5) / Math.log10(3e7 / 1e5));

  // 20 — reward independence: fees/interest share of headline APY
  const rewardPts = rewardShare == null ? 10 : 20 * (1 - rewardShare);

  // 15 — impermanent-loss / exposure
  let ilPts: number;
  if (p.ilRisk === "yes") ilPts = p.stablecoin ? 8 : 4;
  else if (p.exposure === "multi") ilPts = 11;
  else ilPts = 15;

  // 10 — APY stability from 30-day drift; unknown drift earns half
  const stabPts =
    p.apyPct30D == null ? 5 : 10 * Math.exp(-Math.abs(p.apyPct30D) / 60);

  // 10 — maturity: DefiLlama listing age (0..6) + audits (0..4)
  const ageYears = p.listedAt ? Math.max(0, (nowSec - p.listedAt) / (365.25 * 86400)) : 0;
  const maturityPts = 6 * clamp01(ageYears / 2) + 4 * clamp01(p.audits / 2);

  const breakdown = {
    sustainableApy: round1(apyPts),
    tvlDepth: round1(tvlPts),
    rewardIndependence: round1(rewardPts),
    ilExposure: round1(ilPts),
    stability: round1(stabPts),
    maturity: round1(maturityPts),
  };
  const score = round1(
    breakdown.sustainableApy + breakdown.tvlDepth + breakdown.rewardIndependence +
    breakdown.ilExposure + breakdown.stability + breakdown.maturity,
  );

  const flags: string[] = [];
  if (rewardShare != null && rewardShare > 0.6)
    flags.push(`Reward-dependent: ${Math.round(rewardShare * 100)}% of APY is emissions, which can be cut or fall in price.`);
  if (p.tvlUsd < 500_000)
    flags.push("Thin pool: under $500k TVL, exits and rates can move against you.");
  if (apy > 30)
    flags.push("Headline APY above 30% rarely lasts; treat it as temporary.");
  if (p.apyPct1D != null && Math.abs(p.apyPct1D) > 25)
    flags.push(`APY moved ${round1(p.apyPct1D)}% in a day; the rate is unstable.`);
  if (p.ilRisk === "yes")
    flags.push("Impermanent-loss exposure: if the pair's prices diverge, you can end with less than holding.");
  if (!p.stablecoin)
    flags.push("Volatile asset: the token price can fall faster than the yield accrues.");
  if (p.audits === 0)
    flags.push("No audits recorded on DefiLlama for this protocol.");
  if (ageYears > 0 && ageYears < 0.5)
    flags.push("Young protocol: listed on DefiLlama under 6 months ago.");
  if (p.apyReward == null && p.apyBase == null)
    flags.push("Base/reward APY split not reported; sustainability is unverified.");
  if (apy === 0)
    flags.push("Currently paying 0% APY.");

  const plan = depositPlan(p, rewardShare);

  return {
    ...p,
    assetClass: p.stablecoin ? "stablecoin" : "volatile",
    sustainableApy: Math.round(sustainableApy * 100) / 100,
    rewardShare: rewardShare == null ? null : round1(rewardShare * 100) / 100,
    score,
    breakdown,
    flags,
    plan,
  };
}

function depositPlan(p: Pool, rewardShare: number | null): string[] {
  const asset = p.symbol;
  const steps = [
    `Open ${p.projectName} only from its official site${p.url ? ` (${p.url})` : ""} — never from a search ad or a DM link.`,
    `Connect a Sui wallet (Slush / Sui Wallet) with a small test amount first; confirm the deposit and a withdrawal both work before sizing up.`,
    p.exposure === "multi"
      ? `Supply both sides of the ${asset} pair in the ratio the pool asks for; note your entry prices so impermanent loss is measurable.`
      : `Deposit ${asset}. Keep enough SUI in the wallet for gas on the way in and out.`,
    rewardShare != null && rewardShare > 0.3
      ? "Claim reward tokens on a schedule (weekly) and decide in advance whether you sell or hold them; unclaimed emissions are not yield."
      : "Yield accrues from fees/interest; check the position weekly rather than daily.",
    "Re-check APY and TVL weekly. Exit triggers: APY halves, TVL drops 30% in a week, or rewards are cut.",
    "Never deposit money you cannot afford to lose to a contract bug, depeg, or bridge failure.",
  ];
  return steps;
}

export interface Board {
  model: string;
  fetchedAt: string;
  poolCount: number;
  hero: ScoredPool | null;
  top5: ScoredPool[];
  bestByAsset: Record<string, ScoredPool>;
  pools: ScoredPool[];
}

export function buildBoard(
  snapshot: { fetchedAt: string; pools: Pool[] },
  nowSec: number = Math.floor(Date.now() / 1000),
): Board {
  const pools = snapshot.pools
    .map((p) => scorePool(p, nowSec))
    .sort((a, b) => b.score - a.score);

  const hero =
    pools.find(
      (p) =>
        p.stablecoin &&
        p.exposure === "single" &&
        p.ilRisk !== "yes" &&
        p.tvlUsd >= 1_000_000 &&
        (p.apy ?? 0) > 0 &&
        (p.apy ?? 0) <= 30,
    ) ?? null;

  const top5 = pools
    .filter((p) => p.tvlUsd >= 250_000 && (p.apy ?? 0) > 0 && (p.apy ?? 0) <= 100)
    .slice(0, 5);

  const bestByAsset: Record<string, ScoredPool> = {};
  for (const p of pools) {
    if (p.exposure !== "single" || p.tvlUsd < 250_000 || (p.apy ?? 0) <= 0) continue;
    const key = p.symbol.toUpperCase();
    if (!bestByAsset[key]) bestByAsset[key] = p; // pools already score-sorted
  }

  return {
    model: "sui-yield-1",
    fetchedAt: snapshot.fetchedAt,
    poolCount: pools.length,
    hero,
    top5,
    bestByAsset,
    pools,
  };
}
