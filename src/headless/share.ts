// 共有の URL（旧 src/index.ts の getShareUrl・src/ui_init.ts の共有ボタンの処理）。
// `@maplat/ui/headless` から公開する。QR の SVG の組み立ては `./qr`（`qrcode` の読み込みは各利用側の責務）。
// import は headless の内部だけ（headless の依存の規則。spec/headless-deps.spec.ts）。
import { buildStatePath } from "./state-url";

/** 共有する URL の種類（getShareUrl）。app はアプリそのもの、view は今の表示（状態 URL 込み）。 */
export type ShareUrlType = "app" | "view";

/** 旧 getShareUrl と同じ: view は今の URL（state-url なら "#!…" を含む）、それ以外は ? と # を落とした URL。 */
export function shareUrlOf(type: string, href: string): string {
  if (type === "view") return href;
  return href.split("?")[0].split("#")[0];
}

/** 旧と同じ SNS の共有先（Twitter の intent）。 */
export function twitterShareUrl(uri: string, text: string): string {
  return `https://twitter.com/intent/tweet?url=${encodeURIComponent(uri)}&text=${encodeURIComponent(text)}&hashtags=Maplat`;
}

/** 旧と同じ SNS の共有先（Facebook の sharer）。 */
export function facebookShareUrl(uri: string): string {
  return `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(uri)}&display=popup&ref=plugin&src=like&kid_directed_site=0`;
}

/** LINE の共有先（URL と文を受け取る）。 */
export function lineShareUrl(uri: string, text: string): string {
  return `https://social-plugins.line.me/lineit/share?url=${encodeURIComponent(uri)}&text=${encodeURIComponent(text)}`;
}

/**
 * 状態付きの共有 URL の組み立てで受け取る、予備の値（層 A の状態）。
 * `currentMapId`・`viewpoint`・`hideMarker` は `<maplat-app>` の公開面の名前と同じ。
 */
export interface StateShareReserved {
  currentMapId: string;
  viewpoint?:
    | { x?: number; y?: number; zoom?: number; rotation?: number }
    | null
    | undefined;
  hideMarker?: boolean;
  backgroundID?: string;
  transparency?: number;
  hideLayer?: string;
}

/**
 * 状態付きの共有 URL の組み立てで受け取る、上書きする値（層 B の復元キー）。
 * `showBorder`・`openedMarker` は `LAYER_B_RESTORE_KEYS` と同じ。
 */
export interface StateShareOverrides {
  showBorder?: boolean;
  openedMarker?: string;
}

/**
 * 状態付きの共有 URL を組み立てる（href の # を落として、"#!" + 状態 URL の書式を付ける）。
 * 予備の値（`currentMapId`・`viewpoint`・`hideMarker`）と、上書きする値（`showBorder`・`openedMarker`）を
 * 分けて受け取る。上書きする値は層 B の復元キーで、無いときは書かない。
 * @param href 共有するページの URL（? より前だけを使う）
 * @param reserved 予備の値（層 A の状態）
 * @param overrides 上書きする値（層 B の復元キー）
 */
export function stateShareUrl(
  href: string,
  reserved: StateShareReserved,
  overrides?: StateShareOverrides
): string {
  const vp = reserved.viewpoint ?? undefined;
  const path = buildStatePath({
    mapID: reserved.currentMapId,
    backgroundID: reserved.backgroundID,
    transparency: reserved.transparency,
    x: vp?.x,
    y: vp?.y,
    zoom: vp?.zoom,
    rotation: vp?.rotation,
    hideMarker: reserved.hideMarker,
    hideLayer: reserved.hideLayer,
    showBorder: overrides?.showBorder,
    openedMarker: overrides?.openedMarker
  });
  return `${href.split("#")[0]}#!${path}`;
}
