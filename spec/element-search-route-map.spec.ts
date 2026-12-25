// @vitest-environment jsdom
// <maplat-ui> の検索・経路の、地図に出るものと言葉の単体テスト。
//   - 経路の線は、白い縁（幅 9）の上に区間の線を重ねる。バスの色は道の色（橙・黄）と紛れない。区間の一覧の色の印は、
//     地図の線と同じ値を使う
//   - 経路を調べたら、出発地と目的地・線の全体を、板に隠れていない範囲へ収める（候補を替えたときも。利用者が
//     自分で地図を動かした後は、動かさない）。出発地の印は、目的地のピンと形の違う印
//   - 提供元が使えないときは、「この地図のマーカーには見つかりませんでした」と「場所の検索は、いま使えません」を
//     分けて出し、鍵の失敗の詳しい理由は画面に出さない
//   - 検索結果と経路があるときは、消すボタンの名前にそれが入る
//   - 説明の無いマーカーには「詳しい情報を開く」を出さない
//   - 地図メモは端末の中だけで探し、押すとその場所へ移ってメモを開ける
import { describe, it, expect, afterEach, beforeEach, vi } from "vitest";
import {
  defineMockMaplatApp,
  getMockLayerAController
} from "@maplat/core/conformance";
import { MAPLAT_UI_TAG } from "@maplat/core/common";
import { defineMaplatUi, type MaplatUiElement } from "../src/element";
import { SEARCH_ORIGIN_ICON } from "../src/element/search-icons";
import {
  createMemoStore,
  LocationProviderError,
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
      name: { en: "Sample Castle" },
      address: "1 Castle Street"
    },
    {
      id: "p2",
      namespaceID: "p2",
      lnglat: [139.72, 35.72],
      name: { en: "Sample Shrine" },
      address: "2 Shrine Street",
      desc: "<b>Old</b> shrine"
    }
  ]
};

const BAKERY: [number, number] = [139.705, 35.705];

function provider(
  extra: Partial<MaplatLocationProvider> = {}
): MaplatLocationProvider {
  return {
    id: "sample",
    name: { en: "Sample Search" },
    routeModes: ["walk", "transit"],
    search: async () => ({
      results: [{ name: "Sample Bakery", group: "poi", lnglat: BAKERY }]
    }),
    route: async query => {
      const [from, to] = [query.from, query.to];
      const mid: [number, number] = [
        (from[0] + to[0]) / 2,
        (from[1] + to[1]) / 2
      ];
      return query.mode === "transit"
        ? {
            routes: [
              {
                minutes: 20,
                legs: [
                  { mode: "walk", line: [from, mid] },
                  { mode: "bus", line: [mid, to] }
                ]
              },
              {
                minutes: 30,
                legs: [{ mode: "walk", line: [from, to] }]
              }
            ]
          }
        : {
            routes: [
              { minutes: 10, legs: [{ mode: "walk", line: [from, to] }] }
            ]
          };
    },
    ...extra
  };
}

const shadow = (ui: Ui) => ui.shadowRoot!;
const part = (ui: Ui, name: string) =>
  shadow(ui).querySelector(`[part~="${name}"]`) as HTMLElement;
const parts = (ui: Ui, name: string) =>
  Array.from(shadow(ui).querySelectorAll<HTMLElement>(`[part~="${name}"]`));
const settle = async () => {
  for (let i = 0; i < 5; i++) await new Promise(r => setTimeout(r, 0));
};
const radios = (ui: Ui, name: string) =>
  Array.from(
    part(ui, name).querySelectorAll<HTMLButtonElement>('[role="radio"]')
  );

const ADDED = new WeakMap<Ui, Array<Record<string, any>>>();
function watchLines(ui: Ui) {
  const added: Array<Record<string, any>> = [];
  ADDED.set(ui, added);
  const app = ui.app as any;
  const add = app.addLine.bind(app);
  app.addLine = (data: Record<string, any>) => {
    added.push(structuredClone(data));
    return add(data);
  };
}

