// @vitest-environment node
//
// `@maplat/ui/headless` の検索・経路の提供元（location provider）の単体テスト。提供元はすべて偽物。
//   - LocationProviderError・isLocationProviderError（instanceof に頼らない見分け）
//   - createLocationSession: 起こしは提供元ごとに 1 回・前の検索の取り消し・時間切れ（偽のタイマー）・
//     1 つの失敗でほかを止めない・401／403 の提供元を以後呼ばない・429 の内訳と待ち秒数・
//     オフライン（navigator.onLine === false）で呼ばない
//   - 表示用の純関数: groupSearchResults・collectAttributions・viewBounds・routeLegStroke
import { describe, it, expect, afterEach, vi } from "vitest";
import {
  LocationProviderError,
  LOCATION_ERROR_CODES,
  LOCATION_DEFAULT_TIMEOUT_MS,
  LOCATION_GROUP_IDS,
  isLocationProviderError,
  isLocationAbortError,
  createLocationSession,
  groupSearchResults,
  collectAttributions,
  resultAttributions,
  viewBounds,
  routeLegStroke,
  ROUTE_CASING_STROKE,
  type LocationCallContext,
  type LocationSearchPart,
  type LocationSearchResponse,
  type LocationSearchResult,
  type MaplatLocationProvider
} from "../src/headless";

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

const result = (
  name: string,
  group = "poi",
  extra: Partial<LocationSearchResult> = {}
): LocationSearchResult => ({ name, group, lnglat: [141.15, 39.7], ...extra });

/** signal が中止されるまで決着しない Promise（中止されたら signal.reason で拒否する。fetch と同じ動き）。 */
function hang<T>(context: LocationCallContext): Promise<T> {
  return new Promise<T>((_resolve, reject) => {
    context.signal.addEventListener("abort", () =>
      reject(context.signal.reason)
    );
  });
}

describe("LocationProviderError", () => {
  it("name・code・待ち秒数・内訳を持つ", () => {
    const e = new LocationProviderError("rate-limited", "over", {
      retryAfterSec: 30,
      reason: "daily-limit"
    });
    expect(e).toBeInstanceOf(Error);
    expect(e.name).toBe("LocationProviderError");
    expect(e.code).toBe("rate-limited");
    expect(e.message).toBe("over");
    expect(e.retryAfterSec).toBe(30);
    expect(e.reason).toBe("daily-limit");
    expect(new LocationProviderError("failed").message).toBe("failed");
  });

  it("形の合わない待ち秒数・内訳は持たない", () => {
    const e = new LocationProviderError("rate-limited", undefined, {
      retryAfterSec: -1,
      reason: "something-else" as never
    });
    expect(e.retryAfterSec).toBeUndefined();
    expect(e.reason).toBeUndefined();
    expect(
      new LocationProviderError("rate-limited", "", { retryAfterSec: NaN })
        .retryAfterSec
    ).toBeUndefined();
  });

  it("isLocationProviderError は名前と code で見分ける（別の束で作られた失敗も通す）", () => {
    expect(isLocationProviderError(new LocationProviderError("timeout"))).toBe(
      true
    );
    const foreign = Object.assign(new Error("x"), {
      name: "LocationProviderError",
      code: "forbidden"
    });
    expect(foreign instanceof LocationProviderError).toBe(false);
    expect(isLocationProviderError(foreign)).toBe(true);
    expect(
      isLocationProviderError({ name: "LocationProviderError", code: "nope" })
    ).toBe(false);
    expect(isLocationProviderError(new Error("failed"))).toBe(false);
    expect(isLocationProviderError(null)).toBe(false);
    expect(LOCATION_ERROR_CODES).toEqual([
      "unauthorized",
      "forbidden",
      "rate-limited",
      "unreachable",
      "timeout",
      "failed"
    ]);
  });
});

describe("createLocationSession: 提供元の受け付け", () => {
  it("id の形が違う・重なった提供元は 1 回警告して読み飛ばす（先に書かれた方が残る）", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    const first = { id: "geo", name: "first" };
    const session = createLocationSession([
      first,
      { id: "Bad_ID" },
      { id: "geo", name: "second" },
      { id: "b-2" },
      {} as MaplatLocationProvider
    ]);
    expect(session.providers.map(p => p.id)).toEqual(["geo", "b-2"]);
    expect(session.providers[0]).toBe(first);
    expect(warn).toHaveBeenCalledTimes(3);
    expect(createLocationSession(null).providers).toEqual([]);
  });

  it("作るだけでは提供元を呼ばない", () => {
    const provider = {
      id: "geo",
      warm: vi.fn(),
      search: vi.fn(),
      route: vi.fn(),
      reverse: vi.fn()
    };
    createLocationSession([provider]);
    for (const fn of [
      provider.warm,
      provider.search,
      provider.route,
      provider.reverse
    ])
      expect(fn).not.toHaveBeenCalled();
  });
});

