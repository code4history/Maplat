// @vitest-environment node
//
// `@maplat/ui/headless` の createInoProvider（位置検索の提供元の参照実装）の単体テスト。
// 本物の口は呼ばない。偽の fetch を渡し、globalThis.fetch は「呼ばれたら失敗する偽物」に替える。
//   - URL・クエリ（near／view／from／to の「緯度,経度」の順）・ヘッダ X-Ino-Key・origin の差し替え
//   - 応答の写し方（検索・徒歩・乗り換え・逆ジオコーディング・起こし）
//   - 失敗の写し方（401／403／429／通信できない／5xx／{ error, reason }）と時間切れ
// 応答はどれも架空の名前と座標で作る。
import { describe, it, expect, afterEach, beforeEach, vi } from "vitest";
import {
  collectAttributions,
  createInoProvider,
  createLocationSession,
  resultAttributions,
  isLocationProviderError,
  INO_DEFAULT_ORIGIN,
  INO_KEY_HEADER,
  type LocationCallContext,
  type LocationProviderError
} from "../src/headless";
import { splitAttribution } from "../src/headless/ino";

const KEY = "test-public-key";

interface Call {
  url: URL;
  init: RequestInit;
}

/** 偽の応答（Response の、提供元が使う部分だけ）。 */
function reply(
  status: number,
  body: unknown,
  headers: Record<string, string> = {}
): Response {
  const lower = Object.fromEntries(
    Object.entries(headers).map(([k, v]) => [k.toLowerCase(), v])
  );
  return {
    ok: status >= 200 && status < 300,
    status,
    headers: { get: (name: string) => lower[name.toLowerCase()] ?? null },
    json: async () => {
      if (body === undefined) throw new SyntaxError("Unexpected end of JSON");
      return body;
    }
  } as unknown as Response;
}

/** 偽の fetch。呼び出しを記録し、順に応答を返す。 */
function fakeFetch(...replies: Array<Response | Error>) {
  const calls: Call[] = [];
  const fn = vi.fn(async (input: unknown, init?: RequestInit) => {
    calls.push({ url: new URL(String(input)), init: init ?? {} });
    const next = replies.length > 1 ? replies.shift()! : replies[0];
    if (next instanceof Error) throw next;
    return next;
  });
  return { fn: fn as unknown as typeof fetch, calls, mock: fn };
}

const context = (): LocationCallContext => ({
  signal: new AbortController().signal,
  lang: "ja"
});

const header = (call: Call, name: string): string | undefined =>
  (call.init.headers as Record<string, string>)[name];

async function failure(
  promise: Promise<unknown>
): Promise<LocationProviderError> {
  const error = await promise.then(
    () => {
      throw new Error("expected a rejection");
    },
    (e: unknown) => e
  );
  expect(isLocationProviderError(error)).toBe(true);
  return error as LocationProviderError;
}

let globalFetch: ReturnType<typeof vi.fn>;

beforeEach(() => {
  globalFetch = vi.fn(() => {
    throw new Error("globalThis.fetch must not be called");
  });
  vi.stubGlobal("fetch", globalFetch);
});

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe("createInoProvider: 形", () => {
  it("提供元の型の値（id・手段・時間切れ）を持ち、画面に出す名前は持たない", () => {
    const provider = createInoProvider({ apiKey: KEY });
    expect(provider.id).toBe("ino");
    expect(provider.name).toBeUndefined();
    expect(provider.timeoutMs).toBe(90000);
    expect(provider.routeModes).toEqual(["walk", "transit"]);
    expect(provider.attributions).toBeUndefined();
    for (const key of ["warm", "search", "route", "reverse"] as const)
      expect(typeof provider[key]).toBe("function");
    expect(INO_KEY_HEADER).toBe("X-Ino-Key");
    expect(INO_DEFAULT_ORIGIN).toMatch(/^https:\/\/[a-z0-9.-]+$/);
  });

  it("作るだけでは通信しない", () => {
    const { mock, fn } = fakeFetch(reply(200, {}));
    createInoProvider({ apiKey: KEY, fetch: fn });
    createInoProvider({ apiKey: KEY });
    expect(mock).not.toHaveBeenCalled();
    expect(globalFetch).not.toHaveBeenCalled();
  });
});

