// @vitest-environment jsdom
// 旧 API（MaplatUi。1.x のみ）の option の、検索のキー（enableSearch・locationProviders・inoApiKey・inoApiOrigin）。
// 実装は <maplat-ui> の 1 つだけで、旧 API は同名のプロパティへ写すだけ。鍵と提供元は層 B のものなので、
// 子（層 A）の appOption には載せない（保存・URL・console に出る経路を作らない）。
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import { MaplatUi } from "../src/index";
import type { MaplatUiElement } from "../src/element";
import type { MaplatLocationProvider } from "../src/headless";

/* eslint-disable @typescript-eslint/no-explicit-any */

const KEY = "legacy-public-key-41c9";
const SETTING = {
  appName: { ja: "旧 API の検索", en: "Legacy API search" },
  sources: [],
  homePosition: [139.5, 36.2],
  defaultZoom: 14
};
const provider: MaplatLocationProvider = {
  id: "sample",
  search: async () => ({ results: [] })
};

let ui: MaplatUi;
let host: MaplatUiElement & HTMLElement;
const logged: string[] = [];
const fetched = vi.fn(async () => {
  throw new TypeError("the test must not reach the network");
});

beforeAll(async () => {
  if (typeof (globalThis as any).ResizeObserver === "undefined") {
    const noop = () => undefined;
    (globalThis as any).ResizeObserver = class {
      observe = noop;
      unobserve = noop;
      disconnect = noop;
    };
  }
  for (const level of ["log", "info", "warn", "error", "debug"] as const)
    vi.spyOn(console, level).mockImplementation((...args: unknown[]) => {
      logged.push(
        args
          .map(a => {
            try {
              return typeof a === "string" ? a : JSON.stringify(a);
            } catch {
              return String(a);
            }
          })
          .join(" ")
      );
    });
  vi.stubGlobal("fetch", fetched);
  localStorage.clear();
  document.head.innerHTML = "<title></title>";
  document.body.innerHTML = '<div id="map_div"></div>';
  ui = await MaplatUi.createObject({
    appid: "legacy-search",
    setting: { ...SETTING },
    enableSearch: true,
    locationProviders: [provider],
    inoApiKey: KEY,
    inoApiOrigin: "https://places.example.test",
    restoreSession: true,
    stateUrl: true
  } as any);
  await ui.core!.waitReady;
  host = document.querySelector("maplat-ui") as MaplatUiElement & HTMLElement;
}, 180000);

afterAll(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe("旧 API の option の検索のキー（1.x のみ）", () => {
  it("同名の <maplat-ui> のプロパティ・属性へ写る", () => {
    expect(host.enableSearch).toBe(true);
    expect(host.hasAttribute("enable-search")).toBe(true);
    expect(host.locationProviders).toEqual([provider]);
    expect(host.inoApiKey).toBe(KEY);
    expect(host.inoApiOrigin).toBe("https://places.example.test");
  });

  it("鍵と提供元を、子（層 A）の appOption に載せない", () => {
    const option = (host.app as any).appOption ?? {};
    expect(Object.keys(option)).not.toContain("inoApiKey");
    expect(Object.keys(option)).not.toContain("inoApiOrigin");
    expect(Object.keys(option)).not.toContain("locationProviders");
    // 層 A へ流すプロパティの写しにも入れない
    expect(Object.keys((host as any).appOption ?? {})).not.toContain(
      "inoApiKey"
    );
    // 旧 API のインスタンスが持つ、渡された option はそのまま（利用者の値を書き換えない）
    expect((ui as any).appOption.inoApiKey).toBe(KEY);
  });

  it("鍵が localStorage・状態 URL・属性・console に出ない。起動では通信しない", () => {
    const stored = JSON.stringify(
      Object.fromEntries(
        Array.from({ length: localStorage.length }, (_, i) => {
          const key = localStorage.key(i)!;
          return [key, localStorage.getItem(key)];
        })
      )
    );
    expect(stored).not.toContain(KEY);
    expect(location.href).not.toContain(KEY);
    expect(document.documentElement.outerHTML).not.toContain(KEY);
    expect(logged.join("\n")).not.toContain(KEY);
    expect(fetched).not.toHaveBeenCalled();
  });
});
