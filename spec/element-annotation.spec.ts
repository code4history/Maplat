// @vitest-environment jsdom
// <maplat-ui> の表記レイヤー（設定ファイルの annotations・src/element/annotation.ts）の単体テスト。
// @maplat/core/conformance の模擬の層 A（text-layer が真）の上で、表記が文字のレイヤーとして 1 レイヤー 1 回で
// 渡ること・言語で渡し直すこと・視点の変化と地図の切り替えでは呼ばないこと・POI のレイヤーと独立に切り替わること・
// 表記の無いアプリで何も変わらないこと・マーカーの一覧に並ぶこと・押したときの扱い・状態 URL（ht）を確かめる。
// 口の無い層 A の動きは spec/element-annotation-no-text-layer.spec.ts。見本の名前は架空。
import { describe, it, expect, afterEach, beforeEach, vi } from "vitest";
import { defineMockMaplatApp } from "@maplat/core/conformance";
import { MAPLAT_APP_TAG, MAPLAT_UI_TAG } from "@maplat/core/common";
import { defineMaplatUi, type MaplatUiElement } from "../src/element";
import { ANNOTATION_LAYER_PREFIX } from "../src/headless/annotation";
import { waitLang } from "./wait-lang";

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
const click = (el: HTMLElement) => el.click();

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

const textCalls: Array<{ id: string; spec: any }> = [];

beforeEach(() => {
  history.replaceState(null, "", "http://localhost:3000/");
  localStorage.clear();
  textCalls.length = 0;
  const proto = customElements.get(MAPLAT_APP_TAG)!.prototype;
  const original = proto.setTextLayer;
  if (!(original as any).__spied)
    proto.setTextLayer = Object.assign(
      function (this: any, id: string, spec: any) {
        textCalls.push({ id, spec });
        return original.call(this, id, spec);
      },
      { __spied: true }
    );
});
afterEach(() => {
  document.body.replaceChildren();
  vi.restoreAllMocks();
});

const callsFor = (key: string) => textCalls.filter(c => c.id === key);
const layers = (ui: Ui) => app(ui).listTextLayers();
const layerOf = (ui: Ui, key: string) =>
  layers(ui).find((l: any) => l.id === key);

