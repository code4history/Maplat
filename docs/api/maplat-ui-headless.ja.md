# `@maplat/ui/headless` API シグネチャ

> `@maplat/ui` の headless（DOM に依存しない）ロジックのリリース依存の API シグネチャです。
> 追跡しているリリースは [README](../../README.ja.md#quick-start) のリリースブロックにあります。
> `<maplat-ui>` 要素は [`maplat-ui-element.ja.md`](maplat-ui-element.ja.md) を参照してください。

`@maplat/ui/headless` は、`<maplat-ui>` 自身も中で使う純粋なロジックの公開の入口です
（状態 URL・共有の URL・バイト数の整形・多言語の文字列の選択・クリップボードのコピー・
QR の SVG の組み立て・ライセンスのアイコン・検索と経路の提供元・マーカーの端末内検索）。独自の UI（層 B）を組む利用側が、同じ規則の実装を
写さずに使えるようにします。

- 依存は `@maplat/core/common` の**型**（`import type`）だけです。`@maplat/core` 本体・
  OpenLayers・DOM のグローバルには届きません。
- 素の Node でも読み込めます（`dist/headless/index.js` の import は例外を投げません）。
  ライセンスの PNG 12 枚は `data:` URL で同梱されるため、画像の取得は不要です。
- DOM を使うのは 2 つだけです。`buildQrSvg` は引数の `Document` を使い、`copyText` は呼ばれたときに
  `navigator`・`document` があるかを確かめます（無ければ `false`）。ほかの関数は DOM なしで動きます。
- 読み込むだけでは通信しません。通信が起きるのは、[検索・経路の提供元](#検索経路の提供元location-provider)の
  メソッドが呼ばれたときだけです。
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

## 検索・経路の提供元（location provider）

場所の検索・経路・逆ジオコーディングを答える「検索・経路の提供元」の型と、それを呼ぶための関数です。
提供元は**経緯度を受けて経緯度を返す関数の束**で、地図の座標・古地図の変換・DOM を知りません。
自分の位置情報 API をこの型で包めば、独自の UI から同じ規則（起こしは 1 回・前の検索を取り消す・
失敗を種類で受ける）で使えます。地図の帰属表記を申告する「地図の提供元」とは別のものです。

ここの関数は、作る・読み込むだけでは通信しません。通信が起きるのは、提供元のメソッドが呼ばれた
ときだけです。`AbortController`・`navigator`・`fetch` は呼ばれたときに使います。

```typescript
import {
  createLocationSession,
  searchPois,
  groupSearchResults,
  type MaplatLocationProvider
} from '@maplat/ui/headless';

const myGeocoder: MaplatLocationProvider = {
  id: 'my-geocoder',
  async search(query, { signal, lang }) {
    const res = await fetch(`https://example.org/search?q=${encodeURIComponent(query.text)}`, { signal });
    const items = await res.json();
    return {
      results: items.map(item => ({
        name: item.title,
        group: 'poi',
        lnglat: [item.lng, item.lat]
      }))
    };
  }
};

const session = createLocationSession([myGeocoder], { lang: () => 'ja' });
const app = document.querySelector('maplat-app');

