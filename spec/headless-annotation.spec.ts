// `@maplat/ui/headless` の表記レイヤー（src/headless/annotation.ts）の単体テスト。
// 設定ファイルの `annotations`（信頼できない値）の検査、長い行の折り返し、通信の口が無いこと、公開の入口に
// 描き方の代用（文字の画像・書体の並び・見える表記の選び方）が無いことを確かめる。見本の名前は架空。
import { describe, it, expect } from "vitest";
import { readFileSync } from "fs";
import { resolve } from "path";
import {
  ANNOTATION_DEFAULT_COLOR,
  ANNOTATION_DEFAULT_SIZE,
  ANNOTATION_MAX_ITEMS,
  ANNOTATION_MAX_ITEMS_PER_LAYER,
  ANNOTATION_MAX_LAYERS,
  ANNOTATION_TEXT_MAX,
  parseAnnotations
} from "../src/headless";
import * as publicApi from "../src/headless";
import {
  ANNOTATION_LAYER_PREFIX,
  ANNOTATION_LINE_MAX,
  ANNOTATION_ID_MAX,
  ANNOTATION_MAX_RENDER_LINES,
  annotationIdOfKey,
  annotationLayerKey,
  wrapAnnotationText
} from "../src/headless/annotation";

const layer = (extra: Record<string, unknown> = {}) => ({
  id: "tr",
  name: { ja: "翻訳", en: "Translations" },
  items: [
    { text: { ja: "見本城跡", en: "Sample Castle" }, lnglat: [139.5, 36.2] }
  ],
  ...extra
});