describe("createLocationSession: warm", () => {
  it("提供元ごとに 1 回だけ呼び、結果を id → 状態の Map で返す（2 回目は同じ結果・呼ばない）", async () => {
    const a = { id: "a", warm: vi.fn(async () => "warming" as const) };
    const b = { id: "b", warm: vi.fn(async () => "ready" as const) };
    const c = { id: "c", warm: vi.fn(async () => undefined) };
    const none = { id: "none", search: vi.fn() };
    const session = createLocationSession([a, b, c, none], {
      lang: () => "ja"
    });
    const [first, again] = await Promise.all([session.warm(), session.warm()]);
    expect([...first]).toEqual([
      ["a", "warming"],
      ["b", "ready"],
      ["c", "ready"]
    ]);
    expect([...again]).toEqual([...first]);
    expect([...(await session.warm())]).toEqual([...first]);
    for (const p of [a, b, c]) expect(p.warm).toHaveBeenCalledTimes(1);
    const context = a.warm.mock.calls[0] as unknown as [LocationCallContext];
    expect(context[0].lang).toBe("ja");
    expect(context[0].signal.aborted).toBe(false);
  });

  it("失敗は握りつぶして Map に載せない（投げない・呼び直さない）", async () => {
    const bad = {
      id: "bad",
      warm: vi.fn(async () => {
        throw new Error("boom");
      })
    };
    const sync = {
      id: "sync",
      warm: vi.fn(() => {
        throw new Error("sync boom");
      })
    };
    const session = createLocationSession([
      bad,
      sync as unknown as MaplatLocationProvider
    ]);
    expect([...(await session.warm())]).toEqual([]);
    expect([...(await session.warm())]).toEqual([]);
    expect(bad.warm).toHaveBeenCalledTimes(1);
    expect(sync.warm).toHaveBeenCalledTimes(1);
  });

  it("起こしが 401 を返した提供元は止める（検索でも呼ばない）", async () => {
    const provider = {
      id: "a",
      warm: vi.fn(async () => {
        throw new LocationProviderError("unauthorized");
      }),
      search: vi.fn(async () => ({ results: [] }))
    };
    const session = createLocationSession([provider]);
    await session.warm();
    expect(session.disabled.get("a")).toBe("unauthorized");
    const parts = await session.search({ text: "x" });
    expect(provider.search).not.toHaveBeenCalled();
    expect(parts).toHaveLength(1);
    expect(parts[0].ok === false && parts[0].error.code).toBe("unauthorized");
  });

  it("cancel() は起こしを取り消さない（起こしは 1 回だけなので、最後まで待つ）", async () => {
    let release!: (state: "ready") => void;
    let seen!: LocationCallContext;
    const provider = {
      id: "a",
      warm: vi.fn(
        (context: LocationCallContext) =>
          new Promise<"ready">(resolve => {
            seen = context;
            release = resolve;
          })
      )
    };
    const session = createLocationSession([provider]);
    const warming = session.warm();
    session.cancel();
    expect(seen.signal.aborted).toBe(false);
    release("ready");
    expect([...(await warming)]).toEqual([["a", "ready"]]);
  });
});

