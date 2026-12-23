// <maplat-ui> の検索のパネル（part="search-panel"）。モーダルではない（地図と一覧を見比べるため）。
// 広い画面は左上の操作ボタンの列の右隣に重ねる板、狭い画面は下から出る板（配置は styles.ts）。
//
// 探すのは地図に載っているマーカー（POI）だけで、端末の中で行う（headless の searchPois。通信の口を
// 持たない）。このファイルにも通信・読み込みの API を書かない（spec/element-search.spec.ts がソースの
// 文字列で確かめる）。
//
// 地図と要素の内部には、要素から渡された小さな口（SearchPanelHost）だけで触れる（slider.ts と同じ分け方）。
import type { MaplatPoi, PoiLayer } from "@maplat/core/common";
import {
  POI_SEARCH_LIMIT,
  searchPois,
  type PoiSearchHit
} from "../headless/poi-search";

/** パネルが要素から受ける口。 */
export interface SearchPanelHost {
  readonly currentLang: string;
  t(key: string, option?: object): string;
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
    <ul class="search-results" part="search-results"></ul>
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
  results: HTMLUListElement;
}

/** 状態の行に出しているもの（言語を変えたときに同じ内容で描き直す）。 */
type StatusKind = "none" | "empty" | "count" | "no-results";

