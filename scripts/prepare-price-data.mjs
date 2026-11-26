import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import { parse } from "csv-parse/sync";

const dataDirectory = new URL("../data/", import.meta.url);
const sourceDirectory = "https://www.toukei.metro.tokyo.lg.jp/bukka/2026/";
const filenames = ["bk26av0701.csv", "bk26av0702.csv"];
const year = "2026";
const month = "9";

async function writeData(path, content) {
  const temporary = new URL(`${path.href}.${process.pid}.tmp`);
  await writeFile(temporary, content);
  await rename(temporary, path);
}

async function readCsv(filename) {
  const path = new URL(filename, dataDirectory);
  try {
    return await readFile(path, "utf8");
  } catch (error) {
    if (error.code !== "ENOENT") throw error;
    const response = await fetch(new URL(filename, sourceDirectory), {
      signal: AbortSignal.timeout(30_000),
    });
    if (!response.ok) {
      throw new Error(`${filename}: HTTP ${response.status}`);
    }
    const csv = await response.text();
    // Validate before caching the download.
    extractItems(csv, filename);
    await writeData(path, csv);
    return csv;
  }
}

function extractItems(csv, filename) {
  const [headers, ...rows] = parse(csv, {
    bom: true,
    relax_column_count: true,
    skip_empty_lines: true,
  });
  if (headers?.[1] !== "西暦（年）" || headers[2] !== "月") {
    throw new Error(`${filename}: 月別の価格表が見つかりません`);
  }

  const matchingRows = rows.filter(
    (row) => row[1] === year && row[2] === month,
  );
  if (matchingRows.length !== 1) {
    throw new Error(`${filename}: ${year}年${month}月の行が1件ではありません`);
  }

  return headers.slice(3).flatMap((header, index) => {
    header = header.trim();
    if (!header) return [];

    const item = /^(\d{4})(.+)\/円$/.exec(header);
    if (!item) throw new Error(`${filename}: 不明な列「${header}」`);
    const [, id, rawName] = item;
    const price = matchingRows[0][index + 3]?.trim();
    if (rawName.includes("保険料率") || price === "..." || price === "-")
      return [];
    if (price === undefined || !/^\d+$/.test(price)) {
      throw new Error(`${filename}: ${id}の価格「${price}」を読み取れません`);
    }

    const name = rawName
      .trim()
      .replace(/\(/g, "（")
      .replace(/\)/g, "）")
      .replace(/･/g, "・");
    return [{ id, name, price: Number(price) }];
  });
}

await mkdir(dataDirectory, { recursive: true });
const tables = await Promise.all(
  filenames.map((filename) => readCsv(filename)),
);
const items = tables.flatMap((csv, index) =>
  extractItems(csv, filenames[index]),
);
if (
  items.length === 0 ||
  new Set(items.map(({ id }) => id)).size !== items.length
) {
  throw new Error("価格データに品目がないか、品目コードが重複しています");
}
await writeData(
  new URL("items.json", dataDirectory),
  JSON.stringify(items) + "\n",
);
console.log(`${items.length}品目の価格データを準備しました。`);
