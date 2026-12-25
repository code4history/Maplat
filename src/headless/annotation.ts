// 表記レイヤー（地図の上に、翻訳や説明の文字を置くレイヤー）。`@maplat/ui/headless` から公開する。
//
//   - 表記は、アプリの設定ファイルの `annotations` に作り手が書いて配る（利用者が端末で足す地図メモとは別のもの）
//   - 1 つの表記レイヤーは、名前・文字の見え方（色・大きさ）・見える拡大の範囲・表記の並びを持つ
//   - 表記は、経緯度で置く（`lnglat`）か、古地図の座標で置く（`x`・`y`。レイヤーに `mapID` が要る）
//   - 文字（`text`）と補足の説明（`desc`）は、多言語の値（{ja: …, en: …}）で書ける。選び方は pickLocalized と同じ。
//     `text` は地図に置く文字（タグは文字として出る）。`desc` は POI の desc と同じ「洗った HTML」（許可した
//     タグだけが残り、script・イベントの属性・javascript: は働かない。改行は <br> になる）
//   - x・y は有限の数ならそのまま渡す（0 も受ける。画像の外は層 A が描かない）
//   - 設定ファイルの値は信頼できない入力として扱う: 形の合わないものは捨てて理由を warnings に返し、数にも上限を置く
//
// DOM にも <maplat-ui> の内部にも依存しない純粋なロジックだけ（依存の規則は spec/headless-deps.spec.ts）。
// 文字を地図に置く描き方（見た目・重なりの間引き・拡大の範囲・地図ごとの出し分け）は層 A の文字のレイヤー
// （機能名 text-layer）が持つので、ここには置かない。
import type { Localized } from "@maplat/core/common";
import { isValidLngLat } from "./memo";

/** 設定ファイルのキー。 */
export const ANNOTATIONS_KEY = "annotations";
/**
 * 表記レイヤーを層 A の文字のレイヤーとして足すときの id の接頭辞（ページが足した文字のレイヤーと重ならない）。
 * 文字のレイヤーの id は 64 字までなので、接頭辞を付けても収まるよう、設定ファイルの id は ANNOTATION_ID_MAX 字まで。
 */
export const ANNOTATION_LAYER_PREFIX = "maplat-ui-annotation:";
/** レイヤー 1 つの上限・全体の上限・文字の上限。上を超えた分は捨てる。 */
export const ANNOTATION_MAX_LAYERS = 20;
export const ANNOTATION_MAX_ITEMS_PER_LAYER = 1000;
export const ANNOTATION_MAX_ITEMS = 3000;
export const ANNOTATION_TEXT_MAX = 200;
export const ANNOTATION_DESC_MAX = 2000;
/** 表記の文字に置ける行の数（`\n` で区切る）。 */
export const ANNOTATION_MAX_LINES = 4;
/** 補足の説明（desc）に残す行の数（`\n` で区切る。<br> になる）。 */
export const ANNOTATION_DESC_MAX_LINES = 40;
/** 1 行の文字数の上限。超えたら折り返す（折り返した行も含めて ANNOTATION_MAX_RENDER_LINES まで）。 */
export const ANNOTATION_LINE_MAX = 40;
export const ANNOTATION_MAX_RENDER_LINES = 8;
export const ANNOTATION_DEFAULT_COLOR = "#2a2a2a";
export const ANNOTATION_DEFAULT_SIZE = 14;
export const ANNOTATION_SIZE_MIN = 10;
export const ANNOTATION_SIZE_MAX = 32;

/** 表記 1 つ。 */
export interface AnnotationItem {
  /** レイヤーの items の中の位置（0 から。層 A の文字の id になる）。 */
  index: number;
  /** 地図に置く文字（多言語）。 */
  text: Localized;
  /** 押したときに出す補足の説明（多言語。無ければ押しても何も開かない）。 */
  desc?: Localized;
  lnglat?: [number, number];
  /** 古地図の座標（x・y の両方があるとき。レイヤーに mapID が要る）。 */
  x?: number;
  y?: number;
  /** 見える拡大（Web メルカトルの zoom。両端を含む）。レイヤーの範囲に、さらに絞る。 */
  minZoom?: number;
  maxZoom?: number;
}

/** 表記レイヤー 1 つ。 */
export interface AnnotationLayer {
  /** 設定ファイルの中の id（英数字・「_」・「-」）。 */
  id: string;
  /** 層 A の文字のレイヤーとして足すときの id（showTextLayer・hideTextLayer に渡す）。 */
  key: string;
  name?: Localized;
  /** 指すと、その地図を表示しているときだけ出す（x・y で置くときは必須）。 */
  mapID?: string;
  /** 最初は隠すか。 */
  hide: boolean;
  minZoom?: number;
  maxZoom?: number;
  /** 文字の色（#rgb・#rrggbb）。 */
  color: string;
  /** 文字の大きさ（px）。 */
  size: number;
  items: AnnotationItem[];
}

