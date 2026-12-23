// <maplat-ui> の文言。旧 UI は翻訳ライブラリを使って assets/locales/<lang>/translation.json を HTTP で読んでいた。
// <maplat-ui> は翻訳ライブラリを使わず（依存の規則。spec/element-deps.spec.ts）、旧 UI の言語ファイル
// （de・en・es・fr・id・ja・ko・th・vi・zh・zh-TW の 11 言語）を言語ごとに動的 import して読む。
// 使う言語のファイルだけが読まれ、バンドルも言語ごとのチャンクに分かれる。
//
// キーの合成（旧 UI の fallbackLng: ["en"] と同じ考え方）。重ねる順は
//   内蔵の辞書 → 旧 UI の言語ファイル → 層 B の上書き（OVERRIDES）
// で、後から重ねたものが正になる。
//   - 旧 UI の言語ファイルにあるキーは、そちらの訳を使う（内蔵の辞書と食い違う場合も言語ファイルが正）。
//   - ただし <maplat-ui> で画面の作りが旧 UI と違うために意味が変わった文言（枠線の内側のクリックでの
//     切り替えは無い 等）は、層 B の上書き（OVERRIDES）が言語ファイルより後に重なって正になる
//     （旧 UI の言語ファイルは旧 UI が使うので変えない）。
//   - 内蔵の辞書（STRINGS）にあって言語ファイルに無いキー（<maplat-ui> で新しく足した文言）は、
//     ja・en は内蔵のまま、ほかの言語は OVERRIDES の訳（無ければ en の内蔵の辞書）に落とす。
//   - 言語ファイルにしか無いキー（control.zoom・app.acquiring_gps_desc 等、今の画面では使わないもの）も
//     引けるようにする（旧 UI と同じキーの集合）。
//   - 無い言語（読み込みに失敗した場合を含む）は en に落ちる。zh-hk・zh-hant は zh-TW に寄せる。
//
// 多言語の文字列の選択（normalizeLang・pickLocalized）は headless が持つ（実装は 1 つ）。
import { normalizeLang } from "../headless/lang";

type Dict = Record<string, string>;

