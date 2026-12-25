// <maplat-ui> の地図メモ（利用者が地図の上に自分で置く、題・本文・位置のメモ）。
//
//   - 地図面の長押し・右クリックから「ここにメモを追加」を出す（長押しの見張りは long-press.ts）
//   - メモは、地図に載せたマーカー（POI）とは別の予約のレイヤー（MEMO_LAYER_ID）に描く。要素の表示の切り替え
//     （メモの表示のスイッチ）は、この予約のレイヤーだけを出し入れする（ページのマーカーのレイヤーには触れない）
//   - 位置は経緯度で持ち、地図へは経緯度の POI として渡す。座標の変換と、地図を切り替えたときの描き直しは層 A が行う
//   - 保存・検証・書き出し・読み込みは headless の createMemoStore・parseMemoJson（実装は 1 つ）。
//     保存先は、要素から渡された localStorage と同じ形の入れ物だけで、端末の外へは何も送らない
//     （このファイルに通信・読み込みの API を書かないことを、spec/element-memo.spec.ts がソースの文字列で確かめる）
//
// 要素の内部には、要素から渡された小さな口（MemoHost）だけで触れる（search.ts と同じ分け方）。
// 後から、検索結果のメモへの取り込み（add の入口は addAt・メモの `source`）と、表記レイヤーのような別の種類の
// レイヤー（レイヤーの id を差し替えられる形）を足せるようにしてある。
import type { MaplatAppElement, MaplatPoi } from "@maplat/core/common";
import {
  MEMO_BODY_MAX,
  MEMO_MAX_COUNT,
  MEMO_TITLE_MAX,
  createMemoStore,
  isMemoError,
  memoDisplayTitle,
  memoStorageKey,
  parseMemoJson,
  type MapMemo,
  type MemoErrorCode,
  type MemoStorage,
  type MemoStore
} from "../headless/memo";
import {
  addPlaceToMemo,
  findPlaceMemo,
  type PlaceMemoSeed
} from "../headless/memo-from-search";

/** メモを描く予約のレイヤーの id（ページのマーカーの id と重ならない。検索の印のレイヤーとも別）。 */
export const MEMO_LAYER_ID = "maplat-ui-memo";
/** メモの POI の id の接頭辞（メモの id の前に付ける）。 */
export const MEMO_KEY_PREFIX = "maplat-memo:";