describe("createInoProvider: search", () => {
  const body = {
    query: "見本",
    results: [
      {
        name: "見本喫茶",
        group: "poi",
        detail: "見本県見本市本町 1-2",
        lat: 39.7,
        lon: 141.15,
        attribution: "© Sample Data",
        best: true,
        extra: {
          opening_hours: "Mo-Fr 09:00-17:00",
          phone: "000-000-0000",
          website: "https://example.org/"
        }
      },
      { name: "見本県見本市本町", group: "address", lat: 39.71, lon: 141.16 },
      { name: "種類なし", lat: 39.72, lon: 141.17 },
      { name: "座標なし", group: "poi" },
      { group: "poi", lat: 1, lon: 2 },
      "not an object"
    ]
  };

  it("GET /api/search に q・near（緯度,経度）・view（西,南,東,北）と X-Ino-Key を付ける", async () => {
    const { fn, calls } = fakeFetch(reply(200, body));
    const provider = createInoProvider({ apiKey: KEY, fetch: fn });
    const ctx = context();
    await provider.search!(
      {
        text: "見本 喫茶",
        near: [141.15, 39.7],
        view: [141, 39.5, 141.3, 39.9]
      },
      ctx
    );
    expect(calls).toHaveLength(1);
    const [call] = calls;
    expect(call.url.origin).toBe(INO_DEFAULT_ORIGIN);
    expect(call.url.pathname).toBe("/api/search");
    expect([...call.url.searchParams.keys()].sort()).toEqual([
      "near",
      "q",
      "view"
    ]);
    expect(call.url.searchParams.get("q")).toBe("見本 喫茶");
    expect(call.url.searchParams.get("near")).toBe("39.7,141.15");
    expect(call.url.searchParams.get("view")).toBe("141,39.5,141.3,39.9");
    expect(call.init.method).toBe("GET");
    expect(header(call, "X-Ino-Key")).toBe(KEY);
    expect(Object.keys(call.init.headers as object)).toEqual(["X-Ino-Key"]);
    expect(call.init.signal).toBe(ctx.signal);
    expect(call.init.body).toBeUndefined();
    // 鍵は URL に載せない
    expect(call.url.href).not.toContain(KEY);
    expect(globalFetch).not.toHaveBeenCalled();
  });

  it("near・view が無ければ付けない", async () => {
    const { fn, calls } = fakeFetch(reply(200, { results: [] }));
    await createInoProvider({ apiKey: KEY, fetch: fn }).search!(
      { text: "見本" },
      context()
    );
    expect([...calls[0].url.searchParams.keys()]).toEqual(["q"]);
  });

  it("結果を写す（lat・lon → lnglat: [経度, 緯度]、extra.opening_hours → openingHours）", async () => {
    const { fn } = fakeFetch(reply(200, body));
    const response = await createInoProvider({ apiKey: KEY, fetch: fn })
      .search!({ text: "見本" }, context());
    expect(response).toEqual({
      results: [
        {
          name: "見本喫茶",
          group: "poi",
          detail: "見本県見本市本町 1-2",
          lnglat: [141.15, 39.7],
          attribution: "© Sample Data",
          best: true,
          extra: {
            openingHours: "Mo-Fr 09:00-17:00",
            phone: "000-000-0000",
            website: "https://example.org/"
          }
        },
        { name: "見本県見本市本町", group: "address", lnglat: [141.16, 39.71] },
        { name: "種類なし", group: "other", lnglat: [141.17, 39.72] }
      ]
    });
  });

  it("結果の帰属表記: attributions（出どころごとの並び）があれば、そのまま使う（中身を分けない）", async () => {
    const { fn } = fakeFetch(
      reply(200, {
        results: [
          {
            name: "見本喫茶",
            lat: 39.7,
            lon: 141.15,
            attribution:
              "Sample Maps Foundation, example.org / Copyright 2024 Sample Labs, Inc.・© OpenStreetMap contributors",
            attributions: [
              "Sample Maps Foundation, example.org / Copyright 2024 Sample Labs, Inc.",
              "© OpenStreetMap contributors",
              "",
              7
            ]
          }
        ]
      })
    );
    const response = await createInoProvider({ apiKey: KEY, fetch: fn })
      .search!({ text: "見本" }, context());
    expect(response.results[0]).toEqual({
      name: "見本喫茶",
      group: "other",
      lnglat: [141.15, 39.7],
      attributions: [
        "Sample Maps Foundation, example.org / Copyright 2024 Sample Labs, Inc.",
        "© OpenStreetMap contributors"
      ]
    });
  });

  it("結果の帰属表記: attributions の無い応答（つないだ 1 本の文字列）は、区切りで分ける", async () => {
    const joined = [
      "Sample Maps Foundation, example.org・© OpenStreetMap contributors / Sample Places",
      "Sample Maps Foundation, example.org / Sample Places",
      "Sample Maps Foundation, example.org | © OpenStreetMap contributors",
      "© OpenStreetMap contributors"
    ];
    const { fn } = fakeFetch(
      reply(200, {
        results: joined.map((attribution, i) => ({
          name: `見本 ${i}`,
          lat: 39.7,
          lon: 141.15,
          attribution,
          // 空の並びは「無い」と同じ
          ...(i === 1 ? { attributions: [] } : {})
        }))
      })
    );
    const response = await createInoProvider({ apiKey: KEY, fetch: fn })
      .search!({ text: "見本" }, context());
    expect(response.results.map(r => r.attributions ?? r.attribution)).toEqual([
      [
        "Sample Maps Foundation, example.org",
        "© OpenStreetMap contributors",
        "Sample Places"
      ],
      ["Sample Maps Foundation, example.org", "Sample Places"],
      ["Sample Maps Foundation, example.org", "© OpenStreetMap contributors"],
      "© OpenStreetMap contributors"
    ]);
    // 何十件の結果に同じ出どころが付いていても、合わせると出どころごとに 1 つ
    expect(
      collectAttributions(response.results.map(r => resultAttributions(r)))
    ).toEqual([
      "Sample Maps Foundation, example.org",
      "© OpenStreetMap contributors",
      "Sample Places"
    ]);
  });

  it("splitAttribution: 括弧の中・タグと要素の中・URL の中の区切りでは分けない", () => {
    expect(
      splitAttribution(
        "Sample A (https://example.org/a/b | c) / Sample・B（見本・データ / 2024）"
      )
    ).toEqual([
      "Sample A (https://example.org/a/b | c)",
      "Sample",
      "B（見本・データ / 2024）"
    ]);
    expect(
      splitAttribution(
        '<a href="https://example.org/x|y">Sample / A</a> / https://example.com/a/b ｜ C'
      )
    ).toEqual([
      '<a href="https://example.org/x|y">Sample / A</a>',
      "https://example.com/a/b",
      "C"
    ]);
    expect(splitAttribution("  /  |  ・ ")).toEqual([]);
    expect(splitAttribution("Sample A/B")).toEqual(["Sample A/B"]);
  });

  it("results の無い応答は failed", async () => {
    const { fn } = fakeFetch(reply(200, { query: "x" }));
    const error = await failure(
      createInoProvider({ apiKey: KEY, fetch: fn }).search!(
        { text: "x" },
        context()
      )
    );
    expect(error.code).toBe("failed");
  });
});