describe("parseAnnotations", () => {
  it("設定が無ければ空（何もしない）", () => {
    expect(parseAnnotations(undefined)).toEqual({ layers: [], warnings: [] });
    expect(parseAnnotations(null)).toEqual({ layers: [], warnings: [] });
  });

  it("配列でなければ捨てて理由を返す", () => {
    const { layers, warnings } = parseAnnotations({ id: "x" });
    expect(layers).toEqual([]);
    expect(warnings[0]).toContain("array");
  });

  it("正しい表記レイヤーを読む（既定の色・大きさ・表示）", () => {
    const { layers, warnings } = parseAnnotations([layer()]);
    expect(warnings).toEqual([]);
    expect(layers).toHaveLength(1);
    const [l] = layers;
    expect(l.id).toBe("tr");
    expect(l.key).toBe(`${ANNOTATION_LAYER_PREFIX}tr`);
    expect(l.key).toBe(annotationLayerKey("tr"));
    expect(l.name).toEqual({ ja: "翻訳", en: "Translations" });
    expect(l.hide).toBe(false);
    expect(l.color).toBe(ANNOTATION_DEFAULT_COLOR);
    expect(l.size).toBe(ANNOTATION_DEFAULT_SIZE);
    expect(l.items[0]).toMatchObject({
      index: 0,
      text: { ja: "見本城跡", en: "Sample Castle" },
      lnglat: [139.5, 36.2]
    });
  });

  it("id が不正・重複のレイヤーは捨てる", () => {
    const { layers, warnings } = parseAnnotations([
      layer({ id: "a b" }),
      layer({ id: "../x" }),
      layer({ id: "ok" }),
      layer({ id: "ok" }),
      "文字列"
    ]);
    expect(layers.map(l => l.id)).toEqual(["ok"]);
    expect(warnings.length).toBe(4);
  });

  it("色は #rgb・#rrggbb だけ（それ以外は既定）、大きさは範囲に収める", () => {
    const a = parseAnnotations([
      layer({ id: "a", color: "red", size: 99 }),
      layer({ id: "b", color: "#abc", size: 3 }),
      layer({ id: "c", color: "url(javascript:x)" })
    ]);
    expect(a.layers[0]).toMatchObject({
      color: ANNOTATION_DEFAULT_COLOR,
      size: 32
    });
    expect(a.layers[1]).toMatchObject({ color: "#abc", size: 10 });
    expect(a.layers[2].color).toBe(ANNOTATION_DEFAULT_COLOR);
    expect(a.warnings.length).toBe(2);
  });

  it("経緯度が範囲外・x と y の片方だけ・文字が空の表記は捨てる", () => {
    const { layers, warnings } = parseAnnotations([
      layer({
        items: [
          { text: "A", lnglat: [200, 0] },
          { text: "B", x: 10 },
          { text: "  ", lnglat: [139, 36] },
          { text: { ja: "", en: "" }, lnglat: [139, 36] },
          { text: "ok", lnglat: [139, 36] },
          null
        ]
      })
    ]);
    expect(layers[0].items.map(i => i.text)).toEqual(["ok"]);
    expect(warnings.length).toBe(5);
  });

  it("x と y で置くには、レイヤーの mapID が要る", () => {
    const without = parseAnnotations([
      layer({ items: [{ text: "古地図の上", x: 100, y: 200 }] })
    ]);
    expect(without.layers[0].items).toEqual([]);
    const withMap = parseAnnotations([
      layer({ mapID: "old1", items: [{ text: "古地図の上", x: 100, y: 200 }] })
    ]);
    expect(withMap.layers[0].mapID).toBe("old1");
    expect(withMap.layers[0].items[0]).toMatchObject({ x: 100, y: 200 });
    expect(withMap.layers[0].items[0].lnglat).toBeUndefined();
  });

  it("多言語の値を整える（制御文字・空の言語・不正な言語キーを除き、行の数と文字数に上限）", () => {
    const { layers } = parseAnnotations([
      layer({
        items: [
          {
            text: {
              ja: "一\u0000行目\n\n二行目\n三\n四\n五\n六",
              en: "",
              "<b>": "x",
              fr: " Château "
            },
            lnglat: [139, 36]
          },
          { text: "あ".repeat(ANNOTATION_TEXT_MAX + 50), lnglat: [139, 36] }
        ]
      })
    ]);
    const [first, second] = layers[0].items;
    expect(first.text).toEqual({ ja: "一行目\n二行目\n三\n四", fr: "Château" });
    expect(Array.from(second.text as string)).toHaveLength(ANNOTATION_TEXT_MAX);
  });

  it("説明（desc）は改行を残す（HTML への洗いは描くとき）。無ければ持たない", () => {
    const { layers } = parseAnnotations([
      layer({
        items: [
          { text: "a", lnglat: [139, 36], desc: "一行目\n\n二行目\r\n三行目" },
          { text: "b", lnglat: [139, 36] },
          {
            text: "c",
            lnglat: [139, 36],
            desc: "<b>太字</b><script>alert(1)</script>"
          }
        ]
      })
    ]);
    expect(layers[0].items[0].desc).toBe("一行目\n二行目\n三行目");
    expect(layers[0].items[1].desc).toBeUndefined();
    // タグはここでは消さない（POI の desc と同じく、描くときに洗った HTML にする）
    expect(layers[0].items[2].desc).toContain("<b>太字</b>");
  });

  it("x・y は有限の数ならそのまま受ける（0 は画像の端。画像の外は層 A が描かない）", () => {
    const { layers, warnings } = parseAnnotations([
      layer({
        mapID: "old1",
        items: [
          { text: "ok", x: 1, y: 2 },
          { text: "x0", x: 0, y: 5 },
          { text: "y0", x: 5, y: 0 },
          { text: "both", x: 0, y: 0 },
          { text: "負", x: -3, y: -0.1 },
          { text: "lnglat 優先", lnglat: [139, 36], x: 0, y: 0 },
          { text: "NaN", x: Number.NaN, y: 0 }
        ]
      })
    ]);
    expect(layers[0].items.map(i => i.text)).toEqual([
      "ok",
      "x0",
      "y0",
      "both",
      "負",
      "lnglat 優先"
    ]);
    expect(layers[0].items[3]).toMatchObject({ x: 0, y: 0 });
    expect(layers[0].items[4]).toMatchObject({ x: -3, y: -0.1 });
    expect(warnings).toHaveLength(1);
    expect(warnings[0]).toContain("no valid lnglat");
  });

  it("拡大の範囲: 範囲外の値は捨て、min が max より大きければ両方捨てる", () => {
    const { layers, warnings } = parseAnnotations([
      layer({
        minZoom: 18,
        maxZoom: 15,
        items: [{ text: "a", lnglat: [139, 36], minZoom: -3, maxZoom: 99 }]
      }),
      layer({ id: "ok", minZoom: 15, maxZoom: 18 })
    ]);
    expect(layers[0].minZoom).toBeUndefined();
    expect(layers[0].maxZoom).toBeUndefined();
    expect(layers[0].items[0].minZoom).toBeUndefined();
    expect(layers[0].items[0].maxZoom).toBeUndefined();
    expect(layers[1]).toMatchObject({ minZoom: 15, maxZoom: 18 });
    expect(warnings.length).toBe(1);
  });

  it("hide: true は最初に隠す", () => {
    expect(parseAnnotations([layer({ hide: true })]).layers[0].hide).toBe(true);
    expect(parseAnnotations([layer({ hide: "yes" })]).layers[0].hide).toBe(
      false
    );
  });

  it("レイヤー・表記の数に上限を置く", () => {
    const many = Array.from({ length: ANNOTATION_MAX_LAYERS + 5 }, (_, i) =>
      layer({ id: `l${i}` })
    );
    const a = parseAnnotations(many);
    expect(a.layers).toHaveLength(ANNOTATION_MAX_LAYERS);
    expect(a.warnings).toHaveLength(1);
    const items = Array.from(
      { length: ANNOTATION_MAX_ITEMS_PER_LAYER + 10 },
      (_, i) => ({
        text: `t${i}`,
        lnglat: [139, 36]
      })
    );
    const b = parseAnnotations([layer({ items })]);
    expect(b.layers[0].items).toHaveLength(ANNOTATION_MAX_ITEMS_PER_LAYER);
    expect(b.warnings).toHaveLength(1);
  });

  it("全体の上限も効く（レイヤーをまたいで数える）", () => {
    const layers = Array.from({ length: 3 }, (_, l) =>
      layer({
        id: `l${l}`,
        items: Array.from(
          { length: ANNOTATION_MAX_ITEMS_PER_LAYER },
          (_, i) => ({
            text: `t${l}-${i}`,
            lnglat: [139, 36]
          })
        )
      })
    );
    const parsed = parseAnnotations(layers);
    const total = parsed.layers.reduce((n, l) => n + l.items.length, 0);
    expect(total).toBe(
      Math.min(ANNOTATION_MAX_ITEMS, 3 * ANNOTATION_MAX_ITEMS_PER_LAYER)
    );
    expect(ANNOTATION_MAX_ITEMS).toBe(3000);
    expect(ANNOTATION_MAX_ITEMS_PER_LAYER).toBe(1000);
  });

  it("id は、予約の接頭辞を付けても層 A の文字のレイヤーの id の上限（64 字）に収まる長さまで", () => {
    expect(
      annotationLayerKey("a".repeat(ANNOTATION_ID_MAX)).length
    ).toBeLessThanOrEqual(64);
    const { layers, warnings } = parseAnnotations([
      layer({ id: "a".repeat(ANNOTATION_ID_MAX) }),
      layer({ id: "b".repeat(ANNOTATION_ID_MAX + 1) })
    ]);
    expect(layers.map(l => l.id)).toEqual(["a".repeat(ANNOTATION_ID_MAX)]);
    expect(layers[0].key).toBe(
      annotationLayerKey("a".repeat(ANNOTATION_ID_MAX))
    );
    expect(warnings).toHaveLength(1);
  });
});

