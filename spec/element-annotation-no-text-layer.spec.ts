// @vitest-environment jsdom
// 文字のレイヤー（text-layer）の口を持たない層 A（古い版の Core・口の無い実装）と組んだときの <maplat-ui> の表記レイヤー:
// 表記は描かず、コンソールに 1 回だけ知らせ、ほかの機能（マーカー・一覧・吹き出し）は変えない。文字を別の描き方で代用しない。
import { describe, it, expect, afterEach, beforeEach, vi } from "vitest";
import { defineMockMaplatApp } from "@maplat/core/conformance";
import { MAPLAT_UI_TAG } from "@maplat/core/common";
import { defineMaplatUi, type MaplatUiElement } from "../src/element";
import { waitLang } from "./wait-lang";

// 口の無い層 A（機能の表の text-layer を偽にした模擬。5 つのメソッドも clickText も無い）
defineMockMaplatApp(undefined, { features: { "text-layer": false } });
defineMaplatUi();

/* eslint-disable @typescript-eslint/no-explicit-any */

const SETTING = {
  appName: "Test App",
  lang: "ja",
  homePosition: [139.7, 35.7],
  defaultZoom: 14,
  startFrom: "old1",
  sources: [
    { mapID: "osm", label: "OSM", isBasemap: true },
    { mapID: "old1", label: "Old map 1", isOldMap: true }
  ],
  pois: [
    { id: "p1", namespaceID: "main#p1", lnglat: [139.71, 35.71], name: "Shop" }
  ],
  annotations: [
    {
      id: "translation",
      items: [
        {
          text: "見本城跡",
          lnglat: [139.701, 35.701],
          desc: "架空の城跡です。"
        }
      ]
    }
  ]
};

type Ui = MaplatUiElement & HTMLElement;
const app = (ui: Ui) => ui.app as any;
const wait = (ms = 10) => new Promise(r => setTimeout(r, ms));

async function mountUi(lang = "ja"): Promise<Ui> {
  const ui = document.createElement(MAPLAT_UI_TAG) as Ui;
  ui.setting = structuredClone({ ...SETTING, lang });
  ui.setAttribute("enable-marker-list", "");
  document.body.appendChild(ui);
  await ui.ready;
  return ui;
}

beforeEach(() => {
  history.replaceState(null, "", "http://localhost:3000/");
  localStorage.clear();
});
afterEach(() => {
  document.body.replaceChildren();
  vi.restoreAllMocks();
});

describe("口の無い層 A", () => {
  it('supports("text-layer") が偽で、文字のレイヤーのメソッドが無い（前提）', async () => {
    const ui = await mountUi();
    expect(app(ui).supports("text-layer")).toBe(false);
    for (const name of [
      "setTextLayer",
      "removeTextLayer",
      "showTextLayer",
      "hideTextLayer",
      "listTextLayers"
    ])
      expect(typeof app(ui)[name]).toBe("undefined");
  });

  it("表記は描かず、コンソールに 1 回だけ知らせる（言語を替えても繰り返さない）。例外にしない", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    const ui = await mountUi();
    ui.setAttribute("lang", "en");
    await waitLang(ui, "en");
    await wait(60);
    ui.setAttribute("lang", "ja");
    await waitLang(ui, "ja");
    await wait(60);
    const messages = warn.mock.calls
      .map(c => String(c[0]))
      .filter(m => m.includes("text-layer"));
    expect(messages).toHaveLength(1);
    expect(messages[0]).toContain("[maplat-ui]");
    expect(messages[0]).toContain("annotations");
  });

  it("文字を POI として代用しない（POI のレイヤーに表記が出ない）。ページのマーカー・一覧は変わらない", async () => {
    const ui = await mountUi();
    const keys = app(ui)
      .listPoiLayers(false, true)
      .map((l: any) => l.namespaceID ?? l.id);
    expect(keys).toEqual(["main"]);
    expect(app(ui).getPoiLayer("main").pois).toHaveLength(1);
    const shadow = ui.shadowRoot!;
    shadow.querySelector<HTMLElement>('[part~="marker-list"] button')!.click();
    const rows = Array.from(
      shadow.querySelectorAll<HTMLElement>('[part~="marker-list-layer"]')
    );
    expect(rows.map(r => r.dataset.layerKey)).toEqual(["main"]);
    expect(shadow.querySelector('[part~="marker-list-layer-kind"]')).toBeNull();
  });

  it("clickText が来ても（来ないはずだが）何も開かない", async () => {
    const ui = await mountUi();
    app(ui).dispatchEvent(
      new CustomEvent("clickText", {
        detail: { layer: "maplat-ui-annotation:translation", id: "0" },
        bubbles: false
      })
    );
    await wait(30);
    expect(
      (ui.shadowRoot!.querySelector('[part~="poi-modal"]') as HTMLElement)
        .hidden
    ).toBe(true);
  });

  it("表記の無いアプリでは、知らせない", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    const ui = document.createElement(MAPLAT_UI_TAG) as Ui;
    ui.setting = structuredClone({ ...SETTING, annotations: undefined });
    document.body.appendChild(ui);
    await ui.ready;
    expect(
      warn.mock.calls.filter(c => String(c[0]).includes("text-layer"))
    ).toHaveLength(0);
  });
});