describe("createInoProvider: route", () => {
  it("徒歩: GET /api/walk?from=緯度,経度&to=緯度,経度 → 1 件の経路（徒歩の区間 1 つ）", async () => {
    const { fn, calls } = fakeFetch(
      reply(200, {
        minutes: 12,
        km: 0.9,
        line: [
          [141.15, 39.7],
          [141.16, 39.71],
          [141.17, 39.72]
        ],
        steps: [
          { text: "北へ進む", km: 0.4, street: "見本通り" },
          { text: "右に曲がる" },
          { km: 1 }
        ]
      })
    );
    const out = await createInoProvider({ apiKey: KEY, fetch: fn }).route!(
      { from: [141.15, 39.7], to: [141.17, 39.72], mode: "walk" },
      context()
    );
    const [call] = calls;
    expect(call.url.pathname).toBe("/api/walk");
    expect([...call.url.searchParams.keys()].sort()).toEqual(["from", "to"]);
    expect(call.url.searchParams.get("from")).toBe("39.7,141.15");
    expect(call.url.searchParams.get("to")).toBe("39.72,141.17");
    expect(call.init.method).toBe("GET");
    expect(header(call, "X-Ino-Key")).toBe(KEY);
    expect(out).toEqual({
      routes: [
        {
          minutes: 12,
          km: 0.9,
          legs: [
            {
              mode: "walk",
              line: [
                [141.15, 39.7],
                [141.16, 39.71],
                [141.17, 39.72]
              ]
            }
          ],
          steps: [{ text: "北へ進む" }, { text: "右に曲がる" }]
        }
      ],
      attributions: ["© OpenStreetMap contributors"]
    });
  });

  it("乗り換え: GET /api/transit?from=&to=&time= → itineraries を routes に、手段を walk・bus・rail・other に寄せる", async () => {
    const line = [
      [141.15, 39.7],
      [141.2, 39.75]
    ];
    const { fn, calls } = fakeFetch(
      reply(200, {
        itineraries: [
          {
            start: "2027-02-01T09:05:00+09:00",
            end: "2027-02-01T09:40:00+09:00",
            minutes: 35,
            transfers: 1,
            legs: [
              {
                mode: "WALK",
                route: "",
                from: "出発地",
                to: "見本駅前",
                line,
                minutes: 5
              },
              {
                mode: "BUS",
                route: "見本 1 系統",
                from: "見本駅前",
                to: "見本公園",
                line,
                minutes: 10
              },
              {
                mode: "SUBWAY",
                route: "見本線",
                from: "見本公園",
                to: "見本城",
                line
              },
              { mode: "REGIONAL_RAIL", route: "見本本線", line },
              { mode: "TRAM", line },
              { mode: "FERRY", route: "見本航路", line },
              "not an object"
            ]
          },
          { start: "x" }
        ],
        direct: []
      })
    );
    const out = await createInoProvider({ apiKey: KEY, fetch: fn }).route!(
      {
        from: [141.15, 39.7],
        to: [141.2, 39.75],
        mode: "transit",
        departAt: "2027-02-01T09:00:00+09:00"
      },
      context()
    );
    const [call] = calls;
    expect(call.url.pathname).toBe("/api/transit");
    expect([...call.url.searchParams.keys()].sort()).toEqual([
      "from",
      "time",
      "to"
    ]);
    expect(call.url.searchParams.get("from")).toBe("39.7,141.15");
    expect(call.url.searchParams.get("to")).toBe("39.75,141.2");
    expect(call.url.searchParams.get("time")).toBe("2027-02-01T09:00:00+09:00");
    expect(out.routes).toHaveLength(1);
    const [route] = out.routes;
    expect(route.start).toBe("2027-02-01T09:05:00+09:00");
    expect(route.end).toBe("2027-02-01T09:40:00+09:00");
    expect(route.minutes).toBe(35);
    expect(route.legs.map(l => l.mode)).toEqual([
      "walk",
      "bus",
      "rail",
      "rail",
      "rail",
      "other"
    ]);
    expect(route.legs[0]).toEqual({
      mode: "walk",
      line,
      from: "出発地",
      to: "見本駅前",
      minutes: 5
    });
    expect(route.legs[1]).toEqual({
      mode: "bus",
      label: "見本 1 系統",
      line,
      from: "見本駅前",
      to: "見本公園",
      minutes: 10
    });
    expect(out.attributions).toEqual(["© OpenStreetMap contributors"]);
  });

  it("乗り換え: departAt が無ければ今の時刻（ISO 8601）を time に付ける", async () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2027-02-01T00:00:00Z"));
    const { fn, calls } = fakeFetch(reply(200, { itineraries: [] }));
    const out = await createInoProvider({ apiKey: KEY, fetch: fn }).route!(
      { from: [1, 2], to: [3, 4], mode: "transit" },
      context()
    );
    expect(calls[0].url.searchParams.get("time")).toBe(
      "2027-02-01T00:00:00.000Z"
    );
    expect(out.routes).toEqual([]);
  });

  it("乗り換え: 直行の案（direct[]）も routes に入れる（乗り換えの案の後。線は [経度, 緯度] のまま）", async () => {
    // 線は [[経度, 緯度], …]（並べ替えない）。口へ送る点は「緯度,経度」
    const transitLine = [
      [141.15, 39.7],
      [141.2, 39.75]
    ];
    const directLine = [
      [141.15, 39.7],
      [141.18, 39.72],
      [141.2, 39.75]
    ];
    const { fn, calls } = fakeFetch(
      reply(200, {
        itineraries: [
          { minutes: 20, legs: [{ mode: "BUS", line: transitLine }] }
        ],
        direct: [
          {
            minutes: 48,
            km: 3.6,
            legs: [
              { mode: "WALK", from: "出発地", to: "目的地", line: directLine }
            ]
          },
          "not an object"
        ]
      })
    );
    const out = await createInoProvider({ apiKey: KEY, fetch: fn }).route!(
      { from: [141.15, 39.7], to: [141.2, 39.75], mode: "transit" },
      context()
    );
    expect(calls[0].url.searchParams.get("from")).toBe("39.7,141.15");
    expect(out.routes).toHaveLength(2);
    expect(out.routes[0].legs[0]).toEqual({ mode: "bus", line: transitLine });
    expect(out.routes[1]).toEqual({
      minutes: 48,
      km: 3.6,
      legs: [{ mode: "walk", from: "出発地", to: "目的地", line: directLine }]
    });
  });

  it("乗り換え: 乗り換えの案が無く直行の案だけの応答も受ける。どちらも無ければ形の違う応答", async () => {
    const only = fakeFetch(
      reply(200, {
        direct: [
          {
            legs: [
              {
                mode: "WALK",
                line: [
                  [1, 2],
                  [3, 4]
                ]
              }
            ]
          }
        ]
      })
    );
    const out = await createInoProvider({ apiKey: KEY, fetch: only.fn }).route!(
      { from: [1, 2], to: [3, 4], mode: "transit" },
      context()
    );
    expect(out.routes).toHaveLength(1);
    const none = fakeFetch(reply(200, { something: "else" }));
    await expect(
      createInoProvider({ apiKey: KEY, fetch: none.fn }).route!(
        { from: [1, 2], to: [3, 4], mode: "transit" },
        context()
      )
    ).rejects.toMatchObject({ code: "failed" });
  });

  it("徒歩: 線は [経度, 緯度] のまま写す（口へ送る点だけ「緯度,経度」）", async () => {
    const { fn, calls } = fakeFetch(
      reply(200, {
        minutes: 3,
        km: 0.2,
        line: [
          [139.542788, 36.24529],
          [139.5431, 36.2456]
        ]
      })
    );
    const out = await createInoProvider({ apiKey: KEY, fetch: fn }).route!(
      { from: [139.542788, 36.24529], to: [139.5431, 36.2456], mode: "walk" },
      context()
    );
    expect(calls[0].url.searchParams.get("from")).toBe("36.24529,139.542788");
    expect(calls[0].url.searchParams.get("to")).toBe("36.2456,139.5431");
    expect(out.routes[0].legs[0].line).toEqual([
      [139.542788, 36.24529],
      [139.5431, 36.2456]
    ]);
  });
});

