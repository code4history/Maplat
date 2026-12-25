// @vitest-environment jsdom
// <maplat-ui> の検索のパネルの、経路の表示（「ここへの経路を調べる」→ 徒歩・バス・電車の経路）の単体テスト。
// @maplat/core/conformance の模擬の層 A と、偽の提供元で確かめる（本物のサービスは呼ばない）。
//   - 目的地は選んだ結果、出発地は現在地か検索したときの地図の中心（「現在地」を選んだときに、位置の取得を始める）
//   - 提供元へ渡すのは、出発地と目的地の経緯度と手段だけ（目的地がマーカーでも、名前・説明は渡さない）
//   - 徒歩が既定。バス・電車は、提供元が受けるときだけ切り替えられる
//   - 線は層 A の addLine（徒歩は点線、バスは赤紫、電車は緑）。消すのは自分の線だけ
//   - 所要時間・距離・候補の一覧・区間の一覧・道順。帰属表記
//   - 見つからない・失敗・待ち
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
  type LocationRouteQuery,
  type LocationRouteResponse,
  type MaplatLocationProvider
} from "../src/headless";
import { waitLang } from "./wait-lang";

/* eslint-disable @typescript-eslint/no-explicit-any */

type Ui = MaplatUiElement & HTMLElement;

defineMockMaplatApp();
defineMaplatUi();

/** ほかに現れない目印（マーカーの中身が提供元へ出ていないことを確かめる）。 */
const CANARY = "CANARY-ROUTE-81fd2c";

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
      name: { ja: "見本城", en: `Sample Castle ${CANARY}` },
      address: `1 Castle Street ${CANARY}`,
      desc: `<b>keep</b> ${CANARY}`
    }
  ]
};

const BAKERY: [number, number] = [139.705, 35.705];
const WALK_LINE: Array<[number, number]> = [
  [139.7, 35.7],
  [139.7, 35.705],
  BAKERY
];

function walkResponse(): LocationRouteResponse {
  return {
    routes: [
      {
        minutes: 12.4,
        km: 0.93,
        legs: [{ mode: "walk", line: WALK_LINE }],
        steps: [{ text: "Head north on Sample Street" }, { text: "Turn right" }]
      }
    ],
    attributions: ["© Sample Route Data"]
  };
}

function transitResponse(): LocationRouteResponse {
  return {
    routes: [
      {
        minutes: 34,
        start: "2027-02-01T10:05:00",
        end: "2027-02-01T10:39:00",
        legs: [
          {
            mode: "walk",
            line: [
              [139.7, 35.7],
              [139.701, 35.701]
            ],
            minutes: 4
          },
          {
            mode: "bus",
            line: [
              [139.701, 35.701],
              [139.703, 35.703]
            ],
            label: "Sample Loop Bus",
            from: "Castle Gate",
            to: "Sample Station",
            minutes: 12
          },
          {
            mode: "rail",
            line: [
              [139.703, 35.703],
              [139.7045, 35.7045]
            ],
            label: "Sample Line",
            minutes: 9
          },
          {
            mode: "ferry",
            line: [
              [139.7045, 35.7045],
              [139.7048, 35.7048]
            ],
            color: "#123456"
          }
        ]
      },
      {
        minutes: 41,
        legs: [
          {
            mode: "bus",
            line: [[139.7, 35.7], BAKERY],
            // 提供元の値は信頼しない: 文字として入れる・形の違う色は使わない
            label: "<img src=x onerror=alert(1)>Express",
            color: "red"
          }
        ]
      },
      // 乗り物を使わない直行の案
      { minutes: 15, km: 1.1, legs: [{ mode: "walk", line: WALK_LINE }] }
    ],
    attributions: ["© Sample Route Data"]
  };
}

interface Fake {
  provider: MaplatLocationProvider;
  routes: Array<{ query: LocationRouteQuery; context: LocationCallContext }>;
  /** 提供元に渡った引数の全部（外へ出る物の点検用）。 */
  sent: unknown[];
  reply: (
    query: LocationRouteQuery,
    context: LocationCallContext
  ) => Promise<LocationRouteResponse>;
}

function fakeProvider(extra: Partial<MaplatLocationProvider> = {}): Fake {
  const fake: Fake = {
    routes: [],
    sent: [],
    reply: async query =>
      query.mode === "transit" ? transitResponse() : walkResponse(),
    provider: {
      id: "sample",
      name: { ja: "見本の検索", en: "Sample Search" },
      attributions: ["© Sample Provider"],
      routeModes: ["walk", "transit"],
      search: async query => {
        fake.sent.push(query);
        return {
          results: [
            {
              name: "Sample Station Bakery",
              group: "poi",
              detail: "2 Sample Street",
              lnglat: BAKERY,
              attribution: "© Sample Places"
            },
            {
              name: "Far Away Museum",
              group: "poi",
              lnglat: [140.5, 36.5]
            }
          ]
        };
      },
      route: (query, context) => {
        fake.routes.push({ query, context });
        fake.sent.push(query);
        return fake.reply(query, context);
      },
      ...extra
    }
  };
  return fake;
}

const shadow = (ui: Ui) => ui.shadowRoot!;
const part = (ui: Ui, name: string) =>
  shadow(ui).querySelector(`[part~="${name}"]`) as HTMLElement;
