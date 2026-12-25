// @vitest-environment jsdom
// <maplat-ui> の検索のパネルの並びと見え方の単体テスト。
//   - 幅 600〜900px の縦長の画面は下から出る板・横長の板は枠の半分までの幅（CSS の文字列で確かめる）
//   - 指の端末では押せる物を 44px 以上にする。開いた行のボタンは 1 つの箱に横並び（間隔 8px）
//   - 件数は合計の 1 行
//   - 経路の表示は、結果（題のすぐ下）→ 出発地 → 手段の順
//   - 選んだ場所は、板に隠れていない範囲の中央へ寄せる。下から出る板が開いている間は、地図の帰属表記を板の上へ上げる
//   - 結果が 20 件を超えたら、当たりの輪を小さく・当たっていない印を薄くする
import { describe, it, expect, afterEach, beforeEach, vi } from "vitest";
import {
  defineMockMaplatApp,
  getMockLayerAController
} from "@maplat/core/conformance";
import { MAPLAT_UI_TAG } from "@maplat/core/common";
import { defineMaplatUi, type MaplatUiElement } from "../src/element";
import { MAPLAT_UI_CSS } from "../src/element/styles";
import {
  SEARCH_HIT_ICON,
  SEARCH_HIT_ICON_SMALL,
  SEARCH_PLACE_ICON,
  SEARCH_PLACE_ICON_FAINT
} from "../src/element/search-icons";
import type { MaplatLocationProvider } from "../src/headless";

defineMockMaplatApp();
defineMaplatUi();

/* eslint-disable @typescript-eslint/no-explicit-any */

type Ui = MaplatUiElement & HTMLElement;

const SETTING = {
  appName: "Test App",
  lang: "en",
  homePosition: [139.7, 35.7],
  defaultZoom: 14,
  startFrom: "old1",
  sources: [
    { mapID: "osm", label: "OSM", isBasemap: true },
    { mapID: "old1", label: "Old map 1", isOldMap: true }
  ],
  pois: [
    {
      id: "p1",
      namespaceID: "p1",
      lnglat: [139.71, 35.71],
      name: { ja: "見本城", en: "Sample Castle" },
      address: "1 Castle Street"
    }
  ]
};

const shadow = (ui: Ui) => ui.shadowRoot!;
const part = (ui: Ui, name: string) =>
  shadow(ui).querySelector(`[part~="${name}"]`) as HTMLElement;
const parts = (ui: Ui, name: string) =>
  Array.from(shadow(ui).querySelectorAll<HTMLElement>(`[part~="${name}"]`));
const settle = async () => {
  for (let i = 0; i < 5; i++) await new Promise(r => setTimeout(r, 0));
};

function provider(count = 2): MaplatLocationProvider {
  return {
    id: "sample",
    routeModes: ["walk", "transit"],
    search: async () => ({
      results: Array.from({ length: count }, (_, i) => ({
        name: `Sample Bakery ${i + 1}`,
        group: "poi",
        lnglat: [139.7 + i * 0.001, 35.7] as [number, number]
      })),
      attributions: ["© Sample Map Data"]
    }),
    route: async () => ({
      routes: [
        {
          minutes: 5,
          legs: [
            {
              mode: "walk",
              line: [
                [139.7, 35.7],
                [139.71, 35.71]
              ]
            }
          ]
        }
      ]
    })
  };
}

async function mountUi(
  options: { memo?: boolean; providers?: MaplatLocationProvider[] } = {}
): Promise<Ui> {
  const ui = document.createElement(MAPLAT_UI_TAG) as Ui;
  ui.setting = structuredClone(SETTING);
  ui.setAttribute("app-id", "search-layout");
  ui.setAttribute("enable-search", "");
  if (options.memo) ui.setAttribute("enable-memo", "");
  if (options.providers) ui.locationProviders = options.providers;
  document.body.appendChild(ui);
  await ui.ready;
  getMockLayerAController(ui.app as any)!.fire("poi_number", 1);
  return ui;
}

async function search(ui: Ui, text: string) {
  const button = part(ui, "search").querySelector("button")!;
  if (part(ui, "search-panel").hidden) button.click();
  const input = part(ui, "search-input") as HTMLInputElement;
  input.value = text;
  (part(ui, "search-form") as HTMLFormElement).requestSubmit();
  await settle();
}