describe("表記が出る", () => {
  it("設定ファイルの annotations が、層 A の文字のレイヤー（予約の id）として 1 レイヤー 1 回で渡る", async () => {
    const ui = await mountUi();
    expect(layers(ui).map((l: any) => [l.id, l.count])).toEqual([
      [TR, 2],
      [GUIDE, 1]
    ]);
    expect(textCalls.map(c => c.id)).toEqual([TR, GUIDE]);
    const spec = callsFor(TR)[0].spec;
    expect(spec).toMatchObject({ color: "#7a1f1f", size: 14, lang: "ja" });
    expect(spec.hide).toBeUndefined();
    expect(spec.mapID).toBeUndefined();
    // 文字は今の言語のもの。説明（desc）のある表記だけ押せる
    expect(spec.items).toEqual([
      {
        id: "0",
        text: "見本城跡",
        lnglat: [139.701, 35.701],
        clickable: true
      },
      { id: "1", text: "見本神社", lnglat: [139.702, 35.702] }
    ]);
    // 拡大の範囲は層 A に渡す（判定は層 A）
    expect(callsFor(GUIDE)[0].spec.minZoom).toBe(16);
  });

  it("文字は、長い行を折り返し、改行でつないで渡す。タグは文字のまま", async () => {
    const long = "あ".repeat(45);
    const ui = await mountUi({
      ...BASE,
      annotations: [
        {
          id: "wrap",
          items: [
            { text: long, lnglat: [139.7, 35.7] },
            { text: "<b>x</b>\n二行目", lnglat: [139.71, 35.71] }
          ]
        }
      ]
    });
    expect(layerOf(ui, `${ANNOTATION_LAYER_PREFIX}wrap`)?.count).toBe(2);
    const items = callsFor(`${ANNOTATION_LAYER_PREFIX}wrap`)[0].spec.items;
    expect(items[0].text).toBe(`${"あ".repeat(40)}\n${"あ".repeat(5)}`);
    expect(items[1].text).toBe("<b>x</b>\n二行目");
  });

  it("ページのマーカー（POI）のレイヤーには手を付けない。表記は POI のレイヤーにならない", async () => {
    const ui = await mountUi();
    const main = app(ui).getPoiLayer("main");
    expect(main.pois).toHaveLength(1);
    expect(main.pois[0].name).toBe("Shop");
    expect(main.hide).toBeFalsy();
    const keys = app(ui)
      .listPoiLayers(false, true)
      .map((l: any) => l.namespaceID ?? l.id);
    expect(keys).toEqual(["main"]);
    expect(app(ui).getPoiLayer(TR)).toBeUndefined();
  });

  it("annotations の無いアプリでは、何も渡さず、何も変えない", async () => {
    const ui = await mountUi({ ...BASE });
    expect(textCalls).toEqual([]);
    expect(layers(ui)).toEqual([]);
    const keys = app(ui)
      .listPoiLayers(false, true)
      .map((l: any) => l.namespaceID ?? l.id);
    expect(keys).toEqual(["main"]);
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
    expect(layerOf(ui, `${ANNOTATION_LAYER_PREFIX}ok`)?.count).toBe(1);
    // 表記が 1 つも残らないレイヤーは足さない
    expect(layerOf(ui, `${ANNOTATION_LAYER_PREFIX}ok2`)).toBeUndefined();
    const messages = warn.mock.calls.map(c => String(c[0]));
    expect(messages.some(m => m.includes("annotations[0].id"))).toBe(true);
    expect(messages.some(m => m.includes("annotations[2].items[0]"))).toBe(
      true
    );
  });

  it("3,000 件（上限）を、1 レイヤー 1 回の呼び出しで渡す。上を超えた分は渡さない", async () => {
    const make = (n: number) =>
      Array.from({ length: n }, (_, i) => ({
        text: `見本地名${i}`,
        lnglat: [139.5 + (i % 60) * 0.001, 36.2 + Math.floor(i / 60) * 0.001]
      }));
    const ui = await mountUi({
      ...BASE,
      annotations: [
        { id: "a", items: make(1000) },
        { id: "b", items: make(1000) },
        { id: "c", items: make(1000) },
        { id: "d", items: make(500) }
      ]
    });
    expect(layers(ui).map((l: any) => l.count)).toEqual([1000, 1000, 1000]);
    expect(textCalls).toHaveLength(3);
  });
});

