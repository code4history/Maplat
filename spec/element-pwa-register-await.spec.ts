// @vitest-environment jsdom
// Service Worker の登録（initPwa / navigator.serviceWorker.register）の完了を、Core に地図を
// 作らせる前に待つことの単体テスト（MaplatCore#187 の受け入れ条件の UI 側）。
//
// 背景: Core は最初の地図の登録の前に Service Worker の制御を最大 3 秒待つが、登録が「まだ見えない」
// ときは待たない（キャッシュ無効＋警告 1 回）。register() を呼ばれてから登録が見えるまでには
// 実測で 5〜30 ミリ秒あり、UI が register() の完了を待たずに地図を作るとこの境界に入りうる。
//
// ここで固定するのは、その**観測できる性質**:
//   (1) enable-cache かつ Service Worker が使えるとき、register() の Promise が解決するまで
//       子 <maplat-app> へ地図を作る材料（setting 等）が流れない
//   (2) register() の Promise が拒否されても例外で止めず、同じ拍以降に通常どおり流れる
//   (3) enable-cache が無いときは待たない（起動を遅らせない）
//   (4) Service Worker が使えない環境では待たない
/* eslint-disable @typescript-eslint/no-explicit-any */
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { defineMockMaplatApp } from "@maplat/core/conformance";
import { MAPLAT_UI_TAG, MAPLAT_APP_TAG } from "@maplat/core/common";
// 入口の import の副作用で <maplat-ui> を登録する（無いと要素が upgrade されない）
import "../src/element";
import { initPwa, resetPwaRegistryForTest } from "../src/element/pwa";

defineMockMaplatApp();

const SETTING = {
  appName: { ja: "テストアプリ", en: "Test App" },
  lang: "en",
  homePosition: [139.7, 35.7],
  defaultZoom: 14,
  startFrom: "old1",
  sources: [
    { mapID: "osm", label: "OSM", isBasemap: true, cacheEnable: true },
    { mapID: "old1", label: "Old map 1", isOldMap: true }
  ]
};

const tick = () => new Promise<void>(resolve => setTimeout(resolve, 0));

/** navigator.serviceWorker を差し替える（jsdom には無い）。afterEach で外す。 */
function stubServiceWorker(value: unknown) {
  Object.defineProperty(navigator, "serviceWorker", {
    configurable: true,
    get: () => value
  });
}

function unstubServiceWorker() {
  delete (navigator as unknown as Record<string, unknown>).serviceWorker;
}

/** register() の解決を操作できるようにする。 */
function deferredRegister() {
  let resolve!: (value: unknown) => void;
  let reject!: (reason: unknown) => void;
  const promise = new Promise((res, rej) => {
    resolve = res;
    reject = rej;
  });
  // 未捕捉 rejection を出さない（拒否の経路の試験でも、観測は console.error 側）
  promise.catch(() => undefined);
  const calls: Array<[string, unknown]> = [];
  const register = (url: string, options?: unknown) => {
    calls.push([String(url), options]);
    return promise;
  };
  return { register, calls, resolve, reject };
}

/** 子 <maplat-app> を自分で持つ形で <maplat-ui> を作って繋ぐ。 */
function mountWithChild(setup: (ui: any) => void) {
  const ui = document.createElement(MAPLAT_UI_TAG) as any;
  const app = document.createElement(MAPLAT_APP_TAG) as any;
  app.setAttribute("slot", "map");
  ui.appendChild(app);
  setup(ui);
  document.body.appendChild(ui);
  return { ui, app };
}

/** 子へ地図の材料（setting）が流れているか。 */
const opened = (app: any) =>
  typeof app.setting === "object" && app.setting !== null;

beforeEach(() => {
  document.head.innerHTML = "";
  document.body.innerHTML = "";
  resetPwaRegistryForTest();
  vi.spyOn(console, "error").mockImplementation(() => {});
  vi.spyOn(console, "warn").mockImplementation(() => {});
  vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ json: () => ({}) }));
});

