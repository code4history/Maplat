// マーカー（POI）の端末内検索。`@maplat/ui/headless` から公開する。
// 渡された POI のレイヤーの中だけを調べる純関数で、通信の口を持たない（外へは何も送らない）。
// このファイルに通信・読み込みの API を書かないことを、spec/headless-poi-search.spec.ts が
// ソースの文字列で確かめる。
// import は @maplat/core/common の型と、同じ階層の lang だけ（headless の依存の規則）。
import type { Localized, MaplatPoi, PoiLayer } from "@maplat/core/common";
import { pickLocalized } from "./lang";

/** マーカーの検索の当たり。 */
export interface PoiSearchHit {
  poi: MaplatPoi;
  layer: PoiLayer;
  /** 今の言語の名前（無ければ ""）。 */
  name: string;
  /** 今の言語の住所（あれば）。 */
  detail?: string;
}

/** 返す件数の上限。 */
export const POI_SEARCH_LIMIT = 50;

/** 照合のための正規化（NFKC・小文字）。 */
function fold(text: string): string {
  return text.normalize("NFKC").toLowerCase();
}

const ENTITIES: Record<string, string> = {
  amp: "&",
  lt: "<",
  gt: ">",
  quot: '"',
  apos: "'",
  nbsp: " ",
  ensp: " ",
  emsp: " ",
  thinsp: " ",
  copy: "\u00a9",
  reg: "\u00ae",
  trade: "\u2122",
  ndash: "\u2013",
  mdash: "\u2014",
  hellip: "\u2026",
  middot: "\u00b7",
  bull: "\u2022",
  deg: "\u00b0",
  lsquo: "\u2018",
  rsquo: "\u2019",
  ldquo: "\u201c",
  rdquo: "\u201d",
  laquo: "\u00ab",
  raquo: "\u00bb"
};

/** 実体参照（名前つき・10 進・16 進）を文字に戻す。1 回だけ戻す（「&amp;lt;」は「&lt;」になる）。 */
export function decodeEntities(text: string): string {
  return text.replace(
    /&(?:#(\d{1,7})|#[xX]([0-9a-fA-F]{1,6})|([a-zA-Z][a-zA-Z0-9]{1,8}));/g,
    (match, dec?: string, hex?: string, name?: string) => {
      if (name !== undefined) return ENTITIES[name] ?? match;
      const code = dec !== undefined ? Number(dec) : parseInt(hex!, 16);
      if (code === 0 || code > 0x10ffff || (code >= 0xd800 && code <= 0xdfff))
        return match;
      const char = String.fromCodePoint(code);
      return code < 0x20 || (code >= 0x7f && code <= 0x9f) ? " " : char;
    }
  );
}

/** 説明の HTML からタグを落とした文字（script・style は中身ごと落とす）。 */
export function stripTags(html: string): string {
  return decodeEntities(
    html
      .replace(/<(script|style)\b[\s\S]*?<\/\1\s*>/gi, " ")
      .replace(/<[^>]*>/g, " ")
  );
}

function localized(value: unknown, lang: string): string {
  if (value == null) return "";
  if (typeof value !== "string" && typeof value !== "object") return "";
  return pickLocalized(value as Localized, lang) ?? "";
}

/**
 * マーカーを端末の中だけで検索する。
 * - 対象: 渡したレイヤーの全部（非表示のレイヤーも含む）の POI の、今の言語の名前・住所・説明
 *   （説明はタグを落とした文字）。言語の選び方は `pickLocalized`（完全一致 → en → 最初の非空）
 * - 照合: 入力と対象を NFKC にそろえて小文字にし、入力を空白で語に分ける。全部の語が、名前・住所・説明の
 *   どれかに含まれる POI を当たりとする
 * - 並び: 名前に当たったもの → 住所 → 説明。同じ中はレイヤーの順・POI の順。上限は 50 件
 * 入力が空（空白だけ）なら空の配列を返す。
 */
export function searchPois(
  layers: readonly PoiLayer[] | null | undefined,
  text: string,
  lang: string
): PoiSearchHit[] {
  const terms = fold(typeof text === "string" ? text : "")
    .split(/\s+/)
    .filter(Boolean);
  if (terms.length === 0) return [];
  const ranked: PoiSearchHit[][] = [[], [], []];
  for (const layer of layers ?? []) {
    if (!layer || !Array.isArray(layer.pois)) continue;
    for (const poi of layer.pois) {
      if (!poi) continue;
      const name = localized(poi.name, lang);
      const address = localized(poi.address, lang);
      const desc = stripTags(localized(poi.desc, lang));
      const fields = [fold(name), fold(address), fold(desc)];
      if (!terms.every(term => fields.some(field => field.includes(term))))
        continue;
      const rank = fields.findIndex(field =>
        terms.some(term => field.includes(term))
      );
      const hit: PoiSearchHit = { poi, layer, name };
      if (address) hit.detail = address;
      ranked[rank].push(hit);
    }
  }
  return ranked.flat().slice(0, POI_SEARCH_LIMIT);
}