describe("createInoProvider: reverse・warm", () => {
  it("reverse: GET /api/reverse?lat=&lon= → pref・city・chome をつないだ label と parts", async () => {
    const { fn, calls } = fakeFetch(
      reply(200, {
        pref: "見本県",
        city: "見本市",
        chome: "本町一丁目",
        edge: 12
      })
    );
    const out = await createInoProvider({ apiKey: KEY, fetch: fn }).reverse!(
      [141.15, 39.7],
      context()
    );
    const [call] = calls;
    expect(call.url.pathname).toBe("/api/reverse");
    expect(call.url.searchParams.get("lat")).toBe("39.7");
    expect(call.url.searchParams.get("lon")).toBe("141.15");
    expect(header(call, "X-Ino-Key")).toBe(KEY);
    expect(out).toEqual({
      label: "見本県見本市本町一丁目",
      parts: { pref: "見本県", city: "見本市", chome: "本町一丁目" }
    });
  });

  it("reverse: 部品が 1 つも無ければ null", async () => {
    const { fn } = fakeFetch(reply(200, { edge: 3 }));
    expect(
      await createInoProvider({ apiKey: KEY, fetch: fn }).reverse!(
        [1, 2],
        context()
      )
    ).toBeNull();
  });

  it("warm: POST /api/warm に X-Ino-Key を付け、応答を ready か warming に写す", async () => {
    const { fn, calls } = fakeFetch(
      reply(202, { a: { state: "warm" }, b: { state: "warm" } }),
      reply(202, { a: { state: "warm" }, b: { state: "starting" } }),
      reply(202, {})
    );
    const provider = createInoProvider({ apiKey: KEY, fetch: fn });
    expect(await provider.warm!(context())).toBe("ready");
    expect(await provider.warm!(context())).toBe("warming");
    expect(await provider.warm!(context())).toBe("warming");
    const [call] = calls;
    expect(call.url.pathname).toBe("/api/warm");
    expect(call.init.method).toBe("POST");
    expect(header(call, "X-Ino-Key")).toBe(KEY);
    expect(call.init.body).toBeUndefined();
    // 起こしには、検索の語も座標も付かない
    for (const key of ["q", "near", "view", "from", "to", "lat", "lon"])
      expect(call.url.searchParams.has(key)).toBe(false);
  });
});

