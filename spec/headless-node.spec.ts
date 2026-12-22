// @vitest-environment node
//
// `@maplat/ui/headless`（src/headless/）は DOM の無い所（素の Node）でも読み込めて動く（Issue #350）。
// ここは window・document の無い環境で入口を読み、DOM を使わない関数を代表の値で動かす。
// 読み込みの時点で DOM のグローバルに触ると、この spec の import が落ちる。
// 束ねた dist/headless/index.js を素の Node で読む検査は vite.config.js（ビルドのたびに行う）。
import { describe, it, expect } from "vitest";
import {
  buildAppStatePath,
  buildShareUrl,
  buildStatePath,
  collectAttributions,
  copyText,
  createInoProvider,
  createLocationSession,
  encBytes,
  groupSearchResults,
  licenseFallback,
  licenseIconUrl,
  LICENSE_ICONS,
  parseStateHash,
  pickLocalized,
  routeLegStroke,
  searchPois,
  shareUrlOf,
  viewBounds
} from "../src/headless";

describe("@maplat/ui/headless は DOM の無い環境で動く", () => {
  it("この環境に window・document は無い", () => {
    expect(typeof window).toBe("undefined");
    expect(typeof document).toBe("undefined");
  });

  it("状態 URL・共有の URL・整形・多言語の文字列・ライセンスは DOM なしで動く", () => {
    const path = buildStatePath({ mapID: "old1", x: 1, y: 2, zoom: 3 });
    expect(path).toBe("s:old1/x:1/y:2/z:3");
    expect(parseStateHash(`#!${path}`)?.mapID).toBe("old1");
    expect(
      buildAppStatePath(null, { fallbacks: { currentMapId: "osm" } })
    ).toBe("s:osm");
    expect(buildShareUrl("view", null, "https://e.com/?x=1")).toBe(
      "https://e.com/?x=1"
    );
    expect(shareUrlOf("app", "https://e.com/a?x=1#h")).toBe("https://e.com/a");
    expect(encBytes(1500)).toBe("1.5 KBytes");
    expect(pickLocalized({ ja: "地図", en: "Map" }, "ja")).toBe("地図");
    expect(licenseIconUrl("CC BY")).toBe(LICENSE_ICONS["cc_by.png"]);
    expect(licenseFallback("dataLicense", undefined, false)).toBe("CC BY-SA");
  });

  it("copyText は写す手段が無ければ false（例外を投げない）", async () => {
    await expect(copyText("hello")).resolves.toBe(false);
  });

  it("検索・経路の提供元の関数は DOM なしで動く（作るだけでは通信しない）", async () => {
    const layers = [
      {
        id: "main",
        namespaceID: "main",
        pois: [{ id: "p1", namespaceID: "p1", name: { ja: "見本寺" } }]
      }
    ];
    expect(searchPois(layers, "見本", "ja").map(h => h.poi.id)).toEqual(["p1"]);
    expect(
      groupSearchResults([{ name: "a", group: "poi", lnglat: [1, 2] }])[0].id
    ).toBe("poi");
    expect(collectAttributions(["© A", ["© A", "© B"]])).toEqual([
      "© A",
      "© B"
    ]);
    expect(viewBounds([{ longitude: 1, latitude: 2 }])).toEqual([1, 2, 1, 2]);
    expect(routeLegStroke({ mode: "walk" }).lineDash).toEqual([1, 9]);
    const provider = createInoProvider({ apiKey: "test-key" });
    const session = createLocationSession([provider]);
    expect(session.providers.map(p => p.id)).toEqual(["ino"]);
    expect(await session.search({ text: "" })).toEqual([]);
  });
});
