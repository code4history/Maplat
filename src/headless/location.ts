// 検索・経路の提供元（location provider）の型と、提供元をまとめて呼ぶセッション、表示用の純関数。
// `@maplat/ui/headless` から公開する。
//
// 提供元は「経緯度を受けて経緯度を返す関数の束」で、地図の座標・DOM を知らない。ここも同じで、
// `AbortController`・`navigator`・タイマーは呼ばれたときにだけ触る（素の Node で読み込んでも例外を投げない）。
// 地図の帰属表記の「提供元の申告」（地図の提供元）とは別のもの。
// import は @maplat/core/common の型だけ（headless の依存の規則。spec/headless-deps.spec.ts）。
import type { LngLat, Localized } from "@maplat/core/common";

/**
 * [経度, 緯度]。提供元の型の座標はすべてこの形（`MaplatPoi.lnglat`・`addLine` の `lnglats` と同じ並び）。
 * `@maplat/core/common` の `LngLat`（`{ longitude, latitude }`）とは別の形。
 */
export type LocationLngLat = [number, number];

/** 提供元の呼び出しに渡すもの。 */
export interface LocationCallContext {
  /** 取り消し（次の検索が始まった・呼び手が取り消した・時間切れ）。 */
  signal: AbortSignal;
  /** 画面の言語。 */
  lang: string;
}

export interface LocationSearchQuery {
  /** 入力の文字列（前後の空白を除いたもの。空では呼ばない）。 */
  text: string;
  /** 地図の中心。 */
  near?: LocationLngLat;
  /** 表示範囲 [西, 南, 東, 北]。 */
  view?: [number, number, number, number];
}

export interface LocationSearchResult {
  /** 提供元の中の id（無ければ呼び手が連番を振る）。 */
  id?: string;
  name: string;
  /** 種類。"address"・"landmark"・"poi" は既知の呼び名。ほかの値は応答の `groups` で名付ける。 */
  group: string;
  /** 補足（住所など）。 */
  detail?: string;
  /** [経度, 緯度]。 */
  lnglat: LocationLngLat;
  /** この結果の帰属表記（文字列。HTML として出すなら洗ってから）。 */
  attribution?: string;
  /**
   * この結果の帰属表記を、出どころごとに分けた並び（1 件が 1 つの出どころ）。あれば `attribution` の代わりに使う。
   * 呼び手は中身を分けない（区切りの決まりは提供元ごとに違うので、分けるのは提供元の仕事）。
   */
  attributions?: readonly string[];
  /** いちばん確からしい 1 件。 */
  best?: boolean;
  /** 詳しい情報。 */
  extra?: {
    openingHours?: string;
    phone?: string;
    website?: string;
    [key: string]: unknown;
  };
}

export interface LocationSearchResponse {
  results: LocationSearchResult[];
  /** 既知でない種類の名前と並び。 */
  groups?: Array<{ id: string; label: Localized }>;
  /** 応答全体の帰属表記。 */
  attributions?: string[];
}

export type LocationRouteMode = "walk" | "transit";

export interface LocationRouteQuery {
  from: LocationLngLat;
  to: LocationLngLat;
  mode: LocationRouteMode;
  /** 出発の時刻（ISO 8601）。無ければ今。 */
  departAt?: string;
}

export interface LocationRouteLeg {
  /** "walk"・"bus"・"rail" は既知の手段。ほかは "other" の扱い。 */
  mode: string;
  /** [経度, 緯度] の並び。 */
  line: LocationLngLat[];
  /** 路線の名前など。 */
  label?: string;
  from?: string;
  to?: string;
  minutes?: number;
  /** 線の色（#rrggbb。あれば既定の色より優先）。 */
  color?: string;
}

export interface LocationRoute {
  minutes?: number;
  km?: number;
  /** 出発・到着の時刻（ISO 8601）。 */
  start?: string;
  end?: string;
  legs: LocationRouteLeg[];
  /** 道順の文。 */
  steps?: Array<{ text: string }>;
}

export interface LocationRouteResponse {
  /** 候補（徒歩は 1 件、乗り換えは複数のことがある）。 */
  routes: LocationRoute[];
  attributions?: string[];
}