const parts = (ui: Ui, name: string) =>
  Array.from(shadow(ui).querySelectorAll<HTMLElement>(`[part~="${name}"]`));
const searchButton = (ui: Ui) =>
  part(ui, "search").querySelector("button") as HTMLButtonElement;
const input = (ui: Ui) => part(ui, "search-input") as HTMLInputElement;
const rows = (ui: Ui) => parts(ui, "search-result");
const row = (ui: Ui, name: string) =>
  rows(ui).find(r => r.textContent!.includes(name))!;
const routeOpen = (ui: Ui) =>
  shadow(ui).querySelector<HTMLButtonElement>(
    '[part~="search-result-detail"]:not([hidden]) [part~="route-open"]'
  );
const radios = (ui: Ui, name: string) =>
  Array.from(
    part(ui, name).querySelectorAll<HTMLButtonElement>('[role="radio"]')
  );
const checked = (ui: Ui, name: string) =>
  radios(ui, name).find(r => r.getAttribute("aria-checked") === "true")
    ?.textContent;
/** 地図に今ある線（id つき）。層 A の線の一覧は id を返さないので、addLine・removeLine を見張って数える。 */
const LINES = new WeakMap<Ui, Map<string, Record<string, any>>>();
const lines = (ui: Ui) => Array.from(LINES.get(ui)!.values());
function watchLines(ui: Ui) {
  const store = new Map<string, Record<string, any>>();
  LINES.set(ui, store);
  const app = ui.app as any;
  const add = app.addLine.bind(app);
  const remove = app.removeLine.bind(app);
  app.addLine = (data: Record<string, any>) => {
    const id = add(data) as string;
    store.set(id, { ...data, id });
    return id;
  };
  app.removeLine = (id: string) => {
    store.delete(id);
    return remove(id) as boolean;
  };
}
const routeLines = (ui: Ui) =>
  lines(ui).filter(line => String(line.id).startsWith("maplat-ui-route-"));
const text = (ui: Ui, name: string) => part(ui, name).textContent ?? "";

async function mountUi(setup?: (ui: Ui) => void): Promise<Ui> {
  const ui = document.createElement(MAPLAT_UI_TAG) as Ui;
  ui.setting = structuredClone(SETTING);
  setup?.(ui);
  document.body.appendChild(ui);
  await ui.ready;
  watchLines(ui);
  return ui;
}

/** 答えが届いて描き終わるまで待つ。 */
const settle = async () => {
  for (let i = 0; i < 5; i++) await new Promise(r => setTimeout(r, 0));
};

async function search(ui: Ui, word: string) {
  if (part(ui, "search-panel").hidden) searchButton(ui).click();
  input(ui).value = word;
  (part(ui, "search-form") as HTMLFormElement).requestSubmit();
  await settle();
}

/** 検索して、行を開き、「ここへの経路を調べる」を押す。 */
async function openRoute(ui: Ui, name = "Sample Station Bakery") {
  await search(ui, "sample");
  row(ui, name).click();
  routeOpen(ui)!.click();
  await settle();
}