describe("annotationIdOfKey", () => {
  it("接頭辞を除いた設定ファイルの id を返す（表記のものでなければ undefined）", () => {
    expect(annotationIdOfKey(annotationLayerKey("a"))).toBe("a");
    expect(annotationIdOfKey(ANNOTATION_LAYER_PREFIX)).toBeUndefined();
    expect(annotationIdOfKey("maplat-ui-memo")).toBeUndefined();
    expect(annotationIdOfKey(undefined)).toBeUndefined();
  });
});

describe("wrapAnnotationText（長い行の折り返し）", () => {
  it("1 行が長いときは折り返す（空白があればその後ろで。字数の上限は 1 行 40 字）", () => {
    const long = "あ".repeat(ANNOTATION_LINE_MAX + 5);
    expect(wrapAnnotationText(long)).toEqual([
      "あ".repeat(ANNOTATION_LINE_MAX),
      "あ".repeat(5)
    ]);
    const words = `${"abcdefgh ".repeat(5)}tail`;
    const lines = wrapAnnotationText(words);
    expect(lines.length).toBeGreaterThan(1);
    for (const line of lines)
      expect(Array.from(line).length).toBeLessThanOrEqual(ANNOTATION_LINE_MAX);
    expect(lines.join(" ").replace(/\s+/g, " ")).toBe(words.trim());
    // 描く行の数にも上限がある
    expect(
      wrapAnnotationText("い".repeat(ANNOTATION_LINE_MAX * 20))
    ).toHaveLength(ANNOTATION_MAX_RENDER_LINES);
  });
});

describe("外へ出さない", () => {
  it("ソースに通信・読み込みの口を書かない", () => {
    for (const file of [
      "src/headless/annotation.ts",
      "src/element/annotation.ts"
    ]) {
      const src = readFileSync(resolve(__dirname, "..", file), "utf-8")
        .replace(/\/\*[\s\S]*?\*\//g, "")
        .replace(/^\s*\/\/.*$/gm, "");
      for (const word of [
        "fetch(",
        "XMLHttpRequest",
        "WebSocket",
        "sendBeacon",
        "import(",
        "localStorage",
        "https://"
      ])
        expect(src, `${file}: ${word}`).not.toContain(word);
    }
  });
});

describe("公開の入口（@maplat/ui/headless）", () => {
  it("描き方の代用（文字の画像・書体の並び・見える表記の選び方・予約のレイヤーの id）は公開しない", () => {
    const names = Object.keys(publicApi);
    for (const name of [
      "ANNOTATION_FONT_STACK",
      "ANNOTATION_LAYER_PREFIX",
      "ANNOTATION_LINE_MAX",
      "ANNOTATION_MAX_RENDER_LINES",
      "annotationFontStack",
      "annotationLayerKey",
      "annotationIdOfKey",
      "buildAnnotationIcon",
      "estimateTextWidth",
      "isAnnotationKey",
      "inZoomRange",
      "selectAnnotations",
      "wrapAnnotationText"
    ])
      expect(names).not.toContain(name);
    expect(names).toContain("parseAnnotations");
    expect(names).toContain("ANNOTATION_ID_MAX");
  });
});
