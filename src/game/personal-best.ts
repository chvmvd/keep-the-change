import Storage from "expo-sqlite/kv-store";
import { MAX_TOTAL_SCORE } from "./single-player";

const key = "single-player-best";

export function readPersonalBest(): number | null {
  const value = Storage.getItemSync(key);
  if (value === null || !/^\d+$/.test(value)) return null;

  const score = Number(value);
  return score <= MAX_TOTAL_SCORE ? score : null;
}

export function recordPersonalBest(score: number): {
  best: number;
  previousBest: number | null;
} {
  const previousBest = readPersonalBest();
  if (previousBest === null || score > previousBest) {
    Storage.setItemSync(key, String(score));
    return { best: score, previousBest };
  }
  return { best: previousBest, previousBest };
}