const STRINGS: Record<string, Dict> = {
  ja: {
    // 検索のパネル（地図に載っているマーカーを端末の中で探す）。言語ファイルには無い、<maplat-ui> で足した文言
    "control.search_markers": "マーカーを検索",
    "search.placeholder_markers": "この地図のマーカーを検索",
    "search.submit": "検索",
    "search.empty_query": "検索する語を入力してください",
    "search.group_markers": "この地図のマーカー",
    "search.count": "{{label}} {{count}} 件",
    "search.count_limit":
      "{{label}} {{count}} 件以上（先頭の {{count}} 件を表示）",
    "search.no_results": "見つかりませんでした: {{query}}",
    "search.more": "さらに表示（残り {{count}} 件）",
    "search.open_marker": "マーカーの詳しい情報を開く",
    "search.clear": "検索結果を消す",
    "search.markers_hidden": "マーカーを非表示にしています",
    "search.show_markers": "マーカーを表示する",
    "search.layer_hidden": "非表示のレイヤ",
    "html.help_etc_search_markers":
      "${search.png}ボタン: この地図のマーカーを、名前・住所・説明から検索します。",
    "control.zoom_in": "拡大",
    "control.zoom_out": "縮小",
    "control.home": "ホーム位置復帰",
    "control.compass": "回転解除",
    "control.compass_north": "北を上にする",
    "control.gps": "GPS位置取得",
    "control.trans": "地図透明度変更",
    "slider.base": "ベースマップ",
    "slider.overlay": "重ねる地図",
    "slider.prev": "前の地図",
    "slider.next": "次の地図",
    "menu.poi_candidates": "スポットを選ぶ",
    "control.marker_list": "マーカー一覧表示",
    "html.marker_list_title": "マーカー一覧表示",
    "html.close": "閉じる",
    "control.share": "共有",
    "html.share_title": "共有",
    "html.share_app_title": "このアプリを共有",
    "html.share_state_title": "現在の表示場所を共有",
    "html.share_copy": "コピー",
    "html.share_qr": "QR コード",
    "app.copy_toast": "クリップボードにコピーされました",
    // 範囲外・GPS のエラー（旧 assets/locales/ja/translation.json の app.* と同じ文言）
    "app.out_of_map": "地図範囲外",
    "app.out_of_map_area": "表示位置が地図範囲外です。地図標準位置に戻します。",
    "app.out_of_map_desc":
      "GPSの取得結果が地図範囲外です。GPS機能をオフにします。",
    // POI のリンクが安全でない URL で開かなかったとき（assets/locales/ja/translation.json の app.* と同じ文言）
    "app.cannot_open_link": "このリンクは開けません",
    "app.gps_error": "位置情報を使用できません",
    "app.user_gps_deny":
      "現在位置を表示するには、webブラウザの「位置情報の使用」を許可にして、QRコードかURLをもう一度読み込んでください。",
    "app.gps_miss":
      "システムは位置取得に失敗しました。GPS衛星の電波を受けやすい場所などで再度お試しください。",
    "app.gps_timeout":
      "位置取得処理がタイムアウトしました。GPS衛星の電波を受けやすい場所などで再度お試しください。",
    "control.border": "地図境界表示",
    "control.hide_marker": "マーカー非表示",
    "control.info": "地図情報表示",
    "html.author": "製作者",
    "html.createdAt": "作成時期",
    "html.era": "対象時期",
    "html.contributor": "所蔵者等",
    "html.mapper": "マッパー",
    "html.iiif": "IIIF の書誌",
    "html.iiif_manifest": "Manifest の書誌",
    "html.iiif_canvas": "コマの書誌",
    "html.iiif_copied_at": "写した日時",
    "html.iiif_manifest_link": "Manifest を開く",
    "html.license": "地図画像ライセンス",
    "html.dataLicense": "データライセンス",
    "html.attr": "地図画像帰属",
    "html.dataAttr": "データ帰属",
    "html.attributions": "表示中の地図の帰属表記",
    "html.reference": "典拠",
    "html.description": "説明",
    "html.cache_handle": "地図キャッシュサイズ",
    "html.cache_fetch": "一括ダウンロード",
    "html.cache_delete": "キャッシュ削除",
    "html.cache_cancel": "ダウンロード停止",
    "html.cache_processing": "計算中...",
    // ヘルプ（旧 assets/locales/ja/translation.json の control.help・html.help_* と同じ文言）
    "control.help": "ヘルプ表示",
    "html.app_loading_body": "アプリを読み込み中です...",
    "html.app_load_failed": "アプリの読み込みに失敗しました",
    "html.help_title": "Maplat ヘルプ",
    "html.help_using_maplat":
      "このサイトはオープンソース絵地図・古地図ビューア<a href='https://www.maplat.jp/' target='_blank'>Maplat</a>を使って構築されています。",
    "html.help_operation_title": "地図の操作方法",
    "html.help_operation_content":
      "地図の移動はPCの場合はマウスのドラッグ、スマートフォンの場合は指でのスワイプ動作で行います。<br>地図の拡大縮小は、PCでは左上の${plus.png} ${minus.png}ボタン、スマートフォンでは2本指でのピンチインアウトで行います。<br>スマートフォンでは2本指でのひねる操作により、地図の回転も行えます。<br>左上の${home.png}ボタンを使うと、表示中の地図のホームポジションに移動できます。<br>${compass.png}ボタン上に表示されているコンパスは、現在の北の方角を示しており、またこのボタンを押すことによって、地図の回転状態を正位置に戻すことができます。<br>地図の移動中は、地図の全体を表示するためボタンが消えますが、消えたボタンの表示を戻すには、しばらく待つか画面を1回クリックまたはタップしてください。",
    "html.help_selection_title": "地図の変更方法",
    "html.help_gps_title": "地図上への現在地表示",
    "html.help_gps_content":
      "${gps.png}ボタンを押すと、GPS機能が有効になり、ユーザの現在地が${bluedot.png}で地図上に表示されます。<br>もう一度ボタンを押すとGPS機能はオフになります。<br>もし、ユーザの現在地が表示中の地図上になかった場合、メッセージが表示され、GPS機能は自動的にオフになります。",
    "html.help_poi_title": "スポット情報の表示",
    "html.help_poi_content":
      "地図上に${defaultpin.png}のようなマーカーが表示される場合がありますが、これはスポット情報が提供されている場所になります。<br>マーカーをクリックまたはタップすると、スポットの情報が表示されます。",
    "html.help_etc_title": "その他",
    "html.help_etc_attr":
      "${attr.png}ボタン: 現在表示中の地図の作成者、所有者、ライセンス等各種情報が表示されます。",
    "html.help_etc_help": "${help.png}ボタン: このヘルプが表示されます。",
    "html.help_share_help":
      "${share.png}ボタン: SNS等へのアプリシェア画面が表示されます。",
    "html.help_etc_border":
      "${border.png}ボタン: 地図の境界を表示します。<br>パソコンではマウスオーバーで地図を選びクリックで地図を切り替え、スマホではワンクリックで地図を選びもう一度クリックで地図を切り替えます。",
    "html.help_etc_hide_marker":
      "${hide_marker.png}ボタン: マーカーの表示/非表示を切り替えます。",
    "html.help_etc_marker_list":
      "${marker_list.png}ボタン: マーカーのレイヤー毎に表示/非表示を切り替える画面が表示されます。",
    "html.help_etc_slider":
      "${slider.png}スライダ: 表示中の地図の透明度を変更して、ベースマップが透けて見えるようにします。<br>絵地図、古地図の表示中にのみ動作し、ベースマップ表示時は動作しません。"
  },
  en: {
    // 検索のパネル（地図に載っているマーカーを端末の中で探す）。言語ファイルには無い、<maplat-ui> で足した文言
    "control.search_markers": "Search markers",
    "search.placeholder_markers": "Search markers on this map",
    "search.submit": "Search",
    "search.empty_query": "Enter a search term",
    "search.group_markers": "Markers on this map",
    "search.count": "{{label}}: {{count}}",
    "search.count_limit":
      "{{label}}: {{count}} or more (showing the first {{count}})",
    "search.no_results": "No results for: {{query}}",
    "search.more": "Show more ({{count}} left)",
    "search.open_marker": "Open marker details",
    "search.clear": "Clear search results",
    "search.markers_hidden": "Markers are hidden",
    "search.show_markers": "Show markers",
    "search.layer_hidden": "Hidden layer",
    "html.help_etc_search_markers":
      "${search.png} button: searches the markers on this map by name, address and description.",
    "control.zoom_in": "Zoom in",
    "control.zoom_out": "Zoom out",
    "control.home": "Return to Home Position",
    "control.compass": "Reset Rotation",
    "control.compass_north": "Turn North Up",
    "control.gps": "Acquire GPS Position",
    "control.trans": "Change Map Transparency",
    "slider.base": "Base maps",
    "slider.overlay": "Overlay maps",
    "slider.prev": "Previous map",
    "slider.next": "Next map",
    "menu.poi_candidates": "Choose a spot",
    "control.marker_list": "Marker list",
    "html.marker_list_title": "Marker list",
    "html.close": "Close",
    "control.share": "Share",
    "html.share_title": "Share",
    "html.share_app_title": "Share this app",
    "html.share_state_title": "Share current viewpoint",
    "html.share_copy": "Copy",
    "html.share_qr": "QR code",
    "app.copy_toast": "Copied to clipboard",
    // Out of map / GPS errors (same wording as the legacy assets/locales/en/translation.json app.*)
    "app.out_of_map": "Out of map",
    "app.out_of_map_desc":
      "The GPS position is outside the map. GPS turns off.",
    "app.out_of_map_area":
      "The displayed area is outside the map. Returning to the default position.",
    // A POI link was not opened because its URL is unsafe (same wording as assets/locales/en/translation.json app.*)
    "app.cannot_open_link": "This link cannot be opened",
    "app.gps_error": "Location information is not available",
    "app.user_gps_deny":
      'To display the current location, please enable "Use Location" in your web browser and read the QR code or URL again.',
    "app.gps_miss":
      "The system could not acquire your location. Try again where GPS satellite signals are easier to receive.",
    "app.gps_timeout":
      "Acquiring the position timed out. Try again where GPS satellite signals are easier to receive.",
    "control.border": "Show Map Border",
    "control.hide_marker": "Hide Markers",
    "control.info": "Show Map Information",
    "html.author": "Author",
    "html.createdAt": "Created at",
    "html.era": "Era",
    "html.contributor": "Contributor",
    "html.mapper": "Mapper",
    "html.iiif": "IIIF bibliographic data",
    "html.iiif_manifest": "Manifest",
    "html.iiif_canvas": "Canvas",
    "html.iiif_copied_at": "Copied at",
    "html.iiif_manifest_link": "Open the manifest",
    "html.license": "Map image license",
    "html.dataLicense": "Data license",
    "html.attr": "Map image attribution",
    "html.dataAttr": "Data attribution",
    "html.attributions": "Attributions of the displayed maps",
    "html.reference": "Source",
    "html.description": "Description",
    "html.cache_handle": "Size of map cache",
    "html.cache_fetch": "Bulk download",
    "html.cache_delete": "Clear cache",
    "html.cache_cancel": "Cancel download",
    "html.cache_processing": "Processing...",
    // Help（same wording as the legacy assets/locales/en/translation.json control.help / html.help_*）
    "control.help": "Show Help",
    "html.app_loading_body": "Loading app...",
    "html.app_load_failed": "Failed to load app",
    "html.help_title": "Maplat Help",
    "html.help_using_maplat":
      "This site is built with open-source pictorial and historical map viewer <a href='https://www.maplat.jp/' target='_blank'>Maplat</a>.",
    "html.help_operation_title": "How to operate the map",
    "html.help_operation_content":
      "Move the map by dragging with a mouse on a PC or swiping with a finger on a smartphone.<br>Zoom the map with the upper-left ${plus.png} ${minus.png} buttons on a PC, or by pinching in and out with two fingers on a smartphone.<br>On a smartphone, rotate the map by twisting two fingers.<br>Use the upper-left ${home.png} button to return to the home position of the displayed map.<br>The compass on the ${compass.png} button points north; press it to reset the map rotation.<br>While the map is moving, the buttons disappear to show the entire map. To bring them back, wait a moment or click or tap the screen once.",
    "html.help_selection_title": "How to change the map",
    "html.help_selection_content":
      "Two sliders with thumbnails like ${overlay.png} appear at the lower left and lower right of the screen. Use them to select a map to display.<br>Slide to choose a map, then click its thumbnail to switch to it.<br>The lower-left slider selects base maps (accurate maps); the lower-right slider selects historical or illustrated maps.",
    "html.help_gps_title": "Showing current position on the map",
    "html.help_gps_content":
      "When you press the ${gps.png} button, the GPS function turns on and the user's current location is displayed on the map as ${bluedot.png}. <br>If you press the button again, the GPS function turns off. <br>If the user's current location is not on the map being displayed, a message will be displayed and the GPS function will be turned off automatically.",
    "html.help_poi_title": "Showing spot information",
    "html.help_poi_content":
      "Markers such as ${defaultpin.png} may appear on the map where spot information is available.<br>Click or tap a marker to display the spot information.",
    "html.help_etc_title": "Others",
    "html.help_etc_attr":
      "${attr.png} Button: Shows information about the currently displayed map, such as its creator, contributor, and license.",
    "html.help_etc_help": "${help.png} Button: Shows this help.",
    "html.help_share_help":
      "${share.png} Button: Opens a screen for sharing this app on social networks and elsewhere.",
    "html.help_etc_border":
      "${border.png} Button: Shows map borders.<br>On a PC, hover over a map to select it and click to switch; on a smartphone, tap once to select a map and tap again to switch.",
    "html.help_etc_hide_marker":
      "${hide_marker.png} Button: Toggles marker visibility.",
    "html.help_etc_marker_list":
      "${marker_list.png} Button: Opens a screen for showing or hiding each marker layer.",
    "html.help_etc_slider":
      "${slider.png} Slider: Adjusts the transparency of the displayed map so that the base map can be seen through it.<br>This works only while historical or illustrated maps are displayed; it does not work with base maps."
  }
};

