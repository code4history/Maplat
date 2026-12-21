// @vitest-environment jsdom
//
// `@maplat/ui/headless`（src/headless/）の単体テスト。DOM にも `<maplat-ui>` の内部状態にも
// 依存しない純粋なロジックだけを公開する入口（Issue #350）。
//   - 状態 URL: parseStateHash・buildStatePath・LAYER_B_RESTORE_KEYS
//   - 共有: shareUrlOf・twitterShareUrl・facebookShareUrl・lineShareUrl・buildShareUrl
//   - `<maplat-app>` の状態からの組み立て: buildAppStatePath（上書きする値と予備の値）
//   - バイト数の整形: encBytes（負の値は 0 に丸める）
//   - 多言語の文字列の選択: normalizeLang・pickLocalized（matchBase を選べる）
//   - コピー: copyText()（navigator.clipboard と execCommand の守り付き）
//   - QR の SVG の組み立て: buildQrSvg（Document を引数で受ける）
//   - ライセンスのアイコン: LICENSE_ICONS・LICENSE_WITHOUT_ICON・licenseIconUrl・licenseFallback
// 依存は @maplat/core/common の型だけ（spec/headless-deps.spec.ts が機械的に確かめる）。
import { describe, it, expect, afterEach, vi } from "vitest";
import {
  LAYER_B_RESTORE_KEYS,
  parseStateHash,
  buildStatePath,
  shareUrlOf,
  twitterShareUrl,
  facebookShareUrl,
  lineShareUrl,
  buildAppStatePath,
  buildShareUrl,
  type ShareApp,
  encBytes,
  normalizeLang,
  pickLocalized,
  copyText,
  buildQrSvg,
  LICENSE_ICONS,
  LICENSE_WITHOUT_ICON,
  licenseIconUrl,
  licenseFallback
} from "../src/headless";

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  // @ts-expect-error - jsdom には navigator.clipboard が無い
  delete navigator.clipboard;
  delete (document as { execCommand?: unknown }).execCommand;
});

describe("状態 URL（parseStateHash・buildStatePath）", () => {
  it("parseStateHash は旧 page.js と同じ書式を読む", () => {
    expect(
      parseStateHash(
        "#!s:old1/b:osm/t:30/x:100.5/y:-20/z:14.5/r:45/sb:1/hm:1/hl:main,sub/om:main%23p1"
      )
    ).toEqual({
      mapID: "old1",
      backgroundID: "osm",
      transparency: 30,
      position: { x: 100.5, y: -20, zoom: 14.5, rotation: 45 },
      showBorder: true,
      hideMarker: 1,
      hideLayer: "main,sub",
      openedMarker: "main#p1"
    });
  });

  it("地図（s:）が無い・#! で始まらないなら null。透過度と回転は 0 から始める", () => {
    expect(parseStateHash("#!x:1/y:2")).toBeNull();
    expect(parseStateHash("#s:osm")).toBeNull();
    expect(parseStateHash("")).toBeNull();
    expect(parseStateHash("#!s:osm/x:1/y:2/z:3")).toEqual({
      mapID: "osm",
      transparency: 0,
      position: { x: 1, y: 2, zoom: 3, rotation: 0 }
    });
  });

  it("buildStatePath は旧 updateUrl と同じ並び・同じ省略の規則で書き、読み戻せる", () => {
    const path = buildStatePath({
      mapID: "old1",
      backgroundID: "osm",
      transparency: 30,
      x: 1.5,
      y: 2.5,
      zoom: 14,
      rotation: -10,
      showBorder: true,
      hideMarker: true,
      hideLayer: "main",
      openedMarker: "main#p1"
    });
    expect(path).toBe(
      "s:old1/b:osm/t:30/x:1.5/y:2.5/z:14/r:-10/sb:1/hm:1/hl:main/om:main%23p1"
    );
    expect(parseStateHash(`#!${path}`)).toMatchObject({
      mapID: "old1",
      openedMarker: "main#p1"
    });
  });

  it("LAYER_B_RESTORE_KEYS は層 B の拡張キー（showBorder・openedMarker）", () => {
    expect(LAYER_B_RESTORE_KEYS).toEqual(["showBorder", "openedMarker"]);
  });
});

