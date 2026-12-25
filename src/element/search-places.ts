// <maplat-ui> の検索のパネルの、検索・経路の提供元（location provider）の部分。
// 提供元を呼ぶのは、ここだけ（パネルの本体 search.ts と、マーカーの検索 headless/poi-search は通信の口を持たない）。
// 呼ぶのは、headless のセッション（createLocationSession）を通してだけ。提供元へ渡すのは、入れた語・地図の中心・
// 表示範囲の 3 つ（地図に載っているマーカーの中身は渡さない）。
//
// 提供元の値は信頼しない: 名前・補足は文字として入れ、帰属表記は狭い許可表で洗い、ウェブサイトは http(s) の
// 絶対 URL だけ、電話は数字と記号だけのときにリンクにする。
// 「提供元」は検索・経路の提供元のこと。地図の帰属表記の「提供元の申告」（地図の提供元）とは別のもの。
import type { Localized } from "@maplat/core/common";
import {
  collectAttributions,
  groupSearchResults,
  LOCATION_GROUP_IDS,
  resultAttributions,
  type LocationLngLat,
  type LocationProviderError,
  type LocationSearchPart,
  type LocationSearchResponse,
  type LocationSearchResult,
  type LocationSession,
  type LocationWarmState,
  type MaplatLocationProvider
} from "../headless/location";
import type { PlaceMemoSeed } from "../headless/memo-from-search";
import { safeWebUrl } from "../poi_safe";
import { sanitizeProviderHtml, setSanitizedHtml } from "./author-html";

/** 地図の範囲に対する結果の位置（一覧の印に使う目安）。 */
export type PlaceOutside = "inside" | "outside" | "outside-hidden";

/** 提供元の検索が要素から受ける口。 */
export interface PlaceSearchHost {
  t(key: string, option?: object): string;
  translateText(fragment?: Localized): string | undefined;
  /** 提供元のセッション（提供元が 1 つも無ければ null）。 */
  session(): LocationSession | null;
  /** 検索に添える、地図の中心と表示範囲。 */
  area(): {
    near?: LocationLngLat;
    view?: [number, number, number, number];
  };
  /** 結果が今の地図の範囲の外か（外で、地図に描かれない場合は "outside-hidden"）。 */
  outside(lnglat: LocationLngLat): PlaceOutside;
  /** 地図の中心を寄せる（ズームは変えない）。 */
  centerOn(lnglat: LocationLngLat): void;
}

/** 一覧の 1 行（パネルの本体が描く）。 */
export interface PlaceRow {
  /** 地図のマーカーの id（予約の接頭辞つき）。 */
  key: string;
  /** この結果を返した提供元の id（経路を調べる提供元を選ぶのに使う）。 */
  providerId?: string;
  lnglat: LocationLngLat;
  name: string;
  sub?: string;
  badges: string[];
  /** 地図メモに取り込むときの中身（題・補足・種類・位置・出典）。 */
  memo: PlaceMemoSeed;
  /** 開いた行の本文を作る。 */
  fill(detail: HTMLElement): void;
}

/** 一覧の 1 つの種類。 */
export interface PlaceGroup {
  id: string;
  title: string;
  rows: PlaceRow[];
}

/** 地図に描く結果（経緯度のマーカー）。 */
export interface PlaceMark {
  key: string;
  lnglat: LocationLngLat;
  name: string;
  detail?: string;
}

/** 結果のマーカーの id の接頭辞（ページのマーカーの id と重ならないようにする）。 */
export const PLACE_KEY_PREFIX = "maplat-ui-search-";

/** これを超えて待ったら、「検索中」を準備中・時間がかかっている旨の文に替える（ミリ秒）。 */
export const PLACE_SLOW_MS = 2000;

/** パネルの骨組みのうち、失敗の理由を出す場所。 */
export const PLACE_ERRORS_TEMPLATE = `<div class="search-errors" part="search-errors" hidden></div>`;

