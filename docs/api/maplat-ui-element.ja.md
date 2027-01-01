# `<maplat-ui>` 要素 API シグネチャ

> `@maplat/ui` の Custom Element `<maplat-ui>` のリリース依存シグネチャ。
> 対象リリースは [README](../../README.ja.md#クイックスタート) のリリースブロックに
> 記載しています。
> 旧 `MaplatUi` クラスは [`maplat-ui.ja.md`](maplat-ui.ja.md) を参照してください。
> `::part()` の名前と CSS 変数は
> [移行ガイド](migration-ui-shadow-dom.ja.md) を参照してください。
> 概念解説は [Wiki API-Reference](https://github.com/code4history/Maplat/wiki/API-Reference) を参照してください。

`<maplat-ui>` は Maplat のビューア（「層 B」）の要素の形です。ビューア（地図の題名・
2 本の地図の切り替えスライダー・操作ボタン・POI の吹き出し・各画面・知らせ）を、
`<maplat-app>` 要素（「層 A」＝地図そのもの）の上に重ね、その要素の**公開面だけ**を
使います。そのため `<maplat-app>` のどちらの実装の上でも動きます: MaplatCore
（`@maplat/core/element`、`implementation: "core"`）と、有償の MaplatCore-Pro
（`implementation: "core-pro"`）です。どちらと組むかは、ページが何を import するかで
決まります。

旧 `MaplatUi` クラスは 1.x の間も、この要素の上の互換層として使えます。
[`MaplatUi` クラスとの関係](#maplatui-クラスとの関係) を参照してください。

## 使い方

```typescript
import 'ol/ol.css';               // 必須: OpenLayers CSS（MaplatCore の場合）
import '@maplat/core/element';    // 層 A: <maplat-app> を登録する（Core。Core-Pro ならその入口）
import '@maplat/ui/element';      // 層 B: <maplat-ui> を登録する（副作用 import）
```

```html
<!-- 最小。設定ファイル apps/morioka.json を読み、子の <maplat-app> は要素が作る -->
<maplat-ui app-id="morioka" lang="en" enable-share enable-border></maplat-ui>

<script type="module">
  const ui = document.querySelector('maplat-ui');
  ui.poiTemplate = '<h3>{{ name }}</h3>';       // プロパティのみのキー。子へ渡る
  await ui.ready;
  ui.addEventListener('mapChanged', (e) => console.log(e.detail.mapID)); // 層 A のイベントが泡立って届く
  console.log(ui.app.currentMapId, ui.currentLang);
</script>
```

```html
<!-- 子の <maplat-app> を自分で置く場合（slot="map" が要る） -->
<maplat-ui lang="ja" enable-share state-url>
  <maplat-app slot="map" app-id="morioka" map-id="morioka_ndl" transparency="30" north-up="false"></maplat-app>
</maplat-ui>
```

- `@maplat/ui/element` は ES モジュールの入口（`dist/element/index.js`）で、要素の
  UMD ビルドはありません。`@maplat/core/common`（と、POI のメディアの
  `@c4h/quyuan`〔`@c4h/chuci` を同梱〕・共有の QR の `qrcode` を遅延 import）を import するので、
  バンドラーか import map が必要です。層 A の実装は import **しません**: ページが
  `@maplat/core/element`（か Core-Pro の入口）を自分で import します。要素は
  OpenLayers を使いません。`ol/ol.css` と `ol`・`mapbox-gl`・`maplibre-gl` の peer
  dependency は層 A の実装のものです（パッケージは旧クラスの入口のぶんも宣言しています）。
- 要素は自分の部品を **Shadow DOM（`mode: "open"`）** に描きます。地図は light DOM の
  子 `<maplat-app slot="map">` です: その子があれば使い、無ければ要素が自分の light DOM の
  子として作ります（ページの CSS と、子に書いた層 A のキーがそのまま効くように）。
  `slot="map"` の無い `<maplat-app>` の子は使わず、要素がもう 1 つ
  `<maplat-app slot="map">` を作ります（**地図が 2 つになります**）。自分で置く子には
  必ず `slot="map"` を付けてください。子を探すのは**要素が文書に繋がったときだけ**で、
  あとから子が変わっても見ません。子を替えるときは、要素を外して子を差し替え、付け直して
  ください。HTML の解析中に繋がったときは、子を探す前に `DOMContentLoaded` を待ちます。
  要素は子の中身に手を入れません。
- 要素はビューアの箱です。既定のスタイル（Shadow DOM の中）:
  `:host { display: block; position: relative; height: 400px; overflow: hidden }` と
  `:host([hidden]) { display: none }`。書体・文字の大きさ・色は**ページから継承**します
  （要素はどれも決めません。操作ボタンの大きさもページの文字の大きさに従います）。子の
  `<maplat-app>` は箱いっぱいに広げます（`position: absolute; inset: 0;
  width: 100%; height: 100%` に `!important`）。地図の大きさは `<maplat-ui>` の
  大きさで決めてください。
- `ready` は、子の `ready` の後、言語ファイルを読み終え、部品（地図の一覧・題名・
  ボタン）が揃ったときに解決します。それより前は、状態の 3 つのメソッド
  （`setShowBorder`・`setHideMarker`・`openMarker`）は何もせず、`mapsAt` は `[]` に
  解決し、ほかの 4 つのメソッドは動きます。プロパティへの代入はいつでも受け付けます。
- 要素を文書から外すと子から切り離します（子も文書から外れるので地図を破棄します）。
  同じタスクの中での移動では切り離しません。`el.remove()` は標準の
  `HTMLElement.remove()` です。付け直すと子を繋ぎ直し、新しい `ready` の Promise を
  返します。
- 別の実装が既に `<maplat-ui>` を登録していれば、この import は上書きせず警告します
  （`<maplat-ui> is already defined by another implementation; …`）。1 文書に載る層 B の
  実装は 1 つです。
- TypeScript: `import type { MaplatUiElement } from '@maplat/ui/element'` が要素の
  クラスです（下の全キー）。`@maplat/core/common` も `MaplatUiElement` の interface を
  export していますが、あちらは層 B の面だけです（層 A のキーと `compassAction` は
  ありません）。`HTMLElementTagNameMap` は拡張していないので、
  `document.querySelector('maplat-ui') as MaplatUiElement` と書いてください。
- `MaplatUiElement` は**値**（クラスそのもの）としても export しています。`instanceof` や
  `customElements.get("maplat-ui") === MaplatUiElement` に使えます。
- `@maplat/ui/element` からはほかに `MAPLAT_UI_VERSION`（パッケージの版）、
  `defineMaplatUi(tagName = "maplat-ui"): boolean`（タグ名を指定して登録する。既定のタグは
  import が登録済みなので、別の名前で呼びます。使うのは別の層 B の実装が既定のタグを持って
  いるときです。import の後に同じコンストラクタを別名で登録すると `NotSupportedError` に
  なります）、型 `CompassAction`・`MaplatMenuItem`・`MaplatMenuOptions` を export します。

## 属性とプロパティ

属性にはそれぞれ camelCase のプロパティがあり、**同じ 1 つの値**を読み書きします。
属性の値の解釈は `<maplat-app>` とまったく同じです
（[`maplat-app.ja.md`](https://github.com/code4history/MaplatCore/blob/master/docs/api/maplat-app.ja.md#属性の値の解釈)
を参照）: 真偽属性は有無でなく**値**で解釈し（`""`・`"true"`・属性名と同じ値＝`true`、
`"false"`＝`false`、属性なし＝未指定）、数は `Number()`、`""` は未指定、プロパティに
`null` を代入すると属性を外します。`pwa-manifest` だけは真偽と文字列の両方を取るキーで、
`""`・`"true"`・属性名と同じ値＝`true`、`"false"`＝`false`、それ以外は URL です。

要素のキーは 2 つの組に分かれます: 要素自身のキー（層 B）と、子へ流す層 A のキーです。

### 層 B のキー（属性と同期）

| 属性 | プロパティ | 型 | 既定値 | 起動時 | 起動後に変えたら |
|---|---|---|---|---|---|
| `lang` | `lang`（HTML のグローバルなプロパティ） | string | 解決した値（[言語](#言語) を参照） | いいえ | 言語ファイルを読んで文言を描き直す（非同期。`currentLang` はすぐ変わる） |
| `enable-share` | `enableShare` | boolean | `false` | いいえ | 共有のボタン・ヘルプの共有の行・POI の吹き出しの QR を出し入れする。偽にすると共有の画面も閉じる |
| `enable-border` | `enableBorder` | boolean | `false` | いいえ | 枠線のボタンを出し入れする（子が `supports("envelopes")` のときだけ）。偽にすると描いた枠線も消す（`setShowBorder(false)`） |
| `enable-hide-marker` | `enableHideMarker` | boolean | `false` | いいえ | マーカー非表示のボタンを出し入れする |
| `enable-marker-list` | `enableMarkerList` | boolean | `false` | いいえ | マーカー一覧のボタンを出し入れする（地図に POI がある間だけ出す）。偽にすると一覧も閉じる |
| `enable-memo` | `enableMemo` | boolean | 未指定（出さない） | いいえ | 地図メモを使う: メモのボタン（`memo`）と、地図の長押し・右クリックのメニューを出す（[地図メモ](#地図メモ)）。既定は出さない（使わないページは、ブラウザの右クリックのメニューのまま）。偽にすると、画面を閉じて地図からメモの印を消す（保存したメモは端末に残る） |
| `enable-search` | `enableSearch` | boolean | 未指定（検索・経路の提供元が 1 つ以上あれば出す） | いいえ | 検索のボタンとパネルを出し入れする（[マーカーの検索](#マーカーの検索)・[場所の検索](#場所の検索検索経路の提供元)）。真なら常に出す（提供元が無ければマーカーだけを検索）。偽にすると、パネルを閉じて検索の結果も消す |
| `enable-poi-html-no-scroll` | `enablePoiHtmlNoScroll` | boolean | `false` | いいえ | 次に開く POI から、`html`・`url` の本文に内部のスクロールを持たせない |
| `presentation-mode` | `presentationMode` | boolean | `false` | いいえ | `true` は `outOfMap` と、`always-gps-on` の GPS ボタンで出すトーストを止める（`gps_out` の結果のトーストと、GPS のエラーの画面は止めない） |
| `compass-action` | `compassAction` | `"auto"` \| `"north"` \| `"rotation"` | `"auto"` | いいえ | コンパスのボタンを押したときの動き: `north`＝`resetDirection()`（北を上に）、`rotation`＝`resetRotation()`（画面の回転を 0 に）、`auto`＝子の `north-up` が `true` なら `north`、そうでなければ `rotation`。ほかの値は 1 回警告して `auto` として扱う |
| `tap-duration` | `tapDuration` | number（ms） | `3000`（`0` も有効） | いいえ | 次の操作ボタンの自動非表示から |
| `tap-ui-vanish` | `tapUiVanish` | boolean | `false` | いいえ | 地図のドラッグ中は、このキーに関係なく操作ボタンを常に隠し、地図が止まってから `tap-duration` の後に戻す。このキーが決めるのは地図の**タップ**で隠すかどうかだけ: `true` ならタップでも隠れる（`tap-duration` の後か、隠れている間の次のタップで戻る） |
| `set-document-title` | `setDocumentTitle` | boolean | `true` | いいえ | `document.title` を設定ファイルの `appName`（今の言語）にするかどうか |
| `state-url` | `stateUrl` | boolean | `false` | **はい** | —（`location.hash` の状態を読み書きする。[状態 URL](#状態-url) を参照） |
| `pwa-manifest` | `pwaManifest` | boolean または string | 未指定（PWA は無効） | **はい** | —（`true`＝`./pwa/${appId}_manifest.json`、文字列＝manifest の URL） |
| `pwa-worker` | `pwaWorker` | string | `./service-worker.js` | **はい** | — |
| `pwa-scope` | `pwaScope` | string | `./` | **はい** | — |
| `app-envelope` | `appEnvelope` | boolean | `false` | **はい** | —（開発用。範囲を持つ全地図の包囲矩形を 1 回だけ console に出す。`This app's envelope is: …`） |

`enable-*`・`presentation-mode` のキーは、旧 UI だけが使っていた `appOption` のキー
です。`tap-duration`・`tap-ui-vanish` は旧の層 A（Core）の機能系のキーです
（`tapUIVanish` は `tap-ui-vanish` になりました）。`set-document-title` と
`compass-action` は要素で新しく足したキーです（`compass-action` は契約の層 B のキーの
表には無く、コンパスがどちらのメソッドを呼ぶかをこの実装が決めています）。

### 層 B のキー（プロパティのみ）

| プロパティ | 型 | 起動時 | 備考 |
|---|---|---|---|
| `restore` | `Restore` ＋ `showBorder?: boolean`・`openedMarker?: string` | はい | `Restore` の層 A のキー（`mapID`・`backgroundID`・`position`・`transparency`・`hideMarker`・`hideLayer`）は子へ渡します。`showBorder` と `openedMarker` は要素が起動時に当てます（`restore-session` で `restore` が無いときは、保存された `showBorder`・`hideMarker` を使います）。起動後に拡張キーを代入すると 1 回警告して無視します（`… are read only at startup; the change was ignored (use setShowBorder() / openMarker()).`）。層 A のぶんはそのまま渡り、子自身の規則に従います。`state-url` のときは、URL の状態が `restore` を**丸ごと置き換えます** |
| `appOption` | object | はい | 移行用の口: 旧オプションのオブジェクトを丸ごと。子の `appOption`（層 A のキー）へ**そのまま**渡します。要素自身が読むのは `lang`（言語の解決）と `appid`・`appId`（`pwa-manifest` の既定のパス）だけです。中の UI のキー（`enableShare`・`tapDuration` など）は**効きません**。属性で与えてください。次のメジャー版で閉じます |

| `locationProviders` | `MaplatLocationProvider[]` | いいえ | 検索・経路の提供元（[場所の検索](#場所の検索検索経路の提供元)）。既定は `[]`。起動後に替えるとすぐ効き、出ている検索の結果は消えます。子（層 A）へは流しません |
| `inoApiKey` | string | いいえ | 同梱の、位置検索の提供元の参照実装の鍵。値があるときだけ、参照実装を `locationProviders` の後ろに足します。**ページを見た人に読める値**なので、公開用の鍵だけを渡してください。子（層 A）へは流しません |
| `inoApiOrigin` | string | いいえ | 参照実装の口の起点。既定は `https://lbs.nayuta-inc.co.jp`。`http(s)` の絶対 URL でなければ、警告して既定に戻します |

`appOption` の中の `locationProviders`・`inoApiKey`・`inoApiOrigin` は効きません（ほかの UI の
キーと同じです）。

### 子へ流す層 A のキー

`<maplat-app>` の全キーを `<maplat-ui>` に書けます。要素はそれを子へ渡します。属性と
同期するキー（19 個）: `app-id`・`app-src`・`map-id`・`transparency`・`no-rotate`・
`north-up`・`home-margin-pixels`・`always-gps-on`・`fake`・`enable-cache`・
`restore-session`・`overlay`・`debug`・`icon`・`selected-icon`・`no-center-marker`・
`center-marker-src`・`hide-outside-pois`（[地図の範囲外の POI](#地図の範囲外の-poi)）と、
Pro 専用の `display-mode`。プロパティのみのキー（12 個）:
`setting`・`restore`・`restoreExtensionKeys`・`googleApiKey`・`mapboxToken`・
`maplibregl`・`mapboxgl`・`uiHooks`・`appOption`・`poiTemplate`・`poiStyle`・
`iconTemplate`。意味・既定値・起動時の規則は
[`maplat-app.ja.md`](https://github.com/code4history/MaplatCore/blob/master/docs/api/maplat-app.ja.md#属性とプロパティ)
のとおりです。

`app-src`・`app-id` は読み込む設定ファイルを決めます。[`<maplat-app>` の文書の信頼の境界の注意](https://github.com/code4history/MaplatCore/blob/master/docs/api/maplat-app.ja.md#属性と同期するキー)を読んでください。

流し方の規則:

- **近い方が勝つ。** 子が自分で持つキーには層 B は触れません。子が持たないキーだけを
  流します。「子が持つか」は、属性と同期するキーは子の**属性**で、プロパティのみのキーは
  子の**プロパティ**（`undefined` でない）で判定します。状態のキー（`map-id`・
  `transparency`・`display-mode`）は子が自分の属性へ書き戻すので、「子が持つか」は最初に
  繋いだ時点で決めます。
- 属性で表せるキーは**属性**で、プロパティのみのキーは**プロパティ**で渡します（子の
  「プロパティ ＞ 属性」の優先順位を崩さないため）。
- 層 B が流したキーは覚えます: あとで `<maplat-ui>` 側の値を変えると新しい値を流し
  直し、外す（または `null` を代入する）と子からも外します。
- **書き戻しの反映。** 子が状態のキーを書き戻したとき（`map-id` は地図が替わるたび、
  `transparency` は描画 1 回につき 1 回、`display-mode` は Core-Pro）、層 B がそのキーを
  流していて**かつ `<maplat-ui>` 自身がその属性を持っている**ときだけ、要素は新しい値を
  自分の属性へ写します（`ui.mapId` が今の値のままになるように）。`<maplat-ui>` に書かれて
  いない状態のキーは写しません（要素は属性を足しません）。子が自分で持つキーも写しません
  — `ui.app` から読んでください。
- 層 A の起動時だけ効くキーは**子**が固定します: 起動後に `<maplat-ui>` に書くと値は
  渡り、子が 1 回警告して無視し、`ui.app.appId` は起動時の値のままです。
- 子へ渡す `restoreExtensionKeys` にはいつも `"showBorder"` が入ります（`restore-session`
  が枠線の状態を `localStorage` から戻せるように）。
- 流したキーは、流した相手の子に結び付きます。子を探すのは要素が繋がったときだけです
  （[使い方](#使い方) を参照）。要素を付け直して別の子に繋いだときは、その子へ流します。

設定ファイルを読むのは**子の 1 回だけ**です。要素は子の `appData` から `appName`
（題名と文書の題名）・`lang`（言語）・`splash`（`img/` の下のスプラッシュ画像）を
読みます。設定ファイルの機能系（プレゼンテーション）のキー — `tapDuration`・
`tapUIVanish`・`controls`・`noRotate`・`northUp`・`homeMarginPixels` など — は
**読みません**。`<maplat-ui>` か子の属性・プロパティで与えてください。設定ファイルに
そうしたキーが残っていると、子（MaplatCore）がキーごとに 1 回、機能系の設定として
無視する旨の警告を出します。設定ファイルから読み続けるのは旧クラスの経路だけで、
廃止の警告が出ます。

### 要素の起動時だけ効くキー

要素が起動時に固定するのは 5 つのキーです: `stateUrl`・`pwaManifest`・`pwaWorker`・
`pwaScope`・`appEnvelope`。要素が起動した（最初に繋がった）後でこれらを変えると
（属性でもプロパティでも）**警告して無視**します。警告はキーごとに 1 回です:

```
<maplat-ui>: attribute "state-url" is fixed at startup and cannot be changed after the UI has started; the change was ignored.
```

プロパティは起動時の値を返し続けます。登録した Service Worker は取り消しません。
変えたいときは要素を置き直してください。

`restore` の層 B の拡張キー（`showBorder`・`openedMarker`）も起動時にだけ読み、起動後に
代入すると同じように警告します。`appOption` を固定するのは子で、警告も子が出します。

## 操作ボタンと画面

要素が何をいつ出すか。各項目は `::part()` です（名前は括弧の中）。主な部品は
[移行ガイド](migration-ui-shadow-dom.ja.md) にあります。

| 項目 | 出す条件 | すること |
|---|---|---|
| 地図の題名（`map-title`） | `ready` の後 | 今の地図の `officialTitle`・`title`・`label` を今の言語で |
| 地図の切り替えスライダー（`map-slider` の `data-kind="base"`・`"overlay"`、`map-slide` など） | `ready` の後に中身が入る | 左: 背景の地図、右: 古地図・重ねる地図（`listMaps()` の順）。カードを選ぶと `changeMap()`。今の地図は `map-slide-selected`。`overlay="false"` でもスライダーは隠れない |
| ズーム（`zoom`・`zoom-in`・`zoom-out`） | 常時。タッチ端末では隠す | `zoomBy(±1)` |
| ホーム（`home`） | 常時 | `goHome()` |
| コンパス（`compass`） | 常時 | `compass-action` に従い `resetDirection()` か `resetRotation()`。針は実世界の方位を指す。押しても変わらない状態では薄く出す |
| GPS（`gps`） | 常時 | `handleGPS()`（切り替え。`always-gps-on` なら常に開始）。GPS が切れている間は薄く出す |
| 透過度のスライダー（`slider`） | `ready` の後、子の `overlay` が `false` のとき以外。背景の地図の表示中は使えない | `setTransparency()`（スライダーの値 100 が不透明） |
| 地図情報（`info`）＋画面（`map-info-modal`） | ボタンは `ready` の後 | メタデータ（`map-meta`）・ライセンス・表示中の地図の帰属表記（`map-meta-attributions`。[表示中の地図の帰属表記](#表示中の地図の帰属表記)）・IIIF の書誌の表（`map-meta-iiif`。[IIIF の書誌](#iiif-の書誌)）と、3 つがそろったときのタイルキャッシュの欄（`map-cache`）: 子が `supports("tile-cache")`・子の `enable-cache` が真・今の地図で `getMapCacheEnable()` が真（IIIF Image API のサービスから画像を配信する地図では偽なので、欄は出ない）。一括ダウンロードのボタン（`cache-fetch`）は、取得している間「ダウンロード停止」になる。取得中とみなすのは、子の `fetchAllMapTileCacheAsync()` に渡した callback に終わりの通知（`finish`・`stop`・`canceled`）が届くか、呼び出しが失敗（reject）するまで。呼び出しが解決する時期（取得を始めた時点か、終わった時点か）は問わない。解決の後に通知が 30 秒届かなければ取得中の表示をやめ、その後に `proceed` が届けば取得中の表示に戻す |
| 枠線（`border`） | `ready` の後、`enable-border` かつ `supports("envelopes")` | `setShowBorder()`。`setEnvelopes()` で各地図の範囲を描く（`listMaps()` の順に 25 色）。塗るのは、重ねる地図のスライダーの正面（中央）に来ている地図の範囲だけ（背景の地図を見ているときも、古地図を見ているときも同じ。地図を切り替えると正面は今の地図に合い、スライダーを送ると塗りも正面の地図へ移る） |
| マーカー非表示（`hide-marker`） | `ready` の後、`enable-hide-marker` | `setHideMarker()` |
| マーカー一覧（`marker-list`）＋画面（`marker-list-modal`） | `enable-marker-list` かつ地図に POI がある | POI のレイヤ（`marker-list-layer`）と POI（`marker-list-poi`）を並べる。レイヤの切り替えは `showPoiLayer`・`hidePoiLayer`。2 段のアコーディオンで、レイヤの名前を押すとそのレイヤの POI の一覧が開き（ほかのレイヤは閉じる）、POI の行を押すと一覧の中でその POI の下に本文（`marker-list-poi-content`）が開く。本文は POI の吹き出しと同じ描き方で、共有のボタンは出さない。開くとその POI のマーカーを選び（`selectMarker`）、もう一度押すと閉じて選択を外す（`unselectMarker`）。同じレイヤのほかの POI の本文は閉じる。一覧を閉じると、レイヤも本文もすべて閉じて選択を外す。地図に表記の文字があるときは、ボタンと画面の名前が「マーカーと文字の一覧」（無いときは「マーカー一覧表示」）になり、表記のレイヤには「地図の文字」の札が付き、名前の無いマーカーのレイヤは「マーカー」と並ぶ。説明の無い文字の行は開く本文が無いので、押すと一覧を閉じて地図をその場所へ動かす。マーカーを非表示にしている間は、「マーカーを非表示にしています［マーカーを表示する］」を出す。POI の吹き出し（`poi-modal`）は開かず、状態 URL の `om:` にも書かない |
| 検索（`search`）＋パネル（`search-panel`） | `ready` の後、`enable-search`（未指定なら、検索・経路の提供元があるとき） | 地図に載っているマーカーを、名前・住所・説明から探す（端末の中だけ。[マーカーの検索](#マーカーの検索)）。提供元があれば、場所も探す（[場所の検索](#場所の検索検索経路の提供元)）。ボタンは左上の列のホームの下。パネルはモーダルではなく、地図と一覧を見比べられる |
| 地図メモ（`memo`）＋一覧（`memo-modal`）＋編集（`memo-edit-modal`） | `ready` の後、`enable-memo` | 利用者が地図の上に置くメモ（[地図メモ](#地図メモ)）。ボタンは右下の列の一番上 |
| 共有（`share`）＋画面（`share-modal`） | `ready` の後、`enable-share` | [共有](#共有) を参照 |
| この地図について（`about`）＋画面（`about-modal`） | 設定ファイルの `about` に、本文か使えるリンクがあるとき（`description` だけでは出ない） | アプリの題（`appName`）・短い紹介文（`description`）・本文・案内のリンク。書き方と行き先の決まりは [`@maplat/core/about`](https://github.com/code4history/MaplatCore/blob/master/docs/api/maplat-app.ja.md)（Markdown の一部。HTML は文字のまま。画像はアプリと一緒に配る物だけ）。リンクは新しいタブで開く。PWA（`pwa-manifest`）では本文の画像を先に読んで残すので、一度開いたアプリは圏外でも読める（PWA でないアプリは、画面を開く時に画像を読む）。中身は `part="about-body"`。見本は `demo/element.html?app=about-sample` |
| ヘルプ（`help`）＋画面（`help-modal`） | 常時（ボタンは最初から出るが、画面が開くのは `ready` の後） | ヘルプの本文。共有・枠線・マーカー非表示・マーカー一覧・検索・地図メモの行は、対応する `enable-*` のときに出す。透過度のスライダーの行は、スライダーが出ているときだけ。表記レイヤの説明は設定ファイルに表記があるとき、地図情報のキャッシュの説明は `enable-cache` のときに出す。先頭の方に「場所を探す・行き方を調べる」（検索があるとき）と「メモを残す」（`enable-memo` のとき）の短い節を置き、長い段落は 3 行に畳んで「続きを読む」のボタン（`help-more`）で開く |
| POI の吹き出し（`poi-modal`・`poi-title`・`poi-body`・`poi-media`） | POI が 1 件の `clickMarker`・`clickMarkers`、`openMarker()` | 名前・メディア（Quyuan のスライダー〔`qy-swiper`〕）・住所・説明、または POI の `html`・`url`。`directgo` の POI は吹き出しを出さずに遷移する（`http`・`https`・相対 URL のときだけ。開けない URL なら遷移せず、下の「開けないリンクの知らせ」を出す）。`url` の iframe（`poi-iframe`。マーカー一覧の本文も同じ）は `sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-popups-to-escape-sandbox"` と `referrerpolicy="strict-origin-when-cross-origin"` を持ち、埋め込んだページはアプリのページ自体を別のページへ移せない。枠の中では `alert`・`confirm`・`prompt`・`print` のダイアログ、`<a download>` のダウンロード、pointer lock、presentation、画面の向きの固定、`requestStorageAccess`、PDF の表示が止まる。Chrome 系では `url` に PDF を直に入れても枠の中に表示されないので、PDF は `directgo`（`blank`）で新しいタブに開く。同じオリジン（相対 URL）のページには sandbox は境界にならない。`Referer` は別オリジンの埋め込み先にはオリジンだけを送る（同じオリジンへは全 URL、https から http へは送らない）。地図のマーカーを選ぶ |
| POI のメニュー（`poi-menu`・`poi-menu-item`） | POI が複数の `clickMarkers` | 重なった POI から 1 つ選ぶ |
| GPS のエラーの画面（`gps-modal`） | GPS のエラー（拒否・未取得・タイムアウト） | 題名と本文 |
| スプラッシュ（`splash`）・読み込み失敗（`load-error`） | 起動時（`lifecycle:appdata-ready`）に 1 回だけ。状態復元（状態 URL・`restore`・`restore-session` の 2 回目・準備後の付け直し）や `map-id` 指定時は出さない | `appName`・読み込み中の文・`splash` 画像を半透明の白（`rgba(255, 255, 255, .92)`）で覆って出す。失敗時は同じ位置に `load-error` を出す（詳細は下の [スプラッシュ](#スプラッシュ)） |
| 知らせ（`toast`） | `showToast()` と共有の URL を写した後 | 短い文は 1.5 秒、長い文は文字数に合わせて伸びる（最大 8 秒）。地図の枠の下の中央（コピーの知らせはボタンの近く）。ボタン（`toast-action`。例: ［元に戻す］）付きは 8 秒 |
| 範囲外の知らせ（`toast`） | `outOfMap`（`presentation-mode` のとき以外）、`gps_out` の結果、`always-gps-on` で範囲外のときの GPS ボタン（`presentation-mode` のとき以外） | 3 秒。`<maplat-ui>` の下端の中央。開いている画面は閉じず、フォーカスも動かさない。文は実際の動きを表す（標準位置に戻る・GPS を切る・範囲外であることだけ） |
| 開けないリンクの知らせ（`toast`） | POI の `directgo` が `http`・`https`・相対 URL でないとき（`javascript:`・`data:`・`blob:`・`file:` など。`blank` 指定でも同じ） | 範囲外の知らせと同じトースト（3 秒・`<maplat-ui>` の下端の中央）。文は `app.cannot_open_link`（「このリンクは開けません」）。遷移も新しいタブも吹き出しも出さない。`presentation-mode` でも出る |

操作ボタン・透過度のスライダー・題名・地図の切り替えスライダーは、自動非表示の対象です:
地図のドラッグ中は常に隠れ、`tap-ui-vanish` のときは地図のタップでも隠れます。地図が
止まってから `tap-duration` の後に戻ります。検索のボタンも同じですが、検索のパネルは
隠しません（入力の途中・結果を見ている途中に消えないようにするためです）。

### マーカーの検索

`enable-search` を付けると、左上の列に検索のボタン（`search`）が出ます。押すと検索の
パネル（`search-panel`）が開き、欄（`search-input`）にフォーカスが入ります。

```html
<maplat-ui app-id="sample" enable-search></maplat-ui>
```

- **探すもの**: 地図に載っているマーカー（`listPoiLayers()` の全レイヤ。非表示の
  レイヤも含む）の、今の言語の名前・住所・説明です。入れた語を空白で分け、全部の語が
  名前・住所・説明のどれかに含まれるマーカーを出します（全角と半角・大文字と小文字は
  区別しません）。並びは、名前に当たったもの → 住所 → 説明です。規則は
  `@maplat/ui/headless` の `searchPois` と同じです（実装は 1 つ）。当たりは 50 件までで、
  届いたときは状態の行に「50 件以上」と出します
- **送り方**: Enter か「検索」ボタン（`search-submit`）で探します。打つたびには探しません。
  IME の変換を確定する Enter では探しません。空のまま送ると、入力を促す文を出します
- **外へ送るもの**: 検索・経路の提供元を渡していなければ、ありません。検索は端末の中だけで行い、
  入れた語もマーカーの中身も、どこにも送りません（提供元を渡しているときは、入れた語が提供元へ
  送られます。マーカーの中身は送られません。[場所の検索](#場所の検索検索経路の提供元)）。状態 URL（`om:` など）・`restore-session` にも書きません。一覧の行に
  マーカーの画像は置きません（画像の取得が、当たったマーカーを画像の置き場所へ知らせる
  ことになるためです）
- **結果**: 状態の行（`search-status`。`role="status"`）に件数を、その下に一覧
  （`search-results`）を出します。1 種類で 10 件を超える分は「さらに表示」
  （`search-more`）で出します。0 件のときは、入れた語を添えて知らせます
- **行を開く**: 行（`search-result`）を押すと、その下に本文（`search-result-detail`）が
  開き、そのマーカーを選びます（`selectMarker`。地図が寄ります）。もう一度押すと閉じて
  選択を外します。本文の「マーカーの詳しい情報を開く」（`search-open-marker`）は、
  `openMarker()` と同じく POI の吹き出しを開きます。非表示のレイヤのマーカーは選んでも
  地図に出ないので、行に「非表示のレイヤ」と書きます
- **閉じる・消す**: 閉じるボタン（`search-close`）・Esc・検索のボタンでパネルを閉じても、
  結果は残ります（検索のボタンに `data-has-results` が付いて色が濃くなり、出ている結果の件数の印
  `search-count` が重なります。ボタンの `title` にも件数を書きます）。
  「検索結果を消す」（`search-clear`）は状態の行の右にあります（経路が出ている間は「検索結果と
  経路を消す」になります）
- **マーカーを隠しているとき**: マーカー非表示（`setHideMarker(true)`）の間は、結果が
  地図に見えない理由と「マーカーを表示する」（`search-show-markers`）を出します
- **地図の印**: 当たったマーカーは、地図で青い輪に囲んで見分けられるようにします（マーカー
  そのものは変えません。非表示のレイヤのマーカー・座標の無いマーカーには描きません。レイヤを隠す・出すと、輪も外れる・戻ります）。輪を
  押すと、囲んでいるマーカーの吹き出しが開きます
- **地図・言語を替えたとき**: 同じ語で、今の地図のマーカーを今の言語で探し直します
- **狭い画面**: 幅 600px 未満と、縦長の画面の幅 900px までは、パネルは下から出る板になります
  （高さは中身に合わせ、枠の 45% まで）。横長の画面では左上の板のままで、幅は
  `min(340px, calc(50% - 90px))` までです。場所を選ぶと、地図はその場所を、パネルに隠れていない
  範囲の中央へ寄せます（パネルの実寸から決めます）。板が開いている間は、地図の帰属表記の箱を
  板の上へ上げます（`--maplat-attribution-bottom`）。開いている間は、重なる下の部品（地図の切り替えスライダー・透過度の
  スライダー・左下と右下の列）を隠します。画面キーボードなどで見える範囲が狭まると、
  板はその上へ上がります（`visualViewport`）。板が出る動きは
  `prefers-reduced-motion: reduce` で止めます
- 広い画面でパネルが地図の題名と重なる間は、題名を隠します
- **指で使う端末**（`pointer: coarse`）: パネルの押せる物は、どれも 44px 以上です。開いた行の
  ボタンは横に並べ、8px 空けます（`search-detail-actions`）。枠が低いとき（高さ 480px 以下の
  埋め込み・横向きのスマートフォン）は、一覧の行が少なくとも 2 行見えるよう、パネルの中の余白を
  詰めます
- **地図メモ**: `enable-memo` のときは、同じ語で地図メモの題・本文も探します（端末の中だけで探し、
  外へは何も送りません）。結果は「地図メモ」の種類に出ます。行を押すとその場所へ地図が移り、
  メモの印を選びます。「メモを開く」（`search-open-memo`）で、メモの編集の画面が開きます
- **結果が多いとき**: 地図の印が 20 を超えたら、当たったマーカーを囲む輪を小さくし、提供元の
  結果のピンを薄くします（選んだ印は薄くしません）

検索は、当たったマーカーを輪の印で囲むために、予約の POI のレイヤ（id は
`maplat-ui-search`）を地図に足します（結果を消すとレイヤも消えます）。マーカー一覧と
マーカーの検索は、このレイヤを対象にしません。層 A の `poi_number` は、この印も数えます。

### 場所の検索（検索・経路の提供元）

検索・経路の提供元（location provider。`@maplat/ui/headless` の
[`MaplatLocationProvider`](maplat-ui-headless.ja.md#検索経路の提供元location-provider)）を
渡すと、同じ検索の欄で、住所・店舗・施設などの場所も探せます。提供元は「経緯度を受けて
経緯度を返す関数の束」で、自分の位置情報 API をこの型で差し込めます。地図の帰属表記を
申告する「地図の提供元」とは別のものです。

```javascript
const ui = document.querySelector('maplat-ui');
// 自分の位置情報 API（id と search だけあれば動く）
ui.locationProviders = [
  {
    id: 'my-geocoder',
    async search(query, context) {
      // query: { text, near?: [経度, 緯度], view?: [西, 南, 東, 北] }・context: { signal, lang }
      return { results: [{ name: '見本駅', group: 'landmark', lnglat: [139.53, 36.25] }] };
    }
  }
];
// 同梱の、位置検索の提供元の参照実装（鍵があるときだけ足される）
ui.inoApiKey = '<公開用の鍵>';
```

- **登録**: `locationProviders`（配列）・`inoApiKey`・`inoApiOrigin` は**プロパティのみ**です
  （属性にはなりません）。起動後に替えるとすぐ効き、出ている検索の結果は消えます。
  `inoApiKey` があるときだけ、要素が同梱の参照実装（`@maplat/ui/headless` の
  `createInoProvider`）を作り、`locationProviders` の**後ろ**に足します。`id` の形が違う・
  重なる提供元は、1 回警告して読み飛ばします（先に書かれた方が残ります）
- **欄を出す条件**: `enable-search` が未指定なら、提供元が 1 つ以上あるときに検索を出します。
  真なら常に出し（提供元が無ければマーカーだけを検索）、偽なら出しません。`search` を持つ
  提供元があるとき、ボタンと欄の文言は「場所を検索」になります
- **送り方**: 提供元を呼ぶのも、Enter か「検索」ボタンのときだけです。打つたび・IME の変換を
  確定する Enter では呼びません。前の検索は取り消します
- **結果**: まず「この地図のマーカー」の当たりをすぐ出し、提供元の答えを届いた順に、種類ごと
  （住所 → 著名な場所 → 店舗・施設 → 提供元が名付けた種類 → そのほか）に足します。状態の行に
  合計の件数を 1 行で書きます（種類ごとの件数は、一覧の見出しにあります）。`best` の結果があれば、地図の中心をそこへ寄せます（ズームは
  変えません）。行には「最有力」と、今の地図の範囲の外なら「地図の範囲外」の印を付けます
- **詳しい情報**: 行を押すと、補足・営業時間・電話・ウェブサイト・その結果の帰属表記が下に開き、
  地図の印を選びます（地図が寄ります）。値の無い項目は出しません。提供元の値は信頼しません:
  名前・補足は文字として入れ、ウェブサイトは `http(s)` の絶対 URL のときだけ新しいタブのリンクに、
  電話は数字と記号だけのときだけ `tel:` のリンクにし、帰属表記は狭い許可表で洗います
- **地図の印**: 結果は、予約のレイヤ（`maplat-ui-search`）に、接頭辞つきの id
  （`maplat-ui-search-<連番>`）の POI として足します（青い印。当たったマーカーを囲む輪は
  `maplat-ui-search-hit-<連番>`）。座標の変換と、古地図の範囲の外の扱いは層 A がそのまま行います
  （[地図の範囲外の POI](#地図の範囲外の-poi)。`hide-outside-pois` が真・`overlay="false"` で
  地図に描かれない結果は、行に「地図には表示されません」と書きます）。地図で結果の印を押すと、
  POI の吹き出しではなく、検索のパネルでその行が開きます（イベント `clickMarker` は、この印でも
  届きます。`namespaceID` の接頭辞で見分けてください）
- **閉じる・消す**: パネルを閉じても、結果と印は残ります。検索のボタンに、出ている結果の
  件数の印（`search-count`）が付きます。「検索結果を消す」で、一覧・印・帰属表記を消します
- **帰属表記**: 提供元の `attributions`・応答の `attributions`・出している結果の `attribution`・
  `attributions` を合わせ、同じ出どころは 1 つにまとめて（書き方だけが違うものも同じとして）、
  (1) パネルの下端（`location-attribution`。2 行で切り、切れているときだけ「すべて表示」
  〔`location-attribution-toggle`〕を出します。押すと全部を出し、もう一度押すと 2 行に戻ります）、(2) 地図の右下の帰属表記の欄
  （層 A の `setExtraAttributions`。持ち主の名前は `maplat-ui-location`）、(3) 地図情報の画面の
  帰属表記の行（見出し「検索と経路の帰属表記」）に出します。地図の帰属表記の欄に足せない層 A
  （`supports("attribution-extras")` が偽）では、(1) と (3) にだけ出し、**パネルを閉じたら
  提供元の結果を地図から消します**（帰属表記なしで地図に残さないためです）
- **最初の検索**: 検索の欄に最初にフォーカスが入ったときに、`warm` を持つ提供元を 1 回だけ
  起こします（それまで、検索のための通信は 1 回もしません）。答えを 2 秒を超えて待つと、
  「検索中…」を、`warm` を持つ提供元では「検索サービスを準備しています。最初の検索は 1 分ほど
  かかることがあります」に、持たない提供元では「検索に時間がかかっています」に替えます。
  待っている間も、マーカーの当たり・地図は使えます
- **失敗**: 理由を、パネルの結果の一覧のすぐ上（`search-errors`・`search-error`。
  `role="alert"`）に出します。地図・マーカーの検索・ほかの提供元は止めません

  | 失敗（`LocationProviderError` の `code`） | 出す文 | 次の検索 |
  |---|---|---|
  | `unauthorized`（401） | 「場所の検索は、いま使えません」（鍵の話は書かない） | その提供元はもう呼ばない |
  | `forbidden`（403） | 同じ文 | 同上 |
  | `rate-limited`（429） | 利用量の上限に達しました（`reason` があれば、1 日の上限・1 か月の上限と書き分ける） | 待ち秒数（`retryAfterSec`）を知らされたら、その間は呼ばずに残りの秒数を出す。ほかは「もう一度検索する」（`search-retry`）か次の Enter |
  | `unreachable`（オフラインなど） | 通信できません。この地図のマーカーだけを検索しました | 「もう一度検索する」か次の Enter |
  | `timeout`・`failed` | 検索できませんでした | 同上 |

  利用量の上限・失敗の文の頭には提供元の `name`（今の言語）を入れます。`name` の無い提供元
  （同梱の参照実装を含む）は「検索サービス」と書きます。鍵・サイトの失敗の詳しい理由と、提供元の
  言い分（`message`）は画面に出さず、`console.warn` にだけ出します。マーカーに当たりが無く、提供元が
  失敗しているときは、状態の行を「この地図のマーカーには見つかりませんでした: …」にします
  （失敗は一覧の上の行に出ます）。提供元が使えないのに「見つかりませんでした」とだけ書くことは
  ありません
- **外へ送るもの**:

  | 送るもの | いつ | 送らないもの |
  |---|---|---|
  | 入れた語・地図の中心・表示範囲 | Enter か「検索」ボタンで検索したとき（提供元があるとき） | 地図のマーカー（POI）の中身・設定ファイル |
  | 鍵（参照実装。ヘッダ `X-Ino-Key`） | 上の検索と、最初のフォーカスの起こし | —（鍵は URL に載せません） |

  欄は 1 つなので、**マーカーの名前を探すつもりで打った語も、提供元があれば提供元へ送られます**
  （マーカーのデータは送られません）。非公開のマーカー名を扱う公開サイトでは、提供元を渡さないか、
  `enable-search` を偽にしてください。地図の中心・表示範囲は位置の情報なので、提供元へ送ることを、
  ページの利用者向けの案内（プライバシーの記載）に入れてください。検索の語・結果は、状態 URL・
  `restore-session` に書きません
- **鍵**: `inoApiKey` は HTML を見た人に読める値です。許可するサイト（Origin）の登録と利用量の
  上限がある、公開用の鍵だけを使ってください。許可していないサイトからは 403、上限を超えると
  429 になります
- **CSP**: ページの CSP に `connect-src` があるときは、提供元の起点を足してください。拒まれると
  `unreachable`（「通信できません」）になります
- **オフライン**: 欄は出ます。マーカーの検索は働き、提供元の所には「通信できません」を出します。
  同梱の参照実装は要素の束に入っていて、動的 import も外の画像も使いません（印は `data:` URL）

### 経路（そこへの行き方）

`route` を持つ提供元があるとき、検索の結果から、そこへの経路を調べられます。

- **入口**: 開いた行の本文の先頭に「ここへの経路を調べる」（`route-open`）が出ます（提供元の結果の行と、
  経緯度の分かるマーカーの行）。`route` を持つ提供元が無ければ出しません。経路の提供元が鍵・サイトの
  失敗で止まっているときは、押せない形で出し、理由をすぐ下に書きます
- **経路の表示**: 押すと、パネルの中の一覧が経路の表示（`route`）に替わります。上に「検索結果に戻る」
  （`route-back`）と目的地の名前（`route-title`）。戻っても線は残り、一覧の上の行（`route-bar`）の
  「経路を表示」（`route-show`）で、調べ直さずに経路の表示へ戻れます
- **使う提供元**: 目的地の結果を返した提供元が `route` を持てばそれ、持たなければ（マーカーが目的地の
  ときも）`route` を持つ最初の提供元
- **並び**: 結果（所要時間と候補）を題のすぐ下に置き、出発地と手段はその後ろに置きます。
  出発地や手段を替えると、結果が見える位置まで戻します
- **出発地**（`route-origin`）: 「現在地」と「検索したときの地図の中心」
  - 「現在地」はいつでも押せます。**押すと位置の取得を始め**（ブラウザの許可の確認は、この操作で
    出ます）、「現在地を調べています…」と書き、位置が分かったら現在地から調べ直します。断られた・
    時間切れ・使えない端末のときは、理由を（モーダルでなく）経路の表示に出し、別の出発地を
    選べます。位置は、出発地として経路の提供元へ渡す以外には送りません
  - 既定は、現在地が分かっていれば現在地、そうでなければ地図の中心です。行を開くと地図が目的地へ
    寄るので、最初の「地図の中心」には、**検索を送ったときの中心**を使います。その後に「地図の中心」
    を選び直したときは、選んだ時点の中心です（地図がまだ目的地の上にあるだけのときは、最初の中心の
    ままです。出発地と目的地が同じ点にならないようにするためです）
  - 地図を動かした後は「いまの地図の中心で調べ直す」（`route-recenter`）を出します（勝手には
    調べ直しません）
- **手段**（`route-mode`）: 「徒歩」（既定）と「バス・電車」。使う提供元の `routeModes` にあるものだけを
  出し、1 つしか無ければ切り替えを出しません。切り替えるたびに調べ直します（前の呼び出しは取り消し）
- **結果**:
  - まとめ（`route-summary`）: 「徒歩 12 分 · 0.9 km」「バス・電車 34 分 · 10:05 発 → 10:39 着」
    （値の無いものは書きません）
  - 候補が複数あるとき（乗り換えの案と、乗り物を使わない直行の案）は、候補の一覧
    （`route-options`・`route-option`。最大 6 件）から選びます。最初の 1 件を選んだ状態で出し、
    地図に描くのは選んだ 1 件です
  - 区間の一覧（`route-legs`）: 色の印・手段・路線の名前・乗る所と降りる所・分
  - 道順の文（`steps`）があれば、閉じた `details`「道順を表示」（`route-steps`）
  - 経路が無ければ「経路が見つかりませんでした」（手段の切り替えは残ります）
- **地図の線**: 選んだ経路の区間ごとに、層 A の `addLine` で線を足します（id は
  `maplat-ui-route-<連番>`。様式は `@maplat/ui/headless` の `routeLegStroke`）。線の下には白い縁
  （`ROUTE_CASING_STROKE`。幅 9px。id は `maplat-ui-routecase-<連番>`）を敷き、古地図・明るい地図・
  航空写真の上でも線が埋もれないようにします。経路が届いたら、出発地・目的地・線の全体を、パネルに
  隠れていない範囲へ収めます（候補や手段を替えたときも収め直します。ただし、その間に利用者が
  自分で地図を動かしていたら、動かしません）。出発地は、目的地のピンと形の違う、小さな点のある丸の
  印で描きます。座標は `[経度, 緯度]` の
  まま渡し、今の地図の座標への変換と、地図を切り替えた後の描き直しは層 A が行います。消すのは
  自分が足した線だけです（`removeLine`。ページが自分で足した線には触れません）

  | 区間 | 色 | 線 |
  |---|---|---|
  | 徒歩 | `#1a5fd0` | 点線 |
  | バス | `#b3005f` | 実線 |
  | 電車 | `#1c8f4a` | 実線 |
  | そのほか | `#7a4fc9` | 実線 |

  提供元が区間に `color`（`#rrggbb`）を返したら、その色を使います（徒歩は色によらず点線）
- **古地図の範囲の外へ出る経路**: 線は、前面の地図の変換を範囲の外へ延ばした位置に描かれます（描画は
  失敗しません）。範囲の中では地図に合いますが、外へ離れるほど、背面のベースマップの道からずれます
  （範囲の外の結果の印はベースマップの側に立つので、線の端と印が離れることがあります）。出発地か
  目的地が今の地図の範囲の外のときは、経路の表示にその旨を書きます（`route-outside-note`）。
  ベースマップを前面にすると、線は道に合います
- **片付け**: 「経路を消す」（`route-clear`）で線を消して一覧に戻ります。「検索結果を消す」は線も
  消します。新しい検索を送っても経路は残ります（目的地が一覧から消えたら、目的地の印を残します）。
  パネルを閉じても線は残り、検索のボタンの色で示します。地図の帰属表記の欄に足せない層 A では、
  **パネルを閉じたら線も消します**
- **帰属表記**: 経路を出している間、提供元の `attributions` と経路の応答の `attributions` を、検索の
  結果の帰属表記と同じ 3 か所に足します
- **待ち・失敗**: 2 秒を超えて待つと「経路の検索に時間がかかっています」（`warm` を持つ提供元は準備中の
  文）。失敗は経路の表示の中（`route-error`。`role="alert"`）に理由を出し、「もう一度調べる」
  （`route-retry`）を添えます（鍵・サイトの失敗は「経路は、いま調べられません」だけで、鍵の話は書きません）。地図と検索は止めません
- **外へ送るもの**: 出発地（現在地か地図の中心）と目的地の経緯度・手段。**マーカーを目的地にした
  ときも、提供元へ行くのは座標だけ**です（名前・住所・説明は送りません）。現在地を出発地にすると、
  その位置が提供元へ行きます。ページの利用者向けの案内（プライバシーの記載）に入れてください

### 地図メモ

`enable-memo` を付けると、利用者が地図の上に自分のメモを置けます。既定は出しません。

```html
<maplat-ui app-id="sample" enable-memo></maplat-ui>
```

- **メモを追加する**: 地図を長押しします（指・ペンは約 0.5 秒。マウスは左ボタンを押し続けるか、
  右クリック）。押した場所に「ここにメモを追加」のメニューが開き、選ぶと編集の画面
  （`memo-edit-modal`）で題（`memo-title-input`）と本文（`memo-body-input`）を書けます。
  「メモを追加」で保存します。ドラッグ・ピンチ・短いタップは長押しにならず、今までどおり地図を動かします。
  長押しの後は、DOM の `click` と、手（指）を離した拍に `<maplat-app>` が出すマーカーの click
  （`clickMarker`・`clickMarkers`。次に押すまで（最長 2.5 秒） `<maplat-ui>` が捨てます）を地図へ渡さないので、
  メモのメニューの上にマーカーの吹き出しや選択のメニューが開くことはありません。
  押したまま 10 px を超えて動かすと、メニューは閉じます。タッチ・ペンの長押しのメニューは、項目の高さが
  44 px です（右クリックのメニューは変わりません）。
  長押しを使わないとき（キーボードだけ・長押ししにくい端末）は、メモのボタンから
  「地図の中心にメモを追加」を使います。
- **メモの中身**: 題（100 文字まで）・本文（2000 文字まで）・位置（`[経度, 緯度]`。小数 7 桁）と、
  作った時刻・直した時刻。題か本文のどちらかが要ります。1 アプリに 500 件までです。
  本文は文字として描き、HTML としては扱いません。
- **保存先**: この端末のこのブラウザの `localStorage` だけです。入れ物の名前は
  `maplat-memo:v1:<app-id>`（`app-id` が無ければ `sample`。その場合、同じオリジンの `app-id` の無いアプリ同士でメモが混ざるので、
  `app-id` を付けてください。`app-id` が無いまま `enable-memo` を付けると、コンソールに警告を 1 回出します）で、
  アプリごとにメモが分かれます。
  **メモも位置も外へは送りません**（状態 URL・`restore-session` にも書きません）。端末が保存できないとき
  （プライベートブラウズ・容量）は、そのページの中では使え、画面を閉じると消えることを画面に書きます
  （書き出しで残せます）。ほかのタブで直したメモは取り込みます。
- **地図の上**: メモは、予約の POI のレイヤ（`maplat-ui-memo`）に橙のマーカーで描きます。
  表示するときに地図へ足し、隠すときに外します。ページのマーカーとは別で、マーカー一覧・マーカーの検索には
  出ません。一覧の「地図に表示」のスイッチはメモのレイヤだけを出し入れし、ページのレイヤには触れません。
  スイッチは保存するので、読み直しても保たれます。スイッチを切っている間にメモを足すと、入れ直します。
  （「マーカーを隠す」のボタンは、地図のマーカーを全部隠すので、メモも隠れます。）
- **どの地図でも同じ場所**: 位置は経緯度で持ち、地図の座標は持ちません。`<maplat-app>` が今の地図の座標へ
  変換するので、古地図と現代の地図を切り替えても、メモは実世界の同じ場所に出ます。地図の範囲の外のメモは、
  ページのマーカーと同じ規則（`hide-outside-pois`）に従います。
- **編集・削除**: メモのマーカー（か一覧の行）を押すと編集の画面が開きます（「変更を保存」）。
  「メモを削除」は、メモの題を書いた確認を経ます。「メモをすべて削除」（「書き出し・読み込み・すべて削除」の中）は
  件数を書いた確認を経ます。1 件の削除は［元に戻す］で戻せます（一覧の「削除しました」の隣。一覧を閉じているときは
  知らせの中）。すべての削除は戻せません。編集の「地図の中心へ動かす」は、メモの位置を地図の中心にします（「変更を
  保存」で確定）。題か本文を変えていると、暗い所を押しても編集の画面は閉じず、Esc・閉じる・「キャンセル」は
  「書きかけのメモを捨てますか？」と確かめてから閉じます。保存したあとは保存した行へ、削除したあとは次の行
  （無ければ前の行、それも無ければ追加のボタン）へフォーカスが移ります。ページのマーカーと重なる場所を押したときは、
  いつもの選択のメニューにメモも並びます。
- **検索結果から**: `enable-memo` のとき、検索パネルの開いた行（検索・経路の提供元の結果、または地図のマーカーの
  当たり。マーカーは経緯度が分かるものだけ）に「メモに追加」（`part="search-add-memo"`）が出ます（本文の先頭、
  「ここへの経路を調べる」の隣）。押すと、題が結果の名前（名前が空なら住所）、本文が住所・結果の種類と、末尾に
  帰属表記ごとの「帰属表記:」の行（提供元・応答・結果の帰属表記。HTML は落とし、同じものは 1 つに）、位置が結果の
  経緯度のメモが入ります（本文が 2000 文字を超えるときは、帰属表記の行を残して説明の側を削ります）。知らせが出て、
  ボタンは押せない「メモに追加済み」になり、地図にメモの印が出ます（メモのレイヤが切ってあれば入れます）。
  同じ結果は 2 回足しません: 題と位置（小数 7 桁）が同じメモがあれば同じとみなし、知らせます。500 件に達して
  いれば足さず、上限を知らせます（ボタンは押せるまま）。`enable-memo` が無ければボタンは出ません。外へは何も
  送りません。
- **一覧**: メモのボタンで開きます。1 行に題・本文の先頭・時刻と、「編集」、「地図で見る」（メモの場所を地図の中心に
  して、非表示にしていたマーカーを戻し、一覧を閉じる）があります。メモが 10 件を超えると、題・本文で絞り込む欄が
  出ます。この端末に保存できないときは、その理由が一覧の上に残ります。マーカーを非表示にしている間は、検索のパネルと
  同じ「マーカーを非表示にしています［マーカーを表示する］」が一覧（とマーカー一覧）の上に出ます。メモを足したときも
  非表示を解きます。
- **書き出し・読み込み**: 「メモを書き出す（JSON）」は `maplat-memos-<app-id>-<日付>.json`
  （`{ "format": "maplat-memos", "version": 1, "memos": [...] }`）をダウンロードします。
  「メモを読み込む（JSON）」は、ファイルのメモをこのアプリのメモへ足します（同じ id は置き換え）。
  JSON として壊れている・メモの書き出しではない・新しい版・大きすぎる・500 件を超えるファイルは、
  **ファイルごと断り**、メモは変わりません。形の正しくない 1 件（位置が不正・空・id が不正）だけは読み飛ばし、
  件数を知らせます。
- **パーツ**: `memo`（ボタン）・`memo-modal`・`memo-title`・`memo-close`・`memo-visible`・
  `memo-visible-switch`・`memo-add-center`・`memo-status`・`memo-empty`・`memo-items`・`memo-item`・
  `memo-item-main`・`memo-item-edit`・`memo-item-show`・`memo-notice`・`memo-hidden-notice`・
  `memo-show-markers`・`memo-undo`・`memo-filter`・`memo-filter-none`・`memo-more`・`memo-to-file`・
  `memo-from-file`・`memo-clear`・`memo-edit-modal`・`memo-edit-title`・`memo-edit-close`・`memo-form`・
  `memo-title-input`・`memo-body-input`・`memo-position`・`memo-move-center`・`memo-error`・
  `memo-discard`・`memo-discard-yes`・`memo-discard-no`・`memo-save`・`memo-cancel`・`memo-delete`。
  マーカー一覧には `marker-list-hidden-notice`・`marker-list-show-markers`、知らせには `toast-action`
  （［元に戻す］のボタン）があります。メニューは共通の `poi-menu` です。
- **要素を使わないとき**: `@maplat/ui/headless` の `createMemoStore` と、この画面の裏の関数を使えます
  （[地図メモ](maplat-ui-headless.ja.md#地図メモ)）。

### 表記レイヤ

表記レイヤは、地図の作り手が地図の上に置く文字（地名の翻訳・短い説明）です。**作り手がアプリの設定
ファイルの `annotations` に書いて**、アプリと一緒に配ります。利用者が自分で足す [地図メモ](#地図メモ)
（端末の中にだけ残る）とは別のものです。POI のレイヤ（`pois`）とも別で、ピンではなく文字として描かれ、
表示を独立に切り替えられます。有効にする属性はなく、`annotations` の無いアプリは何も変わりません。設定
ファイルを読むのは `<maplat-app>` で、`<maplat-ui>` はそのアプリのデータ（知らないキーも残ります）から
`annotations` を読むだけです。

```json
{
  "annotations": [
    {
      "id": "translation",
      "name": { "ja": "地名の翻訳", "en": "Place name translations" },
      "minZoom": 15,
      "color": "#7a1f1f",
      "size": 15,
      "items": [
        { "text": { "ja": "見本城跡", "en": "Sample Castle Ruins" }, "lnglat": [139.5321, 36.2493] },
        {
          "text": { "ja": "見本神社", "en": "Sample Shrine" },
          "lnglat": [139.536, 36.251],
          "desc": { "ja": "架空の神社です。", "en": "A fictional shrine." }
        },
        { "text": { "ja": "見本\n商店街", "en": "Sample\nShopping Street" }, "lnglat": [139.53, 36.2468], "minZoom": 16 }
      ]
    },
    {
      "id": "old-map-note",
      "mapID": "tatebayashi_ojozu",
      "hide": true,
      "items": [{ "text": "古地図の上の注記", "x": 3698, "y": 1165 }]
    }
  ]
}
```

完全な見本は `public/apps/annotation-sample.json` です（確認ページを `?app=annotation-sample` で開きます）。上限の 3,000 件の見本は
`?app=annotation-sample-3000` で開きます。
地名は架空です。

- **レイヤ**（`annotations[]`）: `id`（必須。英数字・`_`・`-`、43 文字まで、重ならない）、`name`（文字列か
  `{ "<言語>": "…" }`。マーカーの一覧に出る名前。無ければアプリの言語で「地図の文字」と出る）、`items`（必須）、
  `mapID`（この地図を表示しているときだけ出す。**`x`・`y` で置く表記には必須**）、`hide: true`（最初は隠す）、
  `minZoom`・`maxZoom`（下記）、`color`（`#rgb` か `#rrggbb`。既定 `#2a2a2a`）、`size`（文字の大きさ。px で
  10〜32、既定 14）。レイヤは 20 まで、**1 レイヤ 1,000 件、全体で 3,000 件まで**。超えた分は無視し、
  コンソールに 1 回知らせます。
- **表記**（`items[]`）: `text`（必須。文字列か言語ごとの値。200 文字まで。`\n` で改行、4 行まで。1 行が
  40 文字を超えたら折り返し、全体で 8 行まで。タグを書いても文字として出ます）、位置
  （`lnglat: [経度, 緯度]` **か**、`x` と `y` の両方。`x`・`y` は POI の `x`・`y` と同じく変換せずに
  `<maplat-app>` へ渡します。レイヤの `mapID` が要ります。`0` も置けます。画像の外の位置は描かれません）、`desc`（補足の説明。文字列か言語ごと。2000
  文字まで。**POI の `desc` と同じ洗った HTML**です。`<b>`・`<a>` など許した
  タグだけが残り、`<script>`・イベントの属性・`javascript:` は働かず、改行は `<br>` になります）、表記ごとの
  `minZoom`・`maxZoom`。
- **言語**: `text`・`desc`・`name` は、アプリの多言語の値と同じ選び方（今の言語 → `en` → 最初の空でない言語。
  `pickLocalized`）です。言語（`lang` 属性）を替えると文字を描き直します。
- **拡大の範囲**: `minZoom`・`maxZoom` は視点の Web メルカトルの zoom（`mercZoom`。両端を含む）です。
  レイヤの範囲と表記の範囲の両方に入っているときだけ出します。書かなければ制限なし。判定は
  `<maplat-app>` が行うので、限界をまたぐと、`<maplat-ui>` は何もせずに文字が出し入れされます。
- **描き方**: レイヤ 1 つを、`<maplat-app>` の**文字のレイヤ**（機能名 `text-layer`。`setTextLayer`・
  `removeTextLayer`・`showTextLayer`・`hideTextLayer`・`listTextLayers`、イベント `clickText`、状態の
  キー `state.hideTextLayer`）として、予約の id `maplat-ui-annotation:<id>` で 1 回ずつ渡します。渡すのは、
  地図の準備ができたとき・言語が替わったとき・設定ファイルが差し替わったときで、視点の変化・地図の切り替えでは
  呼びません。文字は `<maplat-app>` が描きます（白い縁と薄い下地つき。地点に小さな点を付け、文字は地点の
  すぐ上）。位置の変換、`mapID` の地図を表示しているときだけ出すこと、**重なる文字の間引き（先に書いた方が
  残る。先に書いたレイヤ、その中で先に書いた表記）** も `<maplat-app>` が行います。文字のレイヤは POI では
  ないので、マーカーの数・`listPoiLayers()`・`state.hideLayer` に入りません。地図に出る文字は文字だけで HTML
  ではなく、設定ファイルは検査され、形の合わない項目は捨てられて、コンソールに 1 回ずつ知らせます
  （`[maplat-ui] annotations[0].items[2]…`）。**`text-layer` を持たない `<maplat-app>`**
  （`supports("text-layer")` が偽）では、表記は描かず、コンソールに 1 回知らせます。ほかの機能は変わりません。
- **切り替え**: レイヤはマーカーの一覧（`enable-marker-list`）に、POI のレイヤの後ろへ「地図の文字」の札
  （`part="marker-list-layer-kind"`）つきで並び、専用のスイッチを持ちます（`showTextLayer("maplat-ui-annotation:<id>")`・
  `hideTextLayer(…)` でも同じ）。POI のレイヤには触れません。隠した状態は `<maplat-app>` が覚え（言語・拡大の
  変化、地図の切り替えでも保たれます）、状態 URL に `ht:`（隠した表記レイヤの、予約の接頭辞を除いた id を
  「,」でつないだもの。例 `#!s:old1/…/ht:translation,guide`）として書かれます。`hide: true` のレイヤを
  利用者が出した状態は、状態 URL に載りません（隠した層だけが載る）。URL を開き直すと、また隠れます。
  **「マーカーを隠す」ボタンは表記を隠しません**（表記はマーカーではありません）。表記はレイヤのスイッチで
  隠してください。
- **表記を押したとき**: 押せるのは `desc` のある表記だけ（`clickable`）で、文字を題、`desc` を本文にした、
  いつもの吹き出しを開きます。表記の吹き出しには共有（コピー・X・Facebook・QR）を出しません。`desc` の無い
  表記は、押せるものとして扱われず、その点の押下は地図のクリック（`clickMap`）になります。マーカーの一覧では、
  `desc` の無い行に矢印を出さず、押すと地図をそこへ移すだけです（表記の拡大の範囲の外なら、範囲の中へ寄せます）。
- **文言**: 既定のレイヤ名と札（`annotation.layer_name`・`annotation.badge`）は 11 言語です。
- **要素を使わないとき**: `@maplat/ui/headless` の `parseAnnotations` を使えます
  （[表記レイヤ](maplat-ui-headless.ja.md#表記レイヤ)）。

### 動くマーカー

マーカーと POI のレイヤに鍵 `iconAnimation` を書くと、マーカーが動きます。描くのは `<maplat-app>`
（機能名 `icon-animation`）で、`<maplat-ui>` に属性やプロパティは要りません。アプリの設定ファイルや POI のファイルに
書いた値が、そのまま届きます。

```json
{
  "pois": {
    "event": {
      "name": "開催中の催し",
      "iconAnimation": "pulse",
      "pois": [
        { "name": "受付", "lnglat": [139.53, 36.24], "iconAnimation": { "type": "ripple", "color": "#c0392b" } },
        { "name": "本丸", "lnglat": [139.54, 36.24], "iconAnimation": { "type": "bounce", "when": "selected" } },
        { "name": "休止中", "lnglat": [139.55, 36.24], "iconAnimation": false }
      ]
    }
  }
}
```

- **動きの種類**: `"pulse"`（大きさが脈打つ）・`"ripple"`（足元から輪が広がる）・`"bounce"`（跳ねる）・`false`（動かさない）。
  マーカーに書いた値が、レイヤの値より強く効きます。
- **コマ送りの画像**: `{ "type": "sprite", "width": 40, "height": 48, "frames": 8, "fps": 10 }` と書くと、マーカーの `icon` を
  40 × 48 px のコマを横に 8 つ並べた 1 枚の画像として読み、コマを順に出します（何行かに折り返して並べた画像では
  `"columns"` に 1 行のコマの数を書きます）。大きさがコマの並べ方と合わない画像は、ふつうの 1 枚の画像として出ます。
  マーカーの一覧と、重なったマーカーの
  メニューには、1 コマ目を出します。
- **選んだときだけ動かす**: `"when": "selected"` を書くと、そのマーカーを選んでいる間だけ動きます。地図で押したときと、
  マーカーの一覧・検索の結果の行を押したときの、どちらでも動きます。
- **止まるとき**: 利用者の端末が「動きを減らす」設定のときは動きません。
- 値のすべての鍵・決まり方・形の合わない値の扱いは、MaplatCore の
  [`docs/api/maplat-app.ja.md`「動くピン」](https://github.com/code4history/MaplatCore/blob/master/docs/api/maplat-app.ja.md#動くピン機能名-icon-animation)にあります。

見本は `public/apps/animated-markers-sample.json` です（確認ページを `?app=animated-markers-sample` で開きます）。

### POI のメディアとテンプレート

POI のメディア（`media`・`image`）は Quyuan のスライダー（`<qy-swiper>`・`<qy-swiper-slide>`。part は
`poi-swiper`）で出します。要素は、初めてメディアを出すとき、または POI の `html` をサニタイズした結果に
`<qy-swiper>` があるときに `@c4h/quyuan` を読み込みます。Quyuan は同梱の Chuci の要素（`cc-swiper`・
`cc-viewer` など）を、まだ登録されていないときだけ登録します。∴ `cc-swiper` を使っていたページでも引き続き
使えます。ページが先に別の版の Chuci を登録していた場合、`qy-viewer` の中の `cc-viewer` はページの版になります。

メディアの種類（`type`）を書かないときは、`src` の拡張子から決めます（URL の `?…` と `#…` を除いた部分で見て、分からなければ `src` の末尾で見ます）。

| 拡張子など | 種類 |
|---|---|
| YouTube の URL | `youtube` |
| `mp4`・`webm` | `video` |
| `glb`・`gltf`・`obj` | `3dmodel`（`obj` の材質は `material-url` に書く。glTF は Draco・KTX2 の圧縮を読めない） |
| `splat`・`ply` | `gaussian` |
| それ以外 | `image`（パノラマは `type: "panorama"` を書く） |

POI のテンプレート（`poiTemplate`。Nunjucks の記法）でも同じスライダーを書けます。POI の `html`（part は
`poi-html`）の中に、メディアのスライダーと同じ高さと色の変数で描きます。`has-thumb` などの真偽値の属性は値なしで
書きます。サニタイズの後に残る属性は `@maplat/core` の文書（`docs/api/maplat-app.ja.md` の POI のテンプレート）を
参照してください。

```html
<qy-swiper has-thumb>
  {% for p in photos %}
  <qy-swiper-slide image-url="{{ p.src }}" image-type="image" caption="{{ p.caption }}"></qy-swiper-slide>
  {% endfor %}
</qy-swiper>
```

テンプレートは POI を開くときにも当たるので、マーカーのクリック・`openMarker()`・マーカー一覧・状態 URL のどれから開いても同じ本文になります（`@maplat/core` 1.3 以降）。

### スプラッシュ

- **出す条件・出さない条件**: 起動時に 1 回だけ、設定ファイルが届いた時点（`lifecycle:appdata-ready`）で出します（設定ファイルを待つ間は出しません）。状態 URL・`restore`・`restore-session` の 2 回目・準備完了後の付け直しによる復元時や、`<maplat-ui>` に `map-id` 属性を書いた起動では出しません（特定の地図を埋め込むたびに毎回出さないため）。準備完了前に要素を付け外ししたときは、再接続で 1 回だけ出し直します。
- **消す条件と時間**: 「最短の表示時間」と「準備完了（`ready`）」の両方がそろったときに、150 ms の opacity フェードで消します（`prefers-reduced-motion: reduce` のときはフェードしません。タイルの読み込みは待ちません）。
  - **画像あり**: `fetchpriority="high"` で先読みし、画像の `load` を待ってから画像の箱を出して（途中で題名が跳ばないように）、画像の `load` から **1000 ms** 以上経過するのを待ちます。準備完了後に画像が未完のまま待つ上限は **3 秒**です。`error`（404 等）時は画像の箱を隠し、画像なしと同じ扱いにします。
  - **画像なし**: 準備が **300 ms** 以内に終われば出しません。300 ms を超えたときに表示し、表示から **600 ms** 以上出して消します。
- **表示とレイアウト**: 題名（`appName`・18 px 太字。空なら行ごと隠し、長い文字列も折り返して 3 行まで・`textContent`）・読み込み中の文（14 px 固定）・`splash` 画像（`alt=""`）を縦に並べます。画像は `<maplat-ui>` の枠内に `object-fit: contain` で収め、小さい画像は拡大しません。題名と文は常に同じ解決済み言語（`currentLang`）で描き、`lang` 変更や `lifecycle:appdata-ready` で両方描き直します。
- **背景の透けと色**: 背景は半透明の白 `rgba(255, 255, 255, .92)` です。白の下に準備中の地図が薄く見えるのは意図した見え方で、準備の進みを伝えます。文字色は濃い色（`#222`・`#555`）に固定しており、ページ側が白字（暗い地）でも読めます。
- **操作の抑止と読み上げ**: 準備中（`ready` が済むか失敗するまで）はホストに `aria-busy="true"` を付けます。スプラッシュの表示中は、読み込み中を live region で 1 回知らせ、背景の UI 部品と子の地図に `inert` を付けてポインター・ホイール・キーボード操作を通しません。
- **準備の失敗**: `ready` が reject したとき（設定ファイル取得の失敗を含む）はスプラッシュを消し、同じ位置に `load-error`（`load-error-message`・`role="alert"`）を出して `inert` を保ちます。
- **`splash` の値**: 設定ファイル内の `splash` は `img/` 配下の相対ファイル名に加え、`../` で `img/` の外を指すパスや `https://…` の絶対 URL も作者の設定として受け付けます。オフラインで利用する場合は同梱の画像を指してください。

### 地図の作り手が書いた HTML

POI の `desc`・地図のメタ情報・帰属表記（`attr`）・メニューの項目の `text` は、サニタイズを通してから、
`<maplat-ui>` の部品と同じ Shadow DOM に入ります。この HTML の `class` 属性からは、`<maplat-ui>` 自身の
CSS が使う class 名（`modal`・`splash` など。大文字・小文字は区別しません）を外します（部品の見た目が
作り手の HTML に当たらないようにするためです）。それ以外の class 名・要素・リンク・文字は書いたとおりに
残ります。POI の `html` は専用の Shadow DOM（part `poi-html`）に描くので、対象外です。

### 地図の範囲外の POI

古地図の範囲の外にある POI は、子が背景の地図の上に、範囲内の POI と同じアイコンで描きます
（`maplat-app.ja.md` の
[範囲外の POI](https://github.com/code4history/MaplatCore/blob/master/docs/api/maplat-app.ja.md#範囲外の-poi)）。
`<maplat-ui>` はこのための処理を持ちません。

- **範囲外のピンを押すと POI の吹き出し（`poi-modal`）が開きます**。子が同じ
  `clickMarker`・`clickMarkers` のイベントで知らせるので、範囲内の POI と同じ画面です。
- `state-url` のとき、開いた POI は URL に `om:<id>` として書かれ、その URL を開くと同じ
  吹き出しがもう一度開きます（範囲外の POI でも同じ）。
- 古地図の紙に覆われた点では、透過度にかかわらず背景のピンは押せません。

既定は「描く」です。`hide-outside-pois` で描かないようにできます。起動後にも変えられ、変えると
マーカーを描き直します。渡し方は 4 つあり、どれも子の同じ値に入ります:

| 渡し方 | 書き方 |
|---|---|
| 属性 | `<maplat-ui hide-outside-pois>`（ほかの層 A のキーと同じく子へ渡す） |
| プロパティ | `ui.hideOutsidePois = true` |
| `appOption` プロパティ | 要素が起動する前に `ui.appOption = { hideOutsidePois: true }`（起動時だけ効く） |
| `MaplatUi` クラス | `MaplatUi.createObject({ appid: "…", hideOutsidePois: true })`（起動時だけ効く。option は `appOption` の一部として子へ渡る。起動後に変えるときは要素の `hideOutsidePois` を使う） |

### 表示中の地図の帰属表記

地図情報の画面には、そのとき表示している地図（背景の地図〔ベースマップ〕・その上の重ね地図・前面が
古地図のときの背面の地図）の帰属表記を、**切らずに全文**で出します。地図の右下の出典の箱のように 2 行で
切ることはしません。地図ごとに見出し（今の言語の題名）と本文を並べ、並びもあの箱の上から下と同じです。
この行は `::part(map-meta-attributions)`（メタデータの表のセルの `part="map-meta-attributions"`）です。

本文の出どころは 2 つ: 地図のデータに書かれた `attr`（古地図の「地図画像帰属」の行と同じ文）と、提供元が
実行時に申告する表示義務のある帰属表記です。提供元の申告は子の `<maplat-app>` 要素から取ります
（`app.providerAttributions`。地図ごとの組で、Google Map Tiles API の著作権表示や TileJSON の
`attribution` など）。値が変わると要素の `attributionChanged` イベントが出て、画面を開いたままでも帰属表記の
セルだけを更新します。変わっていない文を描き直すことはなく、出典のリンクのフォーカスは差し替えの後も
同じリンクに戻ります（同じリンクが無ければ画面の中に留まります）。どちらも無い地図は見出しごと出さず、
表示中の地図に帰属表記が一つも無ければ行ごと出しません（「記載なし」のような文言で埋めません）。

### IIIF の書誌

地図データの `iiif` 節に書誌の写し（MaplatEditor が IIIF Presentation の Manifest から写したもの）
がある地図では、地図情報の画面の最後に、その書誌を表として出せます。表を出すのは、設定ファイルの
`sources[]` のその地図の項目で指定したときだけです:

```json
{ "mapID": "my_iiif_map", "iiifMetadata": "all" }
```

`iiifMetadata` を書かない・`"hidden"` と書く・それ以外の値を書く、のどれでも表は出ません（既定は
`"hidden"`。子が決め、`getMapMeta(mapID).iiif.display` で返します）。通常のメタデータへ写した鍵
（`title`・`attr` など）は、どちらでもいつもの行に出ます。

表（`map-meta-iiif`）の中身:

- Manifest から写した項目（`iiif-manifest`）と canvas から写した項目（`iiif-canvas`）。それぞれ
  別の見出しの下に、写した順で並べます。項目が無い群は出しません
- 写した日時が分かるときは、`copiedAt` を書かれたまま（`iiif-copied-at`）
- Manifest の URL が `http(s)` の絶対 URL のときは、Manifest へのリンク（`iiif-manifest-link`。
  新しいタブで開く）

項目名は文字として入れます。値は `@maplat/core/common` の IIIF 向けのサニタイズ
（`sanitizeIiifHtml`）を通してから HTML として入れます。`<br>` やリンクなどの簡単な書式は残り、
画像・スクリプト・イベントの属性は除かれます。Viewer は Manifest を取りに行きません。表に出るのは
地図データに写した値だけです。

## 状態（読み取り専用プロパティ）

- `ready: Promise<void>`
  - ビューアの準備ができたときに解決します（[使い方](#使い方) を参照）。子の `ready` が
    reject すると reject します。要素を付け直すと（そのとき子を探し直します）、新しい
    Promise になります。
- `implementation: "ui" | "ui-pro"`
  - 実装の名前（このパッケージは `"ui"`）。
- `version: string`
  - 実装の版（`@maplat/ui` の版。`MAPLAT_UI_VERSION`）。
- `app: MaplatAppElement | null`
  - 使っている子の `<maplat-app>`（公開面だけ）。子を見つける・作る前は `null`。
- `currentLang: string`
  - 解決した言語（[言語](#言語) を参照）。

## メソッド（`MAPLAT_UI_METHODS`）

公開メソッドは 8 つです。`ready` より前は、`setShowBorder`・`setHideMarker`・
`openMarker` は何もせず、`mapsAt` は `[]` に解決し、`translateText`・`t`・
`getShareUrl`・`showToast` は動きます。

- `translateText(fragment?: Localized): string | undefined`
  - 多言語の文字列（`"text"` または `{ ja: "…", en: "…" }`）から `currentLang` の値を
    選びます: 今の言語 → `en` → 最初の空でない言語。`null`・`undefined` は `undefined`。
    （旧 `MaplatUi.translate`。`HTMLElement.translate` と衝突しないよう改名しました。）
- `t(key: string, option?: object): string`
  - UI の文言をキー（`"control.zoom_in"`・`"html.share_title"` など）で、今の言語で
    返します。`option` で `{{name}}` を差し込みます。知らないキーはキーをそのまま返し
    ます。言語ファイルを読み終えるまでは、内蔵の辞書（`ja`・`en`）が答えます。
- `setShowBorder(flag: boolean): void`
  - 地図の範囲の表示を切り替えます（子の `setEnvelopes()`。`supports("envelopes")` の
    無い子では何も描きません）。状態には拡張キー `showBorder` として載ります
    （`updateState`・`restore-session`・状態 URL の `sb:` に乗ります）。
- `setHideMarker(flag: boolean): void`
  - 子の `hideAllMarkers()`・`showAllMarkers()` を呼びます（子の状態の `hideMarker` が
    真実で、状態 URL の `hm:` もそれに従います）。
- `openMarker(id: string): void`
  - マーカー `id` の POI の吹き出しを開きます（子の `getMarker(id)`）。知らない id では
    何もしません。（旧 `handleMarkerActionById`。）
- `mapsAt(point: LngLat, threshold = 10): Promise<string[]>`
  - `point`（`{ longitude, latitude }`）を含む範囲を持つ地図の mapID を、範囲の狭い順に
    返します。今の地図は外し、範囲の面積が画面の面積の `threshold` 倍以上ある地図も
    外します（画面の 4 隅を経緯度に直せないときは空）。子の `getViewExtent()` と
    `getMapEnvelope()` から求めます。（旧 `xyToMapIDs(xy, threshold)`。旧は地図座標を
    取りました。）
- `getShareUrl(type: "app" | "view"): string`
  - `"app"`: クエリとハッシュを落とした `location.href`。`"view"`: 今の URL
    （`state-url` のときは、今の状態を書いてから読みます）。
- `showToast(message: string, target?: HTMLElement): void`
  - Shadow DOM の中に `message` を 1.5 秒出します。`target` を渡すとその中央、無ければ
    下の中央です。

ここに載っていない要素クラスのメンバーは内部用です（旧 `MaplatUi` の互換層が使います）。
予告なく変わることがあります。

MaplatCore-Pro と組んだときは、ページは `ui.app` を通して子の Pro 専用のメソッドを呼べます
（例: `ui.app.setDisplayMode(…)`）。先に `ui.app.supports("display-mode")` で確かめてください
（MaplatCore の要素には無いメソッドです）。

## イベント（`MAPLAT_UI_EVENTS`）

| イベント | `detail` | いつ |
|---|---|---|
| `uiReady` | `{}` | `ready` の解決と同時（`bubbles: true`・`composed: false`） |
| 層 A の全イベント（`mapChanged`・`changeViewpoint`・`clickMarker`・`lifecycle:*` など） | [`maplat-app.ja.md`](https://github.com/code4history/MaplatCore/blob/master/docs/api/maplat-app.ja.md#イベントmaplat_app_eventselement_own_events) の「イベント」のとおり | 子が出し、`<maplat-ui>` を**泡立って通ります**（要素は出し直しません）。`<maplat-ui>` か `ui.app` で聞いてください |

要素が公開のイベントとして出すのはこれだけです。

## 見た目の変え方（`::part()` と CSS 変数）

部品は Shadow DOM の中にあるので、ページのセレクタは届きません。
`maplat-ui::part(name)` と CSS 変数で当ててください。旧の class 名からの対応・部品の
一覧・CSS 変数は [移行ガイド](migration-ui-shadow-dom.ja.md) にあります（主な部品だけです）。
`part` 名の正本は `src/element/maplat-ui.ts`・`src/element/slider.ts`・
`src/element/search.ts`・`src/element/search-places.ts`・`src/element/search-route.ts`（`search-*`・`location-attribution`・`route-*`）・`src/element/memo.ts`（`memo-*`）・
`src/element/share.ts`（`qr-code`）・`src/element/poi-html.ts`（`poi-html`・`poi-iframe`）
です。CSS 変数は
`--maplat-poi-media-theme-color`・`--maplat-poi-media-navigation-color`（POI のメディアの
スワイパーの色。既定 `#007aff`）と `--maplat-envelope-color`（枠線の表示中、地図の
切り替えのカードの点線の既定色。範囲を持つカードには、要素が地図ごとの色を必ず付けて
それが勝つので、今の版ではページで指定した値は見えません。移行ガイドを参照）と
`--maplat-ui-control-gap`（操作ボタンの列（左上・左下・右下）の、隣り合うボタンの
間隔。既定 `7px`。タッチ端末も同じ値）です。要素の高さが 420px 以下のときは、右下と左下の列を 2 列に折り返し、
ボタンどうしやコンパスと重ならないようにします。右下の列が 2 列になるときは、要素が子の地図の
`--maplat-attribution-right`・`--maplat-attribution-max-width` を設定して、帰属表記をボタンの左へずらします。
子の地図は `maplat-ui > maplat-app` で当てられます（中は層 A の DOM です）。

```css
maplat-ui { width: 100%; height: 100vh; --maplat-poi-media-theme-color: #a00; }
maplat-ui::part(zoom), maplat-ui::part(home), maplat-ui::part(gps) { background: rgba(0, 0, 0, 0.75); }
maplat-ui::part(map-slide-selected) { outline: 2px solid #a00; }

/* スプラッシュを暗い地にする例 */
maplat-ui::part(splash) { background: rgba(17, 17, 17, 0.92); }
maplat-ui::part(splash-title) { color: #f5f5f5; }
maplat-ui::part(splash-loading) { color: #ccc; }
```

## 言語

UI の文言は 11 言語あります: `de`・`en`・`es`・`fr`・`id`・`ja`・`ko`・`th`・`vi`・
`zh`・`zh-TW`。言語はこの順に解決します（`currentLang`）:

```
<maplat-ui> の lang 属性  ＞  appOption.lang  ＞  設定ファイルの lang  ＞  ブラウザの言語  ＞  "en"
```

要素は**自分の** `lang` 属性だけを見ます。`<html lang>` などの祖先は継ぎません。
`lang` は層 B のキーで、子へは渡しません（子は設定ファイルの `lang` のままです）。
`currentLang` はその値の `zh-hk`・`zh-hant` を `zh-TW` に寄せたものです。言語**ファイル**
は大文字小文字を無視して探し、知らない地域は基底の言語（`en-US` → `en`）、知らない言語は
`en` に落とします。

言語ファイルは初めて要るときに言語ごとに動的 `import()` します（1 言語 1 チャンク）。
読み終えるまでは内蔵の `ja`・`en` の文言を出し、読み込みに失敗した言語は警告して英語に
落とします。起動後に `lang` を変えると、文言・題名・開いている画面・開いている吹き出しを
新しい言語で描き直します。

## 共有・状態 URL・PWA

### 共有

`enable-share` のとき、共有のボタンはアプリの URL（`getShareUrl("app")`）— クリップボード
へのコピー・X・Facebook・QR コード（`share-qr-app`）— と、`state-url` のときに
今の表示の URL（`getShareUrl("view")`・`share-qr-view`）の画面を開きます。
`enable-share` かつ `state-url` のときは、POI の吹き出しにも今の表示の URL の QR コード
（`poi-share`・`poi-qr`）を出します（開いている POI を含みます）。QR の符号化の
ライブラリは初めて要るときに読みます。今の表示の URL の見出しの下に、共有されるのは地図の種類と表示している場所
だけであることと、含まれないもの（検索の結果・経路〔経路の検索が使えるときだけ〕・地図メモ）の注意書き
（`share-note`）を出します。設定で使えない機能の名前は出さず、どれも使えなければ注意書きも出しません。

### 状態 URL

`state-url` のとき、要素はビューアの状態を `location.hash` に、旧 UI と同じ書式で
保ちます。片方で作った URL をもう片方で開け、Core・Core-Pro と UI のどの組み合わせでも
同じように動きます:

```
#!s:<mapID>/b:<backgroundID>/t:<transparency>/x:<x>/y:<y>/z:<zoom>/r:<rotation>/sb:1/hm:1/hl:<hidden layers>/ht:<hidden annotation layers>/om:<opened POI>
```

- 起動時に URL の状態を読み、子の `restore` として渡します。URL の状態は、要素に与えた
  `restore`・`map-id`・`transparency` より**強い**です。その結果の地図と透過度を要素の
  属性へ写すのは、`<maplat-ui>` に書かれていたキーだけです。子が `restore` を自分で
  持つ、または子の作成が先に始まっていたときは、`ready` の後に `changeMap()` で当て
  ます。
- `hashchange`（戻る・進む・URL の書き換え）で、ビューアをその状態へ移します。
- URL は、地図の切り替え・状態の変化・移動の終わり・枠線の切り替え・POI の開閉のたびに
  `history.replaceState` で書き直します（履歴は増やしません）。
- 地図・背景地図・隠した層・開いた POI の ID は `encodeURIComponent` で書きます（POI の ID の
  `#` は `%23`。英数字・`_`・`-`・`.` だけの ID はそのまま）。読むときは `%` を解くので、`%` で
  書いていない前の版の URL も読めます。
- URL の `om:` の POI が `directgo` を持つときは、遷移せず、吹き出しも開きません（URL を開いた
  だけで遷移させないため）。`openMarker()` と `restore` の `openedMarker` は今までどおり遷移します。

### PWA

`pwa-manifest` のとき、要素は起動時に（要素につき 1 回。文書の link と登録は二重に
しません）:

- `<head>` に `<link rel="manifest" href="…">` を、無ければ足します
  （`pwa-manifest=""`・`"true"` → `./pwa/${appId}_manifest.json`。`appId` は子の
  `app-id`、無ければ `appOption.appid`、それも無ければ `"sample"`）;
- Service Worker `pwa-worker`（既定 `./service-worker.js`）を scope `pwa-scope`（既定
  `./`）で登録します。旧 UI と同じ worker ファイル（タイルキャッシュの受け口を含む）な
  ので、`<maplat-app enable-cache>` との関係は変わりません（`enable-cache` だけでは
  何も登録しません。同じ worker・scope は二重に登録しません）。失敗は
  `Failed to register service worker: …` と記録し、ビューアは止めません;
- manifest の `icons` から `<link rel="apple-touch-icon">` を、無ければ足します。

3 つの URL は `http(s)` か相対 URL でなければならず、そうでなければ警告して PWA を
有効にしません。

`enable-cache`（要素か、子の `<maplat-app>` に書いたもの）も真で Service Worker が
使えるときは、登録（`navigator.serviceWorker.register` の Promise）が決着するまで、
子 `<maplat-app>` を繋ぎません（地図を作らせません）。先に地図を作ると、初めて開いた
ページでタイルキャッシュが効かないことがあるためです。登録が失敗しても、5 秒たっても
決着しなくても、そのまま地図の読み込みへ進みます。`enable-cache` が無いとき・Service
Worker が使えない環境・`pwa-worker="false"` では待ちません。

## `MaplatUi` クラスとの関係

1.x の `@maplat/ui` は、旧 `MaplatUi` クラスと要素の両方を出します。**クラスは
`<maplat-ui>` の上の互換層**です: 画面を描く経路は 1 つで、クラスは外形
（`new MaplatUi(option)`・`createObject`・`waitReady`・メソッドとフィールド・
`uiHooks`・`ui.core`）を保ちます。要素と違う点は 2 つです:

- クラスは **Core の `<maplat-app>` の上でだけ**動きます（`ui.core` は Core の
  `MaplatApp`）。Core-Pro は要素の API だけを出すので、Core-Pro のページは
  `<maplat-ui>` を直接使います。
- クラスは設定ファイルの機能系のキー（`tapDuration`・`tapUIVanish`・`noRotate`・
  `northUp` など）を、廃止の警告を出しながら読み続けます。要素は読みません。

クラスは廃止で、**次のメジャー版（2.0）で閉じます**。残るのは要素の API だけです。

| `MaplatUi` クラス | `<maplat-ui>` |
|---|---|
| `MaplatUi.createObject({ appid, div, enableShare, … })`・`new MaplatUi(option)` | `<maplat-ui app-id="…" enable-share>` ＋ 属性・プロパティ。`await ui.ready` |
| `ui.waitReady` | `ui.ready` |
| `appOption.div` | 要素そのもの |
| `ui.core`（`MaplatApp`） | `ui.app`（`<maplat-app>` 要素。公開面だけ） |
| `appOption` の UI のキー（`enableShare`・`tapUIVanish`・`stateUrl`・`pwaManifest` など） | [層 B の表](#層-b-のキー属性と同期) の属性（`tapUIVanish` → `tap-ui-vanish`） |
| `appOption.hideOutsidePois`（起動時だけ） | `hide-outside-pois` 属性か `hideOutsidePois` プロパティ（起動後にも変えられる） |
| `ui.translate(fragment)` | `ui.translateText(fragment)`（クラスは `translate` のまま） |
| `ui.t`・`setShowBorder`・`setHideMarker`・`getShareUrl`・`showToast` | 同じ名前 |
| `ui.handleMarkerActionById(id)` | `ui.openMarker(id)` |
| `ui.xyToMapIDs(xy, threshold)`（地図座標） | `ui.mapsAt({ longitude, latitude }, threshold)` |
| `ui.updateUrl()` | `state-url` で自動（`getShareUrl("view")` も書きます） |
| `ui.remove()` | 要素を文書から外す |
| `ui.addEventListener(type, fn)`（`{ type, detail }`） | `<maplat-ui>` の DOM の `addEventListener`（層 A のイベントが泡立って通ります） |
| `ui.sliderNew`・`ui.contextMenu`・`ui.baseSwiper` / `overlaySwiper`・`ui.i18n`・`showContextMenu`・`modalSetting` など | 要素には無い（内部） |
| 設定ファイルの機能系のキー: 読み、廃止の警告を出す | 読まない |
