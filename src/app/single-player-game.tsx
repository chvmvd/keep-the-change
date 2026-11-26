import { useRouter } from "expo-router";
import { useEffect, useReducer, useState } from "react";
import {
  Alert,
  AppState,
  Keyboard,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { Button } from "@/components/button";
import { GameScreen } from "@/components/game-screen";
import { Illustration } from "@/components/illustration";
import { ItemSearch } from "@/components/item-search";
import { Budget, RoundLabel, RoundOutcome } from "@/components/round-details";
import { theme } from "@/constants/theme";
import { recordPersonalBest } from "@/game/personal-best";
import {
  createGame,
  MAX_ROUND_SCORE,
  MAX_TOTAL_SCORE,
  ROUND_COUNT,
  ROUND_DURATION,
  totalScore,
  updateGame,
  type Item,
} from "@/game/single-player";

export default function SinglePlayerGameScreen() {
  const router = useRouter();
  const [game, dispatch] = useReducer(updateGame, null, () =>
    createGame(Date.now()),
  );
  const [now, setNow] = useState(Date.now);
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<Item | null>(null);
  const [personalBest, setPersonalBest] = useState<ReturnType<
    typeof recordPersonalBest
  > | null>(null);

  const round =
    game.phase === "answering" || game.phase === "checkout" ? game.round : null;
  useEffect(() => {
    if (round === null) return;

    const tick = () => {
      const time = Date.now();
      setNow(time);
      dispatch({ type: "tick", round, now: time });
    };

    const subscription = AppState.addEventListener("change", (state) => {
      if (state === "active") tick();
    });

    const interval = setInterval(tick, 200);
    return () => {
      clearInterval(interval);
      subscription.remove();
    };
  }, [round]);

  function handleConfirm() {
    if (game.phase !== "answering" || selected === null) return;
    Keyboard.dismiss();
    dispatch({
      type: "confirm",
      round: game.round,
      item: selected,
      now: Date.now(),
    });
  }

  function handleNext() {
    if (game.phase !== "result") return;
    if (game.results.length === ROUND_COUNT) {
      try {
        const saved = recordPersonalBest(totalScore(game.results));
        setPersonalBest((current) => current ?? saved);
      } catch {
        Alert.alert(
          "自己ベストを保存できませんでした",
          "もう一度お試しください。",
          [{ text: "OK" }],
        );
        return;
      }
    }
    setQuery("");
    setSelected(null);
    dispatch({ type: "next", result: game.result, now: Date.now() });
  }

  function handleRestart() {
    setPersonalBest(null);
    dispatch({ type: "restart", game: createGame(Date.now()) });
  }

  if (game.phase === "checkout") {
    return (
      <GameScreen key="checkout" centered>
        <View style={styles.checkout}>
          <Text accessibilityRole="header" style={styles.headline}>
            お会計中…
          </Text>
          <Text style={styles.secondary}>{game.result.item.name}</Text>
          <View style={styles.checkoutIllustration}>
            <Illustration kind="checkout" size={250} />
          </View>
        </View>
      </GameScreen>
    );
  }

  if (game.phase === "result") {
    return (
      <GameScreen
        key="result"
        actions={
          <Button
            label={
              game.results.length === ROUND_COUNT
                ? "総合結果へ"
                : "次のラウンドへ"
            }
            onPress={handleNext}
          />
        }
      >
        <View style={styles.result}>
          <RoundLabel index={game.results.length - 1} />
          <RoundOutcome result={game.result} />
        </View>
      </GameScreen>
    );
  }

  if (game.phase === "summary") {
    const total = totalScore(game.results);
    const previousBest = personalBest?.previousBest;
    const increase =
      previousBest != null && total > previousBest ? total - previousBest : 0;
    return (
      <GameScreen
        key="summary"
        actions={
          <>
            <Button label="もう一度遊ぶ" onPress={handleRestart} />
            <Button
              label="ホームへ"
              variant="outlined"
              onPress={() => router.dismissTo("/")}
            />
          </>
        }
      >
        <View style={styles.summary}>
          <Text accessibilityRole="header" style={styles.label}>
            総合結果
          </Text>
          <View style={styles.totalGroup}>
            <Text style={styles.secondary}>合計得点</Text>
            <View style={styles.totalRow}>
              <Text style={styles.total}>{total}</Text>
              <Text style={[styles.value, styles.muted]}>
                / {MAX_TOTAL_SCORE}
              </Text>
            </View>
            <View style={styles.best}>
              <Text style={styles.label}>
                {increase > 0 ? "自己ベスト更新" : "自己ベスト"}
              </Text>
              <Text style={styles.value}>
                {increase > 0 ? `+${increase}` : personalBest?.best}
              </Text>
            </View>
          </View>
          <View style={styles.summaryDivider} />
          {game.results.map((result, index) => (
            <View key={index} style={styles.summaryRow}>
              <Text style={styles.secondary}>ラウンド {index + 1}</Text>
              <Text style={styles.value}>
                {result.score} / {MAX_ROUND_SCORE}
              </Text>
            </View>
          ))}
        </View>
      </GameScreen>
    );
  }

  const remaining = Math.max(
    0,
    Math.min(ROUND_DURATION, game.round.deadline - now),
  );
  const seconds = Math.ceil(remaining / 1_000);
  const countdown = `${String(Math.floor(seconds / 60)).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`;

  return (
    <GameScreen
      key="answering"
      avoidKeyboard
      actions={
        <Button
          label="つりはいらねー！"
          disabled={selected === null}
          onPress={handleConfirm}
        />
      }
    >
      <View style={styles.question}>
        <RoundLabel index={game.round.index} />
        <View style={styles.timer}>
          <View style={styles.summaryRow}>
            <Text style={styles.secondary}>残り時間</Text>
            <Text
              accessibilityLabel={`残り${seconds}秒`}
              style={styles.timerValue}
            >
              {countdown}
            </Text>
          </View>
          <View style={styles.track}>
            <View
              style={[
                styles.fill,
                { width: `${(remaining / ROUND_DURATION) * 100}%` },
              ]}
            />
          </View>
        </View>
        <Budget amount={game.round.budget} />
        <Text style={styles.label}>
          なるべくお釣りが出ないように買い物しよう。
        </Text>
        <ItemSearch
          query={query}
          setQuery={setQuery}
          selected={selected}
          setSelected={setSelected}
        />
      </View>
    </GameScreen>
  );
}

const styles = StyleSheet.create({
  question: { gap: 14 },
  result: { gap: 12 },
  timer: { gap: 5 },
  track: { height: 5, borderRadius: 3, backgroundColor: theme.colors.border },
  fill: { height: "100%", borderRadius: 3, backgroundColor: theme.colors.text },
  timerValue: { ...theme.typography.numberBold, color: theme.colors.text },
  checkout: { gap: 8, alignItems: "center" },
  checkoutIllustration: { height: 280, justifyContent: "center" },
  headline: {
    ...theme.typography.headline,
    color: theme.colors.text,
    textAlign: "center",
  },
  label: { ...theme.typography.label, color: theme.colors.text },
  secondary: { ...theme.typography.label, color: theme.colors.secondary },
  summary: { gap: 18 },
  totalGroup: { gap: 8 },
  totalRow: { flexDirection: "row", alignItems: "baseline", gap: 8 },
  total: { ...theme.typography.total, color: theme.colors.text },
  value: { ...theme.typography.value, color: theme.colors.text },
  muted: { color: theme.colors.secondary },
  best: {
    alignSelf: "flex-start",
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    borderRadius: 4,
    backgroundColor: theme.colors.surface,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  summaryDivider: { height: 1, backgroundColor: theme.colors.border },
  summaryRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
});