// マーカーは端末の中だけで探す（外へは何も送らない）
const hits = searchPois(app.listPoiLayers(), '見本寺', 'ja');
// 提供元へは、入れた語と地図の中心だけを送る
const parts = await session.search({ text: '見本寺', near: [141.15, 39.7] });
for (const part of parts) {
  if (part.ok) console.log(groupSearchResults(part.response.results, part.response.groups));
  else console.warn(part.providerId, part.error.code);
}
```

### 型

- **`type LocationLngLat`** — `[経度, 緯度]`。提供元の型の座標はすべてこの形です（`MaplatPoi.lnglat`・
  `addLine` の `lnglats` と同じ並び）。`@maplat/core/common` の `LngLat`（`{ longitude, latitude }`）とは
  別の形です。
- **`interface MaplatLocationProvider`** — 提供元。`id` のほかはどれも任意です。

  | メンバ | 型 | 中身 |
  |---|---|---|
  | `id` | `string` | `^[a-z][a-z0-9-]*$`。同じセッションの中で重ねない |
  | `name` | `Localized` | 画面に出す名前。無ければ、呼び手は名前を出さない言い方にする |
  | `timeoutMs` | `number` | 1 回の呼び出しの上限（ミリ秒）。無ければセッションの既定（30 秒） |
  | `search(query, context)` | `Promise<LocationSearchResponse>` | 場所の検索 |
  | `route(query, context)` | `Promise<LocationRouteResponse>` | 経路 |
  | `routeModes` | `readonly LocationRouteMode[]` | `route` が受ける手段。無ければ `["walk"]` |
  | `reverse(point, context)` | `Promise<LocationReverseResult \| null>` | 逆ジオコーディング |
  | `warm(context)` | `Promise<"ready" \| "warming" \| void>` | 止まっているサービスを起こす。`session.warm()` が提供元ごとに 1 回だけ呼ぶ。セッションは `search`・`route` の前に自分では呼ばないので、画面の側で `session.warm()` を呼ぶ（例: 検索の欄に最初にフォーカスが入ったとき） |
  | `attributions` | `readonly string[]` | いつも付ける帰属表記 |

- **`interface LocationCallContext`** — 呼び出しに渡すもの: `signal`（取り消し・時間切れの
  `AbortSignal`。`fetch` にそのまま渡す）と `lang`（画面の言語）。
- **`interface LocationSearchQuery`** — `text`（前後の空白を除いた入力）・`near?`（地図の中心）・
  `view?`（表示範囲 `[西, 南, 東, 北]`）。
- **`interface LocationSearchResult`** — `name`・`group`・`lnglat` と、任意の `id`・`detail`（住所など）・
  `attribution`・`attributions`・`best`（いちばん確からしい 1 件）・`extra`（`openingHours`・`phone`・
  `website` ほか）。`attributions` は、この結果の帰属表記を出どころごとに分けた並び（1 件が 1 つの
  出どころ）で、あれば `attribution`（1 本の文字列）の代わりに使われます。複数の出どころを 1 本の
  文字列につないで返す API をつなぐときは、提供元の中で分けて `attributions` に入れてください
  （呼び手は中身を区切りで分けません。区切りの決まりは API ごとに違うためです）。
  `group` の `"address"`・`"landmark"`・`"poi"` は既知の呼び名です。ほかの値を使うときは、応答の
  `groups` で名前を付けます。種類を持たない提供元は `"other"` を使います。
- **`interface LocationSearchResponse`** — `results` と、任意の `groups`（既知でない種類の名前と並び。
  `{ id, label }` の配列）・`attributions`（応答全体の帰属表記）。
- **`type LocationRouteMode`** — `"walk" | "transit"`。
- **`interface LocationRouteQuery`** — `from`・`to`・`mode` と、任意の `departAt`（ISO 8601。無ければ今）。
- **`interface LocationRouteResponse`** — `routes`（候補。`LocationRoute` の配列）と任意の `attributions`。
- **`interface LocationRoute`** — `legs` と、任意の `minutes`・`km`・`start`・`end`（ISO 8601）・
  `steps`（道順の文。`{ text }` の配列）。
- **`interface LocationRouteLeg`** — `mode`（`"walk"`・`"bus"`・`"rail"` は既知の手段。ほかは `"other"` の
  扱い）・`line`（`[経度, 緯度]` の並び）と、任意の `label`（路線の名前など）・`from`・`to`・`minutes`・
  `color`（`#rrggbb`）。
- **`interface LocationReverseResult`** — `label`（表示用の 1 行）と任意の `parts`（部品の表）。
- **`type LocationWarmState`** — `"ready" | "warming"`。

提供元が返す値は信頼できない値として扱ってください。`name`・`detail`・`label`・`steps[].text` は文字として
入れ、`attribution` を HTML として出すなら洗ってから出します。`website` は `http`・`https` の URL だけを
リンクにします。

### 失敗

