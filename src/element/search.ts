// <maplat-ui> の検索のパネル（part="search-panel"）。モーダルではない（地図と一覧を見比べるため）。
// 広い画面は左上の操作ボタンの列の右隣に重ねる板、狭い画面は下から出る板（配置は styles.ts）。
//
// 地図に載っているマーカー（POI）は、端末の中で探す（headless の searchPois。通信の口を持たない）。
// 検索・経路の提供元があるときは、同じ Enter で提供元にも聞く。提供元を呼ぶ所は search-places.ts に分けてあり、
// このファイルには通信・読み込みの API を書かない（spec/element-search.spec.ts がソースの文字列で確かめる）。
// 提供元へ渡るのは入れた語と地図の中心・表示範囲だけで、マーカーの中身はこのファイルから外へ出ない。
//
// 経路（選んだ結果への行き方）は search-route.ts に分けてあり、一覧と入れ替わって同じパネルの中に出る。
// 提供元へ渡るのは、出発地と目的地の経緯度と手段だけ（目的地がマーカーでも、名前・説明は渡さない）。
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
import type { PlaceMemoSeed } from "../headless/memo-from-search";
import { memoDisplayTitle, type MapMemo } from "../headless/memo";
import { MEMO_KEY_PREFIX } from "./memo";
import {
  ROUTE_TEMPLATE,
  RouteView,
  type RouteDestination,
  type RouteHost
} from "./search-route";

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
  /** 経路の出発地の印（目的地のピンとは形の違う印で描く）。 */
  origin?: boolean;
}

