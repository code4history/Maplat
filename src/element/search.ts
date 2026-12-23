// <maplat-ui> の検索のパネル（part="search-panel"）。モーダルではない（地図と一覧を見比べるため）。
// 広い画面は左上の操作ボタンの列の右隣に重ねる板、狭い画面は下から出る板（配置は styles.ts）。
//
// 地図に載っているマーカー（POI）は、端末の中で探す（headless の searchPois。通信の口を持たない）。
// 検索・経路の提供元があるときは、同じ Enter で提供元にも聞く。提供元を呼ぶ所は search-places.ts に分けてあり、
// このファイルには通信・読み込みの API を書かない（spec/element-search.spec.ts がソースの文字列で確かめる）。
// 提供元へ渡るのは入れた語と地図の中心・表示範囲だけで、マーカーの中身はこのファイルから外へ出ない。
//
// 地図には、結果を見分ける印を描く（要素が予約のレイヤーに描く）: 提供元の結果のマーカーと、当たった
// マーカーを囲む輪。
//
// 地図と要素の内部には、要素から渡された小さな口（SearchPanelHost）だけで触れる（slider.ts と同じ分け方）。
import type { MaplatPoi, PoiLayer } from "@maplat/core/common";
import {
  POI_SEARCH_LIMIT,
  searchPois,
  type PoiSearchHit
} from "../headless/poi-search";
import {
  PLACE_ATTRIBUTION_TEMPLATE,
  PLACE_ERRORS_TEMPLATE,
  PLACE_KEY_PREFIX,
  PlaceSearch,
  type PlaceSearchHost
} from "./search-places";

/** 地図に描く検索の印。`target` があれば、当たったマーカー（その id）を囲む輪。無ければ提供元の結果のマーカー。 */
export interface SearchMark {
  /** 印の id（予約の接頭辞つき）。 */
  key: string;
  lnglat?: [number, number];
  x?: number;
  y?: number;
  name?: string;
  detail?: string;
  target?: string;
}

/** パネルが要素から受ける口。 */
export interface SearchPanelHost extends PlaceSearchHost {
  readonly currentLang: string;
  /** 地図に載っているマーカーのレイヤー（非表示のレイヤーも含む）。 */
  poiLayers(): PoiLayer[];
  /** マーカーを全部隠しているか（マーカーの非表示のボタン）。 */
  markersHidden(): boolean;
  setHideMarker(flag: boolean): void;
  selectMarker(id: string): void;
  unselectMarker(): void;
  /** マーカーの詳しい情報（POI の吹き出し）を開く。 */
  openMarker(id: string): void;
  /** 開閉・結果の有無・画面の大きさが変わった（検索のボタンの表示と、まわりの部品の配置を合わせる）。 */
  layoutChanged(): void;
  /** 地図の検索の印を、渡した並びに置き換える（空なら消す）。 */
  showMarks(marks: SearchMark[]): void;
  /** 提供元の結果に付ける帰属表記を、地図と地図情報にも出す（空なら外す）。 */
  showAttributions(attributions: string[]): void;
  /** パネルを閉じても、提供元の結果を地図に残せるか（地図の帰属表記の欄に足せる層 A のときだけ）。 */
  keepsPlacesWhenClosed(): boolean;
}

/** 1 つの種類で最初に出す件数（超えた分は「さらに表示」で出す）。 */
export const SEARCH_GROUP_PAGE = 10;

/** POI の id（selectMarker・openMarker に渡すもの。namespaceID が無ければ id）。 */
function poiKey(poi: MaplatPoi): string | undefined {
  if (typeof poi.namespaceID === "string" && poi.namespaceID !== "")
    return poi.namespaceID;
  if (typeof poi.id === "string" || typeof poi.id === "number")
    return String(poi.id);
  return undefined;
}

/** パネルの骨組み（要素の TEMPLATE に入れる。閉じるボタンはモーダルと同じ部品を受け取る）。 */
export function searchPanelTemplate(closeButton: string): string {
  return `
  <section class="search-panel" part="search-panel" id="search-panel" role="search" hidden>
    <form class="search-form" part="search-form" novalidate>
      <input class="search-input" part="search-input" type="search" enterkeyhint="search" autocomplete="off" autocapitalize="off" spellcheck="false" maxlength="200">
      <button type="submit" class="search-submit" part="search-submit"></button>
      ${closeButton}
    </form>
    <div class="search-status-row">
      <p class="search-status" part="search-status" role="status" aria-live="polite"></p>
      <button type="button" class="search-clear" part="search-clear" hidden></button>
    </div>
    <p class="search-notice" part="search-notice" hidden><span class="search-notice-text"></span><button type="button" class="search-show-markers" part="search-show-markers"></button></p>
    ${PLACE_ERRORS_TEMPLATE}
    <ul class="search-results" part="search-results"></ul>
    ${PLACE_ATTRIBUTION_TEMPLATE}
  </section>`;
}

