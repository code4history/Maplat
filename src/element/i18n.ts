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
    // この地図について（設定の about があるときだけ出る）
    "control.about": "この地図について",
    "html.help_etc_about":
      "${about.png}ボタン: この地図の紹介と、案内のリンクが表示されます。",
    // 地図メモ（地図の長押し・右クリックで置く、利用者のメモ）
    "memo.control": "地図メモ",
    "memo.title": "地図メモ",
    "memo.layer_name": "地図メモ",
    "annotation.layer_name": "地図の文字",
    "annotation.badge": "地図の文字",
    "memo.untitled": "（題なし）",
    "memo.show_on_map": "地図に表示",
    "memo.add_center": "地図の中心にメモを追加",
    "memo.empty":
      "メモはまだありません。地図を長押し（マウスは右クリック）して「ここにメモを追加」を選ぶか、上のボタンで地図の中心に追加します。",
    "memo.more": "書き出し・読み込み・すべて削除",
    "memo.save_file": "メモを書き出す（JSON）",
    "memo.load_file": "メモを読み込む（JSON）",
    "memo.clear": "メモをすべて削除",
    "memo.clear_confirm":
      "メモ {{count}} 件をすべて削除します。元に戻せません。",
    "memo.clear_yes": "すべて削除する",
    "memo.cancel": "キャンセル",
    "memo.delete_cancel": "削除をやめる",
    "memo.storage_note":
      "メモはこの端末のこのブラウザの中にだけ保存します。外へは送りません。ブラウザのデータを消すと、メモも消えます。",
    "memo.storage_unavailable":
      "この端末では保存できません。このページを閉じるとメモは消えます（書き出しで残せます）。",
    "memo.add_here": "ここにメモを追加",
    "memo.menu_label": "メモ",
    "memo.out_of_range": "この位置は地図の範囲の外なので、メモを置けません",
    "memo.add_title": "メモを追加",
    "memo.edit_title": "メモを編集",
    "memo.label_title": "題",
    "memo.label_body": "本文",
    "memo.position": "位置: 緯度 {{lat}}・経度 {{lng}}",
    "memo.save_add": "メモを追加",
    "memo.save_edit": "変更を保存",
    "memo.delete": "メモを削除",
    "memo.delete_confirm": "メモ「{{name}}」を削除します。元に戻せません。",
    "memo.delete_yes": "削除する",
    "memo.added": "メモ「{{name}}」を追加しました",
    "memo.updated": "メモ「{{name}}」を変更しました",
    "memo.deleted": "メモ「{{name}}」を削除しました",
    "memo.cleared": "メモ {{count}} 件を削除しました",
    "memo.shown": "メモを地図に表示しています",
    "memo.hidden": "メモを地図から隠しています（メモは消えていません）",
    "memo.exported": "メモ {{count}} 件を書き出しました",
    "memo.imported": "メモ {{count}} 件を読み込みました",
    "memo.imported_skipped":
      "メモ {{count}} 件を読み込みました（形が正しくない {{skipped}} 件は読み飛ばしました）",
    "memo.load_none": "読み込めるメモがありませんでした",
    "memo.show_place": "地図で見る",
    "memo.add_from_search": "メモに追加",
    "memo.added_to_notes": "メモに追加済み",
    "memo.add_from_search_named": "「{{name}}」をメモに追加",
    "memo.err_limit_from_search":
      "メモは {{count}} 件までです。不要なメモを消すと足せます",
    "memo.sources_more": "ほか {{count}} 件",
    "memo.from_search_exists":
      "メモ「{{name}}」は、同じ場所にもうあります（追加しませんでした）",
    "memo.source": "帰属表記:",
    "memo.show_place_named": "メモ「{{name}}」の場所を地図で見る",
    "memo.edit_named": "メモ「{{name}}」を編集",
    "memo.not_saved":
      "メモ「{{name}}」はこの端末に保存できませんでした。このページを閉じると消えます",
    "memo.not_saved_many":
      "この端末に保存できませんでした。このページを閉じると消えます",
    "memo.err_empty": "題か本文のどちらかを入力してください",
    "memo.err_position": "位置が正しくありません",
    "memo.err_limit": "メモは {{count}} 件までです",
    "memo.err_not_found": "このメモは見つかりません",
    "memo.err_format":
      "このファイルは地図メモの書き出しではないか、壊れています。何も読み込んでいません",
    "memo.err_too_large": "ファイルが大きすぎます。何も読み込んでいません",
    "memo.err_unknown": "保存できませんでした",
    "memo.err_export": "書き出せませんでした",
    "memo.edit": "編集",
    "memo.discard_confirm": "書きかけのメモを捨てますか？",
    "memo.discard_yes": "捨てる",
    "memo.keep_writing": "書き続ける",
    "memo.move_to_center": "地図の中心へ動かす",
    "memo.filter": "メモを絞り込む",
    "memo.filter_none": "該当するメモはありません",
    "memo.undo": "元に戻す",
    "memo.restored": "メモ「{{name}}」を元に戻しました",
    // 検索のパネル（地図に載っているマーカーを端末の中で探す）。言語ファイルには無い、<maplat-ui> で足した文言
    "control.search_markers": "マーカーを検索",
    "search.placeholder_markers": "この地図のマーカーを検索",
    "search.submit": "検索",
    "search.empty_query": "検索する語を入力してください",
    "search.group_markers": "この地図のマーカー",
    "search.total": "{{count}} 件",
    "search.total_limit": "{{count}} 件以上",
    "search.no_results": "見つかりませんでした: {{query}}",
    "search.no_marker_results":
      "この地図のマーカーには見つかりませんでした: {{query}}",
    "search.more": "さらに表示（残り {{count}} 件）",
    "search.open_marker": "マーカーの詳しい情報を開く",
    "search.clear": "検索結果を消す",
    "search.clear_with_route": "検索結果と経路を消す",
    "search.group_memos": "地図メモ",
    "search.open_memo": "メモを開く",
    "search.markers_hidden": "マーカーを非表示にしています",
    "search.show_markers": "マーカーを表示する",
    "search.layer_hidden": "非表示のレイヤ",
    // 検索・経路の提供元があるときの文言（「場所」向け）と、提供元の結果・失敗の文言
    "control.search": "場所を検索",
    "search.placeholder": "場所・住所・マーカーを検索",
    "search.searching": "検索中…",
    "search.slow": "検索に時間がかかっています",
    "search.preparing":
      "検索サービスを準備しています。最初の検索は 1 分ほどかかることがあります",
    "search.group_address": "住所",
    "search.group_landmark": "著名な場所",
    "search.group_poi": "店舗・施設",
    "search.group_other": "そのほか",
    "search.best": "最有力",
    "search.outside": "地図の範囲外",
    "search.outside_hidden": "地図の範囲外（地図には表示されません）",
    "search.opening_hours": "営業時間",
    "search.phone": "電話",
    "search.website": "ウェブサイト",
    "search.service": "検索サービス",
    "search.err_unavailable": "場所の検索は、いま使えません",
    "search.err_rate_limited":
      "{{name}}の利用量の上限に達しました。時間をおいて試してください",
    "search.err_daily_limit":
      "{{name}}の 1 日の利用量の上限に達しました。日を改めて試してください",
    "search.err_monthly_limit": "{{name}}の 1 か月の利用量の上限に達しました",
    "search.err_unreachable":
      "通信できません。この地図のマーカーだけを検索しました",
    "search.err_failed": "{{name}}で検索できませんでした",
    "search.retry": "もう一度検索する",
    "search.retry_in": "あと {{count}} 秒で、もう一度検索できます",
    "html.attr_location": "検索と経路の帰属表記",
    "search.attr_more": "すべて表示",
    "search.attr_less": "折りたたむ",
    // 経路の表示（目的地は選んだ結果、出発地は現在地か地図の中心）
    "route.open": "ここへの経路を調べる",
    "route.back": "検索結果に戻る",
    "route.to": "{{name}} への経路",
    "route.show": "経路を表示",
    "route.origin": "出発地",
    "route.origin_gps": "現在地",
    "route.origin_center": "検索したときの地図の中心",
    "route.gps_waiting": "現在地を調べています…",
    "route.gps_unsupported": "この端末では、現在地を使えません",
    "route.gps_failed":
      "現在地を使えません（{{reason}}）。ほかの出発地を選べます",
    "route.gps_deny": "位置情報の使用が許可されていません",
    "route.gps_miss": "位置を取得できませんでした",
    "route.gps_timeout": "時間内に取得できませんでした",
    "route.gps_out": "現在地が地図の範囲の外です",
    "route.recenter": "いまの地図の中心で調べ直す",
    "route.mode": "手段",
    "route.mode_walk": "徒歩",
    "route.mode_transit": "バス・電車",
    "route.leg_walk": "徒歩",
    "route.leg_bus": "バス",
    "route.leg_rail": "電車",
    "route.leg_other": "そのほか",
    "route.searching": "経路を調べています…",
    "route.slow": "経路の検索に時間がかかっています",
    "route.minutes": "{{count}} 分",
    "route.km": "{{km}} km",
    "route.times": "{{start}} 発 → {{end}} 着",
    "route.options": "経路の候補",
    "route.steps": "道順を表示",
    "route.none": "経路が見つかりませんでした",
    "route.err_failed": "経路を調べられませんでした",
    "route.err_unavailable": "経路は、いま調べられません",
    "route.err_unreachable": "通信できません。経路を調べられませんでした",
    "route.retry": "もう一度調べる",
    "route.clear": "経路を消す",
    "route.outside_note":
      "地図の範囲外では、経路の線がベースマップとずれて見えることがあります",
    "html.help_etc_search_route":
      "${search.png}ボタン: 場所・住所と、この地図のマーカーを検索し、そこへの経路を調べられます。",
    "html.help_etc_search":
      "${search.png}ボタン: 場所・住所と、この地図のマーカーを検索します。",
    "html.help_etc_search_markers":
      "${search.png}ボタン: この地図のマーカーを、名前・住所・説明から検索します。",
    "html.help_etc_memo":
      "${memo.png}ボタン: 地図メモの一覧を開きます。地図を長押し（マウスは右クリック）して「ここにメモを追加」を選ぶと、その場所に地図メモを残せます。メモはこの端末のブラウザにだけ保存されます。",
    "html.help_find_title": "場所を探す・行き方を調べる",
    "html.help_find_places":
      "${search.png}ボタンを押して、場所の名前や住所を入れます。結果の行を開くと、地図でその場所を見られます。",
    "html.help_find_route":
      "${search.png}ボタンを押して、場所の名前や住所を入れます。結果の行を開くと、地図でその場所を見たり、そこまでの行き方を調べたりできます。",
    "html.help_find_markers":
      "${search.png}ボタンを押して、地図のマーカーの名前を入れます。結果の行を開くと、地図でその場所を見られます。",
    "html.help_note_title": "メモを残す",
    "html.help_note_content":
      "地図を長押し（マウスは右クリック）して「ここにメモを追加」を選ぶと、その場所に地図メモを残せます。${memo.png}ボタンの一覧で、見返したり直したりできます。メモはこの端末のブラウザにだけ保存されます。",
    "html.help_more": "続きを読む",
    "html.help_less": "たたむ",
    "html.share_note":
      "共有されるのは、地図の種類と表示している場所です。{{items}}は含まれません。",
    "html.share_note_search": "検索の結果",
    "html.share_note_route": "経路",
    "html.share_note_memo": "地図メモ",
    "html.share_note_sep": "・",
    "control.marker_list_text": "マーカーと文字の一覧",
    "html.marker_list_title_text": "マーカーと文字の一覧",
    "marker_list.layer_unnamed": "マーカー",
    "html.help_poi_annotation":
      "地図の上に、地名の訳や短い説明の文字（地図の文字）が置かれている場合があります。説明のある文字を押すと、吹き出しが開きます。",
    "html.help_poi_annotation_list":
      "地図の文字は、${marker_list.png}ボタンの一覧に「地図の文字」として並び、レイヤごとに表示/非表示を切り替えられます。",
    "html.help_etc_attr_cache":
      "地図情報の画面では、表示中の地図のタイルを端末に一括ダウンロードでき、キャッシュの削除もできます。",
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
      "${border.png}ボタン: 各地図の範囲を、地図ごとに色を替えた線で地図の上に表示します。<br>スライダーでは、範囲のある地図のサムネイルが同じ色の破線で囲まれ、絵地図・古地図のスライダーの中央にある地図は、範囲が色で塗られます。",
    "html.help_etc_hide_marker":
      "${hide_marker.png}ボタン: マーカーの表示/非表示を切り替えます。",
    "html.help_etc_marker_list":
      "${marker_list.png}ボタン: マーカーのレイヤ毎に表示/非表示を切り替える画面が表示されます。",
    "html.help_etc_slider":
      "${slider.png}スライダ: 表示中の地図の透明度を変更して、ベースマップが透けて見えるようにします。<br>絵地図、古地図の表示中にのみ動作し、ベースマップ表示時は動作しません。"
  },
  en: {
    // この地図について（設定の about があるときだけ出る）
    "control.about": "About this map",
    "html.help_etc_about":
      "${about.png} Button: Shows an introduction to this map and related links.",
    // 地図メモ（地図の長押し・右クリックで置く、利用者のメモ）
    "memo.control": "Map notes",
    "memo.title": "Map notes",
    "memo.layer_name": "Map notes",
    "annotation.layer_name": "Map text",
    "annotation.badge": "Map text",
    "memo.untitled": "(Untitled)",
    "memo.show_on_map": "Show on map",
    "memo.add_center": "Add a note at the map center",
    "memo.empty":
      "No notes yet. Long-press the map (right-click with a mouse) and choose “Add a note here”, or use the button above to add one at the map center.",
    "memo.more": "Export, import and delete all",
    "memo.save_file": "Export notes (JSON)",
    "memo.load_file": "Import notes (JSON)",
    "memo.clear": "Delete all notes",
    "memo.clear_confirm":
      "This deletes all {{count}} notes. It cannot be undone.",
    "memo.clear_confirm_one": "This deletes the note. It cannot be undone.",
    "memo.clear_yes": "Delete all",
    "memo.cancel": "Cancel",
    "memo.delete_cancel": "Don't delete",
    "memo.storage_note":
      "Notes are saved only in this browser on this device. They are never sent anywhere. Clearing the browser data also removes the notes.",
    "memo.storage_unavailable":
      "Notes cannot be saved on this device. They will be lost when you close this page (export them to keep them).",
    "memo.add_here": "Add a note here",
    "memo.menu_label": "Note",
    "memo.out_of_range":
      "This position is outside the map, so a note cannot be placed here",
    "memo.add_title": "Add a note",
    "memo.edit_title": "Edit note",
    "memo.label_title": "Title",
    "memo.label_body": "Text",
    "memo.position": "Position: lat {{lat}}, lng {{lng}}",
    "memo.save_add": "Add note",
    "memo.save_edit": "Save changes",
    "memo.delete": "Delete note",
    "memo.delete_confirm":
      "This deletes the note “{{name}}”. It cannot be undone.",
    "memo.delete_yes": "Delete",
    "memo.added": "Added the note “{{name}}”",
    "memo.updated": "Updated the note “{{name}}”",
    "memo.deleted": "Deleted the note “{{name}}”",
    "memo.cleared": "Deleted {{count}} notes",
    "memo.cleared_one": "Deleted 1 note",
    "memo.shown": "Notes are shown on the map",
    "memo.hidden": "Notes are hidden from the map (they are not deleted)",
    "memo.exported": "Exported {{count}} notes",
    "memo.exported_one": "Exported 1 note",
    "memo.imported": "Imported {{count}} notes",
    "memo.imported_one": "Imported 1 note",
    "memo.imported_skipped":
      "Imported {{count}} notes (invalid entries skipped: {{skipped}})",
    "memo.imported_skipped_one":
      "Imported 1 note (invalid entries skipped: {{skipped}})",
    "memo.load_none": "There were no notes in the file",
    "memo.show_place": "Show on map",
    "memo.add_from_search": "Add to notes",
    "memo.added_to_notes": "Added to notes",
    "memo.add_from_search_named": "Add “{{name}}” to notes",
    "memo.err_limit_from_search":
      "You can keep up to {{count}} notes. Delete a note you no longer need to add more",
    "memo.sources_more": "+{{count}} more",
    "memo.from_search_exists":
      "The note “{{name}}” already exists at this place (not added again)",
    "memo.source": "Attribution:",
    "memo.show_place_named": "Show the place of the note “{{name}}” on the map",
    "memo.edit_named": "Edit the note “{{name}}”",
    "memo.not_saved":
      "The note “{{name}}” could not be saved on this device. It will be lost when you close this page",
    "memo.not_saved_many":
      "Could not save on this device. The notes will be lost when you close this page",
    "memo.err_empty": "Enter a title or text",
    "memo.err_position": "The position is not valid",
    "memo.err_limit": "You can keep up to {{count}} notes",
    "memo.err_not_found": "This note was not found",
    "memo.err_format":
      "This file is not a map notes export or is damaged. Nothing was imported",
    "memo.err_too_large": "The file is too large. Nothing was imported",
    "memo.err_unknown": "Could not save",
    "memo.err_export": "Could not export",
    "memo.edit": "Edit",
    "memo.discard_confirm": "Discard this unfinished note?",
    "memo.discard_yes": "Discard",
    "memo.keep_writing": "Keep writing",
    "memo.move_to_center": "Move to the map center",
    "memo.filter": "Filter notes",
    "memo.filter_none": "No notes match",
    "memo.undo": "Undo",
    "memo.restored": "Restored the note “{{name}}”",
    // 検索のパネル（地図に載っているマーカーを端末の中で探す）。言語ファイルには無い、<maplat-ui> で足した文言
    "control.search_markers": "Search markers",
    "search.placeholder_markers": "Search markers on this map",
    "search.submit": "Search",
    "search.empty_query": "Enter a search term",
    "search.group_markers": "Markers on this map",
    "search.total": "{{count}} results",
    "search.total_one": "1 result",
    "search.total_limit": "{{count}}+ results",
    "search.no_results": "No results for: {{query}}",
    "search.no_marker_results": "No markers on this map match: {{query}}",
    "search.more": "Show more ({{count}} left)",
    "search.open_marker": "Open marker details",
    "search.clear": "Clear search results",
    "search.clear_with_route": "Clear search results and route",
    "search.group_memos": "Map notes",
    "search.open_memo": "Open note",
    "search.markers_hidden": "Markers are hidden",
    "search.show_markers": "Show markers",
    "search.layer_hidden": "Hidden layer",
    // 検索・経路の提供元があるときの文言（「場所」向け）と、提供元の結果・失敗の文言
    "control.search": "Search places",
    "search.placeholder": "Search places, addresses, markers",
    "search.searching": "Searching…",
    "search.slow": "The search is taking longer than usual",
    "search.preparing":
      "Preparing the search service. The first search may take up to a minute",
    "search.group_address": "Addresses",
    "search.group_landmark": "Landmarks",
    "search.group_poi": "Shops and facilities",
    "search.group_other": "Other",
    "search.best": "Best match",
    "search.outside": "Outside this map",
    "search.outside_hidden": "Outside this map (not shown on the map)",
    "search.opening_hours": "Opening hours",
    "search.phone": "Phone",
    "search.website": "Website",
    "search.service": "The search service",
    "search.err_unavailable": "Place search is unavailable right now",
    "search.err_rate_limited":
      "{{name}} has reached its usage limit. Try again later",
    "search.err_daily_limit":
      "{{name}} has reached its daily usage limit. Try again another day",
    "search.err_monthly_limit": "{{name}} has reached its monthly usage limit",
    "search.err_unreachable": "Offline. Searched the markers on this map only",
    "search.err_failed": "{{name}} could not complete the search",
    "search.retry": "Search again",
    "search.retry_in": "You can search again in {{count}} s",
    "html.attr_location": "Attribution for search and directions",
    "search.attr_more": "Show all",
    "search.attr_less": "Show less",
    "route.open": "Get directions to here",
    "route.back": "Back to results",
    "route.to": "Route to {{name}}",
    "route.show": "Show route",
    "route.origin": "From",
    "route.origin_gps": "Current location",
    "route.origin_center": "Map center when searched",
    "route.gps_waiting": "Finding your location…",
    "route.gps_unsupported": "Your location isn't available on this device",
    "route.gps_failed":
      "Couldn't use your location ({{reason}}). Choose another start.",
    "route.gps_deny": "Location permission was not granted",
    "route.gps_miss": "Couldn't get a position",
    "route.gps_timeout": "Timed out",
    "route.gps_out": "You are outside the map",
    "route.recenter": "Recalculate from the current map center",
    "route.mode": "Travel mode",
    "route.mode_walk": "Walk",
    "route.mode_transit": "Bus / train",
    "route.leg_walk": "Walk",
    "route.leg_bus": "Bus",
    "route.leg_rail": "Train",
    "route.leg_other": "Other",
    "route.searching": "Finding a route…",
    "route.slow": "Finding the route is taking longer than usual",
    "route.minutes": "{{count}} min",
    "route.km": "{{km}} km",
    "route.times": "{{start}} → {{end}}",
    "route.options": "Route options",
    "route.steps": "Show steps",
    "route.none": "No route found",
    "route.err_failed": "Could not find a route",
    "route.err_unavailable": "Routes can't be looked up right now",
    "route.err_unreachable": "Offline. Could not find a route",
    "route.retry": "Try again",
    "route.clear": "Clear route",
    "route.outside_note":
      "Outside this map, the route line may not line up with the base map",
    "html.help_etc_search_route":
      "${search.png} button: searches places, addresses and the markers on this map, and gets directions to them.",
    "html.help_etc_search":
      "${search.png} button: searches places, addresses and the markers on this map.",
    "html.help_etc_search_markers":
      "${search.png} button: searches the markers on this map by name, address and description.",
    "html.help_etc_memo":
      "${memo.png} Button: Opens the list of map notes. Press and hold the map (right-click with a mouse) and choose “Add a note here” to leave a map note at that place. Notes are saved only in this browser on this device.",
    "html.help_find_title": "Finding places and getting directions",
    "html.help_find_places":
      "Press the ${search.png} button and enter a place name or address. Open a result row to see the place on the map.",
    "html.help_find_route":
      "Press the ${search.png} button and enter a place name or address. Open a result row to see the place on the map or get directions to it.",
    "html.help_find_markers":
      "Press the ${search.png} button and enter the name of a marker on the map. Open a result row to see it on the map.",
    "html.help_note_title": "Leaving notes",
    "html.help_note_content":
      "Press and hold the map (right-click with a mouse) and choose “Add a note here” to leave a map note at that place. Use the ${memo.png} button to see and edit your notes. Notes are saved only in this browser on this device.",
    "html.help_more": "Read more",
    "html.help_less": "Show less",
    "html.share_note":
      "Only the map type and the place you are viewing are shared. Not included: {{items}}.",
    "html.share_note_search": "Search results",
    "html.share_note_route": "Routes",
    "html.share_note_memo": "Map notes",
    "html.share_note_sep": ", ",
    "control.marker_list_text": "Markers and map text",
    "html.marker_list_title_text": "Markers and map text",
    "marker_list.layer_unnamed": "Markers",
    "html.help_poi_annotation":
      "Text such as translated place names or short notes (map text) may be placed on the map. Press a piece of text that has a description to open its popup.",
    "html.help_poi_annotation_list":
      "Map text is listed as “Map text” in the list of the ${marker_list.png} button, and each layer can be shown or hidden.",
    "html.help_etc_attr_cache":
      "On the map information screen you can also download the tiles of the displayed map to this device in bulk, and delete the cache.",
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
      "${border.png} Button: Shows the extent of each map on the map as a line in a different color for each map.<br>In the sliders, the thumbnails of maps that have an extent get a dashed frame in the same color, and the extent of the map at the center of the historical or illustrated map slider is filled with color.",
    "html.help_etc_hide_marker":
      "${hide_marker.png} Button: Toggles marker visibility.",
    "html.help_etc_marker_list":
      "${marker_list.png} Button: Opens a screen for showing or hiding each marker layer.",
    "html.help_etc_slider":
      "${slider.png} Slider: Adjusts the transparency of the displayed map so that the base map can be seen through it.<br>This works only while historical or illustrated maps are displayed; it does not work with base maps."
  }
};

