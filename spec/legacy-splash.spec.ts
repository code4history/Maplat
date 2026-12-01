// @vitest-environment jsdom
// 互換層（MaplatUi）の splashPromise の解決時期（仕様 22）の単体テスト。
/* eslint-disable @typescript-eslint/no-explicit-any */
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { defineMockMaplatApp } from "@maplat/core/conformance";
import { MaplatUi } from "../src/index";

defineMockMaplatApp();

const SETTING = {
  appName: { ja: "互換スプラッシュ", en: "Compat Splash" },
  lang: "en",
  homePosition: [139.7, 35.7],
  defaultZoom: 14,
  sources: [{ mapID: "osm", label: "OSM", isBasemap: true }]
};

beforeEach(() => {
  document.head.innerHTML = "<title></title>";
  document.body.innerHTML = '<div id="map_div"></div>';
});

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe("互換層の splashPromise（仕様 22）", () => {
  it("スプラッシュが出る場合は消えたとき（load 後 1000 ms + フェード 150 ms）に解決する", async () => {
    vi.useFakeTimers();
    const ui = await MaplatUi.createObject({
      appid: "compat-splash-img",
      setting: { ...structuredClone(SETTING), splash: "splash.png" }
    } as any);

    const host = document.querySelector("maplat-ui") as any;
    await host.ready;

    let resolved = false;
    void ui.splashPromise.then(() => {
      resolved = true;
    });
    await Promise.resolve();
    // 仕様 22: host.ready が終わってもスプラッシュが消えるまでは解決しない
    expect(resolved).toBe(false);

    const splash = host.shadowRoot.querySelector(".splash") as HTMLElement;
    const img = host.shadowRoot.querySelector(
      ".splash-img"
    ) as HTMLImageElement;
    expect(splash.hidden).toBe(false);

    img.dispatchEvent(new Event("load"));
    await vi.advanceTimersByTimeAsync(999);
    expect(resolved).toBe(false);
    await vi.advanceTimersByTimeAsync(1 + 149);
    expect(resolved).toBe(false);
    await vi.advanceTimersByTimeAsync(1);
    expect(splash.hidden).toBe(true);
    expect(resolved).toBe(true);
    ui.remove();
  });

  it("画像なしで準備が 300 ms 以内なら出さず、ready と同時に解決する", async () => {
    vi.useFakeTimers();
    const ui = await MaplatUi.createObject({
      appid: "compat-splash-fast",
      setting: structuredClone(SETTING)
    } as any);
    const host = document.querySelector("maplat-ui") as any;
    await host.ready;
    await expect(ui.splashPromise).resolves.toBeUndefined();
    expect(
      (host.shadowRoot.querySelector(".splash") as HTMLElement).hidden
    ).toBe(true);
    ui.remove();
  });

  it("restore で mapID があるときは出さず、ready と同時に解決する", async () => {
    const ui = await MaplatUi.createObject({
      appid: "compat-splash-restore",
      setting: structuredClone(SETTING),
      restore: { mapID: "osm" }
    } as any);
    const host = document.querySelector("maplat-ui") as any;
    await host.ready;
    await expect(ui.splashPromise).resolves.toBeUndefined();
    expect(
      (host.shadowRoot.querySelector(".splash") as HTMLElement).hidden
    ).toBe(true);
    ui.remove();
  });
});