async function mountUi(
  options: {
    memo?: boolean;
    providers?: MaplatLocationProvider[];
    setting?: typeof SETTING;
  } = {}
): Promise<Ui> {
  const ui = document.createElement(MAPLAT_UI_TAG) as Ui;
  ui.setting = structuredClone(options.setting ?? SETTING);
  ui.setAttribute("app-id", "search-route-map");
  ui.setAttribute("enable-search", "");
  if (options.memo) ui.setAttribute("enable-memo", "");
  if (options.providers) ui.locationProviders = options.providers;
  document.body.appendChild(ui);
  await ui.ready;
  watchLines(ui);
  return ui;
}

async function search(ui: Ui, text: string) {
  const button = part(ui, "search").querySelector("button")!;
  if (part(ui, "search-panel").hidden) button.click();
  (part(ui, "search-input") as HTMLInputElement).value = text;
  (part(ui, "search-form") as HTMLFormElement).requestSubmit();
  await settle();
}

const rowOf = (ui: Ui, name: string) =>
  parts(ui, "search-result").find(r => r.textContent!.includes(name))!;

async function openRoute(ui: Ui, name = "Sample Bakery") {
  await search(ui, "sample");
  rowOf(ui, name).click();
  (
    shadow(ui).querySelector(
      '[part~="search-result-detail"]:not([hidden]) [part~="route-open"]'
    ) as HTMLButtonElement
  ).click();
  await settle();
}

const rect = (l: number, t: number, r: number, b: number): DOMRect =>
  ({
    left: l,
    top: t,
    right: r,
    bottom: b,
    x: l,
    y: t,
    width: r - l,
    height: b - t,
    toJSON() {}
  }) as DOMRect;

beforeEach(() => {
  history.replaceState(null, "", "http://localhost:3000/");
  localStorage.clear();
});
afterEach(() => {
  vi.useRealTimers();
  document.body.replaceChildren();
  vi.restoreAllMocks();
});

describe("経路の線", () => {
  it("白い縁（幅 9）を先に敷き、その上に区間の線を重ねる。縁の id は経路の線の id と分ける", async () => {
    const ui = await mountUi({ providers: [provider()] });
    await openRoute(ui);
    const added = ADDED.get(ui)!;
    expect(added.map(line => line.id)).toEqual([
      "maplat-ui-routecase-0",
      "maplat-ui-route-0"
    ]);
    expect(added[0].stroke).toEqual({ color: "#ffffff", width: 9 });
    expect(added[1].stroke.width).toBe(5);
  });

  it("バスは道の色（橙・黄）と紛れない色。区間の一覧の色の印は、地図の線と同じ値", async () => {
    const ui = await mountUi({ providers: [provider()] });
    await openRoute(ui);
    radios(ui, "route-mode")[1].click();
    await settle();
    const bus = ADDED.get(ui)!.find(
      line => line.id !== undefined && line.stroke.color === "#b3005f"
    );
    expect(bus).toBeTruthy();
    const swatches = parts(ui, "route-legs")[0].querySelectorAll<HTMLElement>(
      ".route-leg-swatch"
    );
    expect(
      Array.from(swatches).map(el => el.style.getPropertyValue("--_leg-color"))
    ).toContain("#b3005f");
  });
});