describe("言語で文字が替わる", () => {
  it("lang を替えると渡し直す（無い言語は en → 最初の言語）。視点の変化・地図の切り替えでは呼ばない", async () => {
    const ui = await mountUi();
    expect(textCalls).toHaveLength(2);
    ui.setAttribute("lang", "en");
    // 言語ファイルの読み込みを待つ（負荷の高い環境でも、固定の待ち時間に頼らない）
    await vi.waitFor(() => expect(textCalls).toHaveLength(4), {
      timeout: 3000
    });
    const en = callsFor(TR)[1].spec;
    expect(en.lang).toBe("en");
    expect(en.items.map((i: any) => i.text)).toEqual([
      "Sample Castle Ruins",
      "Sample Shrine"
    ]);
    // 対応する言語が無ければ en に落ちる
    ui.setAttribute("lang", "de");
    await vi.waitFor(() => expect(callsFor(TR)).toHaveLength(3), {
      timeout: 3000
    });
    expect(callsFor(TR)[2].spec.items[0].text).toBe("Sample Castle Ruins");
    expect(callsFor(TR)[2].spec.lang).toBe("de");
    const before = textCalls.length;
    // 視点の変化・地図の切り替え・移動の終わりでは呼ばない
    app(ui).setViewpoint({ mercZoom: 17 });
    await wait(60);
    app(ui).setViewpoint({ mercZoom: 12 });
    await wait(60);
    app(ui).changeMap("old2");
    await wait(60);
    app(ui).changeMap("old1");
    await wait(60);
    expect(textCalls).toHaveLength(before);
  });

  it("同じ言語を 2 回当てても呼び直さない", async () => {
    const ui = await mountUi();
    ui.setAttribute("lang", "ja");
    await waitLang(ui, "ja");
    await wait(60);
    expect(textCalls).toHaveLength(2);
  });

  it("文字を持たない言語だけの表記は、最初にある言語の文字で渡る。名前の無いレイヤーは、一覧にアプリの言語の「地図の文字」の名前で並ぶ", async () => {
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
    await waitLang(ui, "fr");
    await wait(60);
    const key = `${ANNOTATION_LAYER_PREFIX}only-ja`;
    expect(callsFor(key).at(-1)!.spec.items[0].text).toBe("日本語だけ");
    part(ui, "marker-list").querySelector("button")!.click();
    const row = shadow(ui).querySelector<HTMLElement>(
      `[part~="marker-list-layer"][data-layer-key="${key}"]`
    )!;
    expect(row.querySelector(".layer-row .name")!.textContent).toBe(
      "Texte de la carte"
    );
  });
});

describe("POI のレイヤーと独立に切り替わる", () => {
  it("表記のレイヤーを隠しても POI は出たまま・POI のレイヤーを隠しても表記は出たまま。隠した状態は state.hideTextLayer に載る", async () => {
    const ui = await mountUi();
    expect(app(ui).state.hideTextLayer).toBeUndefined();
    app(ui).hideTextLayer(TR);
    expect(layerOf(ui, TR).hide).toBe(true);
    expect(app(ui).getPoiLayer("main").hide).toBeFalsy();
    expect(app(ui).state.hideTextLayer).toBe(TR);
    // POI のレイヤーの hideLayer には混ざらない
    expect(String(app(ui).state.hideLayer ?? "")).not.toContain(TR);
    app(ui).showTextLayer(TR);
    app(ui).hidePoiLayer("main");
    expect(layerOf(ui, TR).hide).toBe(false);
    expect(app(ui).getPoiLayer("main").hide).toBe(true);
  });

  it("「マーカーを隠す」は表記を隠さない", async () => {
    const ui = await mountUi();
    app(ui).hideAllMarkers();
    expect(layerOf(ui, TR).hide).toBe(false);
    expect(layerOf(ui, GUIDE).hide).toBe(false);
    expect(app(ui).state.hideTextLayer).toBeUndefined();
  });

  it("利用者が隠した状態は、言語の切り替えで渡し直しても保たれる", async () => {
    const ui = await mountUi();
    app(ui).hideTextLayer(TR);
    ui.setAttribute("lang", "en");
    await waitLang(ui, "en");
    await wait(60);
    expect(callsFor(TR)[1].spec.items[0].text).toBe("Sample Castle Ruins");
    expect(layerOf(ui, TR).hide).toBe(true);
  });

  it("設定の hide: true は最初に隠す。ほかのレイヤーには響かない", async () => {
    const ui = await mountUi({
      ...BASE,
      annotations: [
        { ...ANNOTATIONS[0], hide: true },
        { ...ANNOTATIONS[1], id: "g2", minZoom: undefined }
      ]
    });
    expect(layerOf(ui, TR).hide).toBe(true);
    expect(layerOf(ui, `${ANNOTATION_LAYER_PREFIX}g2`).hide).toBe(false);
  });

  it("マーカーの一覧に、POI のレイヤーの後ろへ「地図の文字」の札つきで並び、独立のスイッチを持つ", async () => {
    const ui = await mountUi();
    part(ui, "marker-list").querySelector("button")!.click();
    const rows = Array.from(
      shadow(ui).querySelectorAll<HTMLElement>('[part~="marker-list-layer"]')
    );
    expect(rows.map(r => r.dataset.layerKey)).toEqual(["main", TR, GUIDE]);
    const row = rows[1];
    expect(row.classList.contains("annotation")).toBe(true);
    expect(row.querySelector(".name")!.textContent).toBe("地名の翻訳");
    expect(
      row.querySelector('[part~="marker-list-layer-kind"]')!.textContent
    ).toBe("地図の文字");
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
    expect(layerOf(ui, TR).hide).toBe(true);
    expect(app(ui).getPoiLayer("main").hide).toBeFalsy();
    expect(app(ui).state.hideTextLayer).toBe(TR);
    // 隠した状態は、開き直した一覧にも出る
    part(ui, "marker-list-close")?.click();
    part(ui, "marker-list").querySelector("button")!.click();
    const again = shadow(ui).querySelector<HTMLInputElement>(
      `[data-layer-key="${TR}"] [part~="marker-list-layer-switch"]`
    )!;
    expect(again.checked).toBe(false);
    // 行の印は、レイヤーの印
    const pin = row.querySelector<HTMLImageElement>("ul.pois .icon")!;
    expect(decodeURIComponent(pin.src)).toContain("<svg");
    // 一覧のボタンを出すかの件数に、表記の件数が入る
    expect(part(ui, "marker-list").querySelector("button")).not.toBeNull();
  });

  it("POI が 1 つも無いアプリでも、表記があれば一覧のボタンが出る", async () => {
    const ui = await mountUi({ ...BASE, pois: [], annotations: ANNOTATIONS });
    expect(part(ui, "marker-list").hidden).toBe(false);
    const none = await mountUi({ ...BASE, pois: [], annotations: [] });
    expect(part(none, "marker-list").hidden).toBe(true);
  });
});

