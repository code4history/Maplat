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
import { decodeEntities, stripTags } from "./poi-search";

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
  /** 出典が多くて本文に収まらないとき、畳んだ件数を言う 1 行（今の言語。既定 `+N more`）。 */
  moreLabel?: (count: number) => string;
}

/** 結果の取り込みの結果。`duplicate` は、足さずに今あるメモを返したこと。 */
export interface PlaceMemoResult {
  status: "added" | "duplicate";
  memo: MapMemo;
}

const text = (value: unknown): string =>
  typeof value === "string" ? value.trim() : "";

/** 単純な文字（名前・補足）: タグを落とし、行内の空白の連なりを 1 つにする。 */
const plainText = (value: unknown): string =>
  stripTags(text(value))
    .replace(/[^\S\n]+/g, " ")
    .replace(/ ?\n ?/g, "\n")
    .trim();

const attr = (tag: string, name: string): string => {
  const m = new RegExp(
    `(?:^|[\\s"'])${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s>]+))`,
    "i"
  ).exec(tag);
  return m ? decodeEntities(m[1] ?? m[2] ?? m[3] ?? "").trim() : "";
};

const HTTP_URL = /^https?:\/\/\S+$/i;

/**
 * 帰属表記（HTML でもよい）を 1 行の文字にする。実体参照は文字に戻す。ロゴだけのリンクは alt → title → href の
 * 順で文字に代え、http(s) の href は「文字 (URL)」の形で残す（同じ URL が文字に既にあれば重ねない）。
 * 閉じていないタグ・script・style は落とす。
 */
export function attributionText(html: string): string {
  const withImages = (fragment: string) =>
    fragment.replace(/<img\b[^>]*>/gi, tag => ` ${attr(tag, "alt")} `);
  const linked = text(html)
    .replace(/<(script|style)\b[\s\S]*?(?:<\/\1\s*>|$)/gi, " ")
    .replace(
      /<a\b([^>]*)>([\s\S]*?)(?:<\/a\s*>|(?=<a\b)|$)/gi,
      (_all, attrs: string, inner: string) => {
        const href = attr(attrs, "href");
        const label = stripTags(withImages(inner)).replace(/\s+/g, " ").trim();
        const shown =
          label || attr(attrs, "title") || (HTTP_URL.test(href) ? href : "");
        if (!HTTP_URL.test(href) || shown.includes(href)) return ` ${shown} `;
        return ` ${shown} (${href}) `;
      }
    );
  // 閉じていない最後のタグ（「<b」など）は落とす
  const closed = withImages(linked).replace(/<[^>]*$/, " ");
  return cleanMemoBody(stripTags(closed)).replace(/\s+/g, " ").trim();
}

const lengthOf = (value: string) => Array.from(value).length;

/** 出典の行を本文の上限に収める。収まらなければ、前から残して各行を切らず、残りを「ほか N 件」の 1 行に畳む。 */
function fitSources(
  lines: string[],
  room: number,
  more: (count: number) => string
): string[] {
  const total = lines.reduce((sum, line) => sum + lengthOf(line) + 1, -1);
  if (total <= room) return lines;
  for (let keep = lines.length - 1; keep >= 0; keep--) {
    const folded = [...lines.slice(0, keep), more(lines.length - keep)];
    if (folded.reduce((sum, line) => sum + lengthOf(line) + 1, -1) <= room)
      return folded;
  }
  return [more(lines.length)];
}

/** 場所の 1 件から、メモの入力（題・本文・位置）を作る。位置が経緯度でなければ `MemoError("position")`。 */
export function memoInputFromPlace(
  seed: PlaceMemoSeed,
  options: PlaceMemoOptions = {}
): Required<Pick<MemoInput, "title" | "body" | "lnglat">> {
  if (!seed || !isValidLngLat(seed.lnglat)) throw new MemoError("position");
  const name = plainText(seed.name);
  const detail = plainText(seed.detail);
  const title = cleanMemoTitle(name || detail);
  // 題を補足で代えたときは、本文に同じ補足を重ねない
  const lines = [name ? detail : "", plainText(seed.groupLabel)].filter(
    Boolean
  );
  const sources: string[] = [];
  const seen = new Set<string>();
  for (const raw of seed.attributions ?? []) {
    const plain = attributionText(raw);
    if (plain && !seen.has(plain)) {
      seen.add(plain);
      sources.push(plain);
    }
  }
  const label = text(options.sourceLabel) || "Source:";
  const more = options.moreLabel ?? ((n: number) => `+${n} more`);
  const head = lines.join("\n");
  // 出典を優先して収め、説明の側を削る（出典だけで上限を超えるときは、出典の側を畳む）
  const sourceLines = fitSources(
    sources.map(source => `${label} ${source}`),
    MEMO_BODY_MAX,
    n => `${label} ${more(n)}`
  );
  const tail = sourceLines.join("\n");
  const room = Math.max(0, MEMO_BODY_MAX - lengthOf(tail) - 2);
  const clippedHead = tail ? Array.from(head).slice(0, room).join("") : head;
  const body = cleanMemoBody(
    [clippedHead.trim(), tail].filter(Boolean).join("\n\n")
  );
  return { title, body, lnglat: [seed.lnglat[0], seed.lnglat[1]] };
}

const unit = (n: number) => Math.round(n * 1e7);

/** 位置（小数 7 桁）と題が同じメモ。題が空なら、位置と本文で見る。 */
function findSame(
  store: MemoStore,
  input: { title: string; body: string; lnglat: [number, number] }
): MapMemo | undefined {
  return store
    .list()
    .find(
      memo =>
        memo.title === input.title &&
        (input.title !== "" || memo.body === input.body) &&
        unit(memo.lnglat[0]) === unit(input.lnglat[0]) &&
        unit(memo.lnglat[1]) === unit(input.lnglat[1])
    );
}

/** 場所の 1 件と同じ（位置・題が同じ）メモが既にあれば返す。位置が正しくなければ `MemoError("position")`。 */
export function findPlaceMemo(
  store: MemoStore,
  seed: PlaceMemoSeed,
  options: PlaceMemoOptions = {}
): MapMemo | undefined {
  return findSame(store, memoInputFromPlace(seed, options));
}

/**
 * 場所の 1 件をメモに足す。同じ位置・同じ題のメモがあれば足さず `duplicate` で返す（題が空なら位置と本文で見る）。
 * 上限なら `MemoError("limit")`・題も本文も空なら `MemoError("empty")`・位置が正しくなければ `MemoError("position")`。
 */
export function addPlaceToMemo(
  store: MemoStore,
  seed: PlaceMemoSeed,
  options: PlaceMemoOptions = {}
): PlaceMemoResult {
  const input = memoInputFromPlace(seed, options);
  const same = findSame(store, input);
  if (same) return { status: "duplicate", memo: same };
  return { status: "added", memo: store.add(input) };
}
