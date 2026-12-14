// Score data/snapshot.json -> data/board.json + dashboard/data.js
import { readFileSync, writeFileSync } from "node:fs";
import { buildBoard } from "./model.ts";

const root = new URL("..", import.meta.url).pathname;
const snapshot = JSON.parse(readFileSync(root + "data/snapshot.json", "utf8"));
const board = buildBoard(snapshot);
writeFileSync(root + "data/board.json", JSON.stringify(board, null, 1));
writeFileSync(root + "dashboard/data.js", "window.RADAR = " + JSON.stringify(board) + ";\n");
console.log("pools", board.poolCount, "fetched", board.fetchedAt);
console.log("HERO", board.hero?.projectName, board.hero?.symbol, "score", board.hero?.score, "apy", board.hero?.apy, "tvl $", (board.hero!.tvlUsd/1e6).toFixed(2)+"M");
for (const p of board.top5) console.log("TOP", p.score, p.projectName, p.symbol, "apy", p.apy, "sust", p.sustainableApy, "tvl", (p.tvlUsd/1e6).toFixed(2)+"M", p.assetClass);
console.log("bestByAsset", Object.keys(board.bestByAsset).join(", "));