- **`class LocationProviderError extends Error`** — 提供元が投げる失敗です。
  `new LocationProviderError(code, message?, { retryAfterSec?, reason? })`。`name` は
  `"LocationProviderError"`。

  | `code` | 場合 |
  |---|---|
  | `unauthorized` | 鍵が無い・無効（HTTP 401） |
  | `forbidden` | このサイトでは使えない（HTTP 403） |
  | `rate-limited` | 利用量の上限（HTTP 429） |
  | `unreachable` | 通信できない（オフライン・CORS・DNS） |
  | `timeout` | 時間切れ |
  | `failed` | そのほか（5xx・形の違う応答） |

  - `retryAfterSec` — `rate-limited` のとき、次に送れるまでの待ち秒数（知らされたときだけ）。
  - `reason` — `rate-limited` の内訳（`"daily-limit"` か `"monthly-limit"`。知らされたときだけ）。
  - `message` は記録用です。提供元の応答の文をそのまま含むことがあるので、画面には出さず、
    `code`（と `reason`）で文を出し分けます。
- **`type LocationErrorCode`**・**`type LocationErrorReason`**・**`LOCATION_ERROR_CODES`** —
  上の `code`・`reason` の型と、`code` の一覧。
- **`isLocationProviderError(error): boolean`** — 提供元の失敗かを、`name` と `code` で見分けます
  （`instanceof` に頼りません。別の束・別の版で作られた失敗も同じに扱えます）。
- **`isLocationAbortError(error): boolean`** — セッションが取り消した呼び出しの拒否か
  （`name` が `"AbortError"`）。取り消しは失敗として知らせる必要がありません。

### `createLocationSession`

- **`createLocationSession(providers, options?): LocationSession`** — 提供元をまとめて呼ぶ
  セッションを作ります。作るだけでは何も呼びません。
  - `providers` — `MaplatLocationProvider` の配列。`id` の形が違うもの・重なったものは、
    `console.warn` を出して読み飛ばします（先に書かれた方が残ります）。
  - `options.lang` — 画面の言語を返す関数（無ければ `"en"`）。
  - `options.timeoutMs` — 提供元が `timeoutMs` を持たないときの上限（既定は
    `LOCATION_DEFAULT_TIMEOUT_MS`＝30000）。

- **`interface LocationSession`**

  | メンバ | 中身 |
  |---|---|
  | `providers` | 受け付けた提供元 |
  | `warm(): Promise<ReadonlyMap<string, LocationWarmState>>` | `warm` を持つ提供元を起こす。提供元ごとに 1 回だけ呼び、2 回目からは提供元を呼ばずに同じ結果を返す。戻り値は提供元の id → 起こしの結果（`warm` を持たない提供元・失敗した提供元は載らない）。失敗は投げない |
  | `search(query, onPart?): Promise<LocationSearchPart[]>` | `search` を持つ提供元を並べて呼び、提供元ごとに結果か失敗を返す（1 つの失敗でほかを止めない）。`onPart` は提供元が 1 つ決着するたびに呼ばれる。空の入力では呼ばない |
  | `route(providerId, query): Promise<LocationRouteResponse>` | 指定した提供元で経路を調べる |
  | `reverse(point): Promise<LocationReverseResult \| null>` | `reverse` を持つ最初の提供元で逆ジオコーディングする（無ければ `null`） |
  | `cancel(): void` | 進行中の検索・経路・逆ジオコーディングを全部取り消す |
  | `disabled: ReadonlyMap<string, LocationErrorCode>` | `unauthorized`・`forbidden` で止めた提供元 |

- **`type LocationSearchPart`** — `{ providerId, ok: true, response }` か
  `{ providerId, ok: false, error }`。

決まり:

- **取り消し** — `search`・`route`・`reverse` は、始めるたびに前の同じ種類の呼び出しを取り消します
  （提供元に渡した `signal` が中止されます）。取り消された検索は、その提供元のぶんを返しません
  （失敗にもしません）。取り消された `route`・`reverse` は `"AbortError"` で拒否します。
  `cancel()` は起こし（`warm`）を取り消しません。
