// <maplat-ui> の表記レイヤー（地図の上に、翻訳や説明の文字を置く）。
//
//   - 表記は、作り手がアプリの設定ファイルの `annotations` に書いて配るもの（利用者が足す地図メモとは別）
//   - 文字は、層 A の POI レイヤー（表記 1 レイヤーが POI レイヤー 1 つ）に、文字の画像（SVG）を持つ POI として
//     渡す。座標の変換・地図を切り替えたときの描き直し・古地図の座標の扱い・範囲の外の扱いは層 A が行う
//     （層 A には、文字を直接置く口は無い。このため Core の変更は要らない）
//   - 表記のレイヤーは、ページのマーカー（POI）のレイヤーとは別の id（ANNOTATION_LAYER_PREFIX）で、
//     表示の切り替え（showPoiLayer・hidePoiLayer）はレイヤーごとに独立している。マーカーの一覧にも並ぶ
//   - 設定ファイルの表記レイヤーは、地図が準備できたら常に層 A に在る。拡大の範囲・今の地図の外にいる間は
//     中身（pois）だけを空にする（レイヤーごと外すと、隠した状態が状態 URL から落ちるため）
//   - 言語が替わると文字の画像を作り直し、見える表記が替わったレイヤーだけを描き直す（地図の描き直しは重いので）
//   - 文字の画像は通常のものだけを先に作り、選ばれたときの画像（selectedIcon）は選ばれた表記だけ、選ぶ直前に作る
//   - 通信・読み込みの API は持たない（spec/element-annotation.spec.ts がソースの文字列で確かめる）
import type { MaplatAppElement, MaplatPoi } from "@maplat/core/common";
import {
  ANNOTATIONS_KEY,
  annotationFontStack,
  buildAnnotationIcon,
  isAnnotationKey,
  parseAnnotations,
  selectAnnotations,
  type AnnotationIcon,
  type AnnotationItem,
  type AnnotationLayer,
  type MeasureText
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
  /** 今表示している地図の id。 */
  mapId(): string | null;
  /** 今の拡大（Web メルカトルの zoom。分からなければ undefined）。 */
  zoom(): number | undefined;
  call(name: string, fn: (app: MaplatAppElement) => unknown): void;
  /** 開発者への知らせ（設定の誤り）。 */
  warn(message: string): void;
}

/** canvas で文字の幅を測る関数を作る元（OffscreenCanvas が無い環境では undefined で、見積もりを使う）。 */
function canvasContext(): OffscreenCanvasRenderingContext2D | undefined {
  if (typeof OffscreenCanvas === "undefined") return undefined;
  try {
    return new OffscreenCanvas(1, 1).getContext("2d") ?? undefined;
  } catch {
    return undefined;
  }
}

const ICON_CACHE_MAX = 4000;

/** 層 A に足した表記の POI の出どころ（選ぶ直前に、選ばれたときの画像を作るため）。 */
interface PoiSource {
  layer: AnnotationLayer;
  item: AnnotationItem;
}

