// 共有の URL（旧 src/index.ts の getShareUrl・src/ui_init.ts の共有ボタンの処理）。
// `@maplat/ui/headless` から公開する。QR の SVG の組み立ては `./qr`（`qrcode` の読み込みは各利用側の責務）。
// import は headless の内部だけ（headless の依存の規則。spec/headless-deps.spec.ts）。
import {
  buildAppStatePath,
  type BuildAppStatePathOptions,
  type ShareApp
} from "./state-url";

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
 * 共有する URL を `<maplat-app>` の今の状態から組み立てる（`<maplat-ui>` を使わない利用側の入口）。
 *   - "app": `shareUrlOf("app", href)` と同じ（? と # を落とす）
 *   - "view": `buildAppStatePath(app, options)` の状態を "#!…" として付ける。? 以降のクエリは保ち、
 *     href にあった # は置き換える。地図の ID が得られないとき（app が null など）は href をそのまま返す
 * href が URL として読めないときは、最初の # 以降を "#!…" に置き換えた文字列を返す。
 */
export function buildShareUrl(
  type: ShareUrlType,
  app: ShareApp | null | undefined,
  href: string,
  options?: BuildAppStatePathOptions
): string {
  if (type !== "view") return shareUrlOf(type, href);
  const path = buildAppStatePath(app, options);
  if (path === null) return href;
  try {
    const url = new URL(href);
    url.hash = `!${path}`;
    return url.href;
  } catch {
    return `${href.split("#")[0]}#!${path}`;
  }
}