describe("地図ごとの出し分けは層 A に任せる", () => {
  it("mapID を指した表記は mapID つきで渡す。x・y は変換せずそのまま渡す（0 も負の値も）", async () => {
    const ui = await mountUi({
      ...BASE,
      annotations: [
        {
          id: "old",
          mapID: "old2",
          items: [
            { text: "古地図の上", x: 100, y: 200 },
            { text: "左上の角", x: 0, y: 0 },
            { text: "画像の外", x: -5, y: 3 }
          ]
        }
      ]
    });
    const key = `${ANNOTATION_LAYER_PREFIX}old`;
    const spec = callsFor(key)[0].spec;
    expect(spec.mapID).toBe("old2");
    expect(spec.items.map((i: any) => [i.x, i.y])).toEqual([
      [100, 200],
      [0, 0],
      [-5, 3]
    ]);
    expect(spec.items[0].lnglat).toBeUndefined();
    expect(layerOf(ui, key).count).toBe(3);
    expect(layerOf(ui, key).mapID).toBe("old2");
  });

  it("一覧には、今の地図に出る表記のレイヤーだけが並ぶ（mapID を指したレイヤーは、その地図のとき）", async () => {
    const ui = await mountUi({
      ...BASE,
      annotations: [
        { id: "any", items: [{ text: "どこでも", lnglat: [139.7, 35.7] }] },
        {
          id: "old",
          mapID: "old2",
          items: [{ text: "古地図の上", x: 100, y: 200 }]
        }
      ]
    });
    const keys = () =>
      Array.from(
        shadow(ui).querySelectorAll<HTMLElement>('[part~="marker-list-layer"]')
      ).map(r => r.dataset.layerKey);
    part(ui, "marker-list").querySelector("button")!.click();
    expect(keys()).toEqual(["main", `${ANNOTATION_LAYER_PREFIX}any`]);
    app(ui).changeMap("old2");
    await wait(60);
    expect(keys()).toEqual([
      "main",
      `${ANNOTATION_LAYER_PREFIX}any`,
      `${ANNOTATION_LAYER_PREFIX}old`
    ]);
  });
});