- **時間切れ** — 提供元の `timeoutMs`（無ければ既定の 30 秒）を過ぎると、`signal` を中止して
  `timeout` の失敗にします。時間切れか取り消しかはセッションが決め、提供元が投げたものからは
  決めません。`signal` を見ない提供元でも、時間切れで決着します。`signal.reason` は文字列の
  `"timeout"` か `"cancel"` です。中止された `fetch` は、名前が `"AbortError"` の `DOMException` ではなく
  その文字列で拒否します。中止の後に提供元が投げたものはセッションが無視するので、自前の失敗に写さないでください。
- **止める** — `unauthorized`・`forbidden` を返した提供元は `disabled` に入り、このセッションでは
  もう呼びません（鍵が違うのに送り続けない）。その提供元のぶんは、呼ばずに同じ種類の失敗で返します。
  `rate-limited`・`timeout`・`unreachable`・`failed` では止めません。
- **利用量の上限の待ち** — `rate-limited` で待ち秒数（`retryAfterSec`）を知らされた提供元は、その時間が
  過ぎるまで呼びません。その間の呼び出しは、提供元を呼ばずに、残りの秒数を `retryAfterSec` に持つ
  `rate-limited`（`reason` は同じ）で失敗します。過ぎたら、また呼びます。待ち秒数を知らされない
  `rate-limited` は、次の呼び出しでまた呼びます。
- **オフライン** — `navigator.onLine === false` のときは、提供元を呼ばずに `unreachable` にします。
- **ほかの例外** — 提供元が `LocationProviderError` でないものを投げたら `failed` にします。
- **応答の形** — `results`・`routes` が配列でない応答は `failed`。名前か座標の無い結果、
  線が 2 点に満たない区間、区間の無い候補は捨てます。

### マーカーの端末内検索

- **`searchPois(layers: PoiLayer[], text: string, lang: string): PoiSearchHit[]`** — 地図に載っている
  マーカー（POI）を、**端末の中だけで**検索します。通信の口を持たない純関数で、外へは何も送りません。
  - 対象: 渡したレイヤーの全部（非表示のレイヤーも含む）の POI の、`lang` の名前・住所・説明
    （説明はタグを落とした文字）。言語の選び方は `pickLocalized` と同じです。
  - 照合: 入力と対象を NFKC にそろえて小文字にし、入力を空白で語に分けます。**全部の語**が、
    名前・住所・説明のどれかに含まれる POI が当たりです。
  - 並び: 名前に当たったもの → 住所 → 説明。同じ中はレイヤーの順・POI の順。上限は
    `POI_SEARCH_LIMIT`（50）件。
- **`interface PoiSearchHit`** — `poi`・`layer`・`name`（`lang` の名前）・`detail?`（`lang` の住所）。

`searchPois` と提供元の検索を同じ入力で呼ぶ UI では、**マーカーの中身は外へ出ませんが、入れた語は
提供元へ送られます**。非公開のマーカーの名前を扱うページでは、提供元を渡さないでください。
地図の中心・表示範囲・出発地などの位置の情報も提供元へ送られるので、組み込むページの利用者向けの
案内に書いてください。

### 位置検索の提供元の参照実装