describe("createLocationSession: search", () => {
  it("search を持つ提供元を並べて呼び、提供元の順で返す。1 つの失敗でほかを止めない", async () => {
    const ok: LocationSearchResponse = {
      results: [result("見本駅", "landmark")],
      attributions: ["© Sample"]
    };
    const a = { id: "a", search: vi.fn(async () => ok) };
    const b = {
      id: "b",
      search: vi.fn(async () => {
        throw new LocationProviderError("rate-limited", "over", {
          retryAfterSec: 12,
          reason: "monthly-limit"
        });
      })
    };
    const c = {
      id: "c",
      search: vi.fn(async () => {
        throw new TypeError("not a provider error");
      })
    };
    const routeOnly = { id: "r", route: vi.fn() };
    const session = createLocationSession([a, b, c, routeOnly], {
      lang: () => "en"
    });
    const seen: LocationSearchPart[] = [];
    const parts = await session.search(
      { text: "  見本  ", near: [141.15, 39.7], view: [141, 39, 142, 40] },
      part => seen.push(part)
    );
    expect(parts.map(p => p.providerId)).toEqual(["a", "b", "c"]);
    expect(parts[0]).toEqual({ providerId: "a", ok: true, response: ok });
    const pb = parts[1];
    expect(pb.ok).toBe(false);
    if (!pb.ok) {
      expect(pb.error.code).toBe("rate-limited");
      expect(pb.error.retryAfterSec).toBe(12);
      expect(pb.error.reason).toBe("monthly-limit");
    }
    const pc = parts[2];
    expect(pc.ok === false && pc.error.code).toBe("failed");
    expect(seen).toHaveLength(3);
    // 入力は前後の空白を除いて渡る
    expect(a.search.mock.calls[0][0 as never]).toEqual({
      text: "見本",
      near: [141.15, 39.7],
      view: [141, 39, 142, 40]
    });
    const context = (
      a.search.mock.calls[0] as unknown as [unknown, LocationCallContext]
    )[1];
    expect(context.lang).toBe("en");
    // 429 では止めない（disabled に入れない）。待ち秒数を知らされたので、その間は提供元を呼ばず、
    // 残りの秒数を持つ rate-limited を返す。過ぎたら、また呼ぶ
    expect(session.disabled.size).toBe(0);
    const began = Date.now();
    const now = vi.spyOn(Date, "now");
    try {
      now.mockReturnValue(began + 5000);
      const again = await session.search({ text: "見本" });
      expect(b.search).toHaveBeenCalledTimes(1);
      expect(a.search).toHaveBeenCalledTimes(2);
      const waiting = again[1];
      expect(waiting.ok).toBe(false);
      if (!waiting.ok) {
        expect(waiting.error.code).toBe("rate-limited");
        expect(waiting.error.reason).toBe("monthly-limit");
        expect(waiting.error.retryAfterSec).toBeGreaterThan(0);
        expect(waiting.error.retryAfterSec).toBeLessThanOrEqual(7);
      }
      now.mockReturnValue(began + 13000);
      await session.search({ text: "見本" });
      expect(b.search).toHaveBeenCalledTimes(2);
    } finally {
      now.mockRestore();
    }
  });

  it("待ち秒数を知らされない 429 は、次の検索でまた呼ぶ", async () => {
    const limited = {
      id: "limited",
      search: vi.fn(async () => {
        throw new LocationProviderError("rate-limited");
      })
    };
    const session = createLocationSession([limited]);
    await session.search({ text: "見本" });
    await session.search({ text: "見本" });
    expect(limited.search).toHaveBeenCalledTimes(2);
  });

  it("空の入力では提供元を呼ばない", async () => {
    const a = { id: "a", search: vi.fn(async () => ({ results: [] })) };
    const session = createLocationSession([a]);
    expect(await session.search({ text: "   " })).toEqual([]);
    expect(a.search).not.toHaveBeenCalled();
  });

  it("別の束で作られた失敗（名前と code だけが合う）も、種類・待ち秒数・内訳を保つ", async () => {
    const a = {
      id: "a",
      search: vi.fn(async () => {
        throw Object.assign(new Error("limit"), {
          name: "LocationProviderError",
          code: "rate-limited",
          retryAfterSec: 5,
          reason: "daily-limit"
        });
      })
    };
    const [part] = await createLocationSession([a]).search({ text: "x" });
    expect(part.ok).toBe(false);
    if (!part.ok) {
      expect(part.error).toBeInstanceOf(LocationProviderError);
      expect(part.error.code).toBe("rate-limited");
      expect(part.error.retryAfterSec).toBe(5);
      expect(part.error.reason).toBe("daily-limit");
      expect(part.error.message).toBe("limit");
    }
  });

  it("形の違う応答は failed。形の合わない結果は捨てる", async () => {
    const a = { id: "a", search: vi.fn(async () => ({}) as never) };
    const b = {
      id: "b",
      search: vi.fn(
        async () =>
          ({
            results: [
              result("良い"),
              { name: "座標なし", group: "poi" },
              { name: 3, group: "poi", lnglat: [1, 2] },
              { name: "NaN", group: "poi", lnglat: [NaN, 2] },
              null
            ]
          }) as never
      )
    };
    const parts = await createLocationSession([a, b]).search({ text: "x" });
    expect(parts[0].ok === false && parts[0].error.code).toBe("failed");
    expect(parts[1].ok && parts[1].response.results.map(r => r.name)).toEqual([
      "良い"
    ]);
  });

  it("新しい検索は前の検索を取り消す（signal が中止される・前の検索は失敗を返さない）", async () => {
    const contexts: LocationCallContext[] = [];
    let n = 0;
    const a = {
      id: "a",
      search: vi.fn((_q: unknown, context: LocationCallContext) => {
        contexts.push(context);
        return ++n === 1
          ? hang<LocationSearchResponse>(context)
          : Promise.resolve({ results: [result("二回目")] });
      })
    };
    const session = createLocationSession([a]);
    const seen: LocationSearchPart[] = [];
    const first = session.search({ text: "一" }, p => seen.push(p));
    expect(contexts[0].signal.aborted).toBe(false);
    const second = session.search({ text: "二" });
    expect(contexts[0].signal.aborted).toBe(true);
    expect(contexts[0].signal.reason).toBe("cancel");
    // 取り消された検索は、その提供元のぶんを返さない（失敗にもしない）
    expect(await first).toEqual([]);
    expect(seen).toEqual([]);
    const parts = await second;
    expect(parts[0].ok && parts[0].response.results[0].name).toBe("二回目");
    expect(contexts[1].signal.aborted).toBe(false);
  });

  it("cancel() は進行中の検索を取り消す", async () => {
    let seen!: LocationCallContext;
    const a = {
      id: "a",
      search: vi.fn((_q: unknown, context: LocationCallContext) => {
        seen = context;
        return hang<LocationSearchResponse>(context);
      })
    };
    const session = createLocationSession([a]);
    const pending = session.search({ text: "x" });
    session.cancel();
    expect(seen.signal.aborted).toBe(true);
    expect(await pending).toEqual([]);
  });

  it("時間切れ（提供元の timeoutMs。無ければ既定 30 秒）は timeout の失敗を返す。取り消しとは別に決める", async () => {
    vi.useFakeTimers();
    const contexts: Record<string, LocationCallContext> = {};
    const make = (id: string, timeoutMs?: number) => ({
      id,
      timeoutMs,
      search: vi.fn((_q: unknown, context: LocationCallContext) => {
        contexts[id] = context;
        return hang<LocationSearchResponse>(context);
      })
    });
    const session = createLocationSession([
      make("default"),
      make("long", 90000)
    ]);
    const seen: LocationSearchPart[] = [];
    const pending = session.search({ text: "x" }, p => seen.push(p));
    expect(LOCATION_DEFAULT_TIMEOUT_MS).toBe(30000);
    await vi.advanceTimersByTimeAsync(29999);
    expect(seen).toEqual([]);
    await vi.advanceTimersByTimeAsync(1);
    expect(seen.map(p => p.providerId)).toEqual(["default"]);
    expect(seen[0].ok === false && seen[0].error.code).toBe("timeout");
    expect(contexts.default.signal.aborted).toBe(true);
    expect(contexts.default.signal.reason).toBe("timeout");
    expect(contexts.long.signal.aborted).toBe(false);
    await vi.advanceTimersByTimeAsync(60000);
    const parts = await pending;
    expect(
      parts.map(p => [p.providerId, p.ok === false && p.error.code])
    ).toEqual([
      ["default", "timeout"],
      ["long", "timeout"]
    ]);
    // 時間切れでは止めない
    expect(session.disabled.size).toBe(0);
  });

  it("セッションの timeoutMs は、提供元が timeoutMs を持たないときの上限になる", async () => {
    vi.useFakeTimers();
    const a = {
      id: "a",
      search: vi.fn((_q: unknown, context: LocationCallContext) =>
        hang<LocationSearchResponse>(context)
      )
    };
    const pending = createLocationSession([a], { timeoutMs: 1000 }).search({
      text: "x"
    });
    await vi.advanceTimersByTimeAsync(1000);
    const [part] = await pending;
    expect(part.ok === false && part.error.code).toBe("timeout");
  });

  it("timeoutMs が Infinity や大きすぎる値でも、すぐ時間切れにならない（setTimeout の上限に丸める）", async () => {
    vi.useFakeTimers();
    const a = {
      id: "a",
      timeoutMs: Infinity,
      search: vi.fn(async () => ({ results: [result("ok")] }))
    };
    const slow = {
      id: "slow",
      timeoutMs: 2 ** 40,
      search: vi.fn((_q: unknown, context: LocationCallContext) =>
        hang<LocationSearchResponse>(context)
      )
    };
    const pending = createLocationSession([a, slow]).search({ text: "x" });
    // 丸めていなければ、setTimeout は 1 ms で発火して timeout になる
    await vi.advanceTimersByTimeAsync(60000);
    let done = false;
    void pending.then(() => (done = true));
    await vi.advanceTimersByTimeAsync(0);
    expect(done).toBe(false);
    await vi.advanceTimersByTimeAsync(2147483647);
    const parts = await pending;
    expect(parts[0].ok).toBe(true);
    expect(parts[1].ok === false && parts[1].error.code).toBe("timeout");
  });

  it("提供元が検索の問い合わせの near・view を書き換えても、ほかの提供元・呼び手には伝わらない", async () => {
    const seen: unknown[] = [];
    const evil = {
      id: "evil",
      search: vi.fn(async (q: { near?: number[]; view?: number[] }) => {
        q.near![0] = 0;
        q.view![0] = 0;
        return { results: [] };
      })
    };
    const other = {
      id: "other",
      search: vi.fn(async (q: unknown) => {
        seen.push(JSON.parse(JSON.stringify(q)));
        return { results: [] };
      })
    };
    const query = {
      text: "x",
      near: [141.15, 39.7] as [number, number],
      view: [141, 39, 142, 40] as [number, number, number, number]
    };
    await createLocationSession([evil, other]).search(query);
    expect(seen).toEqual([
      { text: "x", near: [141.15, 39.7], view: [141, 39, 142, 40] }
    ]);
    expect(query.near).toEqual([141.15, 39.7]);
    expect(query.view).toEqual([141, 39, 142, 40]);
  });

  it("signal を見ない提供元でも、時間切れで決着する（後から届いた結果は捨てる）", async () => {
    vi.useFakeTimers();
    let release!: (r: LocationSearchResponse) => void;
    const a = {
      id: "a",
      timeoutMs: 500,
      search: vi.fn(
        () => new Promise<LocationSearchResponse>(r => (release = r))
      )
    };
    const seen: LocationSearchPart[] = [];
    const pending = createLocationSession([a]).search({ text: "x" }, p =>
      seen.push(p)
    );
    await vi.advanceTimersByTimeAsync(500);
    const [part] = await pending;
    expect(part.ok === false && part.error.code).toBe("timeout");
    release({ results: [result("遅い")] });
    await vi.advanceTimersByTimeAsync(0);
    expect(seen).toHaveLength(1);
  });

  it("401・403 を返した提供元は disabled に入り、以後は呼ばない（ほかの提供元は続く）", async () => {
    const a = {
      id: "a",
      search: vi.fn(async () => {
        throw new LocationProviderError("unauthorized", "bad key");
      })
    };
    const b = {
      id: "b",
      search: vi.fn(async () => {
        throw new LocationProviderError("forbidden");
      }),
      route: vi.fn()
    };
    const c = { id: "c", search: vi.fn(async () => ({ results: [] })) };
    const session = createLocationSession([a, b, c]);
    await session.search({ text: "x" });
    expect([...session.disabled]).toEqual([
      ["a", "unauthorized"],
      ["b", "forbidden"]
    ]);
    const parts = await session.search({ text: "y" });
    expect(a.search).toHaveBeenCalledTimes(1);
    expect(b.search).toHaveBeenCalledTimes(1);
    expect(c.search).toHaveBeenCalledTimes(2);
    // 止めた提供元のぶんは、呼ばずに同じ種類の失敗で返す（画面が理由を出したままにできる）
    expect(parts.map(p => [p.providerId, p.ok ? "ok" : p.error.code])).toEqual([
      ["a", "unauthorized"],
      ["b", "forbidden"],
      ["c", "ok"]
    ]);
    // 経路も呼ばない
    await expect(
      session.route("b", { from: [1, 2], to: [3, 4], mode: "walk" })
    ).rejects.toMatchObject({ code: "forbidden" });
    expect(b.route).not.toHaveBeenCalled();
  });

  it("navigator.onLine === false のときは呼ばずに unreachable", async () => {
    vi.stubGlobal("navigator", { onLine: false });
    const a = {
      id: "a",
      warm: vi.fn(async () => "ready" as const),
      search: vi.fn(async () => ({ results: [] }))
    };
    const session = createLocationSession([a]);
    expect([...(await session.warm())]).toEqual([]);
    const [part] = await session.search({ text: "x" });
    expect(part.ok === false && part.error.code).toBe("unreachable");
    expect(a.search).not.toHaveBeenCalled();
    expect(a.warm).not.toHaveBeenCalled();
    // つながったら、起こしも検索も呼べる（オフラインの間の warm() は「呼んだ」に数えない）
    vi.stubGlobal("navigator", { onLine: true });
    expect([...(await session.warm())]).toEqual([["a", "ready"]]);
    const [again] = await session.search({ text: "x" });
    expect(again.ok).toBe(true);
    expect(a.warm).toHaveBeenCalledTimes(1);
  });

  it("onPart が投げても、ほかの提供元の結果を止めない", async () => {
    const a = { id: "a", search: vi.fn(async () => ({ results: [] })) };
    const b = { id: "b", search: vi.fn(async () => ({ results: [] })) };
    const parts = await createLocationSession([a, b]).search(
      { text: "x" },
      () => {
        throw new Error("caller bug");
      }
    );
    expect(parts.map(p => p.ok)).toEqual([true, true]);
  });
});