describe("押したときの扱い", () => {
  const clickText = (ui: Ui, layer: string, id: string) =>
    app(ui).dispatchEvent(
      new CustomEvent("clickText", { detail: { layer, id }, bubbles: false })
    );

  it("説明（desc）のある表記を押す（clickText）と、吹き出しが開く。説明の無い表記は開かない", async () => {
    const ui = await mountUi();
    const poiModal = part(ui, "poi-modal");
    clickText(ui, TR, "1");
    await wait(30);
    expect(poiModal.hidden).toBe(true);
    clickText(ui, TR, "0");
    await wait(30);
    expect(poiModal.hidden).toBe(false);
    expect(part(ui, "poi-title").textContent).toBe("見本城跡");
    expect(part(ui, "poi-body").textContent).toContain("架空の城跡です。");
    // 知らない表記・表記でないレイヤーは無視する
    click(part(ui, "poi-close"));
    clickText(ui, "other", "0");
    clickText(ui, TR, "99");
    clickText(ui, TR, "x");
    await wait(30);
    expect(poiModal.hidden).toBe(true);
  });

  it("表記の吹き出しには、共有（コピー・X・Facebook・QR）を出さない。ふつうのマーカーには出る", async () => {
    const ui = await mountUi(undefined, {
      "enable-marker-list": "",
      "enable-share": "",
      "state-url": ""
    });
    const share = part(ui, "poi-share");
    clickText(ui, TR, "0");
    await wait(30);
    expect(part(ui, "poi-modal").hidden).toBe(false);
    expect(share.hidden).toBe(true);
    click(part(ui, "poi-close"));
    const shop = app(ui).getMarker("main#p1");
    app(ui).dispatchEvent(
      new CustomEvent("clickMarkers", { detail: [shop], bubbles: false })
    );
    await wait(30);
    expect(share.hidden).toBe(false);
  });

  it("表記の吹き出しを開いても、状態 URL の開いたマーカー（om）には書かない", async () => {
    history.replaceState(null, "", "http://localhost:3000/#!s:old1");
    const ui = await mountUi(undefined, {
      "enable-marker-list": "",
      "state-url": ""
    });
    clickText(ui, TR, "0");
    await wait(30);
    expect(part(ui, "poi-modal").hidden).toBe(false);
    expect(decodeURIComponent(location.hash)).not.toContain("om:");
  });
});

describe("x・y（古地図の座標）", () => {
  it("負の値も 0 も捨てず、層 A に渡す（画像の外は層 A が描かない）。警告も出さない", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    const ui = await mountUi({
      ...BASE,
      annotations: [
        {
          id: "old",
          mapID: "old1",
          items: [
            { text: "正", x: 10, y: 20 },
            { text: "左上の角", x: 0, y: 0 },
            { text: "x が負", x: -1, y: 20 },
            { text: "y が負", x: 10, y: -1 }
          ]
        }
      ]
    });
    expect(layerOf(ui, `${ANNOTATION_LAYER_PREFIX}old`).count).toBe(4);
    expect(
      warn.mock.calls.filter(c => String(c[0]).includes("must be 0 or greater"))
    ).toHaveLength(0);
  });
});

