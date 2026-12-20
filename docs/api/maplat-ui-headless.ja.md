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
- `<maplat-ui>` 自身もこの関数を使います（実装は 1 つ）。

```typescript
import {
  parseStateHash,
  buildStatePath,
  stateShareUrl,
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
- **`buildStatePath(v: StateUrlValues): string`** — `#!` の後ろの文字列（`#!` の付けない形）を
  書きます。ID は `encodeURIComponent` で書くため、ID の `/`・`?`・`#` も読み直すと同じ ID に
  戻ります。透過度・回転が 0 のとき・背景が地図と同じときは省きます（旧 `updateUrl` と同じ）。
- **`LAYER_B_RESTORE_KEYS`** — `["showBorder", "openedMarker"]`。層 B の復元キーです。
  restore を層 A に渡すときはこれらを外します。

## 共有の URL

- **`type ShareUrlType`** — `"app" | "view"`。
- **`shareUrlOf(type: string, href: string): string`** — `"view"` は `href` をそのまま返し
  （状態 URL 込み）、それ以外は `?…` と `#…` を落とします。
- **`twitterShareUrl(uri: string, text: string): string`** — X（Twitter）の intent の URL
  （旧 UI と同じ）。
- **`facebookShareUrl(uri: string): string`** — Facebook の sharer の URL（旧 UI と同じ）。
- **`lineShareUrl(uri: string, text: string): string`** — LINE の共有の URL。
- **`stateShareUrl(href, reserved, overrides?): string`** — 状態付きの共有 URL を組み立てます
  （`href` の `#` を `#!…` に置き換えます）。値は 2 つの組に分けて受け取ります:
  - `reserved`（予備の値）— 層 A の状態: `currentMapId`（必須）、`viewpoint`（`x` / `y` /
    `zoom` / `rotation`）、`hideMarker`、任意で `backgroundID`・`transparency`・`hideLayer`。
  - `overrides`（上書きする値）— 層 B の復元キー: `showBorder`・`openedMarker`。
    指定しないキーは書きません。

```typescript
const url = stateShareUrl(
  'https://example.com/app/?x=1',
  { currentMapId: 'old1', viewpoint: { x: 1, y: 2, zoom: 3 }, hideMarker: true },
  { showBorder: true, openedMarker: 'main#p1' }
);
// → "https://example.com/app/?x=1#!s:old1/x:1/y:2/z:3/hm:1/sb:1/om:main%23p1"
```

## バイト数の整形

- **`encBytes(bytes: number): string`** — 旧 `encBytes` と同じ規則（1000 で割り、小数 1 桁）:
  `0 Bytes`、`1.5 KBytes`、`1 MBytes`、`1 GBytes`。負の値は `0 Bytes` に丸めます。

## 多言語の文字列の選択

- **`normalizeLang(lang: string): string`** — 旧と同じ正規化（`zh-hk` / `zh-hant` → `zh-TW`）。
  それ以外はそのまま返します。
- **`pickLocalized(fragment, lang, options?): string | undefined`** — 多言語の断片から値を
  選びます（完全一致の `lang` → `en` → 最初の非空）。空文字の言語は候補にしません。
  `{ matchBase: true }` で基底言語（`en-US` → `en`）にも当たります。

## クリップボードのコピー

- **`copyText(text: string): Promise<boolean>`** — `navigator.clipboard` でクリップボードへ
  写し、無ければ `textarea` + `execCommand('copy')` に落ちます。どちらも使えなければ例外を
  投げずに `false` を返します。Node でも読み込めます（`navigator`・`document` が無ければ
  `false`）。

## QR の SVG

- **`interface QrModules`** — `{ size: number; get(row, col): boolean | number }`
  （`qrcode` の `create` の戻り値の `modules`）。
- **`buildQrSvg(modules, text, label, doc: Document): SVGSVGElement`** — QR の SVG を組み立てます
  （128 px・余白 1 マス・暗いマスを 1 本の path に）。`Document` は引数で受け、グローバルの
  DOM には触れません。`qrcode` の読み込みは呼び手の責務のままです。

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
