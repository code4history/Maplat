# Changelog

このプロジェクトの主な変更を記録します。版数は [Semantic Versioning](https://semver.org/) に従います。

## [Unreleased]

### Added
- `@maplat/ui/headless`（Issue #350）: DOM にも `<maplat-ui>` の内部状態にも依存しない純粋なロジックを、公開の入口として切り出した。状態 URL（`parseStateHash`・`buildStatePath`・`LAYER_B_RESTORE_KEYS`）、共有の URL（`shareUrlOf`・`twitterShareUrl`・`facebookShareUrl`・`lineShareUrl`、`<maplat-app>` の状態からの組み立て `buildAppStatePath`・`buildShareUrl`。独自の UI が持つ `showBorder`・`openedMarker` を上書きする値として、`currentMapId`・`viewpoint`・`hideMarker` を予備の値として渡せる）、バイト数の整形（`encBytes`。負の値は 0 に丸める）、多言語の文字列の選択（`normalizeLang`・`pickLocalized`。`matchBase` で基底言語にも当てられる。既定は今と同じ完全一致）、コピー（`copyText`）、QR の SVG の組み立て（`buildQrSvg`。`Document` を引数で受ける）、ライセンスのアイコン（`LICENSE_ICONS`・`LICENSE_WITHOUT_ICON`・`licenseIconUrl`・`licenseFallback`。PNG 12 枚は data URL）。依存は `@maplat/core/common` の型だけ。`<maplat-ui>` 自身もこれらの関数を使う（実装は 1 つ）。`<maplat-ui>` の挙動は変えない（副作用 import での登録・状態 URL の優先順・`state-url` 無しの `getShareUrl("view")` を試験で固定した）
- `@maplat/ui/headless` (Issue #350): the pure logic that depends on neither the DOM nor `<maplat-ui>`'s internal state is now published as a public entry. State URLs (`parseStateHash`, `buildStatePath`, `LAYER_B_RESTORE_KEYS`), share URLs (`shareUrlOf`, `twitterShareUrl`, `facebookShareUrl`, `lineShareUrl`, and `buildAppStatePath` / `buildShareUrl`, which build from the `<maplat-app>` state and take `showBorder` / `openedMarker` held by your own UI as overrides and `currentMapId` / `viewpoint` / `hideMarker` as fallbacks), byte formatting (`encBytes`; negative values round to 0), localized string selection (`normalizeLang`, `pickLocalized`; `matchBase` also matches the base language, and the default stays the exact match), clipboard copy (`copyText`), QR SVG assembly (`buildQrSvg`, taking a `Document`), and license icons (`LICENSE_ICONS`, `LICENSE_WITHOUT_ICON`, `licenseIconUrl`, `licenseFallback`; the 12 PNGs are data URLs). Its only dependency is the `@maplat/core/common` types. `<maplat-ui>` itself calls these functions (one implementation). The element's behaviour is unchanged (side-effect import registration, state URL priority, and `getShareUrl("view")` without `state-url` are fixed in tests)
- `@maplat/ui/headless` に、検索・経路の提供元（location provider）の一式を足した。画面（`<maplat-ui>`）はまだ変えていない。**型**: `MaplatLocationProvider`（`id` だけ必須。`search`・`route`・`reverse`・`warm`・`routeModes`・`attributions`・`timeoutMs`・`name` は任意）と、問い合わせ・応答の型。座標は `[経度, 緯度]`（`LocationLngLat`）に統一した。提供元は経緯度だけを扱い、地図の座標・DOM を知らない。**失敗**: `LocationProviderError`（`code` は `unauthorized`・`forbidden`・`rate-limited`・`unreachable`・`timeout`・`failed`。`rate-limited` は待ち秒数 `retryAfterSec` と内訳 `reason`（`daily-limit`・`monthly-limit`）を持てる）と、`instanceof` に頼らない見分け `isLocationProviderError`・`isLocationAbortError`。**セッション**: `createLocationSession(providers, options?)`。起こし（`warm`）は提供元ごとに 1 回で、結果を提供元の id → `"ready"`・`"warming"` の `Map` で返す。`search`・`route`・`reverse` は前の同じ種類の呼び出しを取り消す。時間切れ（提供元の `timeoutMs`。無ければ 30 秒）と取り消しはセッションが決める。1 つの提供元の失敗でほかを止めない。401・403 を返した提供元は以後呼ばない（`disabled`）。`navigator.onLine === false` のときは呼ばずに `unreachable`。**マーカーの端末内検索**: `searchPois(layers, text, lang)`。名前・住所・説明を NFKC と小文字にそろえ、全部の語が含まれる POI を返す（名前 → 住所 → 説明の順・上限 50 件）。通信の口を持たない純関数で、外へは何も送らない（ソースの検査・目印の文字列・通信の口の差し替えで試験に固定した）。**位置検索の提供元の参照実装**: `createInoProvider({ apiKey, origin?, fetch? })`。鍵をヘッダ `X-Ino-Key` で渡し、検索・徒歩の経路・乗り換えの経路・逆ジオコーディング・起こしの口を呼ぶ。失敗の本文 `{ error, reason }` を失敗の種類へ写す。鍵はページを見た人に読めるので、許可するサイトと利用量の上限がある公開用の鍵だけを渡す。**表示用の関数**: `groupSearchResults`・`collectAttributions`・`viewBounds`・`routeLegStroke`・`LOCATION_GROUP_IDS`。どれも作る・読み込むだけでは通信しない。依存は今までどおり `@maplat/core/common` の型だけで、素の Node でも読み込める
- `@maplat/ui/headless` now has the location provider set (search and routes). The UI (`<maplat-ui>`) is not changed yet. **Types**: `MaplatLocationProvider` (only `id` is required; `search`, `route`, `reverse`, `warm`, `routeModes`, `attributions`, `timeoutMs` and `name` are optional) and the query / response types. Coordinates are always `[longitude, latitude]` (`LocationLngLat`). A provider deals in longitude/latitude only and knows nothing about map coordinates or the DOM. **Failures**: `LocationProviderError` (`code` is `unauthorized`, `forbidden`, `rate-limited`, `unreachable`, `timeout` or `failed`; `rate-limited` can carry the wait `retryAfterSec` and the kind `reason`, `daily-limit` / `monthly-limit`), plus `isLocationProviderError` / `isLocationAbortError`, which do not rely on `instanceof`. **Session**: `createLocationSession(providers, options?)`. `warm` runs once per provider and returns a `Map` of provider id → `"ready"` / `"warming"`. `search`, `route` and `reverse` cancel the previous call of the same kind. The session decides timeouts (the provider's `timeoutMs`, 30 s by default) and cancellations. One provider's failure does not stop the others. A provider that returns 401 / 403 is not called again (`disabled`). When `navigator.onLine === false`, providers are not called and the result is `unreachable`. **On-device marker search**: `searchPois(layers, text, lang)` normalizes names, addresses and descriptions to NFKC and lower case and returns the POIs that contain every word (name → address → description, at most 50). It is a pure function with no network access and sends nothing anywhere (fixed in tests by a source check, canary strings, and replaced network entry points). **Reference location provider**: `createInoProvider({ apiKey, origin?, fetch? })` sends the key in the `X-Ino-Key` header and calls the search, walking route, transit route, reverse geocoding and warm endpoints, mapping the failure body `{ error, reason }` to the failure kinds. The key is readable by anyone who views the page, so pass only a publishable key with registered allowed sites and a usage limit. **Display helpers**: `groupSearchResults`, `collectAttributions`, `viewBounds`, `routeLegStroke`, `LOCATION_GROUP_IDS`. Nothing talks to the network on creation or import. The only dependency is still the `@maplat/core/common` types, and the entry still loads in plain Node
- `<maplat-ui>` に、地図に載っているマーカーの検索を足した。属性 `enable-search`（プロパティ `enableSearch`）を付けると、左上の列（ホームの下）に検索のボタン（`part="search"`）が出て、押すと検索のパネル（`part="search-panel"`）が開く。パネルはモーダルではなく、広い画面ではボタンの右隣に重なる板、幅 600px 未満では下から出る板になる（開いている間は、重なる下の部品を隠す。画面キーボードで見える範囲が狭まると、板はその上へ上がる）。探すのはマーカーの名前・住所・説明で、規則は `@maplat/ui/headless` の `searchPois` と同じ（実装は 1 つ）。Enter か「検索」ボタンでだけ探し、打つたびには探さない。IME の変換を確定する Enter では探さない。**検索は端末の中だけで行い、入れた語もマーカーの中身も外へ送らない**（状態 URL・`restore-session` にも書かない。一覧の行にマーカーの画像を置かない）。行を押すとその下に本文が開いてマーカーを選び（地図が寄る）、「マーカーの詳しい情報を開く」で POI の吹き出しを開く。パネルを閉じても結果は残り、「検索結果を消す」で消す。マーカーを隠している間は、結果が地図に見えない理由と「マーカーを表示する」を出す。ヘルプに検索の行を足した。文言は 11 言語。`enable-search` は `@maplat/core/common` の `MAPLAT_UI_ATTRIBUTES` に同時に足した（この版の `@maplat/ui` は、`enable-search` を持つ `@maplat/core` が要る）
- `<maplat-ui>` can now search the markers on the map. With the `enable-search` attribute (`enableSearch` property), a search button (`part="search"`) appears in the top-left column (below Home) and opens the search panel (`part="search-panel"`). The panel is not a modal dialog: on wide screens it overlays the map right next to the button, and below 600px it becomes a bottom sheet (the parts it would overlap are hidden while it is open, and the sheet moves up when an on-screen keyboard narrows the visible area). It searches the name, address and description of markers with the same rule as `searchPois` in `@maplat/ui/headless` (one implementation). A search runs only on Enter or the Search button, never while typing, and not on the Enter that confirms an IME composition. **The search runs on the device only: neither the term nor any marker data leaves it** (nothing is written to the state URL or `restore-session`, and result rows carry no marker image). Pressing a row opens its content below it and selects the marker (the map moves to it); "Open marker details" opens the POI popup. Results stay after the panel is closed and are removed with "Clear search results". While markers are hidden, the panel says why the results are not visible and offers "Show markers". The help screen has a row for search. Texts come in 11 languages. `enable-search` was added to `MAPLAT_UI_ATTRIBUTES` of `@maplat/core/common` at the same time (this `@maplat/ui` needs an `@maplat/core` that has `enable-search`).
### Changed
- POI の `url` を出す iframe（吹き出しとマーカー一覧の本文）に `sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-popups-to-escape-sandbox"` と `referrerpolicy="strict-origin-when-cross-origin"` を付けた。埋め込んだページは、表示・スクリプト・フォーム・別タブで開くリンクは使えるが、アプリのページ自体（最上位）を別のページへ移すことはできなくなる。あわせて、枠の中では次のものが止まる: `alert`・`confirm`・`prompt`・`print` のダイアログ、`<a download>` のダウンロード、pointer lock、presentation、画面の向きの固定、`requestStorageAccess`、PDF の表示。Chrome 系では POI の `url` に PDF を直に入れても枠の中に表示されない。PDF は `directgo`（`blank`）で新しいタブに開く。埋め込み先に送る `Referer` は、ページの referrer の方針にかかわらず、別オリジンの埋め込み先にはオリジンだけになる（同じオリジンへは全 URL、https から http へは送らない）。Wikipedia・YouTube・OpenStreetMap・Google マップの埋め込みと一般のページで、表示と別タブのリンクが変わらないことを確かめた。埋め込んだページから最上位を移す動き（`target="_top"` のリンクなど）に頼っていた POI は、`directgo` を使う
- 状態 URL（`state-url`）を開いたとき、`om:` の POI が `directgo` を持っていても遷移しなくなった（吹き出しも開かない）。`<maplat-ui>` は `directgo` の POI を `om:` に書かないので、要素が書いた URL の復元は変わらない。`openMarker()`（旧 API の `handleMarkerActionById()`）と `restore` プロパティの `openedMarker` は今までどおり遷移する
- 状態 URL に書く地図・背景地図・隠した層・開いた POI の ID を、`encodeURIComponent` で書くようにした。`/`・`?`・`#` などを含む ID も読み直すと同じ ID に戻る。英数字・`_`・`-`・`.` だけの ID は書き方が変わらない。POI の ID の `#` は `%23` になる（例: `om:main%23p1`）。前の版が書いた URL（`om:main#p1`）も今までどおり読める

### Removed
- デモ（Pages）に出ていた、タイル作成ツールが出した古い見本の HTML 2 本（`public/tiles/morioka_ndl_affine/googlemaps.html`・`openlayers.html`）を消した。アプリもデモも使っていない。npm の配布物には元から入っていない。Pages に出る `public/` の HTML も、`index.html` と同じく第三者の配布物に `integrity` を求める試験の対象にした

### Fixed
- `<maplat-ui>` が Service Worker の登録（`pwa-manifest`）の完了を待たずに地図の読み込みを進めていたのを直した。`enable-cache`（要素か、子の `<maplat-app>` に書いたもの）が真で Service Worker が使えるときは、`navigator.serviceWorker.register` の Promise が決着するまで子 `<maplat-app>` を繋がない（地図を作らせない）。`enable-cache` が無いとき・Service Worker が使えない環境・`pwa-manifest` が無いときは待たない。登録が失敗しても、5 秒たっても決着しなくても、例外で止めず今までどおり進む。待ちの間に要素が外された・DOM 内で移動されたときも、子を二重に作らない。背景: Core は最初の地図の登録の前に Service Worker の制御を最大 3 秒待つが、登録がまだ見えないときは待たない（タイルキャッシュ無効）ため、register() の完了を待たないと遅い端末で初回のタイルキャッシュが効かなくなることがあった（code4history/MaplatCore#187）。e2e（Chromium・再試行なし）で、登録の実体を止めて競合を強制し、登録が解決するまで子を繋がないこと・初回からキャッシュが効くことと、待ちが働かない形では効かなくなること（陽性対照）を確かめた
- `<maplat-ui>` used to go on loading maps without waiting for the Service Worker registration (`pwa-manifest`) to finish. When `enable-cache` is on (on the element, or written on the child `<maplat-app>`) and Service Workers are available, it now does not connect the child `<maplat-app>` (no map is created) until the `navigator.serviceWorker.register` promise settles. It does not wait when `enable-cache` is off, Service Workers are unavailable, or there is no `pwa-manifest`. A registration that fails, or has not settled after 5 seconds, does not throw and the element goes on as before. Detaching or moving the element during the wait does not create a second child. Background: MaplatCore waits up to 3 seconds for the Service Worker to take control before the first map registration, but does not wait when the registration is not visible yet (tile cache stays off), so on slow devices a first visit could end up with no tile cache (code4history/MaplatCore#187). An e2e (Chromium, no retries) forces the race by holding back the actual registration and confirms that the child is not connected until the registration settles, that the cache works on the first visit, and that it does not when the wait is defeated (positive control)

## [1.3.0] - 2026-12-07

1.3.0-rc.2 と同じ内容の正式版です（版番号と、内部依存の指定を RC から正式版（^1.1.2・^1.2.0・^1.3.0）へ戻したことだけが違います）。変更点は 1.3.0-rc.2 までの各項を参照してください。

## [1.3.0-rc.2] - 2026-12-02

### Fixed
- スプラッシュ画面の挙動・表示・操作抑止を見直し、不具合をまとめて修正した。起動時に `ready` が失敗したときはスプラッシュを消して同じ位置に失敗の文（`::part(load-error)`・`::part(load-error-message)`、`role="alert"`。設定ファイル取得の失敗時も同様）を表示し、表示中は背景 UI と地図に `inert` を付けて操作を通さず、`aria-busy="true"` と live region・画像 `alt=""` を整えた。画像ありは `fetchpriority="high"` 付きで `load` 後に箱を出して（題名飛び防止、準備完了後最大 3 秒待機）1000 ms 以上表示、`error` 時は箱を隠して画像なし扱いにし、画像なし時は 300 ms 以内に準備が終われば出さず出した場合は 600 ms 以上表示して 150 ms フェード（`prefers-reduced-motion: reduce` では無効）で消すようにした。画像を枠内に `object-fit: contain` で収め（`60vh` 制限を廃止）、文字色（`#222`・`#555`）と読み込み文の大きさ（14 px）を固定して白字・大文字のページでも読めるようにし、長い題名は 3 行折り返し（`overflow-wrap: anywhere`）・空なら非表示・`lang` 変更と `appdata-ready` で題名と文を同じ言語に揃えて描き直すようにした。互換層の `splashPromise` もスプラッシュが消えたとき（出さないときはすぐ）に解決するように直した
- マーカー一覧の 2 段目のアコーディオンを 1.2.0 と同じ動きに戻した。POI の行を押すと、一覧の中でその POI の下に本文が開く（1.3.0-rc.1 は一覧を閉じて POI の吹き出しを開いていた）。本文は POI の吹き出しと同じ描き方（同じ関数）で、共有のボタンは出さない。開くとその POI のマーカーを選び、もう一度押すと閉じて選択を外す。同じレイヤーのほかの POI の本文は閉じ、一覧を閉じるとレイヤーも本文もすべて閉じて選択を外す。本文には `::part(marker-list-poi-content)` を付けた
- マーカー一覧の POI の行にも、レイヤーの行と同じ「>」の印を置いた（1.2.0 と同じ）。その POI の本文を開いている間は下向きになる
- 枠線（`enable-border`）の塗りが、古地図を見ている間は今の地図に固定され、重ねる地図のスライダーを送っても移らなかったのを直した。1.2.0 と同じく、背景の地図を見ているときも古地図を見ているときも、重ねる地図のスライダーの正面（中央）の地図の範囲だけを塗る
- デモ（`index.html`）の起動の指定から `presentationMode: true` を外した。この指定では地図の範囲外の知らせ（トースト）が出ないため、デモで確かめられなかった。ライブラリの動きは変えていない（`presentation-mode` が真のとき範囲外の知らせを出さないのは今までどおり）
- 地図情報の「一括ダウンロード」を押しても、ボタンが「ダウンロード停止」に替わらず、取得中の表示にもならず、取得を止められなかったのを直した（1.3.0-rc.1。`@maplat/core` の `fetchAllMapTileCacheAsync()` は取得を始めた時点で解決し、進み具合と終わりは後から通知するのに、解決した時点で取得中の表示をやめていた）。1.2.0 と同じく、終わりの通知（`finish`・`stop`・`canceled`）か呼び出しの失敗が来るまで、「ダウンロード停止」と進み具合を出す。取得が終わってから解決する `<maplat-app>` の実装でも同じに動く。解決の後に通知が 30 秒届かないときは取得中の表示をやめ（取得を始められずに何も通知しない実装でも、取得中のまま固まらない）、後から進み具合が届けば取得中の表示に戻す。ほかの地図を取得している間に今の地図の「一括ダウンロード」を押しても、走っている取得は止めない（1.2.0 と同じ）
- 初めて開いたページで、Service Worker がページを制御する前に地図が登録されると、地図のタイルキャッシュが無効のまま（地図情報に「一括ダウンロード」が出ない）になり、開き直すまで直らないことがあった。依存の `@maplat/core` を 1.3.0-rc.2 に上げて直した（Core が Service Worker の制御を待ってから地図を登録する）。実際のブラウザで、Service Worker の取得が遅れる場合も含めて試験で固定した

## [1.3.0-rc.1] - 2026-11-26

### Changed
- POI の `directgo` が安全でない URL（`javascript:` など）で開かなかったとき、黙って何もしないのをやめ、範囲外の知らせと同じトースト（`::part(toast)`）で「このリンクは開けません」と知らせる（文言のキーは `app.cannot_open_link`。11 言語）。遷移も吹き出しも出さないのは今までどおり。`http`・`https`・相対 URL の `directgo` は今までどおり開き、知らせは出ない
- 共有のボタンの表記を「Twitter」から「X」に替えた（ラベルと `title`）。共有先の URL は変えていない
- 11 言語の UI の文言を用語集（`docs/i18n/maplat-glossary.md`）に揃え、あわせて直訳・誤訳を直した（直した行の一覧は `docs/i18n/maplat-glossary-initial-fixes.md`）。主な例: en のホームのボタンの `title`（`control.home`）を「Go Home Position」から「Return to Home Position」に、出典の見出し（`html.reference`）を「Reference」から「Source」に、「application」を「app」に（`html.share_app_title` など）。ja の IIIF の書誌の見出し（`html.iiif_canvas`）を「canvas の書誌」から「コマの書誌」に、スライダーの「背景の地図」を「ベースマップ」に（`slider.base`）。文言のキーは変えていない。ボタンの `title` や見出しの文言で要素を選んでいるページ（旧 API の利用者を含む）は、新しい文言に合わせるか `::part()` で選ぶ形に替える
- 地図の範囲外の知らせをモーダルからトーストに替えた。`<maplat-ui>` の枠の下端の中央に 3 秒出し、細い枠でも枠の内側に収める。開いている画面は閉じず、フォーカスも動かさない。文言は実際の動きに合わせた（視点が範囲外で標準位置へ戻るときは `app.out_of_map_area`、GPS の結果が範囲外で GPS が切れるときは `app.out_of_map_desc`、`always-gps-on` の範囲外で GPS ボタンを押したときは `app.out_of_map`）。GPS のエラー（拒否・未取得・タイムアウト）は `gps-modal` のまま。`::part(gps-modal)` で範囲外の表示を作り込んでいたページは `::part(toast)` へ移す。旧 API の `modalSetting("gpsD")` は今までどおり開く。自動で戻るのに利用者への指示に読めていた中国語（zh）の `app.out_of_map_area` も直した
- 操作ボタンの間隔を、左上（ズーム・GPS・ホーム）・左下（共有・ヘルプ）・右下の列で揃えた。3 つの列は同じ flex の列と同じ CSS 変数 `--maplat-ui-control-gap`（既定 7px・タッチ端末も同じ）で積む
- ヘルプの印（ボタンのアイコン・＋−）に実物のボタンと同じ背景色を付け、透過度スライダーの印に可動部分とつまみの影を付けた。ヘルプの冒頭には、スマホの枠の中に今の地図を写し（地図がまだ描かれていなければ古地図のサムネイル）、その上に実物の部品を縮小して並べた全体の図を、その場で組み立てて出す
- UI の表示を `<maplat-ui>`（Shadow DOM open）に一本化した。旧 API `MaplatUi` は互換層として残り、`createObject`・`waitReady`・公開メソッド 19 本・公開フィールド・`uiHooks` の 7 段階・`ui.core`（Core の `MaplatApp`）の外形は変わらない。ただし互換層は Core の `<maplat-app>` の上だけで動く。旧 UI の DOM の class 名（`.ol-*`・`.swiper-*`・`.modal_*` など）は無くなり、スタイルは `::part()` と CSS 変数で当てる（スタイリングの変更。[移行ガイド](docs/api/migration-ui-shadow-dom.ja.md)）
- 旧 UI の CSS（bootstrap を含む `src/styles/ui.scss`）を入口から読まなくなった。地図（OpenLayers）の CSS は従来どおり入口が読み込む
- `ui.contextMenu`・`ui.baseSwiper`・`ui.overlaySwiper`・`ui.sliderNew`・`ui.i18n` は限定 facade になった。旧 UI が使っていた口（`extend`/`clear`/`on`・`slides`・`get`/`set("slidervalue")`・`language`/`t`/`exists`/`changeLanguage`）は動くが、実物の Swiper・i18next・OL Control ではない
- 設定ファイルの機能系キーは、旧 API の経路（`MaplatUi`）では従来どおり設定ファイルから読む。`noRotate`・`northUp`・`homeMarginPixels`・`controls`・`fakeGps`・`fakeRadius` は Core の互換モード（子の `<maplat-app>` が読む）、`tapDuration`・`tapUIVanish` は互換層が設定ファイルの中身（`appData`）から読んで `<maplat-ui>` の属性へ流す（option で与えたときは option が勝つ）。`<maplat-ui>` を直接使う場合は属性・プロパティで与える
- `ui.addEventListener(type, fn)` に層 A のイベント（`mapChanged`・`clickMarker`・`clickMap`・`lifecycle:*` など。`uiReady` を除く）が `{ type, detail }` の形で届くようになった。旧 `MaplatUi` は自分ではイベントを配っていなかった（`ui.core.addEventListener` は従来どおり）
- `ui.showContextMenu([{icon, text, callback}])` の `text` は、サニタイズを通した HTML として入る（スクリプト・イベント属性は落ちる）。`ui.lastClickPixel` が無いときは、開かない代わりに最後に地図を押した位置（それも無ければ地図の中央）に出る
- 旧 API の型が変わった: `ui.i18n` は i18next の `i18n` から限定 facade（`LegacyI18n`）に、`ui._t` は i18next の `TFunction` から `(key, option?) => string` に、`ui.sliderNew` は OL の Control（`SliderNew`）から `LegacySliderFacade` に、`ui.contextMenu` は ol-contextmenu の fork（`ContextMenu`）から `LegacyContextMenuFacade` に（どちらも旧の呼び手が使う口だけを持つ限定 facade。`instanceof` や OL の Control のメソッドは無い）。`ui._t`・`ui.i18n` への代入は警告して無視する（例外にはしない）。`ui.lang` への代入は `<maplat-ui>` の `lang` 属性へ流れる
- 旧 API のホスト（`<maplat-ui>`）は旧の地図と同じく `position: absolute; top/left/right/bottom: 0` で、いちばん近い位置指定の祖先いっぱいに広がる
- POI のメディア（スライダー）の色は `--maplat-poi-media-theme-color`・`--maplat-poi-media-navigation-color` で変える（Shadow DOM の中なので、Chuci の `--cc-slider-*` をページで指定しても効かない）
- 状態 URL の書き込みは `history.replaceState`（履歴を増やさない）。旧 UI の page.js は `pushState` だった
- `<maplat-ui>` の文字の大きさ・行の高さ・色は、書体と同じくページから継承する（旧 UI と同じ。旧は bootstrap を `.maplat` の下に閉じ込めていたので body の 14px・#333 は当たらず、操作ボタン・スライダーの容器・モーダルの本文はページの文字を継いでいた）。題名（18px・白）・地図切り替えのカード（18px）・モーダルの見出し（18px）・スプラッシュの題名（18px）・共有ボタンと地図情報のキャッシュのボタン（旧 bootstrap の `.btn` の 14px・行の高さ 1.42857）・地図情報の項目名と値の行の高さ（旧 bootstrap の `dt, dd` の 1.42857）など、旧も自分で決めていたものは従来どおり。一本化の途中の版では `:host` で 14px・#333 を決めていたため、文字の大きさを指定したページで旧と見た目がずれていた
- `package.json` に `exports` を足した（`.`・`./element`・`./dist/*`・`./src/*`）。`require("@maplat/ui")` は `default` の ES 版（`dist/maplat_ui.es.js`）に解決され、Node 20.19 / 22.12 以降の `require(esm)` とバンドラーで読める。1.1.0 では `main` の `dist/maplat_ui.umd.js` が `"type": "module"` の下で ES モジュールとして読まれ、UMD の包みが `exports` も `require("ol")` も使えずに空の名前空間を返していたが、この問題も解消した。`exports` が付いたので、`assets/` の深いパスは Node とバンドラーから読めなくなった（`./dist/*` 経由なら読める）。`src/` は `./src/*` で開いてある（MaplatEditor が `src/styles/` の SCSS を import しているため）。`dist/maplat_ui.umd.js` の名前と置き場所は変えていない（`<script>` と `main` は従来どおり）
- 地図の切り替えカードの枚数が変わる。幅 480px 以下は 1.4 枚、それより広い画面は 2 枚（今の版は 480px 以上で 1.4 枚・それ未満で 2 枚だった。Swiper の版上げで入った逆転を、v4 時代の見た目に戻した）
- `dist/maplat_ui.css` は約 494 KB から約 5 KB になった。旧 UI の bootstrap を含む大きな CSS を配るのをやめ、`<maplat-ui>` の Shadow DOM の中の CSS だけにしたため。ページが旧 UI の bootstrap の CSS（`.btn` などの class）を間借りしていた場合は、それが効かなくなる
- `::part` と CSS 変数の一覧は[移行ガイド](docs/api/migration-ui-shadow-dom.ja.md)にある
- POI のマルチメディアの表示部品を、`@c4h/chuci` の直接依存から [Quyuan](https://github.com/code4history/Quyuan)（`@c4h/quyuan`）に替えた。表示は `<qy-swiper>`／`<qy-swiper-slide>`／`<qy-viewer>`（中身は従来と同じ Chuci）になる。依存は `@c4h/chuci` が外れ `@c4h/quyuan` が入る。Chuci は Quyuan の中に同梱されているので、別に入れる必要は無い
  - メディアの部品は従来どおり、POI のメディアを最初に開くときに読み込む（初期表示の大きさは変わらない）。部品の大きさは gzip でおよそ 306 KB → 342 KB（`dist/chuci-*.js` 306,195 バイト → `dist/quyuan-*.js` 342,123 バイト）
  - 旧 API（`MaplatUi`）の利用者が自分のページで使っていた `cc-swiper` などの要素は、引き続き登録される
  - スライダーの見た目の CSS 変数（`--maplat-poi-media-theme-color`・`--maplat-poi-media-navigation-color`）は変わらない
- POI のテンプレート（`poiTemplate`）で `<qy-swiper>`・`<qy-swiper-slide>` を書くと、情報窓の中にスライダーを出せる（`@maplat/core` 1.3 の `sanitizeHtml` が残す要素と属性に限る）
- `poiTemplate`・`iconTemplate` の記法は `@maplat/core` 1.3 で Nunjucks に変わった（lodash.template の記法は評価されない）。書き換え方は `@maplat/core` の CHANGELOG の「Removed」
- POI の `desc`・地図のメタ情報・帰属表記（`attr`）・`ui.showContextMenu` の `text` の HTML では、`<maplat-ui>` 自身の CSS が使う class 名（`modal`・`splash` など）を `class` 属性から外すようにした（大文字・小文字は区別しない）。これらの HTML は `<maplat-ui>` の部品と同じ Shadow DOM に入るので、部品の見た目がそのまま当たっていた。作り手が付けたそれ以外の class・要素・リンク・文字は変えない。POI の `html`（テンプレート）は専用の Shadow DOM に描くので対象外

### Added
- POI の吹き出しの本文（html・url）の組み立てを `src/element/poi-html.ts` に集約した。`<maplat-ui>` と、実ブラウザで隔離を確かめる probe（`e2e/fixtures/poi-html-probe.ts`）が同じ関数を読む
- 地図の範囲外の POI: 古地図の範囲の外にある POI を背景の地図の上に描く（`@maplat/core` の機能。既定は描く）。範囲外のピンを押すと範囲内と同じ吹き出しが開き、`state-url` の `om:<id>` で開き直せる。`<maplat-ui hide-outside-pois>`（プロパティ `hideOutsidePois`・起動後も変えられる）で描かないようにできる。旧 API の option の型に `hideOutsidePois` を足した（起動時だけ効く）
- IIIF の書誌の表: 地図データに IIIF の書誌の写し（`iiif` 節）がある地図で、設定ファイルの `sources[]` の項目に `"iiifMetadata": "all"` と書いたときだけ、地図情報の最後に Manifest と canvas の書誌の表・写した日時・Manifest へのリンクを出す（既定は出さない）。値は `@maplat/core/common` の `sanitizeIiifHtml` を通す。Viewer は Manifest を取りに行かない。新しい `part` は `map-meta-iiif`・`iiif-manifest`・`iiif-canvas`・`iiif-copied-at`・`iiif-manifest-link`
- `<maplat-ui>` の確認ページ（`demo/element.html`）に `?app=<appID>`（開く設定ファイル）と `?cache=1`（`enable-cache`）を足した。見本の設定ファイル `apps/outside-pois-sample.json`・`apps/iiif-bibliography-sample.json` を足した

### Deprecated
- 旧 UI API（`MaplatUi` クラス。`new MaplatUi(option)`・`MaplatUi.createObject(option)`）を非推奨にした。**削除は次のメジャー（2.0）で行う。** 代わりに `<maplat-ui>`（`@maplat/ui/element`）を使う。1.x の間は外形（`createObject`・`waitReady`・公開メソッド・公開フィールド・`uiHooks`・`ui.core`）を変えずに残す（[移行ガイド](docs/api/migration-ui-shadow-dom.ja.md)）。型定義（配布物の `dist/legacy/maplat_ui_compat.d.ts`）のクラスと `createObject` には `@deprecated` と代替 API を記した。`new MaplatUi(option)`（`MaplatUi.createObject(option)` も中で `new` する）すると、**同一プロセスで 1 回だけ**（インスタンスごとではなく）英語の警告を `console.warn` で出す。`<maplat-ui>` 要素の経路は内部で `MaplatUi` を作らないため、要素だけを使うページでは警告は出ない

### Removed
- **旧 UI の実装を削除した**。画面を描く経路は `<maplat-ui>` の 1 つだけになり、旧 API `MaplatUi` は互換層（`src/legacy/`）だけを通る（二重実装の解消）。消したファイル: `src/index.legacy.ts`・`ui_init.ts`・`ui_marker.ts`・`ui_utils.ts`・`maplat_control.ts`・`contextmenu.ts`・`src/contextmenu/`（7 ファイル）・`swiper_ex.ts`・`swiper_loop.ts`・`swiper_augment.d.ts`・`pwa_init.ts`・`pointer_images.ts`・`function.ts`。旧 API の互換層と旧 UI の SCSS（`src/styles/`）は 1.x の間は残す（削除はメジャー版）
- 依存から `swiper`・`@turf/turf`・`bootstrap.native`・`i18next`・`i18next-http-backend`・`page`・`@types/page` を外した。`@c4h/weiwudi` は Service Worker のビルド（`src/service-worker/`）で使うため残す。`pnpm install` で lockfile が更新される
- 旧 UI 本体をなぞる e2e・probe を整理した。`e2e/fixtures/legacy-api-old-impl.html`（旧の実装を読む fixture）と `e2e/element/maplat-ui-legacy-side-by-side.pw.ts`（旧 UI と並べる比較）を削除し、`e2e/element/maplat-ui-baseline-compare.pw.ts` からは「旧 UI の画面をその場で開いて比べる」比較（ボタンのアイコン・タッチ端末の操作ボタンの配置）を外した（基準 JSON に比べる矩形が無いため）。P3（地図が 1 枚のスライダー）は基準 JSON の容器の矩形と比べる形に置き換えた
- 旧 UI の実装を直接 import していた単体テスト 15 ファイル（`ui_utils`・`function`・`swiper_loop`・`swiper_ex`・`contextmenu-*`・`ui_init` の配線・`ui_marker`・`pwa_init` が対象）を削除した。新しい実装に同じ働きがあるもの（`ui_utils`・`contextmenu-*`・`ui_marker`・`pwa_init`・ライセンス欄など）は互換層・`<maplat-ui>` の等価な検証へ移した。旧の Swiper のループの補正（`swiper_loop`・`swiper_ex`）と `ui_init` の配線は、新しい実装に対象が無いので移していない（地図の切り替えは `<maplat-ui>` のスライダーの単体と e2e が確かめる）
- 旧 UI の画面の HTML を文字列で組み立てる関数（`src/poi_safe.ts` の `escapeHtml`・`layerListItemHtml`・`poiListItemHtml`・`swiperThumbUrl`・`swiperSlideHtml`）を削除した（呼び手が無くなった。公開の入口からは出していない）。URL の検査（`safeWebUrl`・`safeImageUrl`）は残す
- 旧 UI の見た目の基準を採るスクリプト `e2e/legacy-baseline-capture.spec.ts` を削除した（旧 UI が無いので採れず、凍結した基準 JSON を新 UI の値で上書きしうるため。基準 JSON は残す）

### Fixed
- 地図情報の窓のキャッシュの欄で、Weiwudi の移行中に窓を開いたり地図を切り替えたりするとタイルの数と大きさが 0 で返り、削除のボタンが押せないままになることがあったのを直した。数と大きさがどちらも 0 のときは 500 ms 待って 1 回だけ読み直す（読み直しの前に窓を閉じていたら、その結果では画面を書き換えない）。本当に 0 のときは、1 回読み直した後の表示は今までと同じ
- 地図切り替えスライダーで、主スレッドが止まって遷移の開始と終わりの通知が遅れたとき（負荷の高い機械での矢印の連打など）に、保険が固定の時間で早く確定して遷移を消し、1 枚分跳んで見えることがあったのを直した。最後の保険は時間ではなく「遷移が実際に進んでいるか」（`getAnimations()` の進み具合）で判断し、進んでいるあいだは残りの時間だけ待ち直す（上限回数つき。待ち続ける経路は無い）
- 地図切り替えスライダーで、読めなかったサムネイルの記録が地図の一覧を入れ替えても残り、一時的に読めなかった画像がページを開き直すまで頭文字のままだったのを直した（一覧の入れ替えで記録を消し、同じ URL でも読み直す）
- `vite.config.js` の入れ子の UMD ビルド（`configFile: false`）に外側と同じ CSS（SCSS）の設定を渡すようにした（`silenceDeprecations` を 1 か所で持つ。ビルドの出力は変わらない）
- 共有（Twitter・Facebook）と POI の `directgo`（`blank`）の `window.open` に `noreferrer` を戻した（`noopener,noreferrer`。1.1.0 と同じ。一本化の途中で `noopener` だけになっていた）
- 旧 API の `ui.xyToMapIDs(xy)` が必ず reject していたのを直した（層 A の `sysCoord2MercAsync` の戻り値の扱いの誤り）。判定は `<maplat-ui>` の `mapsAt` に一本化した
- 旧 API の `ui.showContextMenu` のメニューが、地図の箱が画面の左上に無いページで、ホストの位置のぶん左上へずれていたのを直した
- 旧 API の `ui.sliderNew.get("slidervalue")`・`propertychange` が、利用者がスライダーを動かした値を返さなかったのを直した
- `poiTemplate` で本文を作る POI を `openMarker()`・マーカー一覧・状態 URL（`om:`）から開いたときに本文が空になっていたのを直した。`@maplat/core` 1.3 の `getMarker` がテンプレートを当てた POI を返すようになり、地図上のマーカーを押したときと同じ本文（テンプレートの `<qy-swiper>` を含む）になる。旧 API（`MaplatUi.openMarker`）も同じ
- ダイアログ（POI・マーカー一覧・共有・地図情報・GPS・ヘルプ）をキーボードを使わずに開いたとき、スクリプトによるフォーカス移動で閉じるボタンにブラウザ既定の囲いが出る場合があったのを直した。キーボードで開いたとき・操作したときは、ほかのボタンと同じ囲いを出す
- `<maplat-ui>` のモーダル（POI・マーカー一覧・共有・地図情報・GPS・ヘルプ）を閉じても、開いたボタンへフォーカスが戻らなかったのを直した。閉じるボタンでも Escape でも、開く前にフォーカスがあった要素へ戻す。開いている間は背景（地図・操作ボタンと、`<maplat-ui>` の light DOM の子）に `inert` を付けて操作できないようにし、最後のモーダルを閉じたときに外す。ページ側が前から付けていた `inert` は閉じても外さない
- `<maplat-ui>` のモーダルを開いている間に light DOM へ足された子に `inert` が付かず、背後で操作できたのを直した。開いている間は子の出し入れを見て、足された子にもほかの背景と同じ規則で `inert` を付ける。開いている間に外へ移された子は、その時点で `<maplat-ui>` が付けた `inert` を外し、閉じたときに（ページが付け直した `inert` まで）外すことはない。開いている間にページが付け直した `inert` も閉じても外さない

## [1.2.0] - 2026-11-02

1.2.0-rc.1 と同じ内容の正式版です（版番号と、内部依存の指定を RC から正式版（^1.0.2・^1.1.1・^1.2.0）へ戻したことだけが違います）。変更点は 1.2.0-rc.1 までの各項を参照してください。

### 既知の問題
- POI の `cc-swiper`（画像 2 枚以上）で、`@c4h/chuci` の既知の問題の影響を受けます。「前へ」で 1 回戻したあと `cc-viewer` で画像を送ると、閉じたときに別の画像が表示されます。Chuci の修正は次の月次リリースで入ります。

## [1.2.0-rc.1] - 2026-10-26

### Added
- `pwaWorker: false`（`null` も同じ）で Service Worker を登録しないようにした。manifest の `<link>` と apple-touch-icon は従来どおり足す。登録済みの Service Worker は解除しない（MaplatEditor#106）

### Fixed
- 地図切り替えスワイパーで、地図設定の `mapID`・`thumbnail`・`label` を無害化して表示するようにした。**地図 JSON の `label` に書いた HTML はタグとして解釈されず、文字のまま表示される。** `thumbnail` は http/https・相対 URL・`data:image/` だけを使い、それ以外は「画像なし」の絵になる
- 重なったマーカーのメニューで、POI の `icon` を CSS の文字列へ生のまま入れていたのをやめ、画像の URL として検査してから設定するようにした（#274）
- 開発用デモ（`code4history.dev/Maplat/`）が URL のクエリから受け付けるキーを `appid`・`lang` に限り、値の形を検査するようにした。以前はすべてのキーを設定に入れており、`?poiTemplate=…` で任意のスクリプトが動いた（反射型 XSS）。npm の配布物には影響しない

### Security
- PWA の `<link rel="manifest">`・`<link rel="apple-touch-icon">` を HTML 文字列ではなく DOM の組み立てで作るようにした（`pwaManifest` と manifest の `icons` の値が要素として解釈されない）

## [1.1.0] - 2026-10-05

1.1.0-rc.1 と同じ内容の正式版です。版番号と、依存 `@maplat/core`・`@c4h/weiwudi`・`@c4h/chuci` の指定を RC から正式版（`^1.1.0`・`^1.1.0`・`^1.0.1`）へ戻したことだけが違います。変更点は 1.1.0-rc.1 までの各項を参照してください。

## [1.1.0-rc.1] - 2026-09-28

### Changed
- 同梱する `@maplat/core` を 1.1.0-rc.1 へ追随。UMD 版は `@maplat/transform` 1.1 を含むため、三角形内を純アフィンで変換し変換結果が変わる。`@c4h/chuci` 1.0.1-rc.1・`@c4h/weiwudi` 1.1.0-rc.1 へ追随
- 依存関係を更新

### Fixed
- 地図切り替えスワイパーが 2〜4 枚でループしない退行を修正し、カードのクリックでそのカードが中央へ 1 枚分スライドするようにした（#259）
- `#!` 状態の復元後に地図切り替えスワイパーの位置合わせが地図と食い違う件を修正
- POI 一覧の name・icon を無害化し、url・directgo を http/https に限る。重なったマーカーのコンテキストメニューで POI の name を実体参照化する（セキュリティ修正）
- PWA の Service Worker 登録の Promise 拒否を捕捉し、未捕捉 rejection をなくす