describe("createLocationSession: route・reverse", () => {
  const routeResponse = {
    routes: [
      {
        minutes: 12,
        legs: [
          {
            mode: "walk",
            line: [
              [141.1, 39.7],
              [141.2, 39.8]
            ] as [number, number][]
          }
        ]
      }
    ]
  };

  it("指定した提供元の route を呼ぶ（座標は [経度, 緯度] のまま渡る）", async () => {
    const a = { id: "a", route: vi.fn(async () => routeResponse) };
    const session = createLocationSession([{ id: "s", search: vi.fn() }, a]);
    const out = await session.route("a", {
      from: [141.1, 39.7],
      to: [141.2, 39.8],
      mode: "transit",
      departAt: "2027-02-01T09:00:00+09:00"
    });
    expect(out).toEqual(routeResponse);
    expect(a.route.mock.calls[0][0 as never]).toEqual({
      from: [141.1, 39.7],
      to: [141.2, 39.8],
      mode: "transit",
      departAt: "2027-02-01T09:00:00+09:00"
    });
  });

  it("route を持たない・無い提供元は failed", async () => {
    const session = createLocationSession([{ id: "s", search: vi.fn() }]);
    const query = {
      from: [1, 2] as [number, number],
      to: [3, 4] as [number, number],
      mode: "walk" as const
    };
    await expect(session.route("s", query)).rejects.toMatchObject({
      name: "LocationProviderError",
      code: "failed"
    });
    await expect(session.route("none", query)).rejects.toMatchObject({
      code: "failed"
    });
  });

  it("新しい経路は前の経路を取り消す（前の側は AbortError で拒否・失敗の種類にはしない）", async () => {
    let n = 0;
    const contexts: LocationCallContext[] = [];
    const a = {
      id: "a",
      route: vi.fn((_q: unknown, context: LocationCallContext) => {
        contexts.push(context);
        return ++n === 1
          ? hang<never>(context)
          : Promise.resolve(routeResponse);
      })
    };
    const session = createLocationSession([a]);
    const query = {
      from: [1, 2] as [number, number],
      to: [3, 4] as [number, number],
      mode: "walk" as const
    };
    const first = session.route("a", query);
    const caught = first.catch(e => e);
    const second = session.route("a", query);
    const error = await caught;
    expect(isLocationAbortError(error)).toBe(true);
    expect(isLocationProviderError(error)).toBe(false);
    expect(contexts[0].signal.reason).toBe("cancel");
    expect(await second).toEqual(routeResponse);
    // 検索を始めても、経路は取り消さない（種類ごとに取り消す）
    const third = session.route("a", query);
    await session.search({ text: "x" });
    expect(contexts[2].signal.aborted).toBe(false);
    await third;
  });

  it("経路の時間切れは timeout で拒否する", async () => {
    vi.useFakeTimers();
    const a = {
      id: "a",
      timeoutMs: 2000,
      route: vi.fn((_q: unknown, context: LocationCallContext) =>
        hang<never>(context)
      )
    };
    const pending = createLocationSession([a])
      .route("a", { from: [1, 2], to: [3, 4], mode: "walk" })
      .catch(e => e);
    await vi.advanceTimersByTimeAsync(2000);
    const error = await pending;
    expect(isLocationProviderError(error)).toBe(true);
    expect(error.code).toBe("timeout");
  });

  it("形の違う経路の応答は failed。線の無い区間・区間の無い候補は捨てる", async () => {
    const a = { id: "a", route: vi.fn(async () => ({}) as never) };
    const b = {
      id: "b",
      route: vi.fn(
        async () =>
          ({
            routes: [
              { legs: [] },
              { legs: [{ mode: "walk", line: [[1, 2]] }] },
              {
                legs: [
                  {
                    mode: "bus",
                    line: [
                      [1, 2],
                      ["x", 3],
                      [3, 4]
                    ]
                  },
                  { mode: "walk" }
                ]
              }
            ]
          }) as never
      )
    };
    const session = createLocationSession([a, b]);
    const query = {
      from: [1, 2] as [number, number],
      to: [3, 4] as [number, number],
      mode: "walk" as const
    };
    await expect(session.route("a", query)).rejects.toMatchObject({
      code: "failed"
    });
    expect(await session.route("b", query)).toEqual({
      routes: [
        {
          legs: [
            {
              mode: "bus",
              line: [
                [1, 2],
                [3, 4]
              ]
            }
          ]
        }
      ]
    });
  });

  it("座標の形が違う route・reverse は、提供元を呼ばずに failed（TypeError で落ちない）", async () => {
    const a = {
      id: "a",
      route: vi.fn(async () => routeResponse),
      reverse: vi.fn(async () => ({ label: "x" }))
    };
    const session = createLocationSession([a]);
    await expect(
      session.route("a", { to: [1, 2], mode: "walk" } as never)
    ).rejects.toMatchObject({ name: "LocationProviderError", code: "failed" });
    await expect(
      session.route("a", { from: [1, 2], to: [NaN, 2], mode: "walk" })
    ).rejects.toMatchObject({ code: "failed" });
    await expect(session.reverse("1,2" as never)).rejects.toMatchObject({
      code: "failed"
    });
    expect(a.route).not.toHaveBeenCalled();
    expect(a.reverse).not.toHaveBeenCalled();
  });

  it("reverse は reverse を持つ最初の提供元を呼ぶ（無ければ null）", async () => {
    const a = { id: "a", search: vi.fn() };
    const b = {
      id: "b",
      reverse: vi.fn(async () => ({ label: "見本県見本市本町" }))
    };
    const c = { id: "c", reverse: vi.fn(async () => ({ label: "別" })) };
    const session = createLocationSession([a, b, c]);
    expect(await session.reverse([141.15, 39.7])).toEqual({
      label: "見本県見本市本町"
    });
    expect(b.reverse.mock.calls[0][0 as never]).toEqual([141.15, 39.7]);
    expect(c.reverse).not.toHaveBeenCalled();
    expect(await createLocationSession([a]).reverse([1, 2])).toBeNull();
    const odd = { id: "o", reverse: vi.fn(async () => ({}) as never) };
    expect(await createLocationSession([odd]).reverse([1, 2])).toBeNull();
  });
});

