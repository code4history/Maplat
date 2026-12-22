// @vitest-environment node
//
// `@maplat/ui/headless` の searchPois（マーカーの端末内検索）の単体テスト。
//   - 照合: NFKC と大文字小文字・複数の語・言語の選び方・非表示のレイヤー・desc のタグ落とし・上限・並び
//   - 外へ送らないことの固定:
//       1. 静的: ソースに通信・読み込みの API の名前が無い。外部の import は型だけ
//       2. カナリア: マーカーの中身に入れた目印の文字列が、通信の口の引数に現れない
//       3. 通信の記録: 通信の口を全部「呼ばれたら記録して投げる」偽物に替えて呼び、記録が 0 件
//       4. 止まった提供元・提供元が無いときも、マーカーの検索は同じ結果を返す（提供元に依らない）
//       5. 読み込み（import）の時点でも通信の口に触れない
import { describe, it, expect, afterEach, vi } from "vitest";
import { readFileSync } from "fs";
import { resolve } from "path";
import type { MaplatPoi, PoiLayer } from "@maplat/core/common";
import {
  searchPois,
  POI_SEARCH_LIMIT,
  createLocationSession,
  LocationProviderError
} from "../src/headless";

const ROOT = resolve(__dirname, "..");

function poi(id: string, fields: Partial<MaplatPoi>): MaplatPoi {
  return { id, namespaceID: id, lnglat: [141.15, 39.7], ...fields };
}

function layer(id: string, pois: MaplatPoi[], hide = false): PoiLayer {
  return { id, namespaceID: id, pois, ...(hide ? { hide: true } : {}) };
}

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe("searchPois の照合", () => {
  const layers = [
    layer("main", [
      poi("p1", {
        name: { ja: "見本寺", en: "Sample Temple" },
        address: { ja: "見本市寺町 1-2", en: "1-2 Teramachi" },
        desc: { ja: "<p>江戸時代の<b>山門</b>が残る</p>", en: "Old gate" }
      }),
      poi("p2", {
        name: "ＡＢＣ喫茶",
        address: "見本市本町 3",
        desc: "見本寺の向かい"
      }),
      poi("p3", { name: "山門前バス停" })
    ]),
    layer("hidden", [poi("p4", { name: "見本寺 別院" })], true)
  ];

  it("空の入力・空白だけの入力は空の配列", () => {
    expect(searchPois(layers, "", "ja")).toEqual([]);
    expect(searchPois(layers, " 　 ", "ja")).toEqual([]);
    expect(searchPois(null, "寺", "ja")).toEqual([]);
  });

  it("NFKC と大文字小文字をそろえて当てる", () => {
    expect(searchPois(layers, "abc", "ja").map(h => h.poi.id)).toEqual(["p2"]);
    expect(searchPois(layers, "ａｂｃ", "ja").map(h => h.poi.id)).toEqual([
      "p2"
    ]);
    expect(
      searchPois(layers, "SAMPLE temple", "en").map(h => h.poi.id)
    ).toEqual(["p1"]);
  });

  it("全部の語が、名前・住所・説明のどれかに含まれる POI だけが当たる（全角の空白でも分ける）", () => {
    expect(searchPois(layers, "見本寺　寺町", "ja").map(h => h.poi.id)).toEqual(
      ["p1"]
    );
    expect(searchPois(layers, "見本寺 無い語", "ja")).toEqual([]);
  });

  it("今の言語の値だけを見る（当たりの name・detail も今の言語）", () => {
    expect(searchPois(layers, "Temple", "ja")).toEqual([]);
    const [hit] = searchPois(layers, "Temple", "en");
    expect(hit.name).toBe("Sample Temple");
    expect(hit.detail).toBe("1-2 Teramachi");
    expect(hit.poi.id).toBe("p1");
    expect(hit.layer.id).toBe("main");
    // その言語が無ければ en → 最初の非空（pickLocalized の選び方）
    expect(searchPois(layers, "Temple", "fr").map(h => h.poi.id)).toEqual([
      "p1"
    ]);
  });

  it("非表示のレイヤーの POI も当たる", () => {
    expect(searchPois(layers, "別院", "ja").map(h => h.poi.id)).toEqual(["p4"]);
  });

  it("desc はタグを落とした文字で当てる（タグの名前・属性・script の中身には当たらない）", () => {
    expect(searchPois(layers, "山門", "ja").map(h => h.poi.id)).toEqual([
      "p3",
      "p1"
    ]);
    const tagged = [
      layer("main", [
        poi("tagged1", {
          name: "甲",
          desc: '<div class="marker">本文 A &amp; B</div><script>secretword()</script>'
        })
      ])
    ];
    expect(searchPois(tagged, "div", "ja")).toEqual([]);
    expect(searchPois(tagged, "marker", "ja")).toEqual([]);
    expect(searchPois(tagged, "secretword", "ja")).toEqual([]);
    expect(searchPois(tagged, "a & b", "ja").map(h => h.poi.id)).toEqual([
      "tagged1"
    ]);
  });

  it("並びは 名前 → 住所 → 説明。同じ中はレイヤーの順・POI の順", () => {
    expect(searchPois(layers, "見本寺", "ja").map(h => h.poi.id)).toEqual([
      "p1", // 名前
      "p4", // 名前（後ろのレイヤー）
      "p2" // 説明
    ]);
    expect(searchPois(layers, "見本市", "ja").map(h => h.poi.id)).toEqual([
      "p1",
      "p2"
    ]);
  });

  it("上限は 50 件", () => {
    const many = [
      layer(
        "main",
        Array.from({ length: 80 }, (_, i) =>
          poi(`many${i}`, { name: `地点 ${i}` })
        )
      )
    ];
    const hits = searchPois(many, "地点", "ja");
    expect(POI_SEARCH_LIMIT).toBe(50);
    expect(hits).toHaveLength(50);
    expect(hits[0].poi.id).toBe("many0");
    expect(hits[49].poi.id).toBe("many49");
  });

  it("名前の無い POI・pois の無いレイヤーで落ちない", () => {
    const odd = [
      { id: "x", namespaceID: "x" } as unknown as PoiLayer,
      layer("main", [poi("n1", { address: "見本市 9" })])
    ];
    const hits = searchPois(odd, "見本市", "ja");
    expect(hits.map(h => h.poi.id)).toEqual(["n1"]);
    expect(hits[0].name).toBe("");
    expect(hits[0].detail).toBe("見本市 9");
  });
});

