import type { ReactNode } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { theme } from "@/constants/theme";

export function GameScreen({
  children,
  actions,
  centered = false,
  avoidKeyboard = false,
}: {
  children: ReactNode;
  actions?: ReactNode;
  centered?: boolean;
  avoidKeyboard?: boolean;
}) {
  const content = (
    <>
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={[styles.content, centered && styles.centered]}
      >
        {children}
      </ScrollView>
      {actions && <View style={styles.actions}>{actions}</View>}
    </>
  );

  return (
    <SafeAreaView style={styles.screen}>
      {avoidKeyboard && Platform.OS === "ios" ? (
        <KeyboardAvoidingView behavior="padding" style={styles.body}>
          {content}
        </KeyboardAvoidingView>
      ) : (
        <View style={styles.body}>{content}</View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: theme.colors.background },
  body: { flex: 1, width: "100%", maxWidth: 600, alignSelf: "center" },
  content: {
    flexGrow: 1,
    paddingHorizontal: 24,
    paddingTop: 16,
    paddingBottom: 12,
  },
  centered: { justifyContent: "center" },
  actions: { paddingHorizontal: 24, paddingTop: 8, gap: 16 },
});
