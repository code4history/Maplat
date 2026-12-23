// 位置検索の提供元の参照実装（`createInoProvider`）。`@maplat/ui/headless` から公開する。
// `MaplatLocationProvider` の実装の 1 つで、HTTP の口（検索・徒歩の経路・乗り換えの経路・逆ジオコーディング・
// 起こし）を呼び、応答を提供元の型へ写す。通信は、メソッドが呼ばれたときにだけ起きる。
// import は同じ階層の location だけ（headless の依存の規則。spec/headless-deps.spec.ts）。
import {
  LocationProviderError,
  type LocationCallContext,
  type LocationErrorReason,
  type LocationLngLat,
  type LocationReverseResult,
  type LocationRoute,
  type LocationRouteLeg,
  type LocationRouteResponse,
  type LocationSearchResponse,
  type LocationSearchResult,
  type LocationWarmState,
  type MaplatLocationProvider
} from "./location";

export interface InoProviderOptions {
  /** 公開用の鍵（ページを見た人に読める値。許可するサイトと利用量の上限を持つ鍵だけを渡す）。 */
  apiKey: string;
  /** 口の起点。既定は `INO_DEFAULT_ORIGIN`。`http(s)` の絶対 URL でなければ既定に戻す。 */
  origin?: string;
  /** `fetch` の差し替え（試験用）。既定は呼ばれたときの `globalThis.fetch`。 */
  fetch?: typeof fetch;
}

/** 口の既定の起点。 */
export const INO_DEFAULT_ORIGIN = "https://lbs.nayuta-inc.co.jp";

/** 鍵を渡すヘッダの名前。 */
export const INO_KEY_HEADER = "X-Ino-Key";

const OSM_ATTRIBUTION = "© OpenStreetMap contributors";
const TIMEOUT_MS = 90000;

type Json = Record<string, unknown>;