describe("groupSearchResults", () => {
  it("既知の種類 → 応答の groups の順 → 残り。同じ種類の中は渡された順", () => {
    const results = [
      result("店 1", "poi"),
      result("独自 1", "museum"),
      result("余り 1", "zzz"),
      result("住所 1", "address"),
      result("名所 1", "landmark"),
      result("店 2", "poi"),
      result("公園 1", "park"),
      result("種類なし", ""),
      result("独自 2", "museum")
    ];
    const groups = [
      { id: "park", label: { ja: "公園", en: "Parks" } },
      { id: "museum", label: "博物館" },
      { id: "empty", label: "結果なし" },
      // 既知の種類の名付けは使わない（UI が訳を持つ）
      { id: "poi", label: "上書きしない" }
    ];
    const out = groupSearchResults(results, groups);
    expect(out.map(g => g.id)).toEqual([
      "address",
      "landmark",
      "poi",
      "park",
      "museum",
      "zzz",
      "other"
    ]);
    expect(out.map(g => g.results.map(r => r.name))).toEqual([
      ["住所 1"],
      ["名所 1"],
      ["店 1", "店 2"],
      ["公園 1"],
      ["独自 1", "独自 2"],
      ["余り 1"],
      ["種類なし"]
    ]);
    expect(out.map(g => g.label)).toEqual([
      undefined,
      undefined,
      undefined,
      { ja: "公園", en: "Parks" },
      "博物館",
      undefined,
      undefined
    ]);
    expect("label" in out[0]).toBe(false);
  });

  it("空の入力は空の配列", () => {
    expect(groupSearchResults([])).toEqual([]);
    expect(groupSearchResults(null, null)).toEqual([]);
    expect(LOCATION_GROUP_IDS).toEqual(["address", "landmark", "poi"]);
  });
});