- **`createInoProvider(options: InoProviderOptions): MaplatLocationProvider`** — 提供元の実装の 1 つ
  （位置検索の提供元の参照実装）です。HTTP の口を呼び、応答を提供元の型へ写します。作るだけでは
  通信しません。
  - `options.apiKey` — 鍵。**ページを見た人に読める値**です。許可するサイト（Origin）の登録と
    利用量の上限がある、公開用の鍵だけを渡してください。
  - `options.origin` — 口の起点（既定は `INO_DEFAULT_ORIGIN` の値）。
    `http(s)` の絶対 URL でなければ、`console.warn` を出して既定に戻します。
  - `options.fetch` — `fetch` の差し替え（試験用）。既定は呼ばれたときの `globalThis.fetch`。

  | 提供元のメンバ | 呼ぶ口・値 | 写し方 |
  |---|---|---|
  | （全部） | ヘッダ `X-Ino-Key: <apiKey>`（`INO_KEY_HEADER`） | 鍵は URL に載せない |
  | `warm` | `POST /api/warm` | `"ready"` か `"warming"` |
  | `search` | `GET /api/search?q=&near=緯度,経度&view=西,南,東,北` | `results[]` の `name`・`group`・`detail`・`extra`・`best` はそのまま。帰属表記は、`attributions`（出どころごとの並び）があればそのまま、無ければ `attribution`（つないだ 1 本の文字列）を出どころごとに分けて `attributions` に。`lat`・`lon` → `lnglat: [lon, lat]`。`extra.opening_hours` → `openingHours` |
  | `route`（`walk`） | `GET /api/walk?from=緯度,経度&to=緯度,経度` | 1 件の経路。`minutes`・`km`・`steps[].text` はそのまま、`line` を `mode: "walk"` の区間 1 つに |
  | `route`（`transit`） | `GET /api/transit?from=緯度,経度&to=緯度,経度&time=ISO8601` | 乗り換えの案 `itineraries[]` と、乗り物を使わない直行の案 `direct[]` を、この順に `routes[]` へ。`legs[]` の `mode` を `walk`・`bus`・`rail`・`other` に寄せ、`route` → `label`。`from`・`to`・`line`・`minutes`（候補の `minutes`・`km`・`start`・`end` も）はそのまま |
  | `reverse` | `GET /api/reverse?lat=緯度&lon=経度` | `pref`・`city`・`chome` をつないで `label`、元の値を `parts` に |
  | `id` | `"ino"` | — |
  | `routeModes` | `["walk", "transit"]` | — |
  | `timeoutMs` | `90000` | 止まっていたサービスの最初の応答は時間がかかることがある |
  | `name` | 無し | 画面に出す名前を持たない |

  - **座標の並び**は、向きで違います。口へ送る点（`near`・`from`・`to`）は**「緯度,経度」**の文字列です
    （`reverse` は `lat` と `lon` を別の引数で送ります）。口が返す線（徒歩の `line`、乗り換えの
    `itineraries[].legs[].line`・`direct[].legs[].line`）は **`[[経度, 緯度], …]`**（GeoJSON と同じ順）で、
    検索の結果の点は名前の付いた欄（`lat`・`lon`）です。提供元の型（`LocationLngLat`）はどれも
    `[経度, 緯度]` なので、参照実装は送る点だけを並べ替え、線は並べ替えずに写します。
  - 帰属表記: 検索は結果ごとの `attributions`（出どころごとの並び）を返します。`attributions` の無い
    応答では、`attribution`（「 / 」「|」「・」でつないだ 1 本の文字列）を区切りで分けます（括弧の中・
    URL の中では分けません。出どころが 1 つなら `attribution` のまま）。経路の応答には
    `© OpenStreetMap contributors` を付けます。
  - 失敗（本文は `{ error, reason }`）: 401 → `unauthorized`、403 → `forbidden`、429 → `rate-limited`
    （`reason` の `daily_limit`・`monthly_limit` を `"daily-limit"`・`"monthly-limit"` に、`Retry-After` が
    あれば `retryAfterSec` に写します。別のオリジンの応答の `Retry-After` をブラウザが読めるのは、サーバーが
    `Access-Control-Expose-Headers` に挙げたときだけなので、頼りになるのは `reason` です）、`fetch` の `TypeError` → `unreachable`、ほかの状態・
    本文の `{ error }`・JSON でない本文 → `failed`。応答の `error` は `message` に入ります。
  - ページの CSP に `connect-src` があるときは、口の起点を足してください。拒まれると
    `unreachable` になります。
- **`interface InoProviderOptions`**・**`INO_DEFAULT_ORIGIN`**・**`INO_KEY_HEADER`** — 上の引数の型と値。