describe("createInoProvider: origin と fetch の差し替え", () => {
  it("origin を差し替えられる（末尾の / は落とす）", async () => {
    const { fn, calls } = fakeFetch(reply(200, { results: [] }));
    await createInoProvider({
      apiKey: KEY,
      origin: "http://localhost:8787/",
      fetch: fn
    }).search!({ text: "x" }, context());
    expect(
      calls[0].url.href.startsWith("http://localhost:8787/api/search?")
    ).toBe(true);
  });

  it("http(s) の絶対 URL でない origin は、警告して既定に戻す", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    for (const origin of [
      "javascript:alert(1)",
      "/relative",
      "ftp://example.org"
    ]) {
      const { fn, calls } = fakeFetch(reply(200, { results: [] }));
      await createInoProvider({ apiKey: KEY, origin, fetch: fn }).search!(
        { text: "x" },
        context()
      );
      expect(calls[0].url.origin).toBe(INO_DEFAULT_ORIGIN);
    }
    expect(warn).toHaveBeenCalledTimes(3);
    // 警告に鍵を出さない
    expect(JSON.stringify(warn.mock.calls)).not.toContain(KEY);
  });

  it("fetch を渡さなければ、呼ばれたときの globalThis.fetch を使う（関数として呼ぶ）", async () => {
    const seen: unknown[] = [];
    vi.stubGlobal("fetch", function (this: unknown, input: unknown) {
      seen.push([this, String(input)]);
      return Promise.resolve(reply(200, { results: [] }));
    });
    await createInoProvider({ apiKey: KEY }).search!({ text: "x" }, context());
    expect(seen).toHaveLength(1);
    expect((seen[0] as unknown[])[0]).toBeUndefined();
  });

  it("渡した fetch は、options のメソッドとしてではなく関数として呼ぶ", async () => {
    const receivers: unknown[] = [];
    const options = {
      apiKey: KEY,
      fetch: function (this: unknown) {
        receivers.push(this);
        return Promise.resolve(reply(200, { results: [] }));
      } as unknown as typeof fetch
    };
    await createInoProvider(options).search!({ text: "x" }, context());
    expect(receivers).toEqual([undefined]);
  });

  it("鍵が空なら、通信せずに unauthorized", async () => {
    const { fn, mock } = fakeFetch(reply(200, { results: [] }));
    const error = await failure(
      createInoProvider({ apiKey: "", fetch: fn }).search!(
        { text: "x" },
        context()
      )
    );
    expect(error.code).toBe("unauthorized");
    expect(mock).not.toHaveBeenCalled();
  });
});

