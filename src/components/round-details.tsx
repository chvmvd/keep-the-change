import { StyleSheet, Text, View } from "react-native";
import { theme } from "@/constants/theme";
import {
  MAX_ROUND_SCORE,
  ROUND_COUNT,
  type RoundResult,
} from "@/game/single-player";
import { Illustration } from "./illustration";

const yen = new Intl.NumberFormat("ja-JP");

export function RoundLabel({ index }: { index: number }) {
  return (
    <Text accessibilityRole="header" style={styles.label}>
      ラウンド {index + 1} / {ROUND_COUNT}
    </Text>
  );
}

export function Budget({ amount }: { amount: number }) {
  return (
    <View style={styles.budget}>
      <Text style={styles.secondary}>所持金</Text>
      <View
        style={styles.budgetAmount}
        accessibilityLabel={`${yen.format(amount)}円`}
        accessible
      >
        <Text style={styles.numberBold}>¥</Text>
        <Text style={styles.amount}>{yen.format(amount)}</Text>
      </View>
    </View>
  );
}

const captions = {
  success: "計算通り",
  regret: "やっぱり、お釣りください。",
  shortage: "いや、足りないよ。",
  timeout: "時間切れ",
};

export function RoundOutcome({ result }: { result: RoundResult }) {
  const { kind, budget, score } = result;
  return (
    <View style={styles.outcome}>
      <View>
        <Text accessibilityRole="header" style={styles.headline}>
          {captions[kind]}
        </Text>
        <View style={styles.illustration}>
          <Illustration kind={kind} size={186} />
        </View>
      </View>
      {kind === "timeout" ? (
        <Budget amount={budget} />
      ) : (
        <Receipt result={result} />
      )}
      <View style={styles.scoreRow}>
        <Text style={styles.label}>得点</Text>
        <Text
          style={[
            styles.score,
            (kind === "timeout" || kind === "shortage") && styles.accent,
          ]}
        >
          {score} / {MAX_ROUND_SCORE}
        </Text>
      </View>
    </View>
  );
}

type ReceiptResult = Exclude<RoundResult, { kind: "timeout" }>;

function Receipt({ result }: { result: ReceiptResult }) {
  const shortage = result.kind === "shortage";
  return (
    <View style={styles.receipt}>
      <Text style={styles.receiptTitle}>レシート</Text>
      {shortage && (
        <View style={styles.stamp}>
          <Text style={[styles.label, styles.accent]}>会計不可</Text>
        </View>
      )}
      <View style={styles.divider} />
      <Text style={styles.body}>{result.item.name}</Text>
      <View style={styles.divider} />
      <ReceiptAmount label="合計" amount={result.item.price} />
      <ReceiptAmount label="お預かり" amount={result.budget} />
      <View style={styles.divider} />
      <ReceiptAmount
        label={shortage ? "不足額" : "お釣り"}
        amount={result.difference}
        emphasized
      />
    </View>
  );
}

function ReceiptAmount({
  label,
  amount,
  emphasized,
}: {
  label: string;
  amount: number;
  emphasized?: boolean;
}) {
  return (
    <View style={styles.receiptRow}>
      <Text style={styles.label}>{label}</Text>
      <Text style={emphasized ? styles.numberBold : styles.number}>
        ¥{yen.format(amount)}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  label: { ...theme.typography.label, color: theme.colors.text },
  secondary: { ...theme.typography.label, color: theme.colors.secondary },
  body: { ...theme.typography.body, color: theme.colors.text },
  budget: {
    minHeight: 84,
    borderRadius: 12,
    backgroundColor: theme.colors.surface,
    paddingHorizontal: 16,
    paddingVertical: 8,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    flexWrap: "wrap",
    columnGap: 12,
  },
  amount: { ...theme.typography.amount, color: theme.colors.text },
  budgetAmount: { flexDirection: "row", alignItems: "center", gap: 4 },
  headline: {
    ...theme.typography.headline,
    color: theme.colors.text,
    textAlign: "center",
  },
  outcome: { gap: 12 },
  illustration: { height: 190, justifyContent: "center" },
  receipt: {
    width: 268,
    maxWidth: "100%",
    alignSelf: "center",
    borderRadius: 8,
    backgroundColor: theme.colors.surface,
    paddingTop: 20,
    paddingBottom: 22,
    paddingHorizontal: 22,
    gap: 10,
  },
  receiptTitle: {
    ...theme.typography.body,
    color: theme.colors.text,
    textAlign: "center",
  },
  stamp: {
    position: "absolute",
    top: 7,
    right: 7,
    transform: [{ rotate: "-8deg" }],
    borderWidth: 2,
    borderColor: theme.colors.accent,
    borderRadius: 3,
    paddingHorizontal: 9,
    paddingVertical: 3,
    backgroundColor: theme.colors.surface,
  },
  divider: { height: 1, backgroundColor: theme.colors.border },
  receiptRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    flexWrap: "wrap",
    columnGap: 8,
  },
  number: { ...theme.typography.number, color: theme.colors.text },
  numberBold: { ...theme.typography.numberBold, color: theme.colors.text },
  scoreRow: {
    minHeight: 33,
    paddingHorizontal: 8,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  score: { ...theme.typography.score, color: theme.colors.text },
  accent: { color: theme.colors.accent },
});
