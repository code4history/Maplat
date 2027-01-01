// <maplat-ui> の Shadow DOM の CSS。見た目は旧 UI（src/styles/maplat-specific.scss の
// .ol-control・.ol-slidernew・.map-title・.modal・マーカー一覧（.list-group-item.layer 等）、
// src/styles/contextmenu.scss の .ol-ctx-menu-container、OpenLayers の ol.css の .ol-control）に寄せた。
//
// 規則: 層 A（<maplat-app>）の中身の DOM・class には CSS を当てない。当てるのは
// スロットに差した要素そのものの箱（::slotted）だけ。
//
// 地図の切り替えスライダーの見た目は、`slider.ts` の暫定の `<style>` からここへ移した。
// 数値は `SLIDER_TUNING` から埋め込む（1 か所）。
// 注意（数値の調整のとき）: 埋め込みはこのモジュールを読み込んだ時の値で 1 回だけ行う。実行中に
// `SLIDER_TUNING` を書き換えると、JS の側（幅の境界の判定・枚数・時間）だけが変わり CSS とずれる。
// 数値を試すときは値を変えてから読み込み直す（ページを開き直す）。
import { SLIDER_TUNING } from "./slider";

/**
 * POI のスライダー（qy-swiper）の宣言。media から組んだもの（`.poi-media qy-swiper`）と、POI の html
 * （テンプレート）が書いたもの（入れ子の Shadow DOM の `qy-swiper`）の両方に当てる（2 か所に書かない）。
 * 色はページから変えられるよう、層 B の CSS 変数で公開する（Shadow DOM の中で直接指定すると外から上書きできない）。
 * 既定は旧と同じ #007aff。qy-swiper は Chuci のスライダーを継承するので、変数も Chuci の
 * `--cc-slider-*` を使う。
 */
export const POI_SWIPER_DECLARATIONS =
  "display: block; height: 300px; " +
  "--cc-slider-theme-color: var(--maplat-poi-media-theme-color, #007aff); " +
  "--cc-slider-navigation-color: var(--maplat-poi-media-navigation-color, #007aff);";

/**
 * 検索のパネルが「下から出る板」になる画面（幅 600px 未満、または縦長で幅 900px まで）。
 * 縦長の画面は横が狭く、横長の置き方（左上の板）だと、選んだ場所が板の下に入る。
 */
const SEARCH_SHEET_QUERY =
  "screen and (max-width: 599px), screen and (max-width: 900px) and (orientation: portrait)";
const SEARCH_SHEET_MOTION_QUERY =
  "screen and (max-width: 599px) and (prefers-reduced-motion: no-preference), screen and (max-width: 900px) and (orientation: portrait) and (prefers-reduced-motion: no-preference)";

