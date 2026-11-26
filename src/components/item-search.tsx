import { SymbolView } from "expo-symbols";
import {
  Keyboard,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { theme } from "@/constants/theme";
import { searchItems } from "@/game/items";
import type { Item } from "@/game/single-player";

export function ItemSearch({
  query,
  setQuery,
  selected,
  setSelected,
}: {
  query: string;
  setQuery: (query: string) => void;
  selected: Item | null;
  setSelected: (item: Item | null) => void;
}) {
  const showResults = selected === null && query.trim().length > 0;
  const results = showResults ? searchItems(query) : [];

  function selectItem(item: Item) {
    setSelected(item);
    Keyboard.dismiss();
  }

  function clear() {
    setQuery("");
    setSelected(null);
  }

  return (
    <View
      style={[styles.container, (showResults || selected) && styles.active]}
    >
      <View style={styles.field}>
        {selected ? (
          <Text style={styles.selected}>{selected.name}</Text>
        ) : (
          <>
            <SymbolView
              name={{ ios: "magnifyingglass", android: "search" }}
              size={24}
              tintColor={theme.colors.text}
              accessible={false}
            />
            <TextInput
              accessibilityLabel="買うものを検索"
              style={styles.input}
              placeholder="買うものを検索"
              placeholderTextColor={theme.colors.secondary}
              value={query}
              onChangeText={setQuery}
              autoCapitalize="none"
              autoCorrect={false}
              returnKeyType="search"
            />
          </>
        )}
        {(selected || query.length > 0) && (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="クリア"
            onPress={clear}
            style={styles.clear}
          >
            <SymbolView
              name={{ ios: "xmark.circle.fill", android: "cancel" }}
              size={22}
              tintColor={theme.colors.secondary}
              accessible={false}
            />
          </Pressable>
        )}
      </View>
      {showResults && (
        <View style={styles.results}>
          {results.length === 0 ? (
            <Text accessibilityLiveRegion="polite" style={styles.empty}>
              見つかりませんでした
            </Text>
          ) : (
            results.map((item, index) => (
              <Pressable
                key={item.id}
                accessibilityRole="button"
                onPress={() => selectItem(item)}
                style={({ pressed }) => [
                  styles.result,
                  index > 0 && styles.separated,
                  pressed && styles.pressed,
                ]}
              >
                <Text style={styles.body}>{item.name}</Text>
              </Pressable>
            ))
          )}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: 12,
  },
  active: { borderColor: theme.colors.text },
  field: {
    minHeight: 52,
    flexDirection: "row",
    alignItems: "center",
    paddingLeft: 16,
    columnGap: 12,
  },
  clear: {
    width: 44,
    minHeight: 48,
    justifyContent: "center",
    alignItems: "center",
  },
  body: { ...theme.typography.body, color: theme.colors.text },
  input: {
    flex: 1,
    minHeight: 52,
    ...theme.typography.body,
    color: theme.colors.text,
    paddingVertical: 10,
    paddingRight: 4,
  },
  selected: {
    flex: 1,
    ...theme.typography.body,
    color: theme.colors.text,
    paddingVertical: 10,
  },
  results: { borderTopWidth: 1, borderTopColor: theme.colors.border },
  empty: {
    ...theme.typography.label,
    color: theme.colors.text,
    padding: 16,
    textAlign: "center",
  },
  result: {
    minHeight: 56,
    justifyContent: "center",
    marginHorizontal: 16,
    paddingVertical: 8,
  },
  separated: { borderTopWidth: 1, borderTopColor: theme.colors.border },
  pressed: { opacity: 0.6 },
});