interface PanelParts {
  panel: HTMLElement;
  form: HTMLFormElement;
  input: HTMLInputElement;
  submit: HTMLButtonElement;
  close: HTMLButtonElement;
  status: HTMLElement;
  clear: HTMLButtonElement;
  notice: HTMLElement;
  noticeText: HTMLElement;
  showMarkers: HTMLButtonElement;
  errors: HTMLElement;
  results: HTMLUListElement;
  attribution: HTMLElement;
}

/** 状態の行に出しているもの（言語を変えたときに同じ内容で描き直す）。 */
type StatusKind = "none" | "empty" | "searched";

/** 一覧の 1 行。 */
interface Row {
  /** 地図のマーカーの id（selectMarker に渡す）。 */
  key?: string;
  name: string;
  sub?: string;
  badges: string[];
  fill(detail: HTMLElement): void;
}

/** 一覧の 1 つの種類（この地図のマーカー・住所・店舗など）。 */
interface Section {
  id: string;
  title: string;
  rows: Row[];
  /** 検索の上限に届いた（これより多いかもしれない）。 */
  capped: boolean;
}

/** 「この地図のマーカー」の種類の id。 */
const MARKERS_SECTION = "markers";

/** 当たったマーカーを囲む輪の id の接頭辞。 */
const HIT_KEY_PREFIX = `${PLACE_KEY_PREFIX}hit-`;

function isNumber(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value);
}

