import data from "../../data/items.json";
import type { Item } from "./single-player";

const items: readonly Item[] = data;
const searchIndex = items.map((item) => ({
  item,
  name: item.name.normalize("NFKC").toLowerCase(),
}));

export function searchItems(query: string): Item[] {
  const term = query.trim().normalize("NFKC").toLowerCase();
  if (!term) return [];
  return searchIndex
    .filter(({ name }) => name.includes(term))
    .map(({ item }) => item);
}