describe("searchPois は外へ送らない", () => {
  /** 通信・読み込みの口の名前（ソースに現れてはいけない）。 */
  const NETWORK_TOKENS = [
    /\bfetch\b/,
    /\bXMLHttpRequest\b/,
    /\bsendBeacon\b/,
    /\bWebSocket\b/,
    /\bEventSource\b/,
    /\bnavigator\b/,
    /\bImage\b/,
    /\bimport\s*\(/,
    /\brequire\s*\(/,
    /\bWorker\b/,
    /\bpostMessage\b/,
    /\blocalStorage\b/,
    /\bdocument\b/,
    /\bwindow\b/,
    /\bglobalThis\b/,
    // 文字列から API を取り出す・別の入口から届く道
    /\beval\b/,
    /\bFunction\b/,
    /\bself\b/,
    /\blocation\b/,
    /\bSharedWorker\b/,
    /\bBroadcastChannel\b/,
    /\bWebTransport\b/,
    /\bRTCPeerConnection\b/
  ];
  const CANARY = {
    name: "CANARY-NAME-7f3a91",
    address: "CANARY-ADDRESS-2c8d40",
    desc: "CANARY-DESC-b61e57"
  };
  const canaryLayers = [
    layer("main", [
      poi("c1", {
        name: `${CANARY.name} 見本寺`,
        address: CANARY.address,
        desc: `<p>${CANARY.desc}</p>`
      })
    ])
  ];

  /** 通信の口を全部「呼ばれたら記録して投げる」偽物に替える。記録を返す。 */
  function trapNetwork(): unknown[][] {
    const calls: unknown[][] = [];
    const trap = (name: string) =>
      function (this: unknown, ...args: unknown[]) {
        calls.push([name, ...args]);
        throw new Error(`${name} must not be called`);
      };
    vi.stubGlobal("fetch", trap("fetch"));
    vi.stubGlobal("XMLHttpRequest", trap("XMLHttpRequest"));
    vi.stubGlobal("WebSocket", trap("WebSocket"));
    vi.stubGlobal("EventSource", trap("EventSource"));
    vi.stubGlobal("Image", trap("Image"));
    vi.stubGlobal("Worker", trap("Worker"));
    vi.stubGlobal("navigator", {
      sendBeacon: trap("sendBeacon"),
      get onLine() {
        calls.push(["navigator.onLine"]);
        return true;
      }
    });
    return calls;
  }

  it("1. 静的: poi-search.ts と、そこから読む lang.ts に通信・読み込みの API の名前が無い", () => {
    for (const file of ["src/headless/poi-search.ts", "src/headless/lang.ts"]) {
      const src = readFileSync(resolve(ROOT, file), "utf-8");
      const hit = NETWORK_TOKENS.filter(re => re.test(src)).map(String);
      expect(hit, `${file} mentions ${hit.join(", ")}`).toEqual([]);
    }
  });

  it("1. 静的: 外部の import は @maplat/core/common の型だけ。相対の import は ./lang だけ", () => {
    const src = readFileSync(
      resolve(ROOT, "src/headless/poi-search.ts"),
      "utf-8"
    );
    const imports = [
      ...src.matchAll(/^import\s+(type\s+)?[^;]*?from\s*["']([^"']+)["']/gm)
    ].map(m => ({ type: !!m[1], spec: m[2] }));
    expect(imports).toEqual([
      { type: true, spec: "@maplat/core/common" },
      { type: false, spec: "./lang" }
    ]);
    // 副作用だけの import（import "…"）も無い
    expect(/^import\s*["']/m.test(src)).toBe(false);
  });

  it("1. 自己検査: 検査の表が、通信の API を書いたソースを見つけられる", () => {
    const bad = 'const r = await fetch("https://example.org/?q=" + text);';
    expect(NETWORK_TOKENS.some(re => re.test(bad))).toBe(true);
    expect(NETWORK_TOKENS.some(re => re.test("new Image().src = u"))).toBe(
      true
    );
    expect(NETWORK_TOKENS.some(re => re.test('await import("./x")'))).toBe(
      true
    );
    expect(NETWORK_TOKENS.some(re => re.test("navigator.sendBeacon(u)"))).toBe(
      true
    );
  });

  it("2・3. 通信の口を偽物に替えて呼んでも投げず、記録が 0 件（目印の文字列がどこへも出ない）", () => {
    const calls = trapNetwork();
    const hits = searchPois(canaryLayers, "canary-name 見本寺", "ja");
    expect(hits.map(h => h.poi.id)).toEqual(["c1"]);
    expect(searchPois(canaryLayers, CANARY.address, "ja")).toHaveLength(1);
    expect(searchPois(canaryLayers, CANARY.desc, "ja")).toHaveLength(1);
    expect(calls).toEqual([]);
    expect(JSON.stringify(calls)).not.toContain("CANARY");
  });

  it("2. カナリア: 同じ語を提供元へ送っても、提供元へ渡る引数にマーカーの中身が入らない", async () => {
    const seen: unknown[] = [];
    const provider = {
      id: "fake",
      warm: vi.fn(async (...args: unknown[]) => {
        seen.push([
          "warm",
          ...args.map(a => ({ ...(a as object), signal: 0 }))
        ]);
      }),
      search: vi.fn(async (...args: unknown[]) => {
        seen.push(["search", args[0], Object.keys(args[1] as object).sort()]);
        return { results: [] };
      })
    };
    const session = createLocationSession([provider], { lang: () => "ja" });
    await session.warm();
    const text = "見本寺";
    const hits = searchPois(canaryLayers, text, "ja");
    await session.search({ text, near: [141.15, 39.7] });
    expect(hits).toHaveLength(1);
    expect(provider.search).toHaveBeenCalledTimes(1);
    // 検索の第 1 引数のキーは text・near・view だけ
    const query = provider.search.mock.calls[0][0] as object;
    expect(
      Object.keys(query).every(k => ["text", "near", "view"].includes(k))
    ).toBe(true);
    expect(query).toEqual({ text: "見本寺", near: [141.15, 39.7] });
    // 起こしに渡るのは signal と lang だけ（語もマーカーの中身も無い）
    expect(seen[0]).toEqual(["warm", { signal: 0, lang: "ja" }]);
    expect(JSON.stringify(seen)).not.toContain("CANARY");
  });

  it("4. 提供元が無い・401 で止まった後も、マーカーの検索は同じ結果を返し、通信の口に触れない", async () => {
    const expected = searchPois(canaryLayers, "見本寺", "ja").map(
      h => h.poi.id
    );
    const search = vi.fn(async () => {
      throw new LocationProviderError("unauthorized");
    });
    const session = createLocationSession([{ id: "stopped", search }]);
    await session.search({ text: "見本寺" });
    expect(session.disabled.get("stopped")).toBe("unauthorized");
    const calls = trapNetwork();
    // 止まった提供元へは 2 回目の検索で要求が出ない
    const parts = await session.search({ text: "見本寺" });
    expect(search).toHaveBeenCalledTimes(1);
    expect(parts).toHaveLength(1);
    expect(parts[0].ok).toBe(false);
    expect(searchPois(canaryLayers, "見本寺", "ja").map(h => h.poi.id)).toEqual(
      expected
    );
    // 提供元が無いセッションでも同じ
    const empty = createLocationSession([]);
    expect(await empty.search({ text: "見本寺" })).toEqual([]);
    expect(await empty.warm()).toEqual(new Map());
    expect(calls.filter(c => c[0] !== "navigator.onLine")).toEqual([]);
  });

  it("5. 読み込みの時点でも通信の口に触れない（入口を読み直しても記録が 0 件）", async () => {
    const calls = trapNetwork();
    vi.resetModules();
    const fresh = await import("../src/headless");
    expect(typeof fresh.searchPois).toBe("function");
    // 提供元とセッションを作るだけでも通信しない
    fresh.createInoProvider({ apiKey: "test-key" });
    fresh.createLocationSession([fresh.createInoProvider({ apiKey: "k" })]);
    expect(calls).toEqual([]);
  });
});