describe("経路を収める", () => {
  function stub(ui: Ui) {
    const app = ui.app as any;
    const frame = shadow(ui).querySelector(".frame")!;
    const size = rect(0, 0, 1000, 600);
    vi.spyOn(frame, "getBoundingClientRect").mockReturnValue(size);
    vi.spyOn(app, "getBoundingClientRect").mockReturnValue(size);
    vi.spyOn(part(ui, "search-panel"), "getBoundingClientRect").mockReturnValue(
      rect(50, 8, 350, 500)
    );
    return app;
  }

  async function routeWithFit(ui: Ui) {
    await search(ui, "sample");
    rowOf(ui, "Sample Bakery").click();
    vi.useFakeTimers();
    (
      shadow(ui).querySelector(
        '[part~="search-result-detail"]:not([hidden]) [part~="route-open"]'
      ) as HTMLButtonElement
    ).click();
    await vi.advanceTimersByTimeAsync(4000);
  }

  it("経路の全体が、板の右の隠れていない範囲（余白を残して）に入る", async () => {
    const ui = await mountUi({ providers: [provider()] });
    const app = stub(ui);
    await routeWithFit(ui);
    // 点ではなく、印の絵（目的地のピンは点の上へ高さ 52・左右 18）を含めて、余白（24）を残して入る
    const points = [
      { at: [139.7, 35.7], pin: { up: 31, side: 16 } },
      { at: BAKERY, pin: { up: 52, side: 18 } }
    ] as const;
    // 収めたのはこちらが動かしたことなので、「いまの地図の中心で調べ直す」は出さない
    expect(part(ui, "route-recenter").hidden).toBe(true);
    for (const {
      at: [lng, lat],
      pin
    } of points) {
      const p = await app.lngLatToClientPoint(lng, lat);
      expect(p.x - pin.side, `${lng}`).toBeGreaterThanOrEqual(350 + 24 - 2);
      expect(p.x + pin.side, `${lng}`).toBeLessThanOrEqual(1000 - 24 + 2);
      expect(p.y - pin.up, `${lat}`).toBeGreaterThanOrEqual(40 + 24 - 2);
      expect(p.y, `${lat}`).toBeLessThanOrEqual(600 - 70 - 24 + 2);
    }
  });

  it("候補を替えたときも収め直す。利用者が板の外で地図を動かした後は、動かさない", async () => {
    const ui = await mountUi({ providers: [provider()] });
    const app = stub(ui);
    await routeWithFit(ui);
    const set = vi.spyOn(app, "setViewpoint");
    radios(ui, "route-mode")[1].click();
    await vi.advanceTimersByTimeAsync(4000);
    expect(set).toHaveBeenCalled();

    set.mockClear();
    shadow(ui)
      .querySelector(".frame")!
      .dispatchEvent(new Event("pointerdown", { bubbles: true }));
    radios(ui, "route-mode")[0].click();
    await vi.advanceTimersByTimeAsync(4000);
    expect(set).not.toHaveBeenCalled();
  });

  it("出発地の印は、目的地のピンと形の違う印で描く", async () => {
    const ui = await mountUi({ providers: [provider()] });
    await openRoute(ui);
    const pois = (ui.app as any).getPoiLayer("maplat-ui-search").pois as Array<{
      id: string;
      icon: string;
    }>;
    const origin = pois.find(poi => poi.id.endsWith("route-origin"));
    expect(origin?.icon).toBe(SEARCH_ORIGIN_ICON);
    expect(
      pois
        .filter(poi => poi.id !== origin?.id)
        .every(poi => poi.icon !== SEARCH_ORIGIN_ICON)
    ).toBe(true);
  });
});

describe("提供元が使えないとき", () => {
  const failing = (code: "unauthorized" | "forbidden") =>
    provider({
      search: async () => {
        throw new LocationProviderError(code, "secret key detail");
      }
    });

  it.each(["unauthorized", "forbidden"] as const)(
    "%s: マーカーに無いことと、場所の検索が使えないことを分けて出し、鍵の詳しい理由は画面に出さない",
    async code => {
      const warn = vi
        .spyOn(console, "warn")
        .mockImplementation(() => undefined);
      const ui = await mountUi({ providers: [failing(code)] });
      await search(ui, "nothing-matches");
      expect(part(ui, "search-status").textContent).toBe(
        "No markers on this map match: nothing-matches"
      );
      expect(part(ui, "search-error").textContent).toContain(
        "Place search is unavailable right now"
      );
      expect(shadow(ui).textContent).not.toContain("secret key detail");
      expect(part(ui, "search-panel").textContent).not.toMatch(/key/i);
      expect(warn.mock.calls.flat().join("\n")).toContain("secret key detail");
    }
  );

  it("提供元が使えても、見つからないだけなら、ふつうの「見つかりませんでした」", async () => {
    const ui = await mountUi({
      providers: [provider({ search: async () => ({ results: [] }) })]
    });
    await search(ui, "nothing-matches");
    expect(part(ui, "search-status").textContent).toBe(
      "No results for: nothing-matches"
    );
  });

  it("経路の提供元の鍵の失敗も、理由は「いま調べられません」だけ（鍵の話を出さない）", async () => {
    vi.spyOn(console, "warn").mockImplementation(() => undefined);
    const ui = await mountUi({
      providers: [
        provider({
          route: async () => {
            throw new LocationProviderError(
              "unauthorized",
              "secret key detail"
            );
          }
        })
      ]
    });
    await openRoute(ui);
    expect(part(ui, "route-error").textContent).toContain(
      "Routes can't be looked up right now"
    );
    expect(shadow(ui).textContent).not.toContain("secret key detail");
  });
});

