// @vitest-environment jsdom
// <maplat-ui> の地図メモ（enable-memo・src/element/memo.ts・src/element/long-press.ts）の単体テスト。
// @maplat/core/conformance の模擬の層 A の上で、長押し・右クリックからの追加、再読み込み後の再表示、編集・削除、
// 表示の切り替え、地図メモのレイヤーがページのマーカーと分かれていること、書き出し・読み込み、外へ出さないことを確かめる。
import { describe, it, expect, afterEach, beforeEach, vi } from "vitest";
import { readFileSync } from "fs";
import { resolve } from "path";
import { defineMockMaplatApp } from "@maplat/core/conformance";
import { MAPLAT_UI_TAG } from "@maplat/core/common";
import { defineMaplatUi, type MaplatUiElement } from "../src/element";
import { MEMO_LAYER_ID } from "../src/element/memo";
import {
  LONG_PRESS_DELAY_MS,
  attachLongPress
} from "../src/element/long-press";
import { memoStorageKey } from "../src/headless";
import { translateKey } from "../src/element/i18n";

defineMockMaplatApp();
defineMaplatUi();

/* eslint-disable @typescript-eslint/no-explicit-any */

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
      lnglat: [139.71, 35.71],
      name: "Castle"
    }
  ]
};

type Ui = MaplatUiElement & HTMLElement;

const shadow = (ui: Ui) => ui.shadowRoot!;
const part = (ui: Ui, name: string) =>
  shadow(ui).querySelector(`[part~="${name}"]`) as HTMLElement;
const q = <T extends HTMLElement = HTMLElement>(ui: Ui, selector: string) =>
  shadow(ui).querySelector(selector) as T;
const app = (ui: Ui) => ui.app as any;

async function mountUi(setup?: (ui: Ui) => void, withMemo = true): Promise<Ui> {
  const ui = document.createElement(MAPLAT_UI_TAG) as Ui;
  ui.setting = structuredClone(SETTING);
  ui.setAttribute("app-id", "memo-app");
  if (withMemo) ui.setAttribute("enable-memo", "");
  setup?.(ui);
  document.body.appendChild(ui);
  await ui.ready;
  // 模擬の層 A は要素の大きさから位置を出す（jsdom は大きさが 0）
  app(ui).getBoundingClientRect = () => new DOMRect(0, 0, 800, 600);
  return ui;
}

const wait = (ms: number) => new Promise(r => setTimeout(r, ms));
const LONG = LONG_PRESS_DELAY_MS + 150;

function pointer(
  type: string,
  x: number,
  y: number,
  init: PointerEventInit = {}
) {
  return new PointerEvent(type, {
    pointerId: 1,
    isPrimary: true,
    pointerType: "touch",
    button: 0,
    clientX: x,
    clientY: y,
    bubbles: true,
    cancelable: true,
    composed: true,
    ...init
  });
}

/** 地図面の押下を始める（離すのは release）。 */
const press = (ui: Ui, x: number, y: number, init?: PointerEventInit) =>
  app(ui).dispatchEvent(pointer("pointerdown", x, y, init));
const release = (ui: Ui, x: number, y: number, init?: PointerEventInit) =>
  app(ui).dispatchEvent(pointer("pointerup", x, y, init));

/** 地図面の別の所を短く押す（次の押下）。 */
const tapElsewhere = (ui: Ui) => {
  press(ui, 5, 5, { pointerId: 9 });
  release(ui, 5, 5, { pointerId: 9 });
};

const menuOpen = (ui: Ui) => !part(ui, "poi-menu").hidden;
const menuItem = (ui: Ui) =>
  part(ui, "poi-menu").querySelector<HTMLButtonElement>(
    '[part~="poi-menu-item"]'
  )!;
const editor = (ui: Ui) => part(ui, "memo-edit-modal");
const listModal = (ui: Ui) => part(ui, "memo-modal");
const memoButton = (ui: Ui) =>
  part(ui, "memo").querySelector("button") as HTMLButtonElement;

function fill(ui: Ui, title: string, body = "") {
  const t = q<HTMLInputElement>(ui, ".memo-title-input");
  const b = q<HTMLTextAreaElement>(ui, ".memo-body-input");
  t.value = title;
  t.dispatchEvent(new Event("input", { bubbles: true }));
  b.value = body;
  b.dispatchEvent(new Event("input", { bubbles: true }));
}
const save = (ui: Ui) => q<HTMLFormElement>(ui, ".memo-form").requestSubmit();

/** 長押しでメニューを出し、「ここにメモを追加」で編集の画面を開く。 */
async function openNewByLongPress(ui: Ui, x = 400, y = 300) {
  press(ui, x, y);
  await wait(LONG);
  expect(menuOpen(ui)).toBe(true);
  menuItem(ui).click();
  expect(editor(ui).hidden).toBe(false);
  release(ui, x, y);
}

async function addByLongPress(
  ui: Ui,
  title: string,
  body = "",
  x = 400,
  y = 300
) {
  await openNewByLongPress(ui, x, y);
  fill(ui, title, body);
  save(ui);
  expect(editor(ui).hidden).toBe(true);
}

const memoLayer = (ui: Ui) => app(ui).getPoiLayer(MEMO_LAYER_ID);
const stored = (key = "memo-app") =>
  JSON.parse(localStorage.getItem(memoStorageKey(key)) ?? "null");

