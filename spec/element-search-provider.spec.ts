// @vitest-environment jsdom
// <maplat-ui> の検索の、検索・経路の提供元（locationProviders・inoApiKey・inoApiOrigin）の部分の単体テスト。
// @maplat/core/conformance の模擬の層 A と、偽の提供元・偽の fetch で確かめる（本物のサービスは呼ばない）。
//   - 欄を出す条件・プロパティの拾い直し（要素の登録の前の代入・後の代入）
//   - 提供元を呼ぶのは Enter と「検索」ボタンだけ。渡すのは語・地図の中心・表示範囲だけ
//   - 結果を種類ごとに並べ、地図に印を描く（予約のレイヤー・接頭辞つきの id）。帰属表記
//   - 起こしは欄の最初のフォーカスの 1 回。2 秒を超えたら準備中
//   - 失敗の理由を出し、地図とマーカーの検索は止めない
import { describe, it, expect, afterEach, beforeEach, vi } from "vitest";
import {
  defineMockMaplatApp,
  getMockExtraAttributions,
  getMockLayerAController
} from "@maplat/core/conformance";
import { MAPLAT_UI_TAG } from "@maplat/core/common";
import { defineMaplatUi, type MaplatUiElement } from "../src/element";
import {
  LocationProviderError,
  type LocationCallContext,
  type LocationSearchQuery,
  type LocationSearchResponse,
  type MaplatLocationProvider
} from "../src/headless";

/* eslint-disable @typescript-eslint/no-explicit-any */

type Ui = MaplatUiElement & HTMLElement;

// 要素の登録の前に作って代入しておく（登録・接続のときに拾い直されることを確かめる）
const early = document.createElement(MAPLAT_UI_TAG) as Ui;
const earlyProvider: MaplatLocationProvider = {
  id: "early",
  search: async () => ({ results: [] })
};
(early as any).locationProviders = [earlyProvider];
(early as any).inoApiKey = "early-public-key";
(early as any).inoApiOrigin = "https://places.example.test";

defineMockMaplatApp();
defineMaplatUi();

/** ほかに現れない目印（マーカーの中身が提供元へ出ていないことを確かめる）。 */
const CANARY = "CANARY-NAME-5b21c7";

const SETTING = {
  appName: "Test App",
  lang: "en",
  homePosition: [139.7, 35.7],
  defaultZoom: 14,
  startFrom: "old1",
  sources: [
    { mapID: "osm", label: "OSM", isBasemap: true },
    {
      mapID: "old1",
      label: "Old map 1",
      isOldMap: true,
      envelope: [
        [139.6, 35.6],
        [139.8, 35.6],
        [139.8, 35.8],
        [139.6, 35.8]
      ]
    }
  ],
  pois: [
    {
      id: "p1",
      namespaceID: "p1",
      lnglat: [139.71, 35.71],
      name: { ja: "見本城", en: "Sample Castle" },
      address: `1 Castle Street ${CANARY}`,
      desc: `<b>keep</b> ${CANARY}`
    }
  ]
};

/** 架空の応答（住所 1 件・店舗 12 件・提供元が名付けた種類 1 件・地図の範囲の外の 1 件）。 */
function sampleResponse(): LocationSearchResponse {
  return {
    results: [
      {
        name: "Sample Station Bakery",
        group: "poi",
        detail: "2 Sample Street",
        lnglat: [139.705, 35.705],
        attribution: "© Sample Places",
        extra: {
          openingHours: "Mo-Fr 09:00-18:00",
          phone: "+81 (0)3-0000-0000",
          website: "https://bakery.example.test/"
        }
      },
      ...Array.from({ length: 11 }, (_, i) => ({
        name: `Sample Shop ${i + 2}`,
        group: "poi",
        lnglat: [139.7 + i * 0.001, 35.7] as [number, number]
      })),
      {
        name: "1 Sample Castle Town",
        group: "address",
        detail: "Sample City",
        lnglat: [139.72, 35.72],
        best: true
      },
      {
        name: "Far Away Museum",
        group: "museum",
        lnglat: [140.5, 36.5]
      }
    ],
    groups: [{ id: "museum", label: { ja: "博物館", en: "Museums" } }],
    attributions: ["© Sample Map Data contributors"]
  };
}

interface Fake {
  provider: MaplatLocationProvider;
  calls: Array<{ query: LocationSearchQuery; context: LocationCallContext }>;
  /** 次の答え（関数なら、呼ばれるたびに作る。投げれば失敗）。 */
  reply: (
    query: LocationSearchQuery,
    context: LocationCallContext
  ) => Promise<LocationSearchResponse>;
}

function fakeProvider(
  id = "sample",
  extra: Partial<MaplatLocationProvider> = {}
): Fake {
  const fake: Fake = {
    calls: [],
    reply: async () => sampleResponse(),
    provider: {
      id,
      name: { ja: "見本の検索", en: "Sample Search" },
      attributions: ["© Sample Provider"],
      search: (query, context) => {
        fake.calls.push({ query, context });
        return fake.reply(query, context);
      },
      ...extra
    }
  };
  return fake;
}

/** 取り消しまで答えない。 */
function hang(context: LocationCallContext): Promise<never> {
  return new Promise((_, reject) => {
    context.signal.addEventListener("abort", () => {
      const error = new Error("aborted");
      error.name = "AbortError";
      reject(error);
    });
  });
}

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
const groupTitles = (ui: Ui) =>
  parts(ui, "search-group-title").map(t => t.textContent);
const errors = (ui: Ui) => parts(ui, "search-error");
const searchLayer = (ui: Ui) =>
  (ui.app as any).getPoiLayer("maplat-ui-search") as
    { pois: Array<Record<string, any>> } | undefined;

async function mountUi(setup?: (ui: Ui) => void): Promise<Ui> {
  const ui = document.createElement(MAPLAT_UI_TAG) as Ui;
  ui.setting = structuredClone(SETTING);
  setup?.(ui);
  document.body.appendChild(ui);
  await ui.ready;
  return ui;
}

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

function type(ui: Ui, text: string) {
  input(ui).value = text;
  input(ui).dispatchEvent(new Event("input", { bubbles: true }));
}

/** 答えが届いて描き終わるまで待つ。 */
const settle = async () => {
  for (let i = 0; i < 5; i++) await new Promise(r => setTimeout(r, 0));
};

async function search(ui: Ui, text: string) {
  if (part(ui, "search-panel").hidden) searchButton(ui).click();
  type(ui, text);
  pressEnter(ui);
  await settle();
}

