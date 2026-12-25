// <maplat-ui> の表記レイヤー（地図の上に、翻訳や説明の文字を置く）。
//
//   - 表記は、作り手がアプリの設定ファイルの `annotations` に書いて配るもの（利用者が足す地図メモとは別）
//   - 文字は、層 A の文字のレイヤー（機能名 text-layer。setTextLayer ほか）に、表記 1 レイヤーを文字のレイヤー
//     1 つとして渡す。見た目（書体・縁・下地）・重なりの間引き・拡大の範囲・地図ごとの出し分け・座標の変換・
//     古地図の座標の扱いは層 A が行うので、ここには持たない
//   - 層 A を呼ぶのは 3 つの契機だけ: 準備の完了・言語の切り替え・設定ファイルの差し替え（視点の変化・地図の切り替えでは
//     呼ばない）。同じ言語・同じ設定ファイルなら呼び直さない
//   - 口の無い層 A（supports("text-layer") が偽、または supports が無い）では、表記を描かない。開発者に 1 回だけ知らせ、
//     ほかの機能は変えない（文字を別の描き方で代用しない）
//   - 表記のレイヤーは、ページのマーカー（POI）とは別のもの。「マーカーを隠す」は表記を隠さず、表記の表示の切り替え
//     （showTextLayer・hideTextLayer）はレイヤーごとに独立している。隠した状態は層 A が覚え、状態 URL（ht）に載る
//   - マーカーの一覧の表記の行は、設定ファイルの表記と、層 A の listTextLayers の hide から作る
//   - 説明（desc）のある表記だけが押せる（clickable）。押すと層 A が clickText を出し、吹き出しを開く
//   - 通信・読み込みの API は持たない（spec/element-annotation.spec.ts がソースの文字列で確かめる）
import type { MaplatAppElement, MaplatPoi } from "@maplat/core/common";
import {
  ANNOTATIONS_KEY,
  annotationIdOfKey,
  parseAnnotations,
  wrapAnnotationText,
  type AnnotationItem,
  type AnnotationLayer
} from "../headless/annotation";
import { pickLocalized } from "../headless/lang";

