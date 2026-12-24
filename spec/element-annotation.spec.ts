// @vitest-environment jsdom
// <maplat-ui> の表記レイヤー（設定ファイルの annotations・src/element/annotation.ts）の単体テスト。
// @maplat/core/conformance の模擬の層 A の上で、表記が地図に足されること・言語で文字が替わること・
// POI のレイヤーと独立に切り替わること・拡大と地図で見える表記が替わること・表記の無いアプリで何も変わらないこと、
// マーカーの一覧に並ぶこと、押したときの扱いを確かめる。見本の名前は架空。
import { describe, it, expect, afterEach, beforeEach, vi } from "vitest";
import { defineMockMaplatApp } from "@maplat/core/conformance";
import { MAPLAT_UI_TAG } from "@maplat/core/common";
import { defineMaplatUi, type MaplatUiElement } from "../src/element";
import { ANNOTATION_LAYER_PREFIX } from "../src/headless";

defineMockMaplatApp();
defineMaplatUi();

/* eslint-disable @typescript-eslint/no-explicit-any */

const TR = `${ANNOTATION_LAYER_PREFIX}translation`;
const GUIDE = `${ANNOTATION_LAYER_PREFIX}guide`;

const BASE = {
  appName: "Test App",
  lang: "ja",
  homePosition: [139.7, 35.7],
  defaultZoom: 14,
  startFrom: "old1",
  sources: [
    { mapID: "osm", label: "OSM", isBasemap: true },
    { mapID: "old1", label: "Old map 1", isOldMap: true },
    { mapID: "old2", label: "Old map 2", isOldMap: true }
  ],
  pois: [
    { id: "p1", namespaceID: "main#p1", lnglat: [139.71, 35.71], name: "Shop" }
  ]
};

const ANNOTATIONS = [
  {
    id: "translation",
    name: { ja: "地名の翻訳", en: "Place name translations" },
    color: "#7a1f1f",
    items: [
      {
        text: { ja: "見本城跡", en: "Sample Castle Ruins" },
        lnglat: [139.701, 35.701],
        desc: { ja: "架空の城跡です。", en: "A fictional castle site." }
      },
      {
        text: { ja: "見本神社", en: "Sample Shrine" },
        lnglat: [139.702, 35.702]
      }
    ]
  },
  {
    id: "guide",
    name: { ja: "案内", en: "Guides" },
    minZoom: 16,
    items: [{ text: "見本橋", lnglat: [139.703, 35.703] }]
  }
];

type Ui = MaplatUiElement & HTMLElement;

const app = (ui: Ui) => ui.app as any;
const shadow = (ui: Ui) => ui.shadowRoot!;
const part = (ui: Ui, name: string) =>
  shadow(ui).querySelector(`[part~="${name}"]`) as HTMLElement;
const wait = (ms = 10) => new Promise(r => setTimeout(r, ms));

async function mountUi(
  setting: Record<string, unknown> = { ...BASE, annotations: ANNOTATIONS },
  attrs: Record<string, string> = { "enable-marker-list": "" }
): Promise<Ui> {
  const ui = document.createElement(MAPLAT_UI_TAG) as Ui;
  ui.setting = structuredClone(setting);
  for (const [k, v] of Object.entries(attrs)) ui.setAttribute(k, v);
  document.body.appendChild(ui);
  await ui.ready;
  return ui;
}

const decode = (url: string) =>
  decodeURIComponent(url.replace("data:image/svg+xml,", ""));
const names = (ui: Ui, key: string) =>
  (app(ui).getPoiLayer(key)?.pois ?? []).map((p: any) => p.id);

beforeEach(() => {
  history.replaceState(null, "", "http://localhost:3000/");
  localStorage.clear();
});
afterEach(() => {
  document.body.replaceChildren();
  vi.restoreAllMocks();
});