```typescript
import { createInoProvider, createLocationSession } from '@maplat/ui/headless';

const session = createLocationSession([createInoProvider({ apiKey: '<公開用の鍵>' })]);
await session.warm();
const parts = await session.search({ text: '見本駅' });
```

### 表示用の関数

- **`LOCATION_GROUP_IDS`** — `["address", "landmark", "poi"]`。既知の種類（この並びで先に出します）。
- **`groupSearchResults(results, groups?): LocationResultGroup[]`** — 検索の結果を種類ごとにまとめます。
  並びは、既知の種類 → 応答の `groups` の順 → 残り（最初に現れた順）。同じ種類の中は渡された順の
  ままで、結果の無い種類は出しません。`group` が空の結果は `"other"` に入ります。
- **`interface LocationResultGroup`** — `id`・`results` と、応答の `groups` が付けた `label?`
  （既知の種類には付きません。UI が自分の訳を使います）。
- **`collectAttributions(items): string[]`** — 帰属表記を、重ねずに、現れた順に集めます。
  文字列・文字列の配列・`null`・`undefined` を混ぜて渡せます（提供元の `attributions`・応答の
  `attributions`・結果ごとの `attribution`・`attributions`）。配列の 1 件・文字列 1 つを、それぞれ
  1 つの帰属表記として扱います（中身を区切りで分けません）。書き方だけが違うもの（全角と半角・
  大文字と小文字・空白・括弧と読点・著作権の記号・URL の有無）は同じものとして 1 つにまとめ、
  URL を多く含む書き方（同じ数ならいちばん長い書き方）を、最初に現れた位置に残します。
  書いてある URL（リンク先を含む）が食い違うもの（ライセンスの URL だけが違う 2 件、ドメイン名だけが
  違う 2 件など）は別の出どころとして両方残します。
- **`resultAttributions(result): string[]`** — 結果 1 件の帰属表記の並び（`attributions` があれば
  それ、無ければ `attribution` の 1 件）。
- **`viewBounds(corners: LngLat[] | null): [number, number, number, number] | undefined`** —
  画面の 4 隅（`<maplat-app>` の `getViewExtent()` の戻り値）から、表示範囲 `[西, 南, 東, 北]` を
  作ります。隅が無い・数にならないときは `undefined`。
- **`routeLegStroke(leg): LocationLegStroke`** — 経路の区間の線の様式（`<maplat-app>` の `addLine` の
  `stroke` に渡せる `{ color, width, lineDash? }`）。色だけに頼らないよう、徒歩は点線です。
  区間が `color`（`#rrggbb`）を持てばその色を使います（徒歩は色によらず点線）。

  | `mode` | 色 | 太さ | 線 |
  |---|---|---|---|
  | `walk` | `#1a5fd0` | 5 | 点線（`lineDash: [1, 9]`） |
  | `bus` | `#d96b00` | 5 | 実線 |
  | `rail` | `#1c8f4a` | 5 | 実線 |
  | そのほか | `#7a4fc9` | 5 | 実線 |

## 地図メモ

`enable-memo` の画面の裏にある、地図メモの保存・検証・書き出しです。DOM にも通信にも触れません。保存先は
`localStorage` と同じ形のオブジェクトを渡します。

```typescript
import { createMemoStore, parseMemoJson } from '@maplat/ui/headless';

const store = createMemoStore({ storage: localStorage, appKey: 'sample' });
const memo = store.add({ title: '古い井戸', body: '石組みの井戸', lnglat: [139.54, 36.25] });
store.update(memo.id, { body: '石組みの井戸。夏でも冷たい' });
store.list();                       // MapMemo[]
store.visible = false;              // 「地図に表示」の選び方（保存される）
const json = store.exportJson();    // { format: 'maplat-memos', version: 1, memos }
store.importMemos(parseMemoJson(json), 'merge');
store.remove(memo.id);
```