function isObject(value: unknown): value is Json {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function text(value: unknown): string | undefined {
  return typeof value === "string" && value ? value : undefined;
}

function num(value: unknown): number | undefined {
  return typeof value === "number" && Number.isFinite(value)
    ? value
    : undefined;
}

function resolveOrigin(origin: string | undefined): string {
  if (origin === undefined || origin === null || origin === "")
    return INO_DEFAULT_ORIGIN;
  try {
    const url = new URL(origin);
    if (url.protocol === "http:" || url.protocol === "https:")
      return `${url.origin}${url.pathname.replace(/\/+$/, "")}`;
  } catch {
    // 下の警告へ
  }
  if (typeof console !== "undefined")
    console.warn(
      `createInoProvider: origin must be an absolute http(s) URL; falling back to ${INO_DEFAULT_ORIGIN}`
    );
  return INO_DEFAULT_ORIGIN;
}

/** `Retry-After`（秒数か日時）を待ち秒数にする。 */
function retryAfter(response: Response): number | undefined {
  const raw = response.headers?.get?.("Retry-After");
  if (!raw) return undefined;
  const sec = Number(raw);
  if (Number.isFinite(sec)) return sec >= 0 ? sec : undefined;
  const at = Date.parse(raw);
  if (Number.isNaN(at)) return undefined;
  return Math.max(0, Math.ceil((at - Date.now()) / 1000));
}

const RATE_REASONS: Record<string, LocationErrorReason> = {
  daily_limit: "daily-limit",
  monthly_limit: "monthly-limit"
};

/** 失敗の応答（本文は `{ error, reason }`）を失敗の種類へ写す。 */
function errorOf(response: Response, body: unknown): LocationProviderError {
  const message = isObject(body) ? text(body.error) : undefined;
  const reason = isObject(body) ? text(body.reason) : undefined;
  switch (response.status) {
    case 401:
      return new LocationProviderError("unauthorized", message);
    case 403:
      return new LocationProviderError("forbidden", message);
    case 429:
      return new LocationProviderError("rate-limited", message, {
        retryAfterSec: retryAfter(response),
        reason: reason ? RATE_REASONS[reason] : undefined
      });
    default:
      return new LocationProviderError(
        "failed",
        message ?? `HTTP ${response.status}`
      );
  }
}

/** 口へ送る点の形（「緯度,経度」）。提供元の型の [経度, 緯度] を並べ替える。 */
const latLng = (point: LocationLngLat): string => `${point[1]},${point[0]}`;

/** 口が返す線（[[経度, 緯度], …]）を写す。並びは提供元の型と同じなので、並べ替えない。 */
function toLine(value: unknown): LocationLngLat[] {
  if (!Array.isArray(value)) return [];
  const line: LocationLngLat[] = [];
  for (const point of value) {
    if (!Array.isArray(point)) continue;
    const lng = num(point[0]);
    const lat = num(point[1]);
    if (lng !== undefined && lat !== undefined) line.push([lng, lat]);
  }
  return line;
}

/**
 * つないだ 1 本の帰属表記を、出どころごとに分ける。区切りは「 / 」「|」「・」（この口の応答の決まり）。
 * 括弧の中・タグの中・要素の中（`<a>…</a>`）と、空白に挟まれていない「/」（URL の中）では分けない。
 */
export function splitAttribution(value: string): string[] {
  const parts: string[] = [];
  let current = "";
  let paren = 0;
  let element = 0;
  let i = 0;
  const push = () => {
    const part = current.trim();
    if (part) parts.push(part);
    current = "";
  };
  while (i < value.length) {
    const ch = value[i];
    if (ch === "<") {
      const end = value.indexOf(">", i);
      if (end > i) {
        const tag = value.slice(i, end + 1);
        if (/^<\//.test(tag)) element = Math.max(0, element - 1);
        else if (
          /^<[a-zA-Z]/.test(tag) &&
          !/\/>$/.test(tag) &&
          !/^<br\b/i.test(tag)
        )
          element++;
        current += tag;
        i = end + 1;
        continue;
      }
    }
    if (ch === "(" || ch === "（") paren++;
    else if (ch === ")" || ch === "）") paren = Math.max(0, paren - 1);
    if (paren === 0 && element === 0) {
      if (ch === "|" || ch === "・" || ch === "｜") {
        push();
        i++;
        continue;
      }
      if (
        (ch === "/" || ch === "／") &&
        /\s/.test(value[i - 1] ?? "") &&
        /\s/.test(value[i + 1] ?? "")
      ) {
        push();
        i++;
        continue;
      }
    }
    current += ch;
    i++;
  }
  push();
  return parts;
}

function toSearchResult(value: unknown): LocationSearchResult | null {
  if (!isObject(value)) return null;
  const name = text(value.name);
  const lat = num(value.lat);
  const lon = num(value.lon);
  if (name === undefined || lat === undefined || lon === undefined) return null;
  const result: LocationSearchResult = {
    name,
    group: text(value.group) ?? "other",
    lnglat: [lon, lat]
  };
  const id = text(value.id);
  if (id !== undefined) result.id = id;
  const detail = text(value.detail);
  if (detail !== undefined) result.detail = detail;
  // 帰属表記は、出どころごとに分けた並び（attributions）があればそれを使う。無い応答（つないだ 1 本の
  // 文字列だけの形）では、文字列を区切りで分ける
  const listed = Array.isArray(value.attributions)
    ? value.attributions.filter(
        (a): a is string => typeof a === "string" && a.trim() !== ""
      )
    : [];
  const attribution = text(value.attribution);
  if (listed.length > 0) result.attributions = listed;
  else if (attribution !== undefined) {
    const parts = splitAttribution(attribution);
    if (parts.length > 1) result.attributions = parts;
    else result.attribution = parts[0] ?? attribution;
  }
  if (value.best === true) result.best = true;
  if (isObject(value.extra)) {
    const { opening_hours: openingHours, ...rest } = value.extra;
    const extra: NonNullable<LocationSearchResult["extra"]> = { ...rest };
    if (typeof openingHours === "string") extra.openingHours = openingHours;
    if (Object.keys(extra).length) result.extra = extra;
  }
  return result;
}

/** 乗り換えの区間の手段を、"walk"・"bus"・"rail"・"other" に寄せる。 */
function legMode(value: unknown): string {
  const mode = typeof value === "string" ? value.toLowerCase() : "";
  if (mode === "walk") return "walk";
  if (/bus|coach/.test(mode)) return "bus";
  if (/rail|subway|tram|metro|train|monorail|suburban/.test(mode))
    return "rail";
  return "other";
}

function toLeg(value: unknown): LocationRouteLeg | null {
  if (!isObject(value)) return null;
  const leg: LocationRouteLeg = {
    mode: legMode(value.mode),
    line: toLine(value.line)
  };
  const label = text(value.route);
  if (label !== undefined) leg.label = label;
  const from = text(value.from);
  if (from !== undefined) leg.from = from;
  const to = text(value.to);
  if (to !== undefined) leg.to = to;
  const minutes = num(value.minutes);
  if (minutes !== undefined) leg.minutes = minutes;
  return leg;
}

function toItinerary(value: unknown): LocationRoute | null {
  if (!isObject(value) || !Array.isArray(value.legs)) return null;
  const route: LocationRoute = {
    legs: value.legs
      .map(toLeg)
      .filter((leg): leg is LocationRouteLeg => leg !== null)
  };
  const minutes = num(value.minutes);
  if (minutes !== undefined) route.minutes = minutes;
  const km = num(value.km);
  if (km !== undefined) route.km = km;
  const start = text(value.start);
  if (start !== undefined) route.start = start;
  const end = text(value.end);
  if (end !== undefined) route.end = end;
  return route;
}

function attributionsOf(body: Json, fallback: string[]): string[] {
  const own = Array.isArray(body.attributions)
    ? body.attributions.filter(
        (a): a is string => typeof a === "string" && a.trim() !== ""
      )
    : [];
  return own.length ? own : fallback;
}

/** 起こしの応答を ready か warming に写す。 */
function isAwake(body: unknown): boolean {
  if (!isObject(body)) return false;
  const states = Object.values(body)
    .filter(isObject)
    .map(part => part.state);
  return states.length > 0 && states.every(state => state === "warm");
}

/**
 * 位置検索の提供元の参照実装を作る。作るだけでは通信しない。
 *
 * | メソッド | 呼ぶ口 |
 * |---|---|
 * | `warm` | `POST /api/warm` |
 * | `search` | `GET /api/search?q=&near=緯度,経度&view=西,南,東,北` |
 * | `route`（`walk`） | `GET /api/walk?from=緯度,経度&to=緯度,経度` |
 * | `route`（`transit`） | `GET /api/transit?from=緯度,経度&to=緯度,経度&time=ISO8601` |
 * | `reverse` | `GET /api/reverse?lat=緯度&lon=経度` |
 *
 * 座標の並びは、向きで違う:
 *   - 口へ送る点（`near`・`from`・`to`）は「緯度,経度」の文字列。`reverse` は `lat` と `lon` を別の引数で送る。
 *     提供元の型（`LocationLngLat`）は [経度, 緯度] なので、ここで並べ替えて送る。
 *   - 口が返す線（徒歩の `line`、乗り換えの `itineraries[].legs[].line`・`direct[].legs[].line`）は
 *     [[経度, 緯度], …]（GeoJSON と同じ順）。並べ替えずに `LocationRouteLeg.line` へ写す。
 *   - 検索の結果の点は、名前の付いた欄（`lat`・`lon`）で返る。`lnglat: [lon, lat]` に写す。
 *
 * 乗り換えの応答は、乗り換えの案（`itineraries[]`）と、乗り物を使わない直行の案（`direct[]`）を持つ。
 * どちらも `routes[]` に入れる（乗り換えの案が先）。
 *
 * どの要求にもヘッダ `X-Ino-Key` で鍵を付ける。失敗は `LocationProviderError` で投げる:
 * 401 → `unauthorized`・403 → `forbidden`・429 → `rate-limited`・通信できない → `unreachable`・
 * そのほか → `failed`。
 */
export function createInoProvider(
  options: InoProviderOptions
): MaplatLocationProvider {
  const apiKey = typeof options?.apiKey === "string" ? options.apiKey : "";
  const origin = resolveOrigin(options?.origin);
  const customFetch = options?.fetch;

  const request = async (
    method: "GET" | "POST",
    path: string,
    params: Record<string, string | undefined>,
    context: LocationCallContext
  ): Promise<unknown> => {
    if (!apiKey) throw new LocationProviderError("unauthorized", "no api key");
    // 関数として呼ぶ（オブジェクトのメソッドとして呼ぶと、ブラウザの fetch は this の違いで失敗する）
    const send =
      customFetch ?? (typeof fetch === "function" ? fetch : undefined);
    if (!send)
      throw new LocationProviderError("failed", "fetch is unavailable");
    const query = new URLSearchParams();
    for (const [key, value] of Object.entries(params))
      if (value !== undefined) query.set(key, value);
    const search = query.toString();
    const url = `${origin}${path}${search ? `?${search}` : ""}`;
    let response: Response;
    try {
      response = await send(url, {
        method,
        headers: { [INO_KEY_HEADER]: apiKey },
        signal: context?.signal
      });
    } catch (error) {
      // 取り消し・時間切れは呼び手（セッション）が決めるので、そのまま渡す
      if (context?.signal?.aborted) throw error;
      const message =
        isObject(error) || error instanceof Error
          ? String((error as { message?: unknown }).message)
          : String(error);
      throw new LocationProviderError(
        (error as { name?: unknown } | null)?.name === "TypeError"
          ? "unreachable"
          : "failed",
        message
      );
    }
    let body: unknown;
    try {
      body = await response.json();
    } catch (error) {
      if (context?.signal?.aborted) throw error;
      body = undefined;
    }
    if (!response.ok) throw errorOf(response, body);
    if (isObject(body) && typeof body.error === "string")
      throw new LocationProviderError("failed", body.error);
    if (body === undefined)
      throw new LocationProviderError("failed", "malformed response");
    return body;
  };

  return {
    id: "ino",
    timeoutMs: TIMEOUT_MS,
    routeModes: ["walk", "transit"],
    async warm(context): Promise<LocationWarmState> {
      const body = await request("POST", "/api/warm", { wake: "1" }, context);
      return isAwake(body) ? "ready" : "warming";
    },
    async search(query, context): Promise<LocationSearchResponse> {
      const body = await request(
        "GET",
        "/api/search",
        {
          q: query.text,
          near: query.near ? latLng(query.near) : undefined,
          view: query.view ? query.view.join(",") : undefined
        },
        context
      );
      if (!isObject(body) || !Array.isArray(body.results))
        throw new LocationProviderError("failed", "malformed response");
      const response: LocationSearchResponse = {
        results: body.results
          .map(toSearchResult)
          .filter((r): r is LocationSearchResult => r !== null)
      };
      const attributions = attributionsOf(body, []);
      if (attributions.length) response.attributions = attributions;
      return response;
    },
    async route(query, context): Promise<LocationRouteResponse> {
      if (query.mode === "transit") {
        const body = await request(
          "GET",
          "/api/transit",
          {
            from: latLng(query.from),
            to: latLng(query.to),
            time: query.departAt || new Date().toISOString()
          },
          context
        );
        // 候補は、乗り換えの案（itineraries）と、乗り物を使わない直行の案（direct）。どちらも同じ形
        if (
          !isObject(body) ||
          !(Array.isArray(body.itineraries) || Array.isArray(body.direct))
        )
          throw new LocationProviderError("failed", "malformed response");
        const plans = [
          ...(Array.isArray(body.itineraries) ? body.itineraries : []),
          ...(Array.isArray(body.direct) ? body.direct : [])
        ];
        return {
          routes: plans
            .map(toItinerary)
            .filter((r): r is LocationRoute => r !== null),
          attributions: attributionsOf(body, [OSM_ATTRIBUTION])
        };
      }
      const body = await request(
        "GET",
        "/api/walk",
        { from: latLng(query.from), to: latLng(query.to) },
        context
      );
      if (!isObject(body))
        throw new LocationProviderError("failed", "malformed response");
      const route: LocationRoute = {
        legs: [{ mode: "walk", line: toLine(body.line) }]
      };
      const minutes = num(body.minutes);
      if (minutes !== undefined) route.minutes = minutes;
      const km = num(body.km);
      if (km !== undefined) route.km = km;
      if (Array.isArray(body.steps))
        route.steps = body.steps
          .map(step => (isObject(step) ? text(step.text) : undefined))
          .filter((t): t is string => t !== undefined)
          .map(t => ({ text: t }));
      return {
        routes: [route],
        attributions: attributionsOf(body, [OSM_ATTRIBUTION])
      };
    },
    async reverse(point, context): Promise<LocationReverseResult | null> {
      const body = await request(
        "GET",
        "/api/reverse",
        { lat: String(point[1]), lon: String(point[0]) },
        context
      );
      if (!isObject(body)) return null;
      const parts: Record<string, string> = {};
      for (const key of ["pref", "city", "chome"]) {
        const value = text(body[key]);
        if (value !== undefined) parts[key] = value;
      }
      const label = Object.values(parts).join("");
      return label ? { label, parts } : null;
    }
  };
}