/**
 * 層 B（<maplat-ui>）の上書き。画面の作りが旧 UI と違うために意味が変わった文言だけを、旧 UI の言語ファイル
 * より後に重ねる（旧 UI のファイルは旧 UI が使うので変えない）。
 *   - html.help_selection_content: 地図の切り替えがスライダーになったので、上書きをやめた
 *     （旧 UI の言語ファイルの「左下と右下のスライダー」の説明が、そのまま正しくなった）。
 *   - html.help_etc_border: 旧 UI の言語ファイルには「境界の内側をクリックして地図を切り替える」とあるが、
 *     旧 UI にも層 B にもその操作は無い（その一文だけを除き、ほかは言語ファイルの訳のまま）。
 *   - STRINGS にしか無いキー（control.zoom_in・slider.base 等）の ja・en 以外の訳。
 * 引く順は 言語 → 基底の言語 → en（overrides を参照）。
 */
const OVERRIDES: Record<string, Dict> = {
  ja: {
    "html.help_etc_border":
      "<img src='${border.png}'>ボタン: 地図の境界を表示します。<br>パソコンではマウスオーバーで地図を選びクリックで地図を切り替え、スマホではワンクリックで地図を選びもう一度クリックで地図を切り替えます。"
  },
  en: {
    "html.help_etc_border":
      "<img src='${border.png}'> Button: Shows map borders.<br>On a PC, hover over a map to select it and click to switch; on a smartphone, tap once to select a map and tap again to switch."
  },
  de: {
    "control.search_markers": "Marker suchen",
    "search.placeholder_markers": "Marker auf dieser Karte suchen",
    "search.submit": "Suchen",
    "search.empty_query": "Suchbegriff eingeben",
    "search.group_markers": "Marker auf dieser Karte",
    "search.count": "{{label}}: {{count}} Treffer",
    "search.count_limit":
      "{{label}}: {{count}} oder mehr Treffer (die ersten {{count}} werden angezeigt)",
    "search.no_results": "Keine Treffer für: {{query}}",
    "search.more": "Mehr anzeigen (noch {{count}})",
    "search.open_marker": "Marker-Details öffnen",
    "search.clear": "Suchergebnisse löschen",
    "search.markers_hidden": "Marker sind ausgeblendet",
    "search.show_markers": "Marker einblenden",
    "search.layer_hidden": "Ausgeblendete Ebene",
    "html.help_etc_search_markers":
      "${search.png}-Taste: Durchsucht die Marker auf dieser Karte nach Name, Adresse und Beschreibung.",
    "control.zoom_in": "Vergrößern",
    "control.zoom_out": "Verkleinern",
    "control.compass_north": "Norden nach oben drehen",
    "slider.base": "Basiskarten",
    "slider.overlay": "Historische Karten / Überlagerungen",
    "slider.prev": "Vorherige Karte",
    "slider.next": "Nächste Karte",
    "menu.poi_candidates": "Standort wählen",
    "html.share_qr": "QR-Code",
    "html.help_etc_border":
      "<img src='${border.png}'>-Taste: Zeigt die Kartenrandlinien an.<br>Auf einem PC wählen Sie eine Karte mit der Maus aus und wechseln sie durch einen Klick, auf einem Smartphone wählen Sie eine Karte durch einen Klick aus und wechseln sie durch einen weiteren Klick."
  },
  es: {
    "control.search_markers": "Buscar marcadores",
    "search.placeholder_markers": "Buscar marcadores en este mapa",
    "search.submit": "Buscar",
    "search.empty_query": "Introduzca un término de búsqueda",
    "search.group_markers": "Marcadores de este mapa",
    "search.count": "{{label}} ({{count}})",
    "search.count_limit":
      "{{label}}: {{count}} o más (se muestran los primeros {{count}})",
    "search.no_results": "Sin resultados para: {{query}}",
    "search.more": "Mostrar más (quedan {{count}})",
    "search.open_marker": "Abrir los detalles del marcador",
    "search.clear": "Borrar los resultados de la búsqueda",
    "search.markers_hidden": "Los marcadores están ocultos",
    "search.show_markers": "Mostrar marcadores",
    "search.layer_hidden": "Capa oculta",
    "html.help_etc_search_markers":
      "Botón ${search.png}: busca los marcadores de este mapa por nombre, dirección y descripción.",
    "control.zoom_in": "Acercar",
    "control.zoom_out": "Alejar",
    "control.compass_north": "Orientar al norte",
    "slider.base": "Mapas base",
    "slider.overlay": "Mapas históricos / superposiciones",
    "slider.prev": "Mapa anterior",
    "slider.next": "Mapa siguiente",
    "menu.poi_candidates": "Elegir un lugar",
    "html.share_qr": "Código QR",
    "html.help_etc_border":
      "Botón <img src='${border.png}'>: muestra los límites de los mapas.<br>En un PC, seleccione un mapa pasando el ratón por encima y cambie de mapa con un clic; en un teléfono, seleccione un mapa con un clic y cambie de mapa con otro clic."
  },
  fr: {
    "control.search_markers": "Rechercher des marqueurs",
    "search.placeholder_markers": "Rechercher des marqueurs sur cette carte",
    "search.submit": "Rechercher",
    "search.empty_query": "Saisissez un terme de recherche",
    "search.group_markers": "Marqueurs de cette carte",
    "search.count": "{{label}} : {{count}}",
    "search.count_limit":
      "{{label}} : {{count}} ou plus (les {{count}} premiers sont affichés)",
    "search.no_results": "Aucun résultat pour : {{query}}",
    "search.more": "Afficher plus ({{count}} restants)",
    "search.open_marker": "Ouvrir les détails du marqueur",
    "search.clear": "Effacer les résultats de la recherche",
    "search.markers_hidden": "Les marqueurs sont masqués",
    "search.show_markers": "Afficher les marqueurs",
    "search.layer_hidden": "Calque masqué",
    "html.help_etc_search_markers":
      "Bouton ${search.png} : recherche les marqueurs de cette carte par nom, adresse et description.",
    "control.zoom_in": "Zoom avant",
    "control.zoom_out": "Zoom arrière",
    "control.compass_north": "Orienter vers le nord",
    "slider.base": "Fonds de carte",
    "slider.overlay": "Cartes historiques / superpositions",
    "slider.prev": "Carte précédente",
    "slider.next": "Carte suivante",
    "menu.poi_candidates": "Choisir un lieu",
    "html.share_qr": "Code QR",
    "html.help_etc_border":
      "Bouton <img src='${border.png}'> : affiche les limites des cartes.<br>Sur PC, sélectionnez une carte en la survolant avec la souris puis changez de carte d'un clic ; sur smartphone, sélectionnez une carte d'un premier clic et changez de carte d'un second clic."
  },
  id: {
    "control.search_markers": "Cari penanda",
    "search.placeholder_markers": "Cari penanda di peta ini",
    "search.submit": "Cari",
    "search.empty_query": "Masukkan kata pencarian",
    "search.group_markers": "Penanda di peta ini",
    "search.count": "{{label}}: {{count}} hasil",
    "search.count_limit":
      "{{label}}: {{count}} hasil atau lebih (menampilkan {{count}} pertama)",
    "search.no_results": "Tidak ada hasil untuk: {{query}}",
    "search.more": "Tampilkan lagi (sisa {{count}})",
    "search.open_marker": "Buka detail penanda",
    "search.clear": "Hapus hasil pencarian",
    "search.markers_hidden": "Penanda sedang disembunyikan",
    "search.show_markers": "Tampilkan penanda",
    "search.layer_hidden": "Lapisan tersembunyi",
    "html.help_etc_search_markers":
      "Tombol ${search.png}: mencari penanda di peta ini berdasarkan nama, alamat, dan deskripsi.",
    "control.zoom_in": "Perbesar",
    "control.zoom_out": "Perkecil",
    "control.compass_north": "Arahkan ke utara",
    "slider.base": "Peta dasar",
    "slider.overlay": "Peta lama / lapisan",
    "slider.prev": "Peta sebelumnya",
    "slider.next": "Peta berikutnya",
    "menu.poi_candidates": "Pilih tempat",
    "html.share_qr": "Kode QR",
    "html.help_etc_border":
      "Tombol <img src='${border.png}'>: menampilkan garis batas peta.<br>Di PC, pilih peta dengan mengarahkan mouse lalu klik untuk mengganti peta; di ponsel, pilih peta dengan satu ketukan dan ganti peta dengan ketukan berikutnya."
  },
  ko: {
    "control.search_markers": "마커 검색",
    "search.placeholder_markers": "이 지도의 마커 검색",
    "search.submit": "검색",
    "search.empty_query": "검색어를 입력하세요",
    "search.group_markers": "이 지도의 마커",
    "search.count": "{{label}} {{count}}건",
    "search.count_limit": "{{label}} {{count}}건 이상 (처음 {{count}}건 표시)",
    "search.no_results": "검색 결과가 없습니다: {{query}}",
    "search.more": "더 보기 (남은 {{count}}건)",
    "search.open_marker": "마커 상세 정보 열기",
    "search.clear": "검색 결과 지우기",
    "search.markers_hidden": "마커를 숨기고 있습니다",
    "search.show_markers": "마커 표시",
    "search.layer_hidden": "숨긴 레이어",
    "html.help_etc_search_markers":
      "${search.png}버튼: 이 지도의 마커를 이름, 주소, 설명으로 검색합니다.",
    "control.zoom_in": "확대",
    "control.zoom_out": "축소",
    "control.compass_north": "북쪽을 위로",
    "slider.base": "베이스맵",
    "slider.overlay": "고지도 / 중첩 지도",
    "slider.prev": "이전 지도",
    "slider.next": "다음 지도",
    "menu.poi_candidates": "스팟 선택",
    "html.share_qr": "QR 코드",
    "html.help_etc_border":
      "<img src='${border.png}'>버튼: 지도의 경계를 표시합니다.<br>PC에서는 마우스를 올려 지도를 선택하고 클릭하여 전환합니다. 스마트폰에서는 한 번 탭하여 지도를 선택하고, 다시 탭하여 전환합니다."
  },
  th: {
    "control.search_markers": "ค้นหาหมุด",
    "search.placeholder_markers": "ค้นหาหมุดบนแผนที่นี้",
    "search.submit": "ค้นหา",
    "search.empty_query": "กรุณาป้อนคำค้นหา",
    "search.group_markers": "หมุดบนแผนที่นี้",
    "search.count": "{{label}} {{count}} รายการ",
    "search.count_limit":
      "{{label}} {{count}} รายการขึ้นไป (แสดง {{count}} รายการแรก)",
    "search.no_results": "ไม่พบผลลัพธ์สำหรับ: {{query}}",
    "search.more": "แสดงเพิ่มเติม (เหลืออีก {{count}} รายการ)",
    "search.open_marker": "เปิดรายละเอียดของหมุด",
    "search.clear": "ล้างผลการค้นหา",
    "search.markers_hidden": "กำลังซ่อนหมุดอยู่",
    "search.show_markers": "แสดงหมุด",
    "search.layer_hidden": "เลเยอร์ที่ซ่อนอยู่",
    "html.help_etc_search_markers":
      "ปุ่ม ${search.png}: ค้นหาหมุดบนแผนที่นี้จากชื่อ ที่อยู่ และคำอธิบาย",
    "control.zoom_in": "ซูมเข้า",
    "control.zoom_out": "ซูมออก",
    "control.compass_north": "หันทิศเหนือขึ้นด้านบน",
    "slider.base": "แผนที่พื้นฐาน",
    "slider.overlay": "แผนที่เก่า / แผนที่ซ้อนทับ",
    "slider.prev": "แผนที่ก่อนหน้า",
    "slider.next": "แผนที่ถัดไป",
    "menu.poi_candidates": "เลือกสถานที่",
    "html.share_qr": "คิวอาร์โค้ด",
    "html.help_etc_border":
      "ปุ่ม <img src='${border.png}'>: แสดงเส้นขอบเขตของแผนที่<br>บนคอมพิวเตอร์ ให้เลื่อนเมาส์ไปเลือกแผนที่แล้วคลิกเพื่อสลับ ส่วนบนสมาร์ตโฟน ให้แตะหนึ่งครั้งเพื่อเลือกแผนที่ แล้วแตะอีกครั้งเพื่อสลับ"
  },
  vi: {
    "control.search_markers": "Tìm điểm đánh dấu",
    "search.placeholder_markers": "Tìm điểm đánh dấu trên bản đồ này",
    "search.submit": "Tìm kiếm",
    "search.empty_query": "Hãy nhập từ khóa tìm kiếm",
    "search.group_markers": "Điểm đánh dấu trên bản đồ này",
    "search.count": "{{label}}: {{count}} kết quả",
    "search.count_limit":
      "{{label}}: từ {{count}} kết quả trở lên (hiển thị {{count}} kết quả đầu tiên)",
    "search.no_results": "Không tìm thấy kết quả cho: {{query}}",
    "search.more": "Hiển thị thêm (còn {{count}})",
    "search.open_marker": "Mở chi tiết điểm đánh dấu",
    "search.clear": "Xóa kết quả tìm kiếm",
    "search.markers_hidden": "Các điểm đánh dấu đang bị ẩn",
    "search.show_markers": "Hiện các điểm đánh dấu",
    "search.layer_hidden": "Lớp đang ẩn",
    "html.help_etc_search_markers":
      "Nút ${search.png}: Tìm các điểm đánh dấu trên bản đồ này theo tên, địa chỉ và mô tả.",
    "control.zoom_in": "Phóng to",
    "control.zoom_out": "Thu nhỏ",
    "control.compass_north": "Hướng bắc lên trên",
    "slider.base": "Bản đồ nền",
    "slider.overlay": "Bản đồ cũ / lớp phủ",
    "slider.prev": "Bản đồ trước",
    "slider.next": "Bản đồ tiếp theo",
    "menu.poi_candidates": "Chọn điểm đánh dấu",
    "html.share_qr": "Mã QR",
    "html.help_etc_border":
      "Nút <img src='${border.png}'>: Hiển thị đường viền bản đồ.<br>Trên máy tính, chọn bản đồ bằng cách di chuột và nhấp để chuyển bản đồ, trên điện thoại, nhấp một lần để chọn và nhấp lần nữa để chuyển."
  },
  zh: {
    "control.search_markers": "搜索标记",
    "search.placeholder_markers": "搜索此地图上的标记",
    "search.submit": "搜索",
    "search.empty_query": "请输入搜索词",
    "search.group_markers": "此地图上的标记",
    "search.count": "{{label}} {{count}} 条",
    "search.count_limit": "{{label}} {{count}} 条以上（显示前 {{count}} 条）",
    "search.no_results": "未找到结果：{{query}}",
    "search.more": "显示更多（剩余 {{count}} 条）",
    "search.open_marker": "打开标记的详细信息",
    "search.clear": "清除搜索结果",
    "search.markers_hidden": "标记已隐藏",
    "search.show_markers": "显示标记",
    "search.layer_hidden": "已隐藏的图层",
    "html.help_etc_search_markers":
      "${search.png}按钮：按名称、地址和说明搜索此地图上的标记。",
    "control.zoom_in": "放大",
    "control.zoom_out": "缩小",
    "control.compass_north": "正北朝上",
    "slider.base": "底图",
    "slider.overlay": "历史地图 / 叠加地图",
    "slider.prev": "上一张地图",
    "slider.next": "下一张地图",
    "menu.poi_candidates": "选择场所",
    "html.share_qr": "二维码",
    "html.help_etc_border":
      "<img src='${border.png}'>按钮：显示地图边界。<br>在电脑上用鼠标移到想看的地图上并点击切换；在手机上先点击选择地图，再次点击即可切换。"
  },
  "zh-TW": {
    "control.search_markers": "搜尋標記",
    "search.placeholder_markers": "搜尋此地圖上的標記",
    "search.submit": "搜尋",
    "search.empty_query": "請輸入搜尋詞",
    "search.group_markers": "此地圖上的標記",
    "search.count": "{{label}} {{count}} 筆",
    "search.count_limit": "{{label}} {{count}} 筆以上（顯示前 {{count}} 筆）",
    "search.no_results": "找不到結果：{{query}}",
    "search.more": "顯示更多（剩餘 {{count}} 筆）",
    "search.open_marker": "開啟標記的詳細資訊",
    "search.clear": "清除搜尋結果",
    "search.markers_hidden": "標記已隱藏",
    "search.show_markers": "顯示標記",
    "search.layer_hidden": "已隱藏的圖層",
    "html.help_etc_search_markers":
      "${search.png}按鈕：依名稱、地址和說明搜尋此地圖上的標記。",
    "control.zoom_in": "放大",
    "control.zoom_out": "縮小",
    "control.compass_north": "北方朝上",
    "slider.base": "底圖",
    "slider.overlay": "古地圖 / 疊圖",
    "slider.prev": "上一張地圖",
    "slider.next": "下一張地圖",
    "menu.poi_candidates": "選擇景點",
    "html.share_qr": "QR 碼",
    "html.help_etc_border":
      "<img src='${border.png}'>按鈕：顯示地圖邊界線。<br>在電腦上以滑鼠移到想看的地圖上並點擊切換；在手機上先點一下選擇地圖，再點一下即可切換。"
  }
};