export class SearchPanel {
  #host: SearchPanelHost;
  #el: PanelParts;
  /** 開いたときにフォーカスを戻す先（検索のボタン）。 */
  #invoker: HTMLElement;
  #open = false;
  /** 最後に送った語（前後の空白を除いたもの）。まだ送っていない・消した後は null。 */
  #query: string | null = null;
  #hits: PoiSearchHit[] = [];
  /** 一覧に出している件数。 */
  #shown = SEARCH_GROUP_PAGE;
  /** 開いている行の POI の id。 */
  #openKey: string | null = null;
  #status: StatusKind = "none";
  #listening = false;
  #onViewport = () => {
    this.#syncCovered();
    this.#host.layoutChanged();
  };

  constructor(root: HTMLElement, invoker: HTMLElement, host: SearchPanelHost) {
    this.#host = host;
    this.#invoker = invoker;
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
      results: q<HTMLUListElement>(".search-results")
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
    return this.#hits.length > 0;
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

  open() {
    if (this.#open) return;
    this.#open = true;
    this.#el.panel.hidden = false;
    this.#listen(true);
    this.#syncCovered();
    this.syncMarkersHidden();
    this.#host.layoutChanged();
    this.#el.input.focus({ preventScroll: true });
  }

  /** 閉じる（結果は残す）。`restoreFocus` が真なら、フォーカスを検索のボタンへ戻す。 */
  close(restoreFocus = true) {
    if (!this.#open) return;
    this.#open = false;
    this.#el.panel.hidden = true;
    this.#listen(false);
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
    const text = this.#el.input.value.trim();
    if (text === "") {
      this.#setResults(null, []);
      this.#status = "empty";
      this.#render();
      this.#host.layoutChanged();
      return;
    }
    const hits = searchPois(
      this.#host.poiLayers(),
      text,
      this.#host.currentLang
    );
    this.#setResults(text, hits);
    this.#status = hits.length > 0 ? "count" : "no-results";
    this.#render();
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

  /** 結果を置き換える。開いていた行は閉じ、マーカーの選択を外す。 */
  #setResults(query: string | null, hits: PoiSearchHit[]) {
    if (this.#openKey !== null) this.#host.unselectMarker();
    this.#openKey = null;
    this.#query = query;
    this.#hits = hits;
    this.#shown = SEARCH_GROUP_PAGE;
  }

  /** 検索の結果を消す（一覧・状態の行）。欄の語は残す（同じ語でもう一度検索できる）。 */
  clear() {
    const had = this.#query !== null || this.#status !== "none";
    this.#setResults(null, []);
    this.#status = "none";
    this.#render();
    if (had) this.#host.layoutChanged();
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
    const before = this.#hits.length;
    this.#hits = searchPois(
      this.#host.poiLayers(),
      this.#query,
      this.#host.currentLang
    );
    if (this.#openKey !== null) {
      const index = this.#hits.findIndex(h => poiKey(h.poi) === this.#openKey);
      if (index < 0) {
        this.#openKey = null;
        this.#host.unselectMarker();
      } else if (index >= this.#shown) {
        this.#shown = index + 1;
      }
    }
    this.#status = this.#hits.length > 0 ? "count" : "no-results";
    this.#render();
    const had = before > 0;
    const has = this.#hits.length > 0;
    if (had !== has) this.#host.layoutChanged();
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
    el.panel.setAttribute("aria-label", t("control.search_markers"));
    el.input.placeholder = t("search.placeholder_markers");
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
    this.#el.notice.hidden = !(
      this.#hits.length > 0 && this.#host.markersHidden()
    );
  }

  /** 当たりが検索の上限に届いた（これより多いかもしれない）。 */
  #capped(): boolean {
    return this.#hits.length >= POI_SEARCH_LIMIT;
  }

  #statusText(): string {
    const t = (key: string, option?: object) => this.#host.t(key, option);
    switch (this.#status) {
      case "empty":
        return t("search.empty_query");
      case "count":
        // 上限まで当たったときは、ほかにもありうることを書く（語を足して絞り込める）
        return t(this.#capped() ? "search.count_limit" : "search.count", {
          label: t("search.group_markers"),
          count: this.#hits.length
        });
      case "no-results":
        return t("search.no_results", { query: this.#query ?? "" });
      default:
        return "";
    }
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
    // 語は文字として入れる（HTML にしない）
    el.status.textContent = this.#statusText();
    el.clear.hidden = this.#hits.length === 0;
    this.syncMarkersHidden();
    el.results.replaceChildren();
    if (this.#hits.length === 0) return;

    const t = (key: string, option?: object) => this.#host.t(key, option);
    const group = document.createElement("li");
    group.className = "search-group";
    group.setAttribute("part", "search-group");
    const title = document.createElement("h5");
    title.className = "search-group-title";
    title.setAttribute("part", "search-group-title");
    title.textContent = `${t("search.group_markers")} (${this.#hits.length}${this.#capped() ? "+" : ""})`;
    const list = document.createElement("ul");
    list.className = "search-group-list";
    const shown = this.#hits.slice(0, this.#shown);
    shown.forEach((hit, index) => list.appendChild(this.#row(hit, index)));
    group.append(title, list);
    const rest = this.#hits.length - shown.length;
    if (rest > 0) {
      const more = document.createElement("button");
      more.type = "button";
      more.className = "search-more";
      more.setAttribute("part", "search-more");
      more.textContent = t("search.more", { count: rest });
      more.addEventListener("click", () => {
        const first = this.#shown;
        this.#shown = this.#hits.length;
        this.#render();
        // 足した最初の行へフォーカスを移す（押したボタンは消える）
        el.results
          .querySelectorAll<HTMLButtonElement>("button.search-result")
          [first]?.focus({ preventScroll: true });
      });
      group.appendChild(more);
    }
    el.results.appendChild(group);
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
  #row(hit: PoiSearchHit, index: number): HTMLLIElement {
    const t = (key: string, option?: object) => this.#host.t(key, option);
    const key = poiKey(hit.poi);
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
    // 名前は信頼できない POI データ: 文字として入れる
    name.textContent = hit.name || hit.detail || key || "";
    text.appendChild(name);
    if (hit.detail && hit.name) {
      const sub = document.createElement("span");
      sub.className = "sub";
      sub.textContent = hit.detail;
      text.appendChild(sub);
    }
    // 行にマーカーの画像は置かない（画像の取得が、当たったマーカーを画像の置き場所へ知らせることになる）
    button.append(chevron, text);
    if (hit.layer.hide) {
      // 非表示のレイヤーのマーカーは、選んでも地図に出ない。その理由を行に書いておく
      const badge = document.createElement("span");
      badge.className = "search-badge";
      badge.textContent = t("search.layer_hidden");
      button.appendChild(badge);
    }
    const detail = document.createElement("div");
    detail.className = "search-result-detail";
    detail.setAttribute("part", "search-result-detail");
    detail.id = detailId;
    const opened = key !== undefined && key === this.#openKey;
    button.setAttribute("aria-expanded", opened ? "true" : "false");
    detail.hidden = !opened;
    if (opened) this.#fillDetail(detail, hit, key);
    button.addEventListener("click", () => this.#toggle(li, hit));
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
  #toggle(li: HTMLLIElement, hit: PoiSearchHit) {
    const key = poiKey(hit.poi);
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
    this.#fillDetail(detail, hit, key);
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
