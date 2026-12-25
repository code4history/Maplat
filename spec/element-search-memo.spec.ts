// @vitest-environment jsdom
// <maplat-ui> の検索結果の地図メモへの取り込み（結果の行を開いたときの「メモに追加」）の単体テスト。
// 提供元は偽物（本物の外の API は呼ばない）。
//   - enable-memo のときだけ「メモに追加」が出る（提供元の結果にも、地図のマーカーの当たりにも）
//   - 押すと、題が結果の名前・本文が補足・種類・出典・位置が結果の経緯度のメモが入り、知らせと地図の印が出る
//   - 同じ結果は 2 回足さず知らせる・上限なら理由を出す
import { describe, it, expect, afterEach, beforeEach, vi } from "vitest";
import { defineMockMaplatApp } from "@maplat/core/conformance";
import { MAPLAT_UI_TAG } from "@maplat/core/common";
import { defineMaplatUi, type MaplatUiElement } from "../src/element";
import { MEMO_LAYER_ID } from "../src/element/memo";
import {
  MEMO_MAX_COUNT,
  memoStorageKey,
  type LocationSearchResponse,
  type MaplatLocationProvider
} from "../src/headless";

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

const RESPONSE: LocationSearchResponse = {
  results: [
    {
      name: "Sample Bakery",
      group: "poi",
      detail: "2 Sample Street",
      lnglat: [139.705, 35.705],
      attribution: "© Sample Places"
    }
  ],
  attributions: ["© Sample Map Data contributors"]
};

const provider = (): MaplatLocationProvider => ({
  id: "sample",
  attributions: ["© Sample Provider"],
  search: async () => structuredClone(RESPONSE)
});

const shadow = (ui: Ui) => ui.shadowRoot!;
const part = (ui: Ui, name: string) =>
  shadow(ui).querySelector(`[part~="${name}"]`) as HTMLElement;
const parts = (ui: Ui, name: string) =>
  Array.from(shadow(ui).querySelectorAll<HTMLElement>(`[part~="${name}"]`));
const toast = (ui: Ui) => shadow(ui).querySelector(".toast")?.textContent ?? "";
const addButtons = (ui: Ui) => parts(ui, "search-add-memo");
const memoLayer = (ui: Ui) => (ui.app as any).getPoiLayer(MEMO_LAYER_ID);
const stored = () =>
  JSON.parse(localStorage.getItem(memoStorageKey("search-memo"))!);

const settle = async () => {
  for (let i = 0; i < 5; i++) await new Promise(r => setTimeout(r, 0));
};

async function mountUi(memo = true): Promise<Ui> {
  const ui = document.createElement(MAPLAT_UI_TAG) as Ui;
  ui.setting = structuredClone(SETTING);
  ui.setAttribute("app-id", "search-memo");
  if (memo) ui.setAttribute("enable-memo", "");
  ui.locationProviders = [provider()];
  document.body.appendChild(ui);
  await ui.ready;
  return ui;
}

async function search(ui: Ui, text: string) {
  (part(ui, "search").querySelector("button") as HTMLButtonElement).click();
  const input = part(ui, "search-input") as HTMLInputElement;
  input.value = text;
  input.dispatchEvent(new Event("input", { bubbles: true }));
  (part(ui, "search-form") as HTMLFormElement).requestSubmit();
  await settle();
}

/** 名前の行を開く。 */
async function openRow(ui: Ui, name: string) {
  const row = parts(ui, "search-result").find(
    r => r.querySelector(".name")?.textContent === name
  );
  expect(row).toBeTruthy();
  row!.click();
  await settle();
}

beforeEach(() => {
  history.replaceState(null, "", "http://localhost:3000/");
  localStorage.clear();
});
afterEach(() => {
  document.body.replaceChildren();
  vi.restoreAllMocks();
});