afterEach(() => {
  unstubServiceWorker();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("Service Worker の登録の完了を、Core に地図を作らせる前に待つ", () => {
  it("(1) enable-cache かつ Service Worker が使えるとき、register() の解決まで子へ地図の材料を流さない", async () => {
    const sw = deferredRegister();
    stubServiceWorker({ register: sw.register });
    const { app } = mountWithChild(ui => {
      ui.setAttribute("pwa-manifest", "");
      ui.setAttribute("enable-cache", "");
      ui.setting = structuredClone(SETTING);
    });
    await tick();
    await tick();

    expect(sw.calls).toEqual([["./service-worker.js", { scope: "./" }]]);
    // register() が解決するまでは Core に地図を作らせない
    expect(opened(app)).toBe(false);

    sw.resolve({});
    await tick();
    await tick();
    expect(opened(app)).toBe(true);
  });

  it("(2) register() が拒否されても例外で止めず、通常どおり子へ流れる", async () => {
    const sw = deferredRegister();
    stubServiceWorker({ register: sw.register });
    const { app } = mountWithChild(ui => {
      ui.setAttribute("pwa-manifest", "");
      ui.setAttribute("enable-cache", "");
      ui.setting = structuredClone(SETTING);
    });
    await tick();
    await tick();

    expect(sw.calls).toHaveLength(1);
    expect(opened(app)).toBe(false);

    sw.reject(new Error("boom"));
    await tick();
    await tick();
    expect(opened(app)).toBe(true);
  });

  it("(3) enable-cache が無いときは待たない（register() の解決を待たず子へ流す）", async () => {
    const sw = deferredRegister();
    stubServiceWorker({ register: sw.register });
    const { app } = mountWithChild(ui => {
      ui.setAttribute("pwa-manifest", "");
      ui.setting = structuredClone(SETTING);
    });
    await tick();
    await tick();

    expect(sw.calls).toHaveLength(1);
    expect(opened(app)).toBe(true);
  });

  it("(4) Service Worker が使えない環境では待たない", async () => {
    stubServiceWorker(undefined);
    const { app } = mountWithChild(ui => {
      ui.setAttribute("pwa-manifest", "");
      ui.setAttribute("enable-cache", "");
      ui.setting = structuredClone(SETTING);
    });
    await tick();
    await tick();

    expect(opened(app)).toBe(true);
  });

  it("pwa-manifest が無いときは登録も待たない（enable-cache でも）", async () => {
    const sw = deferredRegister();
    stubServiceWorker({ register: sw.register });
    const { app } = mountWithChild(ui => {
      ui.setAttribute("enable-cache", "");
      ui.setting = structuredClone(SETTING);
    });
    await tick();
    await tick();

    expect(sw.calls).toHaveLength(0);
    expect(opened(app)).toBe(true);
  });

  it("enable-cache を子が自分で持つときも待つ", async () => {
    const sw = deferredRegister();
    stubServiceWorker({ register: sw.register });
    const ui = document.createElement(MAPLAT_UI_TAG) as any;
    const child = document.createElement(MAPLAT_APP_TAG) as any;
    child.setAttribute("slot", "map");
    child.setAttribute("enable-cache", "");
    ui.appendChild(child);
    ui.setAttribute("pwa-manifest", "");
    ui.setting = structuredClone(SETTING);
    document.body.appendChild(ui);
    await tick();
    await tick();
    expect(opened(child)).toBe(false);

    sw.resolve({});
    await tick();
    await tick();
    expect(opened(child)).toBe(true);
  });

  it("待ちの間に DOM 内で移動されても、子 <maplat-app> を二重に作らない", async () => {
    const sw = deferredRegister();
    stubServiceWorker({ register: sw.register });
    const ui = document.createElement(MAPLAT_UI_TAG) as any;
    ui.setAttribute("pwa-manifest", "");
    ui.setAttribute("enable-cache", "");
    ui.setting = structuredClone(SETTING);
    document.body.appendChild(ui);
    await tick();
    const box = document.createElement("div");
    document.body.appendChild(box);
    box.appendChild(ui);
    await tick();
    // 移動の後も、登録の解決までは子を作らない
    expect(ui.querySelectorAll(MAPLAT_APP_TAG)).toHaveLength(0);

    sw.resolve({});
    await tick();
    await tick();
    expect(sw.calls).toHaveLength(1);
    expect(ui.querySelectorAll(MAPLAT_APP_TAG)).toHaveLength(1);
    expect(opened(ui.querySelector(MAPLAT_APP_TAG))).toBe(true);
  });

  it("待ちの間に外されたら繋がず、繋ぎ直したときに子を 1 つだけ作る", async () => {
    const sw = deferredRegister();
    stubServiceWorker({ register: sw.register });
    const ui = document.createElement(MAPLAT_UI_TAG) as any;
    ui.setAttribute("pwa-manifest", "");
    ui.setAttribute("enable-cache", "");
    ui.setting = structuredClone(SETTING);
    document.body.appendChild(ui);
    await tick();
    ui.remove();
    await tick();
    const added = vi.spyOn(document, "addEventListener");
    sw.resolve({});
    await tick();
    await tick();
    // 外れている間は子を作らず、document にも聞き手を足さない
    expect(ui.querySelectorAll(MAPLAT_APP_TAG)).toHaveLength(0);
    expect(added.mock.calls.filter(c => c[0] === "keydown")).toHaveLength(0);

    document.body.appendChild(ui);
    await tick();
    await tick();
    expect(ui.querySelectorAll(MAPLAT_APP_TAG)).toHaveLength(1);
    expect(opened(ui.querySelector(MAPLAT_APP_TAG))).toBe(true);
  });

  it("register() が決着しなくても、上限の時間（5 秒）で子へ流す", async () => {
    vi.useFakeTimers();
    try {
      const sw = deferredRegister();
      stubServiceWorker({ register: sw.register });
      const { app } = mountWithChild(ui => {
        ui.setAttribute("pwa-manifest", "");
        ui.setAttribute("enable-cache", "");
        ui.setting = structuredClone(SETTING);
      });
      await vi.advanceTimersByTimeAsync(4900);
      expect(opened(app)).toBe(false);
      await vi.advanceTimersByTimeAsync(200);
      expect(opened(app)).toBe(true);
    } finally {
      vi.useRealTimers();
    }
  });

  it("既定の manifest の appId は、子が持たなければ <maplat-ui> の app-id（子の有無に依らない）", async () => {
    stubServiceWorker(undefined);
    const manifests = () =>
      Array.from(document.head.querySelectorAll('link[rel="manifest"]')).map(
        link => link.getAttribute("href")
      );
    const ui = document.createElement(MAPLAT_UI_TAG) as any;
    ui.setAttribute("app-id", "foo");
    ui.setAttribute("pwa-manifest", "");
    document.body.appendChild(ui);
    await tick();
    expect(manifests()).toEqual(["./pwa/foo_manifest.json"]);

    document.head.innerHTML = "";
    document.body.innerHTML = "";
    resetPwaRegistryForTest();
    mountWithChild(el => {
      el.setAttribute("app-id", "bar");
      el.setAttribute("pwa-manifest", "");
    });
    await tick();
    expect(manifests()).toEqual(["./pwa/bar_manifest.json"]);
  });

  it("initPwa は登録しないとき（worker: null・Service Worker なし）に undefined を返す", async () => {
    stubServiceWorker({ register: vi.fn() });
    expect(
      initPwa({ manifest: "./pwa/a_manifest.json", worker: null })
    ).toBeUndefined();
    unstubServiceWorker();
    await tick();
    expect(initPwa({ manifest: "./pwa/b_manifest.json" })).toBeUndefined();
  });
});