const svg = (body: string, width: number, height: number): string =>
  `data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">${body}</svg>`
  )}`;

/** 表記レイヤーの印（マーカーの一覧の層・表記の行に使う。濃い緑の札に白の「T」）。 */
export const ANNOTATION_LIST_ICON = svg(
  `<rect x="2" y="4" width="28" height="24" rx="5" fill="#1f6f55" stroke="#fff" stroke-width="2"/><rect x="8" y="9" width="16" height="4" rx="1" fill="#fff"/><rect x="14" y="9" width="4" height="14" rx="1" fill="#fff"/>`,
  32,
  32
);

/** 表記レイヤーが要素に触れる口（要素から渡す）。 */
export interface AnnotationHost {
  readonly currentLang: string;
  t(key: string, option?: object): string;
  /** 準備の済んだ地図（無ければ null）。 */
  app(): MaplatAppElement | null;
  /** アプリの設定ファイルの中身（無ければ null）。 */
  appData(): Readonly<Record<string, unknown>> | null;
  call(name: string, fn: (app: MaplatAppElement) => unknown): void;
  /** 開発者への知らせ（設定の誤り・口が無いこと）。 */
  warn(message: string): void;
}

/** 層 A の文字のレイヤーの口のうち、ここで使う分（層 A の型の新しい名前を import しない）。 */
interface TextLayerApp {
  setTextLayer(id: string, layer: Record<string, unknown>): void;
  removeTextLayer(id: string): boolean;
  showTextLayer(id: string): void;
  hideTextLayer(id: string): void;
  listTextLayers(): Array<{ id: string; hide: boolean; count: number }>;
}

/** マーカーの一覧に出す表記レイヤー 1 つ。 */
export interface AnnotationListLayer {
  /** 層 A の文字のレイヤーの id（showTextLayer・hideTextLayer に渡す）。 */
  key: string;
  name: AnnotationLayer["name"];
  hide: boolean;
  pois: MaplatPoi[];
}

/** 表記 1 つの、吹き出し・一覧に使う POI の形（層 A の POI ではない。層 A には渡さない）。 */
type AnnotationPoi = MaplatPoi & { namespaceID: string };

export class AnnotationController {
  readonly #host: AnnotationHost;
  #raw: unknown = undefined;
  #layers: AnnotationLayer[] = [];
  /** 層 A に渡してある（言語・設定ファイル・口を付けた要素）。同じなら呼び直さない。 */
  #drawn: { lang: string; raw: unknown; app: unknown } | undefined;
  /** 層 A に渡してあるレイヤーの id。 */
  #keys = new Set<string>();
  /** 外す地図から片付けるときに覚えた、隠していたレイヤー（付け直すときに隠して始める）。 */
  #hidden = new Map<string, boolean>();
  /** 表記の POI（吹き出し・一覧用）。レイヤーの id → 表記の位置 → POI。 */
  #pois = new Map<string, Map<number, AnnotationPoi>>();
  #poisLang: string | undefined;
  #unsupportedWarned = false;

  constructor(host: AnnotationHost) {
    this.#host = host;
  }

  /** 設定ファイルにある表記レイヤー（確かめた複製）。 */
  get layers(): readonly AnnotationLayer[] {
    this.#parse();
    return this.#layers;
  }

  /** 設定ファイルの `annotations` を読み直す（設定ファイルが替わったときだけ）。 */
  #parse() {
    const raw = this.#host.appData()?.[ANNOTATIONS_KEY];
    if (raw === this.#raw) return;
    this.#raw = raw;
    const { layers, warnings } = parseAnnotations(raw);
    // 表記が 1 つも残らないレイヤーは足さない
    this.#layers = layers.filter(layer => layer.items.length > 0);
    this.#pois.clear();
    for (const message of warnings) this.#host.warn(message);
  }

  /** 層 A の文字のレイヤーの口（無ければ undefined）。 */
  #textApp(app: MaplatAppElement): TextLayerApp | undefined {
    if (typeof app.supports !== "function") return undefined;
    try {
      if (app.supports("text-layer") !== true) return undefined;
    } catch {
      return undefined;
    }
    const text = app as unknown as Partial<TextLayerApp>;
    return typeof text.setTextLayer === "function" &&
      typeof text.removeTextLayer === "function" &&
      typeof text.showTextLayer === "function" &&
      typeof text.hideTextLayer === "function" &&
      typeof text.listTextLayers === "function"
      ? (text as TextLayerApp)
      : undefined;
  }

  /** 表記を描ける状態か（層 A に文字のレイヤーの口があり、設定ファイルに表記がある）。操作の説明を出すかに使う。 */
  get active(): boolean {
    const app = this.#host.app();
    return !!app && this.#textApp(app) !== undefined && this.layers.length > 0;
  }

  /** 設定ファイルの表記を、今の言語で層 A に渡す（言語・設定ファイルが同じなら触らない）。渡したら true。 */
  sync(): boolean {
    const app = this.#host.app();
    if (!app) return false;
    this.#parse();
    const text = this.#textApp(app);
    if (!text) {
      if (this.#layers.length > 0 && !this.#unsupportedWarned) {
        this.#unsupportedWarned = true;
        this.#host.warn(
          'annotations are not drawn: the map layer does not support "text-layer".'
        );
      }
      return false;
    }
    const lang = this.#host.currentLang;
    const drawn = this.#drawn;
    if (
      drawn &&
      drawn.lang === lang &&
      drawn.raw === this.#raw &&
      drawn.app === app
    )
      return false;
    this.#drawn = { lang, raw: this.#raw, app };
    this.#host.call("annotation layers", () => {
      const wanted = new Set(this.#layers.map(layer => layer.key));
      for (const key of [...this.#keys])
        if (!wanted.has(key)) {
          text.removeTextLayer(key);
          this.#keys.delete(key);
          this.#hidden.delete(key);
        }
      for (const layer of this.#layers) {
        const spec: Record<string, unknown> = {
          items: layer.items.map(item => this.#specItem(item, lang)),
          color: layer.color,
          size: layer.size,
          lang
        };
        const hide = this.#hidden.get(layer.key) ?? layer.hide;
        if (hide) spec.hide = true;
        if (layer.mapID !== undefined) spec.mapID = layer.mapID;
        if (layer.minZoom !== undefined) spec.minZoom = layer.minZoom;
        if (layer.maxZoom !== undefined) spec.maxZoom = layer.maxZoom;
        text.setTextLayer(layer.key, spec);
        this.#keys.add(layer.key);
      }
      this.#hidden.clear();
    });
    return true;
  }

  /** 表記 1 つを、層 A の文字にする（今の言語の文字を折り返して、改行でつなぐ。説明のある表記だけ押せる）。 */
  #specItem(item: AnnotationItem, lang: string): Record<string, unknown> {
    const text = pickLocalized(item.text, lang) ?? "";
    const out: Record<string, unknown> = {
      id: String(item.index),
      text: wrapAnnotationText(text).join("\n")
    };
    if (item.lnglat) out.lnglat = [item.lnglat[0], item.lnglat[1]];
    if (item.x !== undefined && item.y !== undefined) {
      out.x = item.x;
      out.y = item.y;
    }
    if (item.minZoom !== undefined) out.minZoom = item.minZoom;
    if (item.maxZoom !== undefined) out.maxZoom = item.maxZoom;
    if (item.desc !== undefined) out.clickable = true;
    return out;
  }

  /** 外す地図から、表記のレイヤーを片付ける（設定の表記は残す。付け直したら渡し直す）。 */
  removeFromMap() {
    const keys = [...this.#keys];
    this.#drawn = undefined;
    this.#keys.clear();
    this.#pois.clear();
    const app = this.#host.app();
    const text = app ? this.#textApp(app) : undefined;
    if (!text) return;
    this.#host.call("annotation layers", () => {
      const hidden = new Map(text.listTextLayers().map(l => [l.id, l.hide]));
      for (const key of keys) {
        this.#hidden.set(key, hidden.get(key) === true);
        text.removeTextLayer(key);
      }
    });
  }

  /** 地図が替わって（子を付け直して）渡し直しが要る。 */
  redraw(): boolean {
    this.#drawn = undefined;
    return this.sync();
  }

  /** 層 A に渡してあるレイヤーが隠れているか（口が無ければ false）。 */
  isHidden(key: string): boolean {
    const app = this.#host.app();
    const text = app ? this.#textApp(app) : undefined;
    if (!text) return false;
    try {
      return text.listTextLayers().some(l => l.id === key && l.hide);
    } catch {
      return false;
    }
  }

  /** レイヤーを見せる・隠す（隠した状態は層 A が覚え、状態 URL に載る）。 */
  setHidden(key: string, hide: boolean) {
    this.#host.call(hide ? "hideTextLayer" : "showTextLayer", app => {
      const text = this.#textApp(app);
      if (!text) return;
      if (hide) text.hideTextLayer(key);
      else text.showTextLayer(key);
    });
  }

  /**
   * 状態 URL から読んだ隠した表記のレイヤー（層 A の id を「,」でつないだもの）を当てる。指した表記だけを隠し、
   * ほかの表記は見せる（地図の切り替えの途中から当てるとき。起動時は層 A が restore の値を読む）。
   * 値が無い（URL に ht が無い）ときは何もしない（設定ファイルの hide を壊さない）。
   */
  applyHidden(value: string | undefined) {
    if (typeof value !== "string") return;
    const ids = new Set(value.split(","));
    this.#parse();
    for (const layer of this.#layers)
      this.setHidden(layer.key, ids.has(layer.key));
  }

  /**
   * マーカーの一覧に出す表記のレイヤー（今の地図に出る表記。mapID を指したレイヤーは、その地図のときだけ）。
   * 層 A に渡していない（口が無い・まだ渡していない）ときは空。
   */
  listing(mapId: string | null): AnnotationListLayer[] {
    const app = this.#host.app();
    if (!app || !this.#textApp(app) || !this.#drawn) return [];
    this.#parse();
    const lang = this.#host.currentLang;
    if (this.#poisLang !== lang) {
      this.#pois.clear();
      this.#poisLang = lang;
    }
    const out: AnnotationListLayer[] = [];
    for (const layer of this.#layers) {
      if (layer.mapID !== undefined && layer.mapID !== mapId) continue;
      out.push({
        key: layer.key,
        name: layer.name ?? this.#host.t("annotation.layer_name"),
        hide: this.isHidden(layer.key),
        pois: layer.items.map(item => this.#poi(layer, item))
      });
    }
    return out;
  }

  /** 今の地図の一覧に出る表記の数（マーカーの一覧のボタンを出すかに足す）。 */
  count(mapId: string | null): number {
    const app = this.#host.app();
    if (!app || !this.#textApp(app) || !this.#drawn) return 0;
    this.#parse();
    let n = 0;
    for (const layer of this.#layers)
      if (layer.mapID === undefined || layer.mapID === mapId)
        n += layer.items.length;
    return n;
  }

  /** 表記の吹き出し・一覧に使う POI（層 A の POI ではないので、層 A には渡さない）。 */
  #poi(layer: AnnotationLayer, item: AnnotationItem): AnnotationPoi {
    let byIndex = this.#pois.get(layer.key);
    if (!byIndex) this.#pois.set(layer.key, (byIndex = new Map()));
    let poi = byIndex.get(item.index);
    if (poi) return poi;
    const id = `${layer.key}:${item.index}`;
    poi = { id, namespaceID: id, name: item.text } as AnnotationPoi;
    if (item.desc !== undefined) poi.desc = item.desc;
    if (item.lnglat) poi.lnglat = [item.lnglat[0], item.lnglat[1]];
    else if (item.x !== undefined && item.y !== undefined) {
      poi.x = item.x;
      poi.y = item.y;
    }
    byIndex.set(item.index, poi);
    return poi;
  }

  /** 層 A の clickText の detail から、表記の POI を引く（表記でなければ undefined）。 */
  poiOfClick(detail: unknown): MaplatPoi | undefined {
    if (!detail || typeof detail !== "object" || !this.#drawn) return undefined;
    const { layer: key, id } = detail as { layer?: unknown; id?: unknown };
    if (annotationIdOfKey(key) === undefined || typeof id !== "string")
      return undefined;
    this.#parse();
    const layer = this.#layers.find(l => l.key === key);
    const item = layer?.items.find(i => String(i.index) === id);
    // 層 A は説明のある表記だけを押せるものにする。説明の無い表記の clickText は開くものが無いので無視する
    return layer && item && item.desc !== undefined
      ? this.#poi(layer, item)
      : undefined;
  }

  /** 表記の POI か（この表記レイヤーが作ったもの）。 */
  owns(poi: MaplatPoi | null | undefined): boolean {
    if (!poi) return false;
    for (const byIndex of this.#pois.values())
      for (const own of byIndex.values()) if (own === poi) return true;
    return false;
  }

  /** 表記の POI の id（`<レイヤーの id>:<位置>`）か。 */
  ownsId(id: string): boolean {
    const at = id.lastIndexOf(":");
    return at > 0 && annotationIdOfKey(id.slice(0, at)) !== undefined;
  }

  /** 表記が、吹き出しで見せる説明を持つか（持たなければ押しても何も開かない）。 */
  hasDescription(poi: MaplatPoi): boolean {
    return poi.desc !== undefined;
  }

  /**
   * 一覧で押した表記へ地図を移す視点（lnglat か、古地図の x・y）。見える拡大の範囲の外なら、範囲の中へ寄せる
   * （移った先で文字が見えないことが無いように）。
   */
  viewpointOf(
    poi: MaplatPoi,
    zoom: number | undefined
  ): Record<string, number> | undefined {
    const view: Record<string, number> = {};
    if (poi.lnglat) {
      view.longitude = poi.lnglat[0];
      view.latitude = poi.lnglat[1];
    } else if (typeof poi.x === "number" && typeof poi.y === "number") {
      view.x = poi.x;
      view.y = poi.y;
    } else return undefined;
    const item = this.#itemOf(poi);
    if (item && zoom !== undefined) {
      const layer = this.#layers.find(l =>
        poi.namespaceID?.startsWith(`${l.key}:`)
      );
      const lo = Math.max(
        layer?.minZoom ?? -Infinity,
        item.minZoom ?? -Infinity
      );
      const hi = Math.min(layer?.maxZoom ?? Infinity, item.maxZoom ?? Infinity);
      if (lo <= hi && (zoom < lo || zoom > hi))
        view.mercZoom = Math.min(hi, Math.max(lo, zoom));
    }
    return view;
  }

  #itemOf(poi: MaplatPoi): AnnotationItem | undefined {
    const id = poi.namespaceID;
    if (typeof id !== "string") return undefined;
    const at = id.lastIndexOf(":");
    const layer = this.#layers.find(l => l.key === id.slice(0, at));
    return layer?.items.find(i => String(i.index) === id.slice(at + 1));
  }
}
