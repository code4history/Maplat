# `@maplat/ui/headless` API シグネチャ

> `@maplat/ui` の headless（DOM に依存しない）ロジックのリリース依存の API シグネチャです。
> 追跡しているリリースは [README](../../README.ja.md#quick-start) のリリースブロックにあります。
> `<maplat-ui>` 要素は [`maplat-ui-element.ja.md`](maplat-ui-element.ja.md) を参照してください。

`@maplat/ui/headless` は、`<maplat-ui>` 自身も中で使う純粋なロジックの公開の入口です
（状態 URL・共有の URL・バイト数の整形・多言語の文字列の選択・クリップボードのコピー・
QR の SVG の組み立て・ライセンスのアイコン）。独自の UI（層 B）を組む利用側が、同じ規則の実装を
写さずに使えるようにします。

- 依存は `@maplat/core/common` の**型**（`import type`）だけです。`@maplat/core` 本体・
  OpenLayers・DOM のグローバルには届きません。
- 素の Node でも読み込めます（`dist/headless/index.js` の import は例外を投げません）。
  ライセンスの PNG 12 枚は `data:` URL で同梱されるため、画像の取得は不要です。
- DOM を使うのは 2 つだけです。`buildQrSvg` は引数の `Document` を使い、`copyText` は呼ばれたときに
  `navigator`・`document` があるかを確かめます（無ければ `false`）。ほかの関数は DOM なしで動きます。
- `<maplat-ui>` 自身もこの関数を使います（実装は 1 つ）。

```typescript
import {
  parseStateHash,
  buildStatePath,
  buildAppStatePath,
  buildShareUrl,
  shareUrlOf,
  encBytes,
  pickLocalized,
  copyText
} from '@maplat/ui/headless';
```

## 状態 URL

状態 URL の書式は旧 UI の `#!` の hashbang と同じです。

```
#!s:<地図>/b:<背景地図>/t:<透過度>/x:<x>/y:<y>/z:<zoom>/r:<回転>/sb:1/hm:1/hl:<隠した層>/om:<開いた POI>
```

- **`type StateUrlValues`** — 状態 URL に書く（読む）値: `mapID`・`backgroundID`・
  `transparency`・`x`・`y`・`zoom`・`rotation`・`showBorder`・`hideMarker`・`hideLayer`・
  `openedMarker`。
- **`parseStateHash(hash: string): Restore | null`** — `location.hash` から状態を読みます。
  `#!` で始まらない・地図（`s:`）が無いときは `null`。透過度と回転は 0 から始まります。
- **`buildStatePath(v: StateUrlValues): string`** — `#!` の後ろの文字列（`#!` を付けない形）を
  書きます。ID は `encodeURIComponent` で書くため、ID の `/`・`?`・`#` も読み直すと同じ ID に
  戻ります。透過度・回転が 0 のとき・背景が地図と同じときは省きます（旧 `updateUrl` と同じ）。
- **`LAYER_B_RESTORE_KEYS`** — `["showBorder", "openedMarker"]`。層 B の復元キーです。
  restore を層 A に渡すときはこれらを外します。

### `<maplat-app>` の状態から組み立てる

- **`buildAppStatePath(app, options?): string | null`** — `<maplat-app>` の今の状態から、
  `#!` の後ろの文字列を組み立てます（`<maplat-ui>` が URL に書くときと同じ規則）。
  地図の ID が得られないときは `null` です。
  - `app: ShareApp | null` — `<maplat-app>`（使うのは `currentMapId`・`state`・`viewpoint`・
    `getViewpoint()`・`getTransparency()`）。
  - `options.overrides`（上書きする値）— 独自の UI が自分で持つ状態: `showBorder`・`openedMarker`。
    キーがあれば `<maplat-app>` の `state` より優先します。`showBorder: false`、
    `openedMarker: undefined`（または `null`）は、`state` に値が残っていても書きません。
    キーが無ければ `state` の値（`showBorder` は boolean、`openedMarker` は文字列）を読みます。
  - `options.fallbacks`（予備の値）— `<maplat-app>` から値が得られないときにだけ使う値:
    `currentMapId`・`viewpoint`・`hideMarker`。

  | 値 | 選び方 |
  |---|---|
  | 地図 | `app.currentMapId` → `fallbacks.currentMapId` |
  | 背景地図・隠した層 | `app.state.backgroundID`・`app.state.hideLayer`（文字列のとき） |
  | 透過度 | `app.state.transparency`（数値のとき）→ `app.getTransparency()`（数値にならなければ書かない） |
  | 視点 | `app.viewpoint` → `fallbacks.viewpoint`（キーがあるとき。`null` でも `getViewpoint()` は呼ばない）→ `app.getViewpoint()` |
  | マーカーを隠す | `app.state.hideMarker`（数値のとき。0 以外で真）→ `fallbacks.hideMarker` |
  | 枠線・開いた POI | `overrides` の値（キーがあるとき）→ `app.state` の値 |

- **`type ShareApp`**・**`interface BuildAppStatePathOptions`**・**`interface StateViewpoint`** —
  上の引数の型です。

## 共有の URL

- **`type ShareUrlType`** — `"app" | "view"`。
- **`shareUrlOf(type: string, href: string): string`** — `"view"` は `href` をそのまま返し
  （状態 URL 込み）、それ以外は `?…` と `#…` を落とします。
- **`twitterShareUrl(uri: string, text: string): string`** — X（Twitter）の intent の URL
  （旧 UI と同じ）。
- **`facebookShareUrl(uri: string): string`** — Facebook の sharer の URL（旧 UI と同じ）。
- **`lineShareUrl(uri: string, text: string): string`** — LINE の共有の URL。
- **`buildShareUrl(type, app, href, options?): string`** — 共有する URL を `<maplat-app>` の
  今の状態から組み立てます。`"app"` は `shareUrlOf("app", href)` と同じです。`"view"` は
  `buildAppStatePath(app, options)` の状態を `#!…` として付けます（`?…` は保ち、`href` にあった
  `#…` は置き換えます）。地図の ID が得られないときは `href` をそのまま返します。`options` は
  `buildAppStatePath` と同じです。

```typescript
const app = document.querySelector('maplat-app');
const url = buildShareUrl('view', app, location.href, {
  // 独自の UI が持つ状態（開いている POI・枠線）
  overrides: { showBorder: true, openedMarker: 'main#p1' }
});
// → "https://example.com/app/?x=1#!s:old1/x:1/y:2/z:3/sb:1/om:main%23p1"
```

`<maplat-ui>` の `getShareUrl("view")` は、`state-url` を指定したときだけ状態を URL に書いて
から今の URL を返します（指定しなければ今の URL をそのまま返します）。独自の UI で状態付きの
URL が要るときは、`buildShareUrl("view", …)` を使います。

## バイト数の整形

- **`encBytes(bytes: number): string`** — 旧 `encBytes` と同じ規則（1000 で割り、小数 1 桁）:
  `0 Bytes`、`1.5 KBytes`、`1 MBytes`、`1 GBytes`。負の値は `0 Bytes` に丸めます。

## 多言語の文字列の選択

- **`normalizeLang(lang: string): string`** — 旧と同じ正規化（`zh-hk` / `zh-hant` → `zh-TW`）。
  それ以外はそのまま返します。
- **`pickLocalized(fragment, lang, options?): string | undefined`** — 多言語の断片から値を
  選びます（完全一致の `lang` → `en` → 最初の非空）。空文字の言語は候補にしません。
  断片が文字列ならそのまま、`null`・`undefined` なら `undefined`、全部が空なら `""` を返します。
  `{ matchBase: true }` を渡すと、`lang` を `normalizeLang` で寄せてから（`zh-hk` → `zh-TW`）
  完全一致 → 基底言語（`en-US` → `en`）→ `en` → 最初の非空の順で選びます。既定（`false`）は
  渡された `lang` のままの完全一致だけを見ます（`<maplat-ui>` の選び方）。

## クリップボードのコピー

- **`copyText(text: string): Promise<boolean>`** — `navigator.clipboard` でクリップボードへ
  写し、無ければ `textarea` + `execCommand('copy')` に落ちます。どちらも使えなければ例外を
  投げずに `false` を返します。Node でも読み込めます（`navigator`・`document` が無ければ
  `false`）。

## QR の SVG

- **`interface QrModules`** — `{ size: number; get(row, col): boolean | number }`
  （`qrcode` の `create` の戻り値の `modules`）。
- **`buildQrSvg(modules, text, label, doc: Document): SVGSVGElement`** — QR の SVG を組み立てます
  （128 px・余白 1 マス・暗いマスを 1 本の path に。`role="img"`・`aria-label`（`label`）・
  `data-url`（`text`）・`part="qr-code"` を付けます）。`Document` は引数で受け、グローバルの
  DOM には触れません。`qrcode` の読み込みは呼び手の責務のままです。

```typescript
import QRCode from 'qrcode';
const { modules } = QRCode.create(url, { errorCorrectionLevel: 'M' });
container.replaceChildren(buildQrSvg(modules, url, 'QR code', container.ownerDocument));
```

## ライセンスのアイコン

- **`LICENSE_ICONS`** — ライセンスのファイル名（`cc_by.png` など）からアイコンの URL への表。
  バンドルでは `data:image/png;base64,…`。12 件。
- **`LICENSE_WITHOUT_ICON`** — `"Custom"`（アイコンを持たない語彙）。
- **`licenseIconUrl(license: string): string | undefined`** — 語彙からアイコンの URL を引きます
  （`"CC BY"` → `cc_by.png`）。`Custom`・空・表にない語彙は `undefined`（画像ではなく文言を出す）。
- **`licenseFallback(key, value, isWmts): string`** — ライセンスが空のときの既定値:
  `license` と、WMTS のベースマップの `dataLicense` は `"All right reserved"`、
  Maplat の地図の `dataLicense` は `"CC BY-SA"`。

## 関連

- [`<maplat-ui>` 要素 API](maplat-ui-element.ja.md) — これらの関数を使う Custom Element
- [メイン README](../../README.ja.md) — インストール / クイックスタート / エコシステム