export class SearchPanel {
  #host: SearchPanelHost;
  #el: PanelParts;
  /** 開いたときにフォーカスを戻す先（検索のボタン）。 */
  #invoker: HTMLElement;
  #open = false;
  /** 最後に送った語（前後の空白を除いたもの）。まだ送っていない・消した後は null。 */
  #query: string | null = null;
  #hits: PoiSearchHit[] = [];
  /** 検索・経路の提供元の結果。 */
  #places: PlaceSearch;
  /** 種類ごとの、一覧に出している件数（無ければ SEARCH_GROUP_PAGE）。 */
  #shown = new Map<string, number>();
  /** 開いている行のマーカーの id。 */
  #openKey: string | null = null;
  #status: StatusKind = "none";
  #listening = false;
  #onViewport = () => {
    this.#syncCovered();
    this.#places.syncAttribution(this.#el.attribution);
    this.#host.layoutChanged();
  };

  constructor(root: HTMLElement, invoker: HTMLElement, host: SearchPanelHost) {
    this.#host = host;
    this.#invoker = invoker;
    this.#places = new PlaceSearch(
      host,
      () => this.#placesChanged(),
      () => this.#retry()
    );
    const q = <T extends Element = HTMLElement>(selector: string) =>
      root.querySelector(selector) as T;
    this.#el = {
      panel: root,
      form: q<HTMLFormElement>(".search-form"),
      input: q<HTMLInputElement>(".search-input"),
      submit: q<HTMLButtonElement>(".search-submit"),
      close: q<HTMLButtonElement>(".search-form .close"),
      status: q(".search-status"),
      clear: q<HTMLButtonElement>(".search-clear"),
      notice: q(".search-notice"),
      noticeText: q(".search-notice-text"),
      showMarkers: q<HTMLButtonElement>(".search-show-markers"),
      errors: q(".search-errors"),
      results: q<HTMLUListElement>(".search-results"),
      attribution: q(".search-attribution")
    };
    this.#wire();
  }

  /** パネルの要素（配置の計算用）。 */
  get element(): HTMLElement {
    return this.#el.panel;
  }

  get isOpen(): boolean {
    return this.#open;
  }

  /** 閉じても残っている結果があるか（検索のボタンの色で示す）。 */
  get hasResults(): boolean {
    return this.resultCount > 0;
  }

  /** 出している結果の件数（マーカーの当たりと、提供元の結果）。 */
  get resultCount(): number {
    return this.#hits.length + this.#places.count;
  }

  /** 検索できる提供元があるか（文言を「場所」向けにする）。 */
  get searchesPlaces(): boolean {
    return this.#places.enabled;
  }

  #wire() {
    const el = this.#el;
    // 送るのは form の submit（Enter と「検索」ボタン）だけ。input・compositionend では何もしない
    el.form.addEventListener("submit", evt => {
      evt.preventDefault();
      this.#submit();
    });
    // IME の変換の確定の Enter では送らない。Chrome は keydown が isComposing: true、Safari は
    // compositionend の後に keydown が来て isComposing: false・keyCode: 229
    // （変換中のほかのキーも keyCode: 229 で来るので、Enter のときだけ止める。Chrome は key が "Process" で
    // code が "Enter"）
    el.input.addEventListener("keydown", evt => {
      const enter =
        evt.key === "Enter" ||
        evt.code === "Enter" ||
        evt.code === "NumpadEnter";
      if (enter && (evt.isComposing || evt.keyCode === 229))
        evt.preventDefault();
    });
    // 欄に最初にフォーカスが入ったときに、起こしの口を持つ提供元を起こす（1 回だけ）
    el.input.addEventListener("focus", () => this.#places.warm());
    el.close.addEventListener("click", () => this.close());
    el.clear.addEventListener("click", () => {
      this.clear();
      el.input.focus({ preventScroll: true });
    });
    el.showMarkers.addEventListener("click", () => {
      this.#host.setHideMarker(false);
      this.syncMarkersHidden();
      // 押したボタンは消えるので、フォーカスは欄へ移す
      el.input.focus({ preventScroll: true });
    });
  }

  // ---- 開閉 ----

  /** 開く。`focusInput` が真なら、欄にフォーカスを入れる。 */
  open(focusInput = true) {
    if (this.#open) return;
    this.#open = true;
    this.#el.panel.hidden = false;
    this.#listen(true);
    this.#syncCovered();
    this.syncMarkersHidden();
    // 閉じている間は高さを測れないので、開いたときに帰属表記の「すべて表示」を合わせ直す
    this.#places.syncAttribution(this.#el.attribution);
    this.#host.layoutChanged();
    if (focusInput) this.#el.input.focus({ preventScroll: true });
  }

  /**
   * 閉じる（結果は残す）。`restoreFocus` が真なら、フォーカスを検索のボタンへ戻す。
   * 提供元の結果を地図に残せない層 A（地図の帰属表記の欄に足せない）では、提供元の結果だけを消す
   * （帰属表記なしで地図に残さない）。
   */
  close(restoreFocus = true) {
    if (!this.#open) return;
    this.#open = false;
    this.#el.panel.hidden = true;
    this.#listen(false);
    if (!this.#places.idle && !this.#host.keepsPlacesWhenClosed()) {
      if (this.#openKey !== null && !this.#isHitKey(this.#openKey)) {
        this.#openKey = null;
        this.#host.unselectMarker();
      }
      this.#places.clear();
      this.#render();
      this.#syncMarks();
    }
    this.#host.layoutChanged();
    if (
      restoreFocus &&
      this.#invoker.isConnected &&
      !this.#invoker.closest("[hidden]")
    )
      this.#invoker.focus({ preventScroll: true });
  }

  toggle() {
    if (this.#open) this.close();
    else this.open();
  }

  /** 閉じて結果も消す（検索を使えなくしたとき・要素を外したとき）。フォーカスは動かさない。 */
  reset() {
    this.close(false);
    this.clear();
    this.#el.input.value = "";
  }

  // ---- 検索 ----

  #submit() {
    this.#search(this.#el.input.value.trim());
  }

  /** 「もう一度検索する」: 最後に送った語で、もう一度探す。 */
  #retry() {
    if (this.#query !== null) this.#search(this.#query);
    this.#el.input.focus({ preventScroll: true });
  }

  #search(text: string) {
    if (text === "") {
      this.#setResults(null, []);
      this.#places.clear();
      this.#status = "empty";
      this.#render();
      this.#syncMarks();
      this.#host.layoutChanged();
      return;
    }
    // まず、この地図のマーカーの当たりをすぐ出す（端末の中だけ）
    const hits = searchPois(
      this.#host.poiLayers(),
      text,
      this.#host.currentLang
    );
    this.#setResults(text, hits);
    this.#status = "searched";
    // 提供元があれば、同じ語で聞く（渡すのは語と地図の中心・表示範囲だけ）。答えは届いた順に足す
    this.#places.start(text);
    this.#render();
    this.#syncMarks();
    this.#host.layoutChanged();
    // 指で使う端末では、結果が出たら欄のフォーカスを外して画面キーボードを下げる（一覧と地図を見せる）
    if (
      hits.length > 0 &&
      typeof window !== "undefined" &&
      typeof window.matchMedia === "function" &&
      window.matchMedia("(pointer: coarse)").matches
    )
      this.#el.input.blur();
  }

  /** 提供元の答え・失敗・待ちの状態が変わった。 */
  #placesChanged() {
    // 開いていた行の結果が無くなっていたら、選択を外す
    if (
      this.#openKey !== null &&
      !this.#isHitKey(this.#openKey) &&
      !this.#sections().some(s => s.rows.some(r => r.key === this.#openKey))
    ) {
      this.#openKey = null;
      this.#host.unselectMarker();
    }
    this.#render();
    this.#syncMarks();
    this.#host.layoutChanged();
  }

  /** 結果を置き換える。開いていた行は閉じ、マーカーの選択を外す。 */
  #setResults(query: string | null, hits: PoiSearchHit[]) {
    if (this.#openKey !== null) this.#host.unselectMarker();
    this.#openKey = null;
    this.#query = query;
    this.#hits = hits;
    this.#shown.clear();
  }

  /** 検索の結果を消す（一覧・状態の行・地図の印）。欄の語は残す（同じ語でもう一度検索できる）。 */
  clear() {
    const had = this.#query !== null || this.#status !== "none";
    this.#setResults(null, []);
    this.#places.clear();
    this.#status = "none";
    this.#render();
    this.#syncMarks();
    if (had) this.#host.layoutChanged();
  }

  /** 提供元が替わった: 出ている結果を消し（帰属表記が合わなくなる）、文言を入れ直す。 */
  providersChanged() {
    this.#places.providersChanged();
    this.clear();
    this.renderTexts();
  }

  /** 開いている行が、この地図のマーカーの当たりか（提供元の結果ではない）。 */
  #isHitKey(key: string): boolean {
    return this.#hits.some(hit => poiKey(hit.poi) === key);
  }

  /**
   * 地図の印を今の結果に合わせる: 提供元の結果のマーカーと、当たったマーカーを囲む輪。
   * 輪は、地図に出ているマーカーにだけ描く（非表示のレイヤーのマーカー・座標の無いマーカーには描かない）。
   */
  #syncMarks() {
    const marks: SearchMark[] = [];
    this.#hits.forEach((hit, index) => {
      const target = poiKey(hit.poi);
      if (target === undefined || hit.layer.hide) return;
      const mark: SearchMark = { key: `${HIT_KEY_PREFIX}${index}`, target };
      const { x, y, lnglat } = hit.poi;
      if (isNumber(x) && isNumber(y)) {
        mark.x = x;
        mark.y = y;
      } else if (
        Array.isArray(lnglat) &&
        isNumber(lnglat[0]) &&
        isNumber(lnglat[1])
      )
        mark.lnglat = [lnglat[0], lnglat[1]];
      else return;
      marks.push(mark);
    });
    marks.push(...this.#places.marks());
    this.#host.showMarks(marks);
    this.#host.showAttributions(this.#places.attributions());
  }

  /**
   * 地図で、提供元の結果のマーカーが押された: パネルを開いて（閉じていても）、その行を開く。
   * 一覧に無い id なら何もせず偽を返す。
   */
  openRow(key: string): boolean {
    const section = this.#sections().find(s => s.rows.some(r => r.key === key));
    if (!section) return false;
    const index = section.rows.findIndex(r => r.key === key);
    if (index >= this.#shownOf(section.id))
      this.#shown.set(section.id, index + 1);
    this.open(false);
    this.#openKey = key;
    this.#render();
    this.#host.selectMarker(key);
    const li = Array.from(
      this.#el.results.querySelectorAll<HTMLElement>("li.search-item")
    ).find(item => item.dataset.poiId === key);
    if (li && typeof li.scrollIntoView === "function")
      li.scrollIntoView({ block: "nearest" });
    li?.querySelector<HTMLElement>("button.search-result")?.focus({
      preventScroll: true
    });
    return true;
  }

  /**
   * 最後に送った語で探し直す（地図の切り替え・言語の変更・マーカーの増減で、地図のマーカーが替わったとき）。
   * 開いていた行が残っていれば開いたままにし、無くなっていればマーカーの選択を外す。
   */
  refresh() {
    if (this.#query === null) {
      this.#render();
      return;
    }
    const before = this.resultCount;
    this.#hits = searchPois(
      this.#host.poiLayers(),
      this.#query,
      this.#host.currentLang
    );
    if (this.#openKey !== null) {
      const key = this.#openKey;
      const section = this.#sections().find(s =>
        s.rows.some(r => r.key === key)
      );
      if (!section) {
        this.#openKey = null;
        this.#host.unselectMarker();
      } else {
        const index = section.rows.findIndex(r => r.key === key);
        if (index >= this.#shownOf(section.id))
          this.#shown.set(section.id, index + 1);
      }
    }
    this.#render();
    this.#syncMarks();
    if (before !== this.resultCount) this.#host.layoutChanged();
  }

  /**
   * マーカーの選択が、パネルの外の操作で外れた（POI の吹き出し・マーカー一覧を閉じた）。
   * 閉じたのが開いている行のマーカーなら選び直し（行は開いたまま）、ほかのマーカーなら行を閉じる。
   */
  markerClosed(key?: string) {
    if (this.#openKey === null) return;
    if (key !== undefined && key === this.#openKey) {
      this.#host.selectMarker(key);
      return;
    }
    this.#openKey = null;
    this.#render();
  }

  // ---- 描画 ----

  /** 文言を今の言語で入れ直す（結果の名前・住所は refresh が今の言語で引き直す）。 */
  renderTexts() {
    const el = this.#el;
    const t = (key: string, option?: object) => this.#host.t(key, option);
    // 提供元があれば「場所」向けの文言、無ければ「マーカー」向けの文言
    const places = this.#places.enabled;
    el.panel.setAttribute(
      "aria-label",
      t(places ? "control.search" : "control.search_markers")
    );
    el.input.placeholder = t(
      places ? "search.placeholder" : "search.placeholder_markers"
    );
    el.input.setAttribute("aria-label", el.input.placeholder);
    el.submit.textContent = t("search.submit");
    el.close.querySelector(".sr-only")!.textContent = t("html.close");
    el.close.title = t("html.close");
    el.clear.textContent = t("search.clear");
    el.noticeText.textContent = t("search.markers_hidden");
    el.showMarkers.textContent = t("search.show_markers");
    this.refresh();
  }

  /** マーカーを隠している間は、結果が地図に見えない理由と、戻す操作を出す。 */
  syncMarkersHidden() {
    this.#el.notice.hidden = !(this.hasResults && this.#host.markersHidden());
  }

  #shownOf(sectionId: string): number {
    return this.#shown.get(sectionId) ?? SEARCH_GROUP_PAGE;
  }

  /** 一覧の種類の並び: 「この地図のマーカー」→ 提供元の結果の種類。結果の無い種類は出さない。 */
  #sections(): Section[] {
    const t = (key: string) => this.#host.t(key);
    const sections: Section[] = [];
    if (this.#hits.length > 0)
      sections.push({
        id: MARKERS_SECTION,
        title: t("search.group_markers"),
        // 当たりが検索の上限に届いた（これより多いかもしれない）
        capped: this.#hits.length >= POI_SEARCH_LIMIT,
        rows: this.#hits.map(hit => {
          const key = poiKey(hit.poi);
          return {
            key,
            // 名前は信頼できない POI データ: 文字として入れる
            name: hit.name || hit.detail || key || "",
            sub: hit.detail && hit.name ? hit.detail : undefined,
            // 非表示のレイヤーのマーカーは、選んでも地図に出ない。その理由を行に書いておく
            badges: hit.layer.hide ? [t("search.layer_hidden")] : [],
            fill: (detail: HTMLElement) => this.#fillDetail(detail, hit, key)
          };
        })
      });
    for (const group of this.#places.groups())
      sections.push({
        id: `place:${group.id}`,
        title: group.title,
        capped: false,
        rows: group.rows
      });
    return sections;
  }

  #statusText(sections: Section[]): string {
    const t = (key: string, option?: object) => this.#host.t(key, option);
    if (this.#status === "empty") return t("search.empty_query");
    if (this.#status !== "searched") return "";
    // 種類ごとの件数（上限まで当たったときは、ほかにもありうることを書く。語を足して絞り込める）
    const parts = sections.map(section =>
      t(section.capped ? "search.count_limit" : "search.count", {
        label: section.title,
        count: section.rows.length
      })
    );
    const pending = this.#places.pendingText();
    if (pending !== null) parts.push(pending);
    if (parts.length === 0)
      return t("search.no_results", { query: this.#query ?? "" });
    return parts.join(" / ");
  }

  #render() {
    const el = this.#el;
    // 探し直しで一覧を作り直しても、フォーカスのあった行へ戻す
    const active = el.results.getRootNode() as Document | ShadowRoot;
    const focused =
      active.activeElement instanceof HTMLElement &&
      el.results.contains(active.activeElement)
        ? (active.activeElement.closest<HTMLElement>("li.search-item")?.dataset
            .poiId ?? null)
        : null;
    const sections = this.#sections();
    // 語は文字として入れる（HTML にしない）
    el.status.textContent = this.#statusText(sections);
    el.clear.hidden = !this.hasResults && this.#places.idle;
    this.syncMarkersHidden();
    this.#places.renderErrors(el.errors);
    this.#places.renderAttribution(el.attribution);
    el.results.replaceChildren();
    if (sections.length === 0) return;

    const t = (key: string, option?: object) => this.#host.t(key, option);
    let serial = 0;
    for (const section of sections) {
      const group = document.createElement("li");
      group.className = "search-group";
      group.setAttribute("part", "search-group");
      group.dataset.group = section.id;
      const title = document.createElement("h5");
      title.className = "search-group-title";
      title.setAttribute("part", "search-group-title");
      // 種類の名前は提供元の値のことがある: 文字として入れる
      title.textContent = `${section.title} (${section.rows.length}${section.capped ? "+" : ""})`;
      const list = document.createElement("ul");
      list.className = "search-group-list";
      const shown = section.rows.slice(0, this.#shownOf(section.id));
      for (const row of shown) list.appendChild(this.#row(row, serial++));
      group.append(title, list);
      const rest = section.rows.length - shown.length;
      if (rest > 0) {
        const more = document.createElement("button");
        more.type = "button";
        more.className = "search-more";
        more.setAttribute("part", "search-more");
        more.textContent = t("search.more", { count: rest });
        more.addEventListener("click", () => {
          const first = shown.length;
          this.#shown.set(section.id, section.rows.length);
          this.#render();
          // 足した最初の行へフォーカスを移す（押したボタンは消える）
          Array.from(
            el.results.querySelectorAll<HTMLElement>("li.search-group")
          )
            .find(li => li.dataset.group === section.id)
            ?.querySelectorAll<HTMLButtonElement>("button.search-result")
            [first]?.focus({ preventScroll: true });
        });
        group.appendChild(more);
      }
      el.results.appendChild(group);
    }
    if (focused !== null) {
      const row = Array.from(
        el.results.querySelectorAll<HTMLElement>("li.search-item")
      ).find(li => li.dataset.poiId === focused);
      row
        ?.querySelector<HTMLButtonElement>("button.search-result")
        ?.focus({ preventScroll: true });
    }
  }

  /** 一覧の 1 行（押すと、その下に詳しい情報を開く。マーカー一覧の 2 段目と同じ形）。 */
  #row(row: Row, index: number): HTMLLIElement {
    const key = row.key;
    const li = document.createElement("li");
    li.className = "search-item";
    if (key !== undefined) li.dataset.poiId = key;
    const button = document.createElement("button");
    button.type = "button";
    button.className = "search-result";
    button.setAttribute("part", "search-result");
    const detailId = `search-result-detail-${index}`;
    button.setAttribute("aria-controls", detailId);
    const chevron = document.createElement("span");
    chevron.className = "chevron";
    chevron.setAttribute("aria-hidden", "true");
    const text = document.createElement("span");
    text.className = "search-result-text";
    const name = document.createElement("span");
    name.className = "name";
    // 名前・補足は信頼できない値（POI のデータ・提供元の答え）: 文字として入れる
    name.textContent = row.name;
    text.appendChild(name);
    if (row.sub) {
      const sub = document.createElement("span");
      sub.className = "sub";
      sub.textContent = row.sub;
      text.appendChild(sub);
    }
    // 行にマーカーの画像は置かない（画像の取得が、当たったマーカーを画像の置き場所へ知らせることになる）
    button.append(chevron, text);
    for (const label of row.badges) {
      const badge = document.createElement("span");
      badge.className = "search-badge";
      badge.textContent = label;
      button.appendChild(badge);
    }
    const detail = document.createElement("div");
    detail.className = "search-result-detail";
    detail.setAttribute("part", "search-result-detail");
    detail.id = detailId;
    const opened = key !== undefined && key === this.#openKey;
    button.setAttribute("aria-expanded", opened ? "true" : "false");
    detail.hidden = !opened;
    if (opened) row.fill(detail);
    button.addEventListener("click", () => this.#toggle(li, row));
    li.append(button, detail);
    return li;
  }

  /** 開いた行の本文（住所と「マーカーの詳しい情報を開く」）。 */
  #fillDetail(detail: HTMLElement, hit: PoiSearchHit, key: string | undefined) {
    detail.replaceChildren();
    if (hit.detail) {
      const address = document.createElement("p");
      address.className = "search-detail-address";
      address.textContent = hit.detail;
      detail.appendChild(address);
    }
    if (key === undefined) return;
    const open = document.createElement("button");
    open.type = "button";
    open.className = "search-open-marker";
    open.setAttribute("part", "search-open-marker");
    open.textContent = this.#host.t("search.open_marker");
    open.addEventListener("click", () => this.#host.openMarker(key));
    detail.appendChild(open);
  }

  /** 行を押した: その行を開いてマーカーを選ぶ（地図が寄る）。もう一度押すと閉じて選択を外す。ほかの行は閉じる。 */
  #toggle(li: HTMLLIElement, row: Row) {
    const key = row.key;
    const button = li.querySelector<HTMLElement>("button.search-result")!;
    const detail = li.querySelector<HTMLElement>(".search-result-detail")!;
    const wasOpen = !detail.hidden;
    for (const other of Array.from(
      this.#el.results.querySelectorAll<HTMLElement>("li.search-item")
    )) {
      const d = other.querySelector<HTMLElement>(".search-result-detail")!;
      if (d.hidden) continue;
      d.hidden = true;
      d.replaceChildren();
      other
        .querySelector("button.search-result")!
        .setAttribute("aria-expanded", "false");
    }
    if (wasOpen) {
      this.#openKey = null;
      this.#host.unselectMarker();
      return;
    }
    detail.hidden = false;
    button.setAttribute("aria-expanded", "true");
    row.fill(detail);
    this.#openKey = key ?? null;
    if (key !== undefined) this.#host.selectMarker(key);
    // 開いた行が一覧の外へはみ出したら、見える所へ送る
    if (typeof li.scrollIntoView === "function")
      li.scrollIntoView({ block: "nearest" });
  }

  // ---- 狭い画面の画面キーボード ----

  /** 開いている間だけ、画面の大きさと見えている範囲（visualViewport）の変化を聞く。 */
  #listen(on: boolean) {
    if (typeof window === "undefined" || this.#listening === on) return;
    this.#listening = on;
    const vv = window.visualViewport;
    if (on) {
      window.addEventListener("resize", this.#onViewport);
      vv?.addEventListener("resize", this.#onViewport);
      vv?.addEventListener("scroll", this.#onViewport);
    } else {
      window.removeEventListener("resize", this.#onViewport);
      vv?.removeEventListener("resize", this.#onViewport);
      vv?.removeEventListener("scroll", this.#onViewport);
      this.#el.panel.style.removeProperty("--_search-covered");
    }
  }

  /**
   * 画面キーボードなどで、枠の下側が見えている範囲の外に出ている分（px）を CSS へ渡す。
   * 下から出る板はその分だけ持ち上がり、欄と状態の行が見えている範囲に残る（iOS Safari は、画面キーボードで
   * 配置の基準の大きさが変わらない）。
   */
  #syncCovered() {
    if (typeof window === "undefined") return;
    const vv = window.visualViewport;
    const frame = this.#el.panel.parentElement;
    if (!vv || !frame || !this.#open) return;
    const visibleBottom = vv.offsetTop + vv.height;
    const covered = Math.max(
      0,
      Math.round(frame.getBoundingClientRect().bottom - visibleBottom)
    );
    this.#el.panel.style.setProperty("--_search-covered", `${covered}px`);
  }
}
