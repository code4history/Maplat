// <maplat-ui> の検索のパネルの、経路の表示（part="route"）。検索の一覧と入れ替わって、同じパネルの中に出る。
// 目的地は選んだ結果（提供元の結果か、この地図のマーカー）、出発地は現在地か地図の中心。手段は徒歩が既定で、
// 提供元が受けるときだけ「バス・電車」に切り替えられる。
//
// 提供元を呼ぶのは headless のセッション（createLocationSession）を通してだけ。渡すのは、出発地と目的地の
// 経緯度と手段の 3 つ（目的地がマーカーでも、名前・説明は渡さない）。
// 現在地の取得は、ここからは始めない（GPS のボタンで始めた位置が分かっているときだけ、出発地に選べる）。
//
// 提供元の値は信頼しない: 路線の名前・乗り降りの場所・道順の文は文字として入れ、線の色は #rrggbb のときだけ使う
// （headless の routeLegStroke）。
import type { Localized } from "@maplat/core/common";
import {
  collectAttributions,
  isLocationAbortError,
  isLocationProviderError,
  routeLegStroke,
  ROUTE_CASING_STROKE,
  type LocationLegStroke,
  type LocationLngLat,
  type LocationProviderError,
  type LocationRoute,
  type LocationRouteLeg,
  type LocationRouteMode,
  type LocationSession,
  type MaplatLocationProvider
} from "../headless/location";
import { PLACE_SLOW_MS } from "./search-places";

/** 経路の目的地。 */
export interface RouteDestination {
  name: string;
  lnglat: LocationLngLat;
  /** 目的地の結果を返した提供元（マーカーが目的地のときは無い）。 */
  providerId?: string;
}

/** 地図に描く線（区間 1 つ）。 */
export interface RouteLine {
  lnglats: LocationLngLat[];
  stroke: LocationLegStroke;
  /** 線の下に敷く白い縁（どの背景の上でも線が埋もれないように）。 */
  casing: LocationLegStroke;
}

/** 経路の表示が要素から受ける口。 */
export interface RouteHost {
  t(key: string, option?: object): string;
  translateText(fragment?: Localized): string | undefined;
  /** 提供元のセッション（提供元が 1 つも無ければ null）。 */
  session(): LocationSession | null;
  /** 今の地図の中心。 */
  center(): LocationLngLat | undefined;
  /** 現在地（位置の取得が始まっていて、位置が分かっているときだけ）。 */
  gpsLngLat(): LocationLngLat | null;
  /**
   * 位置の取得を始める（「現在地」を出発地に選んだとき）。始めた・もう始まっている（答えを待つ）・この端末では
   * 使えない、のどれか。結果は `gpsChanged`（位置が分かった）か `gpsFailed`（理由の種類つき）で届く。
   */
  startGps(): "started" | "waiting" | "unsupported";
  /** 位置が取れなかった理由の文（今の言語。`gpsFailed` で渡された種類から）。 */
  gpsReason(code: string): string;
  /**
   * 経路の全体を、板に隠れていない範囲へ収める。`reset` が真（新しく経路を調べた）なら、利用者が地図を
   * 動かした記録を消して収める。偽（候補を替えた）で、利用者がその後に地図を動かしていたら、動かさない。
   */
  fitRoute(points: LocationLngLat[], reset: boolean): void;
  /** 要素が地図を動かしている最中か（経路を収めている間。この間の動きは、利用者が動かしたことにしない）。 */
  movingMap(): boolean;
  /** 地図の経路の線を、渡した並びに置き換える（空なら消す）。 */
  showRoute(lines: RouteLine[]): void;
  /** 点が今の地図の範囲の外か（範囲を持たない地図では、外としない）。 */
  outside(lnglat: LocationLngLat): "inside" | "outside" | "outside-hidden";
}

/** 候補の一覧に出す数の上限。 */
export const ROUTE_OPTIONS_MAX = 6;

/** 画面が切り替えに出す手段（提供元の routeModes にあっても、知らない手段は出さない）。 */
const KNOWN_MODES: readonly LocationRouteMode[] = ["walk", "transit"];

/** 地図の中心が、これより動いたら「いまの地図の中心で調べ直す」を出す（度。数 m）。 */
const MOVED_DEG = 0.00005;