beforeEach(() => {
  history.replaceState(null, "", "http://localhost:3000/");
  localStorage.clear();
});
afterEach(() => {
  vi.useRealTimers();
  document.body.replaceChildren();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe("プロパティ（locationProviders・inoApiKey・inoApiOrigin）", () => {
  it("要素の登録の前に代入した値を、接続のときに拾い直す", async () => {
    expect(early.locationProviders).toEqual([earlyProvider]);
    early.setting = structuredClone(SETTING);
    document.body.appendChild(early);
    await early.ready;
    expect(early.locationProviders).toEqual([earlyProvider]);
    expect(early.inoApiKey).toBe("early-public-key");
    expect(early.inoApiOrigin).toBe("https://places.example.test");
    // 自分のプロパティとして残っていない（prototype の口を通る）
    for (const prop of ["locationProviders", "inoApiKey", "inoApiOrigin"])
      expect(Object.prototype.hasOwnProperty.call(early, prop)).toBe(false);
    // enable-search が未指定でも、提供元があるので検索を出す
    expect(part(early, "search").hidden).toBe(false);
  });

  it("属性にはならない（プロパティのみ）。鍵を属性・URL・localStorage に書かない", async () => {
    const ui = await mountUi(u => {
      u.setAttribute("state-url", "");
      u.setAttribute("restore-session", "");
      u.inoApiKey = "public-key-123";
      u.inoApiOrigin = "https://places.example.test";
    });
    expect(ui.getAttributeNames().join(" ")).not.toMatch(/ino|location/);
    const cls = customElements.get(MAPLAT_UI_TAG) as unknown as {
      observedAttributes: string[];
    };
    expect(cls.observedAttributes.join(" ")).not.toMatch(/ino|location/);
    expect(location.href).not.toContain("public-key-123");
    expect(JSON.stringify({ ...localStorage })).not.toContain("public-key-123");
    // 層 A（子）へも流さない
    expect(JSON.stringify((ui.app as any).appOption ?? {})).not.toContain(
      "public-key-123"
    );
    expect(
      (ui.app as HTMLElement)
        .getAttributeNames()
        .map(n => (ui.app as HTMLElement).getAttribute(n))
        .join(" ")
    ).not.toContain("public-key-123");
  });

  it("既定は空の配列・未指定。配列でない値は警告して無視する", async () => {
    const ui = await mountUi();
    expect(ui.locationProviders).toEqual([]);
    expect(ui.inoApiKey).toBeUndefined();
    expect(ui.inoApiOrigin).toBeUndefined();
    const warn = vi.spyOn(console, "warn").mockImplementation(() => undefined);
    (ui as any).locationProviders = "nope";
    expect(ui.locationProviders).toEqual([]);
    expect(warn).toHaveBeenCalledTimes(1);
    ui.locationProviders = null as any;
    expect(ui.locationProviders).toEqual([]);
  });

  it("id の形が違う・重なる提供元は、警告して読み飛ばす（先に書かれた方が残る）", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => undefined);
    const first = fakeProvider("same");
    const second = fakeProvider("same");
    const bad = fakeProvider("Bad Id");
    const ui = await mountUi(u => {
      u.locationProviders = [first.provider, second.provider, bad.provider];
    });
    await search(ui, "sample");
    expect(first.calls).toHaveLength(1);
    expect(second.calls).toHaveLength(0);
    expect(bad.calls).toHaveLength(0);
    expect(warn.mock.calls.flat().join("\n")).toMatch(/skipped/);
  });
});

describe("検索を出す条件（enable-search × 提供元）", () => {
  it("未指定: 提供元が無ければ出さず、あれば出す", async () => {
    const none = await mountUi();
    expect(part(none, "search").hidden).toBe(true);
    const some = await mountUi(u => {
      u.locationProviders = [fakeProvider().provider];
    });
    expect(part(some, "search").hidden).toBe(false);
    // 起動後に提供元を足す・外すと、すぐ効く
    none.locationProviders = [fakeProvider().provider];
    expect(part(none, "search").hidden).toBe(false);
    none.locationProviders = [];
    expect(part(none, "search").hidden).toBe(true);
    // 鍵を渡しても出る（同梱の参照実装が足される）
    none.inoApiKey = "public-key-123";
    expect(part(none, "search").hidden).toBe(false);
    none.inoApiKey = undefined;
    expect(part(none, "search").hidden).toBe(true);
  });

  it("偽: 提供元があっても出さない。真: 提供元が無くても出す（マーカーだけを検索）", async () => {
    const off = await mountUi(u => {
      u.setAttribute("enable-search", "false");
      u.locationProviders = [fakeProvider().provider];
    });
    expect(part(off, "search").hidden).toBe(true);
    const on = await mountUi(u => u.setAttribute("enable-search", "true"));
    expect(part(on, "search").hidden).toBe(false);
    expect(searchButton(on).title).toBe("Search markers");
    expect(input(on).placeholder).toBe("Search markers on this map");
  });

  it("提供元があれば「場所」向けの文言にする。提供元を外すと「マーカー」向けに戻る", async () => {
    const ui = await mountUi(u => {
      u.setAttribute("enable-search", "");
      u.locationProviders = [fakeProvider().provider];
    });
    expect(searchButton(ui).title).toBe("Search places");
    expect(searchButton(ui).getAttribute("aria-label")).toBe("Search places");
    expect(part(ui, "search-panel").getAttribute("aria-label")).toBe(
      "Search places"
    );
    expect(input(ui).placeholder).toBe("Search places, addresses, markers");
    part(ui, "help").querySelector("button")!.click();
    expect(part(ui, "help-body").textContent).toContain(
      "searches places, addresses and the markers on this map"
    );
    part(ui, "help-close").click();
    ui.locationProviders = [];
    expect(searchButton(ui).title).toBe("Search markers");
    expect(input(ui).placeholder).toBe("Search markers on this map");
  });

  it("search を持たない提供元だけなら、「マーカー」向けの文言のまま", async () => {
    const ui = await mountUi(u => {
      u.locationProviders = [{ id: "route-only", route: vi.fn() }];
    });
    expect(part(ui, "search").hidden).toBe(false);
    expect(searchButton(ui).title).toBe("Search markers");
  });
});

describe("提供元を呼ぶのは Enter と「検索」ボタンだけ", () => {
  it("起動・パネルを開く・打つ・変換中の Enter では呼ばない。Enter で 1 回だけ呼ぶ", async () => {
    const fake = fakeProvider();
    const ui = await mountUi(u => {
      u.locationProviders = [fake.provider];
    });
    expect(fake.calls).toHaveLength(0);
    searchButton(ui).click();
    type(ui, "s");
    type(ui, "sa");
    type(ui, "sample");
    input(ui).dispatchEvent(
      new CompositionEvent("compositionend", { bubbles: true, data: "sample" })
    );
    // Chrome: 変換の確定の Enter は isComposing: true
    const chrome = pressEnter(ui, {
      key: "Process",
      keyCode: 229,
      isComposing: true
    });
    expect(chrome.defaultPrevented).toBe(true);
    // Safari: compositionend の後に来る keydown は isComposing: false・keyCode: 229
    const safari = pressEnter(ui, { keyCode: 229 });
    expect(safari.defaultPrevented).toBe(true);
    await settle();
    expect(fake.calls).toHaveLength(0);
    pressEnter(ui);
    await settle();
    expect(fake.calls).toHaveLength(1);
    // 「検索」ボタンでも 1 回
    part(ui, "search-submit").click();
    await settle();
    expect(fake.calls).toHaveLength(2);
  });

  it("渡すのは語・地図の中心・表示範囲だけ。マーカーの中身は渡さない", async () => {
    const fake = fakeProvider();
    const warm = vi.fn(async () => "ready" as const);
    fake.provider.warm = warm;
    const ui = await mountUi(u => {
      u.locationProviders = [fake.provider];
    });
    await search(ui, "  castle  ");
    // マーカーには当たっている（目印は住所と説明に入れてある）
    expect(rowNames(ui)).toContain("Sample Castle");
    const [{ query, context }] = fake.calls;
    expect(
      Object.keys(query).filter(k => (query as any)[k] !== undefined)
    ).toEqual(expect.arrayContaining(["text"]));
    for (const key of Object.keys(query))
      expect(["text", "near", "view"]).toContain(key);
    expect(query.text).toBe("castle");
    expect(query.near![0]).toBeCloseTo(139.7, 3);
    expect(query.near![1]).toBeCloseTo(35.7, 3);
    expect(Object.keys(context).sort()).toEqual(["lang", "signal"]);
    expect(context.lang).toBe("en");
    // 行を開いても、提供元は呼ばれない
    rows(ui)[0].click();
    await settle();
    expect(fake.calls).toHaveLength(1);
    const sent = JSON.stringify([
      fake.calls.map(c => [c.query, { lang: c.context.lang }]),
      warm.mock.calls.map(c => Object.keys((c as any)[0]))
    ]);
    expect(sent).not.toContain(CANARY);
    expect(sent).not.toContain("Sample Castle");
    expect(sent).not.toContain("Castle Street");
  });

  it("空（空白だけ）では呼ばない", async () => {
    const fake = fakeProvider();
    const ui = await mountUi(u => {
      u.locationProviders = [fake.provider];
    });
    await search(ui, "   ");
    expect(fake.calls).toHaveLength(0);
    expect(status(ui)).toBe("Enter a search term");
  });

  it("新しい検索は前の検索を取り消し、前の答えは出さない", async () => {
    const fake = fakeProvider();
    let release!: (response: LocationSearchResponse) => void;
    fake.reply = () =>
      new Promise(resolve => {
        release = resolve;
      });
    const ui = await mountUi(u => {
      u.locationProviders = [fake.provider];
    });
    await search(ui, "first");
    const first = fake.calls[0];
    const releaseFirst = release;
    await search(ui, "second");
    expect(first.context.signal.aborted).toBe(true);
    releaseFirst({
      results: [{ name: "Stale", group: "poi", lnglat: [139.7, 35.7] }]
    });
    await settle();
    expect(rowNames(ui)).not.toContain("Stale");
    release({
      results: [{ name: "Fresh", group: "poi", lnglat: [139.7, 35.7] }]
    });
    await settle();
    expect(rowNames(ui)).toEqual(["Fresh"]);
  });
});

