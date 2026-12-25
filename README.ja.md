<!-- SECTION 1: Header (logo, badges, title) -->
<p align="center">
  <img src="page_imgs/maplat.png" alt="Maplat ロゴ" width="200" />
</p>

<h1 align="center">Maplat</h1>

<p align="center">
  <a href="https://github.com/code4history/Maplat/actions/workflows/ci.yml"><img src="https://github.com/code4history/Maplat/actions/workflows/ci.yml/badge.svg" alt="CI" /></a>
  <a href="LICENSE"><img src="https://img.shields.io/npm/l/@maplat/ui" alt="License" /></a>
</p>

<!-- SECTION 2: Elevator Pitch -->
## Maplat について

Maplat は古地図 / 絵地図を歪めることなく GPS や正確な地図と連携させられるビューアです。
各地図の座標変換において非線形かつ同相な投影変換が定義可能で、元の地図画像を歪めずに
連携できるのが他のソリューションにない特徴です。
データ作成ツールは別プロジェクト [MaplatEditor](https://github.com/code4history/MaplatEditor/)
として提供しています。
本プロジェクトは国土交通省主催の 2018年ジオアクティビティコンテストにおいて、
最優秀賞・教育効果賞・来場者賞をいただきました。

Maplat は Apache License 2.0（バージョン 0.12.2 以降）のオープンソースソフトウェアです。

<!-- SECTION 3: Language switch link -->
**[英語版はこちら / Read this document in English](README.md)**

<!-- SECTION 4: Key Features -->
## 主な特徴

- 古地図 / 絵地図を歪めずに表示できるビューア（非線形かつ同相な座標変換）
- 元の地図画像を歪めずに GPS・正確な地図と連携
- OpenLayers ベースの切替可能なベースマップ（Vector Tile で Mapbox GL JS / MapLibre GL JS をオプション扱い）
- PWA 対応アプリケーションシェル（マニフェスト・Service Worker・シェア・URL 状態管理）
- ビューア UI は11言語に対応: 英語・日本語・ドイツ語・スペイン語・
  フランス語・インドネシア語・韓国語・タイ語・ベトナム語・簡体字中国語・
  繁体字中国語
- Apache 2.0（バージョン 0.12.2 以降）のオープンソース・デスクトップ向けデータ作成ツール MaplatEditor が併設

<!-- SECTION 5: Quick Start -->
## クイックスタート

<!-- release-pinned:start -->
> **現在のリリース: `1.3.0`**。このブロックは本リポジトリで唯一
> リリース版数を持つ場所です。ブロックの外はすべて 1.0 正式版を前提に
> 書かれています。
> npm: [`@maplat/ui`](https://www.npmjs.com/package/@maplat/ui)
> [![npm](https://img.shields.io/npm/v/@maplat/ui)](https://www.npmjs.com/package/@maplat/ui)

### インストール

```bash
# pnpm（推奨）
pnpm add @maplat/ui

# npm
npm install @maplat/ui
```

### 最小利用例

> **非推奨。** `MaplatUi` クラスは次のメジャー版（2.0）で閉じます。新しいコードは
> `<maplat-ui>` 要素（[Custom Element `<maplat-ui>`](#custom-element-maplat-ui)）
> を使ってください。下の例は 1.x の間は動きます。

```typescript
import { MaplatUi } from '@maplat/ui';
import '@maplat/ui/dist/maplat_ui.css'; // スタイルのインポート

const option = {
  appid: 'myMark',
  // ...
};

MaplatUi.createObject(option).then(app => {
  // アプリケーション初期化完了
});
```

### Custom Element `<maplat-ui>`

ビューアは Custom Element としても使えます。`@maplat/core/element`（地図。`<maplat-app>` を
登録します）と `@maplat/ui/element`（ビューア。タグを登録します）を一度ずつ import して
タグを書けば、要素が地図の上にビューアを重ね、メソッドとイベントは要素の上にあります。

```typescript
import 'ol/ol.css';
import '@maplat/core/element';
import '@maplat/ui/element';
```

```html
<maplat-ui app-id="morioka" enable-share></maplat-ui>
<script type="module">
  const ui = document.querySelector('maplat-ui');
  await ui.ready;
  ui.addEventListener('mapChanged', (e) => console.log(e.detail.mapID));
</script>
```

`enable-search` を付けると、地図に載っているマーカーを探す検索のパネルが出ます（端末の中だけで
探します）。検索・経路の提供元（自分の位置情報 API を `MaplatLocationProvider` の形で渡すか、
公開用の鍵で同梱の参照実装を有効にする）を渡すと、同じ欄で場所（住所・店舗・施設）も探し、
種類ごとに並べて地図に印を出します。提供元が経路（`route`）を持てば、選んだ結果への経路
（徒歩、バス・電車）を調べて、地図に線で描きます。出発地は現在地か地図の中心です。

```javascript
ui.locationProviders = [{ id: 'my-geocoder', search: async (query) => ({ results: [/* … */] }) }];
```

`enable-memo` を付けると、利用者が地図の上に自分のメモを置けます。地図を長押し（マウスはボタンを
押し続けるか、右クリック）して「ここにメモを追加」を選び、題と本文を書きます。メモはその端末の
ブラウザの中にだけ保存され（外へは送りません。`app-id` ごとに別々に持ちます）、ページのマーカーとは
別のレイヤに橙のマーカーで描かれ、表示を独立に切り替えられます。位置は経緯度で持つので、古地図でも
現代の地図でも、アプリのどの地図に切り替えても同じ場所に出ます。右下のメモのボタンから一覧を開くと、
メモの編集・地図で見る・JSON ファイルへの書き出し・読み込みができます。

```html
<maplat-ui app-id="sample" enable-memo></maplat-ui>
```

検索も有効にしていると、検索結果（検索・経路の提供元の結果、地図のマーカー）の行を開いたときに
「メモに追加」が出ます。押すと、結果の名前が題、住所と種類が本文（提供元の帰属表記は、「帰属表記:」として本文の
末尾）、結果の経緯度が位置になります。同じ結果は 2 回足さず、上限の 500 件に達していれば理由を知らせます。

地図の作り手は、地名の翻訳や短い説明などの文字を地図の上に置く **表記レイヤ** も持てます。アプリの
設定ファイルの `annotations` に書き、POI のレイヤとは別に、文字として地図に描かれます。アプリの言語に
従って文字が替わり、見える拡大の範囲を決められ、マーカーの一覧に「地図の文字」の札つきで並んで、POI の
レイヤとは独立に表示を切り替えられます（上のメモは利用者のもので端末の中にだけ残り、表記は作り手の
ものでアプリと一緒に配られます）。地図に出る文字は文字そのもので、説明（`desc`）は POI の `desc` と同じ
洗った HTML です。数は全体で 3,000 件（1 レイヤ 1,000 件）まで。文字の描き方は `<maplat-app>` の文字の
レイヤ（`text-layer`）が持ち、重なる表記は先に書いた方を残して間引きます。「マーカーを隠す」は表記を隠さず、
隠した表記は状態 URL（`ht:`）に残ります。`text-layer` の無い `<maplat-app>` では表記は描かれません。
次の地名は架空です。

```json
{
  "annotations": [
    {
      "id": "translation",
      "name": { "ja": "地名の翻訳", "en": "Place name translations" },
      "minZoom": 15,
      "color": "#7a1f1f",
      "items": [
        {
          "text": { "ja": "見本神社", "en": "Sample Shrine" },
          "lnglat": [139.536, 36.251],
          "desc": { "ja": "架空の神社です。", "en": "A fictional shrine." }
        }
      ]
    }
  ]
}
```

属性・プロパティ・メソッド・イベントと `::part()`・CSS 変数は
[`docs/api/maplat-ui-element.ja.md`](docs/api/maplat-ui-element.ja.md) を参照してください。
`MaplatUi` クラスは非推奨で、1.x の間はそのまま使え、次のメジャー版（2.0）で閉じます。

### Headless ロジック（`@maplat/ui/headless`）

ビューア自身が使う純粋なロジック（状態 URL・共有の URL・バイト数の整形・多言語の文字列の
選択・クリップボードのコピー・QR の SVG の組み立て・ライセンスのアイコン・検索と経路の
提供元の型とセッション・マーカーの端末内検索）を
`@maplat/ui/headless` として公開しています。`<maplat-ui>` を使わずに独自のビューア
（層 B）を組むときに使ってください。規則は同じで、実装も要素と共通です。

```typescript
import { parseStateHash, buildShareUrl, copyText } from '@maplat/ui/headless';
```

シグネチャの一覧は
[`docs/api/maplat-ui-headless.ja.md`](docs/api/maplat-ui-headless.ja.md) を参照してください。

### CDN（jsDelivr）

バンドルせずにブラウザで直接利用する場合は、依存関係（OpenLayers）を先に読み込む
必要があります。Maplat Core はバンドルに含まれているため、個別の読み込みは不要です。

```html
<!-- OpenLayers -->
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/ol@10/ol.min.css">
<script src="https://cdn.jsdelivr.net/npm/ol@10/dist/ol.min.js"></script>

<!-- Maplat UI -->
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@maplat/ui@1.3.0/dist/maplat_ui.css">
<script src="https://cdn.jsdelivr.net/npm/@maplat/ui@1.3.0/dist/maplat_ui.umd.js"></script>

<div id="map_div"></div>
<script>
  var appOption = {
    appid: "tm",
    // ... options
  };
  MaplatUi.createObject(appOption).then(function(app) {
    console.log("Maplat initialized");
  });
</script>
```

※ バージョン番号は適宜最新のものに置き換えてください。

### 配布物の入口と互換

`@maplat/ui` の npm tarball が 1.x で提供するもの（`npm pack` で実測し、build のたびに `scripts/verify-package-consumer.mjs` で確かめます）。

| 使い方 | 入口 | 備考 |
|---|---|---|
| `import` | `@maplat/ui`・`@maplat/ui/element`・`@maplat/ui/headless` | ESM。`dist/maplat_ui.es.js` と `dist/element/index.js` はハッシュ付きの chunk（`dist/*-<hash>.js`）を再公開する形で、chunk は tarball に入っています。tarball だけで入口が解決できます。`./headless` は素の Node で読み込めます |
| `require` | 同じ 3 つ | Node 22.12 以上（`require(esm)`）。Node 20 以前では `require` できません |
| `<script>` タグ | `dist/maplat_ui.umd.js` と `dist/maplat_ui.css` | UMD。グローバルは `MaplatUi`。先に OpenLayers（`ol`）を読み込みます。ファイル名は MaplatEditor の書き出しが使うので変えません |
| TypeScript | `moduleResolution`: `bundler`・`node16`・`nodenext` | 型は `dist/index.d.ts`・`dist/element/index.d.ts`・`dist/headless/index.d.ts` |

`main` は今も UMD、`module` は ESM を指します。束ね器と Node が読むのは `main` ではなく `exports` です。

**2.0 に回すもの（1.x では変えません）:** UMD の廃止（`<script>` 利用者は束ね器を通した `import` へ移るか、1.x に固定します）、`main` を ESM の入口にすること、自己完結の ESM 1 本（または chunk の置き場を明示した形）での公開。

### POI 仕様（`setting.pois`）

Maplat UI はアプリ/地図設定の `pois` フィールドをそのまま
`MaplatApp.createObject` へ渡します。したがって MaplatCore が受け付ける形式は
すべてそのまま利用できます。代表的な指定方法は次のとおりです。

- **URL 文字列** — `"pois/landmarks.geojson"`（初期化時に fetch されます）
- **地図内定義POI** — 設定に直接書いたインライン `FeatureCollection`
- **レイヤ参照（ラッパー）** — `{ layer: <URL|FeatureCollection>, hide?, title?,
  icon?, selectedIcon? }`。レイヤを参照しつつ、参照先のファイルを編集せずに
  このアプリでの表示属性だけを上書きします

受け付ける全形式・上書きの優先順位・未知キーの扱いは MaplatCore 側に一本化して
記載しています。MaplatCore README の
[POI specification (`setting.pois`)](https://github.com/code4history/MaplatCore#poi-specification-settingpois)
を参照してください（日本語版は同 README の言語切替リンクから辿れます）。

### ライフサイクル

- フェーズや uiHooks については [docs/ui-core-lifecycle.ja.md](docs/ui-core-lifecycle.ja.md) を参照してください。

### API リファレンス

- **API シグネチャ**（リリース依存）: [`docs/api/`](docs/api/) を参照
  （`<maplat-ui>` 要素: [docs/api/maplat-ui-element.ja.md](docs/api/maplat-ui-element.ja.md)）
- **概念解説**（リリース非依存）:
  [Wiki API-Reference](https://github.com/code4history/Maplat/wiki/API-Reference) を参照
- 旧 DOM からの移行: [docs/api/migration-ui-shadow-dom.ja.md](docs/api/migration-ui-shadow-dom.ja.md) を参照

#### 旧 UI のスタイル（`src/styles/`）

`src/styles/` の SCSS（`ui.scss`・`maplat-specific.scss`・`contextmenu.scss`）は、**旧 API `MaplatUi` の後方互換の
ためだけ**に残しています。画面は `<maplat-ui>` が Shadow DOM の中に持つ自分の CSS で描くので、これらのファイルは
見た目に効かず、パッケージのどこからも import していません。配布物の `dist/maplat_ui.css` は一本化の後は OpenLayers の
CSS だけ（約 5 KB。以前は旧 UI の CSS を含めて約 494 KB）で、旧の SCSS が利用者に届くのは、パッケージに同梱される
原稿（`package.json` の `files` の `src/`）としてだけです。削除は次のメジャー版で行います。

### 開発

#### 準備
リポジトリをクローンし、依存関係をインストールします。

```bash
git clone https://github.com/code4history/Maplat.git
cd Maplat
pnpm install
```

#### 開発サーバー
ホットリロード対応の開発サーバーを起動します。

```bash
pnpm dev
```

ブラウザで `http://localhost:5173/` にアクセスしてください。

`<maplat-ui>` 要素（Core の `<maplat-app>` の上）の確認ページは
`http://localhost:5173/demo/element.html` です。既定では `public/apps/sample.json` を開きます。
次のクエリを受け付けます（どれも起動時だけ読みます）。

- `?app=<appID>` — `public/apps/<appID>.json` を開く（`app-id` を替える。英数字・`_`・`-` だけ）。見本のアプリ:
  - [`outside-pois-sample`](public/apps/outside-pois-sample.json) — 古地図の範囲外の POI
    （`/demo/element.html?app=outside-pois-sample`）
  - [`iiif-bibliography-sample`](public/apps/iiif-bibliography-sample.json) — 地図情報の IIIF の書誌の表
    （`/demo/element.html?app=iiif-bibliography-sample`）
  - [`animated-markers-sample`](public/apps/animated-markers-sample.json) — 動くマーカー
    （`/demo/element.html?app=animated-markers-sample`）
- `?cache=1` — 地図情報のタイルのキャッシュの欄を有効にする（`enable-cache` を付ける）。キャッシュを扱える地図だけに出ます（IIIF の地図には出ません）
- `?pwa` — PWA を有効にする（`pwa-manifest` を付ける）
- `?always-gps` — `always-gps-on` を付ける

クエリは組み合わせられます（例: `/demo/element.html?app=outside-pois-sample&cache=1`）。

#### ビルド

```bash
pnpm build        # npmパッケージのビルド (dist/)
pnpm build:demo   # デモアプリのビルド (dist-demo/)
```

#### テスト

```bash
pnpm test         # テストの実行 (Vitest)
pnpm typecheck    # 型チェック (TypeScript)
pnpm lint         # リントとフォーマット (ESLint/Prettier)
```

ブラウザの e2e 試験（Playwright・headless）は `e2e/` にあります。たとえば、変換の形 A（CRS＋world file だけ）・B（CRS＋三角網、四辺形の外は world file の大域外挿）・C（CRS＋三角網、四辺形の外は扇形外挿）の地図を、従来型の V2 と比べる試験は次のとおりです。

```bash
# 初回だけ: Chromium を入れる（PLAYWRIGHT_SKIP_BROWSER_GC=1 で、共有のキャッシュにある他の版を消さない）
PLAYWRIGHT_SKIP_BROWSER_GC=1 node_modules/.bin/playwright install chromium

# headless で走らせる（CI=1）。dev サーバーは Playwright の設定が立てる
CI=1 PLAYWRIGHT_SKIP_BROWSER_GC=1 node_modules/.bin/playwright test e2e/abc-maps.spec.ts
```

`CI=1` を付けないと、`DISPLAY` のある環境ではブラウザの画面が開き（`DISPLAY` が無いときだけ headless になります）、手元のフォーカスを奪います。奪われたくないときは `CI=1` を付けてください。
<!-- release-pinned:end -->

<!-- SECTION 6: Prerequisites -->
## 動作環境

> `package.json` の `engines` フィールドから自動抽出（特定のリリースに紐づく値）。

- Node.js: v20 or v22（GitHub Actions で検証済みの LTS）
- pnpm: 12 系（必須・`package.json` が pnpm を強制。CI も 12 系に固定している）

### ブラウザ（POI のメディア）

POI のメディア（`media`・`image` と、POI テンプレートの `<qy-swiper>`）は、同梱の
Quyuan 2.0（中身は Chuci 2.0）で表示します。使う機能に応じて次が要ります。

- **WebGL 2** — パノラマ・3D モデル・Gaussian の表示と、そのサムネイルの自動生成。
- **IndexedDB** — サムネイルの無いスライドは、元メディアを fetch してサムネイルを
  自動で作り、IndexedDB に最大 50 MB 保存します。IndexedDB が使えないときは
  保存しないだけで、表示はできます。画像の `media` は本体をサムネイルに使うので、
  自動生成の対象は `thumbnail` の無い動画・YouTube・3D モデル・Gaussian・パノラマと、
  テンプレートの `thumbnail-url` の無いスライドです。自動で作らせたくないスライドには
  `thumbnail`（`thumbnail-url`）を書きます。
- **`https://i.ytimg.com`** — YouTube のスライドのサムネイルを、ここから取得します。

ページに Content Security Policy を掛けているときは、使う機能に応じて次を許可します。

- YouTube のサムネイル: `connect-src` と `img-src` に `https://i.ytimg.com`。
  再生は `frame-src` に `https://www.youtube.com` と `https://www.youtube-nocookie.com`。
- サムネイルの自動生成: `img-src` に `blob:` と `data:`、動画は `media-src` に `blob:`。
  元メディアを fetch するので、メディアの配信元を `connect-src` に入れます。
- Gaussian: `script-src` に `'wasm-unsafe-eval'`、`worker-src` に `blob:`。

詳しくは [Chuci の README](https://github.com/code4history/Chuci#content-security-policy)
を参照してください。POI テンプレート（`poiTemplate`・`iconTemplate`）を使うページでは、
MaplatCore の README にあるとおり `script-src` に `'unsafe-eval'` も要ります。

<!-- SECTION 7: Peer Dependencies -->
## Peer Dependencies

Maplat UI は以下のライブラリを peer dependency として要求します。利用者が明示的に
インストールする必要があります。

- **OpenLayers (`ol`)** — `^9.0.0 || ^10.0.0`（Maplat `@maplat/ui` と
  MaplatCore `@maplat/core` の peer dependency）

```bash
pnpm add ol
```

Vector Tile を使用する場合は、Mapbox GL JS または MapLibre GL JS も必要になる場合があります。

- `mapbox-gl`: `^2.0.0 || ^3.0.0`
- `maplibre-gl`: `^5.0.0 || ^6.0.0`

<!-- SECTION 8: Ecosystem / Related Repositories -->
## エコシステム

Maplat は [Code for History](https://github.com/code4history) が運営する
Maplat エコシステムの一部です。全容は下記エコシステム図を参照してください。

📖 **エコシステム図** — *（図は現在外部非公開の計画リポジトリにあります。
公開ビューアからは下記の姉妹リポジトリ表で代替します）*

### 姉妹リポジトリ

| リポジトリ | ライセンス | npm | 役割 |
|---|---|---|---|
| [Maplat](https://github.com/code4history/Maplat) | Apache 2.0 | `@maplat/ui` | メインビューア |
| [MaplatCore](https://github.com/code4history/MaplatCore) | Apache 2.0 | `@maplat/core` | コアライブラリ |
| [MaplatTin](https://github.com/code4history/MaplatTin) | Apache 2.0 | `@maplat/tin` | TIN 変換 |
| [MaplatTransform](https://github.com/code4history/MaplatTransform) | Apache 2.0 | `@maplat/transform` | 座標変換 |
| [MaplatEditor](https://github.com/code4history/MaplatEditor) | Apache 2.0 | — | データ作成ツール（デスクトップ） |
| [Chuci](https://github.com/code4history/Chuci) | MIT | `@c4h/chuci` | マルチメディアスワイパー/ビューア Web Components |
| [Quyuan](https://github.com/code4history/Quyuan) | MIT | `@c4h/quyuan` | GeoJSON テンプレートエンジン＋マルチメディアビューア Web Components |
| [Weiwudi](https://github.com/code4history/Weiwudi) | MIT | `@c4h/weiwudi` | タイルキャッシュ用 Service Worker |

> MaplatEditor は上記ビューアライブラリが描画する地図・POI を作成する
> データ作成ツールです。Maplat エコシステムはエンドツーエンド:
> MaplatEditor で作成し、いずれかのビューアライブラリで公開、という流れになります。

<!-- SECTION 9: Nayuta links -->
## リンク

| 対象 | リンク | 用途 |
|---|---|---|
| プロジェクト情報・機能紹介・事例 | <https://www.maplat.jp/> | 製品サイト |
| 支援企業・案件問い合わせ | <https://www.nayuta-inc.co.jp/> | コーポレートサイト（那由多社） |

> Apache ライセンスのリポジトリ（本リポジトリ）は両サイトへリンクします。
> MIT ライセンスの姉妹リポジトリ（Weiwudi / Quyuan / Chuci）へは那由多社リンクを置きません。

<!-- SECTION 10: License -->
## License

Apache License 2.0 — 詳細は [LICENSE](LICENSE) を参照。

```
Copyright 2019-2026 Kohei Otsuka, Code for History / Nayuta, Inc.

Licensed under the Apache License, Version 2.0 (the "License");
you may not use this file except in compliance with the License.
You may obtain a copy of the License at

    http://www.apache.org/licenses/LICENSE-2.0

Unless required by applicable law or agreed to in writing, software
distributed under the License is distributed on an "AS IS" BASIS,
WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
See the License for the specific language governing permissions and
limitations under the License.
```

> **特許注記**: Maplat の座標変換技術は日本国内で特許登録されています
> （Patent No. 6684776）。

> **過去のバージョン**: 0.12.2 より前のバージョンは Maplat Limited License 1.1 の
> もとで配布されていました。Apache 2.0 へのライセンス復帰はバージョン 0.12.2 以降に
> 適用されます。npmjs.com で公開されている過去のバージョンは、それぞれ元の
> 制限ライセンスの条件が維持されます。

<!-- SECTION 11: Contributors / Sponsors -->
## Contributors

This project exists thanks to all the people who contribute. <!--[[Contribute](CONTRIBUTING.md)].-->
<a href="https://github.com/code4history/Maplat/graphs/contributors"><img src="https://opencollective.com/maplat/contributors.svg?width=890&button=false" /></a>

## Sponsors

Maplat is supported by
<a href="https://www.locazing.com/" target="_blank"><img src="img/locazing.png" width="150"></a>
<a href="https://www.thedesignium.com/" target="_blank"><img src="img/logo_TheDesignium.png" width="150"></a>
<a href="https://www.browserstack.com/" target="_blank"><img src="img/browserstack-logo-600x315.png" width="150"></a>
<a href="https://zender.co.jp/" target="_blank"><img src="img/Zender_logo_y_color.png" width="150"></a>
<a href="https://www.webimpact.co.jp/" target="_blank"><img src="img/webimpact.jpg" width="150"></a>

Thank you to all our backers! 🙏 [[Become a backer](https://opencollective.com/maplat#backer)]
<a href="https://opencollective.com/maplat#backers" target="_blank"><img src="https://opencollective.com/maplat/backers.svg?width=890"></a>

Support this project by becoming a sponsor. Your logo will show up here with a link to your website. [[Become a sponsor](https://opencollective.com/maplat#sponsor)]