describe("共有の URL", () => {
  it("shareUrlOf: view は今の URL のまま、app は ? と # を落とす", () => {
    const href = "https://example.com/app/index.html?lang=ja#!s:osm/z:3";
    expect(shareUrlOf("view", href)).toBe(href);
    expect(shareUrlOf("app", href)).toBe("https://example.com/app/index.html");
  });

  it("twitterShareUrl・facebookShareUrl は旧と同じ共有先", () => {
    expect(twitterShareUrl("https://e.com/?a=1", "Title")).toBe(
      `https://twitter.com/intent/tweet?url=${encodeURIComponent("https://e.com/?a=1")}&text=Title&hashtags=Maplat`
    );
    expect(facebookShareUrl("https://e.com/?a=1")).toBe(
      `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent("https://e.com/?a=1")}&display=popup&ref=plugin&src=like&kid_directed_site=0`
    );
  });

  it("lineShareUrl は LINE の共有の URL（url と text を encode して渡す）", () => {
    expect(lineShareUrl("https://e.com/app?a=1#!s:osm", "古地図 & Map")).toBe(
      "https://social-plugins.line.me/lineit/share?url=https%3A%2F%2Fe.com%2Fapp%3Fa%3D1%23!s%3Aosm&text=%E5%8F%A4%E5%9C%B0%E5%9B%B3%20%26%20Map"
    );
  });
});

/** `<maplat-app>` の公開面のうち、状態の組み立てが読む部分だけを持つ模擬。 */
function fakeApp(
  over: Partial<Record<keyof ShareApp, unknown>> = {}
): ShareApp {
  return {
    currentMapId: "old1",
    state: {},
    viewpoint: null,
    getViewpoint: () => null,
    getTransparency: () => 0,
    ...over
  } as unknown as ShareApp;
}
const VP = { x: 1.5, y: 2.5, zoom: 14, rotation: -10 };