describe("起こし（欄の最初のフォーカスの 1 回）と通信の口", () => {
  /** 偽の fetch（呼び出しを記録し、決めた答えを返す）。 */
  function stubFetch(
    reply: (url: URL, init: RequestInit) => { status: number; body: unknown }
  ) {
    const calls: Array<{ url: URL; init: RequestInit }> = [];
    const fn = vi.fn(async (input: unknown, init?: RequestInit) => {
      const url = new URL(String(input));
      calls.push({ url, init: init ?? {} });
      const { status, body } = reply(url, init ?? {});
      return {
        ok: status >= 200 && status < 300,
        status,
        headers: { get: () => null },
        json: async () => body
      } as unknown as Response;
    });
    vi.stubGlobal("fetch", fn);
    return calls;
  }

  it("鍵を渡しても、起動から ready までは通信しない。最初のフォーカスで起こしを 1 回だけ呼ぶ", async () => {
    const calls = stubFetch(() => ({
      status: 200,
      body: { a: { state: "warm" } }
    }));
    const ui = await mountUi(u => {
      u.inoApiKey = "public-key-123";
      u.inoApiOrigin = "https://places.example.test";
    });
    await settle();
    expect(calls).toHaveLength(0);
    searchButton(ui).click();
    await settle();
    expect(calls).toHaveLength(1);
    expect(calls[0].init.method).toBe("POST");
    expect(calls[0].url.origin).toBe("https://places.example.test");
    expect(calls[0].url.pathname).toBe("/api/warm");
    // 閉じて開き直しても、フォーカスし直しても、もう呼ばない
    part(ui, "search-close").click();
    searchButton(ui).click();
    input(ui).blur();
    input(ui).focus();
    await settle();
    expect(calls).toHaveLength(1);
  });

  it("鍵はヘッダだけに付け、URL には出さない。語は検索の口にだけ出る", async () => {
    const calls = stubFetch(url =>
      url.pathname === "/api/search"
        ? {
            status: 200,
            body: {
              results: [
                {
                  name: "Sample Bakery",
                  group: "poi",
                  lat: 35.705,
                  lon: 139.705
                }
              ]
            }
          }
        : { status: 200, body: { a: { state: "warm" } } }
    );
    const ui = await mountUi(u => {
      u.inoApiKey = "public-key-123";
      u.inoApiOrigin = "https://places.example.test";
    });
    await search(ui, "bakery");
    expect(rowNames(ui)).toEqual(["Sample Bakery"]);
    expect(calls.map(c => c.url.pathname)).toEqual([
      "/api/warm",
      "/api/search"
    ]);
    for (const call of calls) {
      expect(call.url.href).not.toContain("public-key-123");
      expect((call.init.headers as Record<string, string>)["X-Ino-Key"]).toBe(
        "public-key-123"
      );
      expect(call.init.body).toBeUndefined();
    }
    expect(calls[0].url.href).not.toContain("bakery");
    expect(calls[1].url.searchParams.get("q")).toBe("bakery");
    // 画面・帰属表記に、参照実装の名前を出さない
    expect(part(ui, "search-panel").textContent).not.toMatch(/\bino\b/i);
  });

  it("起こしの失敗は画面に出さない", async () => {
    const fake = fakeProvider("sample", {
      warm: async () => {
        throw new LocationProviderError("unreachable");
      }
    });
    const ui = await mountUi(u => {
      u.locationProviders = [fake.provider];
    });
    searchButton(ui).click();
    await settle();
    expect(errors(ui)).toHaveLength(0);
    expect(status(ui)).toBe("");
  });

  it("要素を付け直したら、起こしを数え直す", async () => {
    const warm = vi.fn(async () => "ready" as const);
    const fake = fakeProvider("sample", { warm });
    const ui = await mountUi(u => {
      u.locationProviders = [fake.provider];
    });
    searchButton(ui).click();
    await settle();
    expect(warm).toHaveBeenCalledTimes(1);
    ui.remove();
    await settle();
    document.body.appendChild(ui);
    await ui.ready;
    searchButton(ui).click();
    await settle();
    expect(warm).toHaveBeenCalledTimes(2);
  });
});

