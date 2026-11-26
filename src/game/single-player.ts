export const ROUND_COUNT = 5;
export const ROUND_DURATION = 60_000;
export const CHECKOUT_DURATION = 1_000;
export const MAX_ROUND_SCORE = 100;
export const MAX_TOTAL_SCORE = ROUND_COUNT * MAX_ROUND_SCORE;

export type Item = Readonly<{ id: string; name: string; price: number }>;

type PaidResult = Readonly<{
  kind: "success" | "regret" | "shortage";
  budget: number;
  item: Item;
  difference: number;
  score: number;
}>;

export type RoundResult =
  PaidResult | Readonly<{ kind: "timeout"; budget: number; score: 0 }>;

type Round = Readonly<{
  index: number;
  budget: number;
  deadline: number;
}>;

type Game = Readonly<{
  budgets: readonly number[];
  results: readonly RoundResult[];
}> &
  (
    | { phase: "answering"; round: Round }
    | { phase: "checkout"; round: Round; result: PaidResult; until: number }
    | { phase: "result"; result: RoundResult }
    | { phase: "summary" }
  );

type Action =
  | { type: "confirm"; round: Round; item: Item; now: number }
  | { type: "tick"; round: Round; now: number }
  | { type: "next"; result: RoundResult; now: number }
  | { type: "restart"; game: Game };

function drawBudgets(random: () => number): number[] {
  const budgets = new Set<number>();
  while (budgets.size < ROUND_COUNT) {
    const band = random();
    const [minimum, maximum, step] =
      band < 0.5
        ? [100, 990, 10]
        : band < 0.8
          ? [1_000, 2_900, 100]
          : [3_000, 7_000, 100];
    const count = (maximum - minimum) / step + 1;
    budgets.add(minimum + Math.floor(random() * count) * step);
  }
  return [...budgets];
}

export function createGame(now: number, random = Math.random): Game {
  const budgets = drawBudgets(random);
  return {
    budgets,
    results: [],
    phase: "answering",
    round: { index: 0, budget: budgets[0], deadline: now + ROUND_DURATION },
  };
}

function gradeAnswer(budget: number, item: Item): PaidResult {
  const shortage = item.price > budget;
  const score = shortage
    ? 0
    : Math.floor((item.price * MAX_ROUND_SCORE) / budget);
  return {
    kind: shortage ? "shortage" : score >= 90 ? "success" : "regret",
    budget,
    item,
    difference: Math.abs(budget - item.price),
    score,
  };
}

function finishRound(game: Game, result: RoundResult): Game {
  return {
    phase: "result",
    budgets: game.budgets,
    results: [...game.results, result],
    result,
  };
}

export function updateGame(game: Game, action: Action): Game {
  switch (action.type) {
    case "confirm":
    case "tick": {
      if (
        game.phase === "checkout" &&
        action.type === "tick" &&
        game.round === action.round &&
        action.now >= game.until
      ) {
        return finishRound(game, game.result);
      }
      if (game.phase !== "answering" || game.round !== action.round)
        return game;
      if (action.now >= game.round.deadline) {
        return finishRound(game, {
          kind: "timeout",
          budget: game.round.budget,
          score: 0,
        });
      }
      if (action.type === "tick") return game;
      return {
        ...game,
        phase: "checkout",
        result: gradeAnswer(game.round.budget, action.item),
        until: action.now + CHECKOUT_DURATION,
      };
    }
    case "next": {
      if (game.phase !== "result" || game.result !== action.result) return game;
      const { budgets, results } = game;
      const index = results.length;
      if (index === ROUND_COUNT) return { budgets, results, phase: "summary" };
      return {
        budgets,
        results,
        phase: "answering",
        round: {
          index,
          budget: budgets[index],
          deadline: action.now + ROUND_DURATION,
        },
      };
    }
    case "restart":
      return action.game;
  }
}

export function totalScore(results: readonly RoundResult[]): number {
  return results.reduce((total, result) => total + result.score, 0);
}
