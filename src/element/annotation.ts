// <maplat-ui> の表記レイヤー（地図の上に、翻訳や説明の文字を置く）。
//
//   - 表記は、作り手がアプリの設定ファイルの `annotations` に書いて配るもの（利用者が足す地図メモとは別）
//   - 文字は、層 A の POI レイヤー（表記 1 レイヤーが POI レイヤー 1 つ）に、文字の画像（SVG）を持つ POI として
//     渡す。座標の変換・地図を切り替えたときの描き直し・古地図の座標の扱い・範囲の外の扱いは層 A が行う
//     （層 A には、文字を直接置く口は無い。このため Core の変更は要らない）
//   - 表記のレイヤーは、ページのマーカー（POI）のレイヤーとは別の id（ANNOTATION_LAYER_PREFIX）で、
//     表示の切り替え（showPoiLayer・hidePoiLayer）はレイヤーごとに独立している。マーカーの一覧にも並ぶ
//   - 言語が替わると文字の画像を作り直し、拡大の範囲・今の地図が変わって見える表記が替わるときも描き直す
//   - 通信・読み込みの API は持たない（spec/element-annotation.spec.ts がソースの文字列で確かめる）
import type { MaplatAppElement, MaplatPoi } from "@maplat/core/common";
import {
  ANNOTATIONS_KEY,
  ANNOTATION_FONT_STACK,
  buildAnnotationIcon,
  isAnnotationKey,
  parseAnnotations,
  selectAnnotations,
  type AnnotationIcon,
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

/** canvas で文字の幅を測る関数（OffscreenCanvas が無い環境では undefined で、見積もりを使う）。 */
function canvasMeasure(): MeasureText | undefined {
  if (typeof OffscreenCanvas === "undefined") return undefined;
  try {
    const ctx = new OffscreenCanvas(1, 1).getContext("2d");
    if (!ctx) return undefined;
    return (text, size) => {
      ctx.font = `600 ${size}px ${ANNOTATION_FONT_STACK}`;
      return ctx.measureText(text).width;
    };
  } catch {
    return undefined;
  }
}

const ICON_CACHE_MAX = 4000;

export class AnnotationController {
  readonly #host: AnnotationHost;
  #raw: unknown = undefined;
  #layers: AnnotationLayer[] = [];
  #measure: MeasureText | undefined | null = null;
  #icons = new Map<string, AnnotationIcon>();
  /** 地図に出している並びの写し（同じ並びなら描き直さない）。 */
  #drawnKey = "";
  /** レイヤーごとの「隠している」状態（拡大で空になって外している間も覚えておく）。 */
  #hidden = new Map<string, boolean>();
  /** 補足の説明（desc）を持つ表記の POI の id（押したときに吹き出しを開く表記）。 */
  #withDesc = new Set<string>();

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
    this.#layers = layers;
    this.#hidden.clear();
    this.#drawnKey = "";
    for (const message of warnings) this.#host.warn(message);
  }

  /** 設定ファイルの表記を、今の言語・地図・拡大で地図に合わせる（見える並びが同じなら何もしない）。描き直したら true。 */
  sync(): boolean {
    const app = this.#host.app();
    if (!app) return false;
    this.#parse();
    if (this.#layers.length === 0) {
      if (this.#drawnKey === "") return false;
      this.removeFromMap();
      return true;
    }
    const lang = this.#host.currentLang;
    const selections = selectAnnotations(this.#layers, {
      mapId: this.#host.mapId(),
      zoom: this.#host.zoom()
    });
    const key = JSON.stringify([
      lang,
      selections.map(s => [s.layer.key, s.items.map(item => item.index)])
    ]);
    if (key === this.#drawnKey) return false;
    this.#drawnKey = key;
    this.#host.call("annotation layers", app => {
      // 描き直す前に、利用者が切り替えた表示の状態を覚える（外した後で戻せるように）
      for (const layer of this.#layers) {
        const existing = app.getPoiLayer(layer.key);
        if (existing) this.#hidden.set(layer.key, existing.hide === true);
        else if (!this.#hidden.has(layer.key))
          this.#hidden.set(layer.key, this.#initiallyHidden(app, layer));
        if (existing) app.removePoiLayer(layer.key);
      }
      this.#withDesc.clear();
      for (const { layer, items } of selections) {
        const pois = items.map(item => {
          const id = `${layer.key}:${item.index}`;
          const text = pickLocalized(item.text, lang) ?? "";
          const icon = this.#icon(layer, text, false);
          const selected = this.#icon(layer, text, true);
          const poi: Record<string, unknown> = {
            id,
            namespaceID: id,
            name: item.text,
            icon: icon.url,
            selectedIcon: selected.url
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
    });
    return true;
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

  #icon(layer: AnnotationLayer, text: string, selected: boolean) {
    const key = `${layer.color}|${layer.size}|${selected ? 1 : 0}|${text}`;
    let icon = this.#icons.get(key);
    if (icon) return icon;
    if (this.#measure === null) this.#measure = canvasMeasure();
    icon = buildAnnotationIcon(text, {
      color: layer.color,
      size: layer.size,
      selected,
      measure: this.#measure
    });
    if (this.#icons.size >= ICON_CACHE_MAX) this.#icons.clear();
    this.#icons.set(key, icon);
    return icon;
  }

  /** 外す地図から、表記のレイヤーを片付ける（設定の表記は残す。付け直したら描き直す）。 */
  removeFromMap() {
    this.#drawnKey = "";
    this.#withDesc.clear();
    this.#host.call("annotation layers", app => {
      for (const layer of this.#layers) {
        const existing = app.getPoiLayer(layer.key);
        if (!existing) continue;
        this.#hidden.set(layer.key, existing.hide === true);
        app.removePoiLayer(layer.key);
      }
    });
  }

  /** 地図が替わって（子を付け直して）描き直しが要る。 */
  redraw(): boolean {
    this.#drawnKey = "";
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