describe("結果の一覧と地図の印", () => {
  it("マーカーの当たりを先に出し、提供元の結果を種類ごとに並べる。状態の行に件数を書く", async () => {
    const fake = fakeProvider();
    let release!: () => void;
    fake.reply = () =>
      new Promise(resolve => {
        release = () => resolve(sampleResponse());
      });
    const ui = await mountUi(u => {
      u.locationProviders = [fake.provider];
    });
    await search(ui, "sample");
    // 答えを待つ間も、マーカーの当たりは出ている
    expect(groupTitles(ui)).toEqual(["Markers on this map (1)"]);
    expect(status(ui)).toBe("Markers on this map: 1 / Searching…");
    release();
    await settle();
    // 並び: この地図のマーカー → 住所 → 店舗・施設 → 提供元が名付けた種類
    expect(groupTitles(ui)).toEqual([
      "Markers on this map (1)",
      "Addresses (1)",
      "Shops and facilities (12)",
      "Museums (1)"
    ]);
    expect(status(ui)).toBe(
      "Markers on this map: 1 / Addresses: 1 / Shops and facilities: 12 / Museums: 1"
    );
    // 1 種類 10 件を超えたら「さらに表示」
    expect(part(ui, "search-more").textContent).toBe("Show more (2 left)");
    expect(rows(ui)).toHaveLength(1 + 1 + 10 + 1);
    part(ui, "search-more").click();
    expect(rows(ui)).toHaveLength(15);
    // 補足は行に 1 行で出す
    const bakery = rows(ui).find(r =>
      r.textContent!.includes("Sample Station Bakery")
    )!;
    expect(bakery.querySelector(".sub")!.textContent).toBe("2 Sample Street");
  });

  it("0 件なら、入れた語を書く", async () => {
    const fake = fakeProvider();
    fake.reply = async () => ({ results: [] });
    const ui = await mountUi(u => {
      u.locationProviders = [fake.provider];
    });
    await search(ui, "<b>nothing</b>");
    expect(status(ui)).toBe("No results for: <b>nothing</b>");
    expect(part(ui, "search-status").querySelector("b")).toBeNull();
    expect(searchLayer(ui)).toBeUndefined();
  });

  it("結果を、予約のレイヤーに接頭辞つきの id のマーカーとして描く（経緯度のまま。変換は層 A）", async () => {
    const fake = fakeProvider();
    const ui = await mountUi(u => {
      u.locationProviders = [fake.provider];
    });
    await search(ui, "bakery");
    const layer = searchLayer(ui)!;
    expect(layer.pois).toHaveLength(14);
    for (const poi of layer.pois) {
      expect(poi.id).toMatch(/^maplat-ui-search-\d+$/);
      expect(poi.namespaceID).toBe(poi.id);
      expect(String(poi.icon)).toMatch(/^data:image\/svg\+xml,/);
    }
    const bakery = layer.pois.find(p => p.name === "Sample Station Bakery")!;
    expect(bakery.lnglat).toEqual([139.705, 35.705]);
    expect(bakery.address).toBe("2 Sample Street");
    // 新しい検索で置き換える
    fake.reply = async () => ({
      results: [{ name: "Only One", group: "poi", lnglat: [139.7, 35.7] }]
    });
    await search(ui, "one");
    expect(searchLayer(ui)!.pois.map(p => p.name)).toEqual(["Only One"]);
    // 「検索結果を消す」でレイヤーごと消す
    part(ui, "search-clear").click();
    expect(searchLayer(ui)).toBeUndefined();
  });

  it("当たったマーカーは、輪の印で囲んで見分けられるようにする（マーカーそのものは変えない）", async () => {
    const ui = await mountUi(u => u.setAttribute("enable-search", ""));
    const before = structuredClone((ui.app as any).getMarker("p1"));
    await search(ui, "castle");
    const layer = searchLayer(ui)!;
    expect(layer.pois).toHaveLength(1);
    expect(layer.pois[0].id).toBe("maplat-ui-search-hit-0");
    expect(layer.pois[0].lnglat).toEqual([139.71, 35.71]);
    // 輪には名前・説明を持たせない
    expect(JSON.stringify(layer.pois[0])).not.toContain(CANARY);
    expect((ui.app as any).getMarker("p1")).toEqual(before);
    part(ui, "search-clear").click();
    expect(searchLayer(ui)).toBeUndefined();
  });

  it("マーカーのレイヤーを隠すと輪も外し、出すと輪を戻す（隠したレイヤーに輪だけ残さない）", async () => {
    const ui = await mountUi(u => u.setAttribute("enable-search", ""));
    await search(ui, "castle");
    expect(searchLayer(ui)!.pois).toHaveLength(1);
    const wait = () => new Promise(resolve => setTimeout(resolve, 120));
    (ui.app as any).hidePoiLayer("main");
    await wait();
    expect(searchLayer(ui)).toBeUndefined();
    // 当たりは残る（行に「非表示のレイヤー」と出る）
    expect(rows(ui)).toHaveLength(1);
    (ui.app as any).showPoiLayer("main");
    await wait();
    expect(searchLayer(ui)!.pois).toHaveLength(1);
  });

  it("マーカー一覧・マーカーの検索は、検索のレイヤーを除く（検索の結果だけでマーカー一覧のボタンが出ない）", async () => {
    const fake = fakeProvider();
    const ui = await mountUi(u => {
      u.setting = { ...structuredClone(SETTING), pois: [] };
      u.setAttribute("enable-marker-list", "");
      u.locationProviders = [fake.provider];
    });
    expect(part(ui, "marker-list").hidden).toBe(true);
    await search(ui, "sample");
    expect(searchLayer(ui)!.pois.length).toBeGreaterThan(0);
    expect(part(ui, "marker-list").hidden).toBe(true);
    // 同じ語でもう一度探しても、検索の印には当たらない
    await search(ui, "sample");
    expect(groupTitles(ui).join(" ")).not.toContain("Markers on this map");
  });

  it("best の結果があれば、地図の中心をそこへ寄せる（ズームは変えない）。無ければ動かさない", async () => {
    const fake = fakeProvider();
    const ui = await mountUi(u => {
      u.locationProviders = [fake.provider];
    });
    const zoom = ui.app!.viewpoint!.zoom;
    await search(ui, "sample");
    expect(ui.app!.viewpoint!.longitude).toBeCloseTo(139.72, 4);
    expect(ui.app!.viewpoint!.latitude).toBeCloseTo(35.72, 4);
    expect(ui.app!.viewpoint!.zoom).toBe(zoom);
    // 行は開かない
    expect(
      rows(ui).every(r => r.getAttribute("aria-expanded") === "false")
    ).toBe(true);
    fake.reply = async () => ({
      results: [{ name: "No Best", group: "poi", lnglat: [139.9, 35.9] }]
    });
    await search(ui, "other");
    expect(ui.app!.viewpoint!.longitude).toBeCloseTo(139.72, 4);
  });

  it("行に「最有力」と「地図の範囲外」の印を付ける。地図に描かれないときは、その旨を書く", async () => {
    const fake = fakeProvider();
    const ui = await mountUi(u => {
      u.locationProviders = [fake.provider];
    });
    await search(ui, "sample");
    const row = (name: string) =>
      rows(ui).find(r => r.textContent!.includes(name))!;
    const badges = (name: string) =>
      Array.from(
        row(name).querySelectorAll(".search-badge"),
        b => b.textContent
      );
    expect(badges("1 Sample Castle Town")).toEqual(["Best match"]);
    expect(badges("Far Away Museum")).toEqual(["Outside this map"]);
    expect(badges("Sample Station Bakery")).toEqual([]);
    ui.setAttribute("hide-outside-pois", "");
    await search(ui, "sample");
    expect(badges("Far Away Museum")).toEqual([
      "Outside this map (not shown on the map)"
    ]);
  });

  it("閉じても結果は残り、検索のボタンに件数の印が付く", async () => {
    const fake = fakeProvider();
    const ui = await mountUi(u => {
      u.locationProviders = [fake.provider];
    });
    const badge = () =>
      part(ui, "search").querySelector(".search-count") as HTMLElement;
    expect(badge().hidden).toBe(true);
    await search(ui, "sample");
    part(ui, "search-close").click();
    expect(searchLayer(ui)!.pois.length).toBe(15);
    expect(part(ui, "search").hasAttribute("data-has-results")).toBe(true);
    expect(badge().hidden).toBe(false);
    expect(badge().textContent).toBe("15");
    expect(searchButton(ui).title).toBe("Search places (15)");
    searchButton(ui).click();
    expect(rows(ui).length).toBeGreaterThan(0);
    part(ui, "search-clear").click();
    expect(badge().hidden).toBe(true);
    expect(searchButton(ui).title).toBe("Search places");
  });

  it("提供元を替えると、出ている結果・印・帰属表記を消す", async () => {
    const fake = fakeProvider();
    const ui = await mountUi(u => {
      u.locationProviders = [fake.provider];
    });
    await search(ui, "sample");
    expect(rows(ui).length).toBeGreaterThan(0);
    ui.locationProviders = [fakeProvider("another").provider];
    expect(rows(ui)).toHaveLength(0);
    expect(status(ui)).toBe("");
    expect(searchLayer(ui)).toBeUndefined();
    expect(
      getMockExtraAttributions(ui.app as HTMLElement)["maplat-ui-location"]
    ).toBeUndefined();
  });

  it("言語を変えると文言を描き直す。提供元の結果は取り直さない", async () => {
    const fake = fakeProvider();
    const ui = await mountUi(u => {
      u.locationProviders = [fake.provider];
    });
    await search(ui, "sample");
    ui.setAttribute("lang", "ja");
    await settle();
    await settle();
    expect(fake.calls).toHaveLength(1);
    // マーカーは今の言語の名前で探し直す（日本語の名前「見本城」は "sample" に当たらない）
    expect(groupTitles(ui)).toEqual([
      "住所 (1)",
      "店舗・施設 (12)",
      "博物館 (1)"
    ]);
    expect(searchButton(ui).title).toBe("場所を検索 (14)");
  });

  it("状態 URL・保存に、検索の語・開いた結果を書かない", async () => {
    const fake = fakeProvider();
    const ui = await mountUi(u => {
      u.setAttribute("state-url", "");
      u.setAttribute("restore-session", "");
      u.locationProviders = [fake.provider];
    });
    await search(ui, "bakery");
    rows(ui)
      .find(r => r.textContent!.includes("Sample Station Bakery"))!
      .click();
    await settle();
    expect(location.href).not.toContain("bakery");
    expect(location.href).not.toContain("maplat-ui-search");
    expect(JSON.stringify({ ...localStorage })).not.toContain(
      "maplat-ui-search"
    );
  });
});

