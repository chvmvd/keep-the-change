import { Pressable, StyleSheet, Text, type PressableProps } from "react-native";
import { theme } from "@/constants/theme";

type ButtonProps = {
  label: string;
  variant?: "filled" | "outlined";
  disabled?: boolean;
  onPress: NonNullable<PressableProps["onPress"]>;
};

export function Button({
  label,
  variant = "filled",
  disabled,
  onPress,
}: ButtonProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        variant === "outlined" && styles.outlined,
        disabled && styles.disabled,
        pressed && styles.pressed,
      ]}
    >
      <Text
        style={[
          styles.label,
          variant === "outlined" && styles.outlinedLabel,
          disabled && styles.disabledLabel,
        ]}
      >
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: 56,
    paddingHorizontal: 16,
    paddingVertical: 12,
    justifyContent: "center",
    backgroundColor: theme.colors.text,
    borderWidth: 1,
    borderColor: theme.colors.text,
    borderRadius: 14,
  },
  outlined: { backgroundColor: theme.colors.background },
  disabled: {
    backgroundColor: theme.colors.surface,
    borderColor: theme.colors.surface,
  },
  pressed: { opacity: 0.75 },
  label: {
    ...theme.typography.body,
    textAlign: "center",
    color: theme.colors.background,
  },
  outlinedLabel: { color: theme.colors.text },
  disabledLabel: { color: theme.colors.secondary },
});