describe("<maplat-app> の状態からの組み立て（buildAppStatePath）", () => {
  it("<maplat-app> の値（地図・state・視点）から書く", () => {
    const app = fakeApp({
      state: {
        backgroundID: "osm",
        transparency: 30,
        hideMarker: 1,
        hideLayer: "main,sub"
      },
      viewpoint: VP
    });
    expect(buildAppStatePath(app)).toBe(
      "s:old1/b:osm/t:30/x:1.5/y:2.5/z:14/r:-10/hm:1/hl:main,sub"
    );
  });

  it("地図: <maplat-app> の値が先、無ければ予備の値。どちらも無ければ null", () => {
    const fallbacks = { currentMapId: "spare" };
    expect(buildAppStatePath(fakeApp(), { fallbacks })).toBe("s:old1");
    expect(
      buildAppStatePath(fakeApp({ currentMapId: null }), { fallbacks })
    ).toBe("s:spare");
    expect(buildAppStatePath(null, { fallbacks })).toBe("s:spare");
    expect(buildAppStatePath(fakeApp({ currentMapId: null }))).toBeNull();
    expect(
      buildAppStatePath(fakeApp({ currentMapId: "" }), {
        fallbacks: { currentMapId: "" }
      })
    ).toBeNull();
    expect(buildAppStatePath(null)).toBeNull();
  });

  it("視点: <maplat-app> の viewpoint → 予備の値（キーがあるとき）→ getViewpoint()", () => {
    const spare = { x: 9, y: 8, zoom: 7 };
    const getViewpoint = vi.fn(() => ({ x: 4, y: 5, zoom: 6, rotation: 0 }));
    // <maplat-app> の値が先
    expect(
      buildAppStatePath(fakeApp({ viewpoint: VP, getViewpoint }), {
        fallbacks: { viewpoint: spare }
      })
    ).toBe("s:old1/x:1.5/y:2.5/z:14/r:-10");
    // 無ければ予備の値。キーがあれば null・undefined でも getViewpoint() は呼ばない
    expect(
      buildAppStatePath(fakeApp({ getViewpoint }), {
        fallbacks: { viewpoint: spare }
      })
    ).toBe("s:old1/x:9/y:8/z:7");
    expect(
      buildAppStatePath(fakeApp({ getViewpoint }), {
        fallbacks: { viewpoint: null }
      })
    ).toBe("s:old1");
    expect(
      buildAppStatePath(fakeApp({ getViewpoint }), {
        fallbacks: { viewpoint: undefined }
      })
    ).toBe("s:old1");
    expect(getViewpoint).not.toHaveBeenCalled();
    // 予備の値のキーが無ければ getViewpoint() に聞く（例外は視点なしとして扱う）
    expect(buildAppStatePath(fakeApp({ getViewpoint }))).toBe(
      "s:old1/x:4/y:5/z:6"
    );
    expect(
      buildAppStatePath(
        fakeApp({
          getViewpoint: () => {
            throw new Error("not ready");
          }
        })
      )
    ).toBe("s:old1");
  });

  it("マーカーの非表示: state の数値が先（0 は出している）、無ければ予備の値", () => {
    const fallbacks = { hideMarker: true };
    expect(buildAppStatePath(fakeApp(), { fallbacks })).toBe("s:old1/hm:1");
    expect(
      buildAppStatePath(fakeApp({ state: { hideMarker: 0 } }), { fallbacks })
    ).toBe("s:old1");
    expect(
      buildAppStatePath(fakeApp({ state: { hideMarker: 1 } }), {
        fallbacks: { hideMarker: false }
      })
    ).toBe("s:old1/hm:1");
  });

  it("透過度: state の数値が先、無ければ getTransparency()（数値にならない・例外なら書かない）", () => {
    expect(
      buildAppStatePath(
        fakeApp({ state: { transparency: 30 }, getTransparency: () => 70 })
      )
    ).toBe("s:old1/t:30");
    expect(buildAppStatePath(fakeApp({ getTransparency: () => 70 }))).toBe(
      "s:old1/t:70"
    );
    expect(buildAppStatePath(fakeApp({ getTransparency: () => NaN }))).toBe(
      "s:old1"
    );
    expect(
      buildAppStatePath(
        fakeApp({
          getTransparency: () => {
            throw new Error("not ready");
          }
        })
      )
    ).toBe("s:old1");
  });

  it("枠線・開いた POI: 上書きする値のキーがあればそれが勝つ（false・undefined・null は state の値を打ち消す）", () => {
    const app = fakeApp({
      state: { showBorder: true, openedMarker: "main#p1" }
    });
    // 上書きが無ければ state の値
    expect(buildAppStatePath(app)).toBe("s:old1/sb:1/om:main%23p1");
    // キーがあれば上書きの値
    expect(
      buildAppStatePath(app, {
        overrides: { showBorder: false, openedMarker: undefined }
      })
    ).toBe("s:old1");
    expect(buildAppStatePath(app, { overrides: { openedMarker: null } })).toBe(
      "s:old1/sb:1"
    );
    expect(
      buildAppStatePath(fakeApp(), {
        overrides: { showBorder: true, openedMarker: "sub#p2" }
      })
    ).toBe("s:old1/sb:1/om:sub%23p2");
  });

  it("state が無い・読むと例外になるときは空として扱う", () => {
    expect(buildAppStatePath(fakeApp({ state: undefined }))).toBe("s:old1");
    const app = fakeApp();
    Object.defineProperty(app, "state", {
      get: () => {
        throw new Error("not ready");
      }
    });
    expect(buildAppStatePath(app)).toBe("s:old1");
  });
});

describe("<maplat-app> の状態からの共有の URL（buildShareUrl）", () => {
  const app = fakeApp({ viewpoint: { x: 1, y: 2, zoom: 3, rotation: 0 } });

  it("app は ? と # を落とす（shareUrlOf と同じ）", () => {
    expect(buildShareUrl("app", app, "https://e.com/app/?x=1#old")).toBe(
      "https://e.com/app/"
    );
  });

  it("view は ? を保ち、# を状態に置き換える。読み戻せる", () => {
    const url = buildShareUrl("view", app, "https://e.com/app/?x=1#old", {
      overrides: { showBorder: true, openedMarker: "main#p1" }
    });
    expect(url).toBe(
      "https://e.com/app/?x=1#!s:old1/x:1/y:2/z:3/sb:1/om:main%23p1"
    );
    expect(parseStateHash(url.slice(url.indexOf("#")))).toMatchObject({
      mapID: "old1",
      position: { x: 1, y: 2, zoom: 3 },
      showBorder: true,
      openedMarker: "main#p1"
    });
  });

  it("地図の ID が得られないときは href をそのまま返す", () => {
    const href = "https://e.com/app/?x=1#old";
    expect(buildShareUrl("view", null, href)).toBe(href);
    expect(buildShareUrl("view", fakeApp({ currentMapId: null }), href)).toBe(
      href
    );
  });

  it("URL として読めない href は、最初の # 以降を状態に置き換える", () => {
    expect(buildShareUrl("view", app, "page.html?x=1#old")).toBe(
      "page.html?x=1#!s:old1/x:1/y:2/z:3"
    );
  });
});