describe("消すボタンの名前と、開いた行のボタン", () => {
  it("経路があるときは「検索結果と経路を消す」", async () => {
    const ui = await mountUi({ providers: [provider()] });
    await search(ui, "sample");
    expect(part(ui, "search-clear").textContent).toBe("Clear search results");
    rowOf(ui, "Sample Bakery").click();
    (
      shadow(ui).querySelector(
        '[part~="search-result-detail"]:not([hidden]) [part~="route-open"]'
      ) as HTMLButtonElement
    ).click();
    await settle();
    part(ui, "route-back").click();
    expect(part(ui, "search-clear").textContent).toBe(
      "Clear search results and route"
    );
  });

  it("説明の無いマーカーには「詳しい情報を開く」を出さない。説明のあるものには出す", async () => {
    const ui = await mountUi();
    await search(ui, "sample");
    rowOf(ui, "Sample Castle").click();
    expect(shadow(ui).querySelector('[part~="search-open-marker"]')).toBeNull();
    rowOf(ui, "Sample Shrine").click();
    expect(
      shadow(ui).querySelector('[part~="search-open-marker"]')
    ).not.toBeNull();
  });
});

describe("地図メモの検索", () => {
  function seed() {
    const store = createMemoStore({
      appKey: "search-route-map",
      storage: localStorage
    });
    const memo = store.add({
      title: "Castle gate",
      body: "Meet here\nat noon",
      lnglat: [139.69, 35.69]
    });
    store.add({ title: "Lunch", body: "ramen", lnglat: [139.68, 35.68] });
    return memo;
  }

  it("enable-memo のときだけ、「地図メモ」の種類に出る。端末の中だけで探し、外へは何も送らない", async () => {
    const memo = seed();
    const searchSpy = vi.fn(async () => ({ results: [] }));
    const ui = await mountUi({
      memo: true,
      providers: [provider({ search: searchSpy })]
    });
    await search(ui, "castle");
    const titles = parts(ui, "search-group-title").map(t => t.textContent);
    expect(titles).toContain("Map notes (1)");
    // 提供元へ渡ったのは、語・地図の中心・表示範囲だけ（メモの中身は出ない）
    expect(JSON.stringify(searchSpy.mock.calls)).not.toContain("noon");
    expect(JSON.stringify(searchSpy.mock.calls)).not.toContain(memo.id);
    expect(rowOf(ui, "Castle gate")).toBeTruthy();

    const off = await mountUi({ providers: [provider()] });
    await search(off, "castle");
    expect(
      parts(off, "search-group-title").map(t => t.textContent)
    ).not.toContain("Map notes (1)");
  });

  it("押すと、その場所へ地図が移り、「メモを開く」でメモの編集の画面が開く", async () => {
    const memo = seed();
    const ui = await mountUi({ memo: true });
    await search(ui, "castle");
    rowOf(ui, "Castle gate").click();
    expect(getMockLayerAController(ui.app as HTMLElement)!.selectedMarker).toBe(
      `maplat-memo:${memo.id}`
    );
    // 本文は文字として出る・経路や「メモに追加」は出ない
    const detail = shadow(ui).querySelector(
      '[part~="search-result-detail"]:not([hidden])'
    )!;
    expect(detail.textContent).toContain("Meet here");
    expect(detail.querySelector('[part~="route-open"]')).toBeNull();
    expect(detail.querySelector('[part~="search-add-memo"]')).toBeNull();
    (
      detail.querySelector('[part~="search-open-memo"]') as HTMLButtonElement
    ).click();
    expect((part(ui, "memo-title-input") as HTMLInputElement).value).toBe(
      "Castle gate"
    );
  });
});