/**
 * 旧 UI の言語ファイル（リポジトリの assets/locales/<lng>/translation.json）の読み込み。
 * 静的な文字列の import() なので、Vite は言語ごとに別のチャンクに分ける（使う言語の分だけ読まれる）。
 * パスはこのファイルからの相対（外部のパッケージは足さない）。
 */
const LOCALE_LOADERS: Record<string, () => Promise<unknown>> = {
  de: () => import("../../assets/locales/de/translation.json"),
  en: () => import("../../assets/locales/en/translation.json"),
  es: () => import("../../assets/locales/es/translation.json"),
  fr: () => import("../../assets/locales/fr/translation.json"),
  id: () => import("../../assets/locales/id/translation.json"),
  ja: () => import("../../assets/locales/ja/translation.json"),
  ko: () => import("../../assets/locales/ko/translation.json"),
  th: () => import("../../assets/locales/th/translation.json"),
  vi: () => import("../../assets/locales/vi/translation.json"),
  zh: () => import("../../assets/locales/zh/translation.json"),
  "zh-TW": () => import("../../assets/locales/zh-TW/translation.json")
};

/** 言語ファイルの入れ子（control.zoom_in 等）を、内蔵の辞書と同じ平らなキーに直す。 */
function flattenLocale(value: unknown, prefix: string, out: Dict): void {
  if (value == null || typeof value !== "object") return;
  for (const [key, child] of Object.entries(value as Record<string, unknown>)) {
    const path = prefix ? `${prefix}.${key}` : key;
    if (child != null && typeof child === "object")
      flattenLocale(child, path, out);
    else if (typeof child === "string") out[path] = child;
  }
}