/** 現在地が分かった状態にする（GPS のボタンで位置の取得が始まり、位置が届いた）。 */
function fixGps(ui: Ui, lnglat: [number, number]) {
  const controller = getMockLayerAController(ui.app as HTMLElement)!;
  controller.setGpsEnabledInternally(true);
  controller.fire("gps_result", { lnglat, acc: 5 });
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

describe("「ここへの経路を調べる」", () => {
  it("経路を調べられる提供元があるときだけ、開いた行に出る（提供元の結果の行・マーカーの行）", async () => {
    const fake = fakeProvider();
    const ui = await mountUi(u => {
      u.locationProviders = [fake.provider];
    });
    await search(ui, "sample");
    row(ui, "Sample Station Bakery").click();
    expect(routeOpen(ui)!.textContent).toBe("Get directions to here");
    row(ui, "Sample Castle").click();
    expect(routeOpen(ui)!.textContent).toBe("Get directions to here");
    // 行を開いただけでは、経路を調べない
    expect(fake.routes).toHaveLength(0);

    // route を持たない提供元だけなら、出さない
    ui.locationProviders = [
      { id: "plain", search: fake.provider.search } as MaplatLocationProvider
    ];
    await search(ui, "sample");
    row(ui, "Sample Station Bakery").click();
    expect(routeOpen(ui)).toBeNull();
    row(ui, "Sample Castle").click();
    expect(routeOpen(ui)).toBeNull();
  });

  it("押すと、一覧が経路の表示に替わり、徒歩で調べる。渡すのは出発地・目的地の経緯度と手段だけ", async () => {
    const fake = fakeProvider();
    const ui = await mountUi(u => {
      u.locationProviders = [fake.provider];
    });
    const app = ui.app as any;
    const handleGPS = vi.spyOn(app, "handleGPS");
    await openRoute(ui);
    expect(part(ui, "route").hidden).toBe(false);
    expect(part(ui, "search-results").closest(".search-list")).toHaveProperty(
      "hidden",
      true
    );
    expect(text(ui, "route-title")).toBe("Route to Sample Station Bakery");
    expect(fake.routes).toHaveLength(1);
    // 出発地は、検索を送ったときの地図の中心（行を開くと、地図は目的地へ寄っている）
    expect(fake.routes[0].query.to).toEqual(BAKERY);
    expect(fake.routes[0].query.mode).toBe("walk");
    expect(fake.routes[0].query.from[0]).toBeCloseTo(139.7, 6);
    expect(fake.routes[0].query.from[1]).toBeCloseTo(35.7, 6);
    expect(Object.keys(fake.routes[0].query).sort()).toEqual([
      "from",
      "mode",
      "to"
    ]);
    // 位置の取得は、ここからは始めない
    expect(handleGPS).not.toHaveBeenCalled();
    expect(app.gpsEnabled).toBe(false);
    // フォーカスは「検索結果に戻る」へ移る
    expect(shadow(ui).activeElement).toBe(part(ui, "route-back"));
  });

  it("目的地がマーカーのとき、提供元へ渡るのは座標だけ（名前・住所・説明は渡さない）", async () => {
    const fake = fakeProvider();
    const ui = await mountUi(u => {
      u.locationProviders = [fake.provider];
    });
    await openRoute(ui, "Sample Castle");
    expect(fake.routes).toHaveLength(1);
    expect(fake.routes[0].query.to).toEqual([139.71, 35.71]);
    expect(JSON.stringify(fake.sent)).not.toContain(CANARY);
    // 画面には、マーカーの名前を出す
    expect(text(ui, "route-title")).toContain("Sample Castle");
  });

  it("目的地の結果を返した提供元が経路を持てばそれを、持たなければ経路を持つ最初の提供元を使う", async () => {
    const own = fakeProvider();
    const other = fakeProvider({ id: "other", search: undefined });
    const ui = await mountUi(u => {
      u.locationProviders = [other.provider, own.provider];
    });
    await openRoute(ui);
    expect(own.routes).toHaveLength(1);
    expect(other.routes).toHaveLength(0);
    // マーカーが目的地のときは、経路を持つ最初の提供元
    part(ui, "route-clear").click();
    row(ui, "Sample Castle").click();
    routeOpen(ui)!.click();
    await settle();
    expect(other.routes).toHaveLength(1);
    expect(own.routes).toHaveLength(1);
  });
});

describe("徒歩の経路", () => {
  it("所要時間と距離を出し、地図に点線を 1 本描く。道順は閉じた details", async () => {
    const fake = fakeProvider();
    const ui = await mountUi(u => {
      u.locationProviders = [fake.provider];
    });
    await openRoute(ui);
    expect(text(ui, "route-summary")).toBe("Walk 12 min · 0.9 km");
    expect(text(ui, "route-status")).toBe("");
    expect(routeLines(ui)).toEqual([
      {
        id: "maplat-ui-route-0",
        lnglats: WALK_LINE,
        stroke: { color: "#1a5fd0", width: 5, lineDash: [1, 9] }
      }
    ]);
    // 候補が 1 件なら、候補の一覧は出さない。徒歩だけの経路では、区間の一覧も出さない
    expect(part(ui, "route-options").hidden).toBe(true);
    expect(part(ui, "route-legs").hidden).toBe(true);
    const steps = part(ui, "route-steps") as HTMLDetailsElement;
    expect(steps.hidden).toBe(false);
    expect(steps.open).toBe(false);
    expect(steps.querySelector("summary")!.textContent).toBe("Show steps");
    expect(
      Array.from(steps.querySelectorAll("li"), li => li.textContent)
    ).toEqual(["Head north on Sample Street", "Turn right"]);
  });

  it("経路の帰属表記を、パネルの下端・地図の帰属表記の欄・地図情報に足す。消すと外す", async () => {
    const fake = fakeProvider();
    const ui = await mountUi(u => {
      u.locationProviders = [fake.provider];
    });
    await openRoute(ui);
    const expected = [
      "© Sample Provider",
      "© Sample Places",
      "© Sample Route Data"
    ];
    expect(
      getMockExtraAttributions(ui.app as HTMLElement)["maplat-ui-location"]
    ).toEqual(expected);
    expect(
      Array.from(
        part(ui, "location-attribution").querySelectorAll(".attribution-item"),
        item => item.textContent
      )
    ).toEqual(expected);
    part(ui, "info").querySelector("button")!.click();
    const section = part(ui, "map-meta-attributions").querySelector(
      ".attribution-location"
    )!;
    expect(section.querySelector("h4")!.textContent).toBe(
      "Attribution for search and directions"
    );
    expect(
      Array.from(
        section.querySelectorAll(".attribution-item"),
        item => item.textContent
      )
    ).toEqual(expected);
    part(ui, "map-info-close").click();
    // 「経路を消す」: 線を消して一覧に戻り、経路の帰属表記を外す（検索の結果のものは残る）
    part(ui, "route-clear").click();
    expect(routeLines(ui)).toEqual([]);
    expect(part(ui, "route").hidden).toBe(true);
    expect(rows(ui).length).toBeGreaterThan(0);
    expect(
      getMockExtraAttributions(ui.app as HTMLElement)["maplat-ui-location"]
    ).toEqual(expected.slice(0, 2));
  });

  it("消すのは自分が足した線だけ（ページが自分で足した線には触れない）", async () => {
    const fake = fakeProvider();
    const ui = await mountUi(u => {
      u.locationProviders = [fake.provider];
    });
    (ui.app as any).addLine({
      id: "page-line",
      lnglats: [
        [139.7, 35.7],
        [139.71, 35.71]
      ],
      stroke: { color: "#000000", width: 2 }
    });
    const clearLine = vi.spyOn(ui.app as any, "clearLine");
    await openRoute(ui);
    expect(lines(ui).map(l => l.id)).toEqual([
      "page-line",
      "maplat-ui-routecase-0",
      "maplat-ui-route-0"
    ]);
    part(ui, "route-clear").click();
    expect(lines(ui).map(l => l.id)).toEqual(["page-line"]);
    expect(clearLine).not.toHaveBeenCalled();
  });
});

describe("手段の切り替え（バス・電車）", () => {
  it("提供元が受ける手段だけを出す。1 つしか無ければ切り替えを出さない。知らない手段は出さない", async () => {
    const fake = fakeProvider({
      routeModes: ["bike", "transit", "walk"] as any
    });
    const ui = await mountUi(u => {
      u.locationProviders = [fake.provider];
    });
    await openRoute(ui);
    expect(radios(ui, "route-mode").map(r => r.textContent)).toEqual([
      "Walk",
      "Bus / train"
    ]);
    expect(checked(ui, "route-mode")).toBe("Walk");

    for (const routeModes of [undefined, ["walk"]] as const) {
      ui.locationProviders = [
        fakeProvider({ routeModes: routeModes as any }).provider
      ];
      await openRoute(ui);
      expect(part(ui, "route-mode").closest(".route-choice")).toHaveProperty(
        "hidden",
        true
      );
    }
  });

  it("切り替えると調べ直す。候補の一覧（乗り換えの案と直行の案）から選べ、区間ごとに色分けして描く", async () => {
    const fake = fakeProvider();
    const ui = await mountUi(u => {
      u.locationProviders = [fake.provider];
    });
    await openRoute(ui);
    radios(ui, "route-mode")[1].click();
    await settle();
    expect(fake.routes).toHaveLength(2);
    expect(fake.routes[1].query.mode).toBe("transit");
    expect(checked(ui, "route-mode")).toBe("Bus / train");
    // まとめ: 所要時間と、出発・到着の時刻
    expect(text(ui, "route-summary")).toBe(
      "Bus / train 34 min · 10:05 → 10:39"
    );
    // 候補の一覧: 最初の 1 件を選んだ状態で出す
    const options = radios(ui, "route-options");
    expect(part(ui, "route-options").hidden).toBe(false);
    // 候補の一覧を出すときは、同じことを書くまとめの行は出さない
    expect(part(ui, "route-summary").hidden).toBe(true);
    expect(part(ui, "route-options").getAttribute("aria-label")).toBe(
      "Route options"
    );
    expect(
      options.map(o => o.querySelector(".route-option-summary")!.textContent)
    ).toEqual([
      "Bus / train 34 min · 10:05 → 10:39",
      "Bus / train 41 min",
      "Walk 15 min · 1.1 km"
    ]);
    expect(options.map(o => o.getAttribute("aria-checked"))).toEqual([
      "true",
      "false",
      "false"
    ]);
    expect(options[0].querySelector(".route-option-legs")!.textContent).toBe(
      "Walk → Bus Sample Loop Bus → Train Sample Line → Other"
    );
    // 区間の一覧: 手段・路線の名前・乗り降りの場所・分
    const legs = Array.from(part(ui, "route-legs").querySelectorAll("li"));
    expect(legs.map(li => li.dataset.mode)).toEqual([
      "walk",
      "bus",
      "rail",
      "other"
    ]);
    expect(legs[1].querySelector(".route-leg-name")!.textContent).toBe(
      "Bus Sample Loop Bus"
    );
    expect(legs[1].querySelector(".route-leg-ends")!.textContent).toBe(
      "Castle Gate → Sample Station"
    );
    expect(legs[1].querySelector(".route-leg-minutes")!.textContent).toBe(
      "12 min"
    );
    expect(
      legs.map(li =>
        (
          li.querySelector(".route-leg-swatch") as HTMLElement
        ).style.getPropertyValue("--_leg-color")
      )
    ).toEqual(["#1a5fd0", "#b3005f", "#1c8f4a", "#123456"]);
    // 地図の線: 徒歩は点線、バスは赤紫、電車は緑、提供元の色（#rrggbb）はそのまま
    expect(routeLines(ui).map(l => [l.id, l.stroke])).toEqual([
      ["maplat-ui-route-0", { color: "#1a5fd0", width: 5, lineDash: [1, 9] }],
      ["maplat-ui-route-1", { color: "#b3005f", width: 5 }],
      ["maplat-ui-route-2", { color: "#1c8f4a", width: 5 }],
      ["maplat-ui-route-3", { color: "#123456", width: 5 }]
    ]);

    // 2 件目を選ぶ: 地図の線を、その候補のものに置き換える
    options[1].click();
    expect(
      radios(ui, "route-options").map(o => o.getAttribute("aria-checked"))
    ).toEqual(["false", "true", "false"]);
    expect(text(ui, "route-summary")).toBe("Bus / train 41 min");
    // 提供元の値は文字として入れる（タグにしない）。形の違う色は使わない
    const leg = part(ui, "route-legs").querySelector("li")!;
    expect(leg.querySelector("img")).toBeNull();
    expect(leg.querySelector(".route-leg-name")!.textContent).toBe(
      "Bus <img src=x onerror=alert(1)>Express"
    );
    expect(routeLines(ui).map(l => [l.id, l.stroke])).toEqual([
      ["maplat-ui-route-0", { color: "#b3005f", width: 5 }]
    ]);
    // 矢印キーで、次の候補（直行の案）へ移って選ぶ
    part(ui, "route-options").dispatchEvent(
      new KeyboardEvent("keydown", { key: "ArrowDown", bubbles: true })
    );
    expect(text(ui, "route-summary")).toBe("Walk 15 min · 1.1 km");
    expect(routeLines(ui).map(l => l.stroke.lineDash)).toEqual([[1, 9]]);
    // 取り消し: 手段を戻すと、前の呼び出しは取り消される
    expect(fake.routes[0].context.signal.aborted).toBe(false);
    radios(ui, "route-mode")[0].click();
    await settle();
    expect(fake.routes).toHaveLength(3);
    expect(fake.routes[2].query.mode).toBe("walk");
    expect(part(ui, "route-options").hidden).toBe(true);
  });
});

describe("時刻と線の座標", () => {
  it("時差の付いた時刻は、書いてある時刻のまま出す（見ている人の時間帯に直さない）", async () => {
    const fake = fakeProvider();
    fake.reply = async query => {
      const response =
        query.mode === "transit" ? transitResponse() : walkResponse();
      if (query.mode === "transit") {
        response.routes = [
          {
            ...response.routes[0],
            start: "2027-02-01T10:05:00+09:00",
            end: "2027-02-01T10:39:00+09:00"
          }
        ];
      }
      return response;
    };
    const ui = await mountUi(u => {
      u.locationProviders = [fake.provider];
    });
    await openRoute(ui);
    radios(ui, "route-mode")[1].click();
    await settle();
    expect(text(ui, "route-summary")).toBe(
      "Bus / train 34 min · 10:05 → 10:39"
    );
  });

  it("[緯度, 経度] の並びの点（緯度が範囲を超える）は描かない", async () => {
    const fake = fakeProvider();
    fake.reply = async () => ({
      routes: [
        {
          minutes: 5,
          legs: [
            {
              mode: "walk",
              line: [
                [35.7, 139.7],
                [35.705, 139.705]
              ] as Array<[number, number]>
            }
          ]
        }
      ]
    });
    const ui = await mountUi(u => {
      u.locationProviders = [fake.provider];
    });
    await openRoute(ui);
    expect(routeLines(ui)).toEqual([]);
  });
});

describe("出発地（現在地・地図の中心）", () => {
  it("「現在地」はいつでも押せる。押すと位置の取得を始め、取れたら現在地から調べ直す。既定は検索したときの地図の中心", async () => {
    Object.defineProperty(navigator, "geolocation", {
      value: {},
      configurable: true
    });
    const fake = fakeProvider();
    const ui = await mountUi(u => {
      u.locationProviders = [fake.provider];
    });
    const handle = vi.spyOn(ui.app as any, "handleGPS");
    await openRoute(ui);
    const [gps, center] = radios(ui, "route-origin");
    expect(gps.textContent).toBe("Current location");
    expect(gps.disabled).toBe(false);
    expect(center.textContent).toBe("Map center when searched");
    expect(checked(ui, "route-origin")).toBe("Map center when searched");
    expect(part(ui, "route-origin-note").hidden).toBe(true);
    expect(handle).not.toHaveBeenCalled();

    // 押すと、位置の取得を始めて待つ（まだ調べ直さない・出発地も替えない）
    gps.click();
    await settle();
    expect(handle).toHaveBeenCalledWith(true);
    expect(text(ui, "route-origin-note")).toBe("Finding your location…");
    expect(part(ui, "route-origin-note").hidden).toBe(false);
    expect(fake.routes).toHaveLength(1);
    expect(checked(ui, "route-origin")).toBe("Map center when searched");

    // 位置が分かったら、現在地から調べ直す（押したときに始めた取得の答えが届く）
    getMockLayerAController(ui.app as HTMLElement)!.fire("gps_result", {
      lnglat: [139.69, 35.69],
      acc: 5
    });
    await settle();
    expect(fake.routes).toHaveLength(2);
    expect(fake.routes[1].query.from).toEqual([139.69, 35.69]);
    expect(checked(ui, "route-origin")).toBe("Current location");
    expect(part(ui, "route-origin-note").hidden).toBe(true);
  });

  it("位置を取れなかったら、理由を経路の表示に出す（モーダルは出さない）。別の出発地は選べる", async () => {
    Object.defineProperty(navigator, "geolocation", {
      value: {},
      configurable: true
    });
    const fake = fakeProvider();
    const ui = await mountUi(u => {
      u.locationProviders = [fake.provider];
    });
    await openRoute(ui);
    radios(ui, "route-origin")[0].click();
    await settle();
    getMockLayerAController(ui.app as HTMLElement)!.fire("gps_result", {
      error: "user_gps_deny"
    });
    await settle();
    const note = part(ui, "route-origin-note");
    expect(note.hidden).toBe(false);
    expect(note.textContent).toBe(
      "Couldn't use your location (Location permission was not granted). Choose another start."
    );
    expect(part(ui, "gps-modal").hidden).toBe(true);
    // 出発地は替わらず、調べ直しもしない。ほかの出発地は選べる
    expect(fake.routes).toHaveLength(1);
    expect(checked(ui, "route-origin")).toBe("Map center when searched");
    const [, center] = radios(ui, "route-origin");
    expect(center.disabled).toBe(false);
  });

  it("位置の取得を始められない端末では、その旨を出す", async () => {
    Object.defineProperty(navigator, "geolocation", {
      value: undefined,
      configurable: true
    });
    const fake = fakeProvider();
    const ui = await mountUi(u => {
      u.locationProviders = [fake.provider];
    });
    const handle = vi.spyOn(ui.app as any, "handleGPS");
    await openRoute(ui);
    radios(ui, "route-origin")[0].click();
    await settle();
    expect(handle).not.toHaveBeenCalled();
    expect(text(ui, "route-origin-note")).toBe(
      "Your location isn't available on this device"
    );
    expect(fake.routes).toHaveLength(1);
  });

  it("位置の更新が届くたびに、出発地の切り替えを作り直さない（押している途中のボタンが消えるため）", async () => {
    const fake = fakeProvider();
    const ui = await mountUi(u => {
      u.locationProviders = [fake.provider];
    });
    fixGps(ui, [139.69, 35.69]);
    await openRoute(ui);
    const before = radios(ui, "route-origin")[0];
    getMockLayerAController(ui.app as HTMLElement)!.fire("gps_result", {
      lnglat: [139.6901, 35.6901],
      acc: 5
    });
    expect(radios(ui, "route-origin")[0]).toBe(before);
    expect(fake.routes).toHaveLength(1);
  });

  it("現在地が分かっていれば、既定は現在地", async () => {
    const fake = fakeProvider();
    const ui = await mountUi(u => {
      u.locationProviders = [fake.provider];
    });
    fixGps(ui, [139.69, 35.69]);
    await openRoute(ui);
    expect(checked(ui, "route-origin")).toBe("Current location");
    expect(fake.routes[0].query.from).toEqual([139.69, 35.69]);
    // GPS を止めても、出ている経路は残す（「現在地」は押せるまま。押せば、位置の取得を始め直す）
    (ui.app as any).handleGPS(false);
    expect(radios(ui, "route-origin")[0].disabled).toBe(false);
    expect(routeLines(ui)).toHaveLength(1);
  });

  it("現在地から「地図の中心」へ戻したとき、地図が目的地に寄っているだけなら、出発地を目的地にしない（最初の中心のまま）。動かした後なら、今の中心", async () => {
    const fake = fakeProvider();
    const ui = await mountUi(u => {
      u.locationProviders = [fake.provider];
    });
    await openRoute(ui);
    const first = fake.routes[0].query.from;
    // 行を開くと、地図は目的地へ寄る
    (ui.app as any).setViewpoint({ longitude: BAKERY[0], latitude: BAKERY[1] });
    fixGps(ui, [139.69, 35.69]);
    radios(ui, "route-origin")[0].click();
    await settle();
    expect(fake.routes[1].query.from).toEqual([139.69, 35.69]);
    radios(ui, "route-origin")[1].click();
    await settle();
    expect(fake.routes).toHaveLength(3);
    expect(fake.routes[2].query.from).toEqual(first);
    expect(fake.routes[2].query.from).not.toEqual(fake.routes[2].query.to);
    // 地図を動かした後なら、今の中心
    radios(ui, "route-origin")[0].click();
    await settle();
    (ui.app as any).setViewpoint({ longitude: 139.65, latitude: 35.66 });
    radios(ui, "route-origin")[1].click();
    await settle();
    expect(fake.routes[4].query.from[0]).toBeCloseTo(139.65, 6);
    expect(fake.routes[4].query.from[1]).toBeCloseTo(35.66, 6);
  });

  it("地図を動かした後は「いまの地図の中心で調べ直す」を出す（勝手に調べ直さない）。押すと、押した時点の中心から調べる", async () => {
    const fake = fakeProvider();
    const ui = await mountUi(u => {
      u.locationProviders = [fake.provider];
    });
    await openRoute(ui);
    const recenter = part(ui, "route-recenter");
    expect(recenter.hidden).toBe(true);
    (ui.app as any).setViewpoint({ longitude: 139.65, latitude: 35.66 });
    expect(fake.routes).toHaveLength(1);
    expect(recenter.hidden).toBe(false);
    expect(recenter.textContent).toBe(
      "Recalculate from the current map center"
    );
    recenter.click();
    await settle();
    expect(fake.routes).toHaveLength(2);
    expect(fake.routes[1].query.from[0]).toBeCloseTo(139.65, 6);
    expect(fake.routes[1].query.from[1]).toBeCloseTo(35.66, 6);
    expect(recenter.hidden).toBe(true);
  });
});

describe("見つからない・失敗・待ち", () => {
  it("経路が無ければ「見つかりませんでした」と書き、手段の切り替えは残す。線も帰属表記も足さない", async () => {
    const fake = fakeProvider();
    fake.reply = async () => ({ routes: [] });
    const ui = await mountUi(u => {
      u.locationProviders = [fake.provider];
    });
    await openRoute(ui);
    expect(text(ui, "route-status")).toBe("No route found");
    expect(part(ui, "route-summary").hidden).toBe(true);
    expect(radios(ui, "route-mode")).toHaveLength(2);
    expect(routeLines(ui)).toEqual([]);
    expect(
      getMockExtraAttributions(ui.app as HTMLElement)["maplat-ui-location"]
    ).toEqual(["© Sample Provider", "© Sample Places"]);
  });

  it("失敗は理由を経路の表示の中に出し、「もう一度調べる」で調べ直せる。地図と検索は止めない", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    const fake = fakeProvider();
    fake.reply = async () => {
      throw new LocationProviderError("failed", "secret detail from provider");
    };
    const ui = await mountUi(u => {
      u.locationProviders = [fake.provider];
    });
    await openRoute(ui);
    const error = part(ui, "route-error");
    expect(error.hidden).toBe(false);
    expect(error.getAttribute("role")).toBe("alert");
    expect(error.querySelector(".route-error-text")!.textContent).toBe(
      "Could not find a route"
    );
    // 提供元の言い分は画面に出さない（console にだけ出す）
    expect(shadow(ui).textContent).not.toContain("secret detail");
    expect(warn.mock.calls.flat().join(" ")).toContain("secret detail");
    fake.reply = async () => walkResponse();
    part(ui, "route-retry").click();
    await settle();
    expect(error.hidden).toBe(true);
    expect(text(ui, "route-summary")).toBe("Walk 12 min · 0.9 km");

    // 通信できない
    fake.reply = async () => {
      throw new LocationProviderError("unreachable");
    };
    part(ui, "route-retry").click();
    await settle();
    expect(error.querySelector(".route-error-text")!.textContent).toBe(
      "Offline. Could not find a route"
    );
    expect(routeLines(ui)).toEqual([]);
  });

  it("鍵・サイトの失敗は理由だけを出す。以後、「ここへの経路を調べる」は押せない形で理由を添える", async () => {
    vi.spyOn(console, "warn").mockImplementation(() => {});
    const fake = fakeProvider();
    fake.reply = async () => {
      throw new LocationProviderError("forbidden");
    };
    const ui = await mountUi(u => {
      u.locationProviders = [fake.provider];
    });
    await openRoute(ui);
    expect(
      part(ui, "route-error").querySelector(".route-error-text")!.textContent
    ).toBe("Routes can't be looked up right now");
    expect(part(ui, "route-retry").hidden).toBe(true);
    part(ui, "route-back").click();
    const open = routeOpen(ui)!;
    expect(open.disabled).toBe(true);
    const reason = shadow(ui).getElementById(
      open.getAttribute("aria-describedby")!
    )!;
    expect(reason.textContent).toBe("Routes can't be looked up right now");
  });

  it("2 秒を超えて待つと、時間がかかっている旨を出す（起こしの口を持つ提供元は、準備中）", async () => {
    for (const [warm, slow] of [
      [undefined, "Finding the route is taking longer than usual"],
      [
        async () => "ready" as const,
        "Preparing the search service. The first search may take up to a minute"
      ]
    ] as const) {
      const fake = fakeProvider({ warm });
      const ui = await mountUi(u => {
        u.locationProviders = [fake.provider];
      });
      await search(ui, "sample");
      row(ui, "Sample Station Bakery").click();
      vi.useFakeTimers();
      let finish!: (response: LocationRouteResponse) => void;
      fake.reply = () => new Promise(resolve => (finish = resolve));
      routeOpen(ui)!.click();
      expect(text(ui, "route-status")).toBe("Finding a route…");
      await vi.advanceTimersByTimeAsync(2100);
      expect(text(ui, "route-status")).toBe(slow);
      finish(walkResponse());
      await vi.advanceTimersByTimeAsync(10);
      expect(text(ui, "route-status")).toBe("");
      expect(text(ui, "route-summary")).toBe("Walk 12 min · 0.9 km");
      vi.useRealTimers();
      document.body.replaceChildren();
    }
  });
});