/** パネルの骨組みのうち、下端の帰属表記。 */
export const PLACE_ATTRIBUTION_TEMPLATE = `<div class="search-attribution" part="location-attribution" hidden><div class="search-attribution-list" id="search-attribution-list"></div><button type="button" class="search-attribution-toggle" part="location-attribution-toggle" aria-controls="search-attribution-list" aria-expanded="false" hidden></button></div>`;

const PHONE = /^[0-9+\-() ]{3,}$/;

interface Run {
  provider: MaplatLocationProvider;
  state: "pending" | "ok" | "error";
  response?: LocationSearchResponse;
  error?: LocationProviderError;
  /** 利用量の上限で待たされている間の、待ちが明ける時刻。 */
  retryAt?: number;
}

interface Place {
  key: string;
  /** 提供元の並びの中の番号（一覧の並びに使う）。 */
  order: number;
  result: LocationSearchResult;
}

export class PlaceSearch {
  #host: PlaceSearchHost;
  /** 状態が変わった（パネルが描き直す）。 */
  #onChange: () => void;
  /** 「もう一度検索する」が押された。 */
  #onRetry: () => void;
  #runs: Run[] = [];
  #places: Place[] = [];
  #groupDefs: Array<{ id: string; label: Localized }> = [];
  #seq = 0;
  #next = 0;
  #slow = false;
  #slowTimer: ReturnType<typeof setTimeout> | undefined;
  #tick: ReturnType<typeof setInterval> | undefined;
  /** 待ちの残りの秒数を出している所（1 秒ごとに書き換える）。 */
  #waits = new Map<Run, HTMLElement>();
  /** 描いてある失敗の理由の並びの写し（同じなら作り直さない）。 */
  #errorsKey = "[]";
  /** 描いてある帰属表記の並びの写し（同じなら作り直さない）。 */
  #attributionKey = "[]";
  /** 起こしを頼んだセッション（セッションが替わったら頼み直す）。 */
  #warmed: LocationSession | null = null;
  #warmStates: ReadonlyMap<string, LocationWarmState> = new Map();
  /** 1 回でも検索に成功した提供元。 */
  #succeeded = new Set<string>();
  #centered = false;

  constructor(
    host: PlaceSearchHost,
    onChange: () => void,
    onRetry: () => void
  ) {
    this.#host = host;
    this.#onChange = onChange;
    this.#onRetry = onRetry;
  }

