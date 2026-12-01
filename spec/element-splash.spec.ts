// @vitest-environment jsdom
// <maplat-ui> のスプラッシュ（spec 5 節）の単体テスト。
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import {
  defineMockMaplatApp,
  getMockLayerAController
} from "@maplat/core/conformance";
import { MAPLAT_UI_TAG } from "@maplat/core/common";
import { defineMaplatUi, MaplatUiElement } from "../src/element";
import { MAPLAT_UI_CSS } from "../src/element/styles";

defineMockMaplatApp();
defineMaplatUi();

const SETTING = {
  appName: { ja: "テストアプリ", en: "Test App" },
  lang: "en",
  homePosition: [139.7, 35.7],
  defaultZoom: 14,
  startFrom: "old1",
  sources: [
    { mapID: "osm", label: { ja: "OSM", en: "OSM" }, isBasemap: true },
    { mapID: "old1", label: { ja: "古地図1", en: "Old map 1" }, isOldMap: true }
  ]
};

type Ui = MaplatUiElement & HTMLElement;

const shadow = (ui: Ui) => ui.shadowRoot!;
const part = (ui: Ui, name: string) =>
  shadow(ui).querySelector(`[part~="${name}"]`) as HTMLElement;

function mockReducedMotion(matches: boolean) {
  Object.defineProperty(window, "matchMedia", {
    configurable: true,
    writable: true,
    value: vi.fn().mockImplementation((query: string) => ({
      matches: query.includes("prefers-reduced-motion") ? matches : false,
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn()
    }))
  });
}

beforeEach(() => {
  mockReducedMotion(false);
});

