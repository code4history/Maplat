// 状態 URL（state-url）。旧 UI（src/index.ts の page.js の hashbang の処理と updateUrl）と
// 同じ書式で、URL の "#!" の後ろに地図の状態を書く・読む。`@maplat/ui/headless` から公開する。
//
//   #!s:<地図>/b:<背景地図>/t:<透過度>/x:<x>/y:<y>/z:<zoom>/r:<回転（度）>/sb:1/hm:1/hl:<隠した層>/ht:<隠した表記の層>/om:<開いた POI>
//
// ht は、隠した表記レイヤー（層 A の文字のレイヤー。state.hideTextLayer）の設定ファイルの id の並び（予約の接頭辞を除く）。
//
// 値の意味は層 A の Restore（@maplat/core/common）と同じ（x・y・zoom・rotation は viewpoint の値）。
// sb（枠線）・om（開いた POI）は層 B の拡張キー（showBorder・openedMarker）。
// 旧 UI の URL をそのまま読め、ここで書いた URL を旧 UI も読める（旧の読み手が知らない区切りは使わない）。
//
// import は @maplat/core/common の型だけ（headless の依存の規則。spec/headless-deps.spec.ts）。
import type { MaplatAppElement, Restore } from "@maplat/core/common";
import { annotationIdOfKey, annotationLayerKey } from "./annotation";

/**
 * 層 B の復元キー（`showBorder`・`openedMarker`）。restore から層 A（`<maplat-app>`）に流すときは
 * これらを外す（層 A の Restore に無いキー）。起動時にだけ読む（起動後の変更は警告して無視する）。
 */
export const LAYER_B_RESTORE_KEYS = ["showBorder", "openedMarker"] as const;

/** URL に書く状態（層 A の state・viewpoint と、層 B の拡張キー）。 */
export interface StateUrlValues {
  mapID: string;
  backgroundID?: string;
  transparency?: number;
  x?: number;
  y?: number;
  zoom?: number;
  rotation?: number;
  showBorder?: boolean;
  hideMarker?: boolean;
  hideLayer?: string;
  /** 層 A の state.hideTextLayer（予約の接頭辞つきの id を「,」でつないだもの）。書くときに接頭辞を除く。 */
  hideTextLayer?: string;
  openedMarker?: string;
}

/** 区切りの 1 つを読む（旧は page.js が URL の % を解いてから渡していた）。 */
function decodePart(text: string): string {
  try {
    return decodeURIComponent(text);
  } catch {
    return text;
  }
}

function num(text: string): number | undefined {
  const n = parseFloat(text);
  return Number.isFinite(n) ? n : undefined;
}

/**
 * URL の hash（location.hash）から復元値を読む（旧 index.ts の page.js の処理と同じ規則）。
 * 旧と同じく transparency は 0・rotation は 0 から始める（URL に無ければ 0 で復元する）。
 * @returns "#!" で始まらない・地図（s:）が無いときは null（旧も地図が無ければ復元しない）
 */
export function parseStateHash(hash: string): Restore | null {
  if (typeof hash !== "string" || !hash.startsWith("#!")) return null;
  const path = hash.slice(2).split("?")[0];
  const position: NonNullable<Restore["position"]> = { rotation: 0 };
  const restore: Restore = { transparency: 0, position };
  for (const raw of path.split("/")) {
    if (!raw) continue;
    const sep = raw.indexOf(":");
    if (sep < 0) continue;
    const key = raw.slice(0, sep);
    const value = decodePart(raw.slice(sep + 1));
    switch (key) {
      case "s":
        if (value) restore.mapID = value;
        break;
      case "b":
        if (value) restore.backgroundID = value;
        break;
      case "t": {
        const n = num(value);
        if (n !== undefined) restore.transparency = n;
        break;
      }
      case "r": {
        const n = num(value);
        if (n !== undefined) position.rotation = n;
        break;
      }
      case "z": {
        const n = num(value);
        if (n !== undefined) position.zoom = n;
        break;
      }
      case "x": {
        const n = num(value);
        if (n !== undefined) position.x = n;
        break;
      }
      case "y": {
        const n = num(value);
        if (n !== undefined) position.y = n;
        break;
      }
      case "sb":
        restore.showBorder = !!parseInt(value, 10);
        break;
      case "hm":
        restore.hideMarker = parseInt(value, 10) ? 1 : 0;
        break;
      case "hl":
        if (value) restore.hideLayer = value;
        break;
      case "ht": {
        // 設定ファイルの id の並び → 層 A の文字のレイヤーの id（予約の接頭辞つき）の並び
        const ids = value
          .split(",")
          .filter(id => /^[A-Za-z0-9_-]+$/.test(id))
          .map(annotationLayerKey);
        if (ids.length > 0) restore.hideTextLayer = ids.join(",");
        break;
      }
      case "om":
        if (value) restore.openedMarker = value;
        break;
      // 旧の c（モーダルを閉じる）・mobile_if（効いていない）は読まない
      default:
        break;
    }
  }
  return restore.mapID ? restore : null;
}