const svg = (body: string, width: number, height: number): string =>
  `data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">${body}</svg>`
  )}`;

/** メモのマーカー（橙の四角い付箋のピン。既定のピン・検索の青と見分けられる）。下端の中央が地点。 */
export const MEMO_ICON = svg(
  `<path d="M4 2h24a2 2 0 0 1 2 2v22l-14 14-14-14V4a2 2 0 0 1 2-2z" fill="#e8860c" stroke="#fff" stroke-width="2"/><rect x="9" y="9" width="14" height="3" rx="1" fill="#fff"/><rect x="9" y="15" width="14" height="3" rx="1" fill="#fff"/><rect x="9" y="21" width="8" height="3" rx="1" fill="#fff"/>`,
  32,
  42
);

/** 選択中のメモのマーカー（ひとまわり大きく、濃い橙）。 */
export const MEMO_ICON_SELECTED = svg(
  `<path d="M5 2h30a2 2 0 0 1 2 2v28l-17 18-17-18V4a2 2 0 0 1 2-2z" fill="#b85f00" stroke="#fff" stroke-width="2"/><rect x="11" y="11" width="18" height="4" rx="1.500" fill="#fff"/><rect x="11" y="19" width="18" height="4" rx="1.500" fill="#fff"/><rect x="11" y="27" width="10" height="4" rx="1.500" fill="#fff"/>`,
  40,
  52
);

/** メモのメニューの項目（maplat-ui の汎用メニューの形のうち、使うところだけ）。 */
export interface MemoMenuItem {
  text: string;
  html: false;
  callback: () => void;
}

/** 長押しの位置を経緯度にして、メニューを開くまでの口（要素が渡す）。 */
export interface MemoHost {
  readonly currentLang: string;
  t(key: string, option?: object): string;
  /** 保存の入れ物を分けるアプリの識別（app-id）。 */
  appKey(): string;
  /** 保存先（localStorage。使えなければ null）。 */
  storage(): MemoStorage | null;
  /** 準備の済んだ地図（無ければ null）。 */
  app(): MaplatAppElement | null;
  call(name: string, fn: (app: MaplatAppElement) => unknown): void;
  openModal(modal: HTMLElement): void;
  closeModal(modal: HTMLElement): void;
  /** 短い知らせを地図の枠の中に出す。action があれば、知らせの中にボタンも出す（出す長さは文字数に合わせて伸びる）。 */
  toast(message: string, action?: { label: string; run: () => void }): void;
  /** マーカーを非表示にしているか。 */
  markersHidden(): boolean;
  /** マーカーの非表示を解く。 */
  showMarkers(): void;
  /** 地図の位置（client 座標）にメニューを出す。 */
  menuAt(
    items: MemoMenuItem[],
    clientX: number,
    clientY: number,
    label: string,
    /** タッチ・ペンの入口か（メニューの項目を押しやすい高さにする）。 */
    touch?: boolean
  ): void;
  closeMenu(): void;
  /** 今の地図の中心（経緯度）。 */
  center(): [number, number] | undefined;
  centerOn(lnglat: [number, number]): void;
  selectMarker(id: string): void;
  unselectMarker(): void;
}

/** モーダル 2 枚（一覧と編集）の骨組み。閉じるボタンは要素の共通の部品を受け取る。 */
export function memoTemplate(closeButton: (part: string) => string): string {
  return `
  <div class="modal memo-modal" part="memo-modal" hidden>
    <div class="dialog" role="dialog" aria-modal="true" aria-labelledby="memo-title">
      <div class="header">
        <h4 class="title" id="memo-title" part="memo-title"></h4>
        ${closeButton("memo-close")}
      </div>
      <div class="body memo-body">
        <div class="memo-toolbar">
          <label class="memo-visible" part="memo-visible">
            <span class="memo-visible-text"></span>
            <span class="switch"><input type="checkbox" part="memo-visible-switch"><span class="track" aria-hidden="true"></span></span>
          </label>
          <button type="button" class="memo-btn primary memo-add-center" part="memo-add-center"></button>
        </div>
        <p class="memo-notice" part="memo-notice" role="status" hidden></p>
        <p class="search-notice memo-hidden-notice" part="memo-hidden-notice" hidden><span class="memo-hidden-text"></span><button type="button" class="search-show-markers memo-show-markers" part="memo-show-markers"></button></p>
        <p class="memo-status" part="memo-status" role="status" aria-live="polite" hidden><span class="memo-status-text"></span><button type="button" class="memo-btn memo-undo" part="memo-undo" hidden></button></p>
        <label class="memo-filter-field" hidden><span class="sr-only memo-filter-label"></span>
          <input type="search" class="memo-input memo-filter" part="memo-filter" autocomplete="off" enterkeyhint="search">
        </label>
        <p class="memo-empty" part="memo-empty"></p>
        <p class="memo-filter-none" part="memo-filter-none" role="status" hidden></p>
        <ul class="memo-items" part="memo-items"></ul>
        <details class="memo-more" part="memo-more">
          <summary class="memo-more-summary"></summary>
          <div class="memo-more-body">
            <p class="memo-storage-note"></p>
            <div class="memo-more-actions">
              <button type="button" class="memo-btn memo-to-file" part="memo-to-file"></button>
              <button type="button" class="memo-btn memo-from-file" part="memo-from-file"></button>
              <input type="file" class="memo-file" accept="application/json,.json" hidden>
            </div>
            <div class="memo-clear">
              <button type="button" class="memo-btn danger memo-clear-start" part="memo-clear"></button>
              <span class="memo-clear-confirm" hidden>
                <span class="memo-clear-text"></span>
                <button type="button" class="memo-btn danger memo-clear-yes"></button>
                <button type="button" class="memo-btn memo-clear-no"></button>
              </span>
            </div>
          </div>
        </details>
      </div>
    </div>
  </div>
  <div class="modal memo-edit-modal" part="memo-edit-modal" hidden>
    <div class="dialog" role="dialog" aria-modal="true" aria-labelledby="memo-edit-title">
      <div class="header">
        <h4 class="title" id="memo-edit-title" part="memo-edit-title"></h4>
        ${closeButton("memo-edit-close")}
      </div>
      <form class="body memo-form" part="memo-form" novalidate>
        <label class="memo-field"><span class="memo-label memo-label-title"></span>
          <input type="text" class="memo-input memo-title-input" part="memo-title-input" maxlength="${MEMO_TITLE_MAX}" autocomplete="off" enterkeyhint="next">
        </label>
        <label class="memo-field"><span class="memo-label memo-label-body"></span>
          <textarea class="memo-input memo-body-input" part="memo-body-input" rows="6" maxlength="${MEMO_BODY_MAX}"></textarea>
        </label>
        <p class="memo-position" part="memo-position" aria-live="polite"></p>
        <button type="button" class="memo-btn memo-move-center" part="memo-move-center" hidden></button>
        <p class="memo-error" part="memo-error" role="alert" hidden></p>
        <div class="memo-bottom">
        <div class="memo-discard" part="memo-discard" role="group" aria-labelledby="memo-discard-text" hidden>
          <span class="memo-discard-text" id="memo-discard-text"></span>
          <button type="button" class="memo-btn danger memo-discard-yes" part="memo-discard-yes"></button>
          <button type="button" class="memo-btn memo-discard-no" part="memo-discard-no"></button>
        </div>
        <div class="memo-actions">
          <button type="submit" class="memo-btn primary memo-save" part="memo-save"></button>
          <button type="button" class="memo-btn memo-cancel" part="memo-cancel"></button>
          <span class="memo-delete-area">
            <button type="button" class="memo-btn danger memo-delete" part="memo-delete" hidden></button>
            <span class="memo-delete-confirm" hidden>
              <span class="memo-delete-text"></span>
              <button type="button" class="memo-btn danger memo-delete-yes"></button>
              <button type="button" class="memo-btn memo-delete-no"></button>
            </span>
          </span>
        </div>
        </div>
      </form>
    </div>
  </div>`;
}

const ERROR_KEYS: Partial<Record<MemoErrorCode, string>> = {
  empty: "memo.err_empty",
  position: "memo.err_position",
  limit: "memo.err_limit",
  "not-found": "memo.err_not_found",
  format: "memo.err_format",
  "too-large": "memo.err_too_large"
};

/** 一覧にこの件数を超えたら、絞り込みの欄を出す。 */
export const MEMO_FILTER_FROM = 10;

/** 地図メモの操作の口。 */
export class MemoController {
  readonly #root: ParentNode;
  readonly #host: MemoHost;
  readonly #list: HTMLElement;
  readonly #edit: HTMLElement;
  readonly #q: <T extends Element = HTMLElement>(selector: string) => T;
  #store: MemoStore | null = null;
  #storeKey = "";
  #unsubscribe: (() => void) | null = null;
  #storageListener: ((evt: StorageEvent) => void) | null = null;
  #enabled = false;
  /** 長押しの回数（位置を調べている間に取り消された・次の長押しが来たことを見分ける）。 */
  #pressSeq = 0;
  /** 長押しで出したメニューが出ているか。 */
  #menuShown = false;
  // 地図に描いている並びの写し（同じ並びなら描き直さない）
  #drawnKey = "";
  // 編集中のメモ（null なら追加）・追加するときの位置
  #editingId: string | null = null;
  #pending: [number, number] | null = null;
  // 一覧の状態の行に出しているメッセージ（言語の切り替えで出し直さない短い文）
  #statusText = "";
  // 編集を開いたときの中身（閉じるときに、書きかけが変わっているかを見る）と、今の編集の位置
  #baseline = { title: "", body: "", lnglat: [0, 0] as [number, number] };
  #position: [number, number] = [0, 0];
  // 直前に削除したメモ（［元に戻す］で戻す。次の知らせ・次の削除で入れ替わる）
  #undo: MapMemo | null = null;
  // 一覧の絞り込みの文字
  #filter = "";

  constructor(root: ParentNode, host: MemoHost) {
    this.#root = root;
    this.#host = host;
    this.#q = <T extends Element = HTMLElement>(selector: string) =>
      this.#root.querySelector(selector) as T;
    this.#list = this.#q(".memo-modal");
    this.#edit = this.#q(".memo-edit-modal");
    this.#wire();
  }

  // ---- 状態 ----

  /** メモを使うか（enable-memo）。偽にすると、モーダルを閉じて地図の印も消す（保存したメモは消さない）。 */
  setEnabled(flag: boolean) {
    if (flag === this.#enabled) return;
    this.#enabled = flag;
    if (!flag) {
      this.closeAll();
      this.removeFromMap();
      this.#disposeStore();
      return;
    }
    this.sync();
  }

  get enabled(): boolean {
    return this.#enabled;
  }

  /** 保存庫（使うときに作る。無効・準備前は null）。 */
  get store(): MemoStore | null {
    return this.#ensureStore();
  }

  get isOpen(): boolean {
    return !this.#list.hidden || !this.#edit.hidden;
  }

  /** 地図の準備ができた・地図が替わった・言語が替わったときに、保存庫と地図の印を合わせる。 */
  sync() {
    if (!this.#enabled) return;
    this.#ensureStore();
    this.#draw();
    this.#renderList();
  }

  #ensureStore(): MemoStore | null {
    if (!this.#enabled) return null;
    const key = memoStorageKey(this.#host.appKey());
    if (this.#store && this.#storeKey === key) return this.#store;
    this.#disposeStore();
    const store = createMemoStore({
      storage: this.#host.storage(),
      appKey: this.#host.appKey()
    });
    this.#store = store;
    this.#storeKey = key;
    this.#unsubscribe = store.subscribe(() => {
      this.#draw();
      this.#renderList();
    });
    // ほかのタブ・窓で変えたメモを取り込む
    if (typeof window !== "undefined") {
      const listener = (evt: StorageEvent) => {
        if (evt.key !== null && evt.key !== key) return;
        store.reload();
      };
      window.addEventListener("storage", listener);
      this.#storageListener = listener;
    }
    return store;
  }

  #disposeStore() {
    this.#unsubscribe?.();
    this.#unsubscribe = null;
    if (this.#storageListener && typeof window !== "undefined")
      window.removeEventListener("storage", this.#storageListener);
    this.#storageListener = null;
    this.#store = null;
    this.#storeKey = "";
  }

  // ---- 地図への描画 ----

  /** 地図のメモの印を、保存庫の今の並びに合わせる（表示が切ってあれば消す）。 */
  #draw() {
    const store = this.#store;
    if (!store || !this.#host.app()) return;
    const memos = store.visible ? store.list() : [];
    const key = JSON.stringify(
      memos.map(m => [m.id, m.title, m.body, m.lnglat])
    );
    if (key === this.#drawnKey) return;
    this.#drawnKey = key;
    this.#host.call("memo markers", app => {
      if (app.getPoiLayer(MEMO_LAYER_ID)) app.removePoiLayer(MEMO_LAYER_ID);
      if (memos.length === 0) return;
      app.addPoiLayer(MEMO_LAYER_ID, {
        name: this.#host.t("memo.layer_name"),
        icon: MEMO_ICON,
        selectedIcon: MEMO_ICON_SELECTED,
        pois: memos.map(memo => ({
          id: `${MEMO_KEY_PREFIX}${memo.id}`,
          namespaceID: `${MEMO_KEY_PREFIX}${memo.id}`,
          lnglat: [memo.lnglat[0], memo.lnglat[1]],
          name: this.#displayName(memo),
          icon: MEMO_ICON,
          selectedIcon: MEMO_ICON_SELECTED
        }))
      });
    });
  }

  /** 外す地図から、メモの印を片付ける（保存したメモは消さない）。 */
  removeFromMap() {
    this.#drawnKey = "";
    this.#host.call("memo markers", app => {
      if (app.getPoiLayer(MEMO_LAYER_ID)) app.removePoiLayer(MEMO_LAYER_ID);
    });
  }

  /** 地図が替わって（子を付け直して）描き直しが要る。 */
  redraw() {
    this.#drawnKey = "";
    this.#draw();
  }

  /** 押された POI がメモなら、そのメモの id。 */
  memoIdOf(poi: MaplatPoi): string | undefined {
    const key =
      typeof poi.namespaceID === "string" && poi.namespaceID !== ""
        ? poi.namespaceID
        : typeof poi.id === "string"
          ? poi.id
          : undefined;
    if (key === undefined || !key.startsWith(MEMO_KEY_PREFIX)) return undefined;
    const id = key.slice(MEMO_KEY_PREFIX.length);
    return this.#store?.get(id) ? id : undefined;
  }

  #displayName(memo: MapMemo): string {
    return memoDisplayTitle(memo) || this.#host.t("memo.untitled");
  }

  // ---- 長押し・メニュー ----

  /** 長押し・右クリックの位置に「ここにメモを追加」のメニューを出す。位置を経緯度にできないときは知らせる。 */
  async onLongPress(clientX: number, clientY: number, touch = false) {
    if (!this.#enabled) return;
    const app = this.#host.app();
    if (!app) return;
    const seq = ++this.#pressSeq;
    this.#menuShown = false;
    let point: { longitude: number; latitude: number } | null | undefined;
    try {
      point = await app.clientPointToLngLat(clientX, clientY);
    } catch {
      point = null;
    }
    // 位置を調べている間に、押したまま動かされた（長押しの取り消し）・別の長押しが来た
    if (seq !== this.#pressSeq) return;
    if (!point || !Number.isFinite(point.longitude)) {
      this.#host.toast(this.#host.t("memo.out_of_range"));
      return;
    }
    const lnglat: [number, number] = [point.longitude, point.latitude];
    this.#menuShown = true;
    this.#host.menuAt(
      [
        {
          text: this.#host.t("memo.add_here"),
          html: false,
          callback: () => this.openNew(lnglat)
        }
      ],
      clientX,
      clientY,
      this.#host.t("memo.menu_label"),
      touch
    );
  }

  /**
   * 長押しが成立した後に、押したまま大きく動かされた: メニューを閉じる（まだ出ていなければ出さない）。
   * 長押しで出したメニューだけを閉じる。
   */
  cancelLongPress() {
    this.#pressSeq++;
    if (!this.#menuShown) return;
    this.#menuShown = false;
    this.#host.closeMenu();
  }

  // ---- 一覧 ----

  openList() {
    if (!this.#enabled || !this.#ensureStore()) return;
    this.#host.closeMenu();
    this.#statusText = "";
    this.#undo = null;
    this.#filter = "";
    this.#q<HTMLInputElement>(".memo-filter").value = "";
    this.#renderList();
    this.#host.openModal(this.#list);
    this.#q<HTMLElement>(".memo-modal .memo-add-center").focus({
      preventScroll: true
    });
  }

  closeList() {
    if (this.#list.hidden) return;
    this.#resetClearConfirm();
    this.#host.closeModal(this.#list);
  }

  /** 開いているモーダルを手前から 1 枚閉じる（Esc 用）。閉じたら true。 */
  closeTop(): boolean {
    if (!this.#edit.hidden) {
      // 捨てるかの確認が出ている間の Esc は、確認をやめて書き続ける
      if (!this.#q(".memo-discard").hidden) this.#keepWriting();
      else this.requestCloseEditor();
      return true;
    }
    if (!this.#list.hidden) {
      this.closeList();
      return true;
    }
    return false;
  }

  closeAll() {
    this.closeEditor();
    this.closeList();
  }

  /** 一覧の並び（新しく直した順）。 */
  #sorted(memos: MapMemo[]): MapMemo[] {
    return memos.slice().sort((a, b) => (a.updatedAt < b.updatedAt ? 1 : -1));
  }

  /** 絞り込みに合うメモか（題・本文のどちらかに、大文字小文字を問わず含む）。 */
  #matchesFilter(memo: MapMemo): boolean {
    const word = this.#filter.trim().toLowerCase();
    if (word === "") return true;
    return `${memo.title}\n${memo.body}`.toLowerCase().includes(word);
  }

  #renderList() {
    const store = this.#store;
    if (!store) return;
    const t = (key: string, option?: object) => this.#host.t(key, option);
    const memos = store.list();
    this.#q(".memo-modal .title").textContent = t("memo.title");
    const closeButton = this.#q<HTMLButtonElement>(".memo-modal .close");
    closeButton.querySelector(".sr-only")!.textContent = t("html.close");
    closeButton.title = t("html.close");
    this.#q(".memo-visible-text").textContent = t("memo.show_on_map");
    const visible = this.#q<HTMLInputElement>(".memo-visible input");
    visible.checked = store.visible;
    visible.setAttribute("aria-label", t("memo.show_on_map"));
    this.#q(".memo-add-center").textContent = t("memo.add_center");
    this.#q(".memo-more-summary").textContent = t("memo.more");
    this.#q(".memo-to-file").textContent = t("memo.save_file");
    this.#q(".memo-from-file").textContent = t("memo.load_file");
    this.#q(".memo-clear-start").textContent = t("memo.clear");
    this.#q(".memo-clear-yes").textContent = t("memo.clear_yes");
    this.#q(".memo-clear-no").textContent = t("memo.delete_cancel");
    this.#q(".memo-storage-note").textContent = store.persistent
      ? t("memo.storage_note")
      : t("memo.storage_unavailable");
    (this.#q(".memo-to-file") as HTMLButtonElement).disabled =
      memos.length === 0;
    (this.#q(".memo-clear-start") as HTMLButtonElement).disabled =
      memos.length === 0;
    // 保存できないときの知らせは、すぐ消える知らせではなく、一覧の上に残す
    const notice = this.#q(".memo-notice");
    notice.hidden = store.persistent;
    notice.textContent = store.persistent ? "" : t("memo.storage_unavailable");
    // マーカーを非表示にしている間は、メモも見えない。理由と戻す入口を出す
    const hiddenNotice = this.#q(".memo-hidden-notice");
    hiddenNotice.hidden = !this.#host.markersHidden();
    this.#q(".memo-hidden-text").textContent = t("search.markers_hidden");
    this.#q(".memo-show-markers").textContent = t("search.show_markers");
    this.#renderStatus();
    const empty = this.#q(".memo-empty");
    empty.hidden = memos.length > 0;
    empty.textContent = t("memo.empty");

    // 一覧が長くなったら絞り込みの欄を出す（少ないうちは出さない）
    const filterField = this.#q(".memo-filter-field");
    const filterInput = this.#q<HTMLInputElement>(".memo-filter");
    const filterable = memos.length > MEMO_FILTER_FROM;
    filterField.hidden = !filterable;
    if (!filterable && this.#filter !== "") {
      this.#filter = "";
      filterInput.value = "";
    }
    this.#q(".memo-filter-label").textContent = t("memo.filter");
    filterInput.placeholder = t("memo.filter");

    const ul = this.#q<HTMLUListElement>(".memo-items");
    ul.replaceChildren();
    // 新しく直した順に並べる
    let shown = 0;
    for (const memo of this.#sorted(memos)) {
      if (!this.#matchesFilter(memo)) continue;
      shown++;
      ul.appendChild(this.#renderRow(memo));
    }
    const none = this.#q(".memo-filter-none");
    none.hidden = !(memos.length > 0 && shown === 0);
    none.textContent = t("memo.filter_none");
  }

  /** 一覧の状態の行（直前の操作の結果。削除の直後だけ［元に戻す］が付く）。 */
  #renderStatus() {
    const status = this.#q(".memo-status");
    const undo = this.#q<HTMLButtonElement>(".memo-undo");
    status.hidden = this.#statusText === "";
    this.#q(".memo-status-text").textContent = this.#statusText;
    undo.hidden = this.#undo === null;
    // 隠している間は文字も持たない（状態の行の文を読むとき、ボタンの名前が混ざらないように）
    undo.textContent = this.#undo === null ? "" : this.#host.t("memo.undo");
  }

  #renderRow(memo: MapMemo): HTMLLIElement {
    const t = (key: string, option?: object) => this.#host.t(key, option);
    const li = document.createElement("li");
    li.className = "memo-item";
    li.setAttribute("part", "memo-item");
    li.dataset.memoId = memo.id;
    const main = document.createElement("button");
    main.type = "button";
    main.className = "memo-item-main";
    main.setAttribute("part", "memo-item-main");
    const name = document.createElement("span");
    name.className = "memo-item-title";
    name.textContent = this.#displayName(memo);
    main.appendChild(name);
    const snippet = this.#snippet(memo);
    if (snippet) {
      const body = document.createElement("span");
      body.className = "memo-item-body";
      body.id = `memo-item-body-${memo.id}`;
      body.textContent = snippet;
      main.appendChild(body);
    }
    const when = document.createElement("span");
    when.className = "memo-item-date";
    when.id = `memo-item-date-${memo.id}`;
    when.textContent = this.#formatTime(memo.updatedAt);
    main.appendChild(when);
    // 行の本体を押しても編集が開く（マウス・指の近道）。キーボードと読み上げには、操作の名前のある
    // 「編集」のボタンを使ってもらうので、ここは Tab の順に入れず、読み上げにも出さない
    main.tabIndex = -1;
    main.setAttribute("aria-hidden", "true");
    main.addEventListener("click", () => this.openEdit(memo.id));
    const actions = document.createElement("span");
    actions.className = "memo-item-actions";
    const edit = document.createElement("button");
    edit.type = "button";
    edit.className = "memo-btn memo-item-edit";
    edit.setAttribute("part", "memo-item-edit");
    edit.textContent = t("memo.edit");
    edit.setAttribute(
      "aria-label",
      t("memo.edit_named", { name: this.#displayName(memo) })
    );
    // 行の本体は読み上げに出さないので、本文と日時は「編集」の説明として読ませる
    edit.setAttribute(
      "aria-describedby",
      `${snippet ? `memo-item-body-${memo.id} ` : ""}memo-item-date-${memo.id}`
    );
    edit.addEventListener("click", () => this.openEdit(memo.id));
    const show = document.createElement("button");
    show.type = "button";
    show.className = "memo-btn memo-item-show";
    show.setAttribute("part", "memo-item-show");
    show.textContent = t("memo.show_place");
    show.setAttribute(
      "aria-label",
      t("memo.show_place_named", { name: this.#displayName(memo) })
    );
    show.addEventListener("click", () => this.#showOnMap(memo));
    actions.append(edit, show);
    li.append(main, actions);
    return li;
  }

  /** 一覧の行の「編集」へフォーカスを移す（その行が無ければ false）。 */
  #focusRow(id: string): boolean {
    for (const li of this.#root.querySelectorAll<HTMLElement>(
      ".memo-items .memo-item"
    )) {
      if (li.dataset.memoId !== id) continue;
      const button = li.querySelector<HTMLElement>(".memo-item-edit");
      if (!button) return false;
      button.focus({ preventScroll: false });
      return true;
    }
    return false;
  }

  #snippet(memo: MapMemo): string {
    if (memo.title === "") {
      // 題が無いとき、本文の最初の行は題として出しているので、2 行目以降を出す
      const rest = memo.body.split("\n").slice(1).join(" ").trim();
      return Array.from(rest).slice(0, 80).join("");
    }
    return Array.from(memo.body.replace(/\s+/g, " ")).slice(0, 80).join("");
  }

  #formatTime(iso: string): string {
    try {
      return new Intl.DateTimeFormat(this.#host.currentLang, {
        dateStyle: "medium",
        timeStyle: "short"
      }).format(new Date(iso));
    } catch {
      return iso.slice(0, 16).replace("T", " ");
    }
  }

  /** 一覧のメモを、地図の中心にして見せる（一覧は閉じる）。表示が切ってあれば入れる。 */
  #showOnMap(memo: MapMemo) {
    const store = this.#store;
    if (!store) return;
    if (!store.visible) store.visible = true;
    // マーカーを非表示にしていると、メモの印も見えない。見せに行くので解く
    if (this.#host.markersHidden()) this.#host.showMarkers();
    this.closeList();
    this.#host.centerOn([memo.lnglat[0], memo.lnglat[1]]);
    this.#host.selectMarker(`${MEMO_KEY_PREFIX}${memo.id}`);
  }

  #setStatus(text: string, undo: MapMemo | null = null) {
    this.#statusText = text;
    this.#undo = undo;
    this.#renderStatus();
  }

  /** 直前に削除したメモを戻す。 */
  #undoDelete() {
    const store = this.#ensureStore();
    const memo = this.#undo;
    if (!store || !memo) return;
    try {
      store.importMemos({ memos: [memo], skipped: 0 }, "merge");
    } catch (error) {
      this.#setStatus(this.#errorText(error));
      return;
    }
    if (!store.visible) store.visible = true;
    if (this.#host.markersHidden()) this.#host.showMarkers();
    this.#setStatus(
      this.#host.t("memo.restored", { name: this.#displayName(memo) })
    );
    if (!this.#list.hidden) this.#focusRow(memo.id);
  }

  // ---- 追加・編集・削除 ----

  /** 位置を指して、新しいメモを書く画面を開く。 */
  openNew(lnglat: [number, number]) {
    if (!this.#enabled || !this.#ensureStore()) return;
    this.#host.closeMenu();
    this.#editingId = null;
    this.#pending = [lnglat[0], lnglat[1]];
    this.#position = [lnglat[0], lnglat[1]];
    this.#openEditor("", "", lnglat);
  }

  /** 今の地図の中心に、新しいメモを書く画面を開く（キーボードだけの操作・地図を長押ししにくい端末向け）。 */
  openNewAtCenter() {
    const center = this.#host.center();
    if (!center) {
      this.#host.toast(this.#host.t("memo.out_of_range"));
      return;
    }
    this.openNew(center);
  }

  openEdit(id: string) {
    const store = this.#ensureStore();
    const memo = store?.get(id);
    if (!memo) return;
    this.#host.closeMenu();
    this.#editingId = id;
    this.#pending = null;
    this.#position = [memo.lnglat[0], memo.lnglat[1]];
    this.#openEditor(memo.title, memo.body, memo.lnglat);
  }

  #openEditor(title: string, body: string, lnglat: [number, number]) {
    const t = (key: string, option?: object) => this.#host.t(key, option);
    const editing = this.#editingId !== null;
    this.#q("#memo-edit-title").textContent = t(
      editing ? "memo.edit_title" : "memo.add_title"
    );
    const closeButton = this.#q<HTMLButtonElement>(".memo-edit-modal .close");
    closeButton.querySelector(".sr-only")!.textContent = t("html.close");
    closeButton.title = t("html.close");
    this.#q(".memo-label-title").textContent = t("memo.label_title");
    this.#q(".memo-label-body").textContent = t("memo.label_body");
    const titleInput = this.#q<HTMLInputElement>(".memo-title-input");
    const bodyInput = this.#q<HTMLTextAreaElement>(".memo-body-input");
    titleInput.value = title;
    bodyInput.value = body;
    this.#baseline = {
      title,
      body,
      lnglat: [lnglat[0], lnglat[1]]
    };
    this.#q(".memo-position").textContent = t("memo.position", {
      lat: lnglat[1].toFixed(5),
      lng: lnglat[0].toFixed(5)
    });
    const move = this.#q<HTMLButtonElement>(".memo-move-center");
    move.hidden = !editing;
    move.textContent = t("memo.move_to_center");
    this.#q(".memo-save").textContent = t(
      editing ? "memo.save_edit" : "memo.save_add"
    );
    this.#q(".memo-cancel").textContent = t("memo.cancel");
    this.#q(".memo-discard-text").textContent = t("memo.discard_confirm");
    this.#q(".memo-discard-yes").textContent = t("memo.discard_yes");
    this.#q(".memo-discard-no").textContent = t("memo.keep_writing");
    this.#q(".memo-discard").hidden = true;
    const del = this.#q<HTMLButtonElement>(".memo-delete");
    del.hidden = !editing;
    del.textContent = t("memo.delete");
    this.#q(".memo-delete-yes").textContent = t("memo.delete_yes");
    this.#q(".memo-delete-no").textContent = t("memo.delete_cancel");
    this.#resetDeleteConfirm();
    this.#showError("");
    // 一覧の上に重ねるとき、一覧が半透明の背景越しに透けないよう、編集の間だけ一覧を隠す
    this.#list.classList.toggle("behind", !this.#list.hidden);
    this.#host.openModal(this.#edit);
    titleInput.focus({ preventScroll: true });
  }

  /** 書きかけが、開いたときから変わっているか。 */
  #isDirty(): boolean {
    if (this.#edit.hidden) return false;
    const base = this.#baseline;
    return (
      this.#q<HTMLInputElement>(".memo-title-input").value !== base.title ||
      this.#q<HTMLTextAreaElement>(".memo-body-input").value !== base.body ||
      this.#position[0] !== base.lnglat[0] ||
      this.#position[1] !== base.lnglat[1]
    );
  }

  /**
   * 編集の画面を閉じる求め（×・キャンセル・Esc）。書きかけが変わっていれば、捨てるかを確かめてから閉じる。
   * 変わっていなければ、そのまま閉じる。
   */
  requestCloseEditor() {
    if (this.#edit.hidden) return;
    if (!this.#isDirty()) {
      this.#closeEditorAndFocus();
      return;
    }
    const box = this.#q(".memo-discard");
    box.hidden = false;
    this.#q<HTMLButtonElement>(".memo-discard-no").focus({
      preventScroll: true
    });
    box.scrollIntoView?.({ block: "nearest" });
  }

  /** 捨てる確認をやめて、書き続ける。 */
  #keepWriting() {
    this.#q(".memo-discard").hidden = true;
    this.#q<HTMLTextAreaElement>(".memo-body-input").focus({
      preventScroll: true
    });
  }

  /** 画面を閉じて、一覧が開いていれば、その行（編集していたメモ）か追加のボタンへフォーカスを戻す。 */
  #closeEditorAndFocus(focusId?: string | null) {
    const id = focusId === undefined ? this.#editingId : focusId;
    const listOpen = !this.#list.hidden;
    this.closeEditor();
    if (!listOpen) return;
    if (id && this.#focusRow(id)) return;
    this.#q<HTMLElement>(".memo-add-center").focus({ preventScroll: true });
  }

  closeEditor() {
    if (this.#edit.hidden) return;
    this.#editingId = null;
    this.#pending = null;
    this.#q(".memo-discard").hidden = true;
    this.#list.classList.remove("behind");
    this.#host.closeModal(this.#edit);
  }

  #showError(message: string) {
    const box = this.#q(".memo-error");
    box.textContent = message;
    box.hidden = message === "";
  }

  #errorText(error: unknown): string {
    if (isMemoError(error)) {
      const key = ERROR_KEYS[error.code];
      if (key) return this.#host.t(key, { count: MEMO_MAX_COUNT });
    }
    return this.#host.t("memo.err_unknown");
  }

  #submit() {
    const store = this.#ensureStore();
    if (!store) return;
    const title = this.#q<HTMLInputElement>(".memo-title-input").value;
    const body = this.#q<HTMLTextAreaElement>(".memo-body-input").value;
    let saved: MapMemo;
    const adding = this.#editingId === null;
    try {
      saved = adding
        ? store.add({ title, body, lnglat: this.#pending ?? undefined })
        : store.update(this.#editingId!, {
            title,
            body,
            lnglat: this.#position
          });
    } catch (error) {
      // 入れた値は消さずに、入力欄のそばへ理由を出す
      this.#showError(this.#errorText(error));
      const field =
        isMemoError(error) && error.code === "empty"
          ? this.#q<HTMLInputElement>(".memo-title-input")
          : null;
      field?.focus({ preventScroll: true });
      return;
    }
    // 追加したメモが見えるよう、表示が切ってあれば入れる（マーカーの非表示も解く）
    if (adding) this.#revealMemos(store);
    // 追加したメモが絞り込みで隠れないようにする
    this.#clearFilter();
    const name = this.#displayName(saved);
    this.#setStatus(
      this.#host.t(adding ? "memo.added" : "memo.updated", { name })
    );
    this.#closeEditorAndFocus(saved.id);
    this.#host.toast(
      store.persistent
        ? this.#host.t(adding ? "memo.added" : "memo.updated", { name })
        : this.#host.t("memo.not_saved", { name })
    );
  }

  /** メモが地図に見えるようにする（メモの表示の切り替えと、マーカーの非表示の両方を解く）。 */
  #revealMemos(store: MemoStore) {
    if (!store.visible) store.visible = true;
    if (this.#host.markersHidden()) this.#host.showMarkers();
  }

  #clearFilter() {
    if (this.#filter === "") return;
    this.#filter = "";
    this.#q<HTMLInputElement>(".memo-filter").value = "";
    this.#renderList();
  }

  /**
   * 検索の結果（提供元の結果・地図のマーカーの当たり）を地図メモに足す。足したら知らせ、メモの印を出す。
   * 同じ位置・同じ題のメモがあれば足さずに知らせる。上限なら理由を知らせる。
   */
  addFromPlace(seed: PlaceMemoSeed): "added" | "exists" | "failed" {
    const store = this.#ensureStore();
    if (!store) return "failed";
    const t = (key: string, option?: object) => this.#host.t(key, option);
    try {
      const { status, memo } = addPlaceToMemo(
        store,
        seed,
        this.#placeOptions()
      );
      const name = this.#displayName(memo);
      if (status === "duplicate") {
        this.#host.toast(t("memo.from_search_exists", { name }));
        return "exists";
      }
      // 足したメモが見えるよう、表示が切ってあれば入れる（マーカーの非表示も解く）
      this.#revealMemos(store);
      this.#setStatus(t("memo.added", { name }));
      this.#host.toast(
        store.persistent
          ? t("memo.added", { name })
          : t("memo.not_saved", { name })
      );
      return "added";
    } catch (error) {
      // 上限のときは、次の手（不要なメモを消す）も添える
      this.#host.toast(
        isMemoError(error) && error.code === "limit"
          ? t("memo.err_limit_from_search", { count: MEMO_MAX_COUNT })
          : this.#errorText(error)
      );
      return "failed";
    }
  }

  #placeOptions() {
    return {
      sourceLabel: this.#host.t("memo.source"),
      moreLabel: (count: number) => this.#host.t("memo.sources_more", { count })
    };
  }

  /** 検索の結果と同じ（位置・題が同じ）メモが、もう地図メモにあるか。 */
  hasFromPlace(seed: PlaceMemoSeed): boolean {
    const store = this.#ensureStore();
    if (!store) return false;
    try {
      return findPlaceMemo(store, seed, this.#placeOptions()) !== undefined;
    } catch {
      return false;
    }
  }

  #deleteCurrent() {
    const store = this.#ensureStore();
    const id = this.#editingId;
    if (!store || id === null) return;
    const memo = store.get(id);
    // 消したあとにフォーカスを移す行（次の行、無ければ前の行）を、消す前の並びで決める
    const order = this.#sorted(store.list()).filter(m =>
      this.#matchesFilter(m)
    );
    const at = order.findIndex(m => m.id === id);
    const neighbor = order[at + 1] ?? order[at - 1];
    const listOpen = !this.#list.hidden;
    try {
      store.remove(id);
    } catch (error) {
      this.#showError(this.#errorText(error));
      return;
    }
    this.closeEditor();
    this.#host.unselectMarker();
    const name = memo ? this.#displayName(memo) : "";
    const message = this.#host.t("memo.deleted", { name });
    this.#setStatus(message, memo ?? null);
    if (listOpen) {
      if (!(neighbor && this.#focusRow(neighbor.id)))
        this.#q<HTMLElement>(".memo-add-center").focus({ preventScroll: true });
    }
    // 一覧が閉じているとき（地図のメモの印から開いたとき）は、知らせの中から戻せる
    this.#host.toast(
      message,
      memo && !listOpen
        ? { label: this.#host.t("memo.undo"), run: () => this.#undoDelete() }
        : undefined
    );
  }

  #resetDeleteConfirm() {
    this.#q(".memo-delete-confirm").hidden = true;
    const del = this.#q<HTMLButtonElement>(".memo-delete");
    if (this.#editingId !== null) del.hidden = false;
  }

  // ---- 書き出し・読み込み・全部削除 ----

  #saveFile() {
    const store = this.#ensureStore();
    if (!store || store.list().length === 0) return;
    const json = store.exportJson();
    const count = store.list().length;
    try {
      const url = URL.createObjectURL(
        new Blob([json], { type: "application/json" })
      );
      const a = document.createElement("a");
      a.href = url;
      a.download = `maplat-memos-${this.#safeName(this.#host.appKey())}-${new Date()
        .toISOString()
        .slice(0, 10)}.json`;
      a.rel = "noopener";
      // Shadow DOM の外の文書に置いてから押す（Safari は文書に無い a を押しても保存しない）
      a.style.display = "none";
      document.body.appendChild(a);
      a.click();
      a.remove();
      // 保存の処理が始まった後で解放する
      setTimeout(() => URL.revokeObjectURL(url), 10_000);
      this.#setStatus(this.#host.t("memo.exported", { count }));
    } catch {
      this.#setStatus(this.#host.t("memo.err_export"));
    }
  }

  #safeName(text: string): string {
    return text.replace(/[^A-Za-z0-9._-]/g, "_").slice(0, 40) || "app";
  }

  async #loadFile(file: File) {
    const store = this.#ensureStore();
    if (!store) return;
    try {
      // 大きすぎるファイルは読まずに断る（headless の上限と同じ大きさ）
      if (file.size > 4_000_000) {
        this.#setStatus(this.#host.t("memo.err_too_large"));
        return;
      }
      const text = await file.text();
      const parsed = parseMemoJson(text);
      if (parsed.memos.length === 0) {
        this.#setStatus(this.#host.t("memo.load_none"));
        return;
      }
      const count = store.importMemos(parsed, "merge");
      if (!store.visible) store.visible = true;
      this.#setStatus(
        parsed.skipped > 0
          ? this.#host.t("memo.imported_skipped", {
              count,
              skipped: parsed.skipped
            })
          : this.#host.t("memo.imported", { count })
      );
      if (!store.persistent)
        this.#host.toast(this.#host.t("memo.not_saved_many"));
    } catch (error) {
      // 壊れた JSON は 1 件も取り込まない（今のメモは変わらない）
      this.#setStatus(this.#errorText(error));
    }
  }

  #resetClearConfirm() {
    this.#q(".memo-clear-confirm").hidden = true;
    this.#q<HTMLButtonElement>(".memo-clear-start").hidden = false;
  }

  // ---- 配線 ----

  #wire() {
    const q = this.#q;
    q<HTMLButtonElement>(".memo-modal .close").addEventListener("click", () =>
      this.closeList()
    );
    q<HTMLButtonElement>(".memo-edit-modal .close").addEventListener(
      "click",
      () => this.requestCloseEditor()
    );
    // 背景（暗い所）を押して閉じる。ダイアログの中の押下は閉じない。
    // 編集の画面は、書きかけが変わっていれば、背景を押しても閉じない（×・キャンセル・Esc で確かめてから閉じる）
    this.#list.addEventListener("click", evt => {
      if (evt.target === this.#list) this.closeList();
    });
    this.#edit.addEventListener("click", evt => {
      if (evt.target !== this.#edit) return;
      if (!this.#isDirty()) this.#closeEditorAndFocus();
    });
    q(".memo-undo").addEventListener("click", () => this.#undoDelete());
    q(".memo-show-markers").addEventListener("click", () => {
      this.#host.showMarkers();
      this.#renderList();
      q<HTMLElement>(".memo-visible input").focus({ preventScroll: true });
    });
    q<HTMLInputElement>(".memo-filter").addEventListener("input", evt => {
      this.#filter = (evt.target as HTMLInputElement).value;
      this.#renderList();
    });
    q(".memo-move-center").addEventListener("click", () => {
      const center = this.#host.center();
      if (!center) {
        this.#host.toast(this.#host.t("memo.out_of_range"));
        return;
      }
      this.#position = [center[0], center[1]];
      this.#q(".memo-position").textContent = this.#host.t("memo.position", {
        lat: center[1].toFixed(5),
        lng: center[0].toFixed(5)
      });
    });
    q(".memo-discard-yes").addEventListener("click", () =>
      this.#closeEditorAndFocus()
    );
    q(".memo-discard-no").addEventListener("click", () => this.#keepWriting());
    q<HTMLInputElement>(".memo-visible input").addEventListener(
      "change",
      evt => {
        const store = this.#store;
        if (!store) return;
        store.visible = (evt.target as HTMLInputElement).checked;
        this.#setStatus(
          this.#host.t(store.visible ? "memo.shown" : "memo.hidden")
        );
      }
    );
    q(".memo-add-center").addEventListener("click", () =>
      this.openNewAtCenter()
    );
    q(".memo-to-file").addEventListener("click", () => this.#saveFile());
    const file = q<HTMLInputElement>(".memo-file");
    q(".memo-from-file").addEventListener("click", () => file.click());
    file.addEventListener("change", () => {
      const picked = file.files?.[0];
      file.value = "";
      if (picked) void this.#loadFile(picked);
    });
    q(".memo-clear-start").addEventListener("click", () => {
      const store = this.#store;
      if (!store) return;
      q(".memo-clear-text").textContent = this.#host.t("memo.clear_confirm", {
        count: store.list().length
      });
      q<HTMLButtonElement>(".memo-clear-start").hidden = true;
      q(".memo-clear-confirm").hidden = false;
      const no = q<HTMLButtonElement>(".memo-clear-no");
      no.focus({ preventScroll: true });
      no.scrollIntoView?.({ block: "nearest" });
    });
    q(".memo-clear-no").addEventListener("click", () => {
      this.#resetClearConfirm();
      q<HTMLButtonElement>(".memo-clear-start").focus({ preventScroll: true });
    });
    q(".memo-clear-yes").addEventListener("click", () => {
      const count = this.#store?.clear() ?? 0;
      this.#resetClearConfirm();
      this.#host.unselectMarker();
      this.#setStatus(this.#host.t("memo.cleared", { count }));
    });

    const form = q<HTMLFormElement>(".memo-form");
    form.addEventListener("submit", evt => {
      evt.preventDefault();
      this.#submit();
    });
    // 題で Enter: 本文へ進む（変換の確定の Enter は無視する）。本文で Ctrl/⌘+Enter: 保存する
    q<HTMLInputElement>(".memo-title-input").addEventListener(
      "keydown",
      evt => {
        if (evt.key !== "Enter" || evt.isComposing || evt.keyCode === 229)
          return;
        evt.preventDefault();
        q<HTMLTextAreaElement>(".memo-body-input").focus({
          preventScroll: true
        });
      }
    );
    q<HTMLTextAreaElement>(".memo-body-input").addEventListener(
      "keydown",
      evt => {
        if (evt.key !== "Enter" || evt.isComposing || evt.keyCode === 229)
          return;
        if (!(evt.ctrlKey || evt.metaKey)) return;
        evt.preventDefault();
        this.#submit();
      }
    );
    for (const input of [
      q<HTMLInputElement>(".memo-title-input"),
      q<HTMLTextAreaElement>(".memo-body-input")
    ])
      input.addEventListener("input", () => this.#showError(""));
    q(".memo-cancel").addEventListener("click", () =>
      this.requestCloseEditor()
    );
    q(".memo-delete").addEventListener("click", () => {
      const store = this.#store;
      const memo = this.#editingId ? store?.get(this.#editingId) : undefined;
      q(".memo-delete-text").textContent = this.#host.t("memo.delete_confirm", {
        name: memo ? this.#displayName(memo) : ""
      });
      q<HTMLButtonElement>(".memo-delete").hidden = true;
      q(".memo-delete-confirm").hidden = false;
      const no = q<HTMLButtonElement>(".memo-delete-no");
      no.focus({ preventScroll: true });
      // 低い画面でも、確認が見える所へ送る
      no.scrollIntoView?.({ block: "nearest" });
    });
    q(".memo-delete-no").addEventListener("click", () => {
      this.#resetDeleteConfirm();
      q<HTMLButtonElement>(".memo-delete").focus({ preventScroll: true });
    });
    q(".memo-delete-yes").addEventListener("click", () =>
      this.#deleteCurrent()
    );
  }

  /** 言語が替わった・文言を描き直す。開いている画面だけ描き直す。 */
  renderTexts() {
    if (!this.#store) return;
    this.#draw();
    this.#renderList();
    if (!this.#edit.hidden) {
      const title = this.#q<HTMLInputElement>(".memo-title-input").value;
      const body = this.#q<HTMLTextAreaElement>(".memo-body-input").value;
      if (this.#editingId ? this.#store.get(this.#editingId) : this.#pending)
        this.#openEditorTexts(title, body, this.#position);
    }
  }

  /** 開いている編集画面の文言だけを描き直す（入力の途中の値は保つ）。 */
  #openEditorTexts(title: string, body: string, lnglat: [number, number]) {
    const editing = this.#editingId !== null;
    const t = (key: string, option?: object) => this.#host.t(key, option);
    this.#q("#memo-edit-title").textContent = t(
      editing ? "memo.edit_title" : "memo.add_title"
    );
    this.#q(".memo-label-title").textContent = t("memo.label_title");
    this.#q(".memo-label-body").textContent = t("memo.label_body");
    this.#q<HTMLInputElement>(".memo-title-input").value = title;
    this.#q<HTMLTextAreaElement>(".memo-body-input").value = body;
    this.#q(".memo-position").textContent = t("memo.position", {
      lat: lnglat[1].toFixed(5),
      lng: lnglat[0].toFixed(5)
    });
    this.#q(".memo-save").textContent = t(
      editing ? "memo.save_edit" : "memo.save_add"
    );
    this.#q(".memo-cancel").textContent = t("memo.cancel");
    this.#q(".memo-move-center").textContent = t("memo.move_to_center");
    this.#q(".memo-discard-text").textContent = t("memo.discard_confirm");
    this.#q(".memo-discard-yes").textContent = t("memo.discard_yes");
    this.#q(".memo-discard-no").textContent = t("memo.keep_writing");
    this.#q(".memo-delete").textContent = t("memo.delete");
    this.#q(".memo-delete-yes").textContent = t("memo.delete_yes");
    this.#q(".memo-delete-no").textContent = t("memo.delete_cancel");
  }
}
