// @vitest-environment jsdom
// <maplat-ui> の検索のボタンとパネル（enable-search・src/element/search.ts）の単体テスト。
// @maplat/core/conformance の模擬の層 A の上で、地図に載っているマーカーだけを端末の中で探すこと、
// 送るのは Enter と「検索」ボタンだけであること（IME の変換中の Enter では送らない）、外へ何も送らないことを確かめる。
import { describe, it, expect, afterEach, beforeEach, vi } from "vitest";
import { readFileSync } from "fs";
import { resolve } from "path";
import {
  defineMockMaplatApp,
  getMockLayerAController
} from "@maplat/core/conformance";
import { MAPLAT_UI_ATTRIBUTES, MAPLAT_UI_TAG } from "@maplat/core/common";
import { defineMaplatUi, type MaplatUiElement } from "../src/element";

defineMockMaplatApp();
defineMaplatUi();

/* eslint-disable @typescript-eslint/no-explicit-any */

/** ほかに現れない目印（外へ出ていないことを確かめる）。 */
const CANARY = "CANARY-NAME-7f3a91";

const SETTING = {
  appName: "Test App",
  lang: "en",
  homePosition: [139.7, 35.7],
  defaultZoom: 14,
  startFrom: "old1",
  sources: [
    { mapID: "osm", label: "OSM", isBasemap: true },
    { mapID: "old1", label: "Old map 1", isOldMap: true },
    { mapID: "old2", label: "Old map 2", isOldMap: true }
  ],
  pois: [
    {
      id: "p1",
      namespaceID: "main#p1",
      name: { ja: "城", en: "Castle" },
      address: { ja: "住所 1", en: "1 Castle Street" },
      desc: `<b>keep</b> ${CANARY}`
    }
  ]
};

type Ui = MaplatUiElement & HTMLElement;

const shadow = (ui: Ui) => ui.shadowRoot!;
const part = (ui: Ui, name: string) =>
  shadow(ui).querySelector(`[part~="${name}"]`) as HTMLElement;
const parts = (ui: Ui, name: string) =>
  Array.from(shadow(ui).querySelectorAll<HTMLElement>(`[part~="${name}"]`));
const searchButton = (ui: Ui) =>
  part(ui, "search").querySelector("button") as HTMLButtonElement;
const input = (ui: Ui) => part(ui, "search-input") as HTMLInputElement;
const form = (ui: Ui) => part(ui, "search-form") as HTMLFormElement;
const status = (ui: Ui) => part(ui, "search-status").textContent ?? "";
const rows = (ui: Ui) => parts(ui, "search-result");
const rowNames = (ui: Ui) =>
  rows(ui).map(r => r.querySelector(".name")!.textContent);

/** 寺が 12 件の層（1 種類 10 件を超える量）と、非表示の層を足す。 */
function addLayers(ui: Ui) {
  const app = ui.app! as any;
  app.addPoiLayer("temples", {
    name: { ja: "寺", en: "Temples" },
    pois: Array.from({ length: 12 }, (_, i) => ({
      id: `temple-${i + 1}`,
      namespaceID: `temples#temple-${i + 1}`,
      lnglat: [139.7 + i * 0.001, 35.7],
      name: { ja: `第${i + 1}寺`, en: `Temple ${i + 1}` },
      address: { ja: `寺町 ${i + 1}`, en: `${i + 1} Temple Town` }
    }))
  });
  app.addPoiLayer("hidden", {
    name: "Hidden",
    hide: true,
    pois: [
      {
        id: "h1",
        namespaceID: "hidden#h1",
        name: '<img src=x onerror="alert(1)">Shrine',
        desc: "A quiet temple annex"
      }
    ]
  });
  getMockLayerAController(app)!.fire("poi_number", 14);
}

async function mountUi(setup?: (ui: Ui) => void): Promise<Ui> {
  const ui = document.createElement(MAPLAT_UI_TAG) as Ui;
  ui.setting = structuredClone(SETTING);
  ui.setAttribute("enable-search", "");
  setup?.(ui);
  document.body.appendChild(ui);
  await ui.ready;
  addLayers(ui);
  return ui;
}

/**
 * 欄で Enter を押す。ブラウザは、keydown が止められなければ form を送る（暗黙の送信）。jsdom は暗黙の送信を
 * しないので、止められなかったときだけ requestSubmit で同じ経路（form の submit）を通す。
 */