export const MAPLAT_UI_CSS = `
:host {
  display: block;
  position: relative;
  height: 400px;
  overflow: hidden;
  /* 書体・文字の大きさ・行の高さ・色はページから継承する（旧 UI と同じ。旧の bootstrap は .maplat の
     下に閉じ込めてあり、body の規則（14px・1.42857・#333）は当たらない＝操作ボタン・スライダーの容器・
     モーダルの本文はページの文字を継ぐ。基準 JSON の計算値は 16px・黒・normal＝ページ既定。
     積み残し「字の大きさと色をページから継承する」）。
     ここでは何も決めない。大きさを決めるのは、旧も自分で決めていたもの（題名 18px・カード 18px・
     モーダルの見出し 18px・POI のメニュー 13px・知らせ 17px）だけ */
  -webkit-tap-highlight-color: transparent;
}
:host([hidden]) { display: none; }
.frame { position: absolute; inset: 0; }
/* 地図（light DOM の <maplat-app>）を枠いっぱいに置く。文書側の既定の箱
   (:where(maplat-app){height:400px}) より強くするため important（Shadow DOM の important は外に勝つ） */
::slotted(maplat-app) {
  position: absolute !important;
  inset: 0 !important;
  width: 100% !important;
  height: 100% !important;
}
[hidden] { display: none !important; }

/* ---- 操作ボタン（旧 .ol-control・node_modules/ol/ol.css と src/styles/maplat-specific.scss） ----
   位置は旧 CSS（src/styles/maplat-specific.scss）の px/em をそのまま使う。em の基準は旧と同じ 16px（下の .ctl）。 */
/* 旧 .ol-control の文字はページから継ぐ（基準 JSON の 16px はページ既定の 16px）。位置の .5em も
   ページの文字の大きさに従う（ページが 20px なら 10px。旧と同じ）。容器には何も置かない */
.ctl {
  position: absolute;
  background-color: rgba(128, 128, 128, .25);
  border-radius: 4px;
}
.ctl button {
  display: block;
  margin: 0;
  padding: 0;
  height: 2.0625em;
  width: 2.0625em;
  /* 旧 bootstrap の .maplat button は font-family・font-size・line-height とも inherit（行の高さは normal）。
     旧 ol.css の .ol-control button も font-size: inherit。UA の button の 13.333px を受けず、容器（＝ページ）
     の大きさを継ぐ */
  font-family: inherit;
  font-size: inherit;
  font-weight: normal;
  line-height: normal;
  color: rgb(255, 255, 255);
  border: none;
  border-radius: 2px;
  cursor: pointer;
  text-align: center;
  touch-action: manipulation;
}
/* 実物の操作ボタンとヘルプの印（アイコン・＋−）・透過度スライダーのつまみで同じ背景色を使う（1 か所） */
.ctl button,
.help-modal .help-icon,
.help-modal .help-key,
.help-modal .help-slider::after { background-color: rgba(120, 5, 8, .5); }
.ctl button:focus-visible { outline: 2px solid rgba(120, 5, 8, .9); outline-offset: 1px; }
@media (hover: hover) {
  .ctl button:hover { background-color: rgba(120, 5, 8, .7); }
}
.ctl.disable button,
.ctl button:disabled {
  color: rgba(255, 255, 255, .7);
  background-color: rgba(120, 5, 8, .2);
}
/* アイコンは旧 UI と同じ src/icons.ts の SVG（1em 角）。旧は getIcon(…, "far fa-lg") の class を付けるが、
   旧 CSS に .fa-lg の規則は無いので、実際の大きさはボタンの文字の大きさ（16px・タッチ 24px）と同じ 1em。
   新も 1em にする（仕上げで実測。旧 16×16・ボタンの左上から 8.5px/7.5px） */
.ctl .icon { display: inline-block; font-size: 1em; line-height: 1; }
.ctl-zoom button { height: 2.0625em; width: 2.0625em; font-weight: normal; }
.ctl-zoom button:first-child { border-radius: 2px 2px 0 0; }
.ctl-zoom button:last-child { border-radius: 0 0 2px 2px; }
.ctl-compass { top: .5em; right: .5em; right: calc(.5em + env(safe-area-inset-right)); }
.ctl-compass .needle { display: inline-block; will-change: transform; }
.ctl-compass .needle svg { transform: rotate(-33deg); }
/* 操作ボタンの列（旧 .ol-copyright・.ol-border・.ol-hide-marker・.ol-marker-list の積み方）。
   右下は下から 地図情報・枠線・マーカーの非表示・マーカー一覧、左上は上から ズーム・GPS・ホーム、
   左下は上から 共有・ヘルプ。列は flex なので、隠れているボタンの分だけ詰めて積まれる。
   間隔は 1 か所（この gap）で決め、左上・左下・右下のすべてが同じ値を使う（既定 7px）。 */
.ctl-column {
  position: absolute;
  display: flex;
  flex-direction: column;
  gap: var(--maplat-ui-control-gap, 7px);
  /* ボタンの間の隙間では地図を操作できるようにする（列そのものは押せない） */
  pointer-events: none;
}
.ctl-column-top-left {
  top: .5em;
  left: .5em;
  left: calc(.5em + env(safe-area-inset-left));
}
.ctl-column-bottom-left {
  left: .5em;
  left: calc(.5em + env(safe-area-inset-left));
  bottom: calc(65px + .5em);
  bottom: calc(65px + .5em + env(safe-area-inset-bottom));
  flex-direction: column-reverse;
}
.ctl-column-bottom-right {
  right: .5em;
  right: calc(.5em + env(safe-area-inset-right));
  bottom: calc(65px + .5em);
  bottom: calc(65px + .5em + env(safe-area-inset-bottom));
  flex-direction: column-reverse;
}
.ctl-column > .ctl {
  pointer-events: auto;
  position: relative;
  top: auto;
  right: auto;
  bottom: auto;
  left: auto;
}
/* 高さの低い画面（横向きの端末など）では、右下と左下の列を 2 列に折り返す。
   右下の列は、右上のコンパスの下まで（コンパスと重ならない高さ）、左下の列は、左上の列の下まで
   （左上の列の高さは要素が測って --_ctl-top-left-h に入れる）を使い、入りきらないボタンは隣の列へ回る。
   右下の列が 2 列になるときは、地図の帰属表記の置き場所も要素が左へずらす（maplat-attribution の変数）。
   ボタンの間隔（--_ctl-gap）は、列の gap の実際の値を要素が写す（間隔を決めるのは .ctl-column の gap の 1 か所のまま）。 */
@media (max-height: 420px) {
  .ctl-column-bottom-right {
    flex-wrap: wrap-reverse;
    align-content: flex-start;
    max-height: calc(100% - (65px + .5em) - (.5em + 2.0625em + var(--_ctl-gap, 7px)));
  }
  .frame.touch .ctl-column-bottom-right {
    max-height: calc(100% - (65px + .5em) - (.5em + 3.09375em + var(--_ctl-gap, 7px)));
  }
  .ctl-column-bottom-left {
    flex-wrap: wrap;
    align-content: flex-start;
    max-height: calc(100% - (65px + .5em) - (.5em + var(--_ctl-top-left-h, 0px) + var(--_ctl-gap, 7px)));
  }
}
/* 押されている状態（旧は class の付け替えで表していた） */
.ctl button[aria-pressed="true"] { background-color: rgba(120, 5, 8, .9); }
/* 検索のパネルを閉じても結果が残っている間は、検索のボタンを濃くして示す */
.ctl-search[data-has-results] button { background-color: rgba(120, 5, 8, .9); }
/* 件数の印（結果が地図に残っていることを、色だけに頼らず数でも示す） */
.ctl-search button { position: relative; overflow: visible; }
.ctl-search .search-count {
  position: absolute;
  top: -7px;
  right: -9px;
  box-sizing: border-box;
  min-width: 18px;
  height: 18px;
  padding: 0 4px;
  border: 1px solid rgba(120, 5, 8, .9);
  border-radius: 9px;
  background: #fff;
  color: rgb(120, 5, 8);
  font: bold 11px/16px sans-serif;
  text-align: center;
  pointer-events: none;
}
.ctl-search .search-count[hidden] { display: none; }
/* 操作ボタンの自動非表示（旧 .ol-control.fade / .ol-slidercommon.fade） */
.ctl.fade,
.slider.fade,
.map-title.fade,
.map-slider.fade { display: none; }
/* タッチ端末ではズームのボタンを隠す（旧 &.ol-touch .ol-zoom { display: none; }） */
.frame.touch .ctl-zoom { display: none; }
/* タッチ端末はボタンを指で押せる大きさにする（旧 ol.css の
   .ol-touch .ol-control button { font-size: 1.5em }＝ページ既定の 16px なら 24px）。
   間隔はタッチでも同じ変数（左上・左下・右下とも同じ値）を使う。 */
.frame.touch .ctl button { font-size: 1.5em; }

/* ---- 透過度のスライダー（旧 .ol-slidernew） ---- */
.slider {
  position: absolute;
  appearance: none;
  -webkit-appearance: none;
  margin: 0;
  bottom: .5em;
  bottom: calc(.5em + env(safe-area-inset-bottom));
  left: calc(50% - 80px);
  width: 160px;
  height: 25px;
  background: rgba(255, 255, 255, .5);
  border: 2px solid #666;
  border-radius: 4px;
  box-sizing: border-box;
  /* <input> は UA の 13.333px を持つ。旧は bootstrap の input の font-size: inherit でページの大きさ
     （基準 JSON の 16px はページ既定）を継いでいたので、新も継ぐ（bottom の .5em はページに従う） */
  font-size: inherit;
}
.slider[disabled] { background: rgba(255, 255, 255, .7); }
.slider::-webkit-slider-thumb {
  -webkit-appearance: none;
  appearance: none;
  width: 20px;
  height: 25px;
  background-color: rgba(120, 5, 8, .5);
  border: none;
  border-radius: 4px;
  cursor: pointer;
}
.slider::-moz-range-thumb {
  width: 20px;
  height: 25px;
  background-color: rgba(120, 5, 8, .5);
  border: none;
  border-radius: 4px;
  cursor: pointer;
}
.slider[disabled]::-webkit-slider-thumb { background-color: rgba(120, 5, 8, .2); cursor: default; }
.slider[disabled]::-moz-range-thumb { background-color: rgba(120, 5, 8, .2); cursor: default; }
@media (hover: hover) {
  .slider:not([disabled])::-webkit-slider-thumb:hover { background-color: rgba(120, 5, 8, .7); }
  .slider:not([disabled])::-moz-range-thumb:hover { background-color: rgba(120, 5, 8, .7); }
}
@media screen and (max-width: 640px) {
  .slider { left: 37.5%; width: 25%; }
}
@media screen and (max-width: 320px) {
  .slider { left: 120px; width: 80px; }
}

/* ---- 地図の題名（旧 .map-title。旧 UI と同じく div + span） ---- */
.map-title {
  position: absolute;
  top: .5em;
  left: calc(50% - 250px);
  width: 500px;
  margin: auto;
  background-color: rgba(32, 32, 32, .5);
  border-radius: 4px;
  color: #fff;
  font-size: 18px;
  text-align: center;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}
/* 旧 .map-title は高さも line-height も指定せず normal（ページの書体の normal）。新も同じにする */
.map-title,
.map-title .text { line-height: normal; }
.map-title .text { display: inline; }
@media screen and (max-width: 600px) {
  .map-title { width: calc(100% - 100px); left: 50px; }
  .frame.touch .map-title { width: calc(100% - 130px); left: 65px; }
}
/* 検索のパネルと重なる間は題名を隠す（場所は保つ。重なりは要素が実寸で確かめる） */
.map-title.search-covered { visibility: hidden; }

/* ---- 地図の切り替えスライダー（旧 .base-swiper / .overlay-swiper） ----
   位置は旧 CSS の値をそのまま使う（左＝背景の地図、右＝重ねる地図）。overlay: false でも
   隠さない。地図が 1 枚しかないスライダーは枠（背景）を描かないが、位置と幅は変えないので
   左右の釣り合いは保たれる。 */
.map-switcher { position: absolute; inset: 0; pointer-events: none; }
.map-slider {
  position: absolute;
  z-index: 1;
  bottom: .5em;
  bottom: calc(.5em + env(safe-area-inset-bottom));
  height: ${SLIDER_TUNING.cardHeightPx}px;
  width: 224px;
  background-color: rgba(32, 32, 32, .5);
  border-radius: 4px;
  color: #fff;
  /* 旧 .swiper の容器はページの文字を継ぐ（基準 JSON の 16px はページ既定。bottom の .5em はページに従う）。
     カード（.swiper-slide）は旧が自分で 18px を決めていたので、下の .map-slide で 18px */
  -webkit-user-select: none;
  user-select: none;
  touch-action: pan-y;
  pointer-events: auto;
}
.map-slider[data-kind="base"] { left: calc(50% - 312px); }
.map-slider[data-kind="overlay"] { left: calc(50% + 88px); }
/* 1 枚（と 0 枚）のスライダーは枠を描かない（位置は動かさない） */
.map-slider.single-map { background-color: transparent; }
.map-slider:focus-visible { outline: 2px solid #fff; outline-offset: 2px; }
.map-slider-viewport { position: relative; overflow: hidden; width: 100%; height: 100%; }
.map-slider-track { position: absolute; top: 0; left: 0; width: 100%; height: 100%; will-change: transform; }
/* カードは <button>。UA の button の文字（13.333px）を受けず、旧 .swiper-slide と同じ 18px にする */
.map-slide { position: absolute; top: 0; left: 0; height: 100%; margin: 0; padding: 0; border: 0; box-sizing: border-box; font: inherit; font-size: 18px; background-color: rgba(0, 0, 0, 0); display: flex; align-items: center; justify-content: center; text-align: center; cursor: pointer; }
.map-slide:focus-visible { outline: 2px solid #fff; outline-offset: -2px; }
.map-slide-thumb { position: absolute; top: 0; right: 0; bottom: 0; left: 0; margin: auto; z-index: 0; max-width: 100%; max-height: 100%; -webkit-user-drag: none; -webkit-touch-callout: none; }
/* 旧 #thumbPlaceholder と同じ見た目（頭文字）。要素の 1 つだけを使い、2 つ目を作らない */
.map-slide .thumb.none { position: absolute; top: 0; right: 0; bottom: 0; left: 0; width: 52px; height: 52px; max-width: 100%; max-height: 100%; margin: auto; z-index: 0; display: flex; align-items: center; justify-content: center; color: rgba(255, 255, 255, .75); font-size: 1.6em; }
.map-slide-label { position: absolute; right: 0; bottom: .1em; left: 0; margin: auto; z-index: 1; font-size: 1em; line-height: normal; color: #fff; background-color: rgba(32, 32, 32, .5); text-align: center; }
.map-slide-label.minimize { font-size: .8em; }
@media screen and (max-width: ${SLIDER_TUNING.breakpointWidth}px) {
  .map-slider.touch .map-slide-label { font-size: .8em; }
  .map-slider.touch .map-slide-label.minimize { font-size: .6em; }
}
.map-slide.selected { background-color: rgba(0, 0, 255, .1); }
/* 範囲を持つ地図の枠（旧 .show-border .swiper-slide.<色>）。色は要素が割り当てた 12 色 */
.map-slider.show-border .map-slide.has-envelope { border: 2px dashed var(--maplat-envelope-color, maroon); }
/* 矢印（旧 .base-prev 等＋旧ライブラリ v12 の .swiper-button-prev/next）。箱は 18×30・top 15px、
   形は旧ライブラリの山形の SVG、色は旧の既定の #007aff（旧の swiper-button-white は v12 では効かない） */
.map-slider-nav { position: absolute; top: 15px; width: 18px; height: 30px; margin: 0; padding: 0; border: 0; background-color: transparent; display: flex; align-items: center; justify-content: center; color: #007aff; z-index: 10; cursor: pointer; }
.map-slider-nav.prev { left: 4px; }
.map-slider-nav.next { left: calc(100% - 22px); }
.map-slider-nav-icon { width: 100%; height: 100%; object-fit: contain; transform-origin: center; fill: currentColor; pointer-events: none; }
.map-slider-nav.prev .map-slider-nav-icon { transform: rotate(180deg); }
.map-slider-nav[hidden] { display: none; }
.map-slider.single-map .map-slider-nav { display: none; }
.map-slider.disabled .map-slide { cursor: default; }
.map-slider-live { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; }
@media screen and (max-width: 640px) {
  .map-slider { width: 35%; }
  .map-slider[data-kind="base"] { left: 1.25%; }
  .map-slider[data-kind="overlay"] { left: 63.75%; }
}
@media screen and (max-width: 320px) {
  .map-slider { width: 112px; }
  .map-slider[data-kind="base"] { left: 4px; }
  .map-slider[data-kind="overlay"] { left: 204px; }
}
@media (prefers-reduced-motion: reduce) { .map-slider-track { transition: none !important; } }

/* ---- POI の吹き出し（旧 .modal / .modal_poi） ---- */
.modal {
  position: absolute;
  inset: 0;
  z-index: 10;
  display: flex;
  align-items: flex-start;
  justify-content: center;
  overflow-y: auto;
  background: rgba(0, 0, 0, .5);
}
.modal .dialog {
  position: relative;
  box-sizing: border-box;
  width: 600px;
  max-width: calc(100% - 20px);
  margin: 30px 10px;
  background: #fff;
  border: 1px solid rgba(0, 0, 0, .2);
  border-radius: 6px;
  box-shadow: 0 5px 15px rgba(0, 0, 0, .5);
}
@media (max-width: 767px) {
  .modal .dialog { margin: 10px; }
}
.modal .header {
  display: flex;
  align-items: flex-start;
  gap: .5em;
  padding: 15px;
  border-bottom: 1px solid #e5e5e5;
}
.modal .title { flex: 1; margin: 0; font-size: 18px; font-weight: 500; line-height: 1.42857; overflow-wrap: anywhere; }
.modal .close {
  flex: none;
  margin: -6px -4px 0 0;
  padding: 0 4px;
  border: 0;
  background: transparent;
  font-size: 32px;
  font-weight: bold;
  line-height: 1;
  color: #000;
  /* 白い背景に対して比 3 以上（約 7:1）。薄いと、閉じる印と気づけない */
  opacity: .65;
  cursor: pointer;
}
.modal .close:hover { opacity: .9; }
.modal .close:focus-visible { outline: 2px solid rgba(120, 5, 8, .9); outline-offset: 1px; opacity: 1; }
.modal .close[data-focus-origin="script"]:focus-visible { outline: none; opacity: .65; }
.modal .close[data-focus-origin="script"]:focus-visible:hover { opacity: .9; }
/* 指で押す端末では、押す大きさを 44px 以上にする */
@media (pointer: coarse) {
  .modal .close { min-width: 44px; min-height: 44px; }
}
.modal .body { padding: 15px; overflow-wrap: anywhere; }
.poi-html { display: block; width: 100%; }
.poi-html.scroll { max-height: 60vh; overflow-y: auto; }
.poi-iframe { width: 100%; min-height: 50vh; border: 0; }
.poi-iframe.no-scroll { min-height: 0; height: 60vh; }
/* POI のメディア（旧 .poi_img_swiper と、旧が文書の head に入れていた Chuci のスライダーの style） */
.poi-media { margin-bottom: 10px; }
.poi-media qy-swiper { ${POI_SWIPER_DECLARATIONS} }
.poi-address { color: #555; margin: 0 0 10px; }
.poi-desc { margin: 0 0 10px; }
/* ---- マーカー一覧（旧 .modal_marker_list・.list-group-item.layer / .poi） ---- */
.marker-list-modal .body { padding: 0; }
.marker-list-modal ul { list-style: none; margin: 0; padding: 0; }
.marker-list-modal li.layer { border-bottom: 1px solid #ddd; }
.marker-list-modal li.layer:last-child { border-bottom: 0; }
.marker-list-modal .layer-row { display: flex; align-items: center; justify-content: space-between; }
.marker-list-modal button.layer-label,
.marker-list-modal button.poi {
  display: flex;
  align-items: center;
  flex: 1;
  min-width: 0;
  gap: 8px;
  margin: 0;
  padding: 8px 10px;
  border: 0;
  background: transparent;
  color: inherit;
  font: inherit;
  text-align: left;
  cursor: pointer;
}
.marker-list-modal ul.pois { padding-inline-start: 15px; }
.marker-list-modal ul.pois li { border-top: 1px solid #eee; }
/* 2 段目: POI の下に開く本文（旧 .list_poicontent_div。中身は POI の吹き出しと同じ .poi-media・.poi-desc 等） */
.marker-list-modal .poi-content { padding: 8px 10px; overflow-wrap: anywhere; }
@media (hover: hover) {
  .marker-list-modal button.layer-label:hover,
  .marker-list-modal button.poi:hover { background-color: #ccc; }
}
.marker-list-modal button.layer-label:active,
.marker-list-modal button.poi:active { background-color: #ccc; }
.marker-list-modal .icon { flex: none; width: 32px; height: 32px; object-fit: contain; }
.marker-list-modal .name { overflow-wrap: anywhere; }
/* 表記レイヤーの札（マーカーのレイヤーと見分ける。文字だけで伝わり、色に頼らない） */
.marker-list-modal .kind {
  flex: none;
  padding: 1px 7px;
  border: 1px solid #1f6f55;
  border-radius: 10px;
  color: #1f6f55;
  background: #fff;
  font-size: .9em;
  line-height: 1.5;
  white-space: nowrap;
}
/* 旧 .dli-chevron（閉じて右向き・開いて下向き） */
.marker-list-modal .chevron {
  flex: none;
  display: inline-block;
  width: .7em;
  height: .7em;
  margin: 0 4px;
  border: .1em solid #333;
  border-left: 0;
  border-bottom: 0;
  box-sizing: border-box;
  transform: rotate(45deg);
}
.marker-list-modal li.layer.open > .layer-row .chevron { transform: rotate(135deg); }
.marker-list-modal button.poi[aria-expanded="true"] .chevron { transform: rotate(135deg); }
/* 旧 input.markerlist + label.check（ON/OFF の切り替え） */
.marker-list-modal .switch,
.memo-modal .switch { flex: none; position: relative; display: inline-block; width: 60px; height: 28px; margin: 0 15px 0 8px; cursor: pointer; }
.marker-list-modal .switch input,
.memo-modal .switch input { position: absolute; inset: 0; width: 100%; height: 100%; margin: 0; opacity: 0; cursor: pointer; }
.marker-list-modal .switch .track,
.memo-modal .switch .track {
  position: absolute;
  inset: 0;
  box-sizing: border-box;
  border: 1px solid #767676;
  border-radius: 3px;
  background-color: #fff;
  color: #595959;
  pointer-events: none;
}
.marker-list-modal .switch .track::before,
.memo-modal .switch .track::before { content: "OFF"; position: absolute; top: 4px; right: 6px; }
.marker-list-modal .switch .track::after,
.memo-modal .switch .track::after {
  content: "";
  position: absolute;
  top: 2px;
  left: 2px;
  width: 12px;
  height: 22px;
  box-sizing: border-box;
  border: 1px solid #767676;
  border-radius: 3px;
  background-color: #fff;
  transition: .2s;
}
.marker-list-modal .switch input:checked + .track,
.memo-modal .switch input:checked + .track { border-color: rgb(120, 5, 8); background-color: rgb(120, 5, 8); }
.marker-list-modal .switch input:checked + .track::before,
.memo-modal .switch input:checked + .track::before { content: "ON"; left: 6px; right: auto; color: #fff; }
.marker-list-modal .switch input:checked + .track::after,
.memo-modal .switch input:checked + .track::after { border-color: transparent; left: 44px; }
.marker-list-modal .switch input:focus-visible + .track,
.memo-modal .switch input:focus-visible + .track { outline: 2px solid rgba(120, 5, 8, .9); outline-offset: 1px; }
/* 指で押す端末では、スイッチの押せる所を高さ 44px にそろえる（見た目の箱は同じ大きさのまま中央に置く） */
@media (pointer: coarse) {
  .marker-list-modal .switch,
  .memo-modal .switch { height: 44px; }
  .marker-list-modal .switch .track,
  .memo-modal .switch .track { inset: 8px 0; }
}

/* ---- 地図メモ（一覧と編集の 2 枚のモーダル）。表示の切り替えのスイッチは、マーカー一覧のスイッチと同じ部品 ---- */
.memo-modal .body { padding: 12px 15px 15px; }
/* 編集の画面を重ねている間は、後ろの一覧を隠す（半透明の背景越しに透けない） */
.memo-modal.behind { visibility: hidden; }
.memo-toolbar { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 10px; margin-bottom: 8px; }
.memo-visible { display: inline-flex; align-items: center; gap: 4px; cursor: pointer; }
.memo-modal .memo-visible .switch { margin: 0 0 0 8px; }
.memo-status { display: flex; flex-wrap: wrap; align-items: center; gap: 4px 10px; margin: 0 0 8px; min-height: 1.4em; color: #1d5c1d; overflow-wrap: anywhere; }
.memo-status-text { min-width: 0; }
.memo-hidden-notice { margin: 0 0 8px; border: 1px solid #f0e0a8; }
.memo-filter-field { display: block; margin: 0 0 8px; }
.memo-filter-none { margin: 8px 0 12px; color: #555; }
.memo-empty { margin: 8px 0 12px; color: #555; }
.memo-items { list-style: none; margin: 0 0 12px; padding: 0; max-height: 50vh; overflow-y: auto; border-top: 1px solid #ddd; }
.memo-item { display: flex; align-items: stretch; gap: 6px; border-bottom: 1px solid #ddd; }
.memo-item-main {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 2px;
  margin: 0;
  padding: 8px 4px;
  border: 0;
  background: transparent;
  color: inherit;
  font: inherit;
  text-align: left;
  cursor: pointer;
}
.memo-item-title { font-weight: 600; overflow-wrap: anywhere; }
.memo-item-body { color: #444; font-size: 13px; overflow-wrap: anywhere; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
.memo-item-date { color: #666; font-size: 12px; }
.memo-item-actions { display: flex; align-items: center; align-self: center; flex: none; gap: 6px; }
.memo-btn {
  box-sizing: border-box;
  min-height: 36px;
  margin: 0;
  padding: 6px 12px;
  border: 1px solid #a3a3a3;
  border-radius: 4px;
  background: #fff;
  color: #222;
  font: inherit;
  font-size: 14px;
  cursor: pointer;
}
/* 主ボタンは、検索の「検索」と同じ濃い赤 */
.memo-btn.primary { border-color: rgba(120, 5, 8, .9); background: rgba(120, 5, 8, .9); color: #fff; font-weight: 600; }
.memo-btn.danger { border-color: #a11; color: #a11; }
.memo-btn.danger:not(:disabled):hover { background: #fbeaea; }
.memo-btn:disabled { opacity: .45; cursor: default; }
.memo-btn:focus-visible,
.memo-item-main:focus-visible,
.memo-more-summary:focus-visible,
.memo-input:focus-visible,
.memo-visible:focus-within { outline: 2px solid rgba(120, 5, 8, .9); outline-offset: 1px; }
@media (hover: hover) {
  .memo-btn:not(:disabled):not(.primary):hover { background: #eee; }
  .memo-btn.primary:not(:disabled):hover { background: rgb(120, 5, 8); }
  .memo-item-main:hover { background: #f3f3f3; }
}
.memo-more { border-top: 1px solid #ddd; padding-top: 8px; }
.memo-more-summary { cursor: pointer; color: #333; }
/* 指で押す端末では、押す大きさを 44px にそろえる */
@media (pointer: coarse) {
  .memo-btn,
  .memo-more-summary,
  .search-show-markers { min-height: 44px; }
  .memo-more-summary { display: list-item; box-sizing: border-box; padding: 10px 0; }
}
.memo-more-body { padding-top: 8px; }
.memo-storage-note { margin: 0 0 8px; color: #555; font-size: 13px; }
.memo-more-actions { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 8px; }
.memo-clear { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; }
.memo-clear-confirm { display: inline-flex; flex-wrap: wrap; align-items: center; gap: 8px; }
.memo-form { display: flex; flex-direction: column; gap: 10px; }
.memo-field { display: flex; flex-direction: column; gap: 4px; }
.memo-label { font-weight: 600; font-size: 14px; }
.memo-input { box-sizing: border-box; width: 100%; padding: 8px; border: 1px solid #a3a3a3; border-radius: 4px; font: inherit; font-size: 16px; }
.memo-body-input { resize: vertical; min-height: 7em; }
.memo-position { margin: 0; color: #555; font-size: 13px; }
.memo-move-center { align-self: flex-start; }
.memo-error,
.memo-notice { margin: 0; padding: 6px 8px; border-left: 4px solid #a11; background: #fbeaea; color: #7a1010; overflow-wrap: anywhere; }
.memo-notice { margin-bottom: 8px; }
.memo-bottom { display: flex; flex-direction: column; gap: 8px; }
.memo-discard { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; padding: 8px; border-left: 4px solid #a11; background: #fbeaea; }
.memo-discard-text { flex: 1 1 12em; min-width: 0; overflow-wrap: anywhere; }
/* 高さの低い画面（横向きの端末など）では、本文の欄を 3 行にして、保存のボタンが見えるようにする */
@media (max-height: 520px) {
  .memo-body-input { min-height: 0; height: calc(3 * 1.4em + 18px); }
  .memo-bottom { position: sticky; bottom: 0; padding: 6px 0; background: #fff; }
}
.memo-actions { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; }
.memo-delete-area { margin-left: auto; display: inline-flex; flex-wrap: wrap; align-items: center; gap: 8px; }
.memo-delete-confirm { display: inline-flex; flex-wrap: wrap; align-items: center; gap: 8px; }
.memo-delete-text,
.memo-clear-text { overflow-wrap: anywhere; }
@media (max-width: 480px) {
  .memo-item { flex-wrap: wrap; }
  /* 題が長くても、行の本体を細い帯に潰さない（入りきらなければ、ボタンを次の行へ回す） */
  .memo-item-main { flex: 1 1 12em; }
  .memo-item-actions { flex-wrap: wrap; margin: 0 0 8px; }
  .memo-delete-area { margin-left: 0; width: 100%; }
}

/* ---- 検索のパネル（モーダルではない。地図と一覧を見比べる） ----
   広い画面: 左上の操作ボタンの列の右隣に重ねる板（高さは中身に合わせ、下の地図スライダーの上まで）。
   狭い画面（幅 600px 未満、縦長なら幅 900px まで）: 下から出る板。開いている間は、下の地図スライダー・透過度・左下と右下の列を隠す。
   --_search-covered は、画面キーボードなどで枠の下側が見えなくなっている分（search.ts が実寸で入れる）。 */
.search-panel {
  position: absolute;
  z-index: 4;
  top: .5em;
  /* 左端は、検索のボタンの右端の実寸から要素が入れる（タッチ端末のボタンの大きさ・safe-area・列の間隔の
     指定に追随する）。入る前の値は、既定の大きさのボタンの右隣 */
  left: var(--_search-left, calc(.5em + 2.0625em + 6px));
  /* 横長の画面: 板は枠の半分までにして、選んだ場所が見える範囲を残す（狭い枠でも 240px は確保する） */
  width: min(340px, calc(100% - 7em), max(240px, calc(50% - 90px)));
  max-height: calc(100% - 65px - 2em - var(--_search-covered, 0px));
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  background: #fff;
  color: #222;
  border: 1px solid rgba(0, 0, 0, .2);
  border-radius: 6px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, .3);
  /* 位置の em を操作ボタンと同じ基準（ページの文字の大きさ）で測るため、箱の文字の大きさは継いだままにし、
     中の文字の大きさは下の「.search-panel > *」で決める */
  line-height: 1.42857;
  overflow: hidden;
}
.search-panel > * { font-size: 14px; }
.search-form { display: flex; align-items: center; gap: 6px; margin: 0; padding: 8px; flex: none; }
.search-input {
  flex: 1;
  min-width: 0;
  box-sizing: border-box;
  height: 36px;
  margin: 0;
  padding: 4px 8px;
  border: 1px solid #a3a3a3;
  border-radius: 4px;
  background: #fff;
  color: inherit;
  font-family: inherit;
  /* 16px 未満だと iOS Safari がフォーカスで画面を拡大する */
  font-size: 16px;
  line-height: normal;
}
/* ブラウザが出す消去の × は出さない（隣の「閉じる」と見分けがつかない） */
.search-input::-webkit-search-cancel-button { -webkit-appearance: none; appearance: none; display: none; }
.search-input:focus-visible { outline: 2px solid rgba(120, 5, 8, .9); outline-offset: 1px; }
.search-submit,
.search-clear,
.search-show-markers,
.search-open-marker,
.search-more {
  flex: none;
  margin: 0;
  padding: 6px 10px;
  border: 1px solid #a3a3a3;
  border-radius: 4px;
  background-color: #f8f9fa;
  color: #212529;
  font: inherit;
  cursor: pointer;
  touch-action: manipulation;
}
.search-submit { height: 36px; border-color: rgba(120, 5, 8, .9); background-color: rgba(120, 5, 8, .9); color: #fff; }
@media (hover: hover) {
  .search-clear:hover,
  .search-show-markers:hover,
  .search-open-marker:hover,
  .search-more:hover { background-color: #e2e6ea; }
  .search-submit:hover { background-color: rgb(120, 5, 8); }
}
.search-submit:focus-visible,
.search-clear:focus-visible,
.search-show-markers:focus-visible,
.search-open-marker:focus-visible,
.search-more:focus-visible,
.search-panel .close:focus-visible,
.search-panel button.search-result:focus-visible { outline: 2px solid rgba(120, 5, 8, .9); outline-offset: 1px; }
.search-submit:focus-visible { outline-offset: 2px; }
.search-panel .close {
  flex: none;
  width: 36px;
  height: 36px;
  margin: 0;
  padding: 0;
  border: 0;
  background: transparent;
  font-size: 28px;
  font-weight: bold;
  line-height: 1;
  color: #000;
  opacity: .5;
  cursor: pointer;
}
.search-panel .close:hover,
.search-panel .close:focus-visible { opacity: 1; }
.search-status-row { display: flex; align-items: center; gap: 8px; padding: 0 8px; flex: none; }
.search-status { flex: 1; min-width: 0; margin: 0; padding: 0 0 8px; overflow-wrap: anywhere; }
.search-status:empty { display: none; }
.search-clear { min-height: 32px; margin-bottom: 8px; padding: 3px 8px; }
.search-notice { display: flex; align-items: center; flex-wrap: wrap; gap: 8px; margin: 0; padding: 6px 8px; flex: none; background: #fff8e1; border-top: 1px solid #f0e0a8; }
.search-show-markers { min-height: 32px; padding: 3px 8px; }
/* 提供元の失敗の理由（結果の一覧のすぐ上。一覧が長くても送らずに見える） */
.search-errors { flex: none; border-top: 1px solid #f0c8c8; background: #fdf0f0; }
.search-errors[hidden] { display: none; }
.search-error { display: flex; align-items: center; flex-wrap: wrap; gap: 6px 8px; margin: 0; padding: 6px 8px; color: #7a1010; }
.search-error + .search-error { border-top: 1px solid #f0c8c8; }
.search-error-text { flex: 1 1 12em; min-width: 0; overflow-wrap: anywhere; }
.search-error-wait { color: #333; font-size: 12px; }
.search-retry {
  appearance: none;
  box-sizing: border-box;
  min-height: 32px;
  padding: 3px 8px;
  border: 1px solid #a3a3a3;
  border-radius: 4px;
  background-color: #fff;
  color: #333;
  font: inherit;
  cursor: pointer;
}
@media (hover: hover) {
  .search-retry:hover { background-color: #e2e6ea; }
}
.search-retry:focus-visible { outline: 2px solid rgba(120, 5, 8, .9); outline-offset: 1px; }
/* 開いた行の、提供元の結果の詳しい情報 */
.search-detail-extra { display: grid; grid-template-columns: max-content 1fr; gap: 2px 10px; margin: 0 0 8px; }
.search-detail-extra dt { color: #555; }
.search-detail-extra dd { margin: 0; min-width: 0; overflow-wrap: anywhere; }
.search-detail-attribution { color: #555; font-size: 12px; overflow-wrap: anywhere; }
.search-detail-attribution p { margin: 0; }
.search-detail-attribution .attribution-item + .attribution-item { margin-top: 2px; }
.search-result-detail a { color: #0b4fa8; }
.search-result-detail a:focus-visible { outline: 2px solid rgba(120, 5, 8, .9); outline-offset: 1px; }
/* パネルの下端の帰属表記（提供元の結果を出している間だけ） */
/* 1 つながりの文として並べ、2 行で切る（結果の一覧を押しつぶさない）。切れているときだけ「すべて表示」を出す */
.search-attribution { flex: none; display: flex; align-items: flex-end; gap: 8px; padding: 4px 10px; border-top: 1px solid #ddd; background: #fafafa; color: #555; font-size: 11px; line-height: 1.4; overflow-wrap: anywhere; }
.search-attribution[hidden] { display: none; }
.search-attribution-list { flex: 1; min-width: 0; display: -webkit-box; -webkit-box-orient: vertical; -webkit-line-clamp: 2; line-clamp: 2; overflow: hidden; max-height: 2.8em; }
/* 開いている間は、全部を横幅いっぱいに出す（長すぎるときだけ、この中で送る）。ボタンは下に回す */
.search-attribution[data-expanded="true"] { flex-direction: column; align-items: stretch; gap: 4px; }
.search-attribution[data-expanded="true"] .search-attribution-list { flex: none; display: block; -webkit-line-clamp: none; line-clamp: none; max-height: 12.6em; overflow-y: auto; overscroll-behavior: contain; }
.search-attribution[data-expanded="true"] .search-attribution-toggle { align-self: flex-end; }
.search-attribution p { display: inline; margin: 0; }
.search-attribution a { color: inherit; }
.search-attribution .attribution-sep { color: #999; }
.search-attribution-toggle { flex: none; margin: 0; padding: 2px 6px; border: 1px solid #bbb; border-radius: 3px; background: #fff; color: #333; font: inherit; line-height: 1.4; white-space: nowrap; cursor: pointer; }
.search-attribution-toggle[hidden] { display: none; }
@media (hover: hover) {
  .search-attribution-toggle:hover { background-color: #e2e6ea; }
}
.search-attribution-toggle:focus-visible { outline: 2px solid rgba(120, 5, 8, .9); outline-offset: 1px; }
/* 検索の一覧の側（状態の行・知らせ・失敗の理由・一覧）。経路の表示と入れ替わる。配置には関わらない */
.search-list { display: contents; }
.search-list[hidden] { display: none; }
/* 一覧を出している間に経路が残っているときの、経路の表示へ戻る入口 */
.search-route-bar { display: flex; align-items: center; flex-wrap: wrap; gap: 6px 8px; flex: none; margin: 0; padding: 6px 8px; border-top: 1px solid #c9d8f0; background: #eef4fd; }
.search-route-bar[hidden] { display: none; }
.search-route-bar-text { flex: 1 1 10em; min-width: 0; overflow-wrap: anywhere; }
/* 開いた行の「ここへの経路を調べる」 */
/* 開いた行のボタンは横に並べ、8px 空ける（下の「margin: 0」が間隔を消すので、間隔は箱の gap で付ける） */
.search-detail-actions { display: flex; flex-wrap: wrap; gap: 8px; margin: 0 0 8px; }
.search-route-blocked { margin: -4px 0 8px; color: #7a1010; font-size: 12px; }
.search-route-open,
.search-add-memo,
.search-route-show,
.route-back,
.route-recenter,
.route-retry,
.route-clear,
.route-radio {
  flex: none;
  margin: 0;
  min-height: 32px;
  padding: 3px 10px;
  border: 1px solid #a3a3a3;
  border-radius: 4px;
  background-color: #f8f9fa;
  color: #212529;
  font: inherit;
  cursor: pointer;
  touch-action: manipulation;
}
.search-route-open,
.search-add-memo { min-height: 36px; padding: 6px 10px; }
/* 指で押す端末では、押す大きさを 44px にそろえる */
@media (pointer: coarse) {
  .search-route-open,
  .search-add-memo { min-height: 44px; }
}
.search-route-open:disabled,
.search-add-memo:disabled,
.search-add-memo[aria-disabled="true"],
.route-radio:disabled { color: #767676; background-color: #eee; cursor: default; }
@media (hover: hover) {
  .search-route-open:not(:disabled):hover,
  .search-add-memo:not(:disabled):not([aria-disabled="true"]):hover,
  .search-route-show:hover,
  .route-back:hover,
  .route-recenter:hover,
  .route-retry:hover,
  .route-clear:hover,
  .route-radio:not(:disabled):not([aria-checked="true"]):hover { background-color: #e2e6ea; }
}
.search-route-open:focus-visible,
.search-add-memo:focus-visible,
.search-route-show:focus-visible,
.route-back:focus-visible,
.route-recenter:focus-visible,
.route-retry:focus-visible,
.route-clear:focus-visible,
.route-radio:focus-visible,
.route-option:focus-visible,
.route-steps summary:focus-visible { outline: 2px solid rgba(120, 5, 8, .9); outline-offset: 1px; }
/* 経路の表示（検索の一覧と入れ替わる。中は縦に送れる） */
.search-route { flex: 1; min-height: 0; overflow-y: auto; overscroll-behavior: contain; padding: 0 8px 8px; border-top: 1px solid #ddd; }
.search-route[hidden] { display: none; }
.search-route > * { margin-top: 8px; margin-bottom: 0; }
.route-head { display: flex; align-items: center; flex-wrap: wrap; gap: 6px 8px; }
.route-title { flex: 1 1 8em; min-width: 0; margin: 0; font-size: 14px; font-weight: bold; overflow-wrap: anywhere; }
.route-choice { display: flex; align-items: center; flex-wrap: wrap; gap: 6px 8px; }
.route-choice[hidden] { display: none; }
/* 結果（題のすぐ下）の後ろに、出発地と手段の操作を置く。結果との境に線を引く */
.route-origin-row { padding-top: 8px; border-top: 1px solid #ddd; }
.route-choice-label { flex: none; min-width: 3.5em; color: #555; }
.route-radios { display: flex; flex-wrap: wrap; }
.route-radio { border-radius: 0; margin-left: -1px; }
.route-radio:first-child { margin-left: 0; border-radius: 4px 0 0 4px; }
.route-radio:last-child { border-radius: 0 4px 4px 0; }
/* 今の値は、色と太字と印（✓）で示す（色だけに頼らない） */
.route-radio[aria-checked="true"] { position: relative; z-index: 1; border-color: rgba(120, 5, 8, .9); background-color: rgba(120, 5, 8, .9); color: #fff; font-weight: bold; }
.route-radio[aria-checked="true"]::before { content: "\\2713\\00a0"; }
.route-origin-note { color: #555; font-size: 12px; }
.route-origin-note[hidden],
.route-recenter[hidden],
.route-summary[hidden],
.route-error[hidden],
.route-options[hidden],
.route-legs[hidden],
.route-steps[hidden],
.route-outside-note[hidden] { display: none; }
.route-status:empty { display: none; }
.route-status { color: #333; }
.route-error { display: flex; align-items: center; flex-wrap: wrap; gap: 6px 8px; padding: 6px 8px; border: 1px solid #f0c8c8; border-radius: 4px; background: #fdf0f0; color: #7a1010; }
.route-error-text { flex: 1 1 12em; min-width: 0; overflow-wrap: anywhere; }
.route-error-text:empty { display: none; }
.route-retry[hidden] { display: none; }
.route-summary { font-size: 15px; font-weight: bold; overflow-wrap: anywhere; }
.route-options { display: flex; flex-direction: column; gap: 4px; }
.route-option { display: block; width: 100%; margin: 0; padding: 6px 8px 6px 28px; border: 1px solid #a3a3a3; border-radius: 4px; background-color: #fff; color: #212529; font: inherit; text-align: left; cursor: pointer; position: relative; touch-action: manipulation; }
.route-option[aria-checked="true"] { border-color: rgba(120, 5, 8, .9); box-shadow: inset 0 0 0 1px rgba(120, 5, 8, .9); background-color: #fdf3f3; }
.route-option[aria-checked="true"]::before { content: "\\2713"; position: absolute; left: 9px; top: 6px; color: rgb(120, 5, 8); font-weight: bold; }
@media (hover: hover) {
  .route-option:not([aria-checked="true"]):hover { background-color: #f1f3f5; }
}
.route-option-summary { display: block; font-weight: bold; overflow-wrap: anywhere; }
.route-option-legs { display: block; color: #555; font-size: 12px; overflow-wrap: anywhere; }
.route-legs { list-style: none; padding: 0; }
.route-leg { display: flex; align-items: center; gap: 8px; padding: 5px 0; border-top: 1px solid #eee; }
.route-leg:first-child { border-top: 0; }
/* 色の印は、地図の線と同じ色・同じ線（徒歩は点線） */
.route-leg-swatch { flex: none; width: 22px; height: 0; border-top: 5px solid var(--_leg-color, #7a4fc9); border-radius: 3px; }
.route-leg[data-mode="walk"] .route-leg-swatch { border-top-style: dotted; border-radius: 0; }
.route-leg-text { flex: 1; min-width: 0; }
.route-leg-name { display: block; overflow-wrap: anywhere; }
.route-leg-ends { display: block; color: #555; font-size: 12px; overflow-wrap: anywhere; }
.route-leg-minutes { flex: none; color: #333; white-space: nowrap; }
.route-steps summary { cursor: pointer; padding: 4px 0; }
.route-steps ol { margin: 4px 0 0; padding-left: 1.6em; }
.route-steps li { margin: 2px 0; overflow-wrap: anywhere; }
.route-outside-note { color: #555; font-size: 12px; }
.route-foot { display: flex; justify-content: flex-end; }
.search-results { flex: 1; min-height: 0; margin: 0; padding: 0; list-style: none; overflow-y: auto; overscroll-behavior: contain; border-top: 1px solid #ddd; }
.search-results:empty { display: none; }
.search-results ul { list-style: none; margin: 0; padding: 0; }
.search-group-title { margin: 0; padding: 6px 10px; background: #f2f2f2; font-size: 13px; font-weight: bold; line-height: 1.42857; }
.search-item { border-top: 1px solid #eee; }
.search-panel button.search-result {
  display: flex;
  align-items: center;
  gap: 8px;
  width: 100%;
  box-sizing: border-box;
  min-height: 44px;
  margin: 0;
  padding: 6px 10px;
  border: 0;
  background: transparent;
  color: inherit;
  font: inherit;
  text-align: left;
  cursor: pointer;
}
.search-panel button.search-result:focus-visible { outline-offset: -2px; }
@media (hover: hover) {
  .search-panel button.search-result:hover { background-color: #eee; }
}
.search-panel button.search-result:active { background-color: #ddd; }
.search-panel button.search-result[aria-expanded="true"] { background-color: #f2f2f2; }
.search-result-text { flex: 1; min-width: 0; display: flex; flex-direction: column; }
.search-result .name { overflow-wrap: anywhere; }
.search-result .sub { color: #555; font-size: 12px; overflow: hidden; white-space: nowrap; text-overflow: ellipsis; }
.search-badge { flex: none; padding: 1px 6px; border: 1px solid #a3a3a3; border-radius: 10px; color: #555; font-size: 11px; white-space: nowrap; }
.search-result .chevron {
  flex: none;
  display: inline-block;
  width: .6em;
  height: .6em;
  margin: 0 2px;
  border: .1em solid #333;
  border-left: 0;
  border-bottom: 0;
  box-sizing: border-box;
  transform: rotate(45deg);
}
.search-result[aria-expanded="true"] .chevron { transform: rotate(135deg); }
.search-result-detail { padding: 6px 10px 10px 30px; background-color: #f2f2f2; overflow-wrap: anywhere; }
.search-detail-address { margin: 0 0 8px; color: #333; }
.search-more { display: block; width: calc(100% - 20px); margin: 8px 10px; }
@media ${SEARCH_SHEET_QUERY} {
  .search-panel {
    top: auto;
    left: 0;
    right: 0;
    bottom: var(--_search-covered, 0px);
    width: auto;
    /* 高さは中身に合わせ、上限は枠の 45% まで（行を開いて選んだマーカーは地図の中央に寄るので、中央を板で隠さない） */
    max-height: min(45%, 420px, calc(100% - var(--_search-covered, 0px) - .5em));
    border-width: 1px 0 0;
    border-radius: 10px 10px 0 0;
    box-shadow: 0 -2px 8px rgba(0, 0, 0, .3);
    padding-left: env(safe-area-inset-left);
    padding-right: env(safe-area-inset-right);
    padding-bottom: env(safe-area-inset-bottom);
  }
  /* 板と重なる下の部品は、開いている間だけ隠す（閉じると戻る） */
  .frame.search-open .map-switcher,
  .frame.search-open .slider,
  .frame.search-open .ctl-column-bottom-left,
  .frame.search-open .ctl-column-bottom-right { display: none; }
}
/* 指で押す端末では、押せる物を 44px 以上にする（同じ役の物の大きさは上の規則の後ろでそろえる） */
@media (pointer: coarse) {
  .search-submit,
  .search-input { height: 44px; }
  .search-panel .close { width: 44px; height: 44px; }
  .search-clear,
  .search-show-markers,
  .search-open-marker,
  .search-more,
  .search-retry,
  .search-attribution-toggle,
  .search-route-show,
  .route-back,
  .route-recenter,
  .route-retry,
  .route-clear,
  .route-radio,
  .route-option { min-height: 44px; }
  .search-attribution-toggle,
  .route-radio { min-width: 44px; }
  .route-steps summary { display: flex; align-items: center; min-height: 44px; padding-top: 0; padding-bottom: 0; }
}
/* 枠が低い（高さ 480px 以下の埋め込み・横向き。maplat-ui.ts が .short を付ける）: 一覧の行を少なくとも 2 行
   見せるため、板の中の余白を詰める */
.frame.short .search-form { padding-top: 4px; padding-bottom: 4px; }
.frame.short .search-status { padding-bottom: 4px; }
.frame.short .search-clear { margin-bottom: 4px; }
.frame.short .search-group-title { padding-top: 2px; padding-bottom: 2px; }
.frame.short .search-attribution { padding-top: 2px; padding-bottom: 2px; }
/* 下からの出方（動きを減らす設定では出さない）。板を枠の外から動かすと、その間だけ要素の中に送れる余りが
   でき、欄に打った字を見せようとブラウザが要素の中身を上へ送ってしまう（画面全体がずれる）。
   板は動かさず、下から上へ見せていく */
@media ${SEARCH_SHEET_MOTION_QUERY} {
  .search-panel { animation: search-sheet-in .18s ease-out; }
}
@keyframes search-sheet-in {
  from { clip-path: inset(100% 0 0 0); }
  to { clip-path: inset(0 0 0 0); }
}

/* ---- 重なった POI の選択メニュー（旧 .ol-ctx-menu-container・幅 170px） ---- */
.poi-menu {
  position: absolute;
  z-index: 5;
  width: 170px;
  box-sizing: border-box;
  padding: 8px;
  background: #fff;
  color: #222;
  font-size: 13px;
  border-radius: 5px;
  box-shadow: rgba(0, 0, 0, .2) 3px 3px 5px;
}
.poi-menu ul { list-style: none; margin: 0; padding: 0; max-height: 50vh; overflow-y: auto; }
.poi-menu button {
  display: flex;
  align-items: center;
  gap: 4px;
  width: 100%;
  margin: 0;
  padding: 2px 5px;
  border: 0;
  background: transparent;
  color: inherit;
  font: inherit;
  line-height: 20px;
  text-align: left;
  cursor: pointer;
}
.poi-menu button:hover,
.poi-menu button:focus-visible { background-color: #333; color: #eee; outline: none; }
/* タッチ・ペンの長押しで出したメニューだけ、指で押しやすい高さにする */
.poi-menu.touch button { min-height: 44px; padding-top: 6px; padding-bottom: 6px; }
.poi-menu .icon { flex: none; width: auto; height: 20px; }
.poi-menu .name { overflow: hidden; white-space: nowrap; text-overflow: ellipsis; }

/* ---- 共有（旧 .modal_share・.poi_share_buttons・.qr_view 等。旧は Bootstrap の btn-light を 3 列に並べていた） ---- */
.share-section + .share-section { margin-top: 15px; padding-top: 10px; border-top: 1px solid #e5e5e5; }
.share-heading { margin: 0 0 10px; font-size: 18px; font-weight: 500; }
.share-buttons { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; margin-bottom: 10px; }
.share-button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: .35em;
  padding: 6px 12px;
  border: 1px solid #f8f9fa;
  border-radius: 4px;
  background-color: #f8f9fa;
  color: #212529;
  font: inherit;
  /* 旧 .btn（bootstrap の button-size の $font-size-base・$line-height-base）は文字を自分で決めていた */
  font-size: 14px;
  line-height: 1.42857;
  cursor: pointer;
}
.share-button:hover { background-color: #e2e6ea; border-color: #dae0e5; }
.share-button:focus-visible { outline: 2px solid rgba(120, 5, 8, .9); outline-offset: 1px; }
.share-button svg { width: 14px; height: 14px; flex: none; }
.share-note { margin: 0 0 8px; color: #555; font-size: 13px; overflow-wrap: anywhere; }
.qr { display: block; width: 128px; min-height: 128px; margin: 0 auto; }
.qr svg { display: block; width: 128px; height: 128px; }
.poi-share { padding: 0 15px 15px; }
/* 知らせ（旧 .custom-toast。旧は document.body に置いていた） */
.toast {
  /* 地図の枠（.frame）の中に置く。埋め込んだページの画面の端ではなく、枠の下の中央に出る */
  position: absolute;
  z-index: 30;
  visibility: hidden;
  min-width: 250px;
  /* 枠が狭くても、はみ出さず、枠の半分の幅に潰れない（位置の指定は left: 50% なので、幅は中身に合わせる） */
  width: max-content;
  max-width: calc(100% - 16px);
  box-sizing: border-box;
  padding: 16px;
  border-radius: 2px;
  background-color: #333;
  color: #fff;
  font-size: 17px;
  text-align: center;
  overflow-wrap: break-word;
  opacity: 0;
  transition: opacity .3s;
  pointer-events: none;
}
.toast.show { visibility: visible; opacity: 1; }
.toast-action {
  margin: 8px 0 0 12px;
  padding: 6px 12px;
  border: 1px solid #fff;
  border-radius: 4px;
  background: transparent;
  color: #fff;
  font: inherit;
  font-size: 15px;
  font-weight: 600;
  cursor: pointer;
  pointer-events: auto;
}
.toast-action:focus-visible { outline: 2px solid #fff; outline-offset: 2px; }
@media (pointer: coarse) {
  .toast-action { min-height: 44px; }
}

/* ---- 地図情報（旧 .modal_map・modal_cache_content。旧は Bootstrap の dl-horizontal と btn を並べていた） ---- */
.map-info-modal .body { padding: 15px; }
.map-info-modal dl.map-meta {
  display: grid;
  grid-template-columns: 9em 1fr;
  gap: .35em .9em;
  margin: 0;
}
.map-info-modal dl.map-meta dt { color: #555; font-weight: bold; }
.map-info-modal dl.map-meta dd { margin: 0; min-width: 0; }
/* 旧 bootstrap の dt, dd { line-height: $line-height-base } は .maplat の下でも当たっていた */
.map-info-modal dl.map-meta dt,
.map-info-modal dl.map-meta dd { line-height: 1.42857; }
.map-info-modal img.license { display: block; max-height: 2.2em; max-width: 100%; }
/* アイコンの無い語彙は文言だけを出す（相対 URL の画像を取りに行かない） */
.map-info-modal .license-text { display: block; }
.map-info-modal .license_note { margin-top: .3em; font-size: .85em; color: #555; }
.map-info-modal .map-cache { margin-top: 15px; padding-top: 10px; border-top: 1px solid #e5e5e5; }
/* IIIF の書誌の表（項目名は折り返さず、長い値を折り返す） */
[part="map-meta-iiif"] table { width: 100%; border-collapse: collapse; font-size: .85em; }
[part="map-meta-iiif"] th, [part="map-meta-iiif"] td { text-align: left; vertical-align: top; padding: .15em .4em .15em 0; }
[part="map-meta-iiif"] th { white-space: nowrap; font-weight: normal; color: #555; }
[part="map-meta-iiif"] td { overflow-wrap: anywhere; }
[part="map-meta-iiif"] h4 { margin: .6em 0 .2em; font-size: .9em; }
/* 表示中の地図の帰属表記（地図ごとに題名の見出しと全文。長い値も切らずに折り返す） */
[part="map-meta-attributions"] .attribution-map + .attribution-map { margin-top: .5em; }
[part="map-meta-attributions"] h4 { margin: 0 0 .15em; font-size: .9em; }
[part="map-meta-attributions"] .attribution-item { overflow-wrap: anywhere; }
[part="map-meta-attributions"] .attribution-item p { margin: 0; }
[part="map-meta-attributions"] .attribution-item img { max-width: 100%; }
.map-info-modal .cache-heading { margin: 0 0 .4em; font-size: .95em; font-weight: bold; color: #555; }
.map-info-modal .cache-size { margin: 0 0 .6em; overflow-wrap: anywhere; }
.map-info-modal .cache-buttons { margin: 0; text-align: right; }
.map-info-modal .cache-buttons button {
  margin-left: .5em;
  padding: .3em .9em;
  border: 1px solid #ccc;
  border-radius: 4px;
  background-color: #f4f4f4;
  color: #212529;
  font: inherit;
  /* 旧 .btn（bootstrap の button-size の $font-size-base・$line-height-base）は文字を自分で決めていた */
  font-size: 14px;
  line-height: 1.42857;
  cursor: pointer;
}
.map-info-modal .cache-buttons button:hover:not([disabled]) { background-color: #e2e6ea; border-color: #dae0e5; }
.map-info-modal .cache-buttons button:focus-visible { outline: 2px solid rgba(120, 5, 8, .9); outline-offset: 1px; }
.map-info-modal .cache-buttons button.btn-danger { background-color: #d9534f; border-color: #d43f3a; color: #fff; }
.map-info-modal .cache-buttons button.btn-danger:hover:not([disabled]) { background-color: #c9302c; border-color: #ac2925; }
.map-info-modal .cache-buttons button[disabled] { opacity: .5; cursor: default; }

/* ---- この地図について（設定の about。中身の HTML は @maplat/core の renderAboutHtml が作る） ---- */
.about-modal .about-body { max-height: 70vh; overflow-y: auto; padding: 15px; line-height: 1.6; overflow-wrap: anywhere; }
.about-modal .about-body:focus-visible { outline: 2px solid rgba(120, 5, 8, .9); outline-offset: -2px; }
.about-modal .about-body > :first-child { margin-top: 0; }
.about-modal .about-title { margin: 0 0 .4em; font-size: 1.3em; line-height: 1.35; color: #222; }
.about-modal .about-description { margin: 0 0 1.2em; }
.about-modal h6 { margin: 1.3em 0 .4em; font-size: 1.08em; line-height: 1.35; color: #333; }
.about-modal p { margin: 0 0 .9em; }
.about-modal ul { margin: 0 0 .9em; padding-inline-start: 1.4em; }
.about-modal li { margin: 0 0 .3em; }
.about-modal img { display: block; max-width: 100%; max-height: 45vh; height: auto; margin: .3em auto; }
.about-modal a { color: #0b4fa8; }
.about-modal a:focus-visible { outline: 2px solid rgba(120, 5, 8, .9); outline-offset: 1px; }
.about-modal .about-links { list-style: none; margin: 1.2em 0 0; padding: 0; border-top: 1px solid #e5e5e5; }
.about-modal .about-links li { margin: 0; border-bottom: 1px solid #e5e5e5; }
.about-modal .about-links a { display: block; padding: 10px 2px; }
@media (pointer: coarse) {
  .about-modal .about-links a { box-sizing: border-box; min-height: 44px; }
}

/* ---- ヘルプ（旧 .modal_help_content・.help_content・.help_img） ---- */
.help-modal .help-body { max-height: 70vh; overflow-y: auto; }
.help-modal .help-text { margin: 0 0 .6em; }
.help-modal h4 { margin: 1em 0 .3em; font-size: 1em; font-weight: bold; color: #333; }
/* 長い段落は 3 行に畳み、続きを読むボタンで開く（本文は消さない） */
.help-modal .help-fold { max-height: 4.5em; overflow: hidden; margin-bottom: .2em; }
.help-modal .help-fold.help-fold-open { max-height: none; overflow: visible; }
.help-modal .help-more { display: block; margin: 0 0 .8em; padding: 4px 0; border: 0; background: transparent; color: #0b4fa8; font: inherit; text-decoration: underline; cursor: pointer; }
.help-modal .help-more:focus-visible { outline: 2px solid rgba(120, 5, 8, .9); outline-offset: 1px; }
@media (pointer: coarse) {
  .help-modal .help-more { min-height: 44px; }
}
.help-modal .help-list { margin: 0 0 .6em; padding-inline-start: 1.4em; }
.help-modal .help-list li { margin: 0 0 .4em; }
/* 実物の操作ボタン（.ctl button）と同じ見た目: 赤茶の半透明の背景・白いアイコンか文字・角の丸み 2px。
   大きさは実物と同じではないが、行の中に収まる 1.4em 角の小さな四角にする */
.help-modal .help-icon,
.help-modal .help-key {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  box-sizing: border-box;
  width: 1.4em;
  height: 1.4em;
  padding: 0;
  border: 0;
  border-radius: 2px;
  color: #fff;
  font-weight: normal;
  line-height: 1;
  text-align: center;
  vertical-align: middle;
}
/* アイコンは箱の半分（実物は 2.0625em の箱に 1em のアイコン）。大きいと塗りつぶしのアイコン（ⓘ・一覧）が
   箱からはみ出して見える */
/* getIcon の SVG は style 属性に 1em を持つので、ここは !important で上書きする */
.help-modal .help-icon svg { height: 50% !important; width: 50% !important; vertical-align: 0 !important; }
/* 本文の中の印は少し大きく（旧のヘルプは 33px のボタンの画像を文の中に置いていた）。全体の図の中は 1.4em のまま */
.help-modal .help-text .help-icon,
.help-modal .help-text .help-key,
.help-modal .help-list .help-icon,
.help-modal .help-list .help-key { width: 1.8em; height: 1.8em; }
.help-modal .help-img { max-height: 1.4em; width: auto; vertical-align: middle; }
/* 実物の透過度のスライダー（.slider）に似せる: 白い半透明の可動部分（灰色の枠・丸角）の上に、
   右端へ赤茶のつまみを置く。つまみと可動部分のそれぞれに影を付ける */
.help-modal .help-slider {
  position: relative;
  display: inline-block;
  box-sizing: border-box;
  width: 3.5em;
  height: .95em;
  border: 2px solid #666;
  border-radius: 4px;
  background: rgba(255, 255, 255, .6);
  box-shadow: 0 1px 2px rgba(0, 0, 0, .35);
  vertical-align: middle;
}
.help-modal .help-slider::after {
  content: "";
  position: absolute;
  top: -1px;
  right: 1px;
  bottom: -1px;
  width: .8em;
  border-radius: 4px;
  box-shadow: 0 1px 2px rgba(0, 0, 0, .45);
}
/* ヘルプの冒頭の全体の図（旧 fullscreen.png の位置）。その場にスマホの画面を組む。
   背景は今の地図を写したもの（canvas）。写せないときは先頭の古地図のサムネイル（どちらも object-fit: cover） */
.help-modal .help-figure { margin: 0 0 1em; text-align: center; }
.help-modal .help-phone {
  position: relative;
  display: inline-block;
  box-sizing: border-box;
  width: 180px;
  padding: 6px;
  background: #111;
  border-radius: 24px;
  vertical-align: middle;
}
.help-modal .help-phone-screen {
  position: relative;
  width: 100%;
  aspect-ratio: 200 / 394;
  overflow: hidden;
  border-radius: 18px;
  background: #d9d9d9;
}
.help-modal .help-phone-map {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
}
.help-modal .help-phone-ui { position: absolute; inset: 0; }
.help-modal .help-phone-title {
  position: absolute;
  top: 8px;
  right: 18%;
  left: 18%;
  height: 10px;
  border-radius: 2px;
  background: rgba(32, 32, 32, .5);
}
.help-modal .help-phone-stack {
  position: absolute;
  display: flex;
  gap: 2px;
}
.help-modal .help-phone-stack-top-left {
  top: 8px;
  left: 8px;
  flex-direction: column;
}
.help-modal .help-phone-stack-top-right { top: 8px; right: 8px; }
.help-modal .help-phone-stack-bottom-left,
.help-modal .help-phone-stack-bottom-right {
  bottom: 40px;
  flex-direction: column-reverse;
}
.help-modal .help-phone-stack-bottom-left { left: 8px; }
.help-modal .help-phone-stack-bottom-right { right: 8px; }
/* 地図の切り替えスライダー: サムネイル付きのカードを簡略化したもの（サムネイルの上に見出しの帯） */
.help-modal .help-phone-map-slider {
  position: absolute;
  bottom: 8px;
  width: 35%;
  height: 24px;
  overflow: hidden;
  border-radius: 3px;
  background: rgba(32, 32, 32, .5);
}
.help-modal .help-phone-map-slider[data-kind="base"] { left: 1.25%; }
.help-modal .help-phone-map-slider[data-kind="overlay"] { right: 1.25%; }
.help-modal .help-phone-card-thumb {
  position: absolute;
  inset: 0;
  max-width: 100%;
  max-height: 100%;
  margin: auto;
}
.help-modal .help-phone-card-label {
  position: absolute;
  right: 0;
  bottom: 0;
  left: 0;
  height: 6px;
  background: rgba(32, 32, 32, .5);
}
/* 透過度のスライダーは 2 本の地図スライダーの間に置く（実物の幅の比に合わせる） */
.help-modal .help-phone-transparency {
  position: absolute;
  bottom: 13px;
  left: 37.5%;
  width: 25%;
  font-size: 11px;
}
.help-modal .help-phone-transparency .help-slider {
  display: block;
  width: 100%;
}
.help-modal .help-footer { margin: 1em 0 0; font-size: .9em; color: #555; }

/* ---- 範囲外・GPS のエラー（旧 modal_gpsD。題名と本文だけ） ---- */
.gps-modal .gps-message { margin: 0; line-height: 1.6; }

/* ---- スプラッシュ（旧 initSplash・.modal_load_content・.splash_div） ---- */
.splash {
  position: absolute;
  inset: 0;
  z-index: 20;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(255, 255, 255, .92);
  color: #222;
  text-align: center;
  opacity: 1;
  transition: opacity 150ms ease-out;
}
.splash.fade-out { opacity: 0; }
@media (prefers-reduced-motion: reduce) {
  .splash { transition: none; }
}
.splash-inner {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  width: 90%;
  height: 90%;
  overflow: hidden;
}
/* 旧は h4.modal-title 内の .modal_load_title（18px） */
.splash-title {
  flex-shrink: 0;
  margin: 0 0 .6em;
  font-size: 18px;
  font-weight: bold;
  max-width: 100%;
  overflow-wrap: anywhere;
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 3;
  overflow: hidden;
}
.splash-loading { flex-shrink: 0; margin: 0; font-size: 14px; color: #555; }
.splash-image {
  flex: 0 1 auto;
  min-height: 0;
  min-width: 0;
  max-width: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  margin: .8em 0 0;
}
.splash-image img {
  display: block;
  flex: 0 1 auto;
  min-height: 0;
  min-width: 0;
  max-width: 100%;
  max-height: 100%;
  width: auto;
  height: auto;
  object-fit: contain;
}

/* ---- 読み込み失敗（準備の reject 時、スプラッシュと同じ位置に出す） ---- */
.load-error {
  position: absolute;
  inset: 0;
  z-index: 20;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 5%;
  background: rgba(255, 255, 255, .92);
  color: #222;
  text-align: center;
}
.load-error-message {
  margin: 0;
  font-size: 14px;
  max-width: 100%;
  overflow-wrap: anywhere;
}

.sr-only { position: absolute; width: 1px; height: 1px; margin: -1px; overflow: hidden; clip: rect(0, 0, 0, 0); border: 0; }
`;

/**
 * POI の html を描く入れ子の Shadow DOM の CSS（poi-html.ts）。`<maplat-ui>` の CSS はこの中へ届かない ∴
 * テンプレートが書いた qy-swiper にも、media のスライダーと同じ宣言をここで当てる（無いと高さが 0 になる）。
 * CSS 変数（`--maplat-poi-media-*`）は継承で届く。
 */
export const POI_HTML_SHADOW_CSS = `img { width: 100%; } qy-swiper { ${POI_SWIPER_DECLARATIONS} }`;