- **`createMemoStore({ storage, appKey, now?, newId? }): MemoStore`** — 同期の `MemoStorage`
  （`getItem` / `setItem`）の `memoStorageKey(appKey)`（`maplat-memo:v1:<appKey>`）を読み書きします。
  アプリごとにメモが分かれます。`storage: null` ならメモリの中だけで動きます。
  - `list()`・`get(id)`・`add({ title?, body?, lnglat })`・`update(id, patch)`・`remove(id)`・`clear()`:
    返す値は写しです。メモには題か本文（`MemoError` の `empty`）、正しい `[経度, 緯度]`（`position`）が要り、
    `MEMO_MAX_COUNT`（500）件までです（`limit`）。知らない id は `not-found`。題は `MEMO_TITLE_MAX`（100）、
    本文は `MEMO_BODY_MAX`（2000）をコードポイントで数えて切り、制御文字と対にならないサロゲートは除きます。
  - `visible`（読み書き）: 「地図に表示」の選び方。メモと一緒に保存します。
  - `exportJson()`・`importMemos(parsed, 'merge' | 'replace')`（渡された結果も `parseMemoJson` と同じ規則で
    1 件ずつ確かめ直すので、手で作った `parsed` でも不正なメモは入りません。取り込んだ件数を返します）・
    `reload()`（保存先から読み直す。`storage` の事象のときなど。保存できていなかったメモは残して重ね、
    保存先を読めなかったときは今のメモを残します）・`subscribe(listener)`。
  - 書き込みに失敗しても（容量・保存先なし）投げず、入力も失いません。メモはメモリに残り、`persistent` が
    `false` になります（次に書けたら `true` に戻ります）。保存の中身が壊れている・新しい版のときは読まずに
    `<key>:broken` へ写し、空から始めます（`recovered` が `true`）。保存の中身が `MEMO_MAX_COUNT` 件を超えていても黙って切らずに全部読みます
    （減らすまで追加は断ります）。`version` は正の整数だけを受けます。
- **`parseMemoJson(text): { memos, skipped }`** — 書き出しを読みます。JSON として壊れている・`format` が違う・
  知らない `version`・`memos` が配列でない・`MEMO_MAX_COUNT` を超える・`MEMO_IMPORT_MAX_CHARS` 文字を
  超えるときは、**何も読まずに** `MemoError`（`format`・`limit`・`too-large`）を投げます。1 件ずつの不正
  （`id`・位置が ±180 / ±90 の外・題も本文も無い）と id の重なりは読み飛ばして `skipped` に数えます。
  知らないキーは捨てます。`MEMO_IMPORT_MAX_CHARS`（2,500,000）は、この保存庫が書き出す最大のファイル
  （500 件・題と本文が上限いっぱい・整形つき）を読み戻せる大きさにしてあります。
- **`serializeMemos(memos)`**・**`normalizeMemo(raw)`**・**`cleanMemoTitle`**・**`cleanMemoBody`**・
  **`isValidLngLat`**・**`memoDisplayTitle`**・**`isMemoError`** と、型 `MapMemo`・`MemoInput`・
  `MemoStorage`・`MemoStore`・`ParsedMemos`・`MemoErrorCode`。

- **`addPlaceToMemo(store, seed, { sourceLabel?, moreLabel? }): { status, memo }`**・
  **`memoInputFromPlace(seed, options?)`**・**`findPlaceMemo(store, seed, options?)`**・**`attributionText(html)`** — 検索結果をメモに足します（検索パネルの「メモに追加」と同じ規則）。
  `seed` は `{ name, detail?, groupLabel?, lnglat, attributions? }`（`PlaceMemoSeed`）です。題は名前（名前が空なら
  補足）、本文は補足・`groupLabel`・帰属表記ごとの `<sourceLabel> <帰属表記>` の行です。名前・補足・帰属表記は
  タグを落とし、実体参照（名前つき・10 進・16 進）を文字に戻します。帰属表記のリンクは「文字 (URL)」の形で URL を
  残し（http(s) だけ）、文字が無いリンク（ロゴだけ）は `alt`・`title`・URL の順で文字に代えます。同じ出典は 1 つにします。
  本文が `MEMO_BODY_MAX` を超えるときは補足の側を先に削り、出典だけで超えるときは出典の行を切らずに後ろから
  `moreLabel(件数)`（既定 `+N more`）の 1 行に畳みます（`sourceLabel` の既定は `Source:`）。
  題と位置（小数 7 桁）が同じメモ（題が空なら位置と本文が同じメモ）は同じ結果とみなし、足さずに、今あるメモと
  `status: "duplicate"` を返します（足したときは `"added"`）。`findPlaceMemo` は、足さずに同じメモがあるかだけ返します。`MEMO_MAX_COUNT` に達していれば `MemoError`（`limit`）、位置が経緯度でなければ
  `position` を投げます。通信の口はありません。型は `PlaceMemoSeed`・`PlaceMemoOptions`・`PlaceMemoResult`。