/**
 * 層 B（<maplat-ui>）の上書き。言語ファイルに無いキー（<maplat-ui> で足した文言）の、ja・en 以外の訳を持つ。
 * 言語ファイルにあるキーは、言語ファイルの訳が正（ここでは上書きしない）。
 *   - 言語ファイルに無いキーのうち、ヘルプの行（検索・地図メモ・表記・地図のキャッシュ）は、
 *     その機能が出ているときだけヘルプに出る（#renderHelp）。
 *   - STRINGS にしか無いキー（control.zoom_in・slider.base 等）の ja・en 以外の訳。
 * 引く順は 言語 → 基底の言語 → en（overrides を参照）。
 */
const OVERRIDES: Record<string, Dict> = {
  de: {
    // この地図について（設定の about があるときだけ出る）
    "control.about": "Über diese Karte",
    "html.help_etc_about":
      "${about.png}-Taste: Zeigt eine Vorstellung dieser Karte und weiterführende Links.",
    // 地図メモ
    "memo.control": "Kartennotizen",
    "memo.title": "Kartennotizen",
    "memo.layer_name": "Kartennotizen",
    "annotation.layer_name": "Kartentext",
    "annotation.badge": "Kartentext",
    "memo.untitled": "(Ohne Titel)",
    "memo.show_on_map": "Auf der Karte anzeigen",
    "memo.add_center": "Notiz in der Kartenmitte hinzufügen",
    "memo.empty":
      "Noch keine Notizen. Drücken Sie lange auf die Karte (mit der Maus: Rechtsklick) und wählen Sie „Hier Notiz hinzufügen“, oder fügen Sie mit der Schaltfläche oben eine Notiz in der Kartenmitte hinzu.",
    "memo.more": "Exportieren, importieren und alle löschen",
    "memo.save_file": "Notizen exportieren (JSON)",
    "memo.load_file": "Notizen importieren (JSON)",
    "memo.clear": "Alle Notizen löschen",
    "memo.clear_confirm":
      "Alle {{count}} Notizen werden gelöscht. Das lässt sich nicht rückgängig machen.",
    "memo.clear_confirm_one":
      "Die Notiz wird gelöscht. Das lässt sich nicht rückgängig machen.",
    "memo.clear_yes": "Alle löschen",
    "memo.cancel": "Abbrechen",
    "memo.delete_cancel": "Nicht löschen",
    "memo.storage_note":
      "Notizen werden nur in diesem Browser auf diesem Gerät gespeichert und nirgendwohin gesendet. Beim Löschen der Browserdaten gehen auch die Notizen verloren.",
    "memo.storage_unavailable":
      "Auf diesem Gerät kann nicht gespeichert werden. Die Notizen gehen beim Schließen dieser Seite verloren (zum Behalten exportieren).",
    "memo.add_here": "Hier Notiz hinzufügen",
    "memo.menu_label": "Notiz",
    "memo.out_of_range":
      "Diese Position liegt außerhalb der Karte, hier kann keine Notiz gesetzt werden",
    "memo.add_title": "Notiz hinzufügen",
    "memo.edit_title": "Notiz bearbeiten",
    "memo.label_title": "Titel",
    "memo.label_body": "Text",
    "memo.position": "Position: Breite {{lat}}, Länge {{lng}}",
    "memo.save_add": "Notiz hinzufügen",
    "memo.save_edit": "Änderungen speichern",
    "memo.delete": "Notiz löschen",
    "memo.delete_confirm":
      "Die Notiz „{{name}}“ wird gelöscht. Das lässt sich nicht rückgängig machen.",
    "memo.delete_yes": "Löschen",
    "memo.added": "Notiz „{{name}}“ hinzugefügt",
    "memo.updated": "Notiz „{{name}}“ geändert",
    "memo.deleted": "Notiz „{{name}}“ gelöscht",
    "memo.cleared": "{{count}} Notizen gelöscht",
    "memo.cleared_one": "1 Notiz gelöscht",
    "memo.shown": "Notizen werden auf der Karte angezeigt",
    "memo.hidden": "Notizen sind auf der Karte ausgeblendet (nicht gelöscht)",
    "memo.exported": "{{count}} Notizen exportiert",
    "memo.exported_one": "1 Notiz exportiert",
    "memo.imported": "{{count}} Notizen importiert",
    "memo.imported_one": "1 Notiz importiert",
    "memo.imported_skipped":
      "{{count}} Notizen importiert (ungültige Einträge übersprungen: {{skipped}})",
    "memo.imported_skipped_one":
      "1 Notiz importiert (ungültige Einträge übersprungen: {{skipped}})",
    "memo.load_none": "Es gab keine Notizen zum Importieren",
    "memo.show_place": "Auf der Karte zeigen",
    "memo.add_from_search": "Zu Notizen hinzufügen",
    "memo.added_to_notes": "Zu Notizen hinzugefügt",
    "memo.add_from_search_named": "„{{name}}“ zu den Notizen hinzufügen",
    "memo.err_limit_from_search":
      "Es sind höchstens {{count}} Notizen möglich. Löschen Sie nicht mehr benötigte Notizen, um weitere hinzuzufügen",
    "memo.sources_more": "+{{count}} weitere",
    "memo.from_search_exists":
      "Die Notiz „{{name}}“ gibt es an diesem Ort schon (nicht erneut hinzugefügt)",
    "memo.source": "Quellenangabe:",
    "memo.show_place_named": "Ort der Notiz „{{name}}“ auf der Karte zeigen",
    "memo.edit_named": "Notiz „{{name}}“ bearbeiten",
    "memo.not_saved":
      "Die Notiz „{{name}}“ konnte auf diesem Gerät nicht gespeichert werden. Sie geht beim Schließen dieser Seite verloren",
    "memo.not_saved_many":
      "Speichern auf diesem Gerät nicht möglich. Die Notizen gehen beim Schließen dieser Seite verloren",
    "memo.err_empty": "Geben Sie einen Titel oder Text ein",
    "memo.err_position": "Die Position ist ungültig",
    "memo.err_limit": "Es sind höchstens {{count}} Notizen möglich",
    "memo.err_not_found": "Diese Notiz wurde nicht gefunden",
    "memo.err_format":
      "Diese Datei ist kein Export von Kartennotizen oder beschädigt. Es wurde nichts importiert",
    "memo.err_too_large": "Die Datei ist zu groß. Es wurde nichts importiert",
    "memo.err_unknown": "Speichern nicht möglich",
    "memo.err_export": "Export nicht möglich",
    "memo.edit": "Bearbeiten",
    "memo.discard_confirm": "Nicht gespeicherte Notiz verwerfen?",
    "memo.discard_yes": "Verwerfen",
    "memo.keep_writing": "Weiterschreiben",
    "memo.move_to_center": "In die Kartenmitte verschieben",
    "memo.filter": "Notizen filtern",
    "memo.filter_none": "Keine passenden Notizen",
    "memo.undo": "Rückgängig",
    "memo.restored": "Notiz „{{name}}“ wiederhergestellt",
    "control.search_markers": "Marker suchen",
    "search.placeholder_markers": "Marker auf dieser Karte suchen",
    "search.submit": "Suchen",
    "search.empty_query": "Suchbegriff eingeben",
    "search.group_markers": "Marker auf dieser Karte",
    "search.total": "{{count}} Treffer",
    "search.total_one": "1 Treffer",
    "search.total_limit": "{{count}}+ Treffer",
    "search.no_results": "Keine Treffer für: {{query}}",
    "search.no_marker_results": "Keine Marker auf dieser Karte für: {{query}}",
    "search.more": "Mehr anzeigen (noch {{count}})",
    "search.open_marker": "Marker-Details öffnen",
    "search.clear": "Suchergebnisse löschen",
    "search.clear_with_route": "Suchergebnisse und Route löschen",
    "search.group_memos": "Kartennotizen",
    "search.open_memo": "Notiz öffnen",
    "search.markers_hidden": "Marker sind ausgeblendet",
    "search.show_markers": "Marker einblenden",
    "search.layer_hidden": "Ausgeblendete Ebene",
    "control.search": "Orte suchen",
    "search.placeholder": "Orte, Adressen, Marker suchen",
    "search.searching": "Suche läuft…",
    "search.slow": "Die Suche dauert länger als üblich",
    "search.preparing":
      "Der Suchdienst wird vorbereitet. Die erste Suche kann bis zu einer Minute dauern",
    "search.group_address": "Adressen",
    "search.group_landmark": "Bekannte Orte",
    "search.group_poi": "Geschäfte und Einrichtungen",
    "search.group_other": "Sonstiges",
    "search.best": "Bester Treffer",
    "search.outside": "Außerhalb dieser Karte",
    "search.outside_hidden":
      "Außerhalb dieser Karte (wird auf der Karte nicht angezeigt)",
    "search.opening_hours": "Öffnungszeiten",
    "search.phone": "Telefon",
    "search.website": "Webseite",
    "search.service": "Der Suchdienst",
    "search.err_unavailable": "Die Ortssuche ist im Moment nicht verfügbar",
    "search.err_rate_limited":
      "{{name}} hat das Nutzungslimit erreicht. Bitte später erneut versuchen",
    "search.err_daily_limit":
      "{{name}} hat das Tageslimit erreicht. Bitte an einem anderen Tag erneut versuchen",
    "search.err_monthly_limit": "{{name}} hat das Monatslimit erreicht",
    "search.err_unreachable":
      "Keine Verbindung. Es wurden nur die Marker auf dieser Karte durchsucht",
    "search.err_failed": "{{name}} konnte die Suche nicht ausführen",
    "search.retry": "Erneut suchen",
    "search.retry_in": "Erneute Suche in {{count}} s möglich",
    "html.attr_location": "Quellenangabe für Suche und Routen",
    "search.attr_more": "Alle anzeigen",
    "search.attr_less": "Weniger anzeigen",
    "route.open": "Route hierher berechnen",
    "route.back": "Zurück zu den Suchergebnissen",
    "route.to": "Route nach {{name}}",
    "route.show": "Route anzeigen",
    "route.origin": "Start",
    "route.origin_gps": "Aktueller Standort",
    "route.origin_center": "Kartenmitte bei der Suche",
    "route.gps_waiting": "Standort wird ermittelt…",
    "route.gps_unsupported":
      "Der Standort ist auf diesem Gerät nicht verfügbar",
    "route.gps_failed":
      "Standort nicht nutzbar ({{reason}}). Wähle einen anderen Start.",
    "route.gps_deny": "Standortzugriff nicht erlaubt",
    "route.gps_miss": "Position nicht ermittelbar",
    "route.gps_timeout": "Zeitüberschreitung",
    "route.gps_out": "Standort liegt außerhalb der Karte",
    "route.recenter": "Von der aktuellen Kartenmitte neu berechnen",
    "route.mode": "Verkehrsmittel",
    "route.mode_walk": "Zu Fuß",
    "route.mode_transit": "Bus / Bahn",
    "route.leg_walk": "Zu Fuß",
    "route.leg_bus": "Bus",
    "route.leg_rail": "Bahn",
    "route.leg_other": "Sonstiges",
    "route.searching": "Route wird berechnet…",
    "route.slow": "Die Routensuche dauert länger als üblich",
    "route.minutes": "{{count}} Min.",
    "route.km": "{{km}} km",
    "route.times": "{{start}} → {{end}}",
    "route.options": "Routenvorschläge",
    "route.steps": "Wegbeschreibung anzeigen",
    "route.none": "Keine Route gefunden",
    "route.err_failed": "Die Route konnte nicht berechnet werden",
    "route.err_unavailable": "Routen können im Moment nicht berechnet werden",
    "route.err_unreachable":
      "Keine Verbindung. Die Route konnte nicht berechnet werden",
    "route.retry": "Erneut berechnen",
    "route.clear": "Route löschen",
    "route.outside_note":
      "Außerhalb dieser Karte kann die Routenlinie von der Basiskarte abweichen",
    "html.help_etc_search_route":
      "${search.png}-Taste: Sucht Orte, Adressen und die Marker auf dieser Karte und berechnet Routen dorthin.",
    "html.help_etc_search":
      "${search.png}-Taste: Sucht Orte, Adressen und die Marker auf dieser Karte.",
    "html.help_etc_search_markers":
      "${search.png}-Taste: Durchsucht die Marker auf dieser Karte nach Name, Adresse und Beschreibung.",
    "html.help_etc_memo":
      "${memo.png}-Taste: Öffnet die Liste der Kartennotizen. Halten Sie die Karte gedrückt (mit der Maus: Rechtsklick) und wählen Sie „Hier Notiz hinzufügen“, um an dieser Stelle eine Kartennotiz zu hinterlassen. Notizen werden nur in diesem Browser auf diesem Gerät gespeichert.",
    "html.help_find_title": "Orte suchen und Wegbeschreibung abrufen",
    "html.help_find_places":
      "Tippen Sie auf die ${search.png}-Taste und geben Sie einen Ortsnamen oder eine Adresse ein. Öffnen Sie eine Ergebniszeile, um den Ort auf der Karte zu sehen.",
    "html.help_find_route":
      "Tippen Sie auf die ${search.png}-Taste und geben Sie einen Ortsnamen oder eine Adresse ein. Öffnen Sie eine Ergebniszeile, um den Ort auf der Karte zu sehen oder eine Wegbeschreibung dorthin abzurufen.",
    "html.help_find_markers":
      "Tippen Sie auf die ${search.png}-Taste und geben Sie den Namen eines Markers auf der Karte ein. Öffnen Sie eine Ergebniszeile, um ihn auf der Karte zu sehen.",
    "html.help_note_title": "Notizen hinterlassen",
    "html.help_note_content":
      "Halten Sie die Karte gedrückt (mit der Maus: Rechtsklick) und wählen Sie „Hier Notiz hinzufügen“, um dort eine Kartennotiz zu hinterlassen. Über die ${memo.png}-Taste sehen und bearbeiten Sie Ihre Notizen. Notizen werden nur in diesem Browser auf diesem Gerät gespeichert.",
    "html.help_more": "Weiterlesen",
    "html.help_less": "Weniger anzeigen",
    "html.share_note":
      "Geteilt werden nur die Kartenart und der angezeigte Ort. Nicht enthalten: {{items}}.",
    "html.share_note_search": "Suchergebnisse",
    "html.share_note_route": "Routen",
    "html.share_note_memo": "Kartennotizen",
    "html.share_note_sep": ", ",
    "control.marker_list_text": "Marker und Kartentext",
    "html.marker_list_title_text": "Marker und Kartentext",
    "marker_list.layer_unnamed": "Marker",
    "html.help_poi_annotation":
      "Auf der Karte können Texte wie übersetzte Ortsnamen oder kurze Erläuterungen (Kartentext) stehen. Tippen Sie auf einen Text mit Beschreibung, um seine Sprechblase zu öffnen.",
    "html.help_poi_annotation_list":
      "Der Kartentext steht in der Liste der ${marker_list.png}-Taste unter „Kartentext“; jede Ebene lässt sich ein- oder ausblenden.",
    "html.help_etc_attr_cache":
      "Auf dem Bildschirm mit den Karteninformationen können Sie außerdem die Kacheln der angezeigten Karte gesammelt auf dieses Gerät laden und den Cache löschen.",
    "control.zoom_in": "Vergrößern",
    "control.zoom_out": "Verkleinern",
    "control.compass_north": "Norden nach oben drehen",
    "slider.base": "Basiskarten",
    "slider.overlay": "Historische Karten / Überlagerungen",
    "slider.prev": "Vorherige Karte",
    "slider.next": "Nächste Karte",
    "menu.poi_candidates": "Standort wählen",
    "html.share_qr": "QR-Code"
  },
  es: {
    // この地図について（設定の about があるときだけ出る）
    "control.about": "Acerca de este mapa",
    "html.help_etc_about":
      "Botón ${about.png}: muestra una presentación de este mapa y enlaces relacionados.",
    // 地図メモ
    "memo.control": "Notas del mapa",
    "memo.title": "Notas del mapa",
    "memo.layer_name": "Notas del mapa",
    "annotation.layer_name": "Texto del mapa",
    "annotation.badge": "Texto del mapa",
    "memo.untitled": "(Sin título)",
    "memo.show_on_map": "Mostrar en el mapa",
    "memo.add_center": "Añadir una nota en el centro del mapa",
    "memo.empty":
      "Aún no hay notas. Mantenga pulsado el mapa (con el ratón, clic derecho) y elija «Añadir una nota aquí», o use el botón de arriba para añadir una en el centro del mapa.",
    "memo.more": "Exportar, importar y eliminar todas",
    "memo.save_file": "Exportar notas (JSON)",
    "memo.load_file": "Importar notas (JSON)",
    "memo.clear": "Eliminar todas las notas",
    "memo.clear_confirm":
      "Se eliminarán las {{count}} notas. No se puede deshacer.",
    "memo.clear_confirm_one": "Se eliminará la nota. No se puede deshacer.",
    "memo.clear_yes": "Eliminar todas",
    "memo.cancel": "Cancelar",
    "memo.delete_cancel": "No eliminar",
    "memo.storage_note":
      "Las notas se guardan solo en este navegador de este dispositivo y no se envían a ningún sitio. Si borra los datos del navegador, también se borran las notas.",
    "memo.storage_unavailable":
      "No se puede guardar en este dispositivo. Las notas se perderán al cerrar esta página (expórtelas para conservarlas).",
    "memo.add_here": "Añadir una nota aquí",
    "memo.menu_label": "Nota",
    "memo.out_of_range":
      "Esta posición está fuera del mapa, no se puede poner una nota aquí",
    "memo.add_title": "Añadir una nota",
    "memo.edit_title": "Editar nota",
    "memo.label_title": "Título",
    "memo.label_body": "Texto",
    "memo.position": "Posición: lat {{lat}}, lng {{lng}}",
    "memo.save_add": "Añadir nota",
    "memo.save_edit": "Guardar cambios",
    "memo.delete": "Eliminar nota",
    "memo.delete_confirm":
      "Se eliminará la nota «{{name}}». No se puede deshacer.",
    "memo.delete_yes": "Eliminar",
    "memo.added": "Nota «{{name}}» añadida",
    "memo.updated": "Nota «{{name}}» modificada",
    "memo.deleted": "Nota «{{name}}» eliminada",
    "memo.cleared": "{{count}} notas eliminadas",
    "memo.cleared_one": "1 nota eliminada",
    "memo.shown": "Las notas se muestran en el mapa",
    "memo.hidden": "Las notas están ocultas en el mapa (no se han eliminado)",
    "memo.exported": "{{count}} notas exportadas",
    "memo.exported_one": "1 nota exportada",
    "memo.imported": "{{count}} notas importadas",
    "memo.imported_one": "1 nota importada",
    "memo.imported_skipped":
      "{{count}} notas importadas (entradas no válidas omitidas: {{skipped}})",
    "memo.imported_skipped_one":
      "1 nota importada (entradas no válidas omitidas: {{skipped}})",
    "memo.load_none": "No había notas que importar",
    "memo.show_place": "Ver en el mapa",
    "memo.add_from_search": "Añadir a las notas",
    "memo.added_to_notes": "Añadida a las notas",
    "memo.add_from_search_named": "Añadir «{{name}}» a las notas",
    "memo.err_limit_from_search":
      "Se admiten hasta {{count}} notas. Elimina las que ya no necesites para añadir más",
    "memo.sources_more": "y {{count}} más",
    "memo.from_search_exists":
      "La nota «{{name}}» ya existe en este lugar (no se añadió de nuevo)",
    "memo.source": "Atribución:",
    "memo.show_place_named": "Ver en el mapa el lugar de la nota «{{name}}»",
    "memo.edit_named": "Editar la nota «{{name}}»",
    "memo.not_saved":
      "No se pudo guardar la nota «{{name}}» en este dispositivo. Se perderá al cerrar esta página",
    "memo.not_saved_many":
      "No se pudo guardar en este dispositivo. Las notas se perderán al cerrar esta página",
    "memo.err_empty": "Introduzca un título o un texto",
    "memo.err_position": "La posición no es válida",
    "memo.err_limit": "Se admiten hasta {{count}} notas",
    "memo.err_not_found": "No se encontró esta nota",
    "memo.err_format":
      "Este archivo no es una exportación de notas del mapa o está dañado. No se importó nada",
    "memo.err_too_large": "El archivo es demasiado grande. No se importó nada",
    "memo.err_unknown": "No se pudo guardar",
    "memo.err_export": "No se pudo exportar",
    "memo.edit": "Editar",
    "memo.discard_confirm": "¿Descartar la nota sin terminar?",
    "memo.discard_yes": "Descartar",
    "memo.keep_writing": "Seguir escribiendo",
    "memo.move_to_center": "Mover al centro del mapa",
    "memo.filter": "Filtrar notas",
    "memo.filter_none": "Ninguna nota coincide",
    "memo.undo": "Deshacer",
    "memo.restored": "Se restauró la nota «{{name}}»",
    "control.search_markers": "Buscar marcadores",
    "search.placeholder_markers": "Buscar marcadores en este mapa",
    "search.submit": "Buscar",
    "search.empty_query": "Introduzca un término de búsqueda",
    "search.group_markers": "Marcadores de este mapa",
    "search.total": "{{count}} resultados",
    "search.total_one": "1 resultado",
    "search.total_limit": "{{count}}+ resultados",
    "search.no_results": "Sin resultados para: {{query}}",
    "search.no_marker_results":
      "Ningún marcador de este mapa coincide con: {{query}}",
    "search.more": "Mostrar más (quedan {{count}})",
    "search.open_marker": "Abrir los detalles del marcador",
    "search.clear": "Borrar los resultados de la búsqueda",
    "search.clear_with_route": "Borrar los resultados y la ruta",
    "search.group_memos": "Notas del mapa",
    "search.open_memo": "Abrir la nota",
    "search.markers_hidden": "Los marcadores están ocultos",
    "search.show_markers": "Mostrar marcadores",
    "search.layer_hidden": "Capa oculta",
    "control.search": "Buscar lugares",
    "search.placeholder": "Buscar lugares, direcciones, marcadores",
    "search.searching": "Buscando…",
    "search.slow": "La búsqueda está tardando más de lo habitual",
    "search.preparing":
      "Preparando el servicio de búsqueda. La primera búsqueda puede tardar hasta un minuto",
    "search.group_address": "Direcciones",
    "search.group_landmark": "Lugares destacados",
    "search.group_poi": "Tiendas e instalaciones",
    "search.group_other": "Otros",
    "search.best": "Mejor resultado",
    "search.outside": "Fuera de este mapa",
    "search.outside_hidden": "Fuera de este mapa (no se muestra en el mapa)",
    "search.opening_hours": "Horario",
    "search.phone": "Teléfono",
    "search.website": "Sitio web",
    "search.service": "El servicio de búsqueda",
    "search.err_unavailable": "La búsqueda de lugares no está disponible ahora",
    "search.err_rate_limited":
      "{{name}} ha alcanzado su límite de uso. Inténtelo más tarde",
    "search.err_daily_limit":
      "{{name}} ha alcanzado su límite de uso diario. Inténtelo otro día",
    "search.err_monthly_limit":
      "{{name}} ha alcanzado su límite de uso mensual",
    "search.err_unreachable":
      "Sin conexión. Solo se han buscado los marcadores de este mapa",
    "search.err_failed": "{{name}} no ha podido completar la búsqueda",
    "search.retry": "Buscar de nuevo",
    "search.retry_in": "Podrá buscar de nuevo en {{count}} s",
    "html.attr_location": "Atribución de la búsqueda y las rutas",
    "search.attr_more": "Mostrar todo",
    "search.attr_less": "Mostrar menos",
    "route.open": "Cómo llegar aquí",
    "route.back": "Volver a los resultados",
    "route.to": "Ruta a {{name}}",
    "route.show": "Mostrar la ruta",
    "route.origin": "Origen",
    "route.origin_gps": "Ubicación actual",
    "route.origin_center": "Centro del mapa al buscar",
    "route.gps_waiting": "Buscando tu ubicación…",
    "route.gps_unsupported":
      "La ubicación no está disponible en este dispositivo",
    "route.gps_failed":
      "No se pudo usar tu ubicación ({{reason}}). Elige otro origen.",
    "route.gps_deny": "No se concedió el permiso de ubicación",
    "route.gps_miss": "No se pudo obtener la posición",
    "route.gps_timeout": "Se agotó el tiempo",
    "route.gps_out": "Estás fuera del mapa",
    "route.recenter": "Recalcular desde el centro actual del mapa",
    "route.mode": "Medio de transporte",
    "route.mode_walk": "A pie",
    "route.mode_transit": "Autobús / tren",
    "route.leg_walk": "A pie",
    "route.leg_bus": "Autobús",
    "route.leg_rail": "Tren",
    "route.leg_other": "Otro",
    "route.searching": "Buscando una ruta…",
    "route.slow": "La búsqueda de la ruta está tardando más de lo habitual",
    "route.minutes": "{{count}} min",
    "route.km": "{{km}} km",
    "route.times": "{{start}} → {{end}}",
    "route.options": "Rutas posibles",
    "route.steps": "Mostrar indicaciones",
    "route.none": "No se encontró ninguna ruta",
    "route.err_failed": "No se pudo calcular la ruta",
    "route.err_unavailable": "No se pueden buscar rutas ahora",
    "route.err_unreachable": "Sin conexión. No se pudo calcular la ruta",
    "route.retry": "Intentar de nuevo",
    "route.clear": "Borrar la ruta",
    "route.outside_note":
      "Fuera de este mapa, la línea de la ruta puede no coincidir con el mapa base",
    "html.help_etc_search_route":
      "Botón ${search.png}: busca lugares, direcciones y los marcadores de este mapa, y calcula rutas hasta ellos.",
    "html.help_etc_search":
      "Botón ${search.png}: busca lugares, direcciones y los marcadores de este mapa.",
    "html.help_etc_search_markers":
      "Botón ${search.png}: busca los marcadores de este mapa por nombre, dirección y descripción.",
    "html.help_etc_memo":
      "Botón ${memo.png}: abre la lista de notas del mapa. Mantenga pulsado el mapa (con el ratón, clic derecho) y elija «Añadir una nota aquí» para dejar una nota del mapa en ese lugar. Las notas se guardan solo en este navegador de este dispositivo.",
    "html.help_find_title": "Buscar lugares y obtener indicaciones",
    "html.help_find_places":
      "Pulse el botón ${search.png} e introduzca el nombre de un lugar o una dirección. Abra una fila de resultado para ver el lugar en el mapa.",
    "html.help_find_route":
      "Pulse el botón ${search.png} e introduzca el nombre de un lugar o una dirección. Abra una fila de resultado para ver el lugar en el mapa u obtener indicaciones para llegar.",
    "html.help_find_markers":
      "Pulse el botón ${search.png} e introduzca el nombre de un marcador del mapa. Abra una fila de resultado para verlo en el mapa.",
    "html.help_note_title": "Dejar notas",
    "html.help_note_content":
      "Mantenga pulsado el mapa (con el ratón, clic derecho) y elija «Añadir una nota aquí» para dejar una nota del mapa en ese lugar. El botón ${memo.png} permite ver y editar sus notas. Las notas se guardan solo en este navegador de este dispositivo.",
    "html.help_more": "Leer más",
    "html.help_less": "Mostrar menos",
    "html.share_note":
      "Solo se comparten el tipo de mapa y el lugar que está viendo. No se incluyen: {{items}}.",
    "html.share_note_search": "Resultados de búsqueda",
    "html.share_note_route": "Rutas",
    "html.share_note_memo": "Notas del mapa",
    "html.share_note_sep": ", ",
    "control.marker_list_text": "Marcadores y texto del mapa",
    "html.marker_list_title_text": "Marcadores y texto del mapa",
    "marker_list.layer_unnamed": "Marcadores",
    "html.help_poi_annotation":
      "En el mapa puede haber textos como traducciones de topónimos o breves explicaciones (texto del mapa). Pulse un texto que tenga descripción para abrir su globo.",
    "html.help_poi_annotation_list":
      "El texto del mapa aparece en la lista del botón ${marker_list.png} como «Texto del mapa», y cada capa se puede mostrar u ocultar.",
    "html.help_etc_attr_cache":
      "En la pantalla de información del mapa también puede descargar de una vez las teselas del mapa mostrado en este dispositivo y borrar la caché.",
    "control.zoom_in": "Acercar",
    "control.zoom_out": "Alejar",
    "control.compass_north": "Orientar al norte",
    "slider.base": "Mapas base",
    "slider.overlay": "Mapas históricos / superposiciones",
    "slider.prev": "Mapa anterior",
    "slider.next": "Mapa siguiente",
    "menu.poi_candidates": "Elegir un lugar",
    "html.share_qr": "Código QR"
  },
  fr: {
    // この地図について（設定の about があるときだけ出る）
    "control.about": "À propos de cette carte",
    "html.help_etc_about":
      "Bouton ${about.png} : affiche une présentation de cette carte et des liens utiles.",
    // 地図メモ
    "memo.control": "Notes de la carte",
    "memo.title": "Notes de la carte",
    "memo.layer_name": "Notes de la carte",
    "annotation.layer_name": "Texte de la carte",
    "annotation.badge": "Texte de la carte",
    "memo.untitled": "(Sans titre)",
    "memo.show_on_map": "Afficher sur la carte",
    "memo.add_center": "Ajouter une note au centre de la carte",
    "memo.empty":
      "Aucune note pour le moment. Appuyez longuement sur la carte (clic droit à la souris) et choisissez « Ajouter une note ici », ou utilisez le bouton ci-dessus pour en ajouter une au centre de la carte.",
    "memo.more": "Exporter, importer et tout supprimer",
    "memo.save_file": "Exporter les notes (JSON)",
    "memo.load_file": "Importer des notes (JSON)",
    "memo.clear": "Supprimer toutes les notes",
    "memo.clear_confirm":
      "Les {{count}} notes seront supprimées. Cette action est irréversible.",
    "memo.clear_confirm_one":
      "La note sera supprimée. Cette action est irréversible.",
    "memo.clear_yes": "Tout supprimer",
    "memo.cancel": "Annuler",
    "memo.delete_cancel": "Ne pas supprimer",
    "memo.storage_note":
      "Les notes sont enregistrées uniquement dans ce navigateur, sur cet appareil, et ne sont envoyées nulle part. Effacer les données du navigateur efface aussi les notes.",
    "memo.storage_unavailable":
      "Enregistrement impossible sur cet appareil. Les notes seront perdues à la fermeture de cette page (exportez-les pour les conserver).",
    "memo.add_here": "Ajouter une note ici",
    "memo.menu_label": "Note",
    "memo.out_of_range":
      "Cette position est hors de la carte : impossible d'y placer une note",
    "memo.add_title": "Ajouter une note",
    "memo.edit_title": "Modifier la note",
    "memo.label_title": "Titre",
    "memo.label_body": "Texte",
    "memo.position": "Position : lat. {{lat}}, long. {{lng}}",
    "memo.save_add": "Ajouter la note",
    "memo.save_edit": "Enregistrer les modifications",
    "memo.delete": "Supprimer la note",
    "memo.delete_confirm":
      "La note « {{name}} » sera supprimée. Cette action est irréversible.",
    "memo.delete_yes": "Supprimer",
    "memo.added": "Note « {{name}} » ajoutée",
    "memo.updated": "Note « {{name}} » modifiée",
    "memo.deleted": "Note « {{name}} » supprimée",
    "memo.cleared": "{{count}} notes supprimées",
    "memo.cleared_one": "1 note supprimée",
    "memo.shown": "Les notes sont affichées sur la carte",
    "memo.hidden":
      "Les notes sont masquées sur la carte (elles ne sont pas supprimées)",
    "memo.exported": "{{count}} notes exportées",
    "memo.exported_one": "1 note exportée",
    "memo.imported": "{{count}} notes importées",
    "memo.imported_one": "1 note importée",
    "memo.imported_skipped":
      "{{count}} notes importées (entrées invalides ignorées : {{skipped}})",
    "memo.imported_skipped_one":
      "1 note importée (entrées invalides ignorées : {{skipped}})",
    "memo.load_none": "Aucune note à importer",
    "memo.show_place": "Voir sur la carte",
    "memo.add_from_search": "Ajouter aux notes",
    "memo.added_to_notes": "Ajouté aux notes",
    "memo.add_from_search_named": "Ajouter « {{name}} » aux notes",
    "memo.err_limit_from_search":
      "Vous pouvez garder jusqu’à {{count}} notes. Supprimez une note inutile pour en ajouter",
    "memo.sources_more": "+{{count}} autres",
    "memo.from_search_exists":
      "La note « {{name}} » existe déjà à cet endroit (non ajoutée de nouveau)",
    "memo.source": "Attribution :",
    "memo.show_place_named":
      "Voir sur la carte le lieu de la note « {{name}} »",
    "memo.edit_named": "Modifier la note « {{name}} »",
    "memo.not_saved":
      "La note « {{name}} » n'a pas pu être enregistrée sur cet appareil. Elle sera perdue à la fermeture de cette page",
    "memo.not_saved_many":
      "Enregistrement impossible sur cet appareil. Les notes seront perdues à la fermeture de cette page",
    "memo.err_empty": "Saisissez un titre ou un texte",
    "memo.err_position": "La position n'est pas valide",
    "memo.err_limit": "Vous pouvez conserver jusqu'à {{count}} notes",
    "memo.err_not_found": "Cette note est introuvable",
    "memo.err_format":
      "Ce fichier n'est pas un export de notes de la carte ou il est endommagé. Rien n'a été importé",
    "memo.err_too_large":
      "Le fichier est trop volumineux. Rien n'a été importé",
    "memo.err_unknown": "Enregistrement impossible",
    "memo.err_export": "Export impossible",
    "memo.edit": "Modifier",
    "memo.discard_confirm": "Abandonner la note en cours ?",
    "memo.discard_yes": "Abandonner",
    "memo.keep_writing": "Continuer à écrire",
    "memo.move_to_center": "Déplacer au centre de la carte",
    "memo.filter": "Filtrer les notes",
    "memo.filter_none": "Aucune note ne correspond",
    "memo.undo": "Annuler",
    "memo.restored": "Note « {{name}} » restaurée",
    "control.search_markers": "Rechercher des marqueurs",
    "search.placeholder_markers": "Rechercher des marqueurs sur cette carte",
    "search.submit": "Rechercher",
    "search.empty_query": "Saisissez un terme de recherche",
    "search.group_markers": "Marqueurs de cette carte",
    "search.total": "{{count}} résultats",
    "search.total_one": "1 résultat",
    "search.total_limit": "{{count}}+ résultats",
    "search.no_results": "Aucun résultat pour : {{query}}",
    "search.no_marker_results":
      "Aucun marqueur de cette carte pour : {{query}}",
    "search.more": "Afficher plus ({{count}} restants)",
    "search.open_marker": "Ouvrir les détails du marqueur",
    "search.clear": "Effacer les résultats de la recherche",
    "search.clear_with_route": "Effacer les résultats et l'itinéraire",
    "search.group_memos": "Notes de la carte",
    "search.open_memo": "Ouvrir la note",
    "search.markers_hidden": "Les marqueurs sont masqués",
    "search.show_markers": "Afficher les marqueurs",
    "search.layer_hidden": "Calque masqué",
    "control.search": "Rechercher des lieux",
    "search.placeholder": "Rechercher des lieux, adresses, marqueurs",
    "search.searching": "Recherche en cours…",
    "search.slow": "La recherche prend plus de temps que d’habitude",
    "search.preparing":
      "Préparation du service de recherche. La première recherche peut prendre jusqu’à une minute",
    "search.group_address": "Adresses",
    "search.group_landmark": "Lieux connus",
    "search.group_poi": "Commerces et établissements",
    "search.group_other": "Autres",
    "search.best": "Meilleur résultat",
    "search.outside": "Hors de cette carte",
    "search.outside_hidden": "Hors de cette carte (non affiché sur la carte)",
    "search.opening_hours": "Horaires d’ouverture",
    "search.phone": "Téléphone",
    "search.website": "Site web",
    "search.service": "Le service de recherche",
    "search.err_unavailable":
      "La recherche de lieux est indisponible pour le moment",
    "search.err_rate_limited":
      "{{name}} a atteint sa limite d’utilisation. Réessayez plus tard",
    "search.err_daily_limit":
      "{{name}} a atteint sa limite d’utilisation quotidienne. Réessayez un autre jour",
    "search.err_monthly_limit":
      "{{name}} a atteint sa limite d’utilisation mensuelle",
    "search.err_unreachable":
      "Hors connexion. Seuls les marqueurs de cette carte ont été recherchés",
    "search.err_failed": "{{name}} n’a pas pu effectuer la recherche",
    "search.retry": "Rechercher à nouveau",
    "search.retry_in": "Nouvelle recherche possible dans {{count}} s",
    "html.attr_location": "Attribution de la recherche et des itinéraires",
    "search.attr_more": "Tout afficher",
    "search.attr_less": "Afficher moins",
    "route.open": "Itinéraire jusqu'ici",
    "route.back": "Retour aux résultats",
    "route.to": "Itinéraire vers {{name}}",
    "route.show": "Afficher l'itinéraire",
    "route.origin": "Départ",
    "route.origin_gps": "Position actuelle",
    "route.origin_center": "Centre de la carte lors de la recherche",
    "route.gps_waiting": "Recherche de votre position…",
    "route.gps_unsupported":
      "La position n'est pas disponible sur cet appareil",
    "route.gps_failed":
      "Position inutilisable ({{reason}}). Choisissez un autre départ.",
    "route.gps_deny": "Autorisation de position refusée",
    "route.gps_miss": "Position introuvable",
    "route.gps_timeout": "Délai dépassé",
    "route.gps_out": "Vous êtes hors de la carte",
    "route.recenter": "Recalculer depuis le centre actuel de la carte",
    "route.mode": "Mode de transport",
    "route.mode_walk": "À pied",
    "route.mode_transit": "Bus et train",
    "route.leg_walk": "À pied",
    "route.leg_bus": "Bus",
    "route.leg_rail": "Train",
    "route.leg_other": "Autre",
    "route.searching": "Recherche d'un itinéraire…",
    "route.slow":
      "La recherche d'itinéraire prend plus de temps que d'habitude",
    "route.minutes": "{{count}} min",
    "route.km": "{{km}} km",
    "route.times": "{{start}} → {{end}}",
    "route.options": "Itinéraires possibles",
    "route.steps": "Afficher les étapes",
    "route.none": "Aucun itinéraire trouvé",
    "route.err_failed": "Impossible de calculer l'itinéraire",
    "route.err_unavailable":
      "Impossible de chercher un itinéraire pour le moment",
    "route.err_unreachable":
      "Hors connexion. Impossible de calculer l'itinéraire",
    "route.retry": "Réessayer",
    "route.clear": "Effacer l'itinéraire",
    "route.outside_note":
      "Hors de cette carte, le tracé de l'itinéraire peut ne pas coïncider avec le fond de carte",
    "html.help_etc_search_route":
      "Bouton ${search.png} : recherche des lieux, des adresses et les marqueurs de cette carte, et calcule un itinéraire pour s'y rendre.",
    "html.help_etc_search":
      "Bouton ${search.png} : recherche des lieux, des adresses et les marqueurs de cette carte.",
    "html.help_etc_search_markers":
      "Bouton ${search.png} : recherche les marqueurs de cette carte par nom, adresse et description.",
    "html.help_etc_memo":
      "Bouton ${memo.png} : ouvre la liste des notes de la carte. Appuyez longuement sur la carte (clic droit avec la souris) et choisissez « Ajouter une note ici » pour laisser une note de la carte à cet endroit. Les notes sont enregistrées uniquement dans ce navigateur, sur cet appareil.",
    "html.help_find_title": "Chercher un lieu et obtenir un itinéraire",
    "html.help_find_places":
      "Touchez le bouton ${search.png} et saisissez un nom de lieu ou une adresse. Ouvrez une ligne de résultat pour voir le lieu sur la carte.",
    "html.help_find_route":
      "Touchez le bouton ${search.png} et saisissez un nom de lieu ou une adresse. Ouvrez une ligne de résultat pour voir le lieu sur la carte ou obtenir un itinéraire jusque-là.",
    "html.help_find_markers":
      "Touchez le bouton ${search.png} et saisissez le nom d’un marqueur de la carte. Ouvrez une ligne de résultat pour le voir sur la carte.",
    "html.help_note_title": "Laisser des notes",
    "html.help_note_content":
      "Appuyez longuement sur la carte (clic droit à la souris) et choisissez « Ajouter une note ici » pour laisser une note de carte à cet endroit. Le bouton ${memo.png} permet de relire et de modifier vos notes. Les notes sont enregistrées uniquement dans ce navigateur, sur cet appareil.",
    "html.help_more": "Lire la suite",
    "html.help_less": "Réduire",
    "html.share_note":
      "Seuls le type de carte et le lieu affiché sont partagés. Non inclus : {{items}}.",
    "html.share_note_search": "Résultats de recherche",
    "html.share_note_route": "Itinéraires",
    "html.share_note_memo": "Notes de la carte",
    "html.share_note_sep": ", ",
    "control.marker_list_text": "Marqueurs et texte de la carte",
    "html.marker_list_title_text": "Marqueurs et texte de la carte",
    "marker_list.layer_unnamed": "Marqueurs",
    "html.help_poi_annotation":
      "La carte peut porter des textes tels que des traductions de noms de lieux ou de courtes explications (texte de la carte). Touchez un texte qui a une description pour ouvrir sa bulle.",
    "html.help_poi_annotation_list":
      "Le texte de la carte figure dans la liste du bouton ${marker_list.png} sous « Texte de la carte » ; chaque calque peut être affiché ou masqué.",
    "html.help_etc_attr_cache":
      "L'écran d'informations de la carte permet aussi de télécharger en une fois les tuiles de la carte affichée sur cet appareil, et de vider le cache.",
    "control.zoom_in": "Zoom avant",
    "control.zoom_out": "Zoom arrière",
    "control.compass_north": "Orienter vers le nord",
    "slider.base": "Fonds de carte",
    "slider.overlay": "Cartes historiques / superpositions",
    "slider.prev": "Carte précédente",
    "slider.next": "Carte suivante",
    "menu.poi_candidates": "Choisir un lieu",
    "html.share_qr": "Code QR"
  },
  id: {
    // この地図について（設定の about があるときだけ出る）
    "control.about": "Tentang peta ini",
    "html.help_etc_about":
      "Tombol ${about.png}: menampilkan perkenalan peta ini dan tautan terkait.",
    // 地図メモ
    "memo.control": "Catatan peta",
    "memo.title": "Catatan peta",
    "memo.layer_name": "Catatan peta",
    "annotation.layer_name": "Teks peta",
    "annotation.badge": "Teks peta",
    "memo.untitled": "(Tanpa judul)",
    "memo.show_on_map": "Tampilkan di peta",
    "memo.add_center": "Tambah catatan di tengah peta",
    "memo.empty":
      "Belum ada catatan. Tekan lama pada peta (klik kanan dengan mouse) lalu pilih “Tambah catatan di sini”, atau gunakan tombol di atas untuk menambah catatan di tengah peta.",
    "memo.more": "Ekspor, impor, dan hapus semua",
    "memo.save_file": "Ekspor catatan (JSON)",
    "memo.load_file": "Impor catatan (JSON)",
    "memo.clear": "Hapus semua catatan",
    "memo.clear_confirm":
      "Semua {{count}} catatan akan dihapus. Tindakan ini tidak dapat dibatalkan.",
    "memo.clear_yes": "Hapus semua",
    "memo.cancel": "Batal",
    "memo.delete_cancel": "Jangan hapus",
    "memo.storage_note":
      "Catatan hanya disimpan di browser ini pada perangkat ini dan tidak dikirim ke mana pun. Jika data browser dihapus, catatan juga hilang.",
    "memo.storage_unavailable":
      "Tidak dapat menyimpan di perangkat ini. Catatan akan hilang saat halaman ini ditutup (ekspor untuk menyimpannya).",
    "memo.add_here": "Tambah catatan di sini",
    "memo.menu_label": "Catatan",
    "memo.out_of_range":
      "Posisi ini berada di luar peta, jadi catatan tidak dapat diletakkan di sini",
    "memo.add_title": "Tambah catatan",
    "memo.edit_title": "Ubah catatan",
    "memo.label_title": "Judul",
    "memo.label_body": "Teks",
    "memo.position": "Posisi: lintang {{lat}}, bujur {{lng}}",
    "memo.save_add": "Tambah catatan",
    "memo.save_edit": "Simpan perubahan",
    "memo.delete": "Hapus catatan",
    "memo.delete_confirm":
      "Catatan “{{name}}” akan dihapus. Tindakan ini tidak dapat dibatalkan.",
    "memo.delete_yes": "Hapus",
    "memo.added": "Catatan “{{name}}” ditambahkan",
    "memo.updated": "Catatan “{{name}}” diubah",
    "memo.deleted": "Catatan “{{name}}” dihapus",
    "memo.cleared": "{{count}} catatan dihapus",
    "memo.shown": "Catatan ditampilkan di peta",
    "memo.hidden": "Catatan disembunyikan dari peta (tidak dihapus)",
    "memo.exported": "{{count}} catatan diekspor",
    "memo.imported": "{{count}} catatan diimpor",
    "memo.imported_skipped":
      "{{count}} catatan diimpor ({{skipped}} entri tidak valid dilewati)",
    "memo.load_none": "Tidak ada catatan yang dapat diimpor",
    "memo.show_place": "Lihat di peta",
    "memo.add_from_search": "Tambahkan ke catatan",
    "memo.added_to_notes": "Sudah ditambahkan ke catatan",
    "memo.add_from_search_named": "Tambahkan “{{name}}” ke catatan",
    "memo.err_limit_from_search":
      "Catatan maksimal {{count}}. Hapus catatan yang tidak diperlukan untuk menambah lagi",
    "memo.sources_more": "+{{count}} lainnya",
    "memo.from_search_exists":
      "Catatan “{{name}}” sudah ada di tempat ini (tidak ditambahkan lagi)",
    "memo.source": "Atribusi:",
    "memo.show_place_named": "Lihat tempat catatan “{{name}}” di peta",
    "memo.edit_named": "Ubah catatan “{{name}}”",
    "memo.not_saved":
      "Catatan “{{name}}” tidak dapat disimpan di perangkat ini. Catatan akan hilang saat halaman ini ditutup",
    "memo.not_saved_many":
      "Tidak dapat menyimpan di perangkat ini. Catatan akan hilang saat halaman ini ditutup",
    "memo.err_empty": "Masukkan judul atau teks",
    "memo.err_position": "Posisi tidak valid",
    "memo.err_limit": "Catatan maksimal {{count}}",
    "memo.err_not_found": "Catatan ini tidak ditemukan",
    "memo.err_format":
      "File ini bukan hasil ekspor catatan peta atau rusak. Tidak ada yang diimpor",
    "memo.err_too_large": "File terlalu besar. Tidak ada yang diimpor",
    "memo.err_unknown": "Tidak dapat menyimpan",
    "memo.err_export": "Tidak dapat mengekspor",
    "memo.edit": "Ubah",
    "memo.discard_confirm": "Buang catatan yang belum selesai?",
    "memo.discard_yes": "Buang",
    "memo.keep_writing": "Lanjut menulis",
    "memo.move_to_center": "Pindahkan ke tengah peta",
    "memo.filter": "Saring catatan",
    "memo.filter_none": "Tidak ada catatan yang cocok",
    "memo.undo": "Urungkan",
    "memo.restored": "Catatan “{{name}}” dipulihkan",
    "control.search_markers": "Cari penanda",
    "search.placeholder_markers": "Cari penanda di peta ini",
    "search.submit": "Cari",
    "search.empty_query": "Masukkan kata pencarian",
    "search.group_markers": "Penanda di peta ini",
    "search.total": "{{count}} hasil",
    "search.total_limit": "{{count}}+ hasil",
    "search.no_results": "Tidak ada hasil untuk: {{query}}",
    "search.no_marker_results":
      "Tidak ada penanda di peta ini untuk: {{query}}",
    "search.more": "Tampilkan lagi (sisa {{count}})",
    "search.open_marker": "Buka detail penanda",
    "search.clear": "Hapus hasil pencarian",
    "search.clear_with_route": "Hapus hasil pencarian dan rute",
    "search.group_memos": "Catatan peta",
    "search.open_memo": "Buka catatan",
    "search.markers_hidden": "Penanda sedang disembunyikan",
    "search.show_markers": "Tampilkan penanda",
    "search.layer_hidden": "Lapisan tersembunyi",
    "control.search": "Cari tempat",
    "search.placeholder": "Cari tempat, alamat, penanda",
    "search.searching": "Mencari…",
    "search.slow": "Pencarian memakan waktu lebih lama dari biasanya",
    "search.preparing":
      "Menyiapkan layanan pencarian. Pencarian pertama dapat memakan waktu hingga satu menit",
    "search.group_address": "Alamat",
    "search.group_landmark": "Tempat terkenal",
    "search.group_poi": "Toko dan fasilitas",
    "search.group_other": "Lainnya",
    "search.best": "Paling sesuai",
    "search.outside": "Di luar peta ini",
    "search.outside_hidden": "Di luar peta ini (tidak ditampilkan di peta)",
    "search.opening_hours": "Jam buka",
    "search.phone": "Telepon",
    "search.website": "Situs web",
    "search.service": "Layanan pencarian",
    "search.err_unavailable": "Pencarian tempat sedang tidak tersedia",
    "search.err_rate_limited":
      "{{name}} telah mencapai batas penggunaan. Coba lagi nanti",
    "search.err_daily_limit":
      "{{name}} telah mencapai batas penggunaan harian. Coba lagi di hari lain",
    "search.err_monthly_limit":
      "{{name}} telah mencapai batas penggunaan bulanan",
    "search.err_unreachable":
      "Tidak ada koneksi. Hanya penanda di peta ini yang dicari",
    "search.err_failed": "{{name}} tidak dapat menyelesaikan pencarian",
    "search.retry": "Cari lagi",
    "search.retry_in": "Dapat mencari lagi dalam {{count}} detik",
    "html.attr_location": "Atribusi pencarian dan rute",
    "search.attr_more": "Tampilkan semua",
    "search.attr_less": "Tampilkan lebih sedikit",
    "route.open": "Cari rute ke sini",
    "route.back": "Kembali ke hasil pencarian",
    "route.to": "Rute ke {{name}}",
    "route.show": "Tampilkan rute",
    "route.origin": "Titik awal",
    "route.origin_gps": "Lokasi saat ini",
    "route.origin_center": "Pusat peta saat pencarian",
    "route.gps_waiting": "Mencari lokasi Anda…",
    "route.gps_unsupported": "Lokasi tidak tersedia di perangkat ini",
    "route.gps_failed":
      "Lokasi tidak dapat dipakai ({{reason}}). Pilih titik awal lain.",
    "route.gps_deny": "Izin lokasi tidak diberikan",
    "route.gps_miss": "Posisi tidak dapat diperoleh",
    "route.gps_timeout": "Waktu habis",
    "route.gps_out": "Anda berada di luar peta",
    "route.recenter": "Hitung ulang dari pusat peta saat ini",
    "route.mode": "Moda perjalanan",
    "route.mode_walk": "Jalan kaki",
    "route.mode_transit": "Bus / kereta",
    "route.leg_walk": "Jalan kaki",
    "route.leg_bus": "Bus",
    "route.leg_rail": "Kereta",
    "route.leg_other": "Lainnya",
    "route.searching": "Mencari rute…",
    "route.slow": "Pencarian rute memakan waktu lebih lama dari biasanya",
    "route.minutes": "{{count}} mnt",
    "route.km": "{{km}} km",
    "route.times": "{{start}} → {{end}}",
    "route.options": "Pilihan rute",
    "route.steps": "Tampilkan petunjuk arah",
    "route.none": "Rute tidak ditemukan",
    "route.err_failed": "Rute tidak dapat dicari",
    "route.err_unavailable": "Rute tidak dapat dicari saat ini",
    "route.err_unreachable": "Tidak ada koneksi. Rute tidak dapat dicari",
    "route.retry": "Coba lagi",
    "route.clear": "Hapus rute",
    "route.outside_note":
      "Di luar peta ini, garis rute bisa tidak tepat dengan peta dasar",
    "html.help_etc_search_route":
      "Tombol ${search.png}: mencari tempat, alamat, dan penanda di peta ini, serta mencari rute ke sana.",
    "html.help_etc_search":
      "Tombol ${search.png}: mencari tempat, alamat, dan penanda di peta ini.",
    "html.help_etc_search_markers":
      "Tombol ${search.png}: mencari penanda di peta ini berdasarkan nama, alamat, dan deskripsi.",
    "html.help_etc_memo":
      "Tombol ${memo.png}: membuka daftar catatan peta. Tekan lama pada peta (klik kanan dengan mouse) lalu pilih “Tambah catatan di sini” untuk meninggalkan catatan peta di tempat itu. Catatan hanya disimpan di browser ini pada perangkat ini.",
    "html.help_find_title": "Mencari tempat dan rute",
    "html.help_find_places":
      "Tekan tombol ${search.png} lalu masukkan nama tempat atau alamat. Buka baris hasil untuk melihat tempat itu di peta.",
    "html.help_find_route":
      "Tekan tombol ${search.png} lalu masukkan nama tempat atau alamat. Buka baris hasil untuk melihat tempat itu di peta atau mencari rute ke sana.",
    "html.help_find_markers":
      "Tekan tombol ${search.png} lalu masukkan nama penanda di peta. Buka baris hasil untuk melihatnya di peta.",
    "html.help_note_title": "Meninggalkan catatan",
    "html.help_note_content":
      "Tekan lama peta (klik kanan dengan mouse) lalu pilih “Tambah catatan di sini” untuk meninggalkan catatan peta di tempat itu. Tombol ${memo.png} menampilkan dan mengubah catatan Anda. Catatan hanya disimpan di browser ini pada perangkat ini.",
    "html.help_more": "Baca selengkapnya",
    "html.help_less": "Tampilkan lebih sedikit",
    "html.share_note":
      "Yang dibagikan hanya jenis peta dan tempat yang sedang dilihat. Tidak termasuk: {{items}}.",
    "html.share_note_search": "Hasil pencarian",
    "html.share_note_route": "Rute",
    "html.share_note_memo": "Catatan peta",
    "html.share_note_sep": ", ",
    "control.marker_list_text": "Penanda dan teks peta",
    "html.marker_list_title_text": "Penanda dan teks peta",
    "marker_list.layer_unnamed": "Penanda",
    "html.help_poi_annotation":
      "Di peta mungkin ada teks seperti terjemahan nama tempat atau penjelasan singkat (teks peta). Tekan teks yang memiliki deskripsi untuk membuka gelembung infonya.",
    "html.help_poi_annotation_list":
      "Teks peta tercantum sebagai “Teks peta” dalam daftar tombol ${marker_list.png}, dan setiap lapisan dapat ditampilkan atau disembunyikan.",
    "html.help_etc_attr_cache":
      "Di layar informasi peta, Anda juga dapat mengunduh sekaligus ubin peta yang ditampilkan ke perangkat ini dan menghapus cache.",
    "control.zoom_in": "Perbesar",
    "control.zoom_out": "Perkecil",
    "control.compass_north": "Arahkan ke utara",
    "slider.base": "Peta dasar",
    "slider.overlay": "Peta lama / lapisan",
    "slider.prev": "Peta sebelumnya",
    "slider.next": "Peta berikutnya",
    "menu.poi_candidates": "Pilih tempat",
    "html.share_qr": "Kode QR"
  },
  ko: {
    // この地図について（設定の about があるときだけ出る）
    "control.about": "이 지도에 대하여",
    "html.help_etc_about":
      "${about.png}버튼: 이 지도의 소개와 안내 링크가 표시됩니다.",
    // 地図メモ
    "memo.control": "지도 메모",
    "memo.title": "지도 메모",
    "memo.layer_name": "지도 메모",
    "annotation.layer_name": "지도 글자",
    "annotation.badge": "지도 글자",
    "memo.untitled": "(제목 없음)",
    "memo.show_on_map": "지도에 표시",
    "memo.add_center": "지도 중심에 메모 추가",
    "memo.empty":
      "아직 메모가 없습니다. 지도를 길게 누르고(마우스는 오른쪽 클릭) “여기에 메모 추가”를 선택하거나, 위의 버튼으로 지도 중심에 추가하세요.",
    "memo.more": "내보내기·가져오기·모두 삭제",
    "memo.save_file": "메모 내보내기(JSON)",
    "memo.load_file": "메모 가져오기(JSON)",
    "memo.clear": "메모 모두 삭제",
    "memo.clear_confirm":
      "메모 {{count}}개를 모두 삭제합니다. 되돌릴 수 없습니다.",
    "memo.clear_yes": "모두 삭제",
    "memo.cancel": "취소",
    "memo.delete_cancel": "삭제하지 않음",
    "memo.storage_note":
      "메모는 이 기기의 이 브라우저 안에만 저장되며 외부로 전송되지 않습니다. 브라우저 데이터를 지우면 메모도 사라집니다.",
    "memo.storage_unavailable":
      "이 기기에서는 저장할 수 없습니다. 이 페이지를 닫으면 메모가 사라집니다(내보내기로 보관할 수 있습니다).",
    "memo.add_here": "여기에 메모 추가",
    "memo.menu_label": "메모",
    "memo.out_of_range": "이 위치는 지도 범위 밖이어서 메모를 놓을 수 없습니다",
    "memo.add_title": "메모 추가",
    "memo.edit_title": "메모 편집",
    "memo.label_title": "제목",
    "memo.label_body": "본문",
    "memo.position": "위치: 위도 {{lat}}, 경도 {{lng}}",
    "memo.save_add": "메모 추가",
    "memo.save_edit": "변경 사항 저장",
    "memo.delete": "메모 삭제",
    "memo.delete_confirm":
      "메모 “{{name}}”을(를) 삭제합니다. 되돌릴 수 없습니다.",
    "memo.delete_yes": "삭제",
    "memo.added": "메모 “{{name}}”을(를) 추가했습니다",
    "memo.updated": "메모 “{{name}}”을(를) 수정했습니다",
    "memo.deleted": "메모 “{{name}}”을(를) 삭제했습니다",
    "memo.cleared": "메모 {{count}}개를 삭제했습니다",
    "memo.shown": "메모를 지도에 표시하고 있습니다",
    "memo.hidden": "메모를 지도에서 숨겼습니다(삭제되지 않았습니다)",
    "memo.exported": "메모 {{count}}개를 내보냈습니다",
    "memo.imported": "메모 {{count}}개를 가져왔습니다",
    "memo.imported_skipped":
      "메모 {{count}}개를 가져왔습니다(형식이 잘못된 {{skipped}}개는 건너뛰었습니다)",
    "memo.load_none": "가져올 메모가 없습니다",
    "memo.show_place": "지도에서 보기",
    "memo.add_from_search": "메모에 추가",
    "memo.added_to_notes": "메모에 추가됨",
    "memo.add_from_search_named": "“{{name}}”을(를) 메모에 추가",
    "memo.err_limit_from_search":
      "메모는 최대 {{count}}개까지 둘 수 있습니다. 필요 없는 메모를 지우면 추가할 수 있습니다",
    "memo.sources_more": "외 {{count}}건",
    "memo.from_search_exists":
      "메모 “{{name}}”은(는) 이 장소에 이미 있습니다(다시 추가하지 않았습니다)",
    "memo.source": "저작자 표시:",
    "memo.show_place_named": "메모 “{{name}}”의 장소를 지도에서 보기",
    "memo.edit_named": "메모 “{{name}}” 편집",
    "memo.not_saved":
      "메모 “{{name}}”을(를) 이 기기에 저장하지 못했습니다. 이 페이지를 닫으면 사라집니다",
    "memo.not_saved_many":
      "이 기기에 저장하지 못했습니다. 이 페이지를 닫으면 메모가 사라집니다",
    "memo.err_empty": "제목이나 본문을 입력하세요",
    "memo.err_position": "위치가 올바르지 않습니다",
    "memo.err_limit": "메모는 {{count}}개까지입니다",
    "memo.err_not_found": "이 메모를 찾을 수 없습니다",
    "memo.err_format":
      "이 파일은 지도 메모를 내보낸 파일이 아니거나 손상되었습니다. 아무것도 가져오지 않았습니다",
    "memo.err_too_large": "파일이 너무 큽니다. 아무것도 가져오지 않았습니다",
    "memo.err_unknown": "저장할 수 없습니다",
    "memo.err_export": "내보낼 수 없습니다",
    "memo.edit": "편집",
    "memo.discard_confirm": "작성 중인 메모를 버릴까요?",
    "memo.discard_yes": "버리기",
    "memo.keep_writing": "계속 작성",
    "memo.move_to_center": "지도 중심으로 이동",
    "memo.filter": "메모 필터",
    "memo.filter_none": "일치하는 메모가 없습니다",
    "memo.undo": "실행 취소",
    "memo.restored": "메모 “{{name}}”을(를) 복원했습니다",
    "control.search_markers": "마커 검색",
    "search.placeholder_markers": "이 지도의 마커 검색",
    "search.submit": "검색",
    "search.empty_query": "검색어를 입력하세요",
    "search.group_markers": "이 지도의 마커",
    "search.total": "{{count}}건",
    "search.total_limit": "{{count}}건 이상",
    "search.no_results": "검색 결과가 없습니다: {{query}}",
    "search.no_marker_results": "이 지도의 마커에서 찾지 못했습니다: {{query}}",
    "search.more": "더 보기 (남은 {{count}}건)",
    "search.open_marker": "마커 상세 정보 열기",
    "search.clear": "검색 결과 지우기",
    "search.clear_with_route": "검색 결과와 경로 지우기",
    "search.group_memos": "지도 메모",
    "search.open_memo": "메모 열기",
    "search.markers_hidden": "마커를 숨기고 있습니다",
    "search.show_markers": "마커 표시",
    "search.layer_hidden": "숨긴 레이어",
    "control.search": "장소 검색",
    "search.placeholder": "장소·주소·마커 검색",
    "search.searching": "검색 중…",
    "search.slow": "검색에 시간이 걸리고 있습니다",
    "search.preparing":
      "검색 서비스를 준비하고 있습니다. 첫 검색은 1분 정도 걸릴 수 있습니다",
    "search.group_address": "주소",
    "search.group_landmark": "명소",
    "search.group_poi": "상점·시설",
    "search.group_other": "기타",
    "search.best": "가장 유력",
    "search.outside": "지도 범위 밖",
    "search.outside_hidden": "지도 범위 밖 (지도에 표시되지 않습니다)",
    "search.opening_hours": "영업시간",
    "search.phone": "전화",
    "search.website": "웹사이트",
    "search.service": "검색 서비스",
    "search.err_unavailable": "장소 검색을 지금은 사용할 수 없습니다",
    "search.err_rate_limited":
      "{{name}}의 사용량 한도에 도달했습니다. 잠시 후 다시 시도하세요",
    "search.err_daily_limit":
      "{{name}}의 일일 사용량 한도에 도달했습니다. 다른 날 다시 시도하세요",
    "search.err_monthly_limit": "{{name}}의 월간 사용량 한도에 도달했습니다",
    "search.err_unreachable":
      "통신할 수 없습니다. 이 지도의 마커만 검색했습니다",
    "search.err_failed": "{{name}}에서 검색하지 못했습니다",
    "search.retry": "다시 검색",
    "search.retry_in": "{{count}}초 후에 다시 검색할 수 있습니다",
    "html.attr_location": "검색 및 경로의 저작자 표시",
    "search.attr_more": "모두 보기",
    "search.attr_less": "접기",
    "route.open": "여기까지의 경로 찾기",
    "route.back": "검색 결과로 돌아가기",
    "route.to": "{{name}}까지의 경로",
    "route.show": "경로 보기",
    "route.origin": "출발지",
    "route.origin_gps": "현재 위치",
    "route.origin_center": "검색했을 때의 지도 중심",
    "route.gps_waiting": "현재 위치를 확인하는 중…",
    "route.gps_unsupported": "이 기기에서는 현재 위치를 사용할 수 없습니다",
    "route.gps_failed":
      "현재 위치를 사용할 수 없습니다({{reason}}). 다른 출발지를 선택하세요.",
    "route.gps_deny": "위치 사용 권한이 없습니다",
    "route.gps_miss": "위치를 가져올 수 없습니다",
    "route.gps_timeout": "시간이 초과되었습니다",
    "route.gps_out": "현재 위치가 지도 범위 밖입니다",
    "route.recenter": "지금의 지도 중심에서 다시 찾기",
    "route.mode": "이동 수단",
    "route.mode_walk": "도보",
    "route.mode_transit": "버스·전철",
    "route.leg_walk": "도보",
    "route.leg_bus": "버스",
    "route.leg_rail": "전철",
    "route.leg_other": "기타",
    "route.searching": "경로를 찾는 중…",
    "route.slow": "경로 검색에 시간이 걸리고 있습니다",
    "route.minutes": "{{count}}분",
    "route.km": "{{km}}km",
    "route.times": "{{start}} 출발 → {{end}} 도착",
    "route.options": "경로 후보",
    "route.steps": "길 안내 보기",
    "route.none": "경로를 찾지 못했습니다",
    "route.err_failed": "경로를 찾을 수 없었습니다",
    "route.err_unavailable": "지금은 경로를 검색할 수 없습니다",
    "route.err_unreachable": "통신할 수 없습니다. 경로를 찾을 수 없었습니다",
    "route.retry": "다시 찾기",
    "route.clear": "경로 지우기",
    "route.outside_note":
      "지도 범위 밖에서는 경로의 선이 베이스맵과 어긋나 보일 수 있습니다",
    "html.help_etc_search_route":
      "${search.png}버튼: 장소·주소와 이 지도의 마커를 검색하고, 그곳까지의 경로를 찾습니다.",
    "html.help_etc_search":
      "${search.png}버튼: 장소·주소와 이 지도의 마커를 검색합니다.",
    "html.help_etc_search_markers":
      "${search.png}버튼: 이 지도의 마커를 이름, 주소, 설명으로 검색합니다.",
    "html.help_etc_memo":
      "${memo.png}버튼: 지도 메모 목록을 엽니다. 지도를 길게 누르고(마우스는 오른쪽 클릭) ‘여기에 메모 추가’를 선택하면 그 위치에 지도 메모를 남길 수 있습니다. 메모는 이 기기의 이 브라우저에만 저장됩니다.",
    "html.help_find_title": "장소 찾기·길 찾기",
    "html.help_find_places":
      "${search.png}버튼을 누르고 장소 이름이나 주소를 입력합니다. 결과 줄을 열면 지도에서 그 장소를 볼 수 있습니다.",
    "html.help_find_route":
      "${search.png}버튼을 누르고 장소 이름이나 주소를 입력합니다. 결과 줄을 열면 지도에서 그 장소를 보거나 그곳까지 가는 길을 찾을 수 있습니다.",
    "html.help_find_markers":
      "${search.png}버튼을 누르고 지도에 있는 마커의 이름을 입력합니다. 결과 줄을 열면 지도에서 그 마커를 볼 수 있습니다.",
    "html.help_note_title": "메모 남기기",
    "html.help_note_content":
      "지도를 길게 누르고(마우스는 오른쪽 클릭) “여기에 메모 추가”를 선택하면 그 장소에 지도 메모를 남길 수 있습니다. ${memo.png}버튼으로 메모를 다시 보고 고칠 수 있습니다. 메모는 이 기기의 이 브라우저에만 저장됩니다.",
    "html.help_more": "더 보기",
    "html.help_less": "접기",
    "html.share_note":
      "공유되는 것은 지도의 종류와 보고 있는 장소입니다. 포함되지 않는 것: {{items}}.",
    "html.share_note_search": "검색 결과",
    "html.share_note_route": "경로",
    "html.share_note_memo": "지도 메모",
    "html.share_note_sep": ", ",
    "control.marker_list_text": "마커와 지도 글자 목록",
    "html.marker_list_title_text": "마커와 지도 글자 목록",
    "marker_list.layer_unnamed": "마커",
    "html.help_poi_annotation":
      "지도 위에 지명의 번역이나 짧은 설명 같은 글자(지도 글자)가 놓여 있는 경우가 있습니다. 설명이 있는 글자를 누르면 말풍선이 열립니다.",
    "html.help_poi_annotation_list":
      "지도 글자는 ${marker_list.png}버튼의 목록에 ‘지도 글자’로 나열되며, 레이어별로 표시/숨기기를 전환할 수 있습니다.",
    "html.help_etc_attr_cache":
      "지도 정보 화면에서는 표시 중인 지도의 타일을 이 기기에 일괄 다운로드하거나 캐시를 삭제할 수도 있습니다.",
    "control.zoom_in": "확대",
    "control.zoom_out": "축소",
    "control.compass_north": "북쪽을 위로",
    "slider.base": "베이스맵",
    "slider.overlay": "고지도 / 중첩 지도",
    "slider.prev": "이전 지도",
    "slider.next": "다음 지도",
    "menu.poi_candidates": "스팟 선택",
    "html.share_qr": "QR 코드"
  },
  th: {
    // この地図について（設定の about があるときだけ出る）
    "control.about": "เกี่ยวกับแผนที่นี้",
    "html.help_etc_about":
      "ปุ่ม ${about.png}: แสดงคำแนะนำของแผนที่นี้ และลิงก์ที่เกี่ยวข้อง",
    // 地図メモ
    "memo.control": "บันทึกบนแผนที่",
    "memo.title": "บันทึกบนแผนที่",
    "memo.layer_name": "บันทึกบนแผนที่",
    "annotation.layer_name": "ข้อความบนแผนที่",
    "annotation.badge": "ข้อความบนแผนที่",
    "memo.untitled": "(ไม่มีชื่อเรื่อง)",
    "memo.show_on_map": "แสดงบนแผนที่",
    "memo.add_center": "เพิ่มบันทึกที่กึ่งกลางแผนที่",
    "memo.empty":
      "ยังไม่มีบันทึก กดค้างที่แผนที่ (ใช้เมาส์คลิกขวา) แล้วเลือก “เพิ่มบันทึกที่นี่” หรือใช้ปุ่มด้านบนเพื่อเพิ่มบันทึกที่กึ่งกลางแผนที่",
    "memo.more": "ส่งออก นำเข้า และลบทั้งหมด",
    "memo.save_file": "ส่งออกบันทึก (JSON)",
    "memo.load_file": "นำเข้าบันทึก (JSON)",
    "memo.clear": "ลบบันทึกทั้งหมด",
    "memo.clear_confirm":
      "จะลบบันทึกทั้งหมด {{count}} รายการ ไม่สามารถยกเลิกได้",
    "memo.clear_yes": "ลบทั้งหมด",
    "memo.cancel": "ยกเลิก",
    "memo.delete_cancel": "ไม่ลบ",
    "memo.storage_note":
      "บันทึกจะถูกเก็บไว้ในเบราว์เซอร์นี้บนอุปกรณ์นี้เท่านั้น และจะไม่ถูกส่งไปที่ใด หากล้างข้อมูลเบราว์เซอร์ บันทึกก็จะหายไปด้วย",
    "memo.storage_unavailable":
      "ไม่สามารถบันทึกบนอุปกรณ์นี้ได้ บันทึกจะหายไปเมื่อปิดหน้านี้ (ส่งออกเพื่อเก็บไว้ได้)",
    "memo.add_here": "เพิ่มบันทึกที่นี่",
    "memo.menu_label": "บันทึก",
    "memo.out_of_range": "ตำแหน่งนี้อยู่นอกแผนที่ จึงวางบันทึกที่นี่ไม่ได้",
    "memo.add_title": "เพิ่มบันทึก",
    "memo.edit_title": "แก้ไขบันทึก",
    "memo.label_title": "ชื่อเรื่อง",
    "memo.label_body": "ข้อความ",
    "memo.position": "ตำแหน่ง: ละติจูด {{lat}} ลองจิจูด {{lng}}",
    "memo.save_add": "เพิ่มบันทึก",
    "memo.save_edit": "บันทึกการเปลี่ยนแปลง",
    "memo.delete": "ลบบันทึก",
    "memo.delete_confirm": "จะลบบันทึก “{{name}}” ไม่สามารถยกเลิกได้",
    "memo.delete_yes": "ลบ",
    "memo.added": "เพิ่มบันทึก “{{name}}” แล้ว",
    "memo.updated": "แก้ไขบันทึก “{{name}}” แล้ว",
    "memo.deleted": "ลบบันทึก “{{name}}” แล้ว",
    "memo.cleared": "ลบบันทึก {{count}} รายการแล้ว",
    "memo.shown": "กำลังแสดงบันทึกบนแผนที่",
    "memo.hidden": "ซ่อนบันทึกจากแผนที่แล้ว (ยังไม่ถูกลบ)",
    "memo.exported": "ส่งออกบันทึก {{count}} รายการแล้ว",
    "memo.imported": "นำเข้าบันทึก {{count}} รายการแล้ว",
    "memo.imported_skipped":
      "นำเข้าบันทึก {{count}} รายการแล้ว (ข้าม {{skipped}} รายการที่รูปแบบไม่ถูกต้อง)",
    "memo.load_none": "ไม่มีบันทึกที่นำเข้าได้",
    "memo.show_place": "ดูบนแผนที่",
    "memo.add_from_search": "เพิ่มในบันทึก",
    "memo.added_to_notes": "เพิ่มในบันทึกแล้ว",
    "memo.add_from_search_named": "เพิ่ม “{{name}}” ในบันทึก",
    "memo.err_limit_from_search":
      "เก็บบันทึกได้สูงสุด {{count}} รายการ ลบบันทึกที่ไม่ใช้แล้วจึงจะเพิ่มได้",
    "memo.sources_more": "และอีก {{count}} รายการ",
    "memo.from_search_exists":
      "มีบันทึก “{{name}}” ที่สถานที่นี้อยู่แล้ว (ไม่ได้เพิ่มซ้ำ)",
    "memo.source": "การระบุที่มา:",
    "memo.show_place_named": "ดูสถานที่ของบันทึก “{{name}}” บนแผนที่",
    "memo.edit_named": "แก้ไขบันทึก “{{name}}”",
    "memo.not_saved":
      "ไม่สามารถบันทึก “{{name}}” บนอุปกรณ์นี้ได้ บันทึกจะหายไปเมื่อปิดหน้านี้",
    "memo.not_saved_many":
      "ไม่สามารถบันทึกบนอุปกรณ์นี้ได้ บันทึกจะหายไปเมื่อปิดหน้านี้",
    "memo.err_empty": "กรอกชื่อเรื่องหรือข้อความ",
    "memo.err_position": "ตำแหน่งไม่ถูกต้อง",
    "memo.err_limit": "เก็บบันทึกได้สูงสุด {{count}} รายการ",
    "memo.err_not_found": "ไม่พบบันทึกนี้",
    "memo.err_format":
      "ไฟล์นี้ไม่ใช่ไฟล์ส่งออกบันทึกบนแผนที่หรือเสียหาย ไม่ได้นำเข้าอะไรเลย",
    "memo.err_too_large": "ไฟล์ใหญ่เกินไป ไม่ได้นำเข้าอะไรเลย",
    "memo.err_unknown": "ไม่สามารถบันทึกได้",
    "memo.err_export": "ไม่สามารถส่งออกได้",
    "memo.edit": "แก้ไข",
    "memo.discard_confirm": "ทิ้งบันทึกที่เขียนค้างไว้หรือไม่",
    "memo.discard_yes": "ทิ้ง",
    "memo.keep_writing": "เขียนต่อ",
    "memo.move_to_center": "ย้ายไปกลางแผนที่",
    "memo.filter": "กรองบันทึก",
    "memo.filter_none": "ไม่มีบันทึกที่ตรงกัน",
    "memo.undo": "เลิกทำ",
    "memo.restored": "กู้คืนบันทึก “{{name}}” แล้ว",
    "control.search_markers": "ค้นหาหมุด",
    "search.placeholder_markers": "ค้นหาหมุดบนแผนที่นี้",
    "search.submit": "ค้นหา",
    "search.empty_query": "กรุณาป้อนคำค้นหา",
    "search.group_markers": "หมุดบนแผนที่นี้",
    "search.total": "{{count}} รายการ",
    "search.total_limit": "{{count}}+ รายการ",
    "search.no_results": "ไม่พบผลลัพธ์สำหรับ: {{query}}",
    "search.no_marker_results": "ไม่พบในหมุดของแผนที่นี้: {{query}}",
    "search.more": "แสดงเพิ่มเติม (เหลืออีก {{count}} รายการ)",
    "search.open_marker": "เปิดรายละเอียดของหมุด",
    "search.clear": "ล้างผลการค้นหา",
    "search.clear_with_route": "ล้างผลการค้นหาและเส้นทาง",
    "search.group_memos": "บันทึกบนแผนที่",
    "search.open_memo": "เปิดบันทึก",
    "search.markers_hidden": "กำลังซ่อนหมุดอยู่",
    "search.show_markers": "แสดงหมุด",
    "search.layer_hidden": "เลเยอร์ที่ซ่อนอยู่",
    "control.search": "ค้นหาสถานที่",
    "search.placeholder": "ค้นหาสถานที่ ที่อยู่ หมุด",
    "search.searching": "กำลังค้นหา…",
    "search.slow": "การค้นหาใช้เวลานานกว่าปกติ",
    "search.preparing":
      "กำลังเตรียมบริการค้นหา การค้นหาครั้งแรกอาจใช้เวลาประมาณหนึ่งนาที",
    "search.group_address": "ที่อยู่",
    "search.group_landmark": "สถานที่สำคัญ",
    "search.group_poi": "ร้านค้าและสถานที่",
    "search.group_other": "อื่น ๆ",
    "search.best": "ตรงที่สุด",
    "search.outside": "นอกขอบเขตแผนที่",
    "search.outside_hidden": "นอกขอบเขตแผนที่ (ไม่แสดงบนแผนที่)",
    "search.opening_hours": "เวลาทำการ",
    "search.phone": "โทรศัพท์",
    "search.website": "เว็บไซต์",
    "search.service": "บริการค้นหา",
    "search.err_unavailable": "ตอนนี้ยังใช้การค้นหาสถานที่ไม่ได้",
    "search.err_rate_limited":
      "{{name}}ถึงขีดจำกัดการใช้งานแล้ว โปรดลองอีกครั้งภายหลัง",
    "search.err_daily_limit":
      "{{name}}ถึงขีดจำกัดการใช้งานรายวันแล้ว โปรดลองอีกครั้งในวันอื่น",
    "search.err_monthly_limit": "{{name}}ถึงขีดจำกัดการใช้งานรายเดือนแล้ว",
    "search.err_unreachable": "ไม่สามารถเชื่อมต่อได้ ค้นหาเฉพาะหมุดบนแผนที่นี้",
    "search.err_failed": "{{name}}ไม่สามารถค้นหาได้",
    "search.retry": "ค้นหาอีกครั้ง",
    "search.retry_in": "ค้นหาอีกครั้งได้ในอีก {{count}} วินาที",
    "html.attr_location": "การระบุที่มาของการค้นหาและเส้นทาง",
    "search.attr_more": "แสดงทั้งหมด",
    "search.attr_less": "แสดงน้อยลง",
    "route.open": "ค้นหาเส้นทางมาที่นี่",
    "route.back": "กลับไปที่ผลการค้นหา",
    "route.to": "เส้นทางไป {{name}}",
    "route.show": "แสดงเส้นทาง",
    "route.origin": "จุดเริ่มต้น",
    "route.origin_gps": "ตำแหน่งปัจจุบัน",
    "route.origin_center": "กึ่งกลางแผนที่ตอนค้นหา",
    "route.gps_waiting": "กำลังหาตำแหน่งปัจจุบัน…",
    "route.gps_unsupported": "อุปกรณ์นี้ใช้ตำแหน่งปัจจุบันไม่ได้",
    "route.gps_failed":
      "ใช้ตำแหน่งปัจจุบันไม่ได้ ({{reason}}) เลือกจุดเริ่มต้นอื่นได้",
    "route.gps_deny": "ไม่ได้รับอนุญาตให้ใช้ตำแหน่ง",
    "route.gps_miss": "ไม่สามารถหาตำแหน่งได้",
    "route.gps_timeout": "หมดเวลา",
    "route.gps_out": "คุณอยู่นอกแผนที่",
    "route.recenter": "ค้นหาใหม่จากกึ่งกลางแผนที่ตอนนี้",
    "route.mode": "วิธีเดินทาง",
    "route.mode_walk": "เดินเท้า",
    "route.mode_transit": "รถบัส / รถไฟ",
    "route.leg_walk": "เดินเท้า",
    "route.leg_bus": "รถบัส",
    "route.leg_rail": "รถไฟ",
    "route.leg_other": "อื่น ๆ",
    "route.searching": "กำลังค้นหาเส้นทาง…",
    "route.slow": "การค้นหาเส้นทางใช้เวลานานกว่าปกติ",
    "route.minutes": "{{count}} นาที",
    "route.km": "{{km}} กม.",
    "route.times": "ออก {{start}} → ถึง {{end}}",
    "route.options": "ตัวเลือกเส้นทาง",
    "route.steps": "แสดงขั้นตอนการเดินทาง",
    "route.none": "ไม่พบเส้นทาง",
    "route.err_failed": "ไม่สามารถค้นหาเส้นทางได้",
    "route.err_unavailable": "ตอนนี้ค้นหาเส้นทางไม่ได้",
    "route.err_unreachable": "ไม่สามารถเชื่อมต่อได้ จึงค้นหาเส้นทางไม่ได้",
    "route.retry": "ลองอีกครั้ง",
    "route.clear": "ล้างเส้นทาง",
    "route.outside_note": "นอกขอบเขตแผนที่ เส้นทางอาจไม่ตรงกับแผนที่พื้นฐาน",
    "html.help_etc_search_route":
      "ปุ่ม ${search.png}: ค้นหาสถานที่ ที่อยู่ และหมุดบนแผนที่นี้ และค้นหาเส้นทางไปยังที่นั้น",
    "html.help_etc_search":
      "ปุ่ม ${search.png}: ค้นหาสถานที่ ที่อยู่ และหมุดบนแผนที่นี้",
    "html.help_etc_search_markers":
      "ปุ่ม ${search.png}: ค้นหาหมุดบนแผนที่นี้จากชื่อ ที่อยู่ และคำอธิบาย",
    "html.help_etc_memo":
      "ปุ่ม ${memo.png}: เปิดรายการบันทึกบนแผนที่ กดแผนที่ค้างไว้ (ถ้าใช้เมาส์ให้คลิกขวา) แล้วเลือก “เพิ่มบันทึกที่นี่” เพื่อทิ้งบันทึกบนแผนที่ไว้ที่ตำแหน่งนั้น บันทึกจะเก็บไว้ในเบราว์เซอร์นี้บนอุปกรณ์นี้เท่านั้น",
    "html.help_find_title": "ค้นหาสถานที่และเส้นทาง",
    "html.help_find_places":
      "กดปุ่ม ${search.png} แล้วใส่ชื่อสถานที่หรือที่อยู่ เปิดแถวผลลัพธ์เพื่อดูสถานที่นั้นบนแผนที่",
    "html.help_find_route":
      "กดปุ่ม ${search.png} แล้วใส่ชื่อสถานที่หรือที่อยู่ เปิดแถวผลลัพธ์เพื่อดูสถานที่นั้นบนแผนที่ หรือค้นหาเส้นทางไปที่นั่น",
    "html.help_find_markers":
      "กดปุ่ม ${search.png} แล้วใส่ชื่อหมุดบนแผนที่ เปิดแถวผลลัพธ์เพื่อดูหมุดนั้นบนแผนที่",
    "html.help_note_title": "การจดบันทึก",
    "html.help_note_content":
      "กดค้างที่แผนที่ (ใช้เมาส์คลิกขวา) แล้วเลือก “เพิ่มบันทึกที่นี่” เพื่อฝากบันทึกบนแผนที่ไว้ที่ตำแหน่งนั้น ปุ่ม ${memo.png} ใช้ดูและแก้ไขบันทึก บันทึกจะถูกเก็บไว้ในเบราว์เซอร์นี้บนอุปกรณ์นี้เท่านั้น",
    "html.help_more": "อ่านต่อ",
    "html.help_less": "ย่อ",
    "html.share_note":
      "สิ่งที่แชร์คือชนิดของแผนที่และตำแหน่งที่กำลังดูเท่านั้น ไม่รวม: {{items}}",
    "html.share_note_search": "ผลการค้นหา",
    "html.share_note_route": "เส้นทาง",
    "html.share_note_memo": "บันทึกบนแผนที่",
    "html.share_note_sep": ", ",
    "control.marker_list_text": "หมุดและข้อความบนแผนที่",
    "html.marker_list_title_text": "หมุดและข้อความบนแผนที่",
    "marker_list.layer_unnamed": "หมุด",
    "html.help_poi_annotation":
      "บนแผนที่อาจมีข้อความ เช่น คำแปลชื่อสถานที่หรือคำอธิบายสั้น ๆ (ข้อความบนแผนที่) วางอยู่ แตะข้อความที่มีคำอธิบายเพื่อเปิดกล่องข้อความ",
    "html.help_poi_annotation_list":
      "ข้อความบนแผนที่จะอยู่ในรายการของปุ่ม ${marker_list.png} ในชื่อ “ข้อความบนแผนที่” และสลับแสดง/ซ่อนได้ทีละเลเยอร์",
    "html.help_etc_attr_cache":
      "ในหน้าข้อมูลแผนที่ ยังดาวน์โหลดไทล์ของแผนที่ที่แสดงอยู่ลงในอุปกรณ์นี้พร้อมกันทั้งหมด และลบแคชได้ด้วย",
    "control.zoom_in": "ซูมเข้า",
    "control.zoom_out": "ซูมออก",
    "control.compass_north": "หันทิศเหนือขึ้นด้านบน",
    "slider.base": "แผนที่พื้นฐาน",
    "slider.overlay": "แผนที่เก่า / แผนที่ซ้อนทับ",
    "slider.prev": "แผนที่ก่อนหน้า",
    "slider.next": "แผนที่ถัดไป",
    "menu.poi_candidates": "เลือกสถานที่",
    "html.share_qr": "คิวอาร์โค้ด"
  },
  vi: {
    // この地図について（設定の about があるときだけ出る）
    "control.about": "Giới thiệu bản đồ này",
    "html.help_etc_about":
      "Nút ${about.png}: Hiển thị phần giới thiệu bản đồ này và các liên kết liên quan.",
    // 地図メモ
    "memo.control": "Ghi chú bản đồ",
    "memo.title": "Ghi chú bản đồ",
    "memo.layer_name": "Ghi chú bản đồ",
    "annotation.layer_name": "Chữ trên bản đồ",
    "annotation.badge": "Chữ trên bản đồ",
    "memo.untitled": "(Không có tiêu đề)",
    "memo.show_on_map": "Hiển thị trên bản đồ",
    "memo.add_center": "Thêm ghi chú ở giữa bản đồ",
    "memo.empty":
      "Chưa có ghi chú nào. Nhấn giữ trên bản đồ (dùng chuột thì nhấp chuột phải) rồi chọn “Thêm ghi chú tại đây”, hoặc dùng nút phía trên để thêm ghi chú ở giữa bản đồ.",
    "memo.more": "Xuất, nhập và xóa tất cả",
    "memo.save_file": "Xuất ghi chú (JSON)",
    "memo.load_file": "Nhập ghi chú (JSON)",
    "memo.clear": "Xóa tất cả ghi chú",
    "memo.clear_confirm":
      "Sẽ xóa tất cả {{count}} ghi chú. Không thể hoàn tác.",
    "memo.clear_yes": "Xóa tất cả",
    "memo.cancel": "Hủy",
    "memo.delete_cancel": "Không xóa",
    "memo.storage_note":
      "Ghi chú chỉ được lưu trong trình duyệt này trên thiết bị này và không được gửi đi đâu. Xóa dữ liệu trình duyệt cũng sẽ xóa ghi chú.",
    "memo.storage_unavailable":
      "Không thể lưu trên thiết bị này. Ghi chú sẽ mất khi đóng trang này (hãy xuất để giữ lại).",
    "memo.add_here": "Thêm ghi chú tại đây",
    "memo.menu_label": "Ghi chú",
    "memo.out_of_range":
      "Vị trí này nằm ngoài bản đồ nên không thể đặt ghi chú",
    "memo.add_title": "Thêm ghi chú",
    "memo.edit_title": "Sửa ghi chú",
    "memo.label_title": "Tiêu đề",
    "memo.label_body": "Nội dung",
    "memo.position": "Vị trí: vĩ độ {{lat}}, kinh độ {{lng}}",
    "memo.save_add": "Thêm ghi chú",
    "memo.save_edit": "Lưu thay đổi",
    "memo.delete": "Xóa ghi chú",
    "memo.delete_confirm": "Sẽ xóa ghi chú “{{name}}”. Không thể hoàn tác.",
    "memo.delete_yes": "Xóa",
    "memo.added": "Đã thêm ghi chú “{{name}}”",
    "memo.updated": "Đã sửa ghi chú “{{name}}”",
    "memo.deleted": "Đã xóa ghi chú “{{name}}”",
    "memo.cleared": "Đã xóa {{count}} ghi chú",
    "memo.shown": "Đang hiển thị ghi chú trên bản đồ",
    "memo.hidden": "Đã ẩn ghi chú khỏi bản đồ (chưa xóa)",
    "memo.exported": "Đã xuất {{count}} ghi chú",
    "memo.imported": "Đã nhập {{count}} ghi chú",
    "memo.imported_skipped":
      "Đã nhập {{count}} ghi chú (bỏ qua {{skipped}} mục không hợp lệ)",
    "memo.load_none": "Không có ghi chú nào để nhập",
    "memo.show_place": "Xem trên bản đồ",
    "memo.add_from_search": "Thêm vào ghi chú",
    "memo.added_to_notes": "Đã thêm vào ghi chú",
    "memo.add_from_search_named": "Thêm “{{name}}” vào ghi chú",
    "memo.err_limit_from_search":
      "Chỉ giữ được tối đa {{count}} ghi chú. Xóa ghi chú không cần để thêm tiếp",
    "memo.sources_more": "và {{count}} mục khác",
    "memo.from_search_exists":
      "Ghi chú “{{name}}” đã có ở nơi này (không thêm lại)",
    "memo.source": "Ghi công:",
    "memo.show_place_named": "Xem trên bản đồ vị trí của ghi chú “{{name}}”",
    "memo.edit_named": "Sửa ghi chú “{{name}}”",
    "memo.not_saved":
      "Không thể lưu ghi chú “{{name}}” trên thiết bị này. Ghi chú sẽ mất khi đóng trang này",
    "memo.not_saved_many":
      "Không thể lưu trên thiết bị này. Ghi chú sẽ mất khi đóng trang này",
    "memo.err_empty": "Hãy nhập tiêu đề hoặc nội dung",
    "memo.err_position": "Vị trí không hợp lệ",
    "memo.err_limit": "Tối đa {{count}} ghi chú",
    "memo.err_not_found": "Không tìm thấy ghi chú này",
    "memo.err_format":
      "Tệp này không phải tệp xuất ghi chú bản đồ hoặc đã bị hỏng. Chưa nhập gì cả",
    "memo.err_too_large": "Tệp quá lớn. Chưa nhập gì cả",
    "memo.err_unknown": "Không thể lưu",
    "memo.err_export": "Không thể xuất",
    "memo.edit": "Sửa",
    "memo.discard_confirm": "Bỏ ghi chú đang viết dở?",
    "memo.discard_yes": "Bỏ",
    "memo.keep_writing": "Viết tiếp",
    "memo.move_to_center": "Chuyển đến giữa bản đồ",
    "memo.filter": "Lọc ghi chú",
    "memo.filter_none": "Không có ghi chú phù hợp",
    "memo.undo": "Hoàn tác",
    "memo.restored": "Đã khôi phục ghi chú “{{name}}”",
    "control.search_markers": "Tìm điểm đánh dấu",
    "search.placeholder_markers": "Tìm điểm đánh dấu trên bản đồ này",
    "search.submit": "Tìm kiếm",
    "search.empty_query": "Hãy nhập từ khóa tìm kiếm",
    "search.group_markers": "Điểm đánh dấu trên bản đồ này",
    "search.total": "{{count}} kết quả",
    "search.total_limit": "{{count}}+ kết quả",
    "search.no_results": "Không tìm thấy kết quả cho: {{query}}",
    "search.no_marker_results":
      "Không có điểm đánh dấu nào trên bản đồ này khớp với: {{query}}",
    "search.more": "Hiển thị thêm (còn {{count}})",
    "search.open_marker": "Mở chi tiết điểm đánh dấu",
    "search.clear": "Xóa kết quả tìm kiếm",
    "search.clear_with_route": "Xóa kết quả tìm kiếm và tuyến đường",
    "search.group_memos": "Ghi chú bản đồ",
    "search.open_memo": "Mở ghi chú",
    "search.markers_hidden": "Các điểm đánh dấu đang bị ẩn",
    "search.show_markers": "Hiện các điểm đánh dấu",
    "search.layer_hidden": "Lớp đang ẩn",
    "control.search": "Tìm địa điểm",
    "search.placeholder": "Tìm địa điểm, địa chỉ, điểm đánh dấu",
    "search.searching": "Đang tìm…",
    "search.slow": "Việc tìm kiếm đang mất nhiều thời gian hơn thường lệ",
    "search.preparing":
      "Đang chuẩn bị dịch vụ tìm kiếm. Lần tìm đầu tiên có thể mất khoảng một phút",
    "search.group_address": "Địa chỉ",
    "search.group_landmark": "Địa danh nổi tiếng",
    "search.group_poi": "Cửa hàng và cơ sở",
    "search.group_other": "Khác",
    "search.best": "Phù hợp nhất",
    "search.outside": "Ngoài phạm vi bản đồ này",
    "search.outside_hidden":
      "Ngoài phạm vi bản đồ này (không hiển thị trên bản đồ)",
    "search.opening_hours": "Giờ mở cửa",
    "search.phone": "Điện thoại",
    "search.website": "Trang web",
    "search.service": "Dịch vụ tìm kiếm",
    "search.err_unavailable": "Hiện chưa dùng được tính năng tìm địa điểm",
    "search.err_rate_limited":
      "{{name}} đã đạt giới hạn sử dụng. Hãy thử lại sau",
    "search.err_daily_limit":
      "{{name}} đã đạt giới hạn sử dụng trong ngày. Hãy thử lại vào ngày khác",
    "search.err_monthly_limit": "{{name}} đã đạt giới hạn sử dụng trong tháng",
    "search.err_unreachable":
      "Không thể kết nối. Chỉ tìm các điểm đánh dấu trên bản đồ này",
    "search.err_failed": "{{name}} không thể hoàn tất việc tìm kiếm",
    "search.retry": "Tìm lại",
    "search.retry_in": "Có thể tìm lại sau {{count}} giây",
    "html.attr_location": "Ghi công cho tìm kiếm và tuyến đường",
    "search.attr_more": "Hiển thị tất cả",
    "search.attr_less": "Thu gọn",
    "route.open": "Tìm đường đến đây",
    "route.back": "Quay lại kết quả tìm kiếm",
    "route.to": "Đường đến {{name}}",
    "route.show": "Hiển thị tuyến đường",
    "route.origin": "Điểm xuất phát",
    "route.origin_gps": "Vị trí hiện tại",
    "route.origin_center": "Tâm bản đồ lúc tìm kiếm",
    "route.gps_waiting": "Đang xác định vị trí của bạn…",
    "route.gps_unsupported": "Thiết bị này không dùng được vị trí hiện tại",
    "route.gps_failed":
      "Không dùng được vị trí hiện tại ({{reason}}). Hãy chọn điểm xuất phát khác.",
    "route.gps_deny": "Chưa được cấp quyền vị trí",
    "route.gps_miss": "Không lấy được vị trí",
    "route.gps_timeout": "Hết thời gian chờ",
    "route.gps_out": "Bạn đang ở ngoài bản đồ",
    "route.recenter": "Tìm lại từ tâm bản đồ hiện tại",
    "route.mode": "Phương tiện",
    "route.mode_walk": "Đi bộ",
    "route.mode_transit": "Xe buýt / tàu",
    "route.leg_walk": "Đi bộ",
    "route.leg_bus": "Xe buýt",
    "route.leg_rail": "Tàu",
    "route.leg_other": "Khác",
    "route.searching": "Đang tìm đường…",
    "route.slow": "Việc tìm đường đang mất nhiều thời gian hơn thường lệ",
    "route.minutes": "{{count}} phút",
    "route.km": "{{km}} km",
    "route.times": "{{start}} → {{end}}",
    "route.options": "Các tuyến đường",
    "route.steps": "Hiển thị chỉ dẫn",
    "route.none": "Không tìm thấy tuyến đường",
    "route.err_failed": "Không thể tìm đường",
    "route.err_unavailable": "Hiện chưa tìm được tuyến đường",
    "route.err_unreachable": "Không có kết nối. Không thể tìm đường",
    "route.retry": "Thử lại",
    "route.clear": "Xóa tuyến đường",
    "route.outside_note":
      "Ngoài phạm vi bản đồ này, đường vẽ tuyến có thể lệch so với bản đồ nền",
    "html.help_etc_search_route":
      "Nút ${search.png}: Tìm địa điểm, địa chỉ và các điểm đánh dấu trên bản đồ này, và tìm đường đến đó.",
    "html.help_etc_search":
      "Nút ${search.png}: Tìm địa điểm, địa chỉ và các điểm đánh dấu trên bản đồ này.",
    "html.help_etc_search_markers":
      "Nút ${search.png}: Tìm các điểm đánh dấu trên bản đồ này theo tên, địa chỉ và mô tả.",
    "html.help_etc_memo":
      "Nút ${memo.png}: Mở danh sách ghi chú bản đồ. Nhấn giữ trên bản đồ (với chuột thì nhấp phải) rồi chọn “Thêm ghi chú tại đây” để để lại ghi chú bản đồ ở vị trí đó. Ghi chú chỉ được lưu trong trình duyệt này trên thiết bị này.",
    "html.help_find_title": "Tìm địa điểm và chỉ đường",
    "html.help_find_places":
      "Nhấn nút ${search.png} rồi nhập tên địa điểm hoặc địa chỉ. Mở một dòng kết quả để xem địa điểm đó trên bản đồ.",
    "html.help_find_route":
      "Nhấn nút ${search.png} rồi nhập tên địa điểm hoặc địa chỉ. Mở một dòng kết quả để xem địa điểm đó trên bản đồ hoặc chỉ đường đến đó.",
    "html.help_find_markers":
      "Nhấn nút ${search.png} rồi nhập tên một điểm đánh dấu trên bản đồ. Mở một dòng kết quả để xem điểm đó trên bản đồ.",
    "html.help_note_title": "Để lại ghi chú",
    "html.help_note_content":
      "Nhấn giữ bản đồ (chuột phải nếu dùng chuột) rồi chọn “Thêm ghi chú tại đây” để để lại ghi chú bản đồ tại vị trí đó. Nút ${memo.png} giúp xem và sửa ghi chú. Ghi chú chỉ được lưu trong trình duyệt này trên thiết bị này.",
    "html.help_more": "Xem thêm",
    "html.help_less": "Thu gọn",
    "html.share_note":
      "Chỉ chia sẻ loại bản đồ và vị trí đang xem. Không bao gồm: {{items}}.",
    "html.share_note_search": "Kết quả tìm kiếm",
    "html.share_note_route": "Tuyến đường",
    "html.share_note_memo": "Ghi chú bản đồ",
    "html.share_note_sep": ", ",
    "control.marker_list_text": "Điểm đánh dấu và chữ trên bản đồ",
    "html.marker_list_title_text": "Điểm đánh dấu và chữ trên bản đồ",
    "marker_list.layer_unnamed": "Điểm đánh dấu",
    "html.help_poi_annotation":
      "Trên bản đồ có thể có các dòng chữ như bản dịch tên địa danh hoặc lời giải thích ngắn (chữ trên bản đồ). Nhấn vào chữ có phần mô tả để mở bong bóng thông tin.",
    "html.help_poi_annotation_list":
      "Chữ trên bản đồ được liệt kê là “Chữ trên bản đồ” trong danh sách của nút ${marker_list.png}, và có thể bật/tắt hiển thị cho từng lớp.",
    "html.help_etc_attr_cache":
      "Trong màn hình thông tin bản đồ, bạn cũng có thể tải hàng loạt các ô của bản đồ đang hiển thị về thiết bị này và xóa bộ nhớ đệm.",
    "control.zoom_in": "Phóng to",
    "control.zoom_out": "Thu nhỏ",
    "control.compass_north": "Hướng bắc lên trên",
    "slider.base": "Bản đồ nền",
    "slider.overlay": "Bản đồ cũ / lớp phủ",
    "slider.prev": "Bản đồ trước",
    "slider.next": "Bản đồ tiếp theo",
    "menu.poi_candidates": "Chọn điểm đánh dấu",
    "html.share_qr": "Mã QR"
  },
  zh: {
    // この地図について（設定の about があるときだけ出る）
    "control.about": "关于此地图",
    "html.help_etc_about": "${about.png}按钮: 显示此地图的介绍和相关链接。",
    // 地図メモ
    "memo.control": "地图备忘",
    "memo.title": "地图备忘",
    "memo.layer_name": "地图备忘",
    "annotation.layer_name": "地图文字",
    "annotation.badge": "地图文字",
    "memo.untitled": "（无标题）",
    "memo.show_on_map": "在地图上显示",
    "memo.add_center": "在地图中心添加备忘",
    "memo.empty":
      "还没有备忘。长按地图（鼠标请右键单击），选择“在此添加备忘”，或使用上方按钮在地图中心添加。",
    "memo.more": "导出、导入和全部删除",
    "memo.save_file": "导出备忘（JSON）",
    "memo.load_file": "导入备忘（JSON）",
    "memo.clear": "删除所有备忘",
    "memo.clear_confirm": "将删除全部 {{count}} 条备忘，无法恢复。",
    "memo.clear_yes": "全部删除",
    "memo.cancel": "取消",
    "memo.delete_cancel": "不删除",
    "memo.storage_note":
      "备忘仅保存在此设备的此浏览器中，不会发送到任何地方。清除浏览器数据时备忘也会被清除。",
    "memo.storage_unavailable":
      "此设备无法保存。关闭此页面后备忘将丢失（可通过导出保留）。",
    "memo.add_here": "在此添加备忘",
    "memo.menu_label": "备忘",
    "memo.out_of_range": "此位置在地图范围之外，无法放置备忘",
    "memo.add_title": "添加备忘",
    "memo.edit_title": "编辑备忘",
    "memo.label_title": "标题",
    "memo.label_body": "正文",
    "memo.position": "位置：纬度 {{lat}}，经度 {{lng}}",
    "memo.save_add": "添加备忘",
    "memo.save_edit": "保存修改",
    "memo.delete": "删除备忘",
    "memo.delete_confirm": "将删除备忘“{{name}}”，无法恢复。",
    "memo.delete_yes": "删除",
    "memo.added": "已添加备忘“{{name}}”",
    "memo.updated": "已修改备忘“{{name}}”",
    "memo.deleted": "已删除备忘“{{name}}”",
    "memo.cleared": "已删除 {{count}} 条备忘",
    "memo.shown": "备忘已显示在地图上",
    "memo.hidden": "备忘已从地图隐藏（并未删除）",
    "memo.exported": "已导出 {{count}} 条备忘",
    "memo.imported": "已导入 {{count}} 条备忘",
    "memo.imported_skipped":
      "已导入 {{count}} 条备忘（跳过了 {{skipped}} 条格式不正确的内容）",
    "memo.load_none": "没有可导入的备忘",
    "memo.show_place": "在地图上查看",
    "memo.add_from_search": "添加到备忘",
    "memo.added_to_notes": "已添加到备忘",
    "memo.add_from_search_named": "将“{{name}}”添加到备忘",
    "memo.err_limit_from_search":
      "备忘最多 {{count}} 条。删除不需要的备忘后即可继续添加",
    "memo.sources_more": "另有 {{count}} 条",
    "memo.from_search_exists": "备忘“{{name}}”在此处已存在（未重复添加）",
    "memo.source": "署名：",
    "memo.show_place_named": "在地图上查看备忘“{{name}}”的位置",
    "memo.edit_named": "编辑备忘“{{name}}”",
    "memo.not_saved": "备忘“{{name}}”无法保存到此设备。关闭此页面后将丢失",
    "memo.not_saved_many": "无法保存到此设备。关闭此页面后备忘将丢失",
    "memo.err_empty": "请输入标题或正文",
    "memo.err_position": "位置无效",
    "memo.err_limit": "备忘最多 {{count}} 条",
    "memo.err_not_found": "找不到此备忘",
    "memo.err_format": "此文件不是地图备忘的导出文件，或已损坏。未导入任何内容",
    "memo.err_too_large": "文件过大。未导入任何内容",
    "memo.err_unknown": "无法保存",
    "memo.err_export": "无法导出",
    "memo.edit": "编辑",
    "memo.discard_confirm": "要放弃未写完的备忘吗？",
    "memo.discard_yes": "放弃",
    "memo.keep_writing": "继续编辑",
    "memo.move_to_center": "移到地图中心",
    "memo.filter": "筛选备忘",
    "memo.filter_none": "没有符合的备忘",
    "memo.undo": "撤销",
    "memo.restored": "已恢复备忘“{{name}}”",
    "control.search_markers": "搜索标记",
    "search.placeholder_markers": "搜索此地图上的标记",
    "search.submit": "搜索",
    "search.empty_query": "请输入搜索词",
    "search.group_markers": "此地图上的标记",
    "search.total": "{{count}} 条",
    "search.total_limit": "{{count}} 条以上",
    "search.no_results": "未找到结果：{{query}}",
    "search.no_marker_results": "此地图的标记中未找到：{{query}}",
    "search.more": "显示更多（剩余 {{count}} 条）",
    "search.open_marker": "打开标记的详细信息",
    "search.clear": "清除搜索结果",
    "search.clear_with_route": "清除搜索结果和路线",
    "search.group_memos": "地图备忘",
    "search.open_memo": "打开备忘",
    "search.markers_hidden": "标记已隐藏",
    "search.show_markers": "显示标记",
    "search.layer_hidden": "已隐藏的图层",
    "control.search": "搜索地点",
    "search.placeholder": "搜索地点、地址、标记",
    "search.searching": "正在搜索…",
    "search.slow": "搜索耗时较长",
    "search.preparing": "正在准备搜索服务。首次搜索可能需要一分钟左右",
    "search.group_address": "地址",
    "search.group_landmark": "著名地点",
    "search.group_poi": "店铺·设施",
    "search.group_other": "其他",
    "search.best": "最匹配",
    "search.outside": "地图范围外",
    "search.outside_hidden": "地图范围外（不会显示在地图上）",
    "search.opening_hours": "营业时间",
    "search.phone": "电话",
    "search.website": "网站",
    "search.service": "搜索服务",
    "search.err_unavailable": "地点搜索暂时无法使用",
    "search.err_rate_limited": "{{name}}已达到使用量上限。请稍后再试",
    "search.err_daily_limit": "{{name}}已达到每日使用量上限。请改日再试",
    "search.err_monthly_limit": "{{name}}已达到每月使用量上限",
    "search.err_unreachable": "无法通信。仅搜索了此地图上的标记",
    "search.err_failed": "{{name}}未能完成搜索",
    "search.retry": "重新搜索",
    "search.retry_in": "{{count}} 秒后可以重新搜索",
    "html.attr_location": "搜索和路线的署名",
    "search.attr_more": "显示全部",
    "search.attr_less": "收起",
    "route.open": "查询到这里的路线",
    "route.back": "返回搜索结果",
    "route.to": "到 {{name}} 的路线",
    "route.show": "显示路线",
    "route.origin": "出发地",
    "route.origin_gps": "当前位置",
    "route.origin_center": "搜索时的地图中心",
    "route.gps_waiting": "正在获取当前位置…",
    "route.gps_unsupported": "此设备无法使用当前位置",
    "route.gps_failed": "无法使用当前位置（{{reason}}）。可选择其他出发地。",
    "route.gps_deny": "未获得位置权限",
    "route.gps_miss": "无法获取位置",
    "route.gps_timeout": "获取超时",
    "route.gps_out": "当前位置在地图范围之外",
    "route.recenter": "从现在的地图中心重新查询",
    "route.mode": "出行方式",
    "route.mode_walk": "步行",
    "route.mode_transit": "公交·电车",
    "route.leg_walk": "步行",
    "route.leg_bus": "公交",
    "route.leg_rail": "电车",
    "route.leg_other": "其他",
    "route.searching": "正在查询路线…",
    "route.slow": "路线查询比平时花的时间长",
    "route.minutes": "{{count}} 分钟",
    "route.km": "{{km}} 公里",
    "route.times": "{{start}} 出发 → {{end}} 到达",
    "route.options": "路线方案",
    "route.steps": "显示路线指引",
    "route.none": "没有找到路线",
    "route.err_failed": "无法查询路线",
    "route.err_unavailable": "暂时无法查询路线",
    "route.err_unreachable": "无法通信。无法查询路线",
    "route.retry": "重试",
    "route.clear": "清除路线",
    "route.outside_note": "在地图范围外，路线的线条可能与底图有偏差",
    "html.help_etc_search_route":
      "${search.png}按钮：搜索地点、地址以及此地图上的标记，并查询前往该处的路线。",
    "html.help_etc_search":
      "${search.png}按钮：搜索地点、地址以及此地图上的标记。",
    "html.help_etc_search_markers":
      "${search.png}按钮：按名称、地址和说明搜索此地图上的标记。",
    "html.help_etc_memo":
      "${memo.png}按钮：打开地图备忘的列表。长按地图（用鼠标则右键单击）并选择“在此添加备忘”，即可在该位置留下地图备忘。备忘只保存在这台设备的这个浏览器中。",
    "html.help_find_title": "查找地点・查询路线",
    "html.help_find_places":
      "点击${search.png}按钮，输入地点名称或地址。展开结果行，即可在地图上查看该地点。",
    "html.help_find_route":
      "点击${search.png}按钮，输入地点名称或地址。展开结果行，即可在地图上查看该地点，或查询前往的路线。",
    "html.help_find_markers":
      "点击${search.png}按钮，输入地图上标记的名称。展开结果行，即可在地图上查看该标记。",
    "html.help_note_title": "留下备忘",
    "html.help_note_content":
      "长按地图（鼠标为右键单击），选择“在此添加备忘”，即可在该位置留下地图备忘。通过${memo.png}按钮可以查看和修改备忘。备忘只保存在此设备的此浏览器中。",
    "html.help_more": "展开",
    "html.help_less": "收起",
    "html.share_note":
      "分享的只有地图类型和当前查看的位置。不包括：{{items}}。",
    "html.share_note_search": "搜索结果",
    "html.share_note_route": "路线",
    "html.share_note_memo": "地图备忘",
    "html.share_note_sep": "、",
    "control.marker_list_text": "标记和地图文字",
    "html.marker_list_title_text": "标记和地图文字",
    "marker_list.layer_unnamed": "标记",
    "html.help_poi_annotation":
      "地图上可能放有地名译文或简短说明等文字（地图文字）。点击带有说明的文字，会打开气泡。",
    "html.help_poi_annotation_list":
      "地图文字会以“地图文字”之名列在${marker_list.png}按钮的列表中，可按图层切换显示/隐藏。",
    "html.help_etc_attr_cache":
      "在地图信息界面中，还可以把显示中地图的瓦片批量下载到本设备，也可以删除缓存。",
    "control.zoom_in": "放大",
    "control.zoom_out": "缩小",
    "control.compass_north": "正北朝上",
    "slider.base": "底图",
    "slider.overlay": "历史地图 / 叠加地图",
    "slider.prev": "上一张地图",
    "slider.next": "下一张地图",
    "menu.poi_candidates": "选择场所",
    "html.share_qr": "二维码"
  },
  "zh-TW": {
    // この地図について（設定の about があるときだけ出る）
    "control.about": "關於此地圖",
    "html.help_etc_about": "${about.png}按鈕：顯示此地圖的介紹與相關連結。",
    // 地図メモ
    "memo.control": "地圖備忘",
    "memo.title": "地圖備忘",
    "memo.layer_name": "地圖備忘",
    "annotation.layer_name": "地圖文字",
    "annotation.badge": "地圖文字",
    "memo.untitled": "（無標題）",
    "memo.show_on_map": "在地圖上顯示",
    "memo.add_center": "在地圖中心新增備忘",
    "memo.empty":
      "還沒有備忘。長按地圖（滑鼠請按右鍵），選擇「在此新增備忘」，或使用上方按鈕在地圖中心新增。",
    "memo.more": "匯出、匯入與全部刪除",
    "memo.save_file": "匯出備忘（JSON）",
    "memo.load_file": "匯入備忘（JSON）",
    "memo.clear": "刪除所有備忘",
    "memo.clear_confirm": "將刪除全部 {{count}} 則備忘，無法復原。",
    "memo.clear_yes": "全部刪除",
    "memo.cancel": "取消",
    "memo.delete_cancel": "不刪除",
    "memo.storage_note":
      "備忘僅儲存在此裝置的此瀏覽器中，不會傳送到任何地方。清除瀏覽器資料時備忘也會被清除。",
    "memo.storage_unavailable":
      "此裝置無法儲存。關閉此頁面後備忘將消失（可透過匯出保留）。",
    "memo.add_here": "在此新增備忘",
    "memo.menu_label": "備忘",
    "memo.out_of_range": "此位置在地圖範圍之外，無法放置備忘",
    "memo.add_title": "新增備忘",
    "memo.edit_title": "編輯備忘",
    "memo.label_title": "標題",
    "memo.label_body": "內文",
    "memo.position": "位置：緯度 {{lat}}，經度 {{lng}}",
    "memo.save_add": "新增備忘",
    "memo.save_edit": "儲存變更",
    "memo.delete": "刪除備忘",
    "memo.delete_confirm": "將刪除備忘「{{name}}」，無法復原。",
    "memo.delete_yes": "刪除",
    "memo.added": "已新增備忘「{{name}}」",
    "memo.updated": "已修改備忘「{{name}}」",
    "memo.deleted": "已刪除備忘「{{name}}」",
    "memo.cleared": "已刪除 {{count}} 則備忘",
    "memo.shown": "備忘已顯示在地圖上",
    "memo.hidden": "備忘已從地圖隱藏（並未刪除）",
    "memo.exported": "已匯出 {{count}} 則備忘",
    "memo.imported": "已匯入 {{count}} 則備忘",
    "memo.imported_skipped":
      "已匯入 {{count}} 則備忘（略過了 {{skipped}} 筆格式不正確的內容）",
    "memo.load_none": "沒有可匯入的備忘",
    "memo.show_place": "在地圖上查看",
    "memo.add_from_search": "加入備忘",
    "memo.added_to_notes": "已加入備忘",
    "memo.add_from_search_named": "將「{{name}}」加入備忘",
    "memo.err_limit_from_search":
      "備忘最多 {{count}} 則。刪除不需要的備忘後即可繼續加入",
    "memo.sources_more": "另有 {{count}} 則",
    "memo.from_search_exists": "備忘「{{name}}」在此處已存在（未重複加入）",
    "memo.source": "署名：",
    "memo.show_place_named": "在地圖上查看備忘「{{name}}」的位置",
    "memo.edit_named": "編輯備忘「{{name}}」",
    "memo.not_saved": "備忘「{{name}}」無法儲存到此裝置。關閉此頁面後將消失",
    "memo.not_saved_many": "無法儲存到此裝置。關閉此頁面後備忘將消失",
    "memo.err_empty": "請輸入標題或內文",
    "memo.err_position": "位置無效",
    "memo.err_limit": "備忘最多 {{count}} 則",
    "memo.err_not_found": "找不到此備忘",
    "memo.err_format": "此檔案不是地圖備忘的匯出檔，或已損毀。未匯入任何內容",
    "memo.err_too_large": "檔案過大。未匯入任何內容",
    "memo.err_unknown": "無法儲存",
    "memo.err_export": "無法匯出",
    "memo.edit": "編輯",
    "memo.discard_confirm": "要捨棄未寫完的備忘嗎？",
    "memo.discard_yes": "捨棄",
    "memo.keep_writing": "繼續編輯",
    "memo.move_to_center": "移到地圖中心",
    "memo.filter": "篩選備忘",
    "memo.filter_none": "沒有符合的備忘",
    "memo.undo": "復原",
    "memo.restored": "已還原備忘「{{name}}」",
    "control.search_markers": "搜尋標記",
    "search.placeholder_markers": "搜尋此地圖上的標記",
    "search.submit": "搜尋",
    "search.empty_query": "請輸入搜尋詞",
    "search.group_markers": "此地圖上的標記",
    "search.total": "{{count}} 筆",
    "search.total_limit": "{{count}} 筆以上",
    "search.no_results": "找不到結果：{{query}}",
    "search.no_marker_results": "此地圖的標記中找不到：{{query}}",
    "search.more": "顯示更多（剩餘 {{count}} 筆）",
    "search.open_marker": "開啟標記的詳細資訊",
    "search.clear": "清除搜尋結果",
    "search.clear_with_route": "清除搜尋結果和路線",
    "search.group_memos": "地圖備忘",
    "search.open_memo": "開啟備忘",
    "search.markers_hidden": "標記已隱藏",
    "search.show_markers": "顯示標記",
    "search.layer_hidden": "已隱藏的圖層",
    "control.search": "搜尋地點",
    "search.placeholder": "搜尋地點、地址、標記",
    "search.searching": "正在搜尋…",
    "search.slow": "搜尋花費較長時間",
    "search.preparing": "正在準備搜尋服務。首次搜尋可能需要一分鐘左右",
    "search.group_address": "地址",
    "search.group_landmark": "著名地點",
    "search.group_poi": "店鋪·設施",
    "search.group_other": "其他",
    "search.best": "最符合",
    "search.outside": "地圖範圍外",
    "search.outside_hidden": "地圖範圍外（不會顯示在地圖上）",
    "search.opening_hours": "營業時間",
    "search.phone": "電話",
    "search.website": "網站",
    "search.service": "搜尋服務",
    "search.err_unavailable": "地點搜尋暫時無法使用",
    "search.err_rate_limited": "{{name}}已達到使用量上限。請稍後再試",
    "search.err_daily_limit": "{{name}}已達到每日使用量上限。請改日再試",
    "search.err_monthly_limit": "{{name}}已達到每月使用量上限",
    "search.err_unreachable": "無法通訊。僅搜尋了此地圖上的標記",
    "search.err_failed": "{{name}}未能完成搜尋",
    "search.retry": "重新搜尋",
    "search.retry_in": "{{count}} 秒後可以重新搜尋",
    "html.attr_location": "搜尋與路線的署名",
    "search.attr_more": "顯示全部",
    "search.attr_less": "收合",
    "route.open": "查詢到這裡的路線",
    "route.back": "返回搜尋結果",
    "route.to": "到 {{name}} 的路線",
    "route.show": "顯示路線",
    "route.origin": "出發地",
    "route.origin_gps": "目前位置",
    "route.origin_center": "搜尋時的地圖中心",
    "route.gps_waiting": "正在取得目前位置…",
    "route.gps_unsupported": "此裝置無法使用目前位置",
    "route.gps_failed": "無法使用目前位置（{{reason}}）。可選擇其他出發地。",
    "route.gps_deny": "未取得位置權限",
    "route.gps_miss": "無法取得位置",
    "route.gps_timeout": "取得逾時",
    "route.gps_out": "目前位置在地圖範圍之外",
    "route.recenter": "從現在的地圖中心重新查詢",
    "route.mode": "交通方式",
    "route.mode_walk": "步行",
    "route.mode_transit": "公車·電車",
    "route.leg_walk": "步行",
    "route.leg_bus": "公車",
    "route.leg_rail": "電車",
    "route.leg_other": "其他",
    "route.searching": "正在查詢路線…",
    "route.slow": "路線查詢比平時花的時間長",
    "route.minutes": "{{count}} 分鐘",
    "route.km": "{{km}} 公里",
    "route.times": "{{start}} 出發 → {{end}} 抵達",
    "route.options": "路線方案",
    "route.steps": "顯示路線指引",
    "route.none": "找不到路線",
    "route.err_failed": "無法查詢路線",
    "route.err_unavailable": "暫時無法查詢路線",
    "route.err_unreachable": "無法通訊。無法查詢路線",
    "route.retry": "重試",
    "route.clear": "清除路線",
    "route.outside_note": "在地圖範圍外，路線的線條可能與底圖有偏差",
    "html.help_etc_search_route":
      "${search.png}按鈕：搜尋地點、地址以及此地圖上的標記，並查詢前往該處的路線。",
    "html.help_etc_search":
      "${search.png}按鈕：搜尋地點、地址以及此地圖上的標記。",
    "html.help_etc_search_markers":
      "${search.png}按鈕：依名稱、地址和說明搜尋此地圖上的標記。",
    "html.help_etc_memo":
      "${memo.png}按鈕：開啟地圖備忘的清單。長按地圖（使用滑鼠則按右鍵），選擇「在此新增備忘」，即可在該位置留下地圖備忘。備忘只會儲存在這台裝置的這個瀏覽器中。",
    "html.help_find_title": "尋找地點・查詢路線",
    "html.help_find_places":
      "點按${search.png}按鈕，輸入地點名稱或地址。展開結果列，即可在地圖上查看該地點。",
    "html.help_find_route":
      "點按${search.png}按鈕，輸入地點名稱或地址。展開結果列，即可在地圖上查看該地點，或查詢前往的路線。",
    "html.help_find_markers":
      "點按${search.png}按鈕，輸入地圖上標記的名稱。展開結果列，即可在地圖上查看該標記。",
    "html.help_note_title": "留下備忘",
    "html.help_note_content":
      "長按地圖（滑鼠為按右鍵），選擇「在此新增備忘」，即可在該位置留下地圖備忘。透過${memo.png}按鈕可以查看和修改備忘。備忘只儲存在此裝置的此瀏覽器中。",
    "html.help_more": "展開",
    "html.help_less": "收合",
    "html.share_note":
      "分享的只有地圖種類和目前檢視的位置。不包括：{{items}}。",
    "html.share_note_search": "搜尋結果",
    "html.share_note_route": "路線",
    "html.share_note_memo": "地圖備忘",
    "html.share_note_sep": "、",
    "control.marker_list_text": "標記和地圖文字",
    "html.marker_list_title_text": "標記和地圖文字",
    "marker_list.layer_unnamed": "標記",
    "html.help_poi_annotation":
      "地圖上可能放有地名譯文或簡短說明等文字（地圖文字）。點按附有說明的文字，會開啟氣泡視窗。",
    "html.help_poi_annotation_list":
      "地圖文字會以「地圖文字」之名列在${marker_list.png}按鈕的清單中，可按圖層切換顯示/隱藏。",
    "html.help_etc_attr_cache":
      "在地圖資訊畫面中，也可以將顯示中地圖的圖磚批次下載到本裝置，並可刪除快取。",
    "control.zoom_in": "放大",
    "control.zoom_out": "縮小",
    "control.compass_north": "北方朝上",
    "slider.base": "底圖",
    "slider.overlay": "古地圖 / 疊圖",
    "slider.prev": "上一張地圖",
    "slider.next": "下一張地圖",
    "menu.poi_candidates": "選擇景點",
    "html.share_qr": "QR 碼"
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

/** 件数が 1 のときの単数形（`<key>_one`）を持つ言語。 */
const SINGULAR_LANGS = new Set(["en", "de", "es", "fr"]);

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
  // 件数が 1 のときだけ、単数形（`<key>_one`）があればそれを使う。単数形を持つ言語（SINGULAR_LANGS）だけ。
  // ほかの言語は、辞書が en と重ねてあるので en の単数形が混ざらないよう、見に行かない
  const one =
    option && option.count === 1 && SINGULAR_LANGS.has(lang.split("-")[0])
      ? dict[`${key}_one`]
      : undefined;
  const raw = one ?? dict[key] ?? STRINGS.en[key] ?? key;
  const nested = expandNesting(raw, dict);
  return option ? interpolate(nested, option) : nested;
}