export interface ParsedAnnotations {
  layers: AnnotationLayer[];
  /** 捨てたもの・直したものの理由（開発者への知らせ）。 */
  warnings: string[];
}

/** 設定ファイルの id の長さの上限（接頭辞を付けた id が、層 A の文字のレイヤーの id の上限 64 字に収まる長さ）。 */
export const ANNOTATION_ID_MAX = 64 - ANNOTATION_LAYER_PREFIX.length;
const ID_PATTERN = new RegExp(`^[A-Za-z0-9_-]{1,${ANNOTATION_ID_MAX}}$`);
const COLOR_PATTERN = /^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/i;
const LANG_KEY_PATTERN = /^[A-Za-z]{2,3}(?:-[A-Za-z0-9]{2,8}){0,2}$/;
const MAX_LANGS = 24;
/** 制御文字（改行・タブは残す）。 */
// eslint-disable-next-line no-control-regex
const CONTROL = /[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function finite(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value);
}

/**
 * 文字を整える（制御文字を除き、前後の空白と、行ごとの前後の空白を取り、空の行を落として、上限で切る）。
 * maxLines が 0 のときは改行も 1 つの空白にまとめる（名前など、1 行のもの）。
 */
function cleanText(value: string, max: number, maxLines: number): string {
  const text = value.replace(/\r\n?/g, "\n").replace(CONTROL, "");
  const lines =
    maxLines > 0
      ? text
          .split("\n")
          .map(line => line.trim())
          .filter(line => line !== "")
          .slice(0, maxLines)
      : [text.replace(/\s+/g, " ").trim()];
  return Array.from(lines.join("\n")).slice(0, max).join("");
}

/** 多言語の値を確かめた複製にする（文字列か、言語ごとの文字列。空は undefined）。 */
function cleanLocalized(
  value: unknown,
  max: number,
  maxLines: number
): Localized | undefined {
  if (typeof value === "string") {
    const text = cleanText(value, max, maxLines);
    return text === "" ? undefined : text;
  }
  if (!isRecord(value)) return undefined;
  const out: Record<string, string> = {};
  let count = 0;
  for (const [lang, raw] of Object.entries(value)) {
    if (count >= MAX_LANGS) break;
    if (typeof raw !== "string" || !LANG_KEY_PATTERN.test(lang)) continue;
    const text = cleanText(raw, max, maxLines);
    if (text === "") continue;
    out[lang] = text;
    count++;
  }
  return count === 0 ? undefined : out;
}

function zoomOf(value: unknown): number | undefined {
  return finite(value) && value >= 0 && value <= 30 ? value : undefined;
}

