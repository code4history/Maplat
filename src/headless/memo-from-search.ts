// 場所の検索結果（提供元の結果・地図のマーカーの当たり）を、地図メモに取り込む。
// `@maplat/ui/headless` から公開する。通信の口を持たない（保存先は渡された MemoStore だけ）。
// 題は結果の名前、本文は住所・種類などの説明、位置は結果の経緯度。提供元の帰属表記は本文の末尾に出典として足す
// （本文の上限で切るときは、説明の側を削って出典を残す）。
// 同じ結果（位置と題が同じ）を 2 回足そうとしたら、足さずに今あるメモを返す。
// 上限（MEMO_MAX_COUNT）に達していれば、`add` と同じく `MemoError("limit")` を投げる。
// import は同じ階層だけ（headless の依存の規則）。
import {
  MEMO_BODY_MAX,
  cleanMemoBody,
  cleanMemoTitle,
  isValidLngLat,
  MemoError,
  type MapMemo,
  type MemoInput,
  type MemoStore
} from "./memo";
import { stripTags } from "./poi-search";

/** メモにしたい場所の 1 件（提供元の結果も、地図のマーカーの当たりも、この形にして渡す）。 */
export interface PlaceMemoSeed {
  /** 名前（題になる。空なら補足で代える）。 */
  name: string;
  /** 補足（住所など）。 */
  detail?: string;
  /** 種類の表示名（「施設」など。呼び手が今の言語にして渡す）。 */
  groupLabel?: string;
  /** [経度, 緯度]。 */
  lnglat: [number, number];
  /** 帰属表記（HTML を含んでもよい。タグを落として文字にする）。 */
  attributions?: readonly string[];
}

export interface PlaceMemoOptions {
  /** 出典の行の見出し（今の言語。既定 "Source:"）。 */
  sourceLabel?: string;
}

/** 結果の取り込みの結果。`duplicate` は、足さずに今あるメモを返したこと。 */
export interface PlaceMemoResult {
  status: "added" | "duplicate";
  memo: MapMemo;
}

const text = (value: unknown): string =>
  typeof value === "string" ? value.trim() : "";

/** 場所の 1 件から、メモの入力（題・本文・位置）を作る。位置が経緯度でなければ `MemoError("position")`。 */
export function memoInputFromPlace(
  seed: PlaceMemoSeed,
  options: PlaceMemoOptions = {}
): Required<Pick<MemoInput, "title" | "body" | "lnglat">> {
  if (!seed || !isValidLngLat(seed.lnglat)) throw new MemoError("position");
  const name = text(seed.name);
  const detail = text(seed.detail);
  const title = cleanMemoTitle(name || detail);
  // 題を補足で代えたときは、本文に同じ補足を重ねない
  const lines = [name ? detail : "", text(seed.groupLabel)].filter(Boolean);
  const sources: string[] = [];
  const seen = new Set<string>();
  for (const raw of seed.attributions ?? []) {
    const plain = cleanMemoBody(stripTags(text(raw)))
      .replace(/\s+/g, " ")
      .trim();
    if (plain && !seen.has(plain)) {
      seen.add(plain);
      sources.push(plain);
    }
  }
  const label = text(options.sourceLabel) || "Source:";
  const tail = sources.map(source => `${label} ${source}`).join("\n");
  const head = lines.join("\n");
  // 出典を残して、説明の側を削る
  const room = Math.max(0, MEMO_BODY_MAX - Array.from(tail).length - 2);
  const clippedHead = tail ? Array.from(head).slice(0, room).join("") : head;
  const body = cleanMemoBody(
    [clippedHead.trim(), tail].filter(Boolean).join("\n\n")
  );
  return { title, body, lnglat: [seed.lnglat[0], seed.lnglat[1]] };
}

const unit = (n: number) => Math.round(n * 1e7);

/** 位置（小数 7 桁）と題が同じメモ。 */
function findSame(
  store: MemoStore,
  input: { title: string; lnglat: [number, number] }
): MapMemo | undefined {
  return store
    .list()
    .find(
      memo =>
        memo.title === input.title &&
        unit(memo.lnglat[0]) === unit(input.lnglat[0]) &&
        unit(memo.lnglat[1]) === unit(input.lnglat[1])
    );
}

/**
 * 場所の 1 件をメモに足す。同じ位置・同じ題のメモがあれば足さず `duplicate` で返す。
 * 上限なら `MemoError("limit")`・題も本文も空なら `MemoError("empty")`・位置が正しくなければ `MemoError("position")`。
 */
export function addPlaceToMemo(
  store: MemoStore,
  seed: PlaceMemoSeed,
  options: PlaceMemoOptions = {}
): PlaceMemoResult {
  const input = memoInputFromPlace(seed, options);
  const same = input.title ? findSame(store, input) : undefined;
  if (same) return { status: "duplicate", memo: same };
  return { status: "added", memo: store.add(input) };
}