export interface LocationReverseResult {
  /** 表示用の 1 行（住所）。 */
  label: string;
  /** 提供元ごとの部品（都道府県・市区町村など）。 */
  parts?: Record<string, string>;
}

export type LocationWarmState = "ready" | "warming";

/** 検索・経路の提供元。`id` のほかはどれも任意。 */
export interface MaplatLocationProvider {
  /** ^[a-z][a-z0-9-]*$。同じセッションの中で重ねない。 */
  id: string;
  /** 画面に出す名前（無ければ、呼び手は名前を出さない言い方にする）。 */
  name?: Localized;
  /** 1 回の呼び出しの上限（ミリ秒）。無ければセッションの既定（30 秒）。 */
  timeoutMs?: number;
  search?(
    query: LocationSearchQuery,
    context: LocationCallContext
  ): Promise<LocationSearchResponse>;
  route?(
    query: LocationRouteQuery,
    context: LocationCallContext
  ): Promise<LocationRouteResponse>;
  /** `route` が受ける手段。無ければ ["walk"]。 */
  routeModes?: readonly LocationRouteMode[];
  reverse?(
    point: LocationLngLat,
    context: LocationCallContext
  ): Promise<LocationReverseResult | null>;
  /** 最初の検索・経路の前に 1 回だけ呼ぶ（止まっているサービスを起こす）。 */
  warm?(context: LocationCallContext): Promise<LocationWarmState | void>;
  /** いつも付ける帰属表記（応答の `attributions` に足して出す）。 */
  attributions?: readonly string[];
}

/** 失敗の種類。 */
export type LocationErrorCode =
  | "unauthorized" // 鍵が無い・無効（401）
  | "forbidden" // このサイトでは使えない（403）
  | "rate-limited" // 利用量の上限（429）
  | "unreachable" // 通信できない（オフライン・CORS・DNS）
  | "timeout" // 時間切れ
  | "failed"; // そのほか（5xx・形の違う応答）

/** 失敗の種類の一覧（`code` の見分けに使う）。 */
export const LOCATION_ERROR_CODES: readonly LocationErrorCode[] = [
  "unauthorized",
  "forbidden",
  "rate-limited",
  "unreachable",
  "timeout",
  "failed"
];

/** `rate-limited` の内訳（提供元が知らせたとき）。 */
export type LocationErrorReason = "daily-limit" | "monthly-limit";

const LOCATION_ERROR_REASONS: readonly string[] = [
  "daily-limit",
  "monthly-limit"
];

export interface LocationProviderErrorOptions {
  /** `rate-limited` のとき、次に送れるまでの待ち秒数。 */
  retryAfterSec?: number;
  /** `rate-limited` の内訳（1 日の上限か、1 か月の上限か）。 */
  reason?: LocationErrorReason;
}

/** 提供元が投げる失敗。 */
export class LocationProviderError extends Error {
  readonly code: LocationErrorCode;
  /** `rate-limited` のとき、次に送れるまでの待ち秒数（知らされたときだけ）。 */
  readonly retryAfterSec?: number;
  /** `rate-limited` の内訳（知らされたときだけ）。 */
  readonly reason?: LocationErrorReason;
  constructor(
    code: LocationErrorCode,
    message?: string,
    options?: LocationProviderErrorOptions
  ) {
    super(message ?? code);
    this.name = "LocationProviderError";
    this.code = code;
    const sec = options?.retryAfterSec;
    if (typeof sec === "number" && Number.isFinite(sec) && sec >= 0)
      this.retryAfterSec = sec;
    if (options?.reason && LOCATION_ERROR_REASONS.includes(options.reason))
      this.reason = options.reason;
  }
}

/**
 * 提供元の失敗かを、名前と `code` で見分ける（`instanceof` に頼らない。別の束・別の版で作られた
 * 失敗も同じに扱うため）。
 */
export function isLocationProviderError(
  error: unknown
): error is LocationProviderError {
  if (typeof error !== "object" || error === null) return false;
  const e = error as { name?: unknown; code?: unknown };
  return (
    e.name === "LocationProviderError" &&
    typeof e.code === "string" &&
    (LOCATION_ERROR_CODES as readonly string[]).includes(e.code)
  );
}

