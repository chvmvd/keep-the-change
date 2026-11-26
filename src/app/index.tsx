import { useFocusEffect, useRouter } from "expo-router";
import { useCallback, useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import { Button } from "@/components/button";
import { GameScreen } from "@/components/game-screen";
import { Illustration } from "@/components/illustration";
import { theme } from "@/constants/theme";
import { readPersonalBest } from "@/game/personal-best";
import { MAX_TOTAL_SCORE } from "@/game/single-player";

export default function HomeScreen() {
  const router = useRouter();
  const [best, setBest] = useState(readPersonalBest);

  useFocusEffect(
    useCallback(() => {
      setBest(readPersonalBest());
    }, []),
  );

  return (
    <GameScreen
      centered
      actions={
        <Button
          label="はじめる"
          onPress={() => router.navigate("/single-player-game")}
        />
      }
    >
      <View style={styles.content}>
        <View style={styles.logo}>
          <Text accessibilityRole="header" style={styles.wordmark}>
            {"つりは\nいらねー"}
          </Text>
          <View style={styles.underline}>
            <View style={styles.underlineCurve} />
          </View>
        </View>
        <Text style={styles.instruction}>
          {"なるべくお釣りが出ないように\n買い物しよう。"}
        </Text>
        <Illustration kind="success" size={200} />
        <View style={styles.best}>
          <Text style={styles.label}>自己ベスト</Text>
          <Text style={styles.value}>
            {best ?? "—"} / {MAX_TOTAL_SCORE}
          </Text>
        </View>
      </View>
    </GameScreen>
  );
}

const styles = StyleSheet.create({
  content: { alignItems: "center", gap: 20 },
  logo: { alignItems: "center" },
  wordmark: {
    ...theme.typography.wordmark,
    color: theme.colors.text,
    lineHeight: 62,
    textAlign: "center",
  },
  underline: {
    width: 180,
    height: 12,
    alignItems: "center",
    overflow: "hidden",
    borderRadius: 3,
  },
  underlineCurve: {
    width: 300,
    height: 300,
    marginTop: 1,
    borderRadius: 150,
    borderWidth: 28,
    borderColor: theme.colors.accent,
    transformOrigin: "center top",
    transform: [{ scaleY: 0.16 }],
  },
  instruction: {
    ...theme.typography.body,
    color: theme.colors.text,
    lineHeight: 20,
    textAlign: "center",
  },
  best: { flexDirection: "row", alignItems: "center", gap: 12 },
  label: { ...theme.typography.label, color: theme.colors.secondary },
  value: { ...theme.typography.value, color: theme.colors.text },
});