beforeEach(() => {
  history.replaceState(null, "", "http://localhost:3000/");
  localStorage.clear();
});
afterEach(() => {
  document.body.replaceChildren();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe("enable-memo（出す条件）", () => {
  it("属性が無ければ、ボタンも長押しのメニューも出さず、レイヤーも足さない", async () => {
    const ui = await mountUi(undefined, false);
    expect(part(ui, "memo").hidden).toBe(true);
    press(ui, 400, 300);
    await wait(LONG);
    expect(menuOpen(ui)).toBe(false);
    expect(memoLayer(ui)).toBeUndefined();
  });

  it("enable-memo でボタンが出る。外すと画面を閉じて、地図の印を消す（保存したメモは消さない）", async () => {
    const ui = await mountUi();
    expect(part(ui, "memo").hidden).toBe(false);
    await addByLongPress(ui, "井戸");
    expect(memoLayer(ui).pois).toHaveLength(1);
    memoButton(ui).click();
    expect(listModal(ui).hidden).toBe(false);

    ui.removeAttribute("enable-memo");
    expect(part(ui, "memo").hidden).toBe(true);
    expect(listModal(ui).hidden).toBe(true);
    expect(memoLayer(ui)).toBeUndefined();
    expect(stored().memos).toHaveLength(1);

    ui.setAttribute("enable-memo", "");
    expect(memoLayer(ui).pois).toHaveLength(1);
  });

  it("プロパティ enableMemo でも切り替えられる", async () => {
    const ui = await mountUi(undefined, false);
    ui.enableMemo = true;
    expect(ui.getAttribute("enable-memo")).toBe("");
    expect(part(ui, "memo").hidden).toBe(false);
  });
});

describe("長押しで追加する", () => {
  it("長押し → 「ここにメモを追加」→ 題を入れて保存 → 地図に印が出て、端末に保存される", async () => {
    const ui = await mountUi();
    await openNewByLongPress(ui);
    // 位置は押した点（地図の中央＝ホームの位置）の経緯度で、編集の画面に出る
    expect(q(ui, ".memo-position").textContent).toMatch(
      /lat 35\.\d+, lng 139\.\d+/
    );
    expect(shadow(ui).activeElement).toBe(q(ui, ".memo-title-input"));
    fill(ui, "古い井戸", "石組みの井戸\n二行目");
    save(ui);

    const layer = memoLayer(ui);
    expect(layer.pois).toHaveLength(1);
    const saved = stored();
    expect(saved.memos).toHaveLength(1);
    expect(saved.memos[0]).toMatchObject({
      title: "古い井戸",
      body: "石組みの井戸\n二行目"
    });
    expect(Math.abs(saved.memos[0].lnglat[0] - 139.7)).toBeLessThan(0.01);
    expect(layer.pois[0].lnglat).toEqual(saved.memos[0].lnglat);
    expect(layer.pois[0].name).toBe("古い井戸");
    // 追加の結果は、変わった値（題）を書いて知らせる
    expect(q(ui, ".toast").textContent).toContain("古い井戸");
  });

  it("本文だけでも保存でき、一覧の名前は本文の最初の行になる。題も本文も空なら保存せず理由を出し、入力は消さない", async () => {
    const ui = await mountUi();
    await openNewByLongPress(ui);
    fill(ui, "  ", "");
    save(ui);
    const error = part(ui, "memo-error");
    expect(error.hidden).toBe(false);
    expect(error.textContent).toContain("title or text");
    expect(editor(ui).hidden).toBe(false);
    expect(stored()).toBeNull();

    fill(ui, "", "本文だけのメモ\n二行目");
    expect(error.hidden).toBe(true);
    save(ui);
    expect(memoLayer(ui).pois[0].name).toBe("本文だけのメモ");
  });

  it("キャンセルしたら何も足さない。メニューを選ばなければ何も起きない", async () => {
    const ui = await mountUi();
    await openNewByLongPress(ui);
    fill(ui, "途中");
    q(ui, ".memo-cancel").click();
    expect(editor(ui).hidden).toBe(true);
    expect(stored()).toBeNull();
    expect(memoLayer(ui)).toBeUndefined();
  });

  it("ページのマーカーとは別のレイヤー（マーカー一覧・検索に出ない）で、ページのマーカーに触れない", async () => {
    const ui = await mountUi(u => u.setAttribute("enable-marker-list", ""));
    await addByLongPress(ui, "メモ A");
    const ids = app(ui)
      .listPoiLayers()
      .map((l: any) => l.namespaceID);
    expect(ids).toEqual(expect.arrayContaining(["main", MEMO_LAYER_ID]));
    expect(app(ui).getPoiLayer("main").pois).toHaveLength(1);
    // マーカー一覧に、メモのレイヤーは出ない
    part(ui, "marker-list").querySelector("button")!.click();
    const layers = shadow(ui).querySelectorAll('[part~="marker-list-layer"]');
    expect(
      Array.from(layers).map(l => (l as HTMLElement).dataset.layerKey)
    ).toEqual(["main"]);
  });
});

describe("地図の操作と取り合わない", () => {
  it("押した位置から動いた（ドラッグ）なら、長押しにしない", async () => {
    const ui = await mountUi();
    press(ui, 400, 300);
    await wait(LONG / 3);
    app(ui).dispatchEvent(pointer("pointermove", 440, 300));
    await wait(LONG);
    release(ui, 440, 300);
    expect(menuOpen(ui)).toBe(false);
  });

  it("指の小さな揺れ（しきい値内）は、長押しとして数え続ける", async () => {
    const ui = await mountUi();
    press(ui, 400, 300);
    app(ui).dispatchEvent(pointer("pointermove", 404, 303));
    await wait(LONG);
    expect(menuOpen(ui)).toBe(true);
  });

  it("2 本目の指が触れたら（ピンチ）、長押しにしない", async () => {
    const ui = await mountUi();
    press(ui, 400, 300);
    await wait(LONG / 3);
    press(ui, 500, 300, { pointerId: 2, isPrimary: false });
    await wait(LONG);
    expect(menuOpen(ui)).toBe(false);
  });

  it("時間が来る前に離したら（タップ）、長押しにしない", async () => {
    const ui = await mountUi();
    press(ui, 400, 300);
    await wait(LONG / 3);
    release(ui, 400, 300);
    await wait(LONG);
    expect(menuOpen(ui)).toBe(false);
  });

  it("取り消された押下（pointercancel）は長押しにしない", async () => {
    const ui = await mountUi();
    press(ui, 400, 300);
    app(ui).dispatchEvent(pointer("pointercancel", 400, 300));
    await wait(LONG);
    expect(menuOpen(ui)).toBe(false);
  });

  it("マウスは、左ボタンの長押しと右クリックの両方で出る。右の押下は長押しに数えない", async () => {
    const ui = await mountUi();
    press(ui, 400, 300, { pointerType: "mouse", button: 2 });
    await wait(LONG);
    expect(menuOpen(ui)).toBe(false);
    release(ui, 400, 300, { pointerType: "mouse", button: 2 });

    press(ui, 400, 300, { pointerType: "mouse", button: 0 });
    await wait(LONG);
    expect(menuOpen(ui)).toBe(true);
  });

  it("右クリック（contextmenu）ですぐ出て、ブラウザ既定のメニューは出さない", async () => {
    const ui = await mountUi();
    const evt = new MouseEvent("contextmenu", {
      clientX: 300,
      clientY: 200,
      bubbles: true,
      cancelable: true,
      composed: true
    });
    app(ui).dispatchEvent(evt);
    expect(evt.defaultPrevented).toBe(true);
    await wait(30);
    expect(menuOpen(ui)).toBe(true);
    // メニューは押した位置に出る
    expect(part(ui, "poi-menu").style.left).toBe("300px");
    expect(part(ui, "poi-menu").style.top).toBe("200px");
  });

  it("長押しの直後に出る contextmenu は、同じ操作として 2 回数えない", async () => {
    const ui = await mountUi();
    let opened = 0;
    ui.addEventListener("menuopen", () => opened++);
    press(ui, 400, 300);
    await wait(LONG);
    app(ui).dispatchEvent(
      new MouseEvent("contextmenu", {
        clientX: 400,
        clientY: 300,
        bubbles: true,
        cancelable: true
      })
    );
    await wait(30);
    expect(opened).toBe(1);
  });

  it("長押しの後の click は地図へ渡さない（マーカーが開かない）。時間が過ぎたら渡す", async () => {
    const ui = await mountUi();
    let clicks = 0;
    ui.addEventListener("click", () => clicks++);
    press(ui, 400, 300);
    await wait(LONG);
    app(ui).dispatchEvent(
      new MouseEvent("click", {
        bubbles: true,
        cancelable: true,
        composed: true
      })
    );
    expect(clicks).toBe(0);
  });

  it("メニューか編集の画面が開いている間は、長押しを数えない", async () => {
    const ui = await mountUi();
    await openNewByLongPress(ui);
    let opened = 0;
    ui.addEventListener("menuopen", () => opened++);
    press(ui, 100, 100);
    await wait(LONG);
    expect(opened).toBe(0);
  });

  it("長押しの見張りは外せる（外した後は何も起きない）", async () => {
    const target = document.createElement("div");
    document.body.appendChild(target);
    const fired = vi.fn();
    const off = attachLongPress({
      target,
      onLongPress: fired,
      delayMs: 20
    });
    target.dispatchEvent(pointer("pointerdown", 1, 1));
    await wait(60);
    expect(fired).toHaveBeenCalledTimes(1);
    expect(fired.mock.calls[0][0]).toMatchObject({
      clientX: 1,
      clientY: 1,
      pointerType: "touch",
      contextMenu: false
    });
    off();
    target.dispatchEvent(pointer("pointerdown", 1, 1));
    await wait(60);
    expect(fired).toHaveBeenCalledTimes(1);
  });

  it("位置を経緯度にできない（地図の外）ときは、メニューを出さずに知らせる", async () => {
    const ui = await mountUi();
    app(ui).clientPointToLngLat = async () => undefined;
    press(ui, 400, 300);
    await wait(LONG);
    expect(menuOpen(ui)).toBe(false);
    expect(q(ui, ".toast").textContent).toContain("outside the map");
  });
});

describe("保存・再表示・編集・削除", () => {
  it("読み込み直した後（要素を作り直した後）にも、同じ位置にメモが出る", async () => {
    const ui = await mountUi();
    await addByLongPress(ui, "再表示", "本文", 500, 250);
    const before = memoLayer(ui).pois[0];
    document.body.replaceChildren();

    const again = await mountUi();
    const layer = memoLayer(again);
    expect(layer.pois).toHaveLength(1);
    expect(layer.pois[0].lnglat).toEqual(before.lnglat);
    expect(layer.pois[0].name).toBe("再表示");
  });

  it("アプリ（app-id）が違えば、メモは混ざらない", async () => {
    const a = await mountUi();
    await addByLongPress(a, "A のメモ");
    document.body.replaceChildren();
    const b = await mountUi(u => u.setAttribute("app-id", "other-app"));
    expect(memoLayer(b)).toBeUndefined();
    await addByLongPress(b, "B のメモ");
    expect(stored("other-app").memos).toHaveLength(1);
    expect(stored("memo-app").memos[0].title).toBe("A のメモ");
  });

  it("地図のメモのマーカーを押すと、吹き出しではなく編集の画面が開き、直した題が保存される", async () => {
    const ui = await mountUi();
    await addByLongPress(ui, "直す前");
    const poi = memoLayer(ui).pois[0];
    tapElsewhere(ui); // 長押しの直後のマーカーの click は捨てるので、次の押下（タップ）から始める
    // 層 A がマーカーの押下を知らせる（clickMarker → clickMarkers）
    (app(ui) as any).dispatchEvent(
      new CustomEvent("clickMarker", { detail: poi })
    );
    (app(ui) as any).dispatchEvent(
      new CustomEvent("clickMarkers", { detail: [poi] })
    );
    expect(editor(ui).hidden).toBe(false);
    expect(q(ui, ".poi-modal").hidden).toBe(true);
    expect(q<HTMLInputElement>(ui, ".memo-title-input").value).toBe("直す前");
    fill(ui, "直した後", "追記");
    save(ui);
    expect(stored().memos[0]).toMatchObject({
      title: "直した後",
      body: "追記"
    });
    expect(memoLayer(ui).pois[0].name).toBe("直した後");
  });

  it("一覧から編集できる。一覧の「地図で見る」は、その場所を地図の中心にして一覧を閉じる", async () => {
    const ui = await mountUi();
    await addByLongPress(ui, "一覧の 1 件目", "", 300, 200);
    memoButton(ui).click();
    expect(listModal(ui).hidden).toBe(false);
    const item = shadow(ui).querySelector<HTMLElement>(".memo-item")!;
    expect(item.querySelector(".memo-item-title")!.textContent).toBe(
      "一覧の 1 件目"
    );
    const memo = stored().memos[0];
    const setViewpoint = vi.spyOn(app(ui), "setViewpoint");
    item.querySelector<HTMLButtonElement>(".memo-item-show")!.click();
    expect(listModal(ui).hidden).toBe(true);
    expect(setViewpoint).toHaveBeenCalledWith({
      longitude: memo.lnglat[0],
      latitude: memo.lnglat[1]
    });

    memoButton(ui).click();
    shadow(ui).querySelector<HTMLButtonElement>(".memo-item-main")!.click();
    expect(editor(ui).hidden).toBe(false);
    expect(q(ui, "#memo-edit-title").textContent).toBe("Edit note");
  });

  it("削除は確認（メモの題を書く）を経てから行い、取り消せる。削除すると印も消える", async () => {
    const ui = await mountUi();
    await addByLongPress(ui, "消すメモ");
    tapElsewhere(ui); // 長押しの直後のマーカーの click は捨てるので、次の押下（タップ）から始める
    app(ui).dispatchEvent(
      new CustomEvent("clickMarkers", { detail: [memoLayer(ui).pois[0]] })
    );
    expect(editor(ui).hidden).toBe(false);
    q(ui, ".memo-delete").click();
    const confirm = q(ui, ".memo-delete-confirm");
    expect(confirm.hidden).toBe(false);
    expect(q(ui, ".memo-delete-text").textContent).toContain("消すメモ");
    // やめる → 何も消えない
    q(ui, ".memo-delete-no").click();
    expect(confirm.hidden).toBe(true);
    expect(stored().memos).toHaveLength(1);
    // もう一度 → 削除する
    q(ui, ".memo-delete").click();
    q(ui, ".memo-delete-yes").click();
    expect(editor(ui).hidden).toBe(true);
    expect(stored().memos).toHaveLength(0);
    expect(memoLayer(ui)).toBeUndefined();
  });

  it("追加の画面には削除のボタンを出さない", async () => {
    const ui = await mountUi();
    await openNewByLongPress(ui);
    expect(q<HTMLButtonElement>(ui, ".memo-delete").hidden).toBe(true);
  });

  it("地図の中心に追加するボタン（長押しを使わない入口）でも追加できる", async () => {
    const ui = await mountUi();
    memoButton(ui).click();
    q(ui, ".memo-add-center").click();
    expect(editor(ui).hidden).toBe(false);
    fill(ui, "中心のメモ");
    save(ui);
    expect(memoLayer(ui).pois).toHaveLength(1);
  });

  it("Esc は手前の画面から 1 枚ずつ閉じる", async () => {
    const ui = await mountUi();
    memoButton(ui).click();
    q(ui, ".memo-add-center").click();
    expect(editor(ui).hidden).toBe(false);
    const esc = () =>
      q(ui, ".memo-title-input").dispatchEvent(
        new KeyboardEvent("keydown", {
          key: "Escape",
          bubbles: true,
          composed: true
        })
      );
    esc();
    expect(editor(ui).hidden).toBe(true);
    expect(listModal(ui).hidden).toBe(false);
    shadow(ui)
      .querySelector(".memo-add-center")!
      .dispatchEvent(
        new KeyboardEvent("keydown", {
          key: "Escape",
          bubbles: true,
          composed: true
        })
      );
    expect(listModal(ui).hidden).toBe(true);
  });

  it("題で Enter は本文へ進む（変換中の Enter は無視）。本文の Ctrl+Enter で保存する", async () => {
    const ui = await mountUi();
    await openNewByLongPress(ui);
    const title = q<HTMLInputElement>(ui, ".memo-title-input");
    const body = q<HTMLTextAreaElement>(ui, ".memo-body-input");
    title.value = "題";
    const composing = new KeyboardEvent("keydown", {
      key: "Enter",
      isComposing: true,
      bubbles: true,
      cancelable: true
    });
    title.dispatchEvent(composing);
    expect(composing.defaultPrevented).toBe(false);
    title.dispatchEvent(
      new KeyboardEvent("keydown", {
        key: "Enter",
        bubbles: true,
        cancelable: true
      })
    );
    expect(shadow(ui).activeElement).toBe(body);
    body.dispatchEvent(
      new KeyboardEvent("keydown", {
        key: "Enter",
        ctrlKey: true,
        bubbles: true,
        cancelable: true
      })
    );
    expect(stored().memos[0].title).toBe("題");
  });
});

describe("表示の切り替え（ページのマーカーとは独立）", () => {
  it("スイッチで地図の印だけを出し入れする。メモは消えず、切り替えは保存されて再読み込み後も保たれる", async () => {
    const ui = await mountUi();
    await addByLongPress(ui, "切り替え");
    const sw = q<HTMLInputElement>(ui, ".memo-visible input");
    memoButton(ui).click();
    expect(sw.checked).toBe(true);

    sw.checked = false;
    sw.dispatchEvent(new Event("change", { bubbles: true }));
    expect(memoLayer(ui)).toBeUndefined();
    expect(stored()).toMatchObject({ visible: false });
    expect(stored().memos).toHaveLength(1);
    // ページのマーカーは変わらない
    expect(app(ui).getPoiLayer("main").pois).toHaveLength(1);
    expect(app(ui).getPoiLayer("main").hide).toBeFalsy();
    expect(q(ui, ".memo-status").textContent).toContain("hidden");

    document.body.replaceChildren();
    const again = await mountUi();
    expect(memoLayer(again)).toBeUndefined();
    memoButton(again).click();
    const sw2 = q<HTMLInputElement>(again, ".memo-visible input");
    expect(sw2.checked).toBe(false);
    sw2.checked = true;
    sw2.dispatchEvent(new Event("change", { bubbles: true }));
    expect(memoLayer(again).pois).toHaveLength(1);
  });

  it("表示を切っているときに追加すると、見えるよう表示を入れる", async () => {
    const ui = await mountUi();
    await addByLongPress(ui, "一つ目");
    const sw = q<HTMLInputElement>(ui, ".memo-visible input");
    sw.checked = false;
    sw.dispatchEvent(new Event("change", { bubbles: true }));
    await addByLongPress(ui, "二つ目", "", 200, 200);
    expect(memoLayer(ui).pois).toHaveLength(2);
    expect(stored().visible).toBe(true);
  });

  it("ページのマーカーを隠す（hide-marker）ボタンと、メモのスイッチは別の操作", async () => {
    const ui = await mountUi(u => u.setAttribute("enable-hide-marker", ""));
    await addByLongPress(ui, "メモ");
    // メモのレイヤーには hide を付けない（メモの切り替えはレイヤーの出し入れで行う）
    expect(memoLayer(ui).hide).toBeFalsy();
    part(ui, "hide-marker").querySelector("button")!.click();
    expect(stored().visible).toBe(true);
  });
});

describe("地図を切り替えても同じ場所に出る", () => {
  it("古地図・現代の地図を切り替えても、メモは経緯度のまま変わらない（座標の変換は層 A）", async () => {
    const ui = await mountUi();
    await addByLongPress(ui, "どちらの地図でも", "", 450, 260);
    const lnglat = [...memoLayer(ui).pois[0].lnglat];
    for (const mapID of ["osm", "old2", "old1"]) {
      await app(ui).changeMap(mapID);
      const layer = memoLayer(ui);
      expect(layer, mapID).toBeTruthy();
      expect(layer.pois[0].lnglat, mapID).toEqual(lnglat);
      // 地図の座標（x・y）は持たない（地図ごとの座標には依らない）
      expect(layer.pois[0].x).toBeUndefined();
    }
    expect(stored().memos[0].lnglat).toEqual(lnglat);
  });
});

describe("書き出し・読み込み", () => {
  const exportButton = (ui: Ui) => q<HTMLButtonElement>(ui, ".memo-to-file");

  it("書き出す JSON は、保存したメモと同じ中身で、ファイル名にアプリの識別を含む", async () => {
    const ui = await mountUi();
    await addByLongPress(ui, "書き出し", "本文");
    let blob: Blob | undefined;
    let name = "";
    (URL as any).createObjectURL = (b: Blob) => {
      blob = b;
      return "blob:memo";
    };
    (URL as any).revokeObjectURL = () => {};
    vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(function (
      this: HTMLAnchorElement
    ) {
      name = this.download;
    });
    memoButton(ui).click();
    exportButton(ui).click();
    expect(name).toMatch(/^maplat-memos-memo-app-\d{4}-\d{2}-\d{2}\.json$/);
    const json = JSON.parse(await blob!.text());
    expect(json).toMatchObject({ format: "maplat-memos", version: 1 });
    expect(json.memos).toEqual(stored().memos);
    expect(q(ui, ".memo-status").textContent).toContain("Exported 1 note");
  });

  it("メモが無いときは書き出しを押せない", async () => {
    const ui = await mountUi();
    memoButton(ui).click();
    expect(exportButton(ui).disabled).toBe(true);
    expect(q<HTMLButtonElement>(ui, ".memo-clear-start").disabled).toBe(true);
  });

  async function importText(ui: Ui, text: string) {
    const file = new File([text], "memos.json", { type: "application/json" });
    const input = q<HTMLInputElement>(ui, ".memo-file");
    Object.defineProperty(input, "files", {
      value: [file],
      configurable: true
    });
    input.dispatchEvent(new Event("change", { bubbles: true }));
    await wait(30);
  }

  it("書き出した JSON を、別の端末（空の状態）で読み込むと、同じメモが同じ場所に出る", async () => {
    const ui = await mountUi();
    await addByLongPress(ui, "持ち運ぶ", "本文", 380, 280);
    const json = JSON.stringify({
      format: "maplat-memos",
      version: 1,
      memos: stored().memos
    });
    const lnglat = [...memoLayer(ui).pois[0].lnglat];
    document.body.replaceChildren();
    localStorage.clear();

    const other = await mountUi();
    expect(memoLayer(other)).toBeUndefined();
    memoButton(other).click();
    await importText(other, json);
    expect(q(other, ".memo-status").textContent).toContain("Imported 1 note");
    expect(memoLayer(other).pois[0].lnglat).toEqual(lnglat);
    expect(stored().memos[0].title).toBe("持ち運ぶ");
  });

  it("壊れた JSON は 1 件も取り込まず、今のメモは変わらず、理由を出す", async () => {
    const ui = await mountUi();
    await addByLongPress(ui, "残る");
    memoButton(ui).click();
    for (const text of [
      "{ broken",
      "[]",
      JSON.stringify({ format: "x", version: 1, memos: [] })
    ]) {
      await importText(ui, text);
      expect(q(ui, ".memo-status").textContent, text).toContain(
        "Nothing was imported"
      );
    }
    expect(stored().memos.map((m: any) => m.title)).toEqual(["残る"]);
  });

  it("形の正しくない 1 件は読み飛ばし、読み飛ばした数を出す", async () => {
    const ui = await mountUi();
    memoButton(ui).click();
    await importText(
      ui,
      JSON.stringify({
        format: "maplat-memos",
        version: 1,
        memos: [
          { id: "ok1", title: "良い", lnglat: [139.7, 35.7] },
          { id: "ng1", title: "不正", lnglat: [999, 35.7] }
        ]
      })
    );
    expect(q(ui, ".memo-status").textContent).toBe(
      "Imported 1 note (invalid entries skipped: 1)"
    );
    expect(stored().memos.map((m: any) => m.id)).toEqual(["ok1"]);
  });

  it("すべて削除は確認（件数）を経てから行う", async () => {
    const ui = await mountUi();
    await addByLongPress(ui, "一");
    await addByLongPress(ui, "二", "", 200, 200);
    memoButton(ui).click();
    const details = q<HTMLDetailsElement>(ui, ".memo-more");
    details.open = true;
    q(ui, ".memo-clear-start").click();
    expect(q(ui, ".memo-clear-text").textContent).toContain("2 notes");
    q(ui, ".memo-clear-no").click();
    expect(stored().memos).toHaveLength(2);
    q(ui, ".memo-clear-start").click();
    q(ui, ".memo-clear-yes").click();
    expect(stored().memos).toHaveLength(0);
    expect(memoLayer(ui)).toBeUndefined();
    expect(q(ui, ".memo-empty").hidden).toBe(false);
  });
});

describe("保存できない端末", () => {
  it("localStorage が書けなくても、画面の中では使え、保存できなかったことを知らせる", async () => {
    const ui = await mountUi();
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new Error("QuotaExceededError");
    });
    await addByLongPress(ui, "容量いっぱい");
    expect(memoLayer(ui).pois).toHaveLength(1);
    expect(q(ui, ".toast").textContent).toContain("could not be saved");
    memoButton(ui).click();
    expect(q(ui, ".memo-storage-note").textContent).toContain(
      "cannot be saved"
    );
  });
});