/** セッションが取り消した呼び出し（`route`・`reverse`）の拒否かを見分ける（`name` が "AbortError"）。 */
export function isLocationAbortError(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    (error as { name?: unknown }).name === "AbortError"
  );
}

export interface LocationSessionOptions {
  /** 画面の言語を返す関数（無ければ "en"）。 */
  lang?: () => string;
  /** 提供元が `timeoutMs` を持たないときの 1 回の呼び出しの上限（既定 30 秒）。 */
  timeoutMs?: number;
}

export type LocationSearchPart =
  | { providerId: string; ok: true; response: LocationSearchResponse }
  | { providerId: string; ok: false; error: LocationProviderError };

export interface LocationSession {
  /** 受け付けた提供元（`id` の形が違うもの・重なったものは除いてある）。 */
  readonly providers: readonly MaplatLocationProvider[];
  /**
   * `warm` を持つ提供元を起こす（提供元ごとに 1 回だけ。2 回目からは提供元を呼ばず、同じ結果を返す）。
   * 戻り値は提供元の id → 起こしの結果（`warm` を持たない提供元・失敗した提供元は載らない）。失敗は投げない。
   */
  warm(): Promise<ReadonlyMap<string, LocationWarmState>>;
  /**
   * `search` を持つ提供元を並べて呼び、提供元ごとに結果か失敗を返す（1 つの失敗でほかを止めない）。
   * 前の検索は取り消す。取り消された検索は、その提供元のぶんを返さない（失敗にもしない）。
   */
  search(
    query: LocationSearchQuery,
    onPart?: (part: LocationSearchPart) => void
  ): Promise<LocationSearchPart[]>;
  /** 経路を調べる。前の経路の呼び出しは取り消す（取り消された側は "AbortError" で拒否する）。 */
  route(
    providerId: string,
    query: LocationRouteQuery
  ): Promise<LocationRouteResponse>;
  /** `reverse` を持つ最初の提供元で逆ジオコーディングする（無ければ null）。 */
  reverse(point: LocationLngLat): Promise<LocationReverseResult | null>;
  /** 進行中の検索・経路・逆ジオコーディングを全部取り消す。 */
  cancel(): void;
  /** 401・403 で止めた提供元の id → 失敗の種類（このセッションではもう呼ばない）。 */
  readonly disabled: ReadonlyMap<string, LocationErrorCode>;
}

/*
 * 利用量の上限（`rate-limited`）で待ち秒数（`retryAfterSec`）を知らされた提供元は、その時間が過ぎるまで
 * 呼ばない。その間の呼び出しは、提供元を呼ばずに、残りの秒数を持つ `rate-limited` で失敗する。
 */

/** セッションの既定の時間切れ（ミリ秒）。 */
export const LOCATION_DEFAULT_TIMEOUT_MS = 30000;

/** `setTimeout` が受けられる最大の待ち（これを超えると、すぐ発火してしまう）。 */
const MAX_TIMER_MS = 2147483647;

/** 時間切れの指定を使える値にする（正の数だけ。`Infinity` や大きすぎる値は上限に丸める）。 */
function timeoutValue(value: unknown): number | undefined {
  return typeof value === "number" && value > 0
    ? Math.min(value, MAX_TIMER_MS)
    : undefined;
}

const PROVIDER_ID = /^[a-z][a-z0-9-]*$/;

type CallKind = "warm" | "search" | "route" | "reverse";
type AbortReason = "timeout" | "cancel";

interface ActiveCall {
  kind: CallKind;
  controller: AbortController;
  reason?: AbortReason;
}

function abortError(): Error {
  const error = new Error("The operation was aborted");
  error.name = "AbortError";
  return error;
}

function isOffline(): boolean {
  return (
    typeof navigator !== "undefined" &&
    (navigator as { onLine?: boolean }).onLine === false
  );
}

/** 検索の問い合わせの写し（near・view の配列も別にする。提供元どうしで書き換えが伝わらないように）。 */
function copyQuery(query: LocationSearchQuery): LocationSearchQuery {
  const copy: LocationSearchQuery = { text: query.text };
  if (query.near) copy.near = [query.near[0], query.near[1]];
  if (query.view) copy.view = [...query.view];
  return copy;
}