`MapMemo` は `{ id, title, body, lnglat: [経度, 緯度], createdAt, updatedAt }`（時刻は ISO 8601・UTC）です。
位置はいつも経緯度です。今の地図の座標への変換は、描く側が行います。

## 表記レイヤー

`<maplat-ui>` の表記レイヤー（アプリの設定ファイルの `annotations`。
[表記レイヤー](maplat-ui-element.ja.md#表記レイヤー)）の裏にある、検査と描き方の規則です。DOM にも通信にも
触れません。

```typescript
import { parseAnnotations, selectAnnotations, buildAnnotationIcon, pickLocalized } from '@maplat/ui/headless';

const { layers, warnings } = parseAnnotations(appData.annotations);   // 信頼できない入力 → 確かめたレイヤー
const visible = selectAnnotations(layers, { mapId: 'old1', zoom: 16.5 });
for (const { layer, items } of visible) {
  for (const item of items) {
    const text = pickLocalized(item.text, 'ja') ?? '';
    const icon = buildAnnotationIcon(text, { color: layer.color, size: layer.size, lang: 'ja' });
    // icon.url は SVG の data: URL。下端の中央が位置
  }
}
```

- **`parseAnnotations(raw): { layers, warnings }`** — 設定の値を検査します（`AnnotationLayer[]`: `id`・`key`・
  `name`・`mapID`・`hide`・`minZoom`・`maxZoom`・`color`・`size`・`items`）。形の合わない項目は捨てて理由を
  `warnings` に返し、文字は整え（制御文字・行数・長さ。`desc` の改行は残し、タグは描くときに POI の
  `desc` と同じく洗います）、数に上限を置きます（`ANNOTATION_MAX_LAYERS` 20・
  `ANNOTATION_MAX_ITEMS_PER_LAYER` 200・`ANNOTATION_MAX_ITEMS` 300）。`x`・`y` は 0 以上だけ受けます
  （負の値は捨てて知らせます）。
- **`selectAnnotations(layers, { mapId?, zoom? })`** — その地図・Web メルカトルの zoom で見えるレイヤーと
  表記（1 つも無いレイヤーは含めません）。範囲 1 つの判定は `inZoomRange` です。
- **`buildAnnotationIcon(text, { color, size, selected?, lang?, measure? })`** — 文字（`\n` で行を分ける。
  1 行が `ANNOTATION_LINE_MAX`（40）字を超えたら折り返し、`ANNOTATION_MAX_RENDER_LINES`（8）行まで。
  `wrapAnnotationText` 参照）の SVG の画像（白い縁と、下端の中央の点つき）。`lang` は SVG に書かれ、書体の並びを
  選びます（`annotationFontStack(lang)`。日本語・簡体字・繁体字・ハングル・それ以外）。`measure(text, sizePx)`
  を渡せます（canvas で測るなど）。無ければ幅を見積もります。文字と色は逃がして確かめるので、マークアップを
  差し込めません。
- **`annotationLayerKey(id)`・`isAnnotationKey(key)`** — 予約の POI レイヤーの id
  （`maplat-ui-annotation:<id>`）と、その判定。

## 関連

- [`<maplat-ui>` 要素 API](maplat-ui-element.ja.md) — これらの関数を使う Custom Element
- [メイン README](../../README.ja.md) — インストール / クイックスタート / エコシステム