describe("encBytes（バイト数の整形）", () => {
  it("旧 ui_utils.encBytes と同じ規則・同じ刻み（1000 で割る・小数 1 桁）", () => {
    expect(encBytes(0)).toBe("0 Bytes");
    expect(encBytes(999)).toBe("999 Bytes");
    expect(encBytes(1000)).toBe("1 KBytes");
    expect(encBytes(1500)).toBe("1.5 KBytes");
    expect(encBytes(1000 * 1000)).toBe("1 MBytes");
    expect(encBytes(1000 * 1000 * 1000)).toBe("1 GBytes");
    expect(encBytes(1234)).toBe("1.2 KBytes");
  });

  it("負の値は 0 に丸める", () => {
    expect(encBytes(-1)).toBe("0 Bytes");
    expect(encBytes(-1000)).toBe("0 Bytes");
    expect(encBytes(-1500)).toBe("0 Bytes");
    expect(encBytes(Number.NEGATIVE_INFINITY)).toBe("0 Bytes");
  });
});

describe("多言語の文字列の選択（normalizeLang・pickLocalized）", () => {
  it("normalizeLang: zh-hk・zh-hant は zh-TW。ほかはそのまま", () => {
    expect(normalizeLang("zh-hk")).toBe("zh-TW");
    expect(normalizeLang("zh-Hant")).toBe("zh-TW");
    expect(normalizeLang("ja")).toBe("ja");
    expect(normalizeLang("en-US")).toBe("en-US");
  });

  it("pickLocalized: 既定は完全一致（今の言語 → en → 最初の非空）", () => {
    expect(pickLocalized({ ja: "地図", en: "Map" }, "ja")).toBe("地図");
    expect(pickLocalized({ en: "Map", de: "Karte" }, "ja")).toBe("Map");
    expect(pickLocalized({ de: "Karte", fr: "Carte" }, "ja")).toBe("Karte");
    expect(pickLocalized({ ja: "", en: "Map" }, "ja")).toBe("Map");
    expect(pickLocalized({ ja: "", en: "" }, "ja")).toBe("");
    expect(pickLocalized(null, "ja")).toBeUndefined();
    // 完全一致では "en-US" は "en" に当たらない
    expect(pickLocalized({ en: "Map" }, "en-US")).toBe("Map");
    expect(pickLocalized({ "en-US": "US Map", en: "Map" }, "en-US")).toBe(
      "US Map"
    );
  });

  it("pickLocalized: matchBase を選ぶと基底言語（en-US → en）にも当たる", () => {
    const fragment = { en: "Map", ja: "地図" };
    expect(pickLocalized(fragment, "en-US", { matchBase: true })).toBe("Map");
    expect(pickLocalized(fragment, "en-US")).toBe("Map"); // en へ落ちる（基底一致ではない）
    expect(
      pickLocalized({ "en-US": "US Map", en: "Map" }, "en-US", {
        matchBase: true
      })
    ).toBe("US Map"); // 完全一致が勝つ
    expect(
      pickLocalized({ ja: "地図", "ja-JP": "" }, "ja-JP", { matchBase: true })
    ).toBe("地図"); // 空の完全一致は候補にしない
  });

  it("pickLocalized: matchBase は言語を normalizeLang で寄せてから選ぶ（既定は寄せない）", () => {
    const fragment = { zh: "简体", "zh-TW": "繁體", en: "Map" };
    expect(pickLocalized(fragment, "zh-hk", { matchBase: true })).toBe("繁體");
    expect(pickLocalized(fragment, "zh-Hant", { matchBase: true })).toBe(
      "繁體"
    );
    // 既定は渡された言語のままの完全一致（zh-hk のキーは無いので en へ落ちる）
    expect(pickLocalized(fragment, "zh-hk")).toBe("Map");
  });
});