describe("表記が出る", () => {
  it("設定ファイルの annotations が、層 A の POI レイヤー（予約の id）として足される", async () => {
    const ui = await mountUi();
    const layer = app(ui).getPoiLayer(TR);
    expect(layer).toBeDefined();
    expect(layer.pois).toHaveLength(2);
    expect(layer.name).toEqual({
      ja: "地名の翻訳",
      en: "Place name translations"
    });
    // 文字は、その言語の文字の画像（SVG）として持つ
    expect(decode(layer.pois[0].icon)).toContain("見本城跡");
    expect(decode(layer.pois[0].icon)).not.toContain("Sample Castle Ruins");
    expect(layer.pois[0].lnglat).toEqual([139.701, 35.701]);
    // 拡大の範囲（minZoom 16）の外（既定の拡大は 14）では出さない
    expect(app(ui).getPoiLayer(GUIDE)).toBeUndefined();
  });

  it("ページのマーカー（POI）のレイヤーには手を付けない", async () => {
    const ui = await mountUi();
    const main = app(ui).getPoiLayer("main");
    expect(main.pois).toHaveLength(1);
    expect(main.pois[0].name).toBe("Shop");
    expect(main.hide).toBeFalsy();
  });

  it("annotations の無いアプリでは、何も足さず、何も変えない", async () => {
    const ui = await mountUi({ ...BASE });
    const layers = app(ui).listPoiLayers(false, true);
    expect(layers.map((l: any) => l.namespaceID ?? l.id)).toEqual(["main"]);
    expect(
      layers.some((l: any) =>
        String(l.namespaceID ?? l.id).startsWith(ANNOTATION_LAYER_PREFIX)
      )
    ).toBe(false);
  });

  it("形の合わない設定は、捨てて 1 回だけ知らせる（アプリは止まらない）", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    const ui = await mountUi({
      ...BASE,
      annotations: [
        { id: "bad id", items: [] },
        { id: "ok", items: [{ text: "あ", lnglat: [139.7, 35.7] }] },
        { id: "ok2", items: [{ text: "x", lnglat: [999, 0] }] }
      ]
    });
    expect(names(ui, `${ANNOTATION_LAYER_PREFIX}ok`)).toHaveLength(1);
    // 表記が 1 つも残らないレイヤーは足さない
    expect(
      app(ui).getPoiLayer(`${ANNOTATION_LAYER_PREFIX}ok2`)
    ).toBeUndefined();
    const messages = warn.mock.calls.map(c => String(c[0]));
    expect(messages.some(m => m.includes("annotations[0].id"))).toBe(true);
    expect(messages.some(m => m.includes("annotations[2].items[0]"))).toBe(
      true
    );
  });
});

describe("言語で文字が替わる", () => {
  it("lang を替えると、文字の画像を作り直す（無い言語は en → 最初の言語）", async () => {
    const ui = await mountUi();
    expect(decode(app(ui).getPoiLayer(TR).pois[0].icon)).toContain("見本城跡");
    ui.setAttribute("lang", "en");
    await wait(60);
    const pois = app(ui).getPoiLayer(TR).pois;
    expect(decode(pois[0].icon)).toContain("Sample Castle Ruins");
    expect(decode(pois[1].icon)).toContain("Sample Shrine");
    // 対応する言語が無ければ en に落ちる
    ui.setAttribute("lang", "de");
    await wait(60);
    expect(decode(app(ui).getPoiLayer(TR).pois[0].icon)).toContain(
      "Sample Castle Ruins"
    );
  });

  it("文字を持たない言語だけの表記は、最初にある言語の文字で出る", async () => {
    const ui = await mountUi({
      ...BASE,
      annotations: [
        {
          id: "only-ja",
          items: [{ text: { ja: "日本語だけ" }, lnglat: [139.7, 35.7] }]
        }
      ]
    });
    ui.setAttribute("lang", "fr");
    await wait(60);
    const layer = app(ui).getPoiLayer(`${ANNOTATION_LAYER_PREFIX}only-ja`);
    expect(decode(layer.pois[0].icon)).toContain("日本語だけ");
    // 名前の無いレイヤーは、アプリの言語の「表記」の名前になる
    expect(layer.name).toBe("Libellés");
  });
});

