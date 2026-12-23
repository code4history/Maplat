# MaplatAppOption

初期化時に渡すオプションオブジェクトの主なプロパティです。

| プロパティ         | 型                        | 説明                                                             |
| ------------------ | ------------------------- | ---------------------------------------------------------------- |
| `appid`            | `string`                  | アプリケーションID（必須に近い識別子）                           |
| `pwaManifest`      | `boolean \| string`       | PWAマニフェストの使用有無またはパス                              |
| `pwaWorker`        | `string \| false \| null` | Service Workerのパス。`false`／`null` で登録しない（注記を参照） |
| `overlay`          | `boolean`                 | オーバーレイモードの有効化                                       |
| `enableHideMarker` | `boolean`                 | マーカー非表示機能の有効化                                       |
| `enableMarkerList` | `boolean`                 | マーカー一覧UI の有効化                                          |
| `enableBorder`     | `boolean`                 | 境界線表示機能の有効化                                           |
| `stateUrl`         | `boolean`                 | URLによる状態管理の有効化                                        |
| `enableShare`      | `boolean`                 | シェア機能の有効化                                               |
| `mapboxToken`      | `string`                  | Mapbox利用時のアクセストークン                                   |
| `enableSearch`     | `boolean`                 | 検索のボタンとパネルの有効化（1.x のみ。下の注記を参照）         |
| `locationProviders` | `MaplatLocationProvider[]` | 検索・経路の提供元（1.x のみ。下の注記を参照）                  |
| `inoApiKey`        | `string`                  | 同梱の、位置検索の提供元の参照実装の鍵（1.x のみ。公開用の鍵だけ） |
| `inoApiOrigin`     | `string`                  | 参照実装の口の起点（1.x のみ。既定は `<maplat-ui>` の文書を参照） |

### 検索のキーについて（1.x のみ）

- `enableSearch`・`locationProviders`・`inoApiKey`・`inoApiOrigin` は、`<maplat-ui>` の同名のプロパティ（`enableSearch` は属性 `enable-search` と同期）へそのまま写します。動きは [`<maplat-ui>` の「マーカーの検索」「場所の検索」](maplat-ui-element.ja.md#マーカーの検索)のとおりです（実装は 1 つ）。
- `MaplatUi` クラスは 2.0 で閉じるので、この 4 つは 1.x だけの口です。`<maplat-ui>` へ移るときは、同名のプロパティ（`enableSearch` は属性でも可）を使ってください。
- `inoApiKey` はページを見た人に読める値です。許可するサイトと利用量の上限がある、公開用の鍵だけを渡してください。鍵と提供元は `<maplat-ui>` が持ち、地図（`<maplat-app>`）の `appOption` には渡しません。

### pwaWorker について

- 未指定・空文字なら `./service-worker.js` を登録する（従来どおり）。空でない文字列ならその URL を登録する。
- `false`・`null` は Service Worker を登録しない。`pwaManifest` を指定していれば manifest の `<link>` と apple-touch-icon は従来どおり足す。
- ブラウザに登録済みの Service Worker は**解除しない**。`false` へ切り替えたサイトでも、以前に訪れたブラウザには古い Service Worker が残る。
- `enableCache` は Service Worker を要する。**`pwaWorker: false` と `enableCache` を一緒に使うとタイルのキャッシュは効かない**（地図は表示される。`pwaManifest: false` で `enableCache: true` にした場合と同じ）。

## 関連

- [MaplatUi クラス](maplat-ui.ja.md) — 静的メソッド・コンストラクタ・インスタンスメソッド