  /** 検索できる提供元。 */
  #providers(): MaplatLocationProvider[] {
    const session = this.#host.session();
    return session
      ? session.providers.filter(p => typeof p.search === "function")
      : [];
  }

  /** 検索できる提供元が 1 つでもあるか（文言を「場所」向けにする）。 */
  get enabled(): boolean {
    return this.#providers().length > 0;
  }

  get pending(): boolean {
    return this.#runs.some(run => run.state === "pending");
  }

  /** 出している結果の件数。 */
  get count(): number {
    return this.#places.length;
  }

  /** 提供元のどれかが失敗している（理由の行を出している）。 */
  get failed(): boolean {
    return this.#runs.some(run => run.state === "error");
  }

  /** 結果も失敗も無い（何も出していない）。 */
  get idle(): boolean {
    return this.#runs.length === 0;
  }

  /**
   * 起こしの口を持つ提供元を起こす（セッションごとに 1 回。欄に最初にフォーカスが入ったときに呼ぶ）。
   * 失敗は出さない（次の検索の結果で分かる）。
   */
  warm() {
    const session = this.#host.session();
    if (!session || this.#warmed === session) return;
    this.#warmed = session;
    this.#warmStates = new Map();
    void session.warm().then(
      states => {
        if (this.#warmed !== session) return;
        this.#warmStates = states;
        // 起こしている最中と分かったら、待っている検索の文を準備中に替える
        if (this.pending) this.#onChange();
      },
      () => undefined
    );
  }

  /** 提供元を並べて呼ぶ。前の検索は取り消し、前の結果は置き換える。 */
  start(text: string) {
    this.#reset();
    const session = this.#host.session();
    const providers = this.#providers();
    if (!session || providers.length === 0) return;
    this.#runs = providers.map(provider => ({ provider, state: "pending" }));
    const seq = this.#seq;
    this.#slowTimer = setTimeout(() => {
      if (seq !== this.#seq || !this.pending) return;
      this.#slow = true;
      this.#onChange();
    }, PLACE_SLOW_MS);
    const done = () => {
      if (seq !== this.#seq) return;
      // 取り消されて答えの来なかった提供元は、出さない
      this.#runs = this.#runs.filter(run => run.state !== "pending");
      this.#clearSlow();
      this.#onChange();
    };
    void session
      .search({ text, ...this.#host.area() }, part => {
        if (seq === this.#seq) this.#accept(part);
      })
      .then(done, done);
  }

  /** 進行中の検索を取り消し、結果と失敗の表示を消す。 */
  clear() {
    const session = this.#host.session();
    if (this.pending) session?.cancel();
    this.#reset();
  }

  /** 提供元が替わった（起こしと成功の記録を最初からにする）。 */
  providersChanged() {
    this.#reset();
    this.#warmed = null;
    this.#warmStates = new Map();
    this.#succeeded.clear();
  }

  #reset() {
    this.#seq++;
    this.#clearSlow();
    this.#stopTick();
    this.#waits.clear();
    this.#runs = [];
    this.#places = [];
    this.#groupDefs = [];
    this.#next = 0;
    this.#centered = false;
  }

  #clearSlow() {
    if (this.#slowTimer !== undefined) clearTimeout(this.#slowTimer);
    this.#slowTimer = undefined;
    this.#slow = false;
  }

  #accept(part: LocationSearchPart) {
    const order = this.#runs.findIndex(
      run => run.provider.id === part.providerId
    );
    const run = this.#runs[order];
    if (!run || run.state !== "pending") return;
    if (part.ok) {
      run.state = "ok";
      run.response = part.response;
      this.#succeeded.add(run.provider.id);
      for (const group of part.response.groups ?? [])
        if (group && typeof group.id === "string") this.#groupDefs.push(group);
      for (const result of part.response.results) {
        this.#places.push({
          key: `${PLACE_KEY_PREFIX}${this.#next++}`,
          order,
          result
        });
        // いちばん確からしい 1 件へ、地図の中心を寄せる（1 回の検索で 1 回だけ）
        if (result.best === true && !this.#centered) {
          this.#centered = true;
          this.#host.centerOn([result.lnglat[0], result.lnglat[1]]);
        }
      }
    } else {
      run.state = "error";
      run.error = part.error;
      const sec = part.error.retryAfterSec;
      if (part.error.code === "rate-limited" && sec)
        run.retryAt = Date.now() + sec * 1000;
      // 提供元の言い分は画面に出さない（開発者向けに console にだけ出す）
      console.warn(
        `<maplat-ui>: location provider ${JSON.stringify(run.provider.id)} failed: ${part.error.code}${
          part.error.message && part.error.message !== part.error.code
            ? ` (${part.error.message})`
            : ""
        }`
      );
    }
    if (!this.pending) this.#clearSlow();
    this.#onChange();
  }

  // ---- 表示 ----

  /** 待っている間の文（待っていなければ null）。 */
  pendingText(): string | null {
    const pending = this.#runs.filter(run => run.state === "pending");
    if (pending.length === 0) return null;
    // 起こしの要る提供元は、2 秒を超えたら（起こしている最中と分かっていれば最初から）準備中と書く
    const preparing = pending.some(
      ({ provider }) =>
        typeof provider.warm === "function" &&
        (this.#slow ||
          (this.#warmStates.get(provider.id) === "warming" &&
            !this.#succeeded.has(provider.id)))
    );
    if (preparing) return this.#host.t("search.preparing");
    return this.#host.t(this.#slow ? "search.slow" : "search.searching");
  }

  #groupTitle(id: string, label: Localized | undefined): string {
    if ((LOCATION_GROUP_IDS as readonly string[]).includes(id))
      return this.#host.t(`search.group_${id}`);
    if (id === "other") return this.#host.t("search.group_other");
    return this.#host.translateText(label) || id;
  }

  /** 種類ごとの一覧（並びは、既知の種類 → 提供元が名付けた種類 → 残り。同じ種類の中は提供元の順・返した順）。 */
  groups(): PlaceGroup[] {
    const t = (key: string) => this.#host.t(key);
    const ordered = [...this.#places].sort((a, b) => a.order - b.order);
    const byResult = new Map(ordered.map(place => [place.result, place]));
    return groupSearchResults(
      ordered.map(place => place.result),
      this.#groupDefs
    ).map(group => ({
      id: group.id,
      title: this.#groupTitle(group.id, group.label),
      rows: group.results.map(result => {
        const place = byResult.get(result)!;
        const badges: string[] = [];
        if (result.best === true) badges.push(t("search.best"));
        const outside = this.#host.outside(result.lnglat);
        if (outside === "outside") badges.push(t("search.outside"));
        else if (outside === "outside-hidden")
          badges.push(t("search.outside_hidden"));
        return {
          key: place.key,
          providerId: this.#runs[place.order]?.provider.id,
          lnglat: [result.lnglat[0], result.lnglat[1]] as LocationLngLat,
          name: result.name,
          sub: typeof result.detail === "string" ? result.detail : undefined,
          badges,
          memo: this.#memoSeed(result, place.order, group.id, group.label),
          fill: (detail: HTMLElement) => this.#fillDetail(detail, result)
        };
      })
    }));
  }

  /** 地図メモに取り込むときの中身。出典は、提供元・応答・結果の帰属表記を重ねずに集めたもの。 */
  #memoSeed(
    result: LocationSearchResult,
    order: number,
    groupId: string,
    groupLabel: Localized | undefined
  ): PlaceMemoSeed {
    const run = this.#runs[order];
    return {
      name: result.name,
      detail: typeof result.detail === "string" ? result.detail : undefined,
      groupLabel: this.#groupTitle(groupId, groupLabel),
      lnglat: [result.lnglat[0], result.lnglat[1]],
      attributions: collectAttributions([
        run?.provider.attributions,
        run?.response?.attributions,
        resultAttributions(result)
      ])
    };
  }

  /** 開いた行の本文（補足・営業時間・電話・ウェブサイト・この結果の帰属表記）。値の無い項目は見出しごと出さない。 */
  #fillDetail(detail: HTMLElement, result: LocationSearchResult) {
    const t = (key: string) => this.#host.t(key);
    detail.replaceChildren();
    if (typeof result.detail === "string" && result.detail) {
      const address = document.createElement("p");
      address.className = "search-detail-address";
      address.textContent = result.detail;
      detail.appendChild(address);
    }
    const extra = result.extra ?? {};
    const list = document.createElement("dl");
    list.className = "search-detail-extra";
    const item = (label: string, value: Node) => {
      const dt = document.createElement("dt");
      dt.textContent = label;
      const dd = document.createElement("dd");
      dd.appendChild(value);
      list.append(dt, dd);
    };
    if (typeof extra.openingHours === "string" && extra.openingHours)
      item(
        t("search.opening_hours"),
        document.createTextNode(extra.openingHours)
      );
    if (typeof extra.phone === "string" && extra.phone) {
      if (PHONE.test(extra.phone)) {
        const a = document.createElement("a");
        a.href = `tel:${extra.phone.replace(/[^0-9+]/g, "")}`;
        a.textContent = extra.phone;
        item(t("search.phone"), a);
      } else item(t("search.phone"), document.createTextNode(extra.phone));
    }
    if (
      typeof extra.website === "string" &&
      /^https?:\/\//i.test(extra.website)
    ) {
      const href = safeWebUrl(extra.website);
      if (href) {
        const a = document.createElement("a");
        a.href = href;
        a.target = "_blank";
        a.rel = "noopener noreferrer";
        a.textContent = extra.website;
        item(t("search.website"), a);
      }
    }
    if (list.hasChildNodes()) detail.appendChild(list);
    // この結果の帰属表記（同じものは 1 つにまとめる）
    const own = collectAttributions([resultAttributions(result)]);
    if (own.length > 0) {
      const attribution = document.createElement("div");
      attribution.className = "search-detail-attribution";
      for (const text of own) {
        const item = document.createElement("div");
        item.className = "attribution-item";
        setSanitizedHtml(item, sanitizeProviderHtml(text));
        attribution.appendChild(item);
      }
      detail.appendChild(attribution);
    }
  }

  /** 地図に描く結果。 */
  marks(): PlaceMark[] {
    return this.#places.map(({ key, result }) => ({
      key,
      lnglat: [result.lnglat[0], result.lnglat[1]],
      name: result.name,
      detail: typeof result.detail === "string" ? result.detail : undefined
    }));
  }

  /** 出している結果に付ける帰属表記（提供元のもの・応答のもの・結果ごとのものを、重ねずに）。 */
  attributions(): string[] {
    const items: Array<string | undefined | readonly string[]> = [];
    for (const run of this.#runs) {
      if (run.state !== "ok" || !run.response) continue;
      if (run.response.results.length === 0) continue;
      items.push(run.provider.attributions, run.response.attributions);
      for (const result of run.response.results)
        items.push(resultAttributions(result));
    }
    return collectAttributions(items);
  }

  /** 出している結果の帰属表記に、ほかの帰属表記（経路のもの）を足した並び（重ねずに）。 */
  attributionsWith(extra: readonly string[]): string[] {
    return collectAttributions([this.attributions(), extra]);
  }

  /**
   * パネルの下端の帰属表記（検索の結果のものと、経路のものを合わせた並び）を描く。1 つながりの文として並べ、2 行で切る（結果の一覧を押しつぶさない）。
   * 切れているときだけ「すべて表示」を出し、押すと全部を出す（もう一度押すと 2 行に戻す）。
   * 中身が変わらなければ作り直さない（開いた状態と、ボタンのフォーカスを保つ）。
   */
  renderAttribution(el: HTMLElement, list: string[]) {
    const box = el.querySelector<HTMLElement>(".search-attribution-list")!;
    const toggle = el.querySelector<HTMLButtonElement>(
      ".search-attribution-toggle"
    )!;
    if (!toggle.dataset.wired) {
      toggle.dataset.wired = "1";
      toggle.addEventListener("click", () => {
        if (el.dataset.expanded === "true") delete el.dataset.expanded;
        else el.dataset.expanded = "true";
        this.syncAttribution(el);
      });
    }
    const key = JSON.stringify(list);
    if (key !== this.#attributionKey) {
      this.#attributionKey = key;
      delete el.dataset.expanded;
      box.replaceChildren();
      list.forEach((text, index) => {
        if (index > 0) {
          const sep = document.createElement("span");
          sep.className = "attribution-sep";
          sep.setAttribute("aria-hidden", "true");
          sep.textContent = " | ";
          box.appendChild(sep);
        }
        const item = document.createElement("span");
        item.className = "attribution-item";
        setSanitizedHtml(item, sanitizeProviderHtml(text));
        box.appendChild(item);
      });
    }
    el.hidden = list.length === 0;
    this.syncAttribution(el);
  }

  /**
   * 「すべて表示」の出し入れと文言を、今の見え方に合わせる（2 行で切れているときだけ出す。開いている間は
   * 「折りたたむ」として出したままにする）。パネルを開いたとき・幅が変わったときにも呼ぶ。
   */
  syncAttribution(el: HTMLElement) {
    const box = el.querySelector<HTMLElement>(".search-attribution-list")!;
    const toggle = el.querySelector<HTMLButtonElement>(
      ".search-attribution-toggle"
    )!;
    const expanded = el.dataset.expanded === "true";
    const label = this.#host.t(
      expanded ? "search.attr_less" : "search.attr_more"
    );
    toggle.textContent = label;
    toggle.setAttribute(
      "aria-label",
      `${this.#host.t("html.attr_location")}: ${label}`
    );
    toggle.setAttribute("aria-expanded", expanded ? "true" : "false");
    toggle.hidden = !expanded && !(box.scrollHeight > box.clientHeight + 1);
  }

  #providerName(provider: MaplatLocationProvider): string {
    return (
      this.#host.translateText(provider.name) || this.#host.t("search.service")
    );
  }

  #errorText(run: Run): string {
    const error = run.error!;
    const name = this.#providerName(run.provider);
    const t = (key: string) => this.#host.t(key, { name });
    switch (error.code) {
      case "unauthorized":
      case "forbidden":
        // 鍵・サイトの失敗の詳しい理由は、見る人の画面には出さない（失敗したときに console へ出している）
        return t("search.err_unavailable");
      case "rate-limited":
        if (error.reason === "daily-limit") return t("search.err_daily_limit");
        if (error.reason === "monthly-limit")
          return t("search.err_monthly_limit");
        return t("search.err_rate_limited");
      case "unreachable":
        return t("search.err_unreachable");
      default:
        return t("search.err_failed");
    }
  }

  #waitRest(run: Run): number {
    return run.retryAt === undefined
      ? 0
      : Math.ceil((run.retryAt - Date.now()) / 1000);
  }

  /**
   * 失敗の理由を描く（提供元ごとに 1 行。同じ文は 1 回だけ）。地図・マーカーの検索・ほかの提供元は止めない。
   * 鍵・サイトの失敗は直しようが無いので理由だけ、ほかは「もう一度検索する」を添える（利用量の上限で
   * 待ち秒数を知らされたときは、その間は残りの秒数を出す）。
   */
  renderErrors(el: HTMLElement) {
    const items: Array<{ run: Run; text: string; rest: number }> = [];
    const seen = new Set<string>();
    for (const run of this.#runs) {
      if (run.state !== "error" || !run.error) continue;
      const text = this.#errorText(run);
      if (seen.has(text)) continue;
      seen.add(text);
      items.push({ run, text, rest: this.#waitRest(run) });
    }
    // 中身が変わらなければ作り直さない（role="alert" を、関係の無い描き直しのたびに読み上げさせない）
    const key = JSON.stringify(
      items.map(({ run, text, rest }) => [run.error!.code, text, rest > 0])
    );
    if (key === this.#errorsKey && el.childElementCount === items.length)
      return;
    this.#errorsKey = key;
    el.replaceChildren();
    this.#waits.clear();
    for (const { run, text, rest } of items) {
      const code = run.error!.code;
      const row = document.createElement("p");
      row.className = "search-error";
      row.setAttribute("part", "search-error");
      row.setAttribute("role", "alert");
      row.dataset.code = code;
      const message = document.createElement("span");
      message.className = "search-error-text";
      // 提供元の名前は文字として入れる
      message.textContent = text;
      row.appendChild(message);
      if (code !== "unauthorized" && code !== "forbidden") {
        if (rest > 0) {
          const wait = document.createElement("span");
          wait.className = "search-error-wait";
          wait.textContent = this.#host.t("search.retry_in", { count: rest });
          row.appendChild(wait);
          this.#waits.set(run, wait);
        } else {
          const retry = document.createElement("button");
          retry.type = "button";
          retry.className = "search-retry";
          retry.setAttribute("part", "search-retry");
          retry.textContent = this.#host.t("search.retry");
          retry.addEventListener("click", () => this.#onRetry());
          row.appendChild(retry);
        }
      }
      el.appendChild(row);
    }
    el.hidden = items.length === 0;
    if (this.#waits.size > 0) this.#startTick();
    else this.#stopTick();
  }

  #startTick() {
    if (this.#tick !== undefined) return;
    this.#tick = setInterval(() => {
      let ended = false;
      for (const [run, el] of this.#waits) {
        const rest = this.#waitRest(run);
        if (rest > 0)
          el.textContent = this.#host.t("search.retry_in", { count: rest });
        else ended = true;
      }
      // 待ちが明けたら「もう一度検索する」に替える
      if (ended) this.#onChange();
    }, 1000);
  }

  #stopTick() {
    if (this.#tick !== undefined) clearInterval(this.#tick);
    this.#tick = undefined;
  }
}