describe("詳しい情報（行を開く）", () => {
  it("行を押すと下に開き、地図のマーカーを選ぶ。もう一度押すと閉じて選択を外す", async () => {
    const fake = fakeProvider();
    const ui = await mountUi(u => {
      u.locationProviders = [fake.provider];
    });
    await search(ui, "bakery");
    const controller = getMockLayerAController(ui.app as HTMLElement)!;
    const row = rows(ui).find(r =>
      r.textContent!.includes("Sample Station Bakery")
    )!;
    row.click();
    expect(row.getAttribute("aria-expanded")).toBe("true");
    const key = searchLayer(ui)!.pois.find(
      p => p.name === "Sample Station Bakery"
    )!.id;
    expect(controller.selectedMarker).toBe(key);
    const detail = row.nextElementSibling as HTMLElement;
    expect(detail.hidden).toBe(false);
    expect(detail.textContent).toContain("2 Sample Street");
    expect(detail.textContent).toContain("Opening hours");
    expect(detail.textContent).toContain("Mo-Fr 09:00-18:00");
    const tel = detail.querySelector('a[href^="tel:"]') as HTMLAnchorElement;
    expect(tel.getAttribute("href")).toBe("tel:+810300000000");
    expect(tel.textContent).toBe("+81 (0)3-0000-0000");
    const site = detail.querySelector(
      'a[target="_blank"]'
    ) as HTMLAnchorElement;
    expect(site.getAttribute("href")).toBe("https://bakery.example.test/");
    expect(site.rel).toBe("noopener noreferrer");
    expect(detail.textContent).toContain("© Sample Places");
    // 吹き出しは開かない
    expect(part(ui, "poi-modal").hidden).toBe(true);
    row.click();
    expect(row.getAttribute("aria-expanded")).toBe("false");
    expect(controller.selectedMarker).toBeUndefined();
  });

  it("値の無い項目は見出しごと出さない", async () => {
    const fake = fakeProvider();
    fake.reply = async () => ({
      results: [{ name: "Plain", group: "poi", lnglat: [139.7, 35.7] }]
    });
    const ui = await mountUi(u => {
      u.locationProviders = [fake.provider];
    });
    await search(ui, "plain");
    rows(ui)[0].click();
    const detail = rows(ui)[0].nextElementSibling as HTMLElement;
    expect(detail.querySelector("dl")).toBeNull();
    expect(detail.textContent).toBe("");
  });

  it("提供元の値は信頼しない: 名前は文字・危ない URL はリンクにしない・帰属表記は洗う", async () => {
    const fake = fakeProvider();
    fake.reply = async () => ({
      results: [
        {
          name: '<img src=x onerror="alert(1)">Evil',
          group: '<script>alert("g")</script>',
          detail: "<b>bold</b>",
          lnglat: [139.7, 35.7],
          attribution:
            '<a href="javascript:alert(1)" onclick="alert(2)">bad</a><script>alert(3)</script> © <a href="https://ok.example.test/">Fine</a>',
          extra: {
            openingHours: "<i>always</i>",
            phone: "call<script>",
            website: "javascript:alert(1)"
          }
        }
      ],
      groups: [
        {
          id: '<script>alert("g")</script>',
          label: "<u>Group</u>"
        }
      ]
    });
    const ui = await mountUi(u => {
      u.locationProviders = [fake.provider];
    });
    await search(ui, "evil");
    rows(ui)[0].click();
    const results = part(ui, "search-results");
    expect(results.querySelector("img, script, b, i, u")).toBeNull();
    expect(rowNames(ui)[0]).toBe('<img src=x onerror="alert(1)">Evil');
    expect(groupTitles(ui)[0]).toBe("<u>Group</u> (1)");
    const detail = rows(ui)[0].nextElementSibling as HTMLElement;
    expect(detail.querySelector('a[href^="tel:"]')).toBeNull();
    expect(detail.textContent).toContain("call<script>");
    expect(detail.textContent).not.toContain("javascript:");
    const links = Array.from(detail.querySelectorAll("a[href]"));
    expect(links.map(a => a.getAttribute("href"))).toEqual([
      "https://ok.example.test/"
    ]);
    expect(shadow(ui).querySelector("[onclick], script")).toBeNull();
    // 地図に渡す名前も文字のまま（層 A が文字として扱う）
    expect(searchLayer(ui)!.pois[0].name).toBe(
      '<img src=x onerror="alert(1)">Evil'
    );
  });

  it("地図で結果のマーカーが押されたら、吹き出しを開かず、パネルを開いてその行を開く（閉じていても）", async () => {
    const fake = fakeProvider();
    const ui = await mountUi(u => {
      u.locationProviders = [fake.provider];
    });
    await search(ui, "sample");
    part(ui, "search-close").click();
    const controller = getMockLayerAController(ui.app as HTMLElement)!;
    // 11 件目より後ろ（「さらに表示」の向こう）の結果
    const poi = searchLayer(ui)!.pois.find(p => p.name === "Sample Shop 12")!;
    controller.fire("clickMarker", poi);
    controller.fire("clickMarkers", [poi]);
    await settle();
    expect(part(ui, "poi-modal").hidden).toBe(true);
    expect(part(ui, "search-panel").hidden).toBe(false);
    const row = rows(ui).find(r => r.textContent!.includes("Sample Shop 12"))!;
    expect(row.getAttribute("aria-expanded")).toBe("true");
    expect(controller.selectedMarker).toBe(poi.id);
    // 状態 URL の開いたマーカー（om）にも書かない
    expect(location.href).not.toContain("maplat-ui-search");
  });

  it("当たったマーカーを囲む輪が押されたら、そのマーカーの吹き出しを開く（重なりのメニューにしない）", async () => {
    const ui = await mountUi(u => u.setAttribute("enable-search", ""));
    await search(ui, "castle");
    const controller = getMockLayerAController(ui.app as HTMLElement)!;
    const ring = searchLayer(ui)!.pois[0];
    const marker = (ui.app as any).getMarker("p1");
    controller.fire("clickMarker", ring);
    controller.fire("clickMarkers", [ring, marker]);
    await settle();
    expect(part(ui, "poi-modal").hidden).toBe(false);
    expect(part(ui, "poi-menu").hidden).toBe(true);
    expect(part(ui, "poi-modal").textContent).toContain("Sample Castle");
  });

  it("結果のマーカーとページのマーカーが重なっていたら、メニューで選ばせる。結果を選ぶとパネルで開く", async () => {
    const fake = fakeProvider();
    const ui = await mountUi(u => {
      u.locationProviders = [fake.provider];
    });
    await search(ui, "bakery");
    const controller = getMockLayerAController(ui.app as HTMLElement)!;
    const place = searchLayer(ui)!.pois.find(
      p => p.name === "Sample Station Bakery"
    )!;
    const marker = (ui.app as any).getMarker("p1");
    controller.fire("clickMarker", marker);
    controller.fire("clickMarkers", [marker, place]);
    await settle();
    const menu = part(ui, "poi-menu");
    expect(menu.hidden).toBe(false);
    const items = Array.from(menu.querySelectorAll("button[data-index]"));
    expect(items.map(b => b.textContent!.trim())).toEqual([
      "Sample Castle",
      "Sample Station Bakery"
    ]);
    (items[1] as HTMLButtonElement).click();
    await settle();
    expect(part(ui, "poi-modal").hidden).toBe(true);
    expect(
      rows(ui)
        .find(r => r.textContent!.includes("Sample Station Bakery"))!
        .getAttribute("aria-expanded")
    ).toBe("true");
  });
});