export class AnnotationController {
  readonly #host: AnnotationHost;
  #raw: unknown = undefined;
  #layers: AnnotationLayer[] = [];
  #ctx: OffscreenCanvasRenderingContext2D | undefined | null = null;
  #icons = new Map<string, AnnotationIcon>();
  /** 層 A に足してあるレイヤーと、その中身の並びの写し（同じ並びなら描き直さない）。 */
  #drawn = new Map<string, string>();
  /** レイヤーごとの「隠している」状態（描き直す間・外している間も覚えておく）。 */
  #hidden = new Map<string, boolean>();
  /** 補足の説明（desc）を持つ表記の POI の id（押したときに吹き出しを開く表記）。 */
  #withDesc = new Set<string>();
  /** 層 A に足した表記の POI の id → 出どころ。 */
  #sources = new Map<string, PoiSource>();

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
    this.#hidden.clear();
    for (const message of warnings) this.#host.warn(message);
  }

  /** 設定ファイルの表記を、今の言語・地図・拡大で地図に合わせる（見える並びが同じレイヤーは触らない）。描き直したら true。 */
  sync(): boolean {
    const app = this.#host.app();
    if (!app) return false;
    this.#parse();
    const lang = this.#host.currentLang;
    const shown = new Map(
      selectAnnotations(this.#layers, {
        mapId: this.#host.mapId(),
        zoom: this.#host.zoom()
      }).map(s => [s.layer.key, s.items])
    );
    const keyOf = (layer: AnnotationLayer) =>
      JSON.stringify([lang, (shown.get(layer.key) ?? []).map(i => i.index)]);
    const wanted = new Set(this.#layers.map(l => l.key));
    const gone = [...this.#drawn.keys()].filter(key => !wanted.has(key));
    const stale = this.#layers.filter(
      layer => this.#drawn.get(layer.key) !== keyOf(layer)
    );
    if (gone.length === 0 && stale.length === 0) return false;
    this.#host.call("annotation layers", app => {
      for (const key of gone) {
        if (app.getPoiLayer(key)) app.removePoiLayer(key);
        this.#forget(key);
      }
      for (const layer of stale) {
        this.#replace(app, layer, shown.get(layer.key) ?? [], lang);
        this.#drawn.set(layer.key, keyOf(layer));
      }
    });
    return true;
  }

  /** レイヤー 1 つを、見える表記（無ければ空）で層 A に足し直す。隠した状態は保つ。 */
  #replace(
    app: MaplatAppElement,
    layer: AnnotationLayer,
    items: AnnotationItem[],
    lang: string
  ) {
    // 描き直す前に、利用者が切り替えた表示の状態を覚える（足し直した後で戻せるように）
    const existing = app.getPoiLayer(layer.key);
    if (existing) this.#hidden.set(layer.key, existing.hide === true);
    else if (!this.#hidden.has(layer.key))
      this.#hidden.set(layer.key, this.#initiallyHidden(app, layer));
    if (existing) app.removePoiLayer(layer.key);
    this.#forgetPois(layer.key);
    const pois = items.map(item => {
      const id = `${layer.key}:${item.index}`;
      const text = pickLocalized(item.text, lang) ?? "";
      const poi: Record<string, unknown> = {
        id,
        namespaceID: id,
        name: item.text,
        icon: this.#icon(layer, text, false, lang).url
      };
      if (item.lnglat) poi.lnglat = [item.lnglat[0], item.lnglat[1]];
      else if (item.x !== undefined && item.y !== undefined) {
        poi.x = item.x;
        poi.y = item.y;
      }
      if (item.desc !== undefined) {
        poi.desc = item.desc;
        this.#withDesc.add(id);
      }
      this.#sources.set(id, { layer, item });
      return poi;
    });
    app.addPoiLayer(layer.key, {
      name: layer.name ?? this.#host.t("annotation.layer_name"),
      icon: ANNOTATION_LIST_ICON,
      selectedIcon: ANNOTATION_LIST_ICON,
      pois
    });
    if (this.#hidden.get(layer.key)) app.hidePoiLayer(layer.key);
  }

  #forgetPois(key: string) {
    const prefix = `${key}:`;
    for (const id of [...this.#sources.keys()])
      if (id.startsWith(prefix)) {
        this.#sources.delete(id);
        this.#withDesc.delete(id);
      }
  }

  #forget(key: string) {
    this.#forgetPois(key);
    this.#drawn.delete(key);
    this.#hidden.delete(key);
  }

  /** 最初に隠すか（設定ファイルの hide・共有の URL などで復元された隠した層）。 */
  #initiallyHidden(app: MaplatAppElement, layer: AnnotationLayer): boolean {
    if (layer.hide) return true;
    try {
      const state = app.state as { hideLayer?: unknown } | null | undefined;
      const hideLayer = state?.hideLayer;
      return (
        typeof hideLayer === "string" &&
        hideLayer.split(",").includes(layer.key)
      );
    } catch {
      return false;
    }
  }

  /** 同じ言語・色・大きさ・文字の画像は 1 つを使い回す（文字の画像を作り直さず、同じ画像として地図に渡す）。 */
  #icon(
    layer: AnnotationLayer,
    text: string,
    selected: boolean,
    lang: string
  ): AnnotationIcon {
    const key = `${lang}|${layer.color}|${layer.size}|${selected ? 1 : 0}|${text}`;
    let icon = this.#icons.get(key);
    if (icon) return icon;
    icon = buildAnnotationIcon(text, {
      color: layer.color,
      size: layer.size,
      selected,
      lang,
      measure: this.#measureFor(lang)
    });
    if (this.#icons.size >= ICON_CACHE_MAX) this.#icons.clear();
    this.#icons.set(key, icon);
    return icon;
  }

  /** 言語に合わせた書体で文字の幅を測る関数（canvas が無ければ undefined。見積もりを使う）。 */
  #measureFor(lang: string): MeasureText | undefined {
    if (this.#ctx === null) this.#ctx = canvasContext();
    const ctx = this.#ctx;
    if (!ctx) return undefined;
    const stack = annotationFontStack(lang);
    return (text, size) => {
      ctx.font = `600 ${size}px ${stack}`;
      return ctx.measureText(text).width;
    };
  }

  /**
   * 表記の POI を選ぶ直前に、選ばれたときの画像（文字の縁が黄色）を、その POI に持たせる（まだ無ければ作る）。
   * 選ばれる表記は 1 つずつなので、画像を全件には作らない。層 A の格納している POI にそのまま書く
   * （updateMarker だと描き直しがもう 1 回走る。選ぶ操作がすぐ描き直す）。
   */
  prepareSelection(app: MaplatAppElement, id: string): void {
    const source = this.#sources.get(id);
    if (!source) return;
    const poi = app
      .getPoiLayer(source.layer.key)
      ?.pois?.find((p: MaplatPoi) => p.namespaceID === id) as
      (MaplatPoi & { selectedIcon?: string }) | undefined;
    if (!poi) return;
    const lang = this.#host.currentLang;
    const text = pickLocalized(source.item.text, lang) ?? "";
    poi.selectedIcon = this.#icon(source.layer, text, true, lang).url;
  }

  /** 外す地図から、表記のレイヤーを片付ける（設定の表記は残す。付け直したら描き直す）。 */
  removeFromMap() {
    const keys = [...this.#drawn.keys()];
    this.#drawn.clear();
    this.#withDesc.clear();
    this.#sources.clear();
    this.#host.call("annotation layers", app => {
      for (const key of keys) {
        const existing = app.getPoiLayer(key);
        if (!existing) continue;
        this.#hidden.set(key, existing.hide === true);
        app.removePoiLayer(key);
      }
    });
  }

  /** 地図が替わって（子を付け直して）描き直しが要る。 */
  redraw(): boolean {
    this.#drawn.clear();
    return this.sync();
  }

  /** 表記のレイヤーの id（層 A の POI レイヤーの id）か。 */
  isLayer(key: string | undefined): boolean {
    return isAnnotationKey(key);
  }

  /** 押された POI が表記か。 */
  isAnnotation(poi: MaplatPoi): boolean {
    return isAnnotationKey(poi.namespaceID);
  }

  /** 押された表記が、吹き出しで見せる説明を持つか（持たなければ押しても何も開かない）。 */
  hasDescription(poi: MaplatPoi): boolean {
    return (
      typeof poi.namespaceID === "string" && this.#withDesc.has(poi.namespaceID)
    );
  }
}