/**
 * ID を区切りの 1 つとして書く。ID に区切りの `/`・`?`・`#`・`%` などがあっても、読み直すと
 * 同じ ID になるように `encodeURIComponent` で書く（読む側の `decodePart` が解く。旧 UI の読み手も % を解いてから
 * 読むので、書いた URL は旧 UI でも読める）。英数字・`_`・`-`・`.` だけの ID は書き方が変わらない。
 */
function encodePart(text: string): string {
  return encodeURIComponent(text);
}

/** 状態を URL の "#!" の後ろの文字列にする（旧 updateUrl と同じ並び・同じ省略の規則）。ID は `encodePart` で書く。 */
export function buildStatePath(v: StateUrlValues): string {
  let path = `s:${encodePart(v.mapID)}`;
  if (v.backgroundID && v.backgroundID !== v.mapID)
    path += `/b:${encodePart(v.backgroundID)}`;
  if (typeof v.transparency === "number" && v.transparency > 0)
    path += `/t:${v.transparency}`;
  if (typeof v.x === "number" && typeof v.y === "number") {
    path += `/x:${v.x}`;
    path += `/y:${v.y}`;
  }
  if (typeof v.zoom === "number") path += `/z:${v.zoom}`;
  if (typeof v.rotation === "number" && v.rotation !== 0)
    path += `/r:${v.rotation}`;
  if (v.showBorder) path += `/sb:1`;
  if (v.hideMarker) path += `/hm:1`;
  // 隠した層は「,」でつないだ層の ID の並び（層 A の hideLayer）。区切りの「,」は残し、ID だけを書き直す
  if (v.hideLayer)
    path += `/hl:${v.hideLayer.split(",").map(encodePart).join(",")}`;
  // 隠した表記の層は、設定ファイルの id の並び。表記のものだけを書く（ページが足した文字のレイヤーは URL に書かない）
  if (v.hideTextLayer) {
    const ids = v.hideTextLayer
      .split(",")
      .map(annotationIdOfKey)
      .filter((id): id is string => id !== undefined);
    if (ids.length > 0) path += `/ht:${ids.map(encodePart).join(",")}`;
  }
  if (v.openedMarker) path += `/om:${encodePart(v.openedMarker)}`;
  return path;
}

/** 状態を読む相手（`<maplat-app>` の公開面のうち、状態 URL の組み立てに使う部分）。 */
export type ShareApp = Pick<
  MaplatAppElement,
  "currentMapId" | "state" | "viewpoint" | "getViewpoint" | "getTransparency"
>;

/** 視点のうち状態 URL に書く値。 */
export interface StateViewpoint {
  x?: number;
  y?: number;
  zoom?: number;
  rotation?: number;
}