function isLngLat(value: unknown): value is LocationLngLat {
  return (
    Array.isArray(value) &&
    value.length >= 2 &&
    typeof value[0] === "number" &&
    typeof value[1] === "number" &&
    Number.isFinite(value[0]) &&
    Number.isFinite(value[1])
  );
}

/** 失敗を `LocationProviderError` にそろえる（提供元の失敗は種類を保ち、ほかの例外は failed）。 */
function toProviderError(error: unknown): LocationProviderError {
  if (error instanceof LocationProviderError) return error;
  if (isLocationProviderError(error)) {
    const e = error as {
      code: LocationErrorCode;
      message?: unknown;
      retryAfterSec?: unknown;
      reason?: unknown;
    };
    return new LocationProviderError(
      e.code,
      typeof e.message === "string" ? e.message : undefined,
      {
        retryAfterSec:
          typeof e.retryAfterSec === "number" ? e.retryAfterSec : undefined,
        reason:
          typeof e.reason === "string"
            ? (e.reason as LocationErrorReason)
            : undefined
      }
    );
  }
  const message =
    typeof error === "object" && error !== null && "message" in error
      ? String((error as { message: unknown }).message)
      : String(error);
  return new LocationProviderError("failed", message);
}

/** 検索の応答の形を確かめる（提供元の値は信頼しない。形の合わない結果は捨てる）。 */
function checkSearchResponse(value: unknown): LocationSearchResponse {
  const v = value as LocationSearchResponse | null | undefined;
  if (typeof v !== "object" || v === null || !Array.isArray(v.results))
    throw new LocationProviderError("failed", "malformed search response");
  const results = v.results.filter(
    r =>
      typeof r === "object" &&
      r !== null &&
      typeof r.name === "string" &&
      isLngLat(r.lnglat)
  );
  return { ...v, results };
}

/** 経路の応答の形を確かめる（線の無い区間・区間の無い候補は捨てる）。 */
function checkRouteResponse(value: unknown): LocationRouteResponse {
  const v = value as LocationRouteResponse | null | undefined;
  if (typeof v !== "object" || v === null || !Array.isArray(v.routes))
    throw new LocationProviderError("failed", "malformed route response");
  const routes: LocationRoute[] = [];
  for (const route of v.routes) {
    if (typeof route !== "object" || route === null) continue;
    if (!Array.isArray(route.legs)) continue;
    const legs = route.legs
      .filter(
        leg =>
          typeof leg === "object" && leg !== null && Array.isArray(leg.line)
      )
      .map(leg => ({ ...leg, line: leg.line.filter(isLngLat) }))
      .filter(leg => leg.line.length >= 2);
    if (legs.length) routes.push({ ...route, legs });
  }
  return { ...v, routes };
}

/**
 * 提供元をまとめて呼ぶセッションを作る。起こしは提供元ごとに 1 回・前の検索を取り消す・時間切れ・
 * 失敗を種類で返す・401／403 の提供元を以後呼ばない、を 1 つの規則で行う。
 * 作るだけでは何も呼ばない（通信は、提供元のメソッドを呼んだときにだけ起きる）。
 */