describe("帰属表記", () => {
  it("提供元・応答・結果ごとの帰属表記を重ねずに集め、地図の帰属表記の欄・パネルの下端・地図情報に出す", async () => {
    const fake = fakeProvider();
    const ui = await mountUi(u => {
      u.locationProviders = [fake.provider];
    });
    const expected = [
      "© Sample Provider",
      "© Sample Map Data contributors",
      "© Sample Places"
    ];
    await search(ui, "sample");
    expect(
      getMockExtraAttributions(ui.app as HTMLElement)["maplat-ui-location"]
    ).toEqual(expected);
    const footer = part(ui, "location-attribution");
    expect(footer.hidden).toBe(false);
    expect(
      Array.from(footer.querySelectorAll(".attribution-item"), c =>
        c.textContent!.trim()
      )
    ).toEqual(expected);
    // 地図情報（見出しつき）
    part(ui, "info").querySelector("button")!.click();
    const cell = part(ui, "map-meta-attributions");
    const section = cell.querySelector(".attribution-location")!;
    expect(section.querySelector("h4")!.textContent).toBe(
      "Attribution for search and directions"
    );
    expect(
      Array.from(section.querySelectorAll(".attribution-item"), i =>
        i.textContent!.trim()
      )
    ).toEqual(expected);
    part(ui, "map-info-close").click();
    // 消したら、どこからも外す（見出しごと）
    part(ui, "search-clear").click();
    expect(
      getMockExtraAttributions(ui.app as HTMLElement)["maplat-ui-location"]
    ).toBeUndefined();
    expect(footer.hidden).toBe(true);
    part(ui, "info").querySelector("button")!.click();
    expect(
      shadow(ui).querySelector(
        '[part~="map-meta-attributions"] .attribution-location'
      )
    ).toBeNull();
  });

  it("何十件の結果が同じ出どころを持っていても、帰属表記は出どころごとに 1 回だけ出す（書き方の揺れも 1 つにまとめる）", async () => {
    const fake = fakeProvider("sample", { attributions: undefined });
    const overture = "Overture Maps Foundation, overturemaps.org";
    fake.reply = async () => ({
      results: Array.from({ length: 40 }, (_, i) => ({
        name: `Sample Shop ${i + 1}`,
        group: "poi",
        lnglat: [139.7 + i * 0.0001, 35.7] as [number, number],
        // 出どころごとに分けた並び（attributions）を持つ結果と、1 本の文字列（attribution）だけの結果
        ...(i % 2 === 0
          ? {
              attributions: [
                overture,
                "© OpenStreetMap contributors",
                // 全角・空白・括弧の URL・著作権の記号の有無だけが違う書き方
                "Ｏverture  Maps Foundation（overturemaps.org）",
                "OpenStreetMap contributors"
              ]
            }
          : { attribution: i % 4 === 1 ? overture : "© Sample Places" })
      }))
    });
    const ui = await mountUi(u => {
      u.locationProviders = [fake.provider];
    });
    await search(ui, "shop");
    const expected = [
      // 同じ出どころは、いちばん長い書き方を最初に現れた位置に残す
      "Ｏverture  Maps Foundation（overturemaps.org）",
      "© OpenStreetMap contributors",
      "© Sample Places"
    ];
    expect(
      getMockExtraAttributions(ui.app as HTMLElement)["maplat-ui-location"]
    ).toEqual(expected);
    const footer = part(ui, "location-attribution");
    expect(
      Array.from(footer.querySelectorAll(".attribution-item"), c =>
        c.textContent!.trim()
      )
    ).toEqual(expected);
    // 開いた行の帰属表記も、その結果の中で重ねない
    rows(ui)[0].click();
    expect(
      Array.from(
        part(ui, "search-result-detail").querySelectorAll(
          ".search-detail-attribution .attribution-item"
        ),
        c => c.textContent!.trim()
      )
    ).toEqual(expected.slice(0, 2));
  });

  it("パネルの下端の帰属表記は 2 行で切り、切れているときだけ「すべて表示」を出す。押すと開き、もう一度押すと戻る", async () => {
    const fake = fakeProvider();
    const ui = await mountUi(u => {
      u.locationProviders = [fake.provider];
    });
    await search(ui, "sample");
    const footer = part(ui, "location-attribution");
    const list = footer.querySelector<HTMLElement>(".search-attribution-list")!;
    const toggle = part(ui, "location-attribution-toggle") as HTMLButtonElement;
    expect(toggle.getAttribute("aria-controls")).toBe(list.id);
    // 切れていなければ出さない（jsdom は高さを持たない）
    expect(toggle.hidden).toBe(true);
    // 2 行を超えたことにする
    Object.defineProperty(list, "scrollHeight", {
      configurable: true,
      get: () => 90
    });
    Object.defineProperty(list, "clientHeight", {
      configurable: true,
      get: () => 30
    });
    window.dispatchEvent(new Event("resize"));
    expect(toggle.hidden).toBe(false);
    expect(toggle.textContent).toBe("Show all");
    expect(toggle.getAttribute("aria-label")).toBe(
      "Attribution for search and directions: Show all"
    );
    expect(toggle.getAttribute("aria-expanded")).toBe("false");
    toggle.click();
    expect(footer.dataset.expanded).toBe("true");
    expect(toggle.getAttribute("aria-expanded")).toBe("true");
    expect(toggle.textContent).toBe("Show less");
    // 開いている間は、高さによらず出したまま（戻せる）
    Object.defineProperty(list, "scrollHeight", {
      configurable: true,
      get: () => 30
    });
    window.dispatchEvent(new Event("resize"));
    expect(toggle.hidden).toBe(false);
    // 行を開くなど、帰属表記が変わらない描き直しでは、開いたまま
    rows(ui)[0].click();
    expect(footer.dataset.expanded).toBe("true");
    toggle.click();
    expect(footer.dataset.expanded).toBeUndefined();
    expect(toggle.getAttribute("aria-expanded")).toBe("false");
    expect(toggle.hidden).toBe(true);
    // 言語を替えると、文言も替わる
    Object.defineProperty(list, "scrollHeight", {
      configurable: true,
      get: () => 90
    });
    ui.lang = "ja";
    await settle();
    expect(toggle.textContent).toBe("すべて表示");
  });

  it("マーカーだけの検索・結果が 0 件の提供元では、帰属表記を出さない", async () => {
    const fake = fakeProvider();
    fake.reply = async () => ({ results: [] });
    const ui = await mountUi(u => {
      u.locationProviders = [fake.provider];
    });
    await search(ui, "castle");
    expect(rowNames(ui)).toEqual(["Sample Castle"]);
    expect(
      getMockExtraAttributions(ui.app as HTMLElement)["maplat-ui-location"]
    ).toBeUndefined();
    expect(part(ui, "location-attribution").hidden).toBe(true);
  });

  it("要素を外すと、子の地図に足した帰属表記を外す。付け直しても、前の検索の印・結果は残らない", async () => {
    const fake = fakeProvider();
    const ui = await mountUi(u => {
      u.locationProviders = [fake.provider];
    });
    await search(ui, "sample");
    const app = ui.app as HTMLElement;
    expect((app as any).getPoiLayer("maplat-ui-search")).toBeTruthy();
    ui.remove();
    await settle();
    expect(getMockExtraAttributions(app)["maplat-ui-location"]).toBeUndefined();
    document.body.appendChild(ui);
    await ui.ready;
    expect(searchLayer(ui)).toBeUndefined();
    expect(rows(ui)).toHaveLength(0);
    expect(part(ui, "search-panel").hidden).toBe(true);
  });
});

