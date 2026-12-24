// 表記レイヤー（地図の上に、翻訳や説明の文字を置くレイヤー）。`@maplat/ui/headless` から公開する。
//
//   - 表記は、アプリの設定ファイルの `annotations` に作り手が書いて配る（利用者が端末で足す地図メモとは別のもの）
//   - 1 つの表記レイヤーは、名前・文字の見え方（色・大きさ）・見える拡大の範囲・表記の並びを持つ
//   - 表記は、経緯度で置く（`lnglat`）か、古地図の座標で置く（`x`・`y`。レイヤーに `mapID` が要る）
//   - 文字（`text`）と補足の説明（`desc`）は、多言語の値（{ja: …, en: …}）で書ける。選び方は pickLocalized と同じ。
//     `text` は地図に置く文字（タグは文字として出る）。`desc` は POI の desc と同じ「洗った HTML」（許可した
//     タグだけが残り、script・イベントの属性・javascript: は働かない。改行は <br> になる）
//   - x・y は正の数だけ受ける（0 以下は捨てて知らせる。Core の判定 `data.x && data.y` が 0 を「無い」と
//     扱うため。MaplatCore#240 が直るまで）
//   - 設定ファイルの値は信頼できない入力として扱う: 形の合わないものは捨てて理由を warnings に返し、数にも上限を置く
//
// DOM にも <maplat-ui> の内部にも依存しない純粋なロジックだけ（依存の規則は spec/headless-deps.spec.ts）。
// 文字を地図に置く描き方（SVG の画像にして POI として渡す）は、DOM に触れない形でここに置く。
import type { Localized } from "@maplat/core/common";
import { isValidLngLat } from "./memo";

/** 設定ファイルのキー。 */
export const ANNOTATIONS_KEY = "annotations";
/** 表記レイヤーを層 A の POI レイヤーとして足すときの id の接頭辞（ページのマーカーのレイヤーと重ならない）。 */
export const ANNOTATION_LAYER_PREFIX = "maplat-ui-annotation:";
/** レイヤー 1 つの上限・全体の上限・文字の上限。上を超えた分は捨てる（件数は、地図が起動までに描ける数を実測して決めた）。 */
export const ANNOTATION_MAX_LAYERS = 20;
export const ANNOTATION_MAX_ITEMS_PER_LAYER = 200;
export const ANNOTATION_MAX_ITEMS = 300;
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
  /** レイヤーの items の中の位置（0 から。地図に置く POI の id になる）。 */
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
  /** 層 A の POI レイヤーとして足すときの id（showPoiLayer・hidePoiLayer に渡す）。 */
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