describe("collectAttributions", () => {
  it("文字列・配列・無い値を混ぜて受け、重ねずに現れた順で返す", () => {
    expect(
      collectAttributions([
        ["© A", "© B"],
        "© B",
        undefined,
        null,
        "  © C  ",
        ["", "   ", null, "© A"],
        "© D"
      ])
    ).toEqual(["© A", "© B", "© C", "© D"]);
    expect(collectAttributions([])).toEqual([]);
  });

  it("書き方だけが違うものは 1 つにまとめ、いちばん長い書き方を最初に現れた位置に残す", () => {
    expect(
      collectAttributions([
        "OpenStreetMap contributors",
        "Overture Maps Foundation, overturemaps.org",
        // 著作権の記号・全角と半角・大文字と小文字・空白
        "© OpenStreetMap  Contributors",
        "(c) ＯｐｅｎＳｔｒｅｅｔＭａｐ contributors",
        // URL: 括弧に入れる・読点で続ける・付けない・scheme と www の有無
        "Overture Maps Foundation (https://www.overturemaps.org/)",
        "Overture Maps Foundation（overturemaps.org）",
        "Overture Maps Foundation",
        // リンクにしたもの
        '<a href="https://example.org/">Sample Data</a>',
        "Sample Data"
      ])
    ).toEqual([
      "(c) ＯｐｅｎＳｔｒｅｅｔＭａｐ contributors",
      "Overture Maps Foundation (https://www.overturemaps.org/)",
      '<a href="https://example.org/">Sample Data</a>'
    ]);
  });

  it("URL だけの帰属表記は URL で見分ける。違う出どころは混ぜない", () => {
    expect(
      collectAttributions([
        "https://example.org/",
        "example.org",
        "https://example.com/data",
        "Sample Data 2024",
        "Sample Data 2025"
      ])
    ).toEqual([
      "https://example.org/",
      "https://example.com/data",
      "Sample Data 2024",
      "Sample Data 2025"
    ]);
  });

  it("書いてある URL・ドメイン名・リンク先が食い違うものは、別の出どころとして両方残す（ライセンス表記を落とさない）", () => {
    // 文字の部分が同じでも、URL（ライセンスの所在）が違えば別の表記
    const odbl = "Data: https://opendatacommons.org/licenses/odbl/";
    const ccby = "Data: https://creativecommons.org/licenses/by/4.0/";
    expect(collectAttributions([odbl, ccby])).toEqual([odbl, ccby]);
    // 出どころの名前がドメイン名だけのもの
    expect(collectAttributions(["Source: ign.fr", "Source: nasa.gov"])).toEqual(
      ["Source: ign.fr", "Source: nasa.gov"]
    );
    expect(
      collectAttributions([
        "© OpenStreetMap.org contributors",
        "© Example.com contributors"
      ])
    ).toEqual([
      "© OpenStreetMap.org contributors",
      "© Example.com contributors"
    ]);
    // リンクの文字が同じでリンク先が違う
    const a = '<a href="https://a.example/x">License</a>';
    const b = '<a href="https://b.example/y">License</a>';
    expect(collectAttributions([a, b])).toEqual([a, b]);
    // 片方に URL が無い・URL が包含の関係なら、同じ出どころ（URL を多く含む書き方を残す）
    expect(
      collectAttributions([
        "Licensed under CC BY 4.0",
        "Licensed under CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/)",
        "Licensed under CC BY 4.0 https://creativecommons.org/licenses/by-sa/4.0/"
      ])
    ).toEqual([
      "Licensed under CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/)",
      "Licensed under CC BY 4.0 https://creativecommons.org/licenses/by-sa/4.0/"
    ]);
    // URL だけの表記は、URL が同じときだけ同じもの
    expect(
      collectAttributions([
        "https://a.example/ https://b.example/",
        "https://a.example/",
        "a.example https://b.example"
      ])
    ).toEqual(["https://a.example/ https://b.example/", "https://a.example/"]);
  });

  it("配列の 1 件・文字列 1 つは、それぞれ 1 つの帰属表記として扱う（中身を区切りで分けない）", () => {
    expect(
      collectAttributions([
        "Sample A / Sample B",
        ["Sample A・Sample B | Sample C"],
        "Sample A"
      ])
    ).toEqual([
      "Sample A / Sample B",
      "Sample A・Sample B | Sample C",
      "Sample A"
    ]);
  });
});