/** パネルの骨組みのうち、経路の表示。 */
export const ROUTE_TEMPLATE = `
    <div class="search-route" part="route" hidden>
      <div class="route-head">
        <button type="button" class="route-back" part="route-back"></button>
        <h5 class="route-title" part="route-title"></h5>
      </div>
      <p class="route-status" part="route-status" role="status" aria-live="polite"></p>
      <p class="route-error" part="route-error" role="alert" hidden><span class="route-error-text"></span><button type="button" class="route-retry" part="route-retry"></button></p>
      <p class="route-summary" part="route-summary" hidden></p>
      <div class="route-options" part="route-options" role="radiogroup" hidden></div>
      <ol class="route-legs" part="route-legs" hidden></ol>
      <details class="route-steps" part="route-steps" hidden><summary></summary><ol></ol></details>
      <p class="route-outside-note" part="route-outside-note" hidden></p>
      <div class="route-choice route-origin-row">
        <span class="route-choice-label route-origin-label" id="route-origin-label"></span>
        <div class="route-radios route-origin" part="route-origin" role="radiogroup" aria-labelledby="route-origin-label"></div>
      </div>
      <p class="route-origin-note" part="route-origin-note" id="route-origin-note" hidden></p>
      <button type="button" class="route-recenter" part="route-recenter" hidden></button>
      <div class="route-choice route-mode-row" hidden>
        <span class="route-choice-label route-mode-label" id="route-mode-label"></span>
        <div class="route-radios route-mode" part="route-mode" role="radiogroup" aria-labelledby="route-mode-label"></div>
      </div>
      <div class="route-foot">
        <button type="button" class="route-clear" part="route-clear"></button>
      </div>
    </div>`;

interface RouteParts {
  root: HTMLElement;
  back: HTMLButtonElement;
  title: HTMLElement;
  originLabel: HTMLElement;
  origin: HTMLElement;
  originNote: HTMLElement;
  recenter: HTMLButtonElement;
  modeRow: HTMLElement;
  modeLabel: HTMLElement;
  mode: HTMLElement;
  status: HTMLElement;
  error: HTMLElement;
  errorText: HTMLElement;
  retry: HTMLButtonElement;
  summary: HTMLElement;
  options: HTMLElement;
  legs: HTMLElement;
  steps: HTMLDetailsElement;
  stepsSummary: HTMLElement;
  stepsList: HTMLElement;
  outsideNote: HTMLElement;
  clear: HTMLButtonElement;
}

type Origin = "gps" | "center";
type State = "idle" | "pending" | "ok" | "none" | "error";

interface Choice<T extends string> {
  value: T;
  label: string;
  disabled?: boolean;
  describedBy?: string;
}

function isLngLat(value: unknown): value is LocationLngLat {
  return (
    Array.isArray(value) &&
    typeof value[0] === "number" &&
    typeof value[1] === "number" &&
    Number.isFinite(value[0]) &&
    Number.isFinite(value[1]) &&
    // [経度, 緯度] の範囲（並びが逆の点は、緯度が範囲を超えるので描かない）
    Math.abs(value[0]) <= 180 &&
    Math.abs(value[1]) <= 90
  );
}

function legKind(leg: LocationRouteLeg): "walk" | "bus" | "rail" | "other" {
  const mode = typeof leg?.mode === "string" ? leg.mode.toLowerCase() : "";
  return mode === "walk" || mode === "bus" || mode === "rail" ? mode : "other";
}

/**
 * 時刻（ISO 8601）を「時:分」にする。読めなければ undefined。
 * 「+09:00」のように時差が書いてあるときは、書いてある時刻をそのまま使う（経路の土地の時刻。見ている人の
 * 端末の時間帯に直すと、国外から見たときに駅の時刻表とずれる）。時差が無い・「Z」のときは、端末の時間帯で読む。
 */
function clock(value: unknown): string | undefined {
  if (typeof value !== "string" || !value) return undefined;
  const at = new Date(value);
  if (Number.isNaN(at.getTime())) return undefined;
  const wall =
    /T(\d{2}):(\d{2})(?::\d{2}(?:\.\d+)?)?[+-]\d{2}(?::?\d{2})?$/.exec(
      value.trim()
    );
  if (wall) return `${Number(wall[1])}:${wall[2]}`;
  return `${at.getHours()}:${String(at.getMinutes()).padStart(2, "0")}`;
}

function finite(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value) && value >= 0;
}