describe("一覧との行き来・片付け", () => {
  it("「検索結果に戻る」で一覧に戻る（線は残る）。一覧の上の「経路を表示」で、調べ直さずに経路へ戻れる", async () => {
    const fake = fakeProvider();
    const ui = await mountUi(u => {
      u.locationProviders = [fake.provider];
    });
    await openRoute(ui);
    part(ui, "route-back").click();
    expect(part(ui, "route").hidden).toBe(true);
    expect(rows(ui).length).toBeGreaterThan(0);
    expect(routeLines(ui)).toHaveLength(1);
    const bar = part(ui, "route-bar");
    expect(bar.hidden).toBe(false);
    expect(bar.querySelector(".search-route-bar-text")!.textContent).toBe(
      "Route to Sample Station Bakery"
    );
    expect(part(ui, "route-show").textContent).toBe("Show route");
    // フォーカスは、開いていた行の「ここへの経路を調べる」へ戻る
    expect(shadow(ui).activeElement).toBe(routeOpen(ui));
    part(ui, "route-show").click();
    expect(part(ui, "route").hidden).toBe(false);
    expect(fake.routes).toHaveLength(1);
    expect(text(ui, "route-summary")).toBe("Walk 12 min · 0.9 km");
  });

  it("新しい検索を送っても、経路は残る。目的地が一覧から消えたら、目的地の印を地図に残す", async () => {
    const fake = fakeProvider();
    const ui = await mountUi(u => {
      u.locationProviders = [fake.provider];
    });
    await openRoute(ui);
    fake.provider.search = async () => ({ results: [] });
    ui.locationProviders = [...ui.locationProviders];
    // 提供元を替えると、結果も経路も消える
    expect(routeLines(ui)).toEqual([]);

    const again = fakeProvider();
    ui.locationProviders = [again.provider];
    await openRoute(ui);
    again.provider.search = async () => ({ results: [] });
    await search(ui, "nothing");
    expect(part(ui, "route").hidden).toBe(true);
    expect(routeLines(ui)).toHaveLength(1);
    expect(part(ui, "route-bar").hidden).toBe(false);
    const layer = (ui.app as any).getPoiLayer("maplat-ui-search");
    expect(
      layer.pois
        .filter((p: any) => p.id.endsWith("route-destination"))
        .map((p: any) => [p.id, p.name, p.lnglat])
    ).toEqual([
      ["maplat-ui-search-route-destination", "Sample Station Bakery", BAKERY]
    ]);
    // 出発地の印も残る
    expect(layer.pois.map((p: any) => p.id)).toContain(
      "maplat-ui-search-route-origin"
    );
    // 地図でその印を押すと、パネルで経路の表示が開く（吹き出しは開かない）
    part(ui, "search-close").click();
    getMockLayerAController(ui.app as HTMLElement)!.fire(
      "clickMarker",
      (ui.app as any).getMarker("maplat-ui-search-route-destination")
    );
    await settle();
    expect(part(ui, "search-panel").hidden).toBe(false);
    expect(part(ui, "route").hidden).toBe(false);
    expect(part(ui, "poi-modal").hidden).toBe(true);
    // 結果が 0 件でも、経路が残っている間は「検索結果を消す」を出す。押すと線も消える
    part(ui, "route-back").click();
    expect(part(ui, "search-clear").hidden).toBe(false);
    part(ui, "search-clear").click();
    expect(routeLines(ui)).toEqual([]);
    expect((ui.app as any).getPoiLayer("maplat-ui-search")).toBeUndefined();
    expect(part(ui, "route-bar").hidden).toBe(true);
    expect(
      getMockExtraAttributions(ui.app as HTMLElement)["maplat-ui-location"]
    ).toBeUndefined();
  });

  it("パネルを閉じても線は残る。enable-search を偽にする・要素を外すと、線を消す", async () => {
    const fake = fakeProvider();
    const ui = await mountUi(u => {
      u.locationProviders = [fake.provider];
    });
    await openRoute(ui);
    part(ui, "search-close").click();
    expect(routeLines(ui)).toHaveLength(1);
    expect(searchButton(ui).closest("[data-has-results]")).not.toBeNull();
    ui.enableSearch = false;
    expect(routeLines(ui)).toEqual([]);

    ui.enableSearch = undefined;
    await openRoute(ui);
    expect(routeLines(ui)).toHaveLength(1);
    const app = ui.app as any;
    const removeLine = vi.spyOn(app, "removeLine");
    ui.remove();
    await settle();
    expect(removeLine).toHaveBeenCalledWith("maplat-ui-route-0");
  });

  it("言語を替えると、経路の表示の文言も替わる", async () => {
    const fake = fakeProvider();
    const ui = await mountUi(u => {
      u.locationProviders = [fake.provider];
    });
    await openRoute(ui);
    ui.lang = "ja";
    await waitLang(ui, "ja");
    await settle();
    expect(text(ui, "route-title")).toBe("Sample Station Bakery への経路");
    expect(text(ui, "route-back")).toBe("検索結果に戻る");
    expect(text(ui, "route-summary")).toBe("徒歩 12 分 · 0.9 km");
    expect(radios(ui, "route-origin").map(r => r.textContent)).toEqual([
      "現在地",
      "検索したときの地図の中心"
    ]);
    expect(radios(ui, "route-mode").map(r => r.textContent)).toEqual([
      "徒歩",
      "バス・電車"
    ]);
    expect(text(ui, "route-clear")).toBe("経路を消す");
  });

  it("古地図の範囲の外への経路には、線がずれて見えうる旨を書く", async () => {
    const fake = fakeProvider();
    const ui = await mountUi(u => {
      u.locationProviders = [fake.provider];
    });
    await openRoute(ui);
    expect(part(ui, "route-outside-note").hidden).toBe(true);
    part(ui, "route-back").click();
    row(ui, "Far Away Museum").click();
    routeOpen(ui)!.click();
    await settle();
    const note = part(ui, "route-outside-note");
    expect(note.hidden).toBe(false);
    expect(note.textContent).toBe(
      "Outside this map, the route line may not line up with the base map"
    );
  });
});

describe("ヘルプ", () => {
  it("経路を調べられる提供元があるときは、検索の行に経路のことも書く", async () => {
    const fake = fakeProvider();
    const ui = await mountUi(u => {
      u.setAttribute("lang", "ja");
      u.locationProviders = [fake.provider];
    });
    part(ui, "help").querySelector("button")!.click();
    expect(part(ui, "help-body").textContent).toContain(
      "場所・住所と、この地図のマーカーを検索し、そこへの経路を調べられます。"
    );
    part(ui, "help-close").click();
    // 経路を持たない提供元だけなら、今までの文
    ui.locationProviders = [
      { id: "plain", search: fake.provider.search } as MaplatLocationProvider
    ];
    part(ui, "help").querySelector("button")!.click();
    const body = part(ui, "help-body").textContent!;
    expect(body).toContain("場所・住所と、この地図のマーカーを検索します。");
    expect(body).not.toContain("経路");
  });
});