/** 内蔵の辞書（ja・en）を、その言語のぶんだけ重ねる（無い言語は en）。 */
function builtinStrings(lang: string): Dict {
  const base = lang.split("-")[0];
  return { ...STRINGS.en, ...(STRINGS[lang] ?? STRINGS[base] ?? {}) };
}

/** 層 B の上書きを、言語 → 基底の言語 → en の順で重ねた辞書（後のほうがあとから重なる）。 */
function overrides(lang: string): Dict {
  const base = lang.split("-")[0];
  return {
    ...(OVERRIDES.en ?? {}),
    ...(OVERRIDES[base] ?? {}),
    ...(OVERRIDES[lang] ?? {})
  };
}

/** 内蔵の辞書を土台に、言語ファイルの訳 → 層 B の上書きの順で重ねる（あとから重ねたものが正）。 */
function mergeStrings(lang: string, legacy: Dict): Dict {
  return { ...builtinStrings(lang), ...legacy, ...overrides(lang) };
}

/** 言語ファイルのキーを大文字小文字を無視して引く（"zh-tw" と "zh-TW" を同じに扱う）。 */
function loaderKey(lang: string): string | undefined {
  const lower = lang.toLowerCase();
  return Object.keys(LOCALE_LOADERS).find(k => k.toLowerCase() === lower);
}

