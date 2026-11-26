export const theme = {
  colors: {
    background: "#fff",
    text: "#222",
    secondary: "#666",
    surface: "#f2f2f2",
    border: "#d7d7d7",
    accent: "#b83d2c",
  },
  typography: {
    label: { fontFamily: "NotoSansJP_500Medium", fontSize: 14, lineHeight: 17 },
    body: { fontFamily: "NotoSansJP_500Medium", fontSize: 16, lineHeight: 19 },
    value: { fontFamily: "NotoSansJP_500Medium", fontSize: 20, lineHeight: 24 },
    score: { fontFamily: "NotoSansJP_700Bold", fontSize: 24, lineHeight: 29 },
    headline: {
      fontFamily: "NotoSansJP_900Black",
      fontSize: 24,
      lineHeight: 29,
    },
    wordmark: { fontFamily: "NotoSansJP_900Black", fontSize: 56 },
    total: { fontFamily: "NotoSansJP_700Bold", fontSize: 56, lineHeight: 67 },
    amount: { fontFamily: "IBMPlexMono_700Bold", fontSize: 56, lineHeight: 68 },
    number: {
      fontFamily: "IBMPlexMono_500Medium",
      fontSize: 20,
      lineHeight: 26,
    },
    numberBold: {
      fontFamily: "IBMPlexMono_700Bold",
      fontSize: 24,
      lineHeight: 31,
    },
  },
} as const;