/** 設定ファイルの `annotations`（信頼できない値）を、確かめた表記レイヤーの並びにする。 */
export function parseAnnotations(raw: unknown): ParsedAnnotations {
  const warnings: string[] = [];
  const layers: AnnotationLayer[] = [];
  if (raw === undefined || raw === null) return { layers, warnings };
  if (!Array.isArray(raw)) {
    warnings.push(`${ANNOTATIONS_KEY} must be an array; ignored.`);
    return { layers, warnings };
  }
  const seen = new Set<string>();
  let total = 0;
  let warnedLayers = false;
  raw.forEach((entry, index) => {
    const where = `${ANNOTATIONS_KEY}[${index}]`;
    if (!isRecord(entry)) {
      warnings.push(`${where} is not an object; skipped.`);
      return;
    }
    if (layers.length >= ANNOTATION_MAX_LAYERS) {
      if (!warnedLayers)
        warnings.push(
          `Only the first ${ANNOTATION_MAX_LAYERS} annotation layers are used.`
        );
      warnedLayers = true;
      return;
    }
    const id = entry.id;
    if (typeof id !== "string" || !ID_PATTERN.test(id)) {
      warnings.push(
        `${where}.id must match [A-Za-z0-9_-]{1,${ANNOTATION_ID_MAX}}; skipped.`
      );
      return;
    }
    if (seen.has(id)) {
      warnings.push(`${where}.id "${id}" is duplicated; skipped.`);
      return;
    }
    seen.add(id);
    const mapID =
      typeof entry.mapID === "string" && entry.mapID !== ""
        ? entry.mapID
        : undefined;
    const color =
      typeof entry.color === "string" && COLOR_PATTERN.test(entry.color)
        ? entry.color
        : ANNOTATION_DEFAULT_COLOR;
    if (entry.color !== undefined && color !== entry.color)
      warnings.push(`${where}.color must be #rgb or #rrggbb; default used.`);
    const size = finite(entry.size)
      ? Math.min(
          ANNOTATION_SIZE_MAX,
          Math.max(ANNOTATION_SIZE_MIN, Math.round(entry.size))
        )
      : ANNOTATION_DEFAULT_SIZE;
    let minZoom = zoomOf(entry.minZoom);
    let maxZoom = zoomOf(entry.maxZoom);
    if (minZoom !== undefined && maxZoom !== undefined && minZoom > maxZoom) {
      warnings.push(`${where}: minZoom is above maxZoom; both ignored.`);
      minZoom = undefined;
      maxZoom = undefined;
    }
    const items: AnnotationItem[] = [];
    let warnedItems = false;
    const list = Array.isArray(entry.items) ? entry.items : [];
    if (!Array.isArray(entry.items))
      warnings.push(`${where}.items must be an array.`);
    list.forEach((rawItem, at) => {
      const itemWhere = `${where}.items[${at}]`;
      if (!isRecord(rawItem)) {
        warnings.push(`${itemWhere} is not an object; skipped.`);
        return;
      }
      if (
        items.length >= ANNOTATION_MAX_ITEMS_PER_LAYER ||
        total >= ANNOTATION_MAX_ITEMS
      ) {
        if (!warnedItems)
          warnings.push(
            `${where}: items beyond the limit (${ANNOTATION_MAX_ITEMS_PER_LAYER} per layer, ${ANNOTATION_MAX_ITEMS} in all) are ignored.`
          );
        warnedItems = true;
        return;
      }
      const text = cleanLocalized(
        rawItem.text,
        ANNOTATION_TEXT_MAX,
        ANNOTATION_MAX_LINES
      );
      if (text === undefined) {
        warnings.push(`${itemWhere}.text is empty; skipped.`);
        return;
      }
      const item: AnnotationItem = { index: at, text };
      if (isValidLngLat(rawItem.lnglat)) {
        item.lnglat = [rawItem.lnglat[0], rawItem.lnglat[1]];
      } else if (finite(rawItem.x) && finite(rawItem.y)) {
        if (mapID === undefined) {
          warnings.push(
            `${itemWhere}: x and y need the layer's mapID; skipped.`
          );
          return;
        }
        item.x = rawItem.x;
        item.y = rawItem.y;
      } else {
        warnings.push(`${itemWhere} has no valid lnglat or x and y; skipped.`);
        return;
      }
      const desc = cleanLocalized(
        rawItem.desc,
        ANNOTATION_DESC_MAX,
        ANNOTATION_DESC_MAX_LINES
      );
      if (desc !== undefined) item.desc = desc;
      let lo = zoomOf(rawItem.minZoom);
      let hi = zoomOf(rawItem.maxZoom);
      if (lo !== undefined && hi !== undefined && lo > hi) {
        warnings.push(`${itemWhere}: minZoom is above maxZoom; both ignored.`);
        lo = undefined;
        hi = undefined;
      }
      if (lo !== undefined) item.minZoom = lo;
      if (hi !== undefined) item.maxZoom = hi;
      items.push(item);
      total++;
    });
    const layer: AnnotationLayer = {
      id,
      key: annotationLayerKey(id),
      hide: entry.hide === true,
      color,
      size,
      items
    };
    const name = cleanLocalized(entry.name, 100, 0);
    if (name !== undefined) layer.name = name;
    if (mapID !== undefined) layer.mapID = mapID;
    if (minZoom !== undefined) layer.minZoom = minZoom;
    if (maxZoom !== undefined) layer.maxZoom = maxZoom;
    layers.push(layer);
  });
  return { layers, warnings };
}

/** 設定ファイルの id から、層 A の文字のレイヤーの id へ。 */
export function annotationLayerKey(id: string): string {
  return `${ANNOTATION_LAYER_PREFIX}${id}`;
}

/** 層 A の文字のレイヤーの id から、設定ファイルの id へ（表記のレイヤーでなければ undefined）。 */
export function annotationIdOfKey(key: unknown): string | undefined {
  return typeof key === "string" &&
    key.startsWith(ANNOTATION_LAYER_PREFIX) &&
    key.length > ANNOTATION_LAYER_PREFIX.length
    ? key.slice(ANNOTATION_LAYER_PREFIX.length)
    : undefined;
}

/**
 * 表記の文字を、描く行に分ける（`\n` の行ごとに、ANNOTATION_LINE_MAX 字を超えたら折り返す。空白があれば
 * その後ろで、無ければ字数で切る。折り返しも含めて ANNOTATION_MAX_RENDER_LINES 行まで）。
 */
export function wrapAnnotationText(text: string): string[] {
  const out: string[] = [];
  for (const raw of text.split("\n").slice(0, ANNOTATION_MAX_LINES)) {
    let rest = Array.from(raw);
    if (rest.length === 0) continue;
    while (rest.length > ANNOTATION_LINE_MAX) {
      let cut = ANNOTATION_LINE_MAX;
      const space = rest.slice(0, ANNOTATION_LINE_MAX + 1).lastIndexOf(" ");
      if (space >= ANNOTATION_LINE_MAX / 2) cut = space;
      out.push(rest.slice(0, cut).join("").trim());
      rest = rest.slice(cut);
      while (rest[0] === " ") rest.shift();
    }
    if (rest.length > 0) out.push(rest.join(""));
  }
  return out.slice(0, ANNOTATION_MAX_RENDER_LINES);
}