describe("待っている間（2 秒を超えたら準備中）", () => {
  it("起こしの口を持たない提供元: 2 秒までは「検索中」、超えたら「時間がかかっています」", async () => {
    const fake = fakeProvider();
    fake.reply = (_q, context) => hang(context);
    const ui = await mountUi(u => {
      u.locationProviders = [fake.provider];
    });
    searchButton(ui).click();
    vi.useFakeTimers();
    type(ui, "sample");
    pressEnter(ui);
    await vi.advanceTimersByTimeAsync(1900);
    expect(status(ui)).toBe("Markers on this map: 1 / Searching…");
    await vi.advanceTimersByTimeAsync(200);
    expect(status(ui)).toBe(
      "Markers on this map: 1 / The search is taking longer than usual"
    );
    // 待っている間も、マーカーの当たりは開ける
    rows(ui)[0].click();
    expect(rows(ui)[0].getAttribute("aria-expanded")).toBe("true");
  });

  it("起こしの口を持つ提供元: 2 秒を超えたら「準備しています…1 分ほど」", async () => {
    const fake = fakeProvider("sample", { warm: async () => "ready" });
    fake.reply = (_q, context) => hang(context);
    const ui = await mountUi(u => {
      u.locationProviders = [fake.provider];
    });
    searchButton(ui).click();
    await settle();
    vi.useFakeTimers();
    type(ui, "nothing-here");
    pressEnter(ui);
    await vi.advanceTimersByTimeAsync(100);
    expect(status(ui)).toBe("Searching…");
    await vi.advanceTimersByTimeAsync(2000);
    expect(status(ui)).toBe(
      "Preparing the search service. The first search may take up to a minute"
    );
  });

  it("起こしが「起こしている最中」を返していたら、最初から準備中と書く。1 回成功した後は「検索中」", async () => {
    const fake = fakeProvider("sample", { warm: async () => "warming" });
    let release!: () => void;
    fake.reply = () =>
      new Promise(resolve => {
        release = () => resolve({ results: [] });
      });
    const ui = await mountUi(u => {
      u.locationProviders = [fake.provider];
    });
    await search(ui, "nothing-here");
    expect(status(ui)).toBe(
      "Preparing the search service. The first search may take up to a minute"
    );
    release();
    await settle();
    expect(status(ui)).toBe("No results for: nothing-here");
    await search(ui, "nothing-here");
    expect(status(ui)).toBe("Searching…");
  });

  it("時間切れ（提供元の timeoutMs）で、検索できなかった旨と「もう一度検索する」を出す", async () => {
    const fake = fakeProvider("sample", { timeoutMs: 5000 });
    fake.reply = (_q, context) => hang(context);
    const ui = await mountUi(u => {
      u.locationProviders = [fake.provider];
    });
    vi.spyOn(console, "warn").mockImplementation(() => undefined);
    searchButton(ui).click();
    vi.useFakeTimers();
    type(ui, "castle");
    pressEnter(ui);
    await vi.advanceTimersByTimeAsync(5100);
    expect(errors(ui).map(e => e.dataset.code)).toEqual(["timeout"]);
    expect(errors(ui)[0].textContent).toContain(
      "Sample Search could not complete the search"
    );
    expect(part(ui, "search-retry").textContent).toBe("Search again");
    // マーカーの当たりは出たまま
    expect(rowNames(ui)).toEqual(["Sample Castle"]);
    expect(status(ui)).toBe("Markers on this map: 1");
  });
});