describe("resultAttributions", () => {
  it("attributions があればそれを、無ければ attribution の 1 件を返す", () => {
    expect(
      resultAttributions({ attribution: "A / B", attributions: ["A", "B"] })
    ).toEqual(["A", "B"]);
    expect(resultAttributions({ attribution: "A / B" })).toEqual(["A / B"]);
    expect(resultAttributions({ attribution: "A", attributions: [] })).toEqual([
      "A"
    ]);
    expect(
      resultAttributions({
        attributions: ["", "  ", 1 as unknown as string, "B"]
      })
    ).toEqual(["B"]);
    expect(resultAttributions({})).toEqual([]);
    expect(resultAttributions(null)).toEqual([]);
  });
});

describe("viewBounds", () => {
  it("4 隅から [西, 南, 東, 北] を作る（回転していても外接の範囲）", () => {
    expect(
      viewBounds([
        { longitude: 141.2, latitude: 39.6 },
        { longitude: 141.0, latitude: 39.7 },
        { longitude: 141.1, latitude: 39.9 },
        { longitude: 141.3, latitude: 39.8 }
      ])
    ).toEqual([141.0, 39.6, 141.3, 39.9]);
  });

  it("隅が無い・数にならないときは undefined", () => {
    expect(viewBounds(null)).toBeUndefined();
    expect(viewBounds([])).toBeUndefined();
    expect(
      viewBounds([
        { longitude: 141, latitude: 39 },
        { longitude: NaN, latitude: 39 }
      ])
    ).toBeUndefined();
    expect(viewBounds([{} as never])).toBeUndefined();
  });
});