describe("createInoProvider: 失敗の写し方（本文は { error, reason }）", () => {
  const search = (fn: typeof fetch) =>
    createInoProvider({ apiKey: KEY, fetch: fn }).search!(
      { text: "x" },
      context()
    );

  it("401 → unauthorized、403 → forbidden（message は本文の error）", async () => {
    const e401 = await failure(
      search(fakeFetch(reply(401, { error: "bad key", reason: "key" })).fn)
    );
    expect(e401.code).toBe("unauthorized");
    expect(e401.message).toBe("bad key");
    expect(e401.reason).toBeUndefined();
    const e403 = await failure(
      search(fakeFetch(reply(403, { error: "bad site", reason: "referer" })).fn)
    );
    expect(e403.code).toBe("forbidden");
    expect(e403.message).toBe("bad site");
  });

  it("429 → rate-limited。reason の daily_limit・monthly_limit を内訳に写す", async () => {
    const daily = await failure(
      search(fakeFetch(reply(429, { error: "over", reason: "daily_limit" })).fn)
    );
    expect(daily.code).toBe("rate-limited");
    expect(daily.reason).toBe("daily-limit");
    expect(daily.retryAfterSec).toBeUndefined();
    const monthly = await failure(
      search(
        fakeFetch(reply(429, { error: "over", reason: "monthly_limit" })).fn
      )
    );
    expect(monthly.reason).toBe("monthly-limit");
    const unknown = await failure(
      search(fakeFetch(reply(429, { error: "over", reason: "else" })).fn)
    );
    expect(unknown.code).toBe("rate-limited");
    expect(unknown.reason).toBeUndefined();
    const bare = await failure(search(fakeFetch(reply(429, undefined)).fn));
    expect(bare.code).toBe("rate-limited");
  });

  it("429 の Retry-After（秒数・日時）を待ち秒数にする", async () => {
    const sec = await failure(
      search(
        fakeFetch(
          reply(
            429,
            { error: "over", reason: "daily_limit" },
            { "Retry-After": "120" }
          )
        ).fn
      )
    );
    expect(sec.retryAfterSec).toBe(120);
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2027-02-01T00:00:00Z"));
    const date = await failure(
      search(
        fakeFetch(
          reply(
            429,
            { error: "over" },
            { "Retry-After": "Mon, 01 Feb 2027 00:01:30 GMT" }
          )
        ).fn
      )
    );
    expect(date.retryAfterSec).toBe(90);
    const bad = await failure(
      search(fakeFetch(reply(429, {}, { "Retry-After": "soon" })).fn)
    );
    expect(bad.retryAfterSec).toBeUndefined();
  });

  it("fetch の TypeError → unreachable、ほかの例外 → failed", async () => {
    const unreachable = await failure(
      search(fakeFetch(new TypeError("Failed to fetch")).fn)
    );
    expect(unreachable.code).toBe("unreachable");
    const other = await failure(search(fakeFetch(new RangeError("odd")).fn));
    expect(other.code).toBe("failed");
  });

  it("5xx・ほかの 4xx・本文の { error }・JSON でない本文 → failed", async () => {
    const e502 = await failure(
      search(fakeFetch(reply(502, { error: "temporary" })).fn)
    );
    expect(e502.code).toBe("failed");
    expect(e502.message).toBe("temporary");
    expect(e502.reason).toBeUndefined();
    const e500 = await failure(search(fakeFetch(reply(500, undefined)).fn));
    expect(e500.code).toBe("failed");
    expect(e500.message).toBe("HTTP 500");
    expect((await failure(search(fakeFetch(reply(404, {})).fn))).code).toBe(
      "failed"
    );
    const inBody = await failure(
      search(fakeFetch(reply(200, { error: "engine failed" })).fn)
    );
    expect(inBody.code).toBe("failed");
    expect(inBody.message).toBe("engine failed");
    expect(
      (await failure(search(fakeFetch(reply(200, undefined)).fn))).code
    ).toBe("failed");
  });

  it("失敗の message に鍵を入れない", async () => {
    for (const r of [
      reply(401, { error: "bad key", reason: "key" }),
      reply(500, undefined),
      new TypeError("Failed to fetch")
    ]) {
      const error = await failure(search(fakeFetch(r).fn));
      expect(error.message).not.toContain(KEY);
    }
  });

  it("経路・逆ジオコーディング・起こしの失敗も同じ写し方", async () => {
    const provider = (fn: typeof fetch) =>
      createInoProvider({ apiKey: KEY, fetch: fn });
    const denied = () =>
      fakeFetch(reply(403, { error: "no", reason: "referer" })).fn;
    expect(
      (
        await failure(
          provider(denied()).route!(
            { from: [1, 2], to: [3, 4], mode: "walk" },
            context()
          )
        )
      ).code
    ).toBe("forbidden");
    expect(
      (
        await failure(
          provider(denied()).route!(
            { from: [1, 2], to: [3, 4], mode: "transit" },
            context()
          )
        )
      ).code
    ).toBe("forbidden");
    expect(
      (await failure(provider(denied()).reverse!([1, 2], context()))).code
    ).toBe("forbidden");
    expect((await failure(provider(denied()).warm!(context()))).code).toBe(
      "forbidden"
    );
  });
});