export function createLocationSession(
  providers: readonly MaplatLocationProvider[] | null | undefined,
  options?: LocationSessionOptions
): LocationSession {
  const accepted: MaplatLocationProvider[] = [];
  const seen = new Set<string>();
  for (const provider of providers ?? []) {
    const id = (provider as { id?: unknown } | null)?.id;
    if (typeof id !== "string" || !PROVIDER_ID.test(id) || seen.has(id)) {
      if (typeof console !== "undefined")
        console.warn(
          `location provider ${JSON.stringify(id)} is skipped: the id is malformed or duplicated`
        );
      continue;
    }
    seen.add(id);
    accepted.push(provider);
  }
  const frozen: readonly MaplatLocationProvider[] = Object.freeze(accepted);
  const defaultTimeout =
    timeoutValue(options?.timeoutMs) ?? LOCATION_DEFAULT_TIMEOUT_MS;
  const disabled = new Map<string, LocationErrorCode>();
  // 利用量の上限で待たされている提供元（id → 待ちが明ける時刻と内訳）
  const waiting = new Map<
    string,
    { until: number; reason?: LocationErrorReason }
  >();
  const active = new Set<ActiveCall>();
  const warmed = new Map<string, Promise<LocationWarmState | undefined>>();

  const lang = (): string => {
    try {
      return options?.lang?.() || "en";
    } catch {
      return "en";
    }
  };

  const timeoutOf = (provider: MaplatLocationProvider): number =>
    timeoutValue(provider.timeoutMs) ?? defaultTimeout;

  const cancelKind = (kind?: CallKind) => {
    for (const call of [...active]) {
      if (kind ? call.kind !== kind : call.kind === "warm") continue;
      call.reason = "cancel";
      active.delete(call);
      call.controller.abort("cancel");
    }
  };

  /**
   * 提供元のメソッドを 1 回呼ぶ。時間切れと取り消しは、このセッションが覚えた理由で決める
   * （提供元が投げたものからは決めない）。取り消しは "AbortError" で拒否する。
   */
  const invoke = <T>(
    provider: MaplatLocationProvider,
    kind: CallKind,
    fn: (context: LocationCallContext) => Promise<T>
  ): Promise<T> => {
    const stopped = disabled.get(provider.id);
    if (stopped) return Promise.reject(new LocationProviderError(stopped));
    const wait = waiting.get(provider.id);
    if (wait) {
      const rest = Math.ceil((wait.until - Date.now()) / 1000);
      if (rest > 0)
        return Promise.reject(
          new LocationProviderError("rate-limited", undefined, {
            retryAfterSec: rest,
            reason: wait.reason
          })
        );
      waiting.delete(provider.id);
    }
    if (isOffline())
      return Promise.reject(new LocationProviderError("unreachable"));
    const call: ActiveCall = { kind, controller: new AbortController() };
    active.add(call);
    const { signal } = call.controller;
    return new Promise<T>((resolve, reject) => {
      let settled = false;
      const timer = setTimeout(() => {
        call.reason = "timeout";
        call.controller.abort("timeout");
      }, timeoutOf(provider));
      const finish = (act: () => void) => {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        active.delete(call);
        act();
      };
      const fail = (error: unknown) => {
        const e = toProviderError(error);
        if (e.code === "unauthorized" || e.code === "forbidden")
          disabled.set(provider.id, e.code);
        if (e.code === "rate-limited" && e.retryAfterSec)
          waiting.set(provider.id, {
            until: Date.now() + e.retryAfterSec * 1000,
            reason: e.reason
          });
        reject(e);
      };
      signal.addEventListener("abort", () => {
        finish(() => {
          if (call.reason === "timeout")
            reject(new LocationProviderError("timeout"));
          else reject(abortError());
        });
      });
      let pending: Promise<T>;
      try {
        pending = Promise.resolve(fn({ signal, lang: lang() }));
      } catch (error) {
        finish(() => fail(error));
        return;
      }
      pending.then(
        value => finish(() => resolve(value)),
        error => finish(() => fail(error))
      );
    });
  };

  const warmOne = (
    provider: MaplatLocationProvider
  ): Promise<LocationWarmState | undefined> =>
    invoke(provider, "warm", context => provider.warm!(context)).then(
      state => (state === "warming" ? "warming" : "ready"),
      () => undefined
    );

  return {
    providers: frozen,
    disabled,
    async warm() {
      const out = new Map<string, LocationWarmState>();
      const waits: Array<Promise<void>> = [];
      for (const provider of frozen) {
        if (typeof provider.warm !== "function") continue;
        let wait = warmed.get(provider.id);
        if (!wait) {
          // 止めた提供元・オフラインのときは呼ばない（オフラインは、次の warm() でもう一度試せる）
          if (disabled.has(provider.id) || isOffline()) continue;
          wait = warmOne(provider);
          warmed.set(provider.id, wait);
        }
        waits.push(
          wait.then(state => {
            if (state) out.set(provider.id, state);
          })
        );
      }
      await Promise.all(waits);
      return out;
    },
    async search(query, onPart) {
      cancelKind("search");
      const text = typeof query?.text === "string" ? query.text.trim() : "";
      if (!text) return [];
      const sent: LocationSearchQuery = { text };
      if (isLngLat(query.near)) sent.near = [query.near[0], query.near[1]];
      if (Array.isArray(query.view) && query.view.length === 4)
        sent.view = [...query.view] as [number, number, number, number];
      const targets = frozen.filter(p => typeof p.search === "function");
      const parts = await Promise.all(
        targets.map(async (provider): Promise<LocationSearchPart | null> => {
          let part: LocationSearchPart;
          try {
            const response = checkSearchResponse(
              await invoke(provider, "search", context =>
                provider.search!(copyQuery(sent), context)
              )
            );
            part = { providerId: provider.id, ok: true, response };
          } catch (error) {
            if (isLocationAbortError(error)) return null;
            part = {
              providerId: provider.id,
              ok: false,
              error: toProviderError(error)
            };
          }
          try {
            onPart?.(part);
          } catch {
            // 呼び手の例外で、ほかの提供元の結果を止めない
          }
          return part;
        })
      );
      return parts.filter((p): p is LocationSearchPart => p !== null);
    },
    async route(providerId, query) {
      cancelKind("route");
      const provider = frozen.find(p => p.id === providerId);
      if (!provider || typeof provider.route !== "function")
        throw new LocationProviderError(
          "failed",
          `location provider ${JSON.stringify(providerId)} has no route`
        );
      if (
        !isLngLat(query?.from) ||
        !isLngLat(query?.to) ||
        typeof query.mode !== "string" ||
        !query.mode
      )
        throw new LocationProviderError("failed", "malformed route query");
      const sent: LocationRouteQuery = {
        from: [query.from[0], query.from[1]],
        to: [query.to[0], query.to[1]],
        mode: query.mode
      };
      if (query.departAt) sent.departAt = query.departAt;
      return checkRouteResponse(
        await invoke(provider, "route", context =>
          provider.route!(sent, context)
        )
      );
    },
    async reverse(point) {
      cancelKind("reverse");
      if (!isLngLat(point))
        throw new LocationProviderError("failed", "malformed point");
      const provider = frozen.find(
        p => typeof p.reverse === "function" && !disabled.has(p.id)
      );
      if (!provider) return null;
      const result = await invoke(provider, "reverse", context =>
        provider.reverse!([point[0], point[1]], context)
      );
      if (typeof result !== "object" || result === null) return null;
      if (typeof result.label !== "string") return null;
      return result;
    },
    cancel() {
      cancelKind();
    }
  };
}