/** `buildAppStatePath`・`buildShareUrl` に渡す、上書きする値と予備の値。 */
export interface BuildAppStatePathOptions {
  /**
   * 上書きする値（層 B が自分で持つ状態）。キーがあれば `<maplat-app>` の state より優先する
   * （`showBorder: false`・`openedMarker: undefined`（または null）は、state に値が残っていても書かない）。
   * キーが無ければ state の値（`showBorder` は boolean、`openedMarker` は文字列）を読む。
   */
  overrides?: {
    showBorder?: boolean;
    openedMarker?: string | null;
  };
  /**
   * 予備の値。`<maplat-app>` から値が得られないときにだけ使う。
   * `viewpoint` はキーがあれば（null・undefined でも）`getViewpoint()` を呼ばない。
   */
  fallbacks?: {
    currentMapId?: string | null;
    viewpoint?: StateViewpoint | null;
    hideMarker?: boolean;
  };
}

const hasKey = (obj: object | undefined, key: string): boolean =>
  obj !== undefined && Object.prototype.hasOwnProperty.call(obj, key);

/**
 * `<maplat-app>` の今の状態から、状態 URL の "#!" の後ろの文字列を組み立てる（`<maplat-ui>` が URL に書く規則）。
 * 値の選び方:
 *   - 地図: `app.currentMapId` → 予備の `currentMapId`。どちらも無ければ null（URL を作らない）
 *   - 背景地図・隠した層: `app.state` の文字列
 *   - 透過度: `app.state.transparency` が数値ならそれ、無ければ `app.getTransparency()`（数値にならなければ書かない）
 *   - 視点: `app.viewpoint` → 予備の `viewpoint`（キーがあるとき）→ `app.getViewpoint()`
 *   - マーカーを隠す: `app.state.hideMarker` が数値なら 0 以外で真、無ければ予備の `hideMarker`
 *   - 枠線・開いた POI: 上書きの値（キーがあるとき）→ `app.state` の値
 * `app.state` が無い・読むと例外になるときは空として扱う。
 * @returns 地図の ID が得られないときは null
 */
export function buildAppStatePath(
  app: ShareApp | null | undefined,
  options?: BuildAppStatePathOptions
): string | null {
  const overrides = options?.overrides;
  const fallbacks = options?.fallbacks;
  const mapID = app?.currentMapId ?? fallbacks?.currentMapId;
  if (!mapID) return null;
  let state: Readonly<Restore>;
  try {
    state = app?.state ?? {};
  } catch {
    state = {};
  }
  let vp: StateViewpoint | null | undefined = app?.viewpoint;
  if (vp == null) {
    if (hasKey(fallbacks, "viewpoint")) vp = fallbacks?.viewpoint;
    else if (app && typeof app.getViewpoint === "function") {
      try {
        vp = app.getViewpoint();
      } catch {
        vp = null;
      }
    }
  }
  let transparency: number | undefined =
    typeof state.transparency === "number" ? state.transparency : undefined;
  if (
    transparency === undefined &&
    app &&
    typeof app.getTransparency === "function"
  ) {
    try {
      const t = Number(app.getTransparency());
      if (Number.isFinite(t)) transparency = t;
    } catch {
      // 準備前などは書かない
    }
  }
  const showBorder = hasKey(overrides, "showBorder")
    ? overrides?.showBorder
    : typeof state.showBorder === "boolean"
      ? state.showBorder
      : undefined;
  const openedMarker = hasKey(overrides, "openedMarker")
    ? (overrides?.openedMarker ?? undefined)
    : typeof state.openedMarker === "string"
      ? state.openedMarker
      : undefined;
  return buildStatePath({
    mapID,
    backgroundID:
      typeof state.backgroundID === "string" ? state.backgroundID : undefined,
    transparency,
    x: vp?.x,
    y: vp?.y,
    zoom: vp?.zoom,
    rotation: vp?.rotation,
    showBorder,
    hideMarker:
      typeof state.hideMarker === "number"
        ? state.hideMarker !== 0
        : fallbacks?.hideMarker,
    hideLayer:
      typeof state.hideLayer === "string" ? state.hideLayer : undefined,
    hideTextLayer:
      typeof state.hideTextLayer === "string" ? state.hideTextLayer : undefined,
    openedMarker
  });
}
