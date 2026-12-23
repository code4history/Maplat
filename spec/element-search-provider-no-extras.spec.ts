// @vitest-environment jsdom
// 地図の帰属表記の欄に足せない層 A（supports("attribution-extras") が偽。setExtraAttributions を持たない）の上での、
// <maplat-ui> の検索・経路の提供元の結果の扱い: 帰属表記はパネルの下端と地図情報に出し、パネルを閉じたら
// 提供元の結果を地図から消す（帰属表記なしで地図に残さない）。
import { describe, it, expect, afterEach, vi } from "vitest";
import {
  defineMockMaplatApp,
  getMockExtraAttributions
} from "@maplat/core/conformance";
import { MAPLAT_UI_TAG } from "@maplat/core/common";
import { defineMaplatUi, type MaplatUiElement } from "../src/element";
import type { MaplatLocationProvider } from "../src/headless";

/* eslint-disable @typescript-eslint/no-explicit-any */

defineMockMaplatApp(undefined, { features: { "attribution-extras": false } });
defineMaplatUi();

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
      name: "Sample Castle"
    }
  ]
};

const provider: MaplatLocationProvider = {
  id: "sample",
  attributions: ["© Sample Provider"],
  search: async () => ({
    results: [
      { name: "Sample Castle Cafe", group: "poi", lnglat: [139.705, 35.705] }
    ]
  })
};

const part = (ui: Ui, name: string) =>
  ui.shadowRoot!.querySelector(`[part~="${name}"]`) as HTMLElement;
const rowNames = (ui: Ui) =>
  Array.from(
    ui.shadowRoot!.querySelectorAll('[part~="search-result"] .name'),
    n => n.textContent
  );
const searchLayer = (ui: Ui) =>
  (ui.app as any).getPoiLayer("maplat-ui-search") as
    { pois: Array<Record<string, any>> } | undefined;
const settle = async () => {
  for (let i = 0; i < 5; i++) await new Promise(r => setTimeout(r, 0));
};

afterEach(() => {
  document.body.replaceChildren();
  vi.restoreAllMocks();
});

describe("帰属表記の欄に足せない層 A", () => {
  it("帰属表記はパネルの下端と地図情報に出す。パネルを閉じたら、提供元の結果を地図から消す", async () => {
    const ui = document.createElement(MAPLAT_UI_TAG) as Ui;
    ui.setting = structuredClone(SETTING);
    ui.locationProviders = [provider];
    document.body.appendChild(ui);
    await ui.ready;
    expect((ui.app as any).supports("attribution-extras")).toBe(false);
    expect(typeof (ui.app as any).setExtraAttributions).toBe("undefined");

    part(ui, "search").querySelector("button")!.click();
    const input = part(ui, "search-input") as HTMLInputElement;
    input.value = "castle";
    (part(ui, "search-form") as HTMLFormElement).requestSubmit();
    await settle();
    expect(rowNames(ui)).toEqual(["Sample Castle", "Sample Castle Cafe"]);
    // 当たったマーカーを囲む輪と、提供元の結果のマーカー
    expect(searchLayer(ui)!.pois.map(p => p.id)).toEqual([
      "maplat-ui-search-hit-0",
      "maplat-ui-search-0"
    ]);
    expect(part(ui, "location-attribution").textContent).toContain(
      "© Sample Provider"
    );
    expect(getMockExtraAttributions(ui.app as HTMLElement)).toEqual({});
    // 地図情報には出す
    part(ui, "info").querySelector("button")!.click();
    expect(
      ui.shadowRoot!.querySelector(".attribution-location")!.textContent
    ).toContain("© Sample Provider");
    part(ui, "map-info-close").click();

    // 閉じると、提供元の結果は消える。マーカーの当たり（と、それを囲む輪）は残る
    part(ui, "search-close").click();
    expect(searchLayer(ui)!.pois.map(p => p.id)).toEqual([
      "maplat-ui-search-hit-0"
    ]);
    expect(part(ui, "search").querySelector(".search-count")!.textContent).toBe(
      "1"
    );
    part(ui, "search").querySelector("button")!.click();
    expect(rowNames(ui)).toEqual(["Sample Castle"]);
    expect(part(ui, "location-attribution").hidden).toBe(true);
    expect(part(ui, "search-status").textContent).toBe(
      "Markers on this map: 1"
    );
    part(ui, "info").querySelector("button")!.click();
    expect(ui.shadowRoot!.querySelector(".attribution-location")).toBeNull();
  });
});