describe("一覧と吹き出し", () => {
  const rowsOf = (ui: Ui) =>
    Array.from(
      shadow(ui).querySelectorAll<HTMLElement>('[part~="marker-list-layer"]')
    );

  it("説明の無い表記の行は、矢印（開閉）を出さず、押すと地図をそこへ移すだけ。本文は開かない", async () => {
    const ui = await mountUi();
    const select = vi.spyOn(app(ui), "selectMarker");
    const move = vi.spyOn(app(ui), "setViewpoint");
    part(ui, "marker-list").querySelector("button")!.click();
    const row = rowsOf(ui)[1];
    const buttons = Array.from(
      row.querySelectorAll<HTMLButtonElement>("button.poi")
    );
    const [castle, shrine] = buttons;
    // 説明のある表記（見本城跡）は今までどおり矢印と本文を持つ
    expect(castle.querySelector(".chevron")).not.toBeNull();
    expect(castle.getAttribute("aria-expanded")).toBe("false");
    // 説明の無い表記（見本神社）
    expect(shrine.querySelector(".chevron")).toBeNull();
    expect(shrine.hasAttribute("aria-expanded")).toBe(false);
    shrine.click();
    // 開く本文が無いので、一覧を閉じて地図を見せる
    expect(part(ui, "marker-list-modal").hidden).toBe(true);
    expect(select).not.toHaveBeenCalled();
    expect(move).toHaveBeenCalledWith({
      longitude: 139.702,
      latitude: 35.702
    });
    expect(shrine.parentElement!.querySelector(".poi-content")).toBeNull();
    castle.click();
    expect(castle.getAttribute("aria-expanded")).toBe("true");
    expect(
      castle.parentElement!.querySelector(".poi-content")!.textContent
    ).toContain("架空の城跡です。");
    // 説明のある行を開いても、層 A の selectMarker は呼ばない（表記は層 A の POI ではない）
    expect(select).not.toHaveBeenCalled();
    expect(move).toHaveBeenLastCalledWith({
      longitude: 139.701,
      latitude: 35.701
    });
  });

  it("拡大の範囲の外の表記へ移るときは、範囲の中へ寄せる", async () => {
    const ui = await mountUi();
    const move = vi.spyOn(app(ui), "setViewpoint");
    part(ui, "marker-list").querySelector("button")!.click();
    const bridge =
      rowsOf(ui)[2].querySelector<HTMLButtonElement>("button.poi")!;
    bridge.click();
    expect(move).toHaveBeenCalledWith(
      expect.objectContaining({
        longitude: 139.703,
        latitude: 35.703,
        mercZoom: 16
      })
    );
  });
});

describe("説明（desc）は POI の desc と同じ洗った HTML", () => {
  const evil =
    '<b>太字</b>\n二行目<img src=x onerror="alert(1)"><script>alert(2)</script><a href="javascript:alert(3)">リンク</a>';

  it("許可したタグは残り、改行は <br> になる。script・イベントの属性・javascript: は働かない", async () => {
    const ui = await mountUi({
      ...BASE,
      annotations: [
        {
          id: "html",
          items: [{ text: "神社", lnglat: [139.7, 35.7], desc: evil }]
        }
      ]
    });
    app(ui).dispatchEvent(
      new CustomEvent("clickText", {
        detail: { layer: `${ANNOTATION_LAYER_PREFIX}html`, id: "0" },
        bubbles: false
      })
    );
    await wait(30);
    const desc = part(ui, "poi-body").querySelector(".poi-desc")!;
    expect(desc.querySelector("b")!.textContent).toBe("太字");
    expect(desc.innerHTML).toMatch(/<br>二行目/);
    expect(desc.querySelector("script")).toBeNull();
    expect(desc.innerHTML).not.toMatch(/onerror|alert\(2\)/);
    for (const a of Array.from(desc.querySelectorAll("a")))
      expect(a.getAttribute("href") ?? "").not.toMatch(/^javascript:/i);
  });

  it("地図の文字（text）は、タグがあっても文字のまま層 A に渡す", async () => {
    const ui = await mountUi({
      ...BASE,
      annotations: [
        { id: "tag", items: [{ text: "<b>x</b>", lnglat: [139.7, 35.7] }] }
      ]
    });
    expect(layerOf(ui, `${ANNOTATION_LAYER_PREFIX}tag`).count).toBe(1);
    expect(
      callsFor(`${ANNOTATION_LAYER_PREFIX}tag`)[0].spec.items[0].text
    ).toBe("<b>x</b>");
  });
});