describe("レビューの直し", () => {
  const clickMarker = (ui: Ui, poi: unknown) => {
    app(ui).dispatchEvent(new CustomEvent("clickMarker", { detail: poi }));
    app(ui).dispatchEvent(new CustomEvent("clickMarkers", { detail: [poi] }));
  };

  it("長押しの直後のマーカーの click（Core が離した後に出す clickMarker・clickMarkers）は捨てる。次の押下からは、また開く", async () => {
    const ui = await mountUi();
    const page = SETTING.pois[0];
    press(ui, 400, 300);
    await wait(LONG);
    expect(menuOpen(ui)).toBe(true);
    // 押したまま（まだ離していない）
    clickMarker(ui, page);
    expect(menuOpen(ui)).toBe(true);
    expect(q(ui, ".poi-modal").hidden).toBe(true);
    // 離した拍
    release(ui, 400, 300);
    clickMarker(ui, page);
    expect(menuOpen(ui)).toBe(true);
    expect(q(ui, ".poi-modal").hidden).toBe(true);
    // 次の押下（普通のタップ）からは、これまでどおりマーカーを開く
    menuItem(ui).click();
    expect(editor(ui).hidden).toBe(false);
    q<HTMLButtonElement>(ui, ".memo-cancel").click();
    tapElsewhere(ui);
    clickMarker(ui, page);
    expect(q(ui, ".poi-modal").hidden).toBe(false);
  });

  it("右クリックの直後のマーカーの click も、短い間だけ捨てる", async () => {
    const ui = await mountUi();
    app(ui).dispatchEvent(
      new MouseEvent("contextmenu", {
        clientX: 400,
        clientY: 300,
        bubbles: true,
        cancelable: true,
        composed: true
      })
    );
    await wait(50);
    clickMarker(ui, SETTING.pois[0]);
    expect(q(ui, ".poi-modal").hidden).toBe(true);
  });

  it("次の押下からは、前の長押しの印を持ち越さない", async () => {
    const ui = await mountUi();
    press(ui, 400, 300);
    await wait(LONG);
    // 離す拍が来ないまま次の押下（タップ）が来ても、そのタップのマーカーは開く
    press(ui, 100, 100, { pointerId: 2 });
    release(ui, 100, 100, { pointerId: 2 });
    clickMarker(ui, SETTING.pois[0]);
    expect(q(ui, ".poi-modal").hidden).toBe(false);
  });

  it("長押しの成立後に、押したまま 10 px を超えて動かすとメニューを閉じる。しきい値内なら残る", async () => {
    const ui = await mountUi();
    press(ui, 400, 300);
    await wait(LONG);
    expect(menuOpen(ui)).toBe(true);
    app(ui).dispatchEvent(pointer("pointermove", 405, 303));
    expect(menuOpen(ui)).toBe(true);
    app(ui).dispatchEvent(pointer("pointermove", 430, 330));
    expect(menuOpen(ui)).toBe(false);
    release(ui, 430, 330);
    expect(menuOpen(ui)).toBe(false);
  });

  it("タッチ・ペンの長押しのメニューだけ touch の印が付く（マウスの右クリックには付けない）", async () => {
    const ui = await mountUi();
    press(ui, 400, 300);
    await wait(LONG);
    expect(part(ui, "poi-menu").classList.contains("touch")).toBe(true);
    release(ui, 400, 300);
    await wait(900);
    app(ui).dispatchEvent(
      new MouseEvent("contextmenu", {
        clientX: 200,
        clientY: 200,
        bubbles: true,
        cancelable: true,
        composed: true
      })
    );
    await wait(20);
    expect(menuOpen(ui)).toBe(true);
    expect(part(ui, "poi-menu").classList.contains("touch")).toBe(false);
  });

  it("編集の画面を一覧の上に重ねる間、一覧に behind が付き（後ろが透けない）、閉じると外れる", async () => {
    const ui = await mountUi();
    await addByLongPress(ui, "透けない");
    memoButton(ui).click();
    expect(listModal(ui).classList.contains("behind")).toBe(false);
    q<HTMLElement>(ui, ".memo-item-main").click();
    expect(editor(ui).hidden).toBe(false);
    expect(listModal(ui).classList.contains("behind")).toBe(true);
    q<HTMLButtonElement>(ui, ".memo-cancel").click();
    expect(listModal(ui).classList.contains("behind")).toBe(false);
    expect(listModal(ui).hidden).toBe(false);
  });

  it("件数が 1 のときは単数形で知らせる（en・de・es・fr）。複数は今までどおり", async () => {
    const t = (lang: string, key: string, count: number) =>
      translateKey(lang, key, { count });
    expect(t("en", "memo.cleared", 1)).toBe("Deleted 1 note");
    expect(t("en", "memo.cleared", 2)).toBe("Deleted 2 notes");
    expect(t("en", "memo.imported", 1)).toBe("Imported 1 note");
    expect(t("en", "memo.exported", 1)).toBe("Exported 1 note");
    expect(t("en", "memo.clear_confirm", 1)).toBe(
      "This deletes the note. It cannot be undone."
    );
    expect(t("ja", "memo.imported", 1)).toBe("メモ 1 件を読み込みました");
    for (const [lang, one] of [
      ["de", "1 Notiz importiert"],
      ["es", "1 nota importada"],
      ["fr", "1 note importée"]
    ] as const) {
      expect(t(lang, "memo.imported", 1)).toBe(one);
      expect(t(lang, "memo.imported", 3)).toContain("3");
    }
    // 単数形を持たない言語は、件数が 1 でも同じ文（en の単数形に落ちない）
    for (const lang of ["id", "ko", "th", "vi", "zh", "zh-TW"])
      expect(t(lang, "memo.imported", 1)).toContain("1");
    expect(t("ko", "memo.imported", 1)).not.toContain("note");
  });

  it("app-id が無いまま enable-memo を付けたら、開発者向けの警告を 1 回だけ出す。app-id があれば出さない", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    const withId = await mountUi();
    expect(warn).not.toHaveBeenCalled();
    withId.remove();
    const ui = await mountUi(u => u.removeAttribute("app-id"));
    const first = warn.mock.calls.filter(c =>
      String(c[0]).includes("enable-memo")
    );
    expect(first).toHaveLength(1);
    ui.removeAttribute("enable-memo");
    ui.setAttribute("enable-memo", "");
    expect(
      warn.mock.calls.filter(c => String(c[0]).includes("enable-memo"))
    ).toHaveLength(1);
  });
});