/** 使う言語ファイルの言語。無い言語は基底（en-US → en）→ en。 */
export function resolveLanguage(lang: string): string {
  const normalized = normalizeLang(lang || "en");
  const exact = loaderKey(normalized);
  if (exact) return exact;
  const base = normalized.split("-")[0];
  return loaderKey(base) ?? "en";
}

/** 言語ファイルを 1 つ読む（失敗したら null。警告は英語）。 */
async function readLocaleFile(lang: string): Promise<Dict | null> {
  const loader = LOCALE_LOADERS[lang];
  if (!loader) return null;
  try {
    const mod = (await loader()) as { default?: unknown } | undefined;
    const raw = mod?.default ?? mod;
    const out: Dict = {};
    flattenLocale(raw, "", out);
    return out;
  } catch (err) {
    console.warn(
      `<maplat-ui>: failed to load translations for "${lang}".`,
      err
    );
    return null;
  }
}

// 読み込みは言語ごとに 1 回だけ（言語ファイルは変わらない）。失敗も覚えて、読み直さない。
const LOCALE_CACHE = new Map<string, Promise<Dict>>();

/**
 * 言語の辞書を読む（内蔵の辞書 + 言語ファイル。言語ファイルが正）。読み込みに失敗したら en に落ちる。
 * 戻り値はその言語だけで使う平らな辞書（translateKey に渡す）。
 */