describe("copyText（コピー）", () => {
  it("navigator.clipboard があればそれを書きに行く", async () => {
    const writeText = vi.fn(() => Promise.resolve());
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      get: () => ({ writeText })
    });
    await expect(copyText("hello")).resolves.toBe(true);
    expect(writeText).toHaveBeenCalledWith("hello");
  });

  it("clipboard が拒否したら false（例外は投げない）", async () => {
    const writeText = vi.fn(() => Promise.reject(new Error("denied")));
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      get: () => ({ writeText })
    });
    await expect(copyText("hello")).resolves.toBe(false);
  });

  it("clipboard が無ければ textarea と execCommand で写す", async () => {
    const execCommand = vi.fn(() => true);
    (document as { execCommand?: unknown }).execCommand = execCommand;
    await expect(copyText("hello")).resolves.toBe(true);
    expect(execCommand).toHaveBeenCalledWith("copy");
  });

  it("execCommand が拒否したら false", async () => {
    const execCommand = vi.fn(() => false);
    (document as { execCommand?: unknown }).execCommand = execCommand;
    await expect(copyText("hello")).resolves.toBe(false);
  });

  it("Node でも読み込めて呼べる（navigator と document が無くても落とさない）", async () => {
    vi.stubGlobal("navigator", undefined);
    vi.stubGlobal("document", undefined);
    await expect(copyText("hello")).resolves.toBe(false);
  });
});

describe("QR の SVG（buildQrSvg）", () => {
  const fakeModules = {
    size: 2,
    get: (row: number, col: number) => (row + col) % 2 === 0
  };

  it("Document を引数で受け、SVG を組み立てる（グローバルの document を使わない）", () => {
    const doc = document.implementation.createDocument(
      "http://www.w3.org/1999/xhtml",
      "html",
      null
    );
    const svg = buildQrSvg(fakeModules, "https://e.com/", "QR code", doc);
    expect(svg.getAttribute("viewBox")).toBe("0 0 4 4"); // size 2 + margin 1 * 2
    expect(svg.getAttribute("width")).toBe("128");
    expect(svg.getAttribute("aria-label")).toBe("QR code");
    expect(svg.getAttribute("data-url")).toBe("https://e.com/");
    const path = svg.querySelector("path")!;
    // 暗いマス (0,0) と (1,1) が path に載る（margin 1 だけずれる）
    expect(path.getAttribute("d")).toContain("M1 1h1v1h-1z");
    expect(path.getAttribute("d")).toContain("M2 2h1v1h-1z");
    expect(path.getAttribute("d")).not.toContain("M1 2");
  });
});

describe("ライセンスのアイコン", () => {
  it("LICENSE_WITHOUT_ICON は Custom（アイコンを持たない語彙）", () => {
    expect(LICENSE_WITHOUT_ICON).toBe("Custom");
  });

  it("LICENSE_ICONS は PNG 12 枚を持つ（配布物では data URL。dist の検査で確かめる）", () => {
    const values = Object.values(LICENSE_ICONS);
    expect(values).toHaveLength(12);
    for (const value of values) {
      expect(typeof value).toBe("string");
      expect(value.length).toBeGreaterThan(0);
    }
    // 語彙（キー）も固定
    expect(Object.keys(LICENSE_ICONS).sort()).toEqual([
      "all_right_reserved.png",
      "attr.png",
      "cc0.png",
      "cc_by-nc-nd.png",
      "cc_by-nc-sa.png",
      "cc_by-nc.png",
      "cc_by-nd.png",
      "cc_by-sa.png",
      "cc_by.png",
      "maplat.png",
      "odbl.png",
      "pd.png"
    ]);
  });

  it("licenseIconUrl: 語彙からアイコンの data URL を引く。Custom・無い語彙は undefined", () => {
    expect(licenseIconUrl("CC BY")).toBe(LICENSE_ICONS["cc_by.png"]);
    expect(licenseIconUrl("All right reserved")).toBe(
      LICENSE_ICONS["all_right_reserved.png"]
    );
    expect(licenseIconUrl(LICENSE_WITHOUT_ICON)).toBeUndefined();
    expect(licenseIconUrl("")).toBeUndefined();
    expect(licenseIconUrl("No Such License")).toBeUndefined();
  });

  it("licenseFallback: 空のライセンスの既定値（旧 resolveLicenseFallback と同じ）", () => {
    expect(licenseFallback("license", undefined, true)).toBe(
      "All right reserved"
    );
    expect(licenseFallback("license", "", false)).toBe("All right reserved");
    expect(licenseFallback("dataLicense", undefined, true)).toBe(
      "All right reserved"
    );
    expect(licenseFallback("dataLicense", undefined, false)).toBe("CC BY-SA");
    expect(licenseFallback("license", "CC BY", true)).toBe("CC BY");
    expect(licenseFallback("dataLicense", "CC0", false)).toBe("CC0");
  });
});