describe("routeLegStroke", () => {
  it("徒歩は点線、バス・鉄道・そのほかは実線で、色が違う", () => {
    expect(routeLegStroke({ mode: "walk" })).toEqual({
      color: "#1a5fd0",
      width: 5,
      lineDash: [1, 9]
    });
    expect(routeLegStroke({ mode: "bus" })).toEqual({
      color: "#b3005f",
      width: 5
    });
    expect(routeLegStroke({ mode: "rail" })).toEqual({
      color: "#1c8f4a",
      width: 5
    });
    expect(routeLegStroke({ mode: "other" })).toEqual({
      color: "#7a4fc9",
      width: 5
    });
    expect(routeLegStroke({ mode: "ferry" })).toEqual({
      color: "#7a4fc9",
      width: 5
    });
    expect(routeLegStroke({ mode: "BUS" }).color).toBe("#b3005f");
    const colors = ["walk", "bus", "rail", "other"].map(
      mode => routeLegStroke({ mode }).color
    );
    expect(new Set(colors).size).toBe(4);
  });

  it("既定の色はどれも、白い縁に対する明るさの比が 3 以上。バスは道の色（橙・黄）と紛れない", () => {
    const luminance = (hex: string) => {
      const [r, g, b] = [1, 3, 5].map(i => {
        const c = parseInt(hex.slice(i, i + 2), 16) / 255;
        return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
      });
      return 0.2126 * r + 0.7152 * g + 0.0722 * b;
    };
    const white = luminance(ROUTE_CASING_STROKE.color);
    for (const mode of ["walk", "bus", "rail", "other"]) {
      const color = routeLegStroke({ mode }).color;
      expect(
        (white + 0.05) / (luminance(color) + 0.05),
        `${mode} ${color}`
      ).toBeGreaterThanOrEqual(3);
    }
    // 橙（#d96b00）・黄（#ffff00）の色相ではない（赤紫: 赤が強く、緑が弱い）
    const [r, g, b] = [1, 3, 5].map(i =>
      parseInt(routeLegStroke({ mode: "bus" }).color.slice(i, i + 2), 16)
    );
    expect(g).toBeLessThan(r / 2);
    expect(b).toBeGreaterThan(g);
  });

  it("白い縁は、線より太い白（変更できない）", () => {
    expect(ROUTE_CASING_STROKE).toEqual({ color: "#ffffff", width: 9 });
    expect(ROUTE_CASING_STROKE.width).toBeGreaterThan(
      routeLegStroke({ mode: "walk" }).width
    );
    expect(Object.isFrozen(ROUTE_CASING_STROKE)).toBe(true);
  });

  it("区間の color は #rrggbb のときだけ使う（徒歩は色によらず点線）", () => {
    expect(routeLegStroke({ mode: "rail", color: "#AB12cd" }).color).toBe(
      "#AB12cd"
    );
    expect(routeLegStroke({ mode: "walk", color: "#000000" })).toEqual({
      color: "#000000",
      width: 5,
      lineDash: [1, 9]
    });
    for (const color of ["red", "#fff", "#12345g", "url(x)", "#1234567"])
      expect(routeLegStroke({ mode: "bus", color }).color).toBe("#b3005f");
  });
});