export function loadLanguage(lang: string): Promise<Dict> {
  const resolved = resolveLanguage(lang);
  const cached = LOCALE_CACHE.get(resolved);
  if (cached) return cached;
  const task = (async (): Promise<Dict> => {
    const legacy = await readLocaleFile(resolved);
    if (legacy) return mergeStrings(resolved, legacy);
    if (resolved !== "en") {
      console.warn(
        `<maplat-ui>: falling back to English translations for "${resolved}".`
      );
      const en = await readLocaleFile("en");
      if (en) return mergeStrings("en", en);
    }
    console.warn(
      "<maplat-ui>: failed to load the English translations; using the built-in English strings."
    );
    return mergeStrings("en", {});
  })();
  LOCALE_CACHE.set(resolved, task);
  return task;
}

export { normalizeLang, pickLocalized } from "../headless/lang";

/** 旧の辞書の入れ子（$t(key)）を辞書の値で解く（旧 UI の言語ファイルでは未使用。念のため）。 */
function expandNesting(text: string, dict: Dict, depth = 0): string {
  if (depth > 10 || !text.includes("$t(")) return text;
  return text.replace(/\$t\(\s*([\w.-]+)\s*\)/g, (match, key: string) => {
    const value = dict[key];
    return typeof value === "string"
      ? expandNesting(value, dict, depth + 1)
      : match;
  });
}

/** 旧の辞書の差し込み（{{name}}）を option で埋める（名前は a.b の形も許す）。 */
function interpolate(text: string, option: Record<string, unknown>): string {
  return text.replace(/\{\{\s*([\w.-]+)\s*\}\}/g, (match, name: string) => {
    const value = name
      .split(".")
      .reduce<unknown>(
        (obj, key) =>
          obj == null ? undefined : (obj as Record<string, unknown>)[key],
        option
      );
    return value === undefined ? match : String(value);
  });
}

/**
 * 文言のキー → 文字列。strings（loadLanguage の戻り値）があればそれを、無ければ内蔵の辞書（層 B の上書きを
 * 重ねたもの）を使う。キーが無ければ en → キー。旧の辞書の入れ子（$t）と差し込み（{{name}}）を解く。
 */
export function translateKey(
  lang: string,
  key: string,
  option?: Record<string, unknown>,
  strings?: Dict
): string {
  const dict = strings ?? { ...builtinStrings(lang), ...overrides(lang) };
  const raw = dict[key] ?? STRINGS.en[key] ?? key;
  const nested = expandNesting(raw, dict);
  return option ? interpolate(nested, option) : nested;
}