/** UI が訳を持つ、既知の種類（この並びで先に出す）。 */
export const LOCATION_GROUP_IDS = ["address", "landmark", "poi"] as const;

export interface LocationResultGroup {
  /** 種類の id。 */
  id: string;
  /** 応答の `groups` が付けた名前（既知の種類・名付けの無い種類には無い）。 */
  label?: Localized;
  results: LocationSearchResult[];
}

/**
 * 検索の結果を種類ごとにまとめる。並びは、既知の種類（`LOCATION_GROUP_IDS`）→ 応答の `groups` の順 →
 * 残り（最初に現れた順）。同じ種類の中は渡された順のまま。結果の無い種類は出さない。
 * `group` が空・文字列でない結果は "other" に入れる。
 */
export function groupSearchResults(
  results: readonly LocationSearchResult[] | null | undefined,
  groups?: ReadonlyArray<{ id: string; label: Localized }> | null
): LocationResultGroup[] {
  const byId = new Map<string, LocationSearchResult[]>();
  for (const result of results ?? []) {
    const id =
      typeof result.group === "string" && result.group ? result.group : "other";
    let list = byId.get(id);
    if (!list) byId.set(id, (list = []));
    list.push(result);
  }
  const labels = new Map<string, Localized>();
  const order: string[] = [...LOCATION_GROUP_IDS];
  for (const group of groups ?? []) {
    if (!group || typeof group.id !== "string") continue;
    if (!labels.has(group.id)) labels.set(group.id, group.label);
    order.push(group.id);
  }
  order.push(...byId.keys());
  const out: LocationResultGroup[] = [];
  const done = new Set<string>();
  for (const id of order) {
    if (done.has(id)) continue;
    done.add(id);
    const list = byId.get(id);
    if (!list) continue;
    const label = (LOCATION_GROUP_IDS as readonly string[]).includes(id)
      ? undefined
      : labels.get(id);
    out.push(
      label === undefined ? { id, results: list } : { id, label, results: list }
    );
  }
  return out;
}