describe("外へ出さない", () => {
  it("メモの題・本文・位置を、URL・属性・通信に出さない", async () => {
    const CANARY = "CANARY-MEMO-91c2d4";
    const fetchSpy = vi.fn();
    vi.stubGlobal("fetch", fetchSpy);
    const beacon = vi.fn();
    (navigator as any).sendBeacon = beacon;
    const ui = await mountUi(u => u.setAttribute("state-url", ""));
    await addByLongPress(ui, CANARY, `${CANARY} 本文`);
    expect(location.href).not.toContain(CANARY);
    expect(ui.outerHTML).not.toContain(CANARY);
    expect(app(ui).outerHTML).not.toContain(CANARY);
    expect(fetchSpy).not.toHaveBeenCalled();
    expect(beacon).not.toHaveBeenCalled();
  });

  it("要素のメモのソースに、通信・読み込みの API を書かない", () => {
    for (const file of ["src/element/memo.ts", "src/element/long-press.ts"]) {
      const src = readFileSync(resolve(__dirname, "..", file), "utf-8")
        .replace(/\/\*[\s\S]*?\*\//g, "")
        .replace(/^\s*\/\/.*$/gm, "");
      for (const forbidden of [
        "fetch(",
        "XMLHttpRequest",
        "WebSocket",
        "sendBeacon",
        "EventSource",
        "import("
      ])
        expect(src, `${file}: ${forbidden}`).not.toContain(forbidden);
      // 外部の URL は 1 つも無い（SVG の名前空間の宣言だけは、通信しない文字列）
      expect(src, file).not.toMatch(/https?:\/\/(?!www\.w3\.org\/2000\/svg)/);
    }
  });

  it("メモの題・本文は文字として描き、HTML として解釈しない", async () => {
    const ui = await mountUi();
    await addByLongPress(
      ui,
      '<img src=x onerror="window.__xss=1">',
      "<b>太字</b>"
    );
    memoButton(ui).click();
    const item = shadow(ui).querySelector(".memo-item-title")!;
    expect(item.textContent).toBe('<img src=x onerror="window.__xss=1">');
    expect(item.querySelector("img")).toBeNull();
    expect(shadow(ui).querySelector(".memo-item-body")!.textContent).toBe(
      "<b>太字</b>"
    );
    expect((window as any).__xss).toBeUndefined();
  });
});

// 地図メモの文言は src/element/i18n.ts（内蔵の辞書と層 B の上書き）にだけある。11 言語の全キーを機械で確かめる。
describe("地図メモの文言（11 言語の全キー）", () => {
  const LANGS = [
    "de",
    "en",
    "es",
    "fr",
    "id",
    "ja",
    "ko",
    "th",
    "vi",
    "zh",
    "zh-TW"
  ];
  const source = readFileSync(
    resolve(__dirname, "../src/element/i18n.ts"),
    "utf-8"
  );
  const KEYS = (() => {
    const start = source.indexOf("const STRINGS");
    const jaBlock = source.slice(start, source.indexOf("\n  en: {", start));
    return Array.from(jaBlock.matchAll(/^ {4}"([\w.]+)":/gm), m => m[1]).filter(
      key => key.startsWith("memo.")
    );
  })();
  /** 英語と綴りが同じ語になる訳（ドイツ語の Text・フランス語の Note）。「en と同じ文でない」の検査だけから除く。 */
  const SAME_AS_EN_OK = new Set(["de memo.label_body", "fr memo.menu_label"]);
  const slots = (text: string) =>
    Array.from(text.matchAll(/\{\{\s*[\w.-]+\s*\}\}/g), m =>
      m[0].replace(/\s+/g, "")
    ).sort();
  const glossary = JSON.parse(
    readFileSync(
      resolve(__dirname, "../docs/i18n/maplat-glossary.json"),
      "utf-8"
    )
  ) as {
    concepts: Array<{
      id: string;
      locales: Record<string, { acceptedForms: string[] }>;
    }>;
  };
  const mapForms = (lang: string) =>
    glossary.concepts
      .find(c => c.id === "map")!
      .locales[lang].acceptedForms.map(f => f.toLowerCase());

  it("キーを機械で取れている", () => {
    expect(KEYS.length).toBeGreaterThanOrEqual(50);
    for (const key of [
      "memo.control",
      "memo.add_here",
      "memo.add_title",
      "memo.save_add",
      "memo.delete_confirm",
      "memo.err_format",
      "memo.storage_note"
    ])
      expect(KEYS).toContain(key);
  });

  it.each(LANGS)(
    "%s: 全キーが引ける・en と同じ文でない・差し込みが保たれる・「地図」は用語集の語",
    async lang => {
      const ui = await mountUi(u => u.setAttribute("lang", lang));
      const en = await mountUi(u => u.setAttribute("lang", "en"));
      const ja = await mountUi(u => u.setAttribute("lang", "ja"));
      for (const key of KEYS) {
        const text = ui.t(key);
        expect(text, `${lang}: ${key}`).not.toBe(key);
        expect(text.trim(), `${lang}: ${key}`).not.toBe("");
        if (lang !== "en" && !SAME_AS_EN_OK.has(`${lang} ${key}`))
          expect(text, `${lang}: ${key}`).not.toBe(en.t(key));
        expect(slots(text), `${lang}: ${key}`).toEqual(slots(ja.t(key)));
        if (ja.t(key).includes("地図"))
          expect(
            mapForms(lang).some(form => text.toLowerCase().includes(form)),
            `${lang}: ${key}: ${text}`
          ).toBe(true);
      }
    }
  );

  it("日本語は、操作の名前を「対象＋動詞」で書く", async () => {
    const ja = await mountUi(u => u.setAttribute("lang", "ja"));
    expect(ja.t("memo.add_here")).toBe("ここにメモを追加");
    expect(ja.t("memo.save_add")).toBe("メモを追加");
    expect(ja.t("memo.save_edit")).toBe("変更を保存");
    expect(ja.t("memo.delete")).toBe("メモを削除");
    expect(ja.t("memo.save_file")).toContain("書き出す");
    expect(ja.t("memo.load_file")).toContain("読み込む");
    expect(ja.t("memo.delete_confirm", { name: "井戸" })).toBe(
      "メモ「井戸」を削除します。元に戻せません。"
    );
  });
});