describe("状態 URL（ht）", () => {
  const withStateUrl = { "enable-marker-list": "", "state-url": "" };

  it("隠した表記のレイヤーは、設定ファイルの id の並びで ht に書く。出し直すと消える", async () => {
    const ui = await mountUi(undefined, withStateUrl);
    app(ui).hideTextLayer(TR);
    await wait(120);
    const hash = decodeURIComponent(location.hash);
    expect(hash).toContain("/ht:translation");
    expect(hash).not.toContain("hl:");
    expect(hash).not.toContain(ANNOTATION_LAYER_PREFIX);
    app(ui).hideTextLayer(GUIDE);
    await wait(120);
    expect(decodeURIComponent(location.hash)).toContain(
      "/ht:translation,guide"
    );
    app(ui).showTextLayer(TR);
    app(ui).showTextLayer(GUIDE);
    await wait(120);
    expect(decodeURIComponent(location.hash)).not.toContain("ht:");
  });

  it("起動時の URL の ht は、層 A へ restore の隠した集まりとして渡る（拡大の範囲の外のレイヤーも隠れて始まる）", async () => {
    history.replaceState(
      null,
      "",
      "http://localhost:3000/#!s:old1/ht:guide,translation"
    );
    const ui = await mountUi(undefined, withStateUrl);
    expect(layerOf(ui, GUIDE).hide).toBe(true);
    expect(layerOf(ui, TR).hide).toBe(true);
    expect(app(ui).state.hideTextLayer?.split(",").sort()).toEqual(
      [GUIDE, TR].sort()
    );
  });

  it("一覧のスイッチは、URL で隠れて始まった状態を映す", async () => {
    history.replaceState(null, "", "http://localhost:3000/#!s:old1/ht:guide");
    const ui = await mountUi(undefined, withStateUrl);
    part(ui, "marker-list").querySelector("button")!.click();
    const sw = (key: string) =>
      shadow(ui).querySelector<HTMLInputElement>(
        `[data-layer-key="${key}"] [part~="marker-list-layer-switch"]`
      )!;
    expect(sw(GUIDE).checked).toBe(false);
    expect(sw(TR).checked).toBe(true);
  });
});

describe("一覧の名前（マーカーと文字）", () => {
  const button = (ui: Ui) => part(ui, "marker-list").querySelector("button")!;

  it("地図に表記の文字があるときは、ボタンと画面の名前が「マーカーと文字の一覧」。無いときは「マーカー一覧表示」", async () => {
    const ui = await mountUi();
    expect(button(ui).title).toBe("マーカーと文字の一覧");
    button(ui).click();
    expect(part(ui, "marker-list-title").textContent).toBe(
      "マーカーと文字の一覧"
    );
    document.body.replaceChildren();
    const plain = await mountUi({ ...BASE }, { "enable-marker-list": "" });
    expect(button(plain).title).toBe("マーカー一覧表示");
    button(plain).click();
    expect(part(plain, "marker-list-title").textContent).toBe(
      "マーカー一覧表示"
    );
  });

  it("英語では「Markers and map text」。札は「Map text」", async () => {
    const ui = await mountUi({
      ...BASE,
      lang: "en",
      annotations: ANNOTATIONS
    });
    expect(button(ui).title).toBe("Markers and map text");
    button(ui).click();
    expect(
      shadow(ui).querySelector('[part~="marker-list-layer-kind"]')!.textContent
    ).toBe("Map text");
  });

  it("名前の無いマーカーの層は「マーカー」と出す（空の行にしない）", async () => {
    const ui = await mountUi({ ...BASE }, { "enable-marker-list": "" });
    button(ui).click();
    const names = Array.from(
      shadow(ui).querySelectorAll(
        '[part~="marker-list-layer"] .layer-row .name'
      )
    ).map(el => el.textContent);
    expect(names.length).toBeGreaterThan(0);
    expect(names).not.toContain("");
  });
});