export class RouteView {
  #host: RouteHost;
  #el: RouteParts;
  /** 経路・線・帰属表記が変わった（パネルが、帰属表記と配置を合わせる）。 */
  #onChange: () => void;
  #onBack: () => void;
  #onClear: () => void;
  #dest: RouteDestination | null = null;
  #provider: MaplatLocationProvider | null = null;
  #origin: Origin = "center";
  #mode: LocationRouteMode = "walk";
  /** 出発地に使う地図の中心（選んだ時点の中心）。 */
  #centerFrom: LocationLngLat | undefined;
  /** 最後に調べ始めたときの、地図の中心（その後に地図を動かしたかを見る）。 */
  #centerAtQuery: LocationLngLat | undefined;
  /** 最後に調べたときの出発地。 */
  #fromUsed: LocationLngLat | undefined;
  #state: State = "idle";
  #routes: LocationRoute[] = [];
  #selected = 0;
  #error: LocationProviderError | null = null;
  #attributions: string[] = [];
  #seq = 0;
  /** 出発地の切り替えを描いたときの「現在地が分かるか」。 */
  #gpsShown = false;
  #slow = false;
  #slowTimer: ReturnType<typeof setTimeout> | undefined;
  /** 現在地の取得の状態（待っている・取れなかった理由の種類）。 */
  #gpsWait: "idle" | "waiting" | "failed" = "idle";
  #gpsFailure = "";
  /** 開いてから最初の答えか（地図を動かした記録を消して収める）。 */
  #fitReset = true;

  constructor(
    root: HTMLElement,
    host: RouteHost,
    onChange: () => void,
    onBack: () => void,
    onClear: () => void
  ) {
    this.#host = host;
    this.#onChange = onChange;
    this.#onBack = onBack;
    this.#onClear = onClear;
    const q = <T extends Element = HTMLElement>(selector: string) =>
      root.querySelector(selector) as T;
    this.#el = {
      root,
      back: q<HTMLButtonElement>(".route-back"),
      title: q(".route-title"),
      originLabel: q(".route-origin-label"),
      origin: q(".route-origin"),
      originNote: q(".route-origin-note"),
      recenter: q<HTMLButtonElement>(".route-recenter"),
      modeRow: q(".route-mode-row"),
      modeLabel: q(".route-mode-label"),
      mode: q(".route-mode"),
      status: q(".route-status"),
      error: q(".route-error"),
      errorText: q(".route-error-text"),
      retry: q<HTMLButtonElement>(".route-retry"),
      summary: q(".route-summary"),
      options: q(".route-options"),
      legs: q(".route-legs"),
      steps: q<HTMLDetailsElement>(".route-steps"),
      stepsSummary: q(".route-steps summary"),
      stepsList: q(".route-steps ol"),
      outsideNote: q(".route-outside-note"),
      clear: q<HTMLButtonElement>(".route-clear")
    };
    const el = this.#el;
    el.back.addEventListener("click", () => this.#onBack());
    el.clear.addEventListener("click", () => this.#onClear());
    el.retry.addEventListener("click", () => {
      this.#query();
      el.back.focus({ preventScroll: true });
    });
    el.recenter.addEventListener("click", () => {
      // 押した時点の地図の中心を出発地にして調べ直す（押したボタンは消えるので、フォーカスは出発地の切り替えへ）
      this.#centerFrom = this.#host.center();
      this.#query();
      this.#focusChecked(el.origin);
    });
  }

  /** 経路の表示の要素。 */
  get element(): HTMLElement {
    return this.#el.root;
  }

  /** 目的地を持っている（経路を調べている・出している）。 */
  get active(): boolean {
    return this.#dest !== null;
  }

  get destination(): RouteDestination | null {
    return this.#dest;
  }

  get pending(): boolean {
    return this.#state === "pending";
  }

  /** 出している経路の出発地（経路が出ている間だけ）。 */
  get origin(): LocationLngLat | undefined {
    return this.#state === "ok" && this.#dest ? this.#fromUsed : undefined;
  }

  // ---- 提供元 ----

  #routeProviders(): MaplatLocationProvider[] {
    const session = this.#host.session();
    return session
      ? session.providers.filter(p => typeof p.route === "function")
      : [];
  }

  /** 経路を調べられる提供元が 1 つでもあるか（止まっているものも含む）。 */
  get available(): boolean {
    return this.#routeProviders().length > 0;
  }