describe("POI のレイヤーと独立に切り替わる", () => {
  it("表記のレイヤーを隠しても POI は出たまま・POI のレイヤーを隠しても表記は出たまま", async () => {
    const ui = await mountUi();
    app(ui).hidePoiLayer(TR);
    expect(app(ui).getPoiLayer(TR).hide).toBe(true);
    expect(app(ui).getPoiLayer("main").hide).toBeFalsy();
    app(ui).showPoiLayer(TR);
    app(ui).hidePoiLayer("main");
    expect(app(ui).getPoiLayer(TR).hide).toBeFalsy();
    expect(app(ui).getPoiLayer("main").hide).toBe(true);
  });

  it("利用者が隠した状態は、言語の切り替えで描き直しても保たれる", async () => {
    const ui = await mountUi();
    app(ui).hidePoiLayer(TR);
    ui.setAttribute("lang", "en");
    await wait(60);
    const layer = app(ui).getPoiLayer(TR);
    expect(decode(layer.pois[0].icon)).toContain("Sample Castle Ruins");
    expect(layer.hide).toBe(true);
  });

  it("設定の hide: true は最初に隠す。ほかのレイヤーには響かない", async () => {
    const ui = await mountUi({
      ...BASE,
      annotations: [
        { ...ANNOTATIONS[0], hide: true },
        { ...ANNOTATIONS[1], id: "g2", minZoom: undefined }
      ]
    });
    expect(app(ui).getPoiLayer(TR).hide).toBe(true);
    expect(
      app(ui).getPoiLayer(`${ANNOTATION_LAYER_PREFIX}g2`).hide
    ).toBeFalsy();
  });

  it("マーカーの一覧に並び、「表記」の札と独立のスイッチを持つ", async () => {
    const ui = await mountUi();
    part(ui, "marker-list").querySelector("button")!.click();
    const rows = Array.from(
      shadow(ui).querySelectorAll<HTMLElement>('[part~="marker-list-layer"]')
    );
    expect(rows.map(r => r.dataset.layerKey)).toEqual(["main", TR]);
    const row = rows[1];
    expect(row.classList.contains("annotation")).toBe(true);
    expect(row.querySelector(".name")!.textContent).toBe("地名の翻訳");
    expect(
      row.querySelector('[part~="marker-list-layer-kind"]')!.textContent
    ).toBe("表記");
    // ページのマーカーの行には札が無い
    expect(
      rows[0].querySelector('[part~="marker-list-layer-kind"]')
    ).toBeNull();
    // スイッチで、表記だけを隠す
    const sw = row.querySelector<HTMLInputElement>(
      '[part~="marker-list-layer-switch"]'
    )!;
    expect(sw.checked).toBe(true);
    sw.checked = false;
    sw.dispatchEvent(new Event("change", { bubbles: true }));
    expect(app(ui).getPoiLayer(TR).hide).toBe(true);
    expect(app(ui).getPoiLayer("main").hide).toBeFalsy();
    // 表記の行の印は、レイヤーの印（地図に置く文字の画像ではない）
    const pin = row.querySelector<HTMLImageElement>("ul.pois .icon")!;
    expect(decode(pin.src)).not.toContain("見本城跡");
  });
});

describe("拡大・地図で見える表記が替わる", () => {
  it("拡大すると範囲に入った表記が足され、戻すと外される", async () => {
    const ui = await mountUi();
    expect(app(ui).getPoiLayer(GUIDE)).toBeUndefined();
    app(ui).setViewpoint({ mercZoom: 17 });
    await wait(60);
    expect(names(ui, GUIDE)).toEqual([`${GUIDE}:0`]);
    app(ui).setViewpoint({ mercZoom: 12 });
    await wait(60);
    expect(app(ui).getPoiLayer(GUIDE)).toBeUndefined();
    // 見える並びが変わらない移動では描き直さない（同じ POI のレイヤーのまま）
    const before = app(ui).getPoiLayer(TR);
    app(ui).setViewpoint({ mercZoom: 11 });
    await wait(60);
    expect(app(ui).getPoiLayer(TR)).toBe(before);
  });

  it("mapID を指した表記は、その地図のときだけ出る", async () => {
    const ui = await mountUi({
      ...BASE,
      annotations: [
        {
          id: "old",
          mapID: "old2",
          items: [{ text: "古地図の上", x: 100, y: 200 }]
        }
      ]
    });
    const key = `${ANNOTATION_LAYER_PREFIX}old`;
    expect(app(ui).getPoiLayer(key)).toBeUndefined();
    app(ui).changeMap("old2");
    await wait(60);
    const poi = app(ui).getPoiLayer(key)?.pois[0];
    expect(poi).toBeDefined();
    // 古地図の座標は、変換せずそのまま層 A に渡す
    expect(poi).toMatchObject({ x: 100, y: 200 });
    expect(poi.lnglat?.[0]).toBeUndefined();
    app(ui).changeMap("old1");
    await wait(60);
    expect(app(ui).getPoiLayer(key)).toBeUndefined();
  });
});

describe("押したときの扱い", () => {
  it("説明（desc）の無い表記は、押しても吹き出しを開かない。ある表記は開く", async () => {
    const ui = await mountUi();
    const poiModal = part(ui, "poi-modal");
    const shrine = app(ui).getPoiLayer(TR).pois[1];
    app(ui).dispatchEvent(
      new CustomEvent("clickMarker", { detail: shrine, bubbles: false })
    );
    app(ui).dispatchEvent(
      new CustomEvent("clickMarkers", { detail: [shrine], bubbles: false })
    );
    await wait(30);
    expect(poiModal.hidden).toBe(true);
    const castle = app(ui).getPoiLayer(TR).pois[0];
    app(ui).dispatchEvent(
      new CustomEvent("clickMarker", { detail: castle, bubbles: false })
    );
    app(ui).dispatchEvent(
      new CustomEvent("clickMarkers", { detail: [castle], bubbles: false })
    );
    await wait(30);
    expect(poiModal.hidden).toBe(false);
    expect(part(ui, "poi-title").textContent).toBe("見本城跡");
  });
});