const rect = (
  left: number,
  top: number,
  right: number,
  bottom: number
): DOMRect =>
  ({
    left,
    top,
    right,
    bottom,
    x: left,
    y: top,
    width: right - left,
    height: bottom - top,
    toJSON() {}
  }) as DOMRect;

beforeEach(() => {
  history.replaceState(null, "", "http://localhost:3000/");
  localStorage.clear();
});
afterEach(() => {
  document.body.replaceChildren();
  vi.restoreAllMocks();
  vi.useRealTimers();
});

describe("板の置き方と押せる大きさ（CSS）", () => {
  it("縦長の画面は幅 900px まで下から出る板。横長の板は枠の半分までの幅", () => {
    expect(MAPLAT_UI_CSS).toContain(
      "screen and (max-width: 900px) and (orientation: portrait)"
    );
    expect(MAPLAT_UI_CSS).toContain(
      "width: min(340px, calc(100% - 7em), max(240px, calc(50% - 90px)));"
    );
  });

  it("指の端末では、検索・経路の押せる物を 44px 以上にする", () => {
    const block =
      /@media \(pointer: coarse\) \{\s*\.search-submit[^@]*\}\n/.exec(
        MAPLAT_UI_CSS
      );
    expect(block).not.toBeNull();
    for (const name of [
      ".search-submit",
      ".search-clear",
      ".search-more",
      ".search-open-marker",
      ".route-back",
      ".route-radio",
      ".route-option",
      ".route-clear"
    ])
      expect(block![0], name).toContain(name);
    expect(block![0]).toContain("min-height: 44px");
  });

  it("開いた行のボタンの箱は、横に並べて 8px 空ける", () => {
    expect(MAPLAT_UI_CSS).toMatch(
      /\.search-detail-actions \{[^}]*display: flex;[^}]*gap: 8px;/
    );
  });
});

describe("件数・開いた行・経路の並び", () => {
  it("件数は種類ごとではなく、合計の 1 行", async () => {
    const ui = await mountUi({ providers: [provider(3)] });
    await search(ui, "sample");
    expect(part(ui, "search-status").textContent).toBe("4 results");
    expect(parts(ui, "search-group-title").length).toBe(2);
  });

  it("開いた行の「経路を調べる」と「メモに追加」は、1 つの箱に並ぶ", async () => {
    const ui = await mountUi({ memo: true, providers: [provider()] });
    await search(ui, "bakery 1");
    parts(ui, "search-result")[0].click();
    await settle();
    const box = shadow(ui).querySelector(".search-detail-actions")!;
    expect(box).not.toBeNull();
    expect(Array.from(box.children).map(el => el.getAttribute("part"))).toEqual(
      ["route-open", "search-add-memo"]
    );
    expect(box.parentElement!.firstElementChild).toBe(box);
  });

  it("経路の表示は、結果 → 出発地 → 手段の順（題のすぐ下に結果）", async () => {
    const ui = await mountUi({ providers: [provider()] });
    await search(ui, "bakery 1");
    const order = [
      "route-title",
      "route-status",
      "route-summary",
      "route-origin",
      "route-mode"
    ].map(name => part(ui, name));
    for (let i = 0; i + 1 < order.length; i++)
      expect(
        order[i].compareDocumentPosition(order[i + 1]) &
          Node.DOCUMENT_POSITION_FOLLOWING,
        `${i}`
      ).toBeTruthy();
  });
});