afterEach(() => {
  document.body.replaceChildren();
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe("スプラッシュの失敗時（C-1）", () => {
  it("失敗で消える・失敗の文を出す（準備中の reject）", async () => {
    const ui = document.createElement(MAPLAT_UI_TAG) as Ui;
    ui.setAttribute("lang", "ja");
    ui.setting = { ...structuredClone(SETTING), splash: "splash.png" };
    let shownBeforeReject = false;
    ui.uiHooks = {
      onAppdataReady: () => {
        const ctrl = getMockLayerAController(ui.app!)!;
        vi.spyOn(ctrl, "changeMap").mockRejectedValueOnce(
          new Error("map json 404")
        );
      },
      onUiDomReady: () => {
        shownBeforeReject = !part(ui, "splash").hidden;
      }
    };
    document.body.appendChild(ui);
    await expect(ui.ready).rejects.toThrow("map json 404");
    expect(shownBeforeReject).toBe(true);
    expect(part(ui, "splash").hidden).toBe(true);
    expect(part(ui, "load-error").hidden).toBe(false);
    expect(part(ui, "load-error-message").textContent).toBe(
      "アプリの読み込みに失敗しました"
    );
    expect(ui.hasAttribute("aria-busy")).toBe(false);
    expect(part(ui, "compass").hasAttribute("inert")).toBe(true);
    expect(part(ui, "load-error").hasAttribute("inert")).toBe(false);
  });

  it("設定ファイルの失敗（appdata-ready の前）でも同じ失敗の文を出し、en/他言語に落ちる", async () => {
    const ui = document.createElement(MAPLAT_UI_TAG) as Ui;
    ui.setAttribute("lang", "fr");
    ui.appId = "missing-app";
    vi.spyOn(globalThis, "fetch").mockResolvedValueOnce(
      new Response("Not Found", { status: 404 })
    );
    document.body.appendChild(ui);
    await expect(ui.ready).rejects.toThrow("404");
    expect(part(ui, "splash").hidden).toBe(true);
    expect(part(ui, "load-error").hidden).toBe(false);
    expect(part(ui, "load-error-message").textContent).toBe(
      "Failed to load app"
    );
  });
});

describe("スプラッシュの inert（M-1）", () => {
  it("表示中は下の UI と地図が inert になり、消えると外れる（ページ側の inert は保つ）", async () => {
    vi.useFakeTimers();
    const ui = document.createElement(MAPLAT_UI_TAG) as Ui;
    ui.setting = { ...structuredClone(SETTING), splash: "splash.png" };
    const pageInert = document.createElement("div");
    pageInert.setAttribute("inert", "");
    ui.appendChild(pageInert);
    document.body.appendChild(ui);

    await ui.ready;
    expect(part(ui, "splash").hidden).toBe(false);
    expect(part(ui, "compass").hasAttribute("inert")).toBe(true);
    expect(ui.app!.hasAttribute("inert")).toBe(true);
    expect(part(ui, "splash").hasAttribute("inert")).toBe(false);
    expect(part(ui, "toast").hasAttribute("inert")).toBe(false);
    expect(pageInert.hasAttribute("inert")).toBe(true);

    const img = part(ui, "splash-img") as HTMLImageElement;
    img.dispatchEvent(new Event("load"));
    await vi.advanceTimersByTimeAsync(1000 + 150);

    expect(part(ui, "splash").hidden).toBe(true);
    expect(part(ui, "compass").hasAttribute("inert")).toBe(false);
    expect(ui.app!.hasAttribute("inert")).toBe(false);
    expect(pageInert.hasAttribute("inert")).toBe(true);
  });
});

describe("画像なしのスプラッシュ（M-4）", () => {
  it("画像なしで短い準備（300 ms 以内）なら出さない", async () => {
    vi.useFakeTimers();
    const ui = document.createElement(MAPLAT_UI_TAG) as Ui;
    ui.setting = structuredClone(SETTING);
    let shownEver = false;
    const orig = part(ui, "splash");
    ui.uiHooks = {
      onCoreReady: () =>
        new Promise<void>(resolve => {
          setTimeout(resolve, 100);
        })
    };
    document.body.appendChild(ui);
    const tick = setInterval(() => {
      if (!orig.hidden) shownEver = true;
    }, 20);
    await vi.advanceTimersByTimeAsync(150);
    await ui.ready;
    await vi.advanceTimersByTimeAsync(1000);
    clearInterval(tick);
    expect(shownEver).toBe(false);
    expect(orig.hidden).toBe(true);
  });

  it("画像なしで 300 ms を超えたら出し、600 ms 以上出してからフェードで隠す", async () => {
    vi.useFakeTimers();
    const ui = document.createElement(MAPLAT_UI_TAG) as Ui;
    ui.setting = structuredClone(SETTING);
    ui.uiHooks = {
      onCoreReady: () =>
        new Promise<void>(resolve => {
          setTimeout(resolve, 450);
        })
    };
    document.body.appendChild(ui);
    await vi.advanceTimersByTimeAsync(299);
    expect(part(ui, "splash").hidden).toBe(true);
    await vi.advanceTimersByTimeAsync(1);
    expect(part(ui, "splash").hidden).toBe(false);
    // 450 ms で準備完了しても、表示から 600 ms（t=900）までは消えない
    await vi.advanceTimersByTimeAsync(599);
    expect(part(ui, "splash").hidden).toBe(false);
    // 600 ms（t=900）でフェード開始、150 ms 後（t=1050）に hidden
    await vi.advanceTimersByTimeAsync(1);
    expect(part(ui, "splash").classList.contains("fade-out")).toBe(true);
    await vi.advanceTimersByTimeAsync(150);
    expect(part(ui, "splash").hidden).toBe(true);
  });
});

describe("画像の load / error / 上限（M-2）", () => {
  it("画像の error で箱を隠し、画像なしと同じく 600 ms 以上出して隠す", async () => {
    vi.useFakeTimers();
    const ui = document.createElement(MAPLAT_UI_TAG) as Ui;
    ui.setting = { ...structuredClone(SETTING), splash: "missing.png" };
    document.body.appendChild(ui);
    await ui.ready;

    const splash = part(ui, "splash");
    const box = part(ui, "splash-image");
    const img = part(ui, "splash-img") as HTMLImageElement;
    expect(splash.hidden).toBe(false);
    expect(box.hidden).toBe(true);

    await vi.advanceTimersByTimeAsync(100);
    img.dispatchEvent(new Event("error"));
    expect(box.hidden).toBe(true);
    expect(img.hasAttribute("src")).toBe(false);
    // 表示開始から 600 ms までは残る
    await vi.advanceTimersByTimeAsync(499);
    expect(splash.hidden).toBe(false);
    await vi.advanceTimersByTimeAsync(1 + 150);
    expect(splash.hidden).toBe(true);
  });

  it("画像の load を待ってから箱を出し、そこから 1000 ms 後に隠す（fetchpriority=high）", async () => {
    vi.useFakeTimers();
    const ui = document.createElement(MAPLAT_UI_TAG) as Ui;
    ui.setting = { ...structuredClone(SETTING), splash: "splash.png" };
    document.body.appendChild(ui);
    await ui.ready;

    const splash = part(ui, "splash");
    const box = part(ui, "splash-image");
    const img = part(ui, "splash-img") as HTMLImageElement;
    expect(img.getAttribute("fetchpriority")).toBe("high");
    expect(splash.hidden).toBe(false);
    expect(box.hidden).toBe(true);

    // 準備完了後 500 ms 経っても load 前は箱を出さず、消えもしない
    await vi.advanceTimersByTimeAsync(500);
    expect(box.hidden).toBe(true);
    expect(splash.hidden).toBe(false);

    // load で箱を出し、そこから 1000 ms + 150 ms フェードで消す
    img.dispatchEvent(new Event("load"));
    expect(box.hidden).toBe(false);
    await vi.advanceTimersByTimeAsync(999);
    expect(splash.hidden).toBe(false);
    await vi.advanceTimersByTimeAsync(1);
    expect(splash.classList.contains("fade-out")).toBe(true);
    await vi.advanceTimersByTimeAsync(150);
    expect(splash.hidden).toBe(true);
  });

  it("画像が来ないまま準備完了から 3 秒経ったら諦めて隠す", async () => {
    vi.useFakeTimers();
    const ui = document.createElement(MAPLAT_UI_TAG) as Ui;
    ui.setting = { ...structuredClone(SETTING), splash: "slow.png" };
    document.body.appendChild(ui);
    await ui.ready;

    const splash = part(ui, "splash");
    const box = part(ui, "splash-image");
    await vi.advanceTimersByTimeAsync(2999);
    expect(splash.hidden).toBe(false);
    expect(box.hidden).toBe(true);
    await vi.advanceTimersByTimeAsync(1 + 150);
    expect(splash.hidden).toBe(true);
  });
});

describe("言語の切り替え・見た目・読み上げ・フェード・付け外し", () => {
  it("言語の切り替えで題名と文の両方を描き直す", async () => {
    vi.useFakeTimers();
    const ui = document.createElement(MAPLAT_UI_TAG) as Ui;
    ui.setAttribute("lang", "ja");
    ui.setting = { ...structuredClone(SETTING), splash: "splash.png" };
    document.body.appendChild(ui);
    await ui.ready;

    expect(part(ui, "splash-title").textContent).toBe("テストアプリ");
    expect(part(ui, "splash-loading").textContent).toBe(
      "アプリを読み込み中です..."
    );

    ui.setAttribute("lang", "en");
    expect(part(ui, "splash-title").textContent).toBe("Test App");
    expect(part(ui, "splash-loading").textContent).toBe("Loading app...");
  });

  it("題名が空なら行ごと隠し、HTML は解釈しない", async () => {
    const ui = document.createElement(MAPLAT_UI_TAG) as Ui;
    ui.setAttribute("lang", "ja");
    const setting = {
      ...structuredClone(SETTING),
      appName: "",
      splash: "splash.png"
    };
    ui.setting = setting;
    document.body.appendChild(ui);
    await ui.ready;
    expect(part(ui, "splash-title").hidden).toBe(true);
    ui.remove();

    const ui2 = document.createElement(MAPLAT_UI_TAG) as Ui;
    ui2.setting = {
      ...structuredClone(SETTING),
      appName: "<b>Hi</b>",
      splash: "splash.png"
    };
    document.body.appendChild(ui2);
    await ui2.ready;
    expect(part(ui2, "splash-title").hidden).toBe(false);
    expect(part(ui2, "splash-title").textContent).toBe("<b>Hi</b>");
    expect(part(ui2, "splash-title").querySelector("b")).toBeNull();
  });

  it("準備中は aria-busy=true を付け、常設 live region で 1 回知らせ、ready 後に aria-busy を外す", async () => {
    const ui = document.createElement(MAPLAT_UI_TAG) as Ui;
    ui.setAttribute("lang", "ja");
    ui.setting = { ...structuredClone(SETTING), splash: "splash.png" };
    let resolveCore!: () => void;
    ui.uiHooks = {
      onCoreReady: () =>
        new Promise<void>(resolve => {
          resolveCore = resolve;
        })
    };
    document.body.appendChild(ui);
    await vi.waitFor(() => expect(part(ui, "splash").hidden).toBe(false));
    expect(ui.getAttribute("aria-busy")).toBe("true");
    const live = shadow(ui).querySelector(".splash-live") as HTMLElement;
    expect(live).not.toBeNull();
    expect(live.getAttribute("aria-live")).toBe("polite");
    expect(live.textContent).toBe("アプリを読み込み中です...");

    resolveCore();
    await ui.ready;
    expect(ui.hasAttribute("aria-busy")).toBe(false);
  });

  it("prefers-reduced-motion: reduce のときは 150 ms フェードを待たず即座に隠す", async () => {
    vi.useFakeTimers();
    mockReducedMotion(true);
    const ui = document.createElement(MAPLAT_UI_TAG) as Ui;
    ui.setting = { ...structuredClone(SETTING), splash: "splash.png" };
    document.body.appendChild(ui);
    await ui.ready;

    const img = part(ui, "splash-img") as HTMLImageElement;
    img.dispatchEvent(new Event("load"));
    await vi.advanceTimersByTimeAsync(1000);
    expect(part(ui, "splash").hidden).toBe(true);
  });

  it("外したら即隠してタイマーを捨て、準備前の付け直しで再表示し、準備後の付け直しでは出さない", async () => {
    vi.useFakeTimers();
    const ui = document.createElement(MAPLAT_UI_TAG) as Ui;
    ui.setting = { ...structuredClone(SETTING), splash: "splash.png" };
    const stepResolves: Array<() => void> = [];
    let attempt = 0;
    ui.uiHooks = {
      onUiDomReady: () => {
        if (attempt++ >= 2) return Promise.resolve();
        return new Promise<void>(resolve => {
          stepResolves.push(resolve);
        });
      }
    };
    document.body.appendChild(ui);
    await vi.advanceTimersByTimeAsync(0);
    expect(part(ui, "splash").hidden).toBe(false);

    // 準備前に外す → 即 hidden & inert 解除
    ui.remove();
    await Promise.resolve();
    expect(part(ui, "splash").hidden).toBe(true);
    expect(part(ui, "compass").hasAttribute("inert")).toBe(false);

    // 破棄中だった 1 回目の作成を終え、準備前に付け直す → もう一度出る
    stepResolves[0]();
    document.body.appendChild(ui);
    await vi.advanceTimersByTimeAsync(0);
    expect(part(ui, "splash").hidden).toBe(false);

    // 2 回目の準備を完了させて閉じる
    stepResolves[1]();
    await ui.ready;
    (part(ui, "splash-img") as HTMLImageElement).dispatchEvent(
      new Event("load")
    );
    await vi.advanceTimersByTimeAsync(1000 + 150);
    expect(part(ui, "splash").hidden).toBe(true);

    // 準備後に外して付け直しても再表示しない
    ui.remove();
    await Promise.resolve();
    document.body.appendChild(ui);
    await ui.ready;
    expect(part(ui, "splash").hidden).toBe(true);
  });

  it("CSS: 枠基準の flex・60vh 廃止・文字色 #222 固定・14px 固定・折り返し 3 行", () => {
    expect(MAPLAT_UI_CSS).toMatch(/\.splash \{[^}]*color:\s*#222/);
    expect(MAPLAT_UI_CSS).toMatch(
      /\.splash-inner \{[^}]*flex-direction:\s*column/
    );
    expect(MAPLAT_UI_CSS).toMatch(/\.splash-image \{[^}]*min-height:\s*0/);
    expect(MAPLAT_UI_CSS).toMatch(
      /\.splash-image img \{[^}]*object-fit:\s*contain/
    );
    expect(MAPLAT_UI_CSS).not.toMatch(/\.splash-image img[^}]*60vh/);
    expect(MAPLAT_UI_CSS).toMatch(/\.splash-loading \{[^}]*font-size:\s*14px/);
    expect(MAPLAT_UI_CSS).toMatch(
      /\.splash-title \{[^}]*overflow-wrap:\s*anywhere/
    );
    expect(MAPLAT_UI_CSS).toMatch(
      /\.splash-title \{[^}]*-webkit-line-clamp:\s*3/
    );
  });
});