describe("検索結果 → 地図メモ", () => {
  it("提供元の結果: 押すと、名前・補足・種類・出典・位置のメモが入り、知らせと地図の印が出る", async () => {
    const ui = await mountUi();
    await search(ui, "bakery");
    await openRow(ui, "Sample Bakery");
    expect(addButtons(ui)).toHaveLength(1);
    expect(addButtons(ui)[0].textContent).toBe("Add to notes");
    expect(addButtons(ui)[0].getAttribute("aria-label")).toBe(
      "Add “Sample Bakery” to notes"
    );
    addButtons(ui)[0].click();
    const [memo] = stored().memos;
    expect(memo.title).toBe("Sample Bakery");
    expect(memo.lnglat).toEqual([139.705, 35.705]);
    expect(memo.body).toContain("2 Sample Street");
    expect(memo.body).toContain("Attribution: © Sample Provider");
    expect(memo.body).toContain("Attribution: © Sample Map Data contributors");
    expect(memo.body).toContain("Attribution: © Sample Places");
    expect(toast(ui)).toBe("Added the note “Sample Bakery”");
    expect(memoLayer(ui).pois).toHaveLength(1);
  });

  it("地図のマーカーの当たり: 押すと、名前・住所・位置のメモが入る", async () => {
    const ui = await mountUi();
    await search(ui, "castle");
    await openRow(ui, "Sample Castle");
    expect(addButtons(ui)).toHaveLength(1);
    addButtons(ui)[0].click();
    const [memo] = stored().memos;
    expect(memo.title).toBe("Sample Castle");
    expect(memo.body).toBe("1 Castle Street");
    expect(memo.lnglat).toEqual([139.71, 35.71]);
    expect(memoLayer(ui).pois).toHaveLength(1);
  });

  it("同じ結果は 2 回足さず、知らせる", async () => {
    const ui = await mountUi();
    await search(ui, "bakery");
    await openRow(ui, "Sample Bakery");
    addButtons(ui)[0].click();
    // 押した場所のそばで「追加済み」になり、押せない
    expect(addButtons(ui)[0].textContent).toBe("Added to notes");
    expect(addButtons(ui)[0].getAttribute("aria-disabled")).toBe("true");
    expect((addButtons(ui)[0] as HTMLButtonElement).disabled).toBe(false);
    // 押し直しても何もしない
    addButtons(ui)[0].click();
    expect(stored().memos).toHaveLength(1);
    // 行を開き直すと、最初から「追加済み」（足されていない）
    await openRow(ui, "Sample Bakery");
    await openRow(ui, "Sample Bakery");
    expect(addButtons(ui)[0].getAttribute("aria-disabled")).toBe("true");
    // 押せる状態に戻して押しても、足さずに知らせる
    addButtons(ui)[0].removeAttribute("aria-disabled");
    addButtons(ui)[0].click();
    expect(stored().memos).toHaveLength(1);
    expect(toast(ui)).toContain("already exists");
    expect(memoLayer(ui).pois).toHaveLength(1);
  });

  it("上限（500 件）なら足さず、理由を出す", async () => {
    const ui = await mountUi();
    const memos = Array.from({ length: MEMO_MAX_COUNT }, (_, i) => ({
      id: `m${i}`,
      title: `m${i}`,
      body: "",
      lnglat: [139, 35],
      createdAt: "2027-02-01T00:00:00Z",
      updatedAt: "2027-02-01T00:00:00Z"
    }));
    localStorage.setItem(
      memoStorageKey("search-memo"),
      JSON.stringify({ version: 1, visible: true, memos })
    );
    // 保存先の変更を取り込む（ほかのタブが書いたものと同じ道）
    window.dispatchEvent(
      new StorageEvent("storage", { key: memoStorageKey("search-memo") })
    );
    await search(ui, "bakery");
    await openRow(ui, "Sample Bakery");
    addButtons(ui)[0].click();
    expect(stored().memos).toHaveLength(MEMO_MAX_COUNT);
    expect(toast(ui)).toBe(
      `You can keep up to ${MEMO_MAX_COUNT} notes. Delete a note you no longer need to add more`
    );
    // 足せなかったときは、押し直せる
    expect(addButtons(ui)[0].getAttribute("aria-disabled")).toBeNull();
  });

  it("enable-memo が無ければ「メモに追加」は出ない。後から付けると出る", async () => {
    const ui = await mountUi(false);
    await search(ui, "bakery");
    await openRow(ui, "Sample Bakery");
    expect(addButtons(ui)).toHaveLength(0);
    expect(localStorage.getItem(memoStorageKey("search-memo"))).toBeNull();
    ui.setAttribute("enable-memo", "");
    await settle();
    await search(ui, "bakery");
    await openRow(ui, "Sample Bakery");
    expect(addButtons(ui)).toHaveLength(1);
  });

  it("行を開いたとき、同じメモが既にあれば最初から「追加済み」になる", async () => {
    const ui = await mountUi();
    await search(ui, "bakery");
    await openRow(ui, "Sample Bakery");
    addButtons(ui)[0].click();
    await openRow(ui, "Sample Bakery");
    await openRow(ui, "Sample Bakery");
    expect(addButtons(ui)[0].textContent).toBe("Added to notes");
    expect(addButtons(ui)[0].getAttribute("aria-disabled")).toBe("true");
  });

  it("行を開いたまま enable-memo を外したら、押しても足さずにボタンを消す", async () => {
    const ui = await mountUi();
    await search(ui, "bakery");
    await openRow(ui, "Sample Bakery");
    const button = addButtons(ui)[0];
    ui.removeAttribute("enable-memo");
    await settle();
    if (button.isConnected) button.click();
    expect(localStorage.getItem(memoStorageKey("search-memo"))).toBeNull();
    expect(addButtons(ui)).toHaveLength(0);
  });
});