/** 結果 1 件の帰属表記の並び（`attributions` があればそれ、無ければ `attribution` の 1 件）。 */
export function resultAttributions(
  result:
    | Pick<LocationSearchResult, "attribution" | "attributions">
    | null
    | undefined
): string[] {
  if (!result) return [];
  const list = Array.isArray(result.attributions)
    ? result.attributions.filter(
        (a): a is string => typeof a === "string" && a.trim() !== ""
      )
    : [];
  if (list.length > 0) return list;
  return typeof result.attribution === "string" && result.attribution.trim()
    ? [result.attribution]
    : [];
}

const URL_TOKEN =
  /^(?:https?:\/\/|www\.)\S+$|^[a-z0-9-]+(?:\.[a-z0-9-]+)*\.[a-z]{2,}(?:\/\S*)?$/;

/** URL の書き方の揺れ（scheme・www・末尾の「/」・大文字と小文字）を除く。 */
function normalizeUrl(url: string): string {
  return url
    .toLowerCase()
    .replace(/^https?:\/\//, "")
    .replace(/^www\./, "")
    .replace(/\/+$/, "");
}

/**
 * 帰属表記の「同じもの」を見分ける材料。`words` は書き方の揺れを除いた文字の部分（タグ・全角と半角・
 * 大文字と小文字・空白・括弧と読点・著作権の記号）、`urls` は URL（本文に書いたものと、リンクの `href`）。
 * URL は `words` に混ぜない（出どころの名前が「ドメイン名だけ」のとき、別の出どころを同じにしないため）。
 */
function attributionParts(text: string): { words: string; urls: Set<string> } {
  const urls = new Set<string>();
  for (const m of text.matchAll(/\bhref\s*=\s*["']?([^"'\s>]+)/gi)) {
    urls.add(normalizeUrl(m[1].normalize("NFKC")));
  }
  const words: string[] = [];
  for (const raw of text
    .replace(/<[^>]*>/g, " ")
    .normalize("NFKC")
    .toLowerCase()
    .replace(/\(c\)|©|\bcopyright\b/g, " ")
    .replace(/[()[\]{}<>,、;]/g, " ")
    .split(/\s+/)) {
    const word = raw.replace(/[.:]+$/, "");
    if (word === "") continue;
    if (URL_TOKEN.test(word)) urls.add(normalizeUrl(word));
    else words.push(word);
  }
  return { words: words.join(" "), urls };
}

function isSubset(a: ReadonlySet<string>, b: ReadonlySet<string>): boolean {
  for (const x of a) if (!b.has(x)) return false;
  return true;
}

/**
 * 帰属表記を、重ねずに、現れた順に集める。文字列・文字列の配列・無い値（`null`・`undefined`）を
 * 混ぜて渡せる（提供元の `attributions`・応答の `attributions`・結果ごとの `attribution`・`attributions`）。
 * 前後の空白を除き、空のものは捨てる。配列の 1 件・文字列 1 つを、それぞれ 1 つの帰属表記として扱う
 * （中身を区切りで分けない）。
 *
 * 書き方だけが違うもの（全角と半角・大文字と小文字・空白・括弧と読点・著作権の記号・URL の有無）は
 * 同じものとして 1 つにまとめ、URL を多く含む書き方（同じ数ならいちばん長い書き方）を、最初に現れた位置に
 * 残す。ただし、書いてある URL（リンク先を含む）が食い違うものは別の出どころとして両方残す
 * （ライセンスの URL だけが違う 2 件、ドメイン名だけが違う 2 件を 1 つにしない）。URL だけの表記は、
 * URL が同じときだけ同じものとする。
 */
export function collectAttributions(
  items: Iterable<
    string | null | undefined | ReadonlyArray<string | null | undefined>
  >
): string[] {
  interface Entry {
    text: string;
    urls: Set<string>;
  }
  const order: Entry[] = [];
  const byWords = new Map<string, Entry[]>();
  const add = (value: unknown) => {
    if (typeof value !== "string") return;
    const text = value.trim();
    if (!text) return;
    const { words, urls } = attributionParts(text);
    // 文字の部分が無い（URL だけ・記号だけ）ものは、URL が同じときだけ同じもの。記号だけは本文で見分ける
    const key = words || (urls.size > 0 ? "" : `\u0000${text}`);
    const group = byWords.get(key) ?? [];
    const same = group.find(entry =>
      words
        ? isSubset(entry.urls, urls) || isSubset(urls, entry.urls)
        : isSubset(entry.urls, urls) && isSubset(urls, entry.urls)
    );
    if (!same) {
      const entry = { text, urls };
      group.push(entry);
      byWords.set(key, group);
      order.push(entry);
      return;
    }
    if (
      urls.size > same.urls.size ||
      (urls.size === same.urls.size && text.length > same.text.length)
    ) {
      same.text = text;
      same.urls = urls;
    }
  };
  for (const item of items ?? []) {
    if (Array.isArray(item)) item.forEach(add);
    else add(item);
  }
  return order.map(entry => entry.text);
}

/**
 * 画面の 4 隅（`<maplat-app>` の `getViewExtent()` の戻り値）から、表示範囲 [西, 南, 東, 北] を作る。
 * 隅が無い・数にならないときは `undefined`。
 */
export function viewBounds(
  corners: readonly LngLat[] | null | undefined
): [number, number, number, number] | undefined {
  if (!Array.isArray(corners) || corners.length === 0) return undefined;
  let west = Infinity;
  let south = Infinity;
  let east = -Infinity;
  let north = -Infinity;
  for (const corner of corners) {
    const lng = corner?.longitude;
    const lat = corner?.latitude;
    if (typeof lng !== "number" || typeof lat !== "number") return undefined;
    if (!Number.isFinite(lng) || !Number.isFinite(lat)) return undefined;
    west = Math.min(west, lng);
    east = Math.max(east, lng);
    south = Math.min(south, lat);
    north = Math.max(north, lat);
  }
  return [west, south, east, north];
}

/** 経路の線の様式（`<maplat-app>` の `addLine` の `stroke` に渡せる形）。 */
export interface LocationLegStroke {
  color: string;
  width: number;
  /** 点線（徒歩だけ）。 */
  lineDash?: [number, number];
}

/**
 * 手段ごとの既定の色。どれも白に対する明るさの比が 3 以上（白い縁の上で読める）。バスは、道の色（橙・黄）と
 * 紛れない赤紫。区間の一覧の色の印も、この値（`routeLegStroke` の戻り値）を使う。
 */
const LEG_COLORS: Record<string, string> = {
  walk: "#1a5fd0",
  bus: "#b3005f",
  rail: "#1c8f4a",
  other: "#7a4fc9"
};

/**
 * 経路の線の下に敷く白い縁（線の左右に 2px ずつ）。古地図・明るい地図・航空写真のどれの上でも、線が
 * 背景に埋もれないようにする。`addLine` の `stroke` に渡せる形。
 */
export const ROUTE_CASING_STROKE: Readonly<LocationLegStroke> = Object.freeze({
  color: "#ffffff",
  width: 9
});

/**
 * 経路の区間の線の様式。徒歩は点線、バス・鉄道・そのほかは実線で、手段ごとに色が違う。
 * 区間が `color`（#rrggbb）を持てばその色を使う（徒歩は色によらず点線）。知らない手段は "other"。
 */
export function routeLegStroke(
  leg: Pick<LocationRouteLeg, "mode" | "color">
): LocationLegStroke {
  const raw = typeof leg?.mode === "string" ? leg.mode.toLowerCase() : "";
  const mode =
    raw === "walk" || raw === "bus" || raw === "rail" ? raw : "other";
  const color =
    typeof leg?.color === "string" && /^#[0-9a-fA-F]{6}$/.test(leg.color)
      ? leg.color
      : LEG_COLORS[mode];
  return mode === "walk"
    ? { color, width: 5, lineDash: [1, 9] }
    : { color, width: 5 };
}