function pressEnter(ui: Ui, init: KeyboardEventInit = {}): KeyboardEvent {
  const evt = new KeyboardEvent("keydown", {
    key: "Enter",
    code: "Enter",
    keyCode: 13,
    bubbles: true,
    cancelable: true,
    composed: true,
    ...init
  });
  input(ui).dispatchEvent(evt);
  if (!evt.defaultPrevented) form(ui).requestSubmit();
  return evt;
}

/** 欄に語を入れる（input イベントも起こす。これだけでは何も送られない）。 */
function type(ui: Ui, text: string) {
  input(ui).value = text;
  input(ui).dispatchEvent(new Event("input", { bubbles: true }));
}

function search(ui: Ui, text: string) {
  if (part(ui, "search-panel").hidden) searchButton(ui).click();
  type(ui, text);
  pressEnter(ui);
}

beforeEach(() => {
  history.replaceState(null, "", "http://localhost:3000/");
  localStorage.clear();
});
afterEach(() => {
  document.body.replaceChildren();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe("enable-search（検索を出す条件）", () => {
  it("共有の属性の表に enable-search があり、要素が監視し、プロパティと対応する", async () => {
    expect(
      MAPLAT_UI_ATTRIBUTES.find(d => d.attr === "enable-search")
    ).toMatchObject({ prop: "enableSearch", kind: "boolean" });
    const cls = customElements.get(MAPLAT_UI_TAG) as unknown as {
      observedAttributes: string[];
    };
    expect(cls.observedAttributes).toContain("enable-search");
    const ui = document.createElement(MAPLAT_UI_TAG) as Ui;
    expect(ui.enableSearch).toBeUndefined();
    ui.enableSearch = true;
    expect(ui.hasAttribute("enable-search")).toBe(true);
    expect(ui.enableSearch).toBe(true);
    ui.enableSearch = false;
    expect(ui.enableSearch).toBe(false);
  });

  it("未指定・偽は検索のボタンを出さない。真は出す", async () => {
    const unset = await mountUi(u => u.removeAttribute("enable-search"));
    expect(part(unset, "search").hidden).toBe(true);
    expect(part(unset, "search-panel").hidden).toBe(true);
    const off = await mountUi(u => u.setAttribute("enable-search", "false"));
    expect(part(off, "search").hidden).toBe(true);
    const on = await mountUi(u => u.setAttribute("enable-search", "true"));
    expect(part(on, "search").hidden).toBe(false);
    expect(searchButton(on).title).toBe("Search markers");
    expect(searchButton(on).getAttribute("aria-label")).toBe("Search markers");
    // パネルは押すまで閉じている
    expect(part(on, "search-panel").hidden).toBe(true);
  });

  it("地図の準備ができるまでは検索のボタンを出さない", async () => {
    const ui = document.createElement(MAPLAT_UI_TAG) as Ui;
    ui.setting = structuredClone(SETTING);
    ui.setAttribute("enable-search", "");
    document.body.appendChild(ui);
    expect(part(ui, "search").hidden).toBe(true);
    await ui.ready;
    expect(part(ui, "search").hidden).toBe(false);
  });

  it("起動後に偽にすると、パネルを閉じて結果も消す", async () => {
    const ui = await mountUi();
    search(ui, "castle");
    expect(rows(ui)).toHaveLength(1);
    ui.enableSearch = false;
    expect(part(ui, "search").hidden).toBe(true);
    expect(part(ui, "search-panel").hidden).toBe(true);
    expect(rows(ui)).toHaveLength(0);
    expect(status(ui)).toBe("");
    expect(input(ui).value).toBe("");
    ui.enableSearch = true;
    expect(part(ui, "search").hidden).toBe(false);
    expect(part(ui, "search").hasAttribute("data-has-results")).toBe(false);
  });

  it("要素を外すと、パネルを閉じて結果も消す", async () => {
    const ui = await mountUi();
    search(ui, "castle");
    ui.remove();
    await Promise.resolve();
    expect(part(ui, "search-panel").hidden).toBe(true);
    expect(rows(ui)).toHaveLength(0);
  });
});

describe("パネルの開閉（モーダルにしない）", () => {
  it("検索のボタンで開き、欄にフォーカスが入る。もう一度押すと閉じる", async () => {
    const ui = await mountUi();
    const button = searchButton(ui);
    const panel = part(ui, "search-panel");
    expect(button.getAttribute("aria-expanded")).toBe("false");
    expect(button.getAttribute("aria-controls")).toBe(panel.id);
    button.click();
    expect(panel.hidden).toBe(false);
    expect(button.getAttribute("aria-expanded")).toBe("true");
    expect(shadow(ui).activeElement).toBe(input(ui));
    button.click();
    expect(panel.hidden).toBe(true);
    expect(button.getAttribute("aria-expanded")).toBe("false");
  });

  it("モーダルではない: role は search で、背景を inert にしない", async () => {
    const ui = await mountUi();
    searchButton(ui).click();
    const panel = part(ui, "search-panel");
    expect(panel.getAttribute("role")).toBe("search");
    expect(panel.getAttribute("aria-label")).toBe("Search markers");
    expect(panel.hasAttribute("aria-modal")).toBe(false);
    expect(panel.classList.contains("modal")).toBe(false);
    expect(shadow(ui).querySelectorAll("[inert]")).toHaveLength(0);
    expect(ui.querySelectorAll("[inert]")).toHaveLength(0);
  });

  it("欄の属性: Enter の表示・自動補完なし・200 文字まで", async () => {
    const ui = await mountUi();
    const el = input(ui);
    expect(el.type).toBe("search");
    expect(el.getAttribute("enterkeyhint")).toBe("search");
    expect(el.getAttribute("autocomplete")).toBe("off");
    expect(el.maxLength).toBe(200);
    expect(el.placeholder).toBe("Search markers on this map");
    expect(el.getAttribute("aria-label")).toBe("Search markers on this map");
    expect(part(ui, "search-submit").textContent).toBe("Search");
    expect((part(ui, "search-submit") as HTMLButtonElement).type).toBe(
      "submit"
    );
  });

  it("閉じるボタンと Esc で閉じ、フォーカスは検索のボタンへ戻る", async () => {
    const ui = await mountUi();
    searchButton(ui).click();
    part(ui, "search-close").click();
    expect(part(ui, "search-panel").hidden).toBe(true);
    expect(shadow(ui).activeElement).toBe(searchButton(ui));
    searchButton(ui).click();
    input(ui).dispatchEvent(
      new KeyboardEvent("keydown", {
        key: "Escape",
        bubbles: true,
        composed: true
      })
    );
    expect(part(ui, "search-panel").hidden).toBe(true);
    expect(shadow(ui).activeElement).toBe(searchButton(ui));
  });

  it("パネルの外で押した Esc では閉じない", async () => {
    const ui = await mountUi();
    searchButton(ui).click();
    part(ui, "home")
      .querySelector("button")!
      .dispatchEvent(
        new KeyboardEvent("keydown", {
          key: "Escape",
          bubbles: true,
          composed: true
        })
      );
    expect(part(ui, "search-panel").hidden).toBe(false);
  });

  it("閉じても結果は残り、検索のボタンに印が付く。開き直すと同じ一覧が出る", async () => {
    const ui = await mountUi();
    search(ui, "castle");
    expect(part(ui, "search").hasAttribute("data-has-results")).toBe(true);
    part(ui, "search-close").click();
    expect(part(ui, "search").hasAttribute("data-has-results")).toBe(true);
    searchButton(ui).click();
    expect(rowNames(ui)).toEqual(["Castle"]);
    expect(input(ui).value).toBe("castle");
  });

  it("モーダル（POI の吹き出し）が開いている間は、パネルも背景として inert になる", async () => {
    const ui = await mountUi();
    searchButton(ui).click();
    ui.openMarker("main#p1");
    expect(part(ui, "poi-modal").hidden).toBe(false);
    expect(part(ui, "search-panel").hasAttribute("inert")).toBe(true);
    part(ui, "poi-close").click();
    expect(part(ui, "search-panel").hasAttribute("inert")).toBe(false);
  });
});

describe("送り方（Enter と「検索」ボタンだけ）", () => {
  it("打つだけ（input）では何も探さない", async () => {
    const ui = await mountUi();
    searchButton(ui).click();
    type(ui, "castle");
    input(ui).dispatchEvent(new Event("change", { bubbles: true }));
    expect(rows(ui)).toHaveLength(0);
    expect(status(ui)).toBe("");
  });

  it("Enter で探す", async () => {
    const ui = await mountUi();
    searchButton(ui).click();
    type(ui, "castle");
    const evt = pressEnter(ui);
    expect(evt.defaultPrevented).toBe(false);
    expect(rowNames(ui)).toEqual(["Castle"]);
  });

  it("「検索」ボタンで探す", async () => {
    const ui = await mountUi();
    searchButton(ui).click();
    type(ui, "castle");
    part(ui, "search-submit").click();
    expect(rowNames(ui)).toEqual(["Castle"]);
  });

  it("Chrome の順（変換の確定の Enter の keydown が isComposing: true・key は Process）では送らない", async () => {
    const ui = await mountUi();
    searchButton(ui).click();
    const el = input(ui);
    el.dispatchEvent(new CompositionEvent("compositionstart", { data: "" }));
    type(ui, "castle");
    const evt = pressEnter(ui, {
      key: "Process",
      code: "Enter",
      keyCode: 229,
      isComposing: true
    });
    expect(evt.defaultPrevented).toBe(true);
    el.dispatchEvent(new CompositionEvent("compositionend", { data: "城" }));
    el.dispatchEvent(new Event("input", { bubbles: true }));
    expect(rows(ui)).toHaveLength(0);
    expect(status(ui)).toBe("");
    // 確定した後の Enter では送る
    expect(pressEnter(ui).defaultPrevented).toBe(false);
    expect(rowNames(ui)).toEqual(["Castle"]);
  });

  it("Safari の順（compositionend の後に keydown が来て isComposing: false・keyCode: 229）でも送らない", async () => {
    const ui = await mountUi();
    searchButton(ui).click();
    const el = input(ui);
    el.dispatchEvent(new CompositionEvent("compositionstart", { data: "" }));
    type(ui, "castle");
    el.dispatchEvent(new CompositionEvent("compositionend", { data: "城" }));
    const evt = pressEnter(ui, {
      key: "Enter",
      code: "Enter",
      keyCode: 229,
      isComposing: false
    });
    expect(evt.defaultPrevented).toBe(true);
    expect(rows(ui)).toHaveLength(0);
    expect(status(ui)).toBe("");
    expect(pressEnter(ui).defaultPrevented).toBe(false);
    expect(rowNames(ui)).toEqual(["Castle"]);
  });

  it("変換中の Enter 以外のキー（keyCode: 229）は止めない（変換の入力を妨げない）", async () => {
    const ui = await mountUi();
    searchButton(ui).click();
    const evt = new KeyboardEvent("keydown", {
      key: "Process",
      code: "KeyA",
      keyCode: 229,
      isComposing: true,
      bubbles: true,
      cancelable: true
    });
    input(ui).dispatchEvent(evt);
    expect(evt.defaultPrevented).toBe(false);
  });

  it("空（空白だけ）なら探さず、入力を促す文を状態の行に出す", async () => {
    const ui = await mountUi();
    search(ui, "castle");
    search(ui, "   ");
    expect(rows(ui)).toHaveLength(0);
    expect(status(ui)).toBe("Enter a search term");
    expect(part(ui, "search-clear").hidden).toBe(true);
  });
});

describe("結果の一覧", () => {
  it("種類の見出しと件数、状態の行の件数を出す", async () => {
    const ui = await mountUi();
    search(ui, "castle");
    expect(parts(ui, "search-group")).toHaveLength(1);
    expect(part(ui, "search-group-title").textContent).toBe(
      "Markers on this map (1)"
    );
    expect(status(ui)).toBe("Markers on this map: 1");
    const st = part(ui, "search-status");
    expect(st.getAttribute("role")).toBe("status");
    expect(st.getAttribute("aria-live")).toBe("polite");
    const row = rows(ui)[0];
    expect(row.querySelector(".name")!.textContent).toBe("Castle");
    expect(row.querySelector(".sub")!.textContent).toBe("1 Castle Street");
    expect(row.getAttribute("aria-expanded")).toBe("false");
  });

  it("0 件なら、入れた語を文字として書く（HTML にしない）", async () => {
    const ui = await mountUi();
    search(ui, "<b>none</b>");
    expect(rows(ui)).toHaveLength(0);
    expect(status(ui)).toBe("No results for: <b>none</b>");
    expect(part(ui, "search-status").querySelector("b")).toBeNull();
    expect(part(ui, "search-clear").hidden).toBe(true);
  });

  it("1 種類 10 件を超えたら「さらに表示（残り n 件）」を出し、押すと残りを出して足した行へフォーカスする", async () => {
    const ui = await mountUi();
    search(ui, "temple");
    // 12 件の寺と、説明に temple を含む非表示の層の 1 件
    expect(part(ui, "search-group-title").textContent).toBe(
      "Markers on this map (13)"
    );
    expect(status(ui)).toBe("Markers on this map: 13");
    expect(rows(ui)).toHaveLength(10);
    const more = part(ui, "search-more");
    expect(more.textContent).toBe("Show more (3 left)");
    more.click();
    expect(rows(ui)).toHaveLength(13);
    expect(shadow(ui).querySelector('[part~="search-more"]')).toBeNull();
    expect(shadow(ui).activeElement).toBe(rows(ui)[10]);
  });

  it("上限（50 件）に届いたら、ほかにもありうることを書く", async () => {
    const ui = await mountUi();
    (ui.app as any).addPoiLayer("many", {
      name: "Many",
      pois: Array.from({ length: 60 }, (_, i) => ({
        id: `stone-${i}`,
        namespaceID: `many#stone-${i}`,
        name: `Stone ${i}`
      }))
    });
    search(ui, "stone");
    expect(status(ui)).toBe(
      "Markers on this map: 50 or more (showing the first 50)"
    );
    expect(part(ui, "search-group-title").textContent).toBe(
      "Markers on this map (50+)"
    );
  });

  it("名前は文字として入れる（POI の値を HTML にしない）。行に画像を置かない", async () => {
    const ui = await mountUi();
    search(ui, "shrine");
    expect(rowNames(ui)).toEqual(['<img src=x onerror="alert(1)">Shrine']);
    const panel = part(ui, "search-panel");
    expect(panel.querySelector("img")).toBeNull();
    search(ui, "temple");
    part(ui, "search-more").click();
    expect(panel.querySelector("img")).toBeNull();
  });

  it("非表示のレイヤーのマーカーにも当たり、行に「非表示のレイヤー」の印を付ける", async () => {
    const ui = await mountUi();
    search(ui, "shrine");
    expect(rows(ui)[0].querySelector(".search-badge")!.textContent).toBe(
      "Hidden layer"
    );
    search(ui, "castle");
    expect(rows(ui)[0].querySelector(".search-badge")).toBeNull();
  });

  it("新しい検索は前の一覧を置き換える", async () => {
    const ui = await mountUi();
    search(ui, "castle");
    search(ui, "temple 3");
    expect(rowNames(ui)).toEqual(["Temple 3"]);
  });

  it("「検索結果を消す」は状態の行にあり、押すと一覧・状態・ボタンの印を消してフォーカスを欄へ移す", async () => {
    const ui = await mountUi();
    search(ui, "castle");
    const clear = part(ui, "search-clear");
    expect(clear.hidden).toBe(false);
    expect(clear.textContent).toBe("Clear search results");
    expect(clear.parentElement).toBe(part(ui, "search-status").parentElement);
    clear.click();
    expect(rows(ui)).toHaveLength(0);
    expect(status(ui)).toBe("");
    expect(clear.hidden).toBe(true);
    expect(part(ui, "search").hasAttribute("data-has-results")).toBe(false);
    expect(shadow(ui).activeElement).toBe(input(ui));
    // 語は残る（同じ語でもう一度検索できる）
    expect(input(ui).value).toBe("castle");
  });
});

describe("行を開く（詳しい情報とマーカーの選択）", () => {
  it("行を押すと下に本文が開き、マーカーを選ぶ。もう一度押すと閉じて選択を外す", async () => {
    const ui = await mountUi();
    const app = getMockLayerAController(ui.app!)!;
    search(ui, "castle");
    const row = rows(ui)[0];
    row.click();
    expect(row.getAttribute("aria-expanded")).toBe("true");
    const detail = part(ui, "search-result-detail");
    expect(detail.hidden).toBe(false);
    expect(row.getAttribute("aria-controls")).toBe(detail.id);
    expect(detail.textContent).toContain("1 Castle Street");
    expect(part(ui, "search-open-marker").textContent).toBe(
      "Open marker details"
    );
    expect(app.selectedMarker).toBe("main#p1");
    // 吹き出し（モーダル）は開かない
    expect(part(ui, "poi-modal").hidden).toBe(true);
    row.click();
    expect(row.getAttribute("aria-expanded")).toBe("false");
    expect(detail.hidden).toBe(true);
    expect(app.selectedMarker).toBeUndefined();
  });

  it("ほかの行を押すと、前の行は閉じる", async () => {
    const ui = await mountUi();
    const app = getMockLayerAController(ui.app!)!;
    search(ui, "temple");
    rows(ui)[0].click();
    rows(ui)[1].click();
    expect(rows(ui).map(r => r.getAttribute("aria-expanded"))).toEqual([
      "false",
      "true",
      ...Array(8).fill("false")
    ]);
    expect(
      parts(ui, "search-result-detail").filter(d => !d.hidden)
    ).toHaveLength(1);
    expect(app.selectedMarker).toBe("temples#temple-2");
  });

  it("「マーカーの詳しい情報を開く」で吹き出しが開く。閉じると行は開いたままで、マーカーは選ばれたまま、フォーカスは押したボタンへ戻る", async () => {
    const ui = await mountUi();
    const app = getMockLayerAController(ui.app!)!;
    search(ui, "castle");
    rows(ui)[0].click();
    const open = part(ui, "search-open-marker");
    open.focus();
    open.click();
    expect(part(ui, "poi-modal").hidden).toBe(false);
    expect(part(ui, "poi-title").textContent).toBe("Castle");
    part(ui, "poi-close").click();
    expect(part(ui, "poi-modal").hidden).toBe(true);
    expect(rows(ui)[0].getAttribute("aria-expanded")).toBe("true");
    expect(app.selectedMarker).toBe("main#p1");
    expect(shadow(ui).activeElement).toBe(open);
  });

  it("地図でほかのマーカーの吹き出しを開いて閉じたら、選択は外れているので行も閉じる", async () => {
    const ui = await mountUi();
    const app = getMockLayerAController(ui.app!)!;
    search(ui, "castle");
    rows(ui)[0].click();
    app.fire("clickMarkers", [
      { namespaceID: "temples#temple-1", id: "temple-1", name: "Temple 1" }
    ]);
    part(ui, "poi-close").click();
    expect(app.selectedMarker).toBeUndefined();
    expect(rows(ui)[0].getAttribute("aria-expanded")).toBe("false");
  });

  it("新しい検索・結果を消す操作で、開いていた行のマーカーの選択を外す", async () => {
    const ui = await mountUi();
    const app = getMockLayerAController(ui.app!)!;
    search(ui, "castle");
    rows(ui)[0].click();
    search(ui, "temple");
    expect(app.selectedMarker).toBeUndefined();
    rows(ui)[0].click();
    expect(app.selectedMarker).toBe("temples#temple-1");
    part(ui, "search-clear").click();
    expect(app.selectedMarker).toBeUndefined();
  });

  it("状態 URL に検索の語・開いた行を書かない", async () => {
    const ui = await mountUi(u => u.setAttribute("state-url", ""));
    search(ui, "castle");
    rows(ui)[0].click();
    expect(location.hash).not.toContain("castle");
    expect(location.hash).not.toContain("om:");
  });
});

describe("ほかの機能との関係", () => {
  it("マーカーを隠している間は、理由と「マーカーを表示する」を出す。押すと表示に戻す", async () => {
    const ui = await mountUi();
    search(ui, "castle");
    const notice = part(ui, "search-notice");
    expect(notice.hidden).toBe(true);
    ui.setHideMarker(true);
    expect(notice.hidden).toBe(false);
    expect(notice.textContent).toContain("Markers are hidden");
    const show = part(ui, "search-show-markers");
    expect(show.textContent).toBe("Show markers");
    show.click();
    expect(notice.hidden).toBe(true);
    expect(
      (getMockLayerAController(ui.app!) as any).stateBuffer.hideMarker
    ).toBe(0);
    expect(shadow(ui).activeElement).toBe(input(ui));
  });

  it("隠している間に検索しても、同じ知らせを出す。結果が無ければ出さない", async () => {
    const ui = await mountUi();
    ui.setHideMarker(true);
    searchButton(ui).click();
    expect(part(ui, "search-notice").hidden).toBe(true);
    search(ui, "castle");
    expect(part(ui, "search-notice").hidden).toBe(false);
    search(ui, "no-such-marker");
    expect(part(ui, "search-notice").hidden).toBe(true);
  });

  it("地図を切り替えたら、同じ語でこの地図のマーカーを探し直す", async () => {
    const ui = await mountUi();
    const app = ui.app! as any;
    search(ui, "temple 12");
    expect(rowNames(ui)).toEqual(["Temple 12"]);
    rows(ui)[0].click();
    expect(getMockLayerAController(app)!.selectedMarker).toBe(
      "temples#temple-12"
    );
    app.removePoiLayer("temples");
    app.addPoiLayer("temples2", {
      name: "Temples 2",
      pois: [{ id: "n1", namespaceID: "temples2#n1", name: "New Temple 12" }]
    });
    await app.changeMap("old2");
    expect(rowNames(ui)).toEqual(["New Temple 12"]);
    expect(status(ui)).toBe("Markers on this map: 1");
    // 開いていた行のマーカーはもう無いので、選択を外す
    expect(getMockLayerAController(app)!.selectedMarker).toBeUndefined();
  });

  it("言語を変えたら、文言と一覧を今の言語で描き直す（開いた行は開いたまま）", async () => {
    const ui = await mountUi();
    search(ui, "castle");
    rows(ui)[0].click();
    ui.setAttribute("lang", "ja");
    await vi.waitFor(() =>
      expect(searchButton(ui).title).toBe("マーカーを検索")
    );
    expect(input(ui).placeholder).toBe("この地図のマーカーを検索");
    expect(part(ui, "search-submit").textContent).toBe("検索");
    expect(part(ui, "search-clear").textContent).toBe("検索結果を消す");
    // 「castle」は日本語の名前（城）には当たらないが、住所・説明にも無いので 0 件になる
    expect(status(ui)).toBe("見つかりませんでした: castle");
    search(ui, "城");
    expect(rowNames(ui)).toEqual(["城"]);
    expect(status(ui)).toBe("この地図のマーカー 1 件");
    rows(ui)[0].click();
    ui.setAttribute("lang", "en");
    await vi.waitFor(() =>
      expect(searchButton(ui).title).toBe("Search markers")
    );
    // 「城」は英語の名前に当たらない
    expect(status(ui)).toBe("No results for: 城");
  });

  it("マーカー一覧のボタンと一覧は変わらない（検索の印のレイヤーは、マーカー一覧に載らない。結果を消すとレイヤーも消える）", async () => {
    const ui = await mountUi(u => u.setAttribute("enable-marker-list", ""));
    const before = (ui.app as any)
      .listPoiLayers(false, false)
      .map((l: any) => l.id);
    search(ui, "temple");
    rows(ui)[0].click();
    // 当たったマーカーを囲む輪を描く、予約のレイヤーが 1 つ足される
    expect(
      (ui.app as any).listPoiLayers(false, false).map((l: any) => l.id)
    ).toEqual([...before, "maplat-ui-search"]);
    expect(part(ui, "marker-list").hidden).toBe(false);
    part(ui, "search-close").click();
    part(ui, "marker-list").querySelector("button")!.click();
    expect(part(ui, "marker-list-layers").textContent).not.toContain(
      "maplat-ui-search"
    );
    expect(
      part(ui, "marker-list-layers").querySelectorAll("li.layer")
    ).toHaveLength(before.length);
    part(ui, "marker-list-close").click();
    part(ui, "search").querySelector("button")!.click();
    part(ui, "search-clear").click();
    expect(
      (ui.app as any).listPoiLayers(false, false).map((l: any) => l.id)
    ).toEqual(before);
  });

  it("ヘルプに検索の行を出す（検索を出しているときだけ）。アイコンは虫めがね", async () => {
    const on = await mountUi();
    part(on, "help").querySelector("button")!.click();
    const body = part(on, "help-body");
    const line = Array.from(body.querySelectorAll("li")).find(li =>
      li.textContent!.includes("searches the markers on this map")
    );
    expect(line).toBeTruthy();
    expect(line!.textContent).not.toContain("${");
    expect(line!.querySelector(".help-icon svg")).not.toBeNull();
    // 全体の図にも検索のボタンが載る
    expect(
      body.querySelector('.help-figure [data-control="search"]')
    ).not.toBeNull();
    part(on, "help-close").click();
    on.enableSearch = false;
    part(on, "help").querySelector("button")!.click();
    expect(part(on, "help-body").textContent).not.toContain(
      "searches the markers on this map"
    );
    expect(
      part(on, "help-body").querySelector(
        '.help-figure [data-control="search"]'
      )
    ).toBeNull();
  });
});

describe("外へ送らない（マーカーの検索は端末の中だけ）", () => {
  it("src/element/search.ts は通信・読み込みの API を含まない", () => {
    const source = readFileSync(
      resolve(__dirname, "../src/element/search.ts"),
      "utf-8"
    )
      .replace(/\/\*[\s\S]*?\*\//g, "")
      .replace(/^\s*\/\/.*$/gm, "");
    for (const word of [
      "fetch",
      "XMLHttpRequest",
      "sendBeacon",
      "WebSocket",
      "EventSource",
      "navigator",
      "new Image",
      'createElement("img")',
      'createElement("script")',
      'createElement("iframe")',
      "import(",
      ".src =",
      "Worker",
      "postMessage",
      "BroadcastChannel",
      "localStorage",
      "sessionStorage",
      "indexedDB",
      "document.cookie",
      "window.open",
      "location"
    ])
      expect(source.includes(word), word).toBe(false);
    // import は型と、同じく通信の口を持たない headless のマーカーの検索だけ
    const imports = Array.from(
      source.matchAll(/from\s*["']([^"']+)["']/g),
      m => m[1]
    );
    // 検索・経路の提供元を呼ぶ所は search-places.ts（検索）と search-route.ts（経路）に分けてある
    // （そこも、headless のセッションを通してだけ呼ぶ）
    expect(imports.sort()).toEqual([
      "../headless/memo-from-search",
      "../headless/poi-search",
      "./search-places",
      "./search-route",
      "@maplat/core/common"
    ]);
    expect(source).toMatch(
      /import type \{[^}]*\} from "@maplat\/core\/common"/
    );
  });

  it("開く・打つ・検索する・行を開く・消す・閉じるの間、通信の口が 1 回も呼ばれない", async () => {
    const ui = await mountUi();
    const calls: string[] = [];
    const trap = (name: string) =>
      function (this: unknown, ...args: unknown[]) {
        calls.push(`${name}: ${JSON.stringify(args)}`);
        throw new Error(`${name} must not be called by the marker search`);
      };
    vi.stubGlobal("fetch", trap("fetch"));
    vi.stubGlobal("XMLHttpRequest", trap("XMLHttpRequest"));
    vi.stubGlobal("WebSocket", trap("WebSocket"));
    vi.stubGlobal("EventSource", trap("EventSource"));
    vi.stubGlobal("Image", trap("Image"));
    const beacon = vi.fn(trap("sendBeacon"));
    Object.defineProperty(navigator, "sendBeacon", {
      configurable: true,
      value: beacon
    });
    try {
      searchButton(ui).click();
      type(ui, CANARY);
      pressEnter(ui);
      // 目印は説明に入れてある（説明に当たる）
      expect(rowNames(ui)).toEqual(["Castle"]);
      rows(ui)[0].click();
      search(ui, "temple");
      part(ui, "search-more").click();
      rows(ui)[11].click();
      part(ui, "search-clear").click();
      part(ui, "search-close").click();
      searchButton(ui).click();
      await new Promise(r => setTimeout(r, 0));
    } finally {
      delete (navigator as any).sendBeacon;
    }
    expect(calls).toEqual([]);
    expect(beacon).not.toHaveBeenCalled();
  });

  it("検索の語・マーカーの中身を、URL・localStorage・要素の属性に書かない", async () => {
    const ui = await mountUi(u => {
      u.setAttribute("state-url", "");
      u.setAttribute("restore-session", "");
    });
    search(ui, CANARY);
    rows(ui)[0].click();
    const stored = JSON.stringify(
      Object.fromEntries(
        Array.from({ length: localStorage.length }, (_, i) => {
          const key = localStorage.key(i)!;
          return [key, localStorage.getItem(key)];
        })
      )
    );
    expect(stored).not.toContain(CANARY);
    expect(location.href).not.toContain(CANARY);
    expect(
      ui
        .getAttributeNames()
        .map(n => ui.getAttribute(n))
        .join("\n")
    ).not.toContain(CANARY);
  });
});