/** パネルが要素から受ける口。 */
export interface SearchPanelHost extends PlaceSearchHost, RouteHost {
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
  /** 提供元の結果と経路に付ける帰属表記を、地図と地図情報にも出す（空なら外す）。 */
  showAttributions(attributions: string[]): void;
  /** パネルを閉じても、提供元の結果と経路を地図に残せるか（地図の帰属表記の欄に足せる層 A のときだけ）。 */
  keepsPlacesWhenClosed(): boolean;
  /** 地図メモを使っているか（使っているときだけ、結果に「メモに追加」を出す）。 */
  memoEnabled(): boolean;
  /** 結果を地図メモに足す（足した・同じものがある・上限などの知らせは、呼ばれた側が出す）。 */
  addMemo(seed: PlaceMemoSeed): "added" | "exists" | "failed";
  /** 同じ結果（位置・題が同じ）が、もう地図メモにあるか。 */
  hasMemo(seed: PlaceMemoSeed): boolean;
  /** 地図メモの一覧（読むだけ。使っていなければ空）。 */
  memos(): MapMemo[];
  /** 地図メモの編集の画面を開く。 */
  openMemo(id: string): void;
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
    <div class="search-list">
      <div class="search-status-row">
        <p class="search-status" part="search-status" role="status" aria-live="polite"></p>
        <button type="button" class="search-clear" part="search-clear" hidden></button>
      </div>
      <p class="search-notice" part="search-notice" hidden><span class="search-notice-text"></span><button type="button" class="search-show-markers" part="search-show-markers"></button></p>
      ${PLACE_ERRORS_TEMPLATE}
      <p class="search-route-bar" part="route-bar" hidden><span class="search-route-bar-text"></span><button type="button" class="search-route-show" part="route-show"></button></p>
      <ul class="search-results" part="search-results"></ul>
    </div>${ROUTE_TEMPLATE}
    ${PLACE_ATTRIBUTION_TEMPLATE}
  </section>`;
}

interface PanelParts {
  panel: HTMLElement;
  form: HTMLFormElement;
  input: HTMLInputElement;
  submit: HTMLButtonElement;
  close: HTMLButtonElement;
  list: HTMLElement;
  routeBar: HTMLElement;
  routeBarText: HTMLElement;
  routeShow: HTMLButtonElement;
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
  /** 経路の目的地にできる行（経緯度が分かっている）の、目的地。 */
  dest?: RouteDestination;
  /** 提供元の結果の行（この地図のマーカーの行ではない）。 */
  place: boolean;
  /** 地図メモに取り込むときの中身（経緯度の分かる行だけ）。 */
  memo?: PlaceMemoSeed;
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

/** 「地図メモ」の種類の id。 */
const MEMOS_SECTION = "memos";

/** 当たったマーカーを囲む輪の id の接頭辞。 */
const HIT_KEY_PREFIX = `${PLACE_KEY_PREFIX}hit-`;

/**
 * 経路の目的地の印の id。目的地が提供元の結果で、その後の検索で一覧から消えたときにだけ描く
 * （線の先に、目的地の印を残す）。
 */
const ROUTE_DEST_KEY = `${PLACE_KEY_PREFIX}route-destination`;

/** 経路の出発地の印の id（経路を出している間だけ描く）。 */
const ROUTE_ORIGIN_KEY = `${PLACE_KEY_PREFIX}route-origin`;

/** 空でない文字を持つ値か（文字列、または言語ごとの文字列のオブジェクト）。 */
function hasText(value: unknown): boolean {
  if (typeof value === "string") return value.trim() !== "";
  if (value && typeof value === "object")
    return Object.values(value).some(
      v => typeof v === "string" && v.trim() !== ""
    );
  return false;
}

/**
 * マーカーの吹き出しに、行の本文（名前・住所）のほかに出す物があるか（説明・html・url・画像・メディア・
 * 遷移先）。無ければ、「詳しい情報を開く」を押しても同じものしか出ない。
 */
function hasPopupContent(poi: MaplatPoi): boolean {
  const p = poi as Record<string, unknown>;
  return (
    hasText(p.desc) ||
    hasText(p.html) ||
    hasText(p.url) ||
    !!p.image ||
    !!p.media ||
    !!p.directgo
  );
}

function isNumber(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value);
}

/** マーカーの経緯度（[経度, 緯度]。無ければ undefined）。 */
function lnglatOf(poi: MaplatPoi): [number, number] | undefined {
  const { lnglat } = poi;
  return Array.isArray(lnglat) && isNumber(lnglat[0]) && isNumber(lnglat[1])
    ? [lnglat[0], lnglat[1]]
    : undefined;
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
  /** 当たった地図メモ（端末の中だけで探す）。 */
  #memoHits: MapMemo[] = [];
  /** 検索・経路の提供元の結果。 */
  #places: PlaceSearch;
  /** 経路の表示（一覧と入れ替わって出る）。 */
  #route: RouteView;
  /** パネルに出しているもの（検索の一覧か、経路）。 */
  #view: "results" | "route" = "results";
  /** 最後に検索を送ったときの地図の中心（経路の出発地の「地図の中心」の最初の値）。 */
  #centerAtSearch: [number, number] | undefined;
  /** 経路の目的地が、提供元の結果か。 */
  #destPlace = false;
  /** 経路の目的地の行が、その後の検索で一覧から消えた。 */
  #destDetached = false;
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
    this.#route = new RouteView(
      q(".search-route"),
      host,
      () => this.#routeChanged(),
      () => this.#showResults(true),
      () => {
        // 「経路を消す」: 線を消して、検索の一覧に戻る
        this.#route.clear();
        this.#showResults(true);
        this.#syncMarks();
        this.#host.layoutChanged();
      }
    );
    this.#el = {
      panel: root,
      form: q<HTMLFormElement>(".search-form"),
      input: q<HTMLInputElement>(".search-input"),
      submit: q<HTMLButtonElement>(".search-submit"),
      close: q<HTMLButtonElement>(".search-form .close"),
      list: q(".search-list"),
      routeBar: q(".search-route-bar"),
      routeBarText: q(".search-route-bar-text"),
      routeShow: q<HTMLButtonElement>(".search-route-show"),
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

  /** 閉じても残っている結果・経路があるか（検索のボタンの色で示す）。 */
  get hasResults(): boolean {
    return this.resultCount > 0 || this.#route.active;
  }

  /** 出している結果の件数（マーカーの当たりと、提供元の結果）。 */
  get resultCount(): number {
    return this.#hits.length + this.#memoHits.length + this.#places.count;
  }

  /** 検索できる提供元があるか（文言を「場所」向けにする）。 */
  get searchesPlaces(): boolean {
    return this.#places.enabled;
  }

  /** 経路を調べられる提供元があるか（ヘルプの文を「経路」向けにする）。 */
  get searchesRoutes(): boolean {
    return this.#route.available;
  }

  /** 経路を出しているか（目的地を持っている）。 */
  get hasRoute(): boolean {
    return this.#route.active;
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
    el.routeShow.addEventListener("click", () => this.#showRoute());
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
    if (
      (!this.#places.idle || this.#route.active) &&
      !this.#host.keepsPlacesWhenClosed()
    ) {
      if (this.#openKey !== null && !this.#isHitKey(this.#openKey)) {
        this.#openKey = null;
        this.#host.unselectMarker();
      }
      this.#places.clear();
      // 経路の線も、帰属表記なしで地図に残さない
      this.#route.clear();
      this.#view = "results";
      this.#destDetached = false;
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
    // 新しい検索は一覧に出す。経路は残す（一覧の上の行から、経路の表示へ戻れる）。目的地が提供元の結果なら、
    // 一覧から消えるので、目的地の印を別に描く
    this.#view = "results";
    if (this.#route.active) this.#destDetached = true;
    this.#centerAtSearch = this.#host.center();
    if (text === "") {
      this.#setResults(null, []);
      this.#memoHits = [];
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
    this.#memoHits = this.#searchMemos(text);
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
    if (query === null) this.#memoHits = [];
    this.#shown.clear();
  }

  /** 検索の結果を消す（一覧・状態の行・地図の印・経路の線）。欄の語は残す（同じ語でもう一度検索できる）。 */
  clear() {
    const had =
      this.#query !== null || this.#status !== "none" || this.#route.active;
    this.#setResults(null, []);
    this.#places.clear();
    this.#route.clear();
    this.#view = "results";
    this.#destDetached = false;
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

  /**
   * 地図メモを、題・本文から探す（端末の中だけ。外へは何も送らない。`enable-memo` のときだけ）。
   * 新しく直したものを先に、上限は POI_SEARCH_LIMIT。
   */
  #searchMemos(text: string): MapMemo[] {
    if (!this.#host.memoEnabled()) return [];
    const fold = (value: string) => value.normalize("NFKC").toLowerCase();
    const needle = fold(text);
    if (needle === "") return [];
    return this.#host
      .memos()
      .filter(memo => fold(`${memo.title}\n${memo.body}`).includes(needle))
      .sort((a, b) => (a.updatedAt < b.updatedAt ? 1 : -1))
      .slice(0, POI_SEARCH_LIMIT);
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
    // 経路の出発地の印（色だけに頼らず、目的地のピンとは形の違う印）
    const origin = this.#route.origin;
    if (origin)
      marks.push({
        key: ROUTE_ORIGIN_KEY,
        lnglat: [origin[0], origin[1]],
        name: this.#host.t("route.origin"),
        origin: true
      });
    // 経路の目的地が、その後の検索で一覧から消えた: 線の先に、目的地の印を残す
    const dest = this.#route.destination;
    if (dest && this.#destPlace && this.#destDetached)
      marks.push({
        key: ROUTE_DEST_KEY,
        lnglat: [dest.lnglat[0], dest.lnglat[1]],
        name: dest.name
      });
    this.#host.showMarks(marks);
    this.#host.showAttributions(this.#attributions());
  }

  /** 出している結果と経路に付ける帰属表記（重ねずに）。 */
  #attributions(): string[] {
    return this.#places.attributionsWith(this.#route.attributions());
  }

  // ---- 経路 ----

  /** 「ここへの経路を調べる」: 一覧を経路の表示に替えて、調べ始める。 */
  #openRoute(row: Row) {
    if (!row.dest) return;
    this.#destPlace = row.place;
    this.#destDetached = false;
    this.#view = "route";
    // 出発地の「地図の中心」は、検索を送ったときの中心（行を開くと、地図は目的地へ寄っている）
    this.#route.open(row.dest, this.#centerAtSearch);
    this.#render();
    this.#syncMarks();
    this.#host.layoutChanged();
    this.#route.focus();
  }

  /** 経路の表示へ戻る（一覧の上の「経路を表示」）。 */
  #showRoute() {
    if (!this.#route.active) return;
    this.#view = "route";
    this.#render();
    this.#host.layoutChanged();
    this.#route.focus();
  }

  /** 検索の一覧へ戻る（経路の線は残る）。`focus` が真なら、フォーカスを一覧の側の入口へ移す。 */
  #showResults(focus: boolean) {
    this.#view = "results";
    this.#render();
    this.#host.layoutChanged();
    if (!focus) return;
    const el = this.#el;
    const target =
      el.results.querySelector<HTMLElement>("button.search-route-open") ??
      (el.routeBar.hidden ? null : el.routeShow) ??
      el.input;
    // 一覧の上に行が足された分、開いていた行が見える範囲から出ていることがある
    if (typeof target.scrollIntoView === "function")
      target.scrollIntoView({ block: "nearest" });
    target.focus({ preventScroll: true });
  }

  /** 経路の答え・失敗・線が変わった。 */
  #routeChanged() {
    this.#render();
    this.#syncMarks();
    this.#host.layoutChanged();
  }

  /** 現在地が分かった・分からなくなった（経路の出発地の切り替えを合わせる）。 */
  gpsChanged() {
    this.#route.gpsChanged();
  }

  /** 位置が取れなかった（経路の出発地の「現在地」を押して待っていたとき、理由を出す）。 */
  gpsFailed(code: string) {
    this.#route.gpsFailed(code);
  }

  /** 地図が動いた（経路の出発地が地図の中心のとき、調べ直す操作を出す）。 */
  viewMoved() {
    this.#route.viewMoved();
  }

  /** 要素が地図を動かし終えた（経路を収めた）: いまの中心を、「調べ直す」を出す比べ元にする。 */
  rebaseView() {
    this.#route.rebaseView();
  }

  /**
   * 地図で、提供元の結果のマーカーが押された: パネルを開いて（閉じていても）、その行を開く。
   * 一覧に無い id なら何もせず偽を返す。
   */
  openRow(key: string): boolean {
    // 経路の目的地・出発地の印: 経路の表示を開く
    if (key === ROUTE_DEST_KEY || key === ROUTE_ORIGIN_KEY) {
      if (!this.#route.active) return false;
      this.open(false);
      this.#showRoute();
      return true;
    }
    const section = this.#sections().find(s => s.rows.some(r => r.key === key));
    if (!section) return false;
    const index = section.rows.findIndex(r => r.key === key);
    if (index >= this.#shownOf(section.id))
      this.#shown.set(section.id, index + 1);
    this.open(false);
    this.#view = "results";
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
    this.#memoHits = this.#searchMemos(this.#query);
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
    // 地図が替わると、経路の「地図の範囲外」の注意書きも替わる
    this.#route.render();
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
    el.noticeText.textContent = t("search.markers_hidden");
    el.showMarkers.textContent = t("search.show_markers");
    el.routeShow.textContent = t("route.show");
    this.#route.renderTexts();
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
            fill: (detail: HTMLElement) => this.#fillDetail(detail, hit, key),
            place: false,
            memo: this.#poiMemoSeed(hit),
            // 経路の目的地にできるのは、経緯度の分かるマーカーだけ（提供元へ渡すのは座標だけ）
            dest: lnglatOf(hit.poi)
              ? {
                  name: hit.name || hit.detail || key || "",
                  lnglat: lnglatOf(hit.poi)!
                }
              : undefined
          };
        })
      });
    if (this.#memoHits.length > 0)
      sections.push({
        id: MEMOS_SECTION,
        title: t("search.group_memos"),
        capped: this.#memoHits.length >= POI_SEARCH_LIMIT,
        rows: this.#memoHits.map(memo => ({
          // 地図メモの印（メモの部品が描く）の id。選ぶと、その場所へ地図が移る
          key: `${MEMO_KEY_PREFIX}${memo.id}`,
          name: memoDisplayTitle(memo) || this.#host.t("memo.untitled"),
          sub: this.#memoSnippet(memo),
          badges: [],
          fill: (detail: HTMLElement) => this.#fillMemo(detail, memo),
          place: false
          // 経路の目的地にはしない・地図メモには足さない（メモの位置は端末の外へ出さない）
        }))
      });
    for (const group of this.#places.groups())
      sections.push({
        id: `place:${group.id}`,
        title: group.title,
        capped: false,
        rows: group.rows.map(row => ({
          key: row.key,
          name: row.name,
          sub: row.sub,
          badges: row.badges,
          fill: row.fill,
          place: true,
          memo: row.memo,
          dest: {
            name: row.name,
            lnglat: row.lnglat,
            providerId: row.providerId
          }
        }))
      });
    return sections;
  }

  #statusText(sections: Section[]): string {
    const t = (key: string, option?: object) => this.#host.t(key, option);
    if (this.#status === "empty") return t("search.empty_query");
    if (this.#status !== "searched") return "";
    // 合計の 1 行（種類ごとの件数は、一覧の見出しにある。上限まで当たったときは、ほかにもありうることを書く。
    // 語を足して絞り込める）
    const parts: string[] = [];
    if (sections.length > 0)
      parts.push(
        t(
          sections.some(section => section.capped)
            ? "search.total_limit"
            : "search.total",
          { count: sections.reduce((n, section) => n + section.rows.length, 0) }
        )
      );
    const pending = this.#places.pendingText();
    if (pending !== null) parts.push(pending);
    if (parts.length === 0)
      // 提供元が使えないとき（失敗）は、探せたのはこの地図のマーカーだけ。提供元の失敗は、下の理由の行に出る
      return t(
        this.#places.failed ? "search.no_marker_results" : "search.no_results",
        { query: this.#query ?? "" }
      );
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
    // 経路の表示は、一覧と入れ替わって出る（経路が消えていたら、一覧に戻す）
    if (this.#view === "route" && !this.#route.active) this.#view = "results";
    const routing = this.#view === "route";
    el.list.hidden = routing;
    this.#route.element.hidden = !routing;
    // 一覧を出している間に経路が残っていれば、経路の表示へ戻る入口を一覧の上に出す
    const dest = this.#route.destination;
    el.routeBar.hidden = routing || !dest;
    // 目的地の名前は信頼できない値: 文字として入れる
    el.routeBarText.textContent = dest
      ? this.#host.t("route.to", { name: dest.name })
      : "";
    // 語は文字として入れる（HTML にしない）
    el.status.textContent = this.#statusText(sections);
    // 経路が出ているときは、押すと経路も消える旨を名前に入れる
    el.clear.textContent = this.#host.t(
      this.#route.active ? "search.clear_with_route" : "search.clear"
    );
    el.clear.hidden = !this.hasResults && this.#places.idle;
    this.syncMarkersHidden();
    this.#places.renderErrors(el.errors);
    this.#places.renderAttribution(el.attribution, this.#attributions());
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
    if (opened) this.#fillRow(detail, row);
    button.addEventListener("click", () => this.#toggle(li, row));
    li.append(button, detail);
    return li;
  }

  /**
   * 開いた行の本文と、「ここへの経路を調べる」。ボタンは本文の先頭に置く（本文が長くても、行を開いた
   * その場で、送らずに届く）。
   */
  #fillRow(detail: HTMLElement, row: Row) {
    row.fill(detail);
    // 本文の先頭のボタンは 1 つの箱に横並びで入れる（8px の間隔は箱の gap）
    const actions = document.createElement("div");
    actions.className = "search-detail-actions";
    if (row.memo && this.#host.memoEnabled()) {
      const memo = row.memo;
      const add = document.createElement("button");
      add.type = "button";
      add.className = "search-add-memo";
      add.setAttribute("part", "search-add-memo");
      const label = memo.name || memo.detail || "";
      add.textContent = this.#host.t("memo.add_from_search");
      // 題にできる文字が無いときは、「「」をメモに追加」にならないよう、見える文字のままにする
      if (label)
        add.setAttribute(
          "aria-label",
          this.#host.t("memo.add_from_search_named", { name: label })
        );
      // 押しても何もしない「追加済み」（disabled にしない: 押した後にフォーカスが外れないように）
      const markAdded = () => {
        add.textContent = this.#host.t("memo.added_to_notes");
        add.removeAttribute("aria-label");
        add.setAttribute("aria-disabled", "true");
      };
      if (this.#host.hasMemo(memo)) markAdded();
      add.addEventListener("click", () => {
        if (add.getAttribute("aria-disabled") === "true") return;
        // 行を開いたまま enable-memo を外された: 足さずにボタンを消す
        if (!this.#host.memoEnabled()) {
          add.remove();
          return;
        }
        // 足した・同じものがある: 押した場所のそばでも分かるよう「追加済み」にする（失敗は押し直せる）
        if (this.#host.addMemo(memo) === "failed") return;
        markAdded();
      });
      actions.append(add);
    }
    // 経路を調べられる提供元があり、行の座標が分かるときだけ出す
    let reason: HTMLElement | null = null;
    if (row.dest && this.#route.available) {
      const open = document.createElement("button");
      open.type = "button";
      open.className = "search-route-open";
      open.setAttribute("part", "route-open");
      open.textContent = this.#host.t("route.open");
      actions.prepend(open);
      // 押せないとき（経路の提供元が、鍵・サイトの失敗で止まっている）は、押せない形で出し、理由をすぐ下に書く
      const blocked = this.#route.blockedReason(row.dest.providerId);
      if (blocked !== null) {
        open.disabled = true;
        reason = document.createElement("p");
        reason.className = "search-route-blocked";
        reason.id = `${detail.id}-route-blocked`;
        reason.textContent = blocked;
        open.setAttribute("aria-describedby", reason.id);
      } else open.addEventListener("click", () => this.#openRoute(row));
    }
    if (actions.childElementCount === 0) return;
    detail.prepend(actions);
    if (reason) actions.after(reason);
  }

  /** メモの 1 行の補足（本文の最初の行。題が無いときは、その行が題なので 2 行目）。 */
  #memoSnippet(memo: MapMemo): string | undefined {
    const lines = memo.body.split("\n").map(line => line.trim());
    const text = (memo.title === "" ? lines.slice(1) : lines).join(" ").trim();
    return text === "" ? undefined : Array.from(text).slice(0, 60).join("");
  }

  /** 開いたメモの行の本文（メモの文字と「メモを開く」）。文字として入れる。 */
  #fillMemo(detail: HTMLElement, memo: MapMemo) {
    detail.replaceChildren();
    if (memo.body !== "") {
      const body = document.createElement("p");
      body.className = "search-memo-body";
      body.textContent = memo.body;
      detail.appendChild(body);
    }
    const open = document.createElement("button");
    open.type = "button";
    open.className = "search-open-marker search-open-memo";
    open.setAttribute("part", "search-open-memo");
    open.textContent = this.#host.t("search.open_memo");
    open.addEventListener("click", () => this.#host.openMemo(memo.id));
    detail.appendChild(open);
  }

  /** 地図のマーカーの当たりを、地図メモに取り込むときの中身にする（経緯度が無ければ取り込めない）。 */
  #poiMemoSeed(hit: PoiSearchHit): PlaceMemoSeed | undefined {
    const lnglat = lnglatOf(hit.poi);
    if (!lnglat) return undefined;
    return {
      name: hit.name,
      detail: hit.detail,
      lnglat
    };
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
    // 開いても名前と住所しか出ない（説明・本文・画像・リンクの無い）マーカーには、開くボタンを出さない
    if (key === undefined || !hasPopupContent(hit.poi)) return;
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
    this.#fillRow(detail, row);
    this.#openKey = key ?? null;
    if (key !== undefined) this.#host.selectMarker(key);
    // 開いた行が一覧の外へはみ出したら、見える所へ送る
    if (typeof li.scrollIntoView === "function")
      li.scrollIntoView({ block: "nearest" });
    // 行を開閉すると板の高さが変わる（まわりの部品の配置を合わせる）
    this.#host.layoutChanged();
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