const ID_PATTERN = /^[A-Za-z0-9_-]{1,64}$/;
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
      warnings.push(`${where}.id must match [A-Za-z0-9_-]{1,64}; skipped.`);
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
        // Core は x・y を `data.x && data.y` で判定し、0 を「無い」と扱って例外にする（MaplatCore#240）
        if (rawItem.x <= 0 || rawItem.y <= 0) {
          warnings.push(
            `${itemWhere}: x and y must be positive numbers (0 or less is not supported yet); skipped.`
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

/** 設定ファイルの id から、層 A の POI レイヤーの id へ。 */
export function annotationLayerKey(id: string): string {
  return `${ANNOTATION_LAYER_PREFIX}${id}`;
}

/** 層 A の POI レイヤーの id（または POI の namespaceID）が、表記レイヤーのものか。 */
export function isAnnotationKey(key: unknown): key is string {
  return typeof key === "string" && key.startsWith(ANNOTATION_LAYER_PREFIX);
}

/** 拡大の範囲に入っているか（範囲を持たない側は縛らない。拡大が分からないときは縛らない）。 */
export function inZoomRange(
  zoom: number | undefined,
  minZoom?: number,
  maxZoom?: number
): boolean {
  if (zoom === undefined || !Number.isFinite(zoom)) return true;
  if (minZoom !== undefined && zoom < minZoom) return false;
  if (maxZoom !== undefined && zoom > maxZoom) return false;
  return true;
}

export interface AnnotationContext {
  /** 今表示している地図の id（無ければ null）。 */
  mapId?: string | null;
  /** 今の拡大（Web メルカトルの zoom。分からなければ undefined）。 */
  zoom?: number;
}

export interface AnnotationSelection {
  layer: AnnotationLayer;
  items: AnnotationItem[];
}

/** 今の地図・拡大で見えるべき表記（1 つも無いレイヤーは含めない）。 */
export function selectAnnotations(
  layers: readonly AnnotationLayer[],
  context: AnnotationContext
): AnnotationSelection[] {
  const out: AnnotationSelection[] = [];
  for (const layer of layers) {
    if (layer.mapID !== undefined && layer.mapID !== context.mapId) continue;
    if (!inZoomRange(context.zoom, layer.minZoom, layer.maxZoom)) continue;
    const items = layer.items.filter(item =>
      inZoomRange(context.zoom, item.minZoom, item.maxZoom)
    );
    if (items.length > 0) out.push({ layer, items });
  }
  return out;
}

// ---- 地図に置く画像（文字の画像）----

/** 文字の幅を返す関数（ブラウザでは canvas の measureText を渡せる）。 */
export type MeasureText = (text: string, sizePx: number) => number;

/** 幅を測れないときの見積もり（全角・かなは 1em、半角は 0.6em）。 */
export const estimateTextWidth: MeasureText = (text, sizePx) => {
  let width = 0;
  for (const ch of text) {
    const code = ch.codePointAt(0)!;
    const wide =
      (code >= 0x1100 && code <= 0x115f) ||
      (code >= 0x2e80 && code <= 0xa4cf) ||
      (code >= 0xac00 && code <= 0xd7a3) ||
      (code >= 0xf900 && code <= 0xfaff) ||
      (code >= 0xfe30 && code <= 0xfe6f) ||
      (code >= 0xff00 && code <= 0xff60) ||
      (code >= 0xffe0 && code <= 0xffe6) ||
      (code >= 0x20000 && code <= 0x3ffff);
    width += (wide ? 1 : 0.6) * sizePx;
  }
  return width;
};

export interface AnnotationIconOptions {
  color: string;
  size: number;
  /** 選ばれているときの見え方（文字の縁を黄色にする）。 */
  selected?: boolean;
  /** アプリの今の言語（SVG の lang になり、書体の並びを言語に合わせる。無ければ日本語の並び）。 */
  lang?: string;
  measure?: MeasureText;
}

export interface AnnotationIcon {
  /** `data:image/svg+xml,…`（外へ取りに行かない）。下端の中央が地点。 */
  url: string;
  width: number;
  height: number;
}

/** 日本語の文字の画像と、幅の測定に使う書体の並び（言語が分からないときの並びでもある）。 */
export const ANNOTATION_FONT_STACK =
  "'Hiragino Sans','Hiragino Kaku Gothic ProN','Noto Sans CJK JP','Yu Gothic','Meiryo',sans-serif";

const FONT_STACKS = {
  ja: ANNOTATION_FONT_STACK,
  // 簡体字・繁体字・ハングルは、日本の字形にならないよう、その言語の書体を先に置く
  "zh-hans":
    "'PingFang SC','Hiragino Sans GB','Noto Sans CJK SC','Source Han Sans SC','Microsoft YaHei','SimHei',sans-serif",
  "zh-hant":
    "'PingFang TC','Noto Sans CJK TC','Source Han Sans TC','Microsoft JhengHei',sans-serif",
  ko: "'Apple SD Gothic Neo','Noto Sans CJK KR','Source Han Sans K','Malgun Gothic',sans-serif",
  // 欧文・その他は、システムの書体を先にし、漢字が混ざったときだけ日本語の書体へ落とす
  other:
    "system-ui,'Helvetica Neue','Segoe UI','Noto Sans',Arial,'Hiragino Sans','Noto Sans CJK JP','Yu Gothic','Meiryo',sans-serif"
} as const;

/** 言語（BCP 47 の簡単な形）から、文字の画像の書体の並びを選ぶ。 */
export function annotationFontStack(lang?: string): string {
  const tag = (lang ?? "").toLowerCase();
  if (tag === "" || tag === "ja" || tag.startsWith("ja-"))
    return FONT_STACKS.ja;
  if (tag === "ko" || tag.startsWith("ko-")) return FONT_STACKS.ko;
  if (tag === "zh" || tag.startsWith("zh-")) {
    return /^zh-(?:hant|tw|hk|mo)\b/.test(tag)
      ? FONT_STACKS["zh-hant"]
      : FONT_STACKS["zh-hans"];
  }
  return FONT_STACKS.other;
}

function xmlEscape(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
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

/**
 * 表記の文字（`\n` で行に分ける。長い行は折り返す）を、地図に置く SVG の画像にする。文字の縁は白（古地図の上でも
 * 読める）で、下端の中央に小さな点（地点）を付ける。層 A はマーカーの画像を、下端の中央が地点に合うように置く。
 */
export function buildAnnotationIcon(
  text: string,
  options: AnnotationIconOptions
): AnnotationIcon {
  const measure = options.measure ?? estimateTextWidth;
  const size = options.size;
  const lines = wrapAnnotationText(text);
  if (lines.length === 0) lines.push("");
  const lineHeight = Math.round(size * 1.3);
  const pad = 5;
  // 上下の余白を広めに取り、指で押せる高さ（下地が 30px 前後）にする
  const padY = 7;
  const widest = Math.max(
    ...lines.map(line => {
      const width = measure(line, size);
      return Number.isFinite(width) && width > 0
        ? width
        : estimateTextWidth(line, size);
    })
  );
  const width = Math.ceil(widest) + pad * 2;
  const dot = 10;
  const height = lines.length * lineHeight + padY * 2 + dot;
  const halo = options.selected ? "#ffd54a" : "#ffffff";
  const haloWidth = options.selected ? 5 : 3.5;
  const color = COLOR_PATTERN.test(options.color)
    ? options.color
    : ANNOTATION_DEFAULT_COLOR;
  const lang =
    options.lang !== undefined && LANG_KEY_PATTERN.test(options.lang)
      ? options.lang
      : undefined;
  const texts = lines
    .map((line, i) => {
      const y = padY + i * lineHeight + Math.round(size * 1.05);
      return `<text x="${width / 2}" y="${y}" text-anchor="middle">${xmlEscape(line)}</text>`;
    })
    .join("");
  // 文字の後ろに半透明の下地を敷く（古地図の上で読みやすく、地図の当たり判定が文字の隙間でも効く。
  // 層 A の当たり判定は、画像の透明でない画素に当たったときだけ効く）
  const plate = `<rect x="0.5" y="0.5" width="${width - 1}" height="${height - dot - 1}" rx="4" fill="${options.selected ? "#fff2c2" : "#ffffff"}" fill-opacity="0.55"/>`;
  const body = [
    plate,
    `<g font-family="${annotationFontStack(lang)}" font-size="${size}" font-weight="600" stroke-linejoin="round">`,
    `<g fill="${halo}" stroke="${halo}" stroke-width="${haloWidth}">${texts}</g>`,
    `<g fill="${color}">${texts}</g></g>`,
    `<circle cx="${width / 2}" cy="${height - 4}" r="3" fill="${color}" stroke="${halo}" stroke-width="1.5"/>`
  ].join("");
  const langAttrs =
    lang === undefined ? "" : ` lang="${lang}" xml:lang="${lang}"`;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg"${langAttrs} width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">${body}</svg>`;
  return {
    url: `data:image/svg+xml,${encodeURIComponent(svg)}`,
    width,
    height
  };
}