describe("createInoProvider: セッションと合わせた動き（時間切れ・取り消し・止める）", () => {
  /** signal が中止されるまで決着しない偽の fetch（中止されたら signal.reason で拒否する）。 */
  function hangingFetch() {
    const signals: AbortSignal[] = [];
    const fn = vi.fn(
      (_input: unknown, init?: RequestInit) =>
        new Promise<Response>((_resolve, reject) => {
          const signal = init!.signal!;
          signals.push(signal);
          signal.addEventListener("abort", () => reject(signal.reason));
        })
    );
    return { fn: fn as unknown as typeof fetch, signals, mock: fn };
  }

  it("応答が来ないまま 90 秒たつと timeout（unreachable や failed に化けない）", async () => {
    vi.useFakeTimers();
    const { fn, signals } = hangingFetch();
    const session = createLocationSession([
      createInoProvider({ apiKey: KEY, fetch: fn })
    ]);
    const pending = session.search({ text: "x" });
    await vi.advanceTimersByTimeAsync(89999);
    expect(signals[0].aborted).toBe(false);
    await vi.advanceTimersByTimeAsync(1);
    expect(signals[0].aborted).toBe(true);
    const [part] = await pending;
    expect(part.ok === false && part.error.code).toBe("timeout");
    expect(session.disabled.size).toBe(0);
  });

  it("新しい検索で前の要求を取り消す（前の検索は失敗を返さない）", async () => {
    const { fn, signals } = hangingFetch();
    const session = createLocationSession([
      createInoProvider({ apiKey: KEY, fetch: fn })
    ]);
    const first = session.search({ text: "一" });
    const second = session.search({ text: "二" });
    expect(signals[0].aborted).toBe(true);
    expect(await first).toEqual([]);
    session.cancel();
    expect(await second).toEqual([]);
  });

  it("中止された fetch の拒否は、提供元が unreachable に写さずそのまま渡す", async () => {
    const controller = new AbortController();
    const { fn } = hangingFetch();
    const pending = createInoProvider({ apiKey: KEY, fetch: fn }).search!(
      { text: "x" },
      { signal: controller.signal, lang: "ja" }
    );
    const abort = Object.assign(new TypeError("aborted"), {
      name: "TypeError"
    });
    controller.abort(abort);
    await expect(pending).rejects.toBe(abort);
  });

  it("401 を返したら止め、2 回目の検索では要求を出さない。起こしは 1 回だけ", async () => {
    const { fn, mock, calls } = fakeFetch(
      reply(202, { a: { state: "starting" } }),
      reply(401, { error: "bad key", reason: "key" })
    );
    const session = createLocationSession([
      createInoProvider({ apiKey: KEY, fetch: fn })
    ]);
    expect([...(await session.warm())]).toEqual([["ino", "warming"]]);
    await session.warm();
    expect(mock).toHaveBeenCalledTimes(1);
    const [part] = await session.search({ text: "x" });
    expect(part.ok === false && part.error.code).toBe("unauthorized");
    expect(session.disabled.get("ino")).toBe("unauthorized");
    await session.search({ text: "y" });
    expect(mock).toHaveBeenCalledTimes(2);
    expect(calls.map(c => c.url.pathname)).toEqual([
      "/api/warm",
      "/api/search"
    ]);
    expect(globalFetch).not.toHaveBeenCalled();
  });

  it("429 の内訳と待ち秒数は、セッションを通しても保たれる（止めないが、待ち秒数の間は呼ばない）", async () => {
    const { fn, mock } = fakeFetch(
      reply(
        429,
        { error: "over", reason: "daily_limit" },
        { "Retry-After": "60" }
      )
    );
    const session = createLocationSession([
      createInoProvider({ apiKey: KEY, fetch: fn })
    ]);
    const [part] = await session.search({ text: "x" });
    expect(part.ok).toBe(false);
    if (!part.ok) {
      expect(part.error.code).toBe("rate-limited");
      expect(part.error.reason).toBe("daily-limit");
      expect(part.error.retryAfterSec).toBe(60);
    }
    expect(session.disabled.size).toBe(0);
    // 知らされた待ち秒数（60 秒）の間は、口を呼ばない。過ぎたら、また呼ぶ
    const began = Date.now();
    const now = vi.spyOn(Date, "now");
    try {
      now.mockReturnValue(began + 30000);
      const [waiting] = await session.search({ text: "x" });
      expect(mock).toHaveBeenCalledTimes(1);
      expect(waiting.ok === false && waiting.error.code).toBe("rate-limited");
      expect(waiting.ok === false && waiting.error.reason).toBe("daily-limit");
      now.mockReturnValue(began + 61000);
      await session.search({ text: "x" });
      expect(mock).toHaveBeenCalledTimes(2);
    } finally {
      now.mockRestore();
    }
  });
});