describe("選んだ場所の寄せ方と帰属表記", () => {
  function stubRects(ui: Ui, panel: DOMRect, size = rect(0, 0, 1000, 600)) {
    const frame = shadow(ui).querySelector(".frame")!;
    vi.spyOn(frame, "getBoundingClientRect").mockReturnValue(size);
    vi.spyOn(ui.app!, "getBoundingClientRect").mockReturnValue(size);
    vi.spyOn(part(ui, "search-panel"), "getBoundingClientRect").mockReturnValue(
      panel
    );
  }

  async function select(ui: Ui) {
    const app = ui.app as any;
    await search(ui, "castle");
    // 選んだ後の寄せ直しは、視点が静まるのを時間で待つ（時計を進めて確かめる）
    vi.useFakeTimers();
    parts(ui, "search-result")[0].click();
    await vi.advanceTimersByTimeAsync(5000);
    // 選んだ場所（Sample Castle）の、画面上の位置
    const at = await app.lngLatToClientPoint(139.71, 35.71);
    return { app, at: at as { x: number; y: number } };
  }

  it("横長の板: 選んだ場所は、板の右から枠の右までの範囲の中央に来る", async () => {
    const ui = await mountUi();
    stubRects(ui, rect(50, 8, 350, 500));
    const { at } = await select(ui);
    // 隠れていない範囲は x が 350〜1000・y が 0〜600 なので、中央は (675, 300)
    expect(at.x).toBeCloseTo(675, 0);
    expect(at.y).toBeCloseTo(300, 0);
  });

  it("下から出る板: 板の上の範囲の中央へ寄せ、帰属表記の箱を板の上へ上げる", async () => {
    const ui = await mountUi();
    stubRects(ui, rect(0, 400, 1000, 600));
    const { app, at } = await select(ui);
    // 隠れていない範囲は y が 0〜400 なので、中央は (500, 200)
    expect(at.x).toBeCloseTo(500, 0);
    expect(at.y).toBeCloseTo(200, 0);
    expect(app.style.getPropertyValue("--maplat-attribution-bottom")).toBe(
      "204px"
    );
    // 閉じたら既定の位置へ戻す
    (part(ui, "search-close") as HTMLButtonElement).click();
    expect(app.style.getPropertyValue("--maplat-attribution-bottom")).toBe("");
  });

  it("層 A の動きに上書きされても、測り直して寄せ直す（選んだ場所の位置は、動きが止まった後で測る）", async () => {
    const ui = await mountUi();
    stubRects(ui, rect(50, 8, 350, 500));
    const app = ui.app as any;
    await search(ui, "castle");
    vi.useFakeTimers();
    parts(ui, "search-result")[0].click();
    // 層 A の動き（選んだ場所を枠の中央へ寄せる）が、少し遅れて来て、こちらの寄せ直しを上書きする
    await vi.advanceTimersByTimeAsync(700);
    app.setViewpoint({ longitude: 139.71, latitude: 35.71 });
    await vi.advanceTimersByTimeAsync(5000);
    const at = await app.lngLatToClientPoint(139.71, 35.71);
    expect(at.x).toBeCloseTo(675, 0);
    expect(at.y).toBeCloseTo(300, 0);
  });

  it("横長の板では、帰属表記の位置を変えない", async () => {
    const ui = await mountUi();
    stubRects(ui, rect(50, 8, 350, 500));
    const { app } = await select(ui);
    expect(app.style.getPropertyValue("--maplat-attribution-bottom")).toBe("");
  });
});

describe("結果が多いときの印", () => {
  const layerPois = (ui: Ui) =>
    (ui.app as any).getPoiLayer("maplat-ui-search").pois as Array<{
      icon: string;
    }>;

  it("20 件までは、既定の輪と印", async () => {
    const ui = await mountUi({ providers: [provider(5)] });
    await search(ui, "sample");
    const icons = layerPois(ui).map(poi => poi.icon);
    expect(icons).toContain(SEARCH_HIT_ICON);
    expect(icons).toContain(SEARCH_PLACE_ICON);
    expect(icons).not.toContain(SEARCH_HIT_ICON_SMALL);
    expect(icons).not.toContain(SEARCH_PLACE_ICON_FAINT);
  });

  it("20 件を超えたら、輪は小さく、提供元の印は薄くなる", async () => {
    const ui = await mountUi({ providers: [provider(25)] });
    await search(ui, "sample");
    const icons = layerPois(ui).map(poi => poi.icon);
    expect(icons.length).toBeGreaterThan(20);
    expect(icons).toContain(SEARCH_HIT_ICON_SMALL);
    expect(icons).toContain(SEARCH_PLACE_ICON_FAINT);
    expect(icons).not.toContain(SEARCH_HIT_ICON);
    expect(icons).not.toContain(SEARCH_PLACE_ICON);
  });
});