describe("失敗（理由をパネルに出し、地図とマーカーの検索は止めない）", () => {
  const failing = (
    error: unknown,
    extra: Partial<MaplatLocationProvider> = {}
  ) => {
    const fake = fakeProvider("sample", extra);
    fake.reply = async () => {
      throw error;
    };
    return fake;
  };

  it.each([
    [
      "unauthorized",
      new LocationProviderError("unauthorized", "secret detail"),
      "Sample Search is unavailable (missing or invalid key)",
      false
    ],
    [
      "forbidden",
      new LocationProviderError("forbidden", "secret detail"),
      "Sample Search is not available on this site",
      false
    ],
    [
      "rate-limited",
      new LocationProviderError("rate-limited", "secret detail"),
      "Sample Search has reached its usage limit. Try again later",
      true
    ],
    [
      "rate-limited",
      new LocationProviderError("rate-limited", "secret detail", {
        reason: "daily-limit"
      }),
      "Sample Search has reached its daily usage limit. Try again another day",
      true
    ],
    [
      "rate-limited",
      new LocationProviderError("rate-limited", "secret detail", {
        reason: "monthly-limit"
      }),
      "Sample Search has reached its monthly usage limit",
      true
    ],
    [
      "unreachable",
      new LocationProviderError("unreachable", "secret detail"),
      "Offline. Searched the markers on this map only",
      true
    ],
    [
      "failed",
      new LocationProviderError("failed", "secret detail"),
      "Sample Search could not complete the search",
      true
    ],
    [
      "failed",
      new TypeError("secret detail"),
      "Sample Search could not complete the search",
      true
    ]
  ])("%s: 理由の文を出す", async (code, error, text, retry) => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => undefined);
    const fake = failing(error);
    const ui = await mountUi(u => {
      u.locationProviders = [fake.provider];
    });
    await search(ui, "castle");
    const [alert] = errors(ui);
    expect(errors(ui)).toHaveLength(1);
    expect(alert.getAttribute("role")).toBe("alert");
    expect(alert.dataset.code).toBe(code);
    expect(alert.querySelector(".search-error-text")!.textContent).toBe(text);
    expect(!!alert.querySelector('[part~="search-retry"]')).toBe(retry);
    // 提供元の言い分は画面に出さず、console にだけ出す
    expect(shadow(ui).textContent).not.toContain("secret detail");
    expect(warn.mock.calls.flat().join("\n")).toContain(
      '<maplat-ui>: location provider "sample" failed'
    );
    // マーカーの検索は止まらない
    expect(rowNames(ui)).toEqual(["Sample Castle"]);
    expect(status(ui)).toBe("Markers on this map: 1");
    // 地図も操作できる（パネルは背景を inert にしない）
    expect((ui.app as HTMLElement).hasAttribute("inert")).toBe(false);
    rows(ui)[0].click();
    expect(getMockLayerAController(ui.app as HTMLElement)!.selectedMarker).toBe(
      "p1"
    );
  });

  it("名前の無い提供元は「検索サービス」と書く", async () => {
    vi.spyOn(console, "warn").mockImplementation(() => undefined);
    const fake = failing(new LocationProviderError("forbidden"));
    delete fake.provider.name;
    const ui = await mountUi(u => {
      u.locationProviders = [fake.provider];
    });
    await search(ui, "castle");
    expect(errors(ui)[0].textContent).toBe(
      "The search service is not available on this site"
    );
    ui.setAttribute("lang", "ja");
    await settle();
    await settle();
    expect(errors(ui)[0].textContent).toBe(
      "検索サービスは、このサイトでは使えません"
    );
  });

  it("鍵・サイトの失敗（401・403）の後は、その提供元を呼ばない。理由は出したままにし、マーカーの検索は続く", async () => {
    vi.spyOn(console, "warn").mockImplementation(() => undefined);
    const fake = failing(new LocationProviderError("unauthorized"));
    const other = fakeProvider("other");
    const ui = await mountUi(u => {
      u.locationProviders = [fake.provider, other.provider];
    });
    await search(ui, "castle");
    await search(ui, "castle");
    expect(fake.calls).toHaveLength(1);
    expect(other.calls).toHaveLength(2);
    expect(errors(ui)).toHaveLength(1);
    expect(errors(ui)[0].dataset.code).toBe("unauthorized");
    // ほかの提供元の結果とマーカーの当たりは出る
    expect(groupTitles(ui)[0]).toBe("Markers on this map (1)");
    expect(groupTitles(ui).join(" ")).toContain("Shops and facilities (12)");
  });

  it("「もう一度検索する」で、同じ語をもう一度送る", async () => {
    vi.spyOn(console, "warn").mockImplementation(() => undefined);
    const fake = failing(new LocationProviderError("unreachable"));
    const ui = await mountUi(u => {
      u.locationProviders = [fake.provider];
    });
    await search(ui, "castle");
    fake.reply = async () => sampleResponse();
    type(ui, "something else not sent");
    part(ui, "search-retry").click();
    await settle();
    expect(fake.calls.map(c => c.query.text)).toEqual(["castle", "castle"]);
    expect(errors(ui)).toHaveLength(0);
    expect(groupTitles(ui).join(" ")).toContain("Addresses (1)");
  });

  it("待ち秒数を知らされた利用量の上限: その間は呼ばずに残りの秒数を出し、明けたら「もう一度検索する」を出す", async () => {
    vi.spyOn(console, "warn").mockImplementation(() => undefined);
    const fake = failing(
      new LocationProviderError("rate-limited", undefined, {
        retryAfterSec: 30,
        reason: "daily-limit"
      })
    );
    const ui = await mountUi(u => {
      u.locationProviders = [fake.provider];
    });
    searchButton(ui).click();
    vi.useFakeTimers();
    type(ui, "castle");
    pressEnter(ui);
    await vi.advanceTimersByTimeAsync(10);
    const wait = () =>
      errors(ui)[0].querySelector(".search-error-wait")?.textContent;
    expect(wait()).toBe("You can search again in 30 s");
    expect(part(ui, "search-retry")).toBeNull();
    await vi.advanceTimersByTimeAsync(10_000);
    expect(wait()).toBe("You can search again in 20 s");
    // 待ちの間の Enter は、提供元を呼ばない（マーカーの検索は働く）
    pressEnter(ui);
    await vi.advanceTimersByTimeAsync(10);
    expect(fake.calls).toHaveLength(1);
    expect(rowNames(ui)).toEqual(["Sample Castle"]);
    expect(wait()).toMatch(/^You can search again in (20|19) s$/);
    await vi.advanceTimersByTimeAsync(21_000);
    expect(wait()).toBeUndefined();
    expect(part(ui, "search-retry").textContent).toBe("Search again");
    part(ui, "search-retry").click();
    await vi.advanceTimersByTimeAsync(10);
    expect(fake.calls).toHaveLength(2);
  });

  it("オフラインでは提供元を呼ばず、通信できない旨を出す。マーカーの検索は働く", async () => {
    vi.spyOn(console, "warn").mockImplementation(() => undefined);
    const fake = fakeProvider();
    const ui = await mountUi(u => {
      u.locationProviders = [fake.provider];
    });
    const online = vi.spyOn(navigator, "onLine", "get").mockReturnValue(false);
    await search(ui, "castle");
    expect(fake.calls).toHaveLength(0);
    expect(errors(ui).map(e => e.dataset.code)).toEqual(["unreachable"]);
    expect(rowNames(ui)).toEqual(["Sample Castle"]);
    // 繋がったら、「もう一度検索する」で届く
    online.mockReturnValue(true);
    part(ui, "search-retry").click();
    await settle();
    expect(fake.calls).toHaveLength(1);
    expect(errors(ui)).toHaveLength(0);
  });

  it("1 つの提供元の失敗で、ほかの提供元の結果を止めない。同じ文の失敗は 1 回だけ出す", async () => {
    vi.spyOn(console, "warn").mockImplementation(() => undefined);
    const a = failing(new LocationProviderError("unreachable"));
    const b = fakeProvider("b");
    const c = fakeProvider("c");
    c.reply = async () => {
      throw new LocationProviderError("unreachable");
    };
    const ui = await mountUi(u => {
      u.locationProviders = [a.provider, b.provider, c.provider];
    });
    await search(ui, "sample");
    expect(errors(ui)).toHaveLength(1);
    expect(groupTitles(ui).join(" ")).toContain("Shops and facilities (12)");
  });

  it("結果が無く失敗だけのときも、「検索結果を消す」で失敗の表示を片付けられる", async () => {
    vi.spyOn(console, "warn").mockImplementation(() => undefined);
    const fake = failing(new LocationProviderError("failed"));
    const ui = await mountUi(u => {
      u.locationProviders = [fake.provider];
    });
    await search(ui, "nothing-here");
    expect(errors(ui)).toHaveLength(1);
    expect(part(ui, "search-clear").hidden).toBe(false);
    part(ui, "search-clear").click();
    expect(errors(ui)).toHaveLength(0);
    expect(part(ui, "search-errors").hidden).toBe(true);
  });
});