  /**
   * 使う提供元: 目的地の結果を返した提供元が経路を持てばそれ、持たなければ（マーカーが目的地のときも）
   * 経路を持つ最初の提供元。鍵・サイトの失敗で止まっている提供元は使わない。
   */
  #pick(providerId?: string): MaplatLocationProvider | null {
    const session = this.#host.session();
    if (!session) return null;
    const usable = this.#routeProviders().filter(
      p => !session.disabled.has(p.id)
    );
    return usable.find(p => p.id === providerId) ?? usable[0] ?? null;
  }

  /** 経路を調べられない理由（調べられるなら null）。経路を持つ提供元が、鍵・サイトの失敗で全部止まっているとき。 */
  blockedReason(providerId?: string): string | null {
    const session = this.#host.session();
    const providers = this.#routeProviders();
    if (!session || providers.length === 0 || this.#pick(providerId))
      return null;
    // 鍵・サイトの失敗の詳しい理由は、見る人の画面には出さない（失敗したときに console へ出している）
    return this.#host.t("route.err_unavailable");
  }

  #providerName(provider: MaplatLocationProvider): string {
    return (
      this.#host.translateText(provider.name) || this.#host.t("search.service")
    );
  }

  #modes(): LocationRouteMode[] {
    const declared = this.#provider?.routeModes;
    const list = Array.isArray(declared) ? declared : ["walk"];
    return KNOWN_MODES.filter(mode => list.includes(mode));
  }

  // ---- 操作 ----

  /**
   * 目的地への経路を調べ始める。出発地は、現在地が分かっていれば現在地、そうでなければ地図の中心。
   * `center` は、出発地に使う地図の中心（無ければ今の中心）。行を開くと地図が目的地へ寄るので、
   * 呼び手は寄る前（検索を送ったとき）の中心を渡す。
   */
  open(dest: RouteDestination, center?: LocationLngLat) {
    this.#dest = {
      name: dest.name,
      lnglat: [dest.lnglat[0], dest.lnglat[1]],
      providerId: dest.providerId
    };
    this.#provider = this.#pick(dest.providerId);
    const modes = this.#modes();
    this.#mode = modes.includes("walk") ? "walk" : (modes[0] ?? "walk");
    this.#origin = this.#host.gpsLngLat() ? "gps" : "center";
    this.#centerFrom = isLngLat(center) ? center : this.#host.center();
    this.#gpsWait = "idle";
    this.#gpsFailure = "";
    this.#fitReset = true;
    this.#query();
  }

  /** 経路を消す（線・候補・帰属表記）。進行中の答えは捨てる。 */
  clear() {
    const had = this.#dest !== null;
    this.#seq++;
    this.#clearSlow();
    this.#dest = null;
    this.#provider = null;
    this.#state = "idle";
    this.#routes = [];
    this.#selected = 0;
    this.#error = null;
    this.#attributions = [];
    this.#gpsWait = "idle";
    this.#gpsFailure = "";
    if (had) this.#host.showRoute([]);
    this.render();
  }

  #clearSlow() {
    if (this.#slowTimer !== undefined) clearTimeout(this.#slowTimer);
    this.#slowTimer = undefined;
    this.#slow = false;
  }

  #from(): LocationLngLat | undefined {
    if (this.#origin === "gps") return this.#host.gpsLngLat() ?? undefined;
    return this.#centerFrom;
  }

  #query() {
    const dest = this.#dest;
    if (!dest) return;
    const seq = ++this.#seq;
    // 結果は題のすぐ下にある。出発地や手段を替えた（下の操作を押した）ときは、先頭へ戻して結果を見せる
    this.#el.root.scrollTop = 0;
    this.#clearSlow();
    this.#routes = [];
    this.#selected = 0;
    this.#error = null;
    this.#attributions = [];
    this.#centerAtQuery = this.#host.center();
    this.#host.showRoute([]);
    const session = this.#host.session();
    const provider = (this.#provider = this.#pick(dest.providerId));
    const from = this.#from();
    this.#fromUsed = from;
    if (!session || !provider || !from) {
      this.#state = "error";
      this.render();
      this.#onChange();
      return;
    }
    this.#state = "pending";
    this.#slowTimer = setTimeout(() => {
      if (seq !== this.#seq || this.#state !== "pending") return;
      this.#slow = true;
      this.render();
    }, PLACE_SLOW_MS);
    session
      .route(provider.id, { from, to: dest.lnglat, mode: this.#mode })
      .then(
        response => {
          if (seq !== this.#seq) return;
          this.#clearSlow();
          this.#routes = (Array.isArray(response.routes) ? response.routes : [])
            .filter(route => route && Array.isArray(route.legs))
            .slice(0, ROUTE_OPTIONS_MAX);
          this.#state = this.#routes.length > 0 ? "ok" : "none";
          // 経路の帰属表記（提供元のものと、応答のもの）。経路が無ければ出さない
          this.#attributions =
            this.#routes.length > 0
              ? collectAttributions([
                  provider.attributions,
                  response.attributions
                ])
              : [];
          const reset = this.#fitReset;
          this.#fitReset = false;
          this.#draw(reset);
          this.render();
          this.#onChange();
        },
        error => {
          if (seq !== this.#seq) return;
          this.#clearSlow();
          if (isLocationAbortError(error)) {
            // 取り消された（新しい検索が始まった等）: 失敗とは書かず、調べ直せる形で止まる
            this.#state = "idle";
          } else {
            this.#state = "error";
            this.#error = isLocationProviderError(error) ? error : null;
            // 提供元の言い分は画面に出さない（開発者向けに console にだけ出す）
            console.warn(
              `<maplat-ui>: location provider ${JSON.stringify(provider.id)} failed to find a route: ${
                this.#error ? this.#error.code : "failed"
              }${
                this.#error?.message && this.#error.message !== this.#error.code
                  ? ` (${this.#error.message})`
                  : ""
              }`
            );
          }
          this.render();
          this.#onChange();
        }
      );
    this.render();
    this.#onChange();
  }

  /**
   * 選んでいる候補を地図に描く（区間ごとの線と、その下の白い縁。点が 2 つに満たない区間は描かない）。描いたら、
   * 経路の全体（出発地・目的地・線）を、板に隠れていない範囲へ収める。
   */
  #draw(reset: boolean) {
    const route = this.#routes[this.#selected];
    const lines: RouteLine[] = [];
    for (const leg of route?.legs ?? []) {
      const lnglats = (Array.isArray(leg?.line) ? leg.line : [])
        .filter(isLngLat)
        .map(point => [point[0], point[1]] as LocationLngLat);
      if (lnglats.length < 2) continue;
      lines.push({
        lnglats,
        stroke: routeLegStroke(leg),
        casing: { ...ROUTE_CASING_STROKE }
      });
    }
    this.#host.showRoute(lines);
    const points = lines.flatMap(line => line.lnglats);
    if (this.#dest) points.push(this.#dest.lnglat);
    if (this.#fromUsed) points.push(this.#fromUsed);
    if (points.length > 0) this.#host.fitRoute(points, reset);
  }

  /** 経路に付ける帰属表記（経路を出している間だけ）。 */
  attributions(): string[] {
    return this.#state === "ok" ? [...this.#attributions] : [];
  }

  /**
   * 現在地が分かった・分からなくなった。「現在地」を選んで待っていたなら、分かった時点で、現在地を出発地にして
   * 調べる。そうでなければ、出発地の切り替えを合わせるだけ（勝手に調べ直さない）。
   */
  gpsChanged() {
    if (!this.#dest) return;
    if (this.#gpsWait === "waiting" && this.#host.gpsLngLat() !== null) {
      this.#gpsWait = "idle";
      this.#origin = "gps";
      this.#query();
      this.#focusChecked(this.#el.origin);
      return;
    }
    // 位置の更新は数秒ごとに届く。「現在地が分かる／分からない」が変わったときだけ描き直す
    // （切り替えのボタンを毎回作り直すと、押している途中のボタンが消えて、押したことにならない）
    if ((this.#host.gpsLngLat() !== null) !== this.#gpsShown) this.render();
  }

  /** 位置が取れなかった（断られた・時間切れ・範囲外など）。待っていたなら、理由を出す。出発地は替えない。 */
  gpsFailed(code: string) {
    if (!this.#dest || this.#gpsWait !== "waiting") return;
    this.#gpsWait = "failed";
    this.#gpsFailure = code;
    this.render();
  }

  /** 「現在地」を押した: 位置が分かっていればそれで調べ、分からなければ位置の取得を始めて待つ。 */
  #chooseGps() {
    if (this.#host.gpsLngLat() !== null) {
      this.#gpsWait = "idle";
      this.#origin = "gps";
      this.#query();
      return;
    }
    const started = this.#host.startGps();
    if (started === "unsupported") {
      this.#gpsWait = "failed";
      this.#gpsFailure = "unsupported";
    } else this.#gpsWait = "waiting";
    this.render();
  }

  /** 地図が動いた（地図の中心が出発地のとき、「いまの地図の中心で調べ直す」を出す）。 */
  viewMoved() {
    if (this.#dest) this.#syncRecenter();
  }

  /** 要素が地図を動かし終えた: いまの中心を、動かしたかどうかの比べ元にする（要素が動かした分は、動かしたことにしない）。 */
  rebaseView() {
    if (!this.#dest) return;
    this.#centerAtQuery = this.#host.center();
    this.#syncRecenter();
  }

  // ---- 描画 ----

  #syncRecenter() {
    // 要素が地図を動かしている間は、動いたことにしない（収め終わったら rebaseView が比べ元を直す）
    if (this.#host.movingMap()) return;
    const now = this.#host.center();
    const at = this.#centerAtQuery;
    const moved =
      !!now &&
      !!at &&
      (Math.abs(now[0] - at[0]) > MOVED_DEG ||
        Math.abs(now[1] - at[1]) > MOVED_DEG);
    this.#el.recenter.hidden = !(
      this.#dest !== null &&
      this.#origin === "center" &&
      this.#state !== "pending" &&
      moved
    );
  }

  #focusChecked(group: HTMLElement) {
    group
      .querySelector<HTMLElement>('[role="radio"][aria-checked="true"]')
      ?.focus({ preventScroll: true });
  }

  /**
   * 1 つを選ぶ切り替え（role="radiogroup"）。今の値を aria-checked で示し、矢印キーで移って選ぶ。
   * 押せない選択肢は、押せない形で出す（理由は呼び手がすぐ下に書く）。
   */
  #radios<T extends string>(
    group: HTMLElement,
    choices: Choice<T>[],
    current: T,
    pick: (value: T) => void
  ) {
    const focused =
      group.contains((group.getRootNode() as Document).activeElement) || false;
    group.replaceChildren();
    const buttons: HTMLButtonElement[] = [];
    // Tab で入る先は、選んでいる選択肢。それが押せないとき（現在地が分からなくなった）は、押せる最初の選択肢
    const entry =
      choices.find(c => c.value === current && !c.disabled) ??
      choices.find(c => !c.disabled);
    for (const choice of choices) {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "route-radio";
      button.setAttribute("role", "radio");
      button.dataset.value = choice.value;
      const checked = choice.value === current;
      button.setAttribute("aria-checked", checked ? "true" : "false");
      button.tabIndex = choice === entry ? 0 : -1;
      button.textContent = choice.label;
      if (choice.disabled) {
        button.disabled = true;
        if (choice.describedBy)
          button.setAttribute("aria-describedby", choice.describedBy);
      } else {
        button.addEventListener("click", () => {
          if (choice.value !== current) pick(choice.value);
          this.#focusChecked(group);
        });
        buttons.push(button);
      }
      group.appendChild(button);
    }
    group.onkeydown = evt => {
      const step =
        evt.key === "ArrowRight" || evt.key === "ArrowDown"
          ? 1
          : evt.key === "ArrowLeft" || evt.key === "ArrowUp"
            ? -1
            : 0;
      if (step === 0 || buttons.length < 2) return;
      const index = buttons.findIndex(b => b.dataset.value === current);
      const next = buttons[(index + step + buttons.length) % buttons.length];
      evt.preventDefault();
      next.click();
    };
    if (focused) this.#focusChecked(group);
  }

  /** 経路 1 件のまとめ（「徒歩 12 分 · 0.9 km」「バス・電車 34 分 · 10:05 発 → 10:39 着」）。 */
  #summaryOf(route: LocationRoute): string {
    const t = (key: string, option?: object) => this.#host.t(key, option);
    const legs = Array.isArray(route.legs) ? route.legs : [];
    const walkOnly =
      legs.length > 0
        ? legs.every(leg => legKind(leg) === "walk")
        : this.#mode === "walk";
    const parts: string[] = [];
    if (finite(route.minutes))
      parts.push(
        t("route.minutes", { count: Math.max(1, Math.round(route.minutes)) })
      );
    if (finite(route.km))
      parts.push(
        t("route.km", {
          km:
            route.km < 10
              ? String(Math.round(route.km * 10) / 10)
              : String(Math.round(route.km))
        })
      );
    const start = clock(route.start);
    const end = clock(route.end);
    if (start && end) parts.push(t("route.times", { start, end }));
    const label = t(walkOnly ? "route.mode_walk" : "route.mode_transit");
    return parts.length > 0 ? `${label} ${parts.join(" · ")}` : label;
  }

  /** 区間の呼び名（手段と、路線の名前）。 */
  #legName(leg: LocationRouteLeg): string {
    const mode = this.#host.t(`route.leg_${legKind(leg)}`);
    return typeof leg.label === "string" && leg.label
      ? `${mode} ${leg.label}`
      : mode;
  }

  #statusText(): string {
    const t = (key: string) => this.#host.t(key);
    if (this.#state === "pending") {
      if (!this.#slow) return t("route.searching");
      // 起こしの口を持つ提供元は、時間がかかる理由（準備中）を書く
      return t(
        typeof this.#provider?.warm === "function"
          ? "search.preparing"
          : "route.slow"
      );
    }
    if (this.#state === "none") return t("route.none");
    return "";
  }

  #errorText(): string {
    const provider = this.#provider;
    const name = provider
      ? this.#providerName(provider)
      : this.#host.t("search.service");
    const t = (key: string) => this.#host.t(key, { name });
    switch (this.#error?.code) {
      case "unauthorized":
      case "forbidden":
        // 鍵・サイトの失敗の詳しい理由は、見る人の画面には出さない（失敗したときに console へ出している）
        return t("route.err_unavailable");
      case "rate-limited":
        if (this.#error.reason === "daily-limit")
          return t("search.err_daily_limit");
        if (this.#error.reason === "monthly-limit")
          return t("search.err_monthly_limit");
        return t("search.err_rate_limited");
      case "unreachable":
        return t("route.err_unreachable");
      default:
        return t("route.err_failed");
    }
  }

  /** 文言を今の言語で入れ直す。 */
  renderTexts() {
    this.render();
  }

  render() {
    const el = this.#el;
    const t = (key: string, option?: object) => this.#host.t(key, option);
    el.back.textContent = t("route.back");
    el.clear.textContent = t("route.clear");
    el.retry.textContent = t("route.retry");
    el.recenter.textContent = t("route.recenter");
    el.originLabel.textContent = t("route.origin");
    el.modeLabel.textContent = t("route.mode");
    el.stepsSummary.textContent = t("route.steps");
    el.options.setAttribute("aria-label", t("route.options"));
    const dest = this.#dest;
    if (!dest) {
      el.title.textContent = "";
      el.status.textContent = "";
      el.error.hidden = true;
      el.summary.hidden = true;
      el.options.hidden = true;
      el.legs.hidden = true;
      el.steps.hidden = true;
      el.outsideNote.hidden = true;
      el.recenter.hidden = true;
      return;
    }
    // 目的地の名前は信頼できない値（POI のデータ・提供元の答え）: 文字として入れる
    el.title.textContent = t("route.to", { name: dest.name });

    // 出発地: 現在地（分かっているときだけ押せる）と、地図の中心
    const gps = this.#host.gpsLngLat() !== null;
    this.#gpsShown = gps;
    this.#radios<Origin>(
      el.origin,
      [
        {
          value: "gps",
          label: t("route.origin_gps"),
          describedBy: "route-origin-note"
        },
        { value: "center", label: t("route.origin_center") }
      ],
      this.#origin,
      value => {
        this.#gpsWait = "idle";
        if (value === "gps") {
          this.#chooseGps();
          return;
        }
        this.#origin = value;
        // 「地図の中心」は、選んだ時点の中心を使う。ただし、行を開くと地図は目的地へ寄っているので、
        // 目的地の上にあるだけの中心は使わない（出発地と目的地が同じ点になる）。その間は、最初に決めた
        // 中心（検索を送ったときの中心）のまま
        if (value === "center") {
          const now = this.#host.center();
          const to = this.#dest?.lnglat;
          const atDestination =
            !!now &&
            !!to &&
            Math.abs(now[0] - to[0]) <= MOVED_DEG &&
            Math.abs(now[1] - to[1]) <= MOVED_DEG;
          if (now && !atDestination) this.#centerFrom = now;
        }
        this.#query();
      }
    );
    // 現在地を調べている間・取れなかったときは、その旨と理由を書く（出発地は、別のものを選べる）
    const note =
      this.#gpsWait === "waiting"
        ? t("route.gps_waiting")
        : this.#gpsWait === "failed"
          ? this.#gpsFailure === "unsupported"
            ? t("route.gps_unsupported")
            : t("route.gps_failed", {
                reason: this.#host.gpsReason(this.#gpsFailure)
              })
          : "";
    el.originNote.textContent = note;
    el.originNote.hidden = note === "";

    // 手段: 使う提供元が受けるものだけ。1 つしか無ければ切り替えを出さない
    const modes = this.#modes();
    el.modeRow.hidden = modes.length < 2;
    if (modes.length >= 2)
      this.#radios<LocationRouteMode>(
        el.mode,
        modes.map(mode => ({ value: mode, label: t(`route.mode_${mode}`) })),
        this.#mode,
        value => {
          this.#mode = value;
          this.#query();
        }
      );
    else el.mode.replaceChildren();

    el.status.textContent = this.#statusText();
    const failed = this.#state === "error" || this.#state === "idle";
    el.error.hidden = !failed;
    if (failed) {
      // 取り消されて止まっているときは、理由は書かずに「もう一度調べる」だけを出す
      el.errorText.textContent =
        this.#state === "error" ? this.#errorText() : "";
      const code = this.#error?.code;
      // 鍵・サイトの失敗は直しようが無いので、理由だけ
      el.retry.hidden = code === "unauthorized" || code === "forbidden";
      if (this.#state === "error") el.error.setAttribute("role", "alert");
      else el.error.removeAttribute("role");
    }

    const route = this.#state === "ok" ? this.#routes[this.#selected] : null;
    // 候補が複数あれば、一覧から選ぶ（地図に描くのは選んだ 1 件）
    const many = this.#state === "ok" && this.#routes.length > 1;
    // まとめ（所要時間・距離・時刻）。候補の一覧を出すときは、選んでいる行が同じことを書くので出さない
    el.summary.hidden = !route || many;
    el.summary.textContent = route ? this.#summaryOf(route) : "";

    el.options.hidden = !many;
    if (many) {
      const focused = el.options.contains(
        (el.options.getRootNode() as Document).activeElement
      );
      el.options.replaceChildren();
      const buttons: HTMLButtonElement[] = [];
      this.#routes.forEach((option, index) => {
        const button = document.createElement("button");
        button.type = "button";
        button.className = "route-option";
        button.setAttribute("part", "route-option");
        button.setAttribute("role", "radio");
        const checked = index === this.#selected;
        button.setAttribute("aria-checked", checked ? "true" : "false");
        button.tabIndex = checked ? 0 : -1;
        const head = document.createElement("span");
        head.className = "route-option-summary";
        head.textContent = this.#summaryOf(option);
        button.appendChild(head);
        const chain = (Array.isArray(option.legs) ? option.legs : [])
          .map(leg => this.#legName(leg))
          .join(" → ");
        if (chain) {
          const sub = document.createElement("span");
          sub.className = "route-option-legs";
          // 路線の名前は提供元の値: 文字として入れる
          sub.textContent = chain;
          button.appendChild(sub);
        }
        button.addEventListener("click", () => this.#select(index));
        buttons.push(button);
        el.options.appendChild(button);
      });
      el.options.onkeydown = evt => {
        const step =
          evt.key === "ArrowDown" || evt.key === "ArrowRight"
            ? 1
            : evt.key === "ArrowUp" || evt.key === "ArrowLeft"
              ? -1
              : 0;
        if (step === 0) return;
        evt.preventDefault();
        this.#select((this.#selected + step + buttons.length) % buttons.length);
      };
      if (focused) this.#focusChecked(el.options);
    } else el.options.replaceChildren();

    // 区間の一覧（色の印は地図の線と同じ色。徒歩は点線。色だけに頼らず、手段の名前を並べる）
    const legs = route && Array.isArray(route.legs) ? route.legs : [];
    const showLegs =
      legs.length > 1 || legs.some(leg => legKind(leg) !== "walk");
    el.legs.hidden = !showLegs;
    el.legs.replaceChildren();
    if (showLegs)
      for (const leg of legs) {
        const li = document.createElement("li");
        li.className = "route-leg";
        li.dataset.mode = legKind(leg);
        const swatch = document.createElement("span");
        swatch.className = "route-leg-swatch";
        swatch.setAttribute("aria-hidden", "true");
        swatch.style.setProperty("--_leg-color", routeLegStroke(leg).color);
        const text = document.createElement("span");
        text.className = "route-leg-text";
        const name = document.createElement("span");
        name.className = "route-leg-name";
        name.textContent = this.#legName(leg);
        text.appendChild(name);
        const { from: boarding, to: alighting } = leg;
        const ends = [boarding, alighting].filter(
          (end): end is string => typeof end === "string" && end !== ""
        );
        if (ends.length > 0) {
          const sub = document.createElement("span");
          sub.className = "route-leg-ends";
          sub.textContent = ends.join(" → ");
          text.appendChild(sub);
        }
        li.append(swatch, text);
        if (finite(leg.minutes)) {
          const minutes = document.createElement("span");
          minutes.className = "route-leg-minutes";
          minutes.textContent = t("route.minutes", {
            count: Math.max(1, Math.round(leg.minutes))
          });
          li.appendChild(minutes);
        }
        el.legs.appendChild(li);
      }

    // 道順の文（閉じた details）
    const steps = (route && Array.isArray(route.steps) ? route.steps : [])
      .map(step => (typeof step?.text === "string" ? step.text : ""))
      .filter(text => text !== "");
    el.steps.hidden = steps.length === 0;
    el.stepsList.replaceChildren();
    for (const text of steps) {
      const li = document.createElement("li");
      li.textContent = text;
      el.stepsList.appendChild(li);
    }
    // 古地図の範囲の外へ出る経路: 線は前面の地図の変換を外へ延ばした位置に描かれ、背面の地図の道とは
    // 合わなくなる（外へ離れるほど大きくずれる）。出発地か目的地が範囲の外なら、その旨を書く
    const outside =
      !!route &&
      [dest.lnglat, this.#fromUsed].some(
        point => !!point && this.#host.outside(point) !== "inside"
      );
    el.outsideNote.hidden = !outside;
    el.outsideNote.textContent = outside ? t("route.outside_note") : "";
    this.#syncRecenter();
  }

  #select(index: number) {
    if (index === this.#selected || !this.#routes[index]) {
      this.#focusChecked(this.#el.options);
      return;
    }
    this.#selected = index;
    this.#draw(false);
    this.render();
    this.#focusChecked(this.#el.options);
  }

  /** 経路の表示に入ったとき、フォーカスを「検索結果に戻る」へ移す。 */
  focus() {
    this.#el.back.focus({ preventScroll: true });
  }
}
