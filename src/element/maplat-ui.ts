// <maplat-ui>: MaplatUI の Custom Element（最小版。スクラッチ実装・ライブラリ不使用・Shadow DOM（open））。
//
//   <maplat-ui app-id="sample" lang="ja">
//     <maplat-app slot="map"></maplat-app>   <!-- 省略可。省略したら <maplat-ui> が作る -->
//   </maplat-ui>
//
// 地図（層 A の <maplat-app>）に、操作ボタン（ズーム・ホーム・コンパス・GPS・透過度・地図情報・枠線・
// マーカーの非表示）・地図の切り替えスライダー（旧 UI の `.base-swiper` / `.overlay-swiper`）・
// POI の吹き出し（メディアは Quyuan のスライダー）・マーカー一覧・
// 重なった POI の選択メニュー・地図情報（メタデータ・ライセンス・タイルキャッシュ）・共有（SNS・コピー・QR）・
// 状態 URL（state-url）・PWA（pwa-manifest 等）を重ねる。
// 残りの機能（ヘルプ等の画面と全言語化）は後で移す。
//
// **依存の規則**: 層 A は `<maplat-app>` の公開面（属性・プロパティ・メソッド・イベント）
// だけを使う。`@maplat/core` の本体（MaplatApp・mapObject・source）・`@maplat/core/element`・OpenLayers を
// import・参照しない。外部の import は `@maplat/core/common` と、POI のメディアの表示部品 `@c4h/quyuan`
// （Chuci を同梱する。地図も層 A も持たない Web Components。初めてメディアを出すときに動的 import する）と、QR の符号化の
// `qrcode`（共有の QR を初めて出すときに share.ts が動的 import する）だけ（spec/element-deps.spec.ts が機械的に確かめる）。
// `<maplat-app>` を登録する入口（Core の "@maplat/core/element" か、別の層 A の実装の要素）はページが import する。
//
// 公開の仕様: docs/api/maplat-ui-element.md（属性・プロパティ・メソッド・イベントの一覧）。
//   移行の手引き: docs/api/migration-ui-shadow-dom.ja.md
import {
  renderAboutHtml,
  resolveAbout,
  ELEMENT_ATTRIBUTES,
  ELEMENT_PROPERTIES,
  LAYER_A_PRO_ATTRIBUTES,
  LAYER_A_PRO_PROPERTIES,
  MAPLAT_APP_TAG,
  MAPLAT_UI_ATTRIBUTES,
  MAPLAT_UI_TAG,
  META_KEYS,
  assets,
  buildSlideAttrs,
  formatAttributeValue,
  parseAttributeValue,
  resolveIconAnimation,
  sanitizeHtml,
  sanitizeIiifHtml,
  type AttrDef,
  type EnvelopeSpec,
  type LngLat,
  type Localized,
  type MapListItem,
  type MapMeta,
  type MapMetaIiif,
  type MaplatAppElement,
  type MaplatAppEventDetailMap,
  type MaplatPoi,
  type MaplatPoiMedia,
  type PoiLayer,
  type PropDef,
  type Restore,
  type TileCacheProgress,
  type TileCacheProgressType,
  type TileCacheStats,
  type Viewpoint
} from "@maplat/core/common";
import { getIcon } from "../icons";
import {
  LICENSE_WITHOUT_ICON,
  licenseFallback,
  licenseIconUrl
} from "../headless/license-icons";
import { safeImageUrl, safeWebUrl } from "../poi_safe";
import browserLanguage from "../browserlanguage";
import { loadLanguage, translateKey } from "./i18n";
import { normalizeLang, pickLocalized } from "../headless/lang";
import { initPwa } from "./pwa";
import { buildPoiBody } from "./poi-html";
import { createPinIcon } from "./pin-icon";
import { renderQr } from "./share";
import {
  copyText,
  encBytes,
  facebookShareUrl,
  shareUrlOf,
  twitterShareUrl,
  type ShareUrlType,
  LAYER_B_RESTORE_KEYS,
  buildAppStatePath,
  parseStateHash,
  createInoProvider,
  createLocationSession,
  viewBounds,
  type LocationSession,
  type MaplatLocationProvider
} from "../headless";
import { MapSlider, type MapSliderItem } from "./slider";
import { SearchPanel, searchPanelTemplate, type SearchMark } from "./search";
import { MemoController, MEMO_LAYER_ID, memoTemplate } from "./memo";
import { ANNOTATION_LIST_ICON, AnnotationController } from "./annotation";
import { attachLongPress } from "./long-press";
import type { RouteLine } from "./search-route";
import {
  SEARCH_DENSE_MARKS,
  SEARCH_HIT_ICON,
  SEARCH_HIT_ICON_SMALL,
  SEARCH_ORIGIN_ICON,
  SEARCH_PLACE_ICON,
  SEARCH_PLACE_ICON_FAINT,
  SEARCH_PLACE_ICON_SELECTED
} from "./search-icons";
import { pointInPolygon, polygonArea } from "../shared/geo";
import { resolveRelativeLink } from "../shared/text";
import { MAPLAT_UI_CSS } from "./styles";
import {
  newlinesToBr,
  sanitizeAuthorHtml,
  sanitizeProviderHtml,
  setSanitizedHtml,
  type SanitizedHtml
} from "./author-html";

// @maplat/ui の版。ビルド時に vite の define で package.json の version を埋め込む（vite.config.js・
// vitest.config.ts。@maplat/core と同じ）。決め打ちにすると、RC の commit が package.json の版だけを上げたときに
// 置き去りになる。一致は spec/element.spec.ts が確かめる。
declare const __MAPLAT_UI_VERSION__: string | undefined;
/** @maplat/ui の版（package.json の version と同じ）。 */
export const MAPLAT_UI_VERSION: string =
  typeof __MAPLAT_UI_VERSION__ !== "undefined"
    ? __MAPLAT_UI_VERSION__
    : "0.0.0-dev";

/** コンパスを押したときの動き（層 B が決める）。auto は north-up が真なら北へ、偽なら回転を 0 へ。 */
export type CompassAction = "auto" | "north" | "rotation";

/**
 * 汎用のメニュー（`part="poi-menu"`）の 1 項目。
 *
 * メニューは**1 つだけ**持つ。重なった POI の選択はこの一般形の使い方の 1 つで、
 * 旧 API の `showContextMenu([{icon, text, callback}])` も同じ部品へ委譲する（二重にしない）。
 * `text` は `html: false` のとき文字として、それ以外は `sanitizeHtml` を通した HTML として入れる
 * （旧 `contextmenu/html.ts:94` は HTML として差し込んでいた）。
 *
 * @internal 旧 UI の互換層（`src/legacy/`）が使う移行期の口。層 B の公開面には数えない。
 */
export interface MaplatMenuItem {
  /** 画像の URL（http/https・相対 URL だけを画像にする。`poi_safe.ts` の許可リスト） */
  icon?: string;
  /** `icon` がコマを並べた画像（POI の `iconAnimation` の `"sprite"`）なら、その値。1 コマ目だけを出す */
  iconAnimation?: unknown;
  /** 文言（`html: false` のときは文字として入れる） */
  text: string;
  /** `text` を HTML として入れるか（既定: 真。POI の名前は偽で文字として入れる） */
  html?: boolean;
  /** 押したときの処理（メニューは押す前に閉じる） */
  callback?: () => void;
}

/** `showMenu()` の引数。 */
export interface MaplatMenuOptions {
  items: MaplatMenuItem[];
  /**
   * 位置。**`<maplat-ui>` の枠（`.frame`。ホストの内側いっぱい）の左上を原点にした px**（client 座標ではない）。
   * 旧 API の `lastClickPixel`（旧は OL の viewport 基準、互換層はホスト基準）をそのまま渡せる。
   * 省略すると最後の pointerdown の位置（こちらは client 座標から枠の座標へ直す）。どちらも無ければ枠の中央
   */
  at?: { x: number; y: number };
  /** 読み上げ名（既定は POI の候補の文言） */
  label?: string;
}

/** IIIF の書誌の写し（getMapMeta().iiif.metadata）の要素の並び。 */
type IiifMetadataEntries = NonNullable<MapMetaIiif["metadata"]>;

/** 層 A へ流す属性（層 A の属性と同期するキー・層 A 固有の機能に結びつく属性）。 */
const LAYER_A_ATTRS: readonly AttrDef[] = [
  ...ELEMENT_ATTRIBUTES,
  ...LAYER_A_PRO_ATTRIBUTES
];
/** 層 A へ流すプロパティのみのキー（restore は層 B の拡張キーを分けてから流す）。 */
const LAYER_A_PROPS: readonly PropDef[] = [
  ...ELEMENT_PROPERTIES,
  ...LAYER_A_PRO_PROPERTIES
];
const LAYER_A_ATTR_BY_NAME = new Map(LAYER_A_ATTRS.map(d => [d.attr, d]));
const LAYER_A_ATTR_BY_PROP = new Map(LAYER_A_ATTRS.map(d => [d.prop, d]));
/**
 * 層 A の状態のキー（map-id・transparency・display-mode。内部の操作で変わり、子が自分の属性へ書き戻す）。
 * 子が書き戻した属性を「子が自分で持つキー」と取り違えないよう、子が自分で持つかは最初に繋いだ時点で決める。
 */
const LAYER_A_STATE_ATTRS: readonly AttrDef[] = LAYER_A_ATTRS.filter(
  d => d.state
);
// 子ごとの「層 B が流したキー」と「最初に繋いだ時点で子が自分で持っていた状態のキー」（繋ぎ直しても取り違えない）
const FLOWED_BY_CHILD = new WeakMap<Element, Set<string>>();
const OWNED_STATE_BY_CHILD = new WeakMap<Element, Set<string>>();
/** 層 B の属性の定義を共有の表（@maplat/core/common の MAPLAT_UI_ATTRIBUTES）から引く。 */
function uiAttr(attr: string): AttrDef {
  const def = MAPLAT_UI_ATTRIBUTES.find(d => d.attr === attr);
  if (!def)
    throw new Error(`<${MAPLAT_UI_TAG}>: unknown layer B attribute "${attr}"`);
  return def;
}
const ATTR_COMPASS_ACTION: AttrDef = {
  attr: "compass-action",
  prop: "compassAction",
  kind: "string"
};
/**
 * 長押しの手が離れた（右クリックなら長押しが成立した）後も、Core のマーカーの click を捨て続ける最長の時間（ミリ秒）。
 * 描画が重い端末では、離してから Core が click を出すまで 1 秒ほどかかることがある。次の押下（pointerdown）が来たら
 * その時点で終わるので、長く取っても次の操作は捨てない。
 */
const MARKER_CLICK_GRACE_MS = 2500;
const ATTR_SET_DOCUMENT_TITLE = uiAttr("set-document-title");
const ATTR_ENABLE_BORDER = uiAttr("enable-border");
const ATTR_ENABLE_HIDE_MARKER = uiAttr("enable-hide-marker");
const ATTR_ENABLE_MARKER_LIST = uiAttr("enable-marker-list");
const ATTR_ENABLE_SEARCH = uiAttr("enable-search");
// 地図メモ（地図の長押し・右クリックでメモを足す）。層 A に関わらない層 B だけのキーで、既定は出さない（opt-in）
const ATTR_ENABLE_MEMO: AttrDef = {
  attr: "enable-memo",
  prop: "enableMemo",
  kind: "boolean"
};
const ATTR_ENABLE_POI_HTML_NO_SCROLL = uiAttr("enable-poi-html-no-scroll");
const ATTR_ENABLE_SHARE = uiAttr("enable-share");
const ATTR_PRESENTATION_MODE = uiAttr("presentation-mode");
const ATTR_TAP_DURATION = uiAttr("tap-duration");
const ATTR_TAP_UI_VANISH = uiAttr("tap-ui-vanish");
const ATTR_APP_ENVELOPE = uiAttr("app-envelope");
// Service Worker の登録の完了を待つかを見分けるキー（層 A の enable-cache）
const ATTR_ENABLE_CACHE = LAYER_A_ATTR_BY_PROP.get("enableCache")!;
// Service Worker の登録の完了を待つ上限（ミリ秒）。過ぎたら待たずに地図の読み込みへ進む
const SW_REGISTRATION_WAIT_MS = 5000;
// 起動時だけ効くキー（state-url・pwa-*。起動後の変更は警告して無視する）
const ATTR_STATE_URL = uiAttr("state-url");
const ATTR_PWA_MANIFEST = uiAttr("pwa-manifest");
const ATTR_PWA_WORKER = uiAttr("pwa-worker");
const ATTR_PWA_SCOPE = uiAttr("pwa-scope");
/** 層 B が自分で持つ属性（今の版で効くものだけ。compass-action は本実装で決めた）。 */
const UI_ATTRS: readonly AttrDef[] = [
  ATTR_COMPASS_ACTION,
  ATTR_SET_DOCUMENT_TITLE,
  ATTR_ENABLE_BORDER,
  ATTR_ENABLE_HIDE_MARKER,
  ATTR_ENABLE_MARKER_LIST,
  ATTR_ENABLE_SEARCH,
  ATTR_ENABLE_MEMO,
  ATTR_ENABLE_POI_HTML_NO_SCROLL,
  ATTR_ENABLE_SHARE,
  ATTR_PRESENTATION_MODE,
  ATTR_TAP_DURATION,
  ATTR_TAP_UI_VANISH,
  ATTR_APP_ENVELOPE,
  ATTR_STATE_URL,
  ATTR_PWA_MANIFEST,
  ATTR_PWA_WORKER,
  ATTR_PWA_SCOPE
];
const UI_ATTR_BY_NAME = new Map(UI_ATTRS.map(d => [d.attr, d]));
/** ヘルプの付随の行を出し入れする属性（旧 CSS の .share_help・.border_help 等と同じ条件。検索・地図メモの行も同じ出し入れ）。 */
const HELP_GATED_ATTRS = new Set<AttrDef>([
  ATTR_ENABLE_MEMO,
  ATTR_ENABLE_SHARE,
  ATTR_ENABLE_BORDER,
  ATTR_ENABLE_HIDE_MARKER,
  ATTR_ENABLE_MARKER_LIST,
  ATTR_ENABLE_SEARCH
]);

/**
 * 枠線（setEnvelopes）の線と塗り。旧 UI（src/ui_init.ts:441-467 の colors）は範囲を持つ地図に
 * 25 色を順に割り振っていた（色の割り振りは層 B が持つ）。同じ 25 色を 16 進で持つ。
 * 線はその色、塗りは同じ色の透明度 0.4（旧 index.ts の setFillEnvelope が色の 4 番目を 0.4 にしていた）。
 */
const ENVELOPE_COLORS = [
  "#800000", // maroon
  "#ff1493", // deeppink
  "#4b0082", // indigo
  "#808000", // olive
  "#4169e1", // royalblue
  "#ff0000", // red
  "#ff69b4", // hotpink
  "#008000", // green
  "#ffff00", // yellow
  "#000080", // navy
  "#8b4513", // saddlebrown
  "#ff00ff", // fuchsia
  "#2f4f4f", // darkslategray
  "#9acd32", // yellowgreen
  "#0000ff", // blue
  "#c71585", // mediumvioletred
  "#800080", // purple
  "#00ff00", // lime
  "#ff8c00", // darkorange
  "#008080", // teal
  "#dc143c", // crimson
  "#9400d3", // darkviolet
  "#556b2f", // darkolivegreen
  "#4682b4", // steelblue
  "#00ffff" // aqua
];
const ENVELOPE_STROKE = {
  width: 2,
  lineDash: [6, 6] as [number, number]
};
/** 範囲の塗り（同じ色の透明度 0.4。旧は OpenLayers の色の配列の 4 番目を 0.4 にしていた）。 */
function envelopeFill(color: string): string {
  const hex = color.replace(/^#/, "");
  const r = parseInt(hex.slice(0, 2), 16);
  const g = parseInt(hex.slice(2, 4), 16);
  const b = parseInt(hex.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, 0.4)`;
}

/**
 * 提供元の申告の出典が変わったときに Core の出典の箱から上がる DOM の事象（Core の `<maplat-app>` の
 * providerAttributions と対。層 A の契約の外なので、名前はここに持つ）。
 */
const ATTRIBUTION_CHANGED_EVENT = "attributionChanged";

/** 吹き出しを開いてから、背景への click で閉じるまでの猶予（ミリ秒）。 */
const POI_OPEN_GRACE_MS = 500;

/** 層 A のイベントのうち <maplat-ui> が聞くもの。 */
const SUBSCRIBED_EVENTS = [
  "lifecycle:appdata-ready",
  "mapChanged",
  "changeViewpoint",
  "gpsEnabledChanged",
  "updateState",
  "clickMarker",
  "clickMarkers",
  "clickText",
  "poi_number",
  "outOfMap",
  "gps_error",
  "gps_result",
  "moveEnd"
] as const;

interface Deferred {
  promise: Promise<void>;
  resolve: () => void;
  reject: (err: unknown) => void;
  settled: boolean;
}
function deferred(): Deferred {
  const d = { settled: false } as Deferred;
  d.promise = new Promise<void>((resolve, reject) => {
    d.resolve = () => {
      d.settled = true;
      resolve();
    };
    d.reject = (err: unknown) => {
      d.settled = true;
      reject(err);
    };
  });
  // 利用側が ready を await しなくても未処理の reject を報告させない
  d.promise.catch(() => undefined);
  return d;
}

// SSR 等の HTMLElement が無い環境でもモジュールの評価で落とさない
const BaseElement: typeof HTMLElement =
  typeof HTMLElement !== "undefined"
    ? HTMLElement
    : (class {} as unknown as typeof HTMLElement);

/** 角度（度）を (-180, 180] へ。 */
function normalizeDegree(deg: number): number {
  const d = ((((deg + 180) % 360) + 360) % 360) - 180;
  return d === -180 ? 180 : d;
}

/** 帰属表記などの本文を比べる用の文字（連続する空白を 1 つにし、前後を落とす）。 */
function normalizedText(text: string | null | undefined): string {
  return (text ?? "").replace(/\s+/g, " ").trim();
}

/** ノードの中身の HTML（比べるだけの写し。ノード自身は動かさない）。 */
function nodeHtml(node: Node): string {
  const div = document.createElement("div");
  div.appendChild(node.cloneNode(true));
  return div.innerHTML;
}

/** 拡張子 → メディアの種類（画像は書かない。どれでもなければ画像） */
const MEDIA_TYPE_OF_EXTENSION: Readonly<Record<string, string>> = {
  mp4: "video",
  webm: "video",
  obj: "3dmodel",
  glb: "3dmodel",
  gltf: "3dmodel",
  splat: "gaussian",
  ply: "gaussian"
};

/**
 * メディアの種類を src から決める（type を書いていないとき）。拡張子は、まずクエリ（?…）とフラグメント（#…）を除いた
 * パスで見る（署名付きの URL などでも効くように）。それで分からなければ、src の末尾で見る（get.php?file=movie.mp4 など）。
 * どれでもなければ画像。
 */
function detectMediaType(src: string): string {
  if (src.includes("youtube.com") || src.includes("youtu.be")) return "youtube";
  const typeOf = (name: string) =>
    MEDIA_TYPE_OF_EXTENSION[name.split(".").pop()?.toLowerCase() ?? ""];
  return typeOf(src.replace(/[?#].*$/s, "")) ?? typeOf(src) ?? "image";
}

/** POI のマーカーの画像（旧 UI と同じく POI → レイヤー → 既定のピン（fallback）の順）。 */
function poiIconUrl(fallback: string, ...candidates: unknown[]): string {
  for (const c of candidates) {
    const url = safeImageUrl(c);
    if (url !== undefined) return url;
  }
  return fallback;
}

/**
 * listPoiLayers の戻り値（層 A の公開面の値。PoiLayer）を一覧に使う形へ。値は設定ファイル由来の信頼できないもの:
 * 形の合わない要素は捨て、namespaceID（showPoiLayer / hidePoiLayer に渡す id。無ければ id）・hide（真偽）・
 * pois（オブジェクトだけ）を確かめた複製にする（層 A の持つレイヤーそのものは書き換えない）。
 */
function toLayerViews(raw: unknown): PoiLayer[] {
  if (!Array.isArray(raw)) return [];
  const out: PoiLayer[] = [];
  for (const layer of raw as unknown[]) {
    if (!layer || typeof layer !== "object") continue;
    const l = layer as Partial<PoiLayer>;
    const key =
      typeof l.namespaceID === "string" && l.namespaceID !== ""
        ? l.namespaceID
        : typeof l.id === "string" && l.id !== ""
          ? l.id
          : undefined;
    if (key === undefined) continue;
    const pois = Array.isArray(l.pois)
      ? (l.pois as unknown[]).filter(
          (p): p is MaplatPoi => !!p && typeof p === "object"
        )
      : [];
    out.push({
      ...l,
      id: typeof l.id === "string" ? l.id : key,
      namespaceID: key,
      hide: !!l.hide,
      pois
    });
  }
  return out;
}

/** POI の id（selectMarker・getMarker に渡すもの。namespaceID が無ければ id）。 */
function poiKey(poi: MaplatPoi): string | undefined {
  if (typeof poi.namespaceID === "string" && poi.namespaceID !== "")
    return poi.namespaceID;
  if (typeof poi.id === "string" || typeof poi.id === "number")
    return String(poi.id);
  return undefined;
}

/**
 * Quyuan（qy-swiper 等。同梱の Chuci の cc-* も未登録なら登録する）の読み込み。最初にメディアを出すときに
 * 1 回だけ。読めなければ次の機会に読み直す。読み込み済みの判定は qy-swiper で行う（Chuci の要素で判定すると、
 * ページが先に別の版の Chuci を登録していたときに Quyuan が読まれず qy-swiper が定義されない）。
 */
let quyuanLoading: Promise<void> | null = null;
function loadQuyuan(): Promise<void> {
  if (typeof customElements !== "undefined" && customElements.get("qy-swiper"))
    return Promise.resolve();
  if (!quyuanLoading) {
    quyuanLoading = import("@c4h/quyuan").then(
      () => undefined,
      (err: unknown) => {
        quyuanLoading = null;
        console.warn(
          `<${MAPLAT_UI_TAG}>: failed to load @c4h/quyuan (POI media viewer)`,
          err
        );
      }
    );
  }
  return quyuanLoading;
}

const CLOSE_BUTTON = (part: string) =>
  `<button type="button" class="close" part="${part}"><span aria-hidden="true">&#215;</span><span class="sr-only"></span></button>`;

// 共有のボタンのアイコン（旧 ui_init.ts の共有モーダルと同じ SVG）
const SHARE_ICONS = {
  cp: "M224 0c-35.3 0-64 28.7-64 64V96H96c-35.3 0-64 28.7-64 64V448c0 35.3 28.7 64 64 64H288c35.3 0 64-28.7 64-64V384h64c35.3 0 64-28.7 64-64V64c0-35.3-28.7-64-64-64H224zM288 384H96V160H224c0-17.7 14.3-32 32-32h64V256c0 17.7 14.3 32 32 32h96V384H288z",
  tw: "M389.2 48h70.6L305.6 224.2 487 464H345L233.7 318.6 106.5 464H35.8L200.7 275.5 26.8 48H172.4L272.9 180.9 389.2 48zM364.4 421.8h39.1L151.1 88h-42L364.4 421.8z",
  fb: "M504 256C504 119 393 8 256 8S8 119 8 256c0 121.3 87.1 222.4 203 240.5V327.9h-61v-71.9h61V203c0-60.8 35.8-93.7 89.2-93.7 25.5 0 50.4 1.8 56.1 2.6v62.4h-35.4c-29.5 0-37.4 18.2-37.4 42.1v59.6h68.9l-11 71.9h-57.9V496.5C416.9 478.4 504 377.3 504 256z"
} as const;
/**
 * ヘルプの文章の ${xxx.png} に置くアイコン（旧 pointer_images の名前 → src/icons.ts の名前）。
 * 旧の画像に対応する SVG が無い名前（loading 等）は何も置かない。
 */
const HELP_ICONS: Record<string, string> = {
  home: "house",
  compass: "compass",
  gps: "location-crosshairs",
  help: "circle-question",
  attr: "circle-info",
  share: "share-from-square",
  border: "layer-group",
  hide_marker: "map-pin",
  marker_list: "list",
  memo: "note-sticky",
  search: "magnifying-glass",
  about: "book-open"
};

/** 検索のボタンと、その右隣に開くパネルの間（px）。 */
const SEARCH_PANEL_GAP_PX = 6;
/** 枠の高さがこれ以下なら、検索の板の余白を詰める（px）。 */
const SEARCH_SHORT_FRAME_PX = 480;
/** 検索で選んだ場所を板の外へ寄せ直す前に、層 A の動きが終わるのを待つ間隔・静まる時間・最短・上限（ミリ秒）。 */
/** 経路を収めるときの、拡大の上限（これ以上は寄らない）。 */
const ROUTE_FIT_MAX_ZOOM = 18;
const REVEAL_POLL_MS = 60;
const REVEAL_QUIET_MS = 240;
const REVEAL_MIN_MS = 420;
const REVEAL_WAIT_MAX_MS = 2500;
/** 選んだ場所が目標の中央から、これ以内（px）なら寄せ直さない・寄せ直しの測り直しの最大の回数。 */
const REVEAL_TOLERANCE_PX = 8;
const REVEAL_MAX_ROUNDS = 4;
/**
 * 検索の印（提供元の結果のマーカー・当たったマーカーを囲む輪）を描く、予約の POI のレイヤーの id。
 * マーカー一覧・マーカーの検索の対象からは除く。
 */
const SEARCH_LAYER_ID = "maplat-ui-search";
/** 経路の線の id の接頭辞（ページが自分で足した線の id と重ならないようにする）。 */
const ROUTE_LINE_PREFIX = "maplat-ui-route-";
/** 経路の線の下に敷く白い縁の線の id の接頭辞（ROUTE_LINE_PREFIX で始まらない）。 */
const ROUTE_CASING_PREFIX = "maplat-ui-routecase-";
/** 経路の全体を収めるとき、隠れていない範囲の縁に残す余白（px）。 */
const ROUTE_FIT_PADDING_PX = 24;
/** 経路を収める範囲から除く、上の地図の題名と、下の地図の切り替え（スライダー）の高さ（px）。 */
const ROUTE_FIT_TOP_RESERVE_PX = 40;
/** 避けると、収める範囲の幅・高さがこれを割るなら、その分は避けない（印が隠れないことを優先する）。 */
const ROUTE_FIT_MIN_PX = 120;
/** 収める範囲と、避けるものの間（px）。 */
const ROUTE_FIT_GAP_PX = 6;
/** 印の絵の大きさ（目的地の選択中のピンは高さ 52・幅 36）。点の上と左右へ、絵の分を足して収める。 */
const ROUTE_FIT_PIN_HEIGHT_PX = 52;
const ROUTE_FIT_PIN_HALF_WIDTH_PX = 18;
const ROUTE_FIT_BOTTOM_RESERVE_PX = 70;
/** 地図の帰属表記の欄に足すときの持ち主の名前（setExtraAttributions の owner）。 */
const LOCATION_ATTRIBUTION_OWNER = "maplat-ui-location";
/** プロパティのみで、層 B 自身が持つキー（層 A へは流さない）。 */
const UI_ONLY_PROPS = [
  "locationProviders",
  "inoApiKey",
  "inoApiOrigin"
] as const;
/** ヘルプの段落がこの文字数を超えたら、3 行に畳む。 */
const HELP_FOLD_CHARS = 90;

/** showToast() のトーストの長さ（短い文の最低の長さ）。 */
const TOAST_MS = 1500;
/** 短い文（この文字数まで）は最低の長さのまま。超えた分は、1 文字あたりこの長さを足す（上限あり）。 */
const TOAST_SHORT_CHARS = 20;
const TOAST_MS_PER_CHAR = 80;
const TOAST_MS_MAX = 8000;
const TOAST_MS_WITH_ACTION = 8000;

/** 知らせを出す長さ（文字数に合わせる）。 */
function toastDuration(message: string, withAction: boolean): number {
  const over = Math.max(0, Array.from(message).length - TOAST_SHORT_CHARS);
  const byText = Math.min(TOAST_MS_MAX, TOAST_MS + over * TOAST_MS_PER_CHAR);
  return withAction ? Math.max(byText, TOAST_MS_WITH_ACTION) : byText;
}
/**
 * 範囲外の知らせの文言。Core の実際の動きと 1 対 1 に揃える。
 *   view: 表示位置が地図の範囲外（既定の位置へ戻る）
 *   gpsOff: GPS の結果が地図の範囲外（GPS が切れる。地図は動かない）
 *   gpsKept: always-gps-on で範囲外のまま（GPS は続く。地図は動かない）
 */
const OUT_OF_MAP_NOTICE = {
  view: "app.out_of_map_area",
  gpsOff: "app.out_of_map_desc",
  gpsKept: "app.out_of_map"
} as const;
/** POI の directgo が安全でない URL で、遷移しなかったときの知らせの文言。 */
const CANNOT_OPEN_LINK_NOTICE = "app.cannot_open_link";
/** 範囲外の知らせの長さ（2 文を読み切れる長さ）。開けないリンクの知らせも同じ長さで出す。 */
const OUT_OF_MAP_TOAST_MS = 3000;
/** 範囲外の知らせと <maplat-ui> の箱の下端・左右の間隔。 */
const OUT_OF_MAP_TOAST_BOTTOM_PX = 30;
const OUT_OF_MAP_TOAST_SIDE_PX = 8;

/** スプラッシュの待つ時間・最短の表示時間・フェード・画像待ちの上限。 */
const SPLASH_IMAGE_MIN_MS = 1000;
const SPLASH_NO_IMAGE_DELAY_MS = 300;
const SPLASH_NO_IMAGE_MIN_MS = 600;
const SPLASH_FADE_MS = 150;
const SPLASH_IMAGE_TIMEOUT_MS = 3000;

/**
 * タイルキャッシュの統計の読み直し（地図情報を開いている間）。
 * Weiwudi は 1.1.x のキャッシュを、SW が要求を受けるたびに 1 バッチずつ新しい DB へ移す。地図は旧設定の
 * mapID の順に 1 つずつ移すので、開いている地図の番が来るまで、統計は 0（または表示して読み通した分だけ）の
 * まま変わらない。移行中かどうかを知る口は無いので、変わらない間も読み続け、間隔だけを広げる。
 * 読み直しの要求そのものが移行を進める契機にもなる。
 */
/** 読み直しの最初の間隔。値が変わったらこの間隔に戻す。 */
const CACHE_STATS_RETRY_MS = 500;
/** 値が変わらなかったときに間隔へ掛ける倍率。 */
const CACHE_STATS_BACKOFF = 1.5;
/**
 * 読み直しの間隔の上限。1 回の要求で移行は 1 バッチ（200 件）しか進まないので、広げすぎると前の地図の移行が
 * 遅れる（2 秒なら 2 分で約 1.1 万件ぶん進む。空のキャッシュでも要求は 2 分で 62 回）。
 */
const CACHE_STATS_RETRY_MAX_MS = 2000;
/** 読み直しを続ける長さの上限（待った時間の合計。開いてから 2 分）。 */
const CACHE_STATS_TOTAL_MS = 120000;
/**
 * 一括取得の呼び出しが解決した後、次の通知（進み具合・終わり）をこの時間だけ待つ。
 * 層 A の `fetchAllMapTileCacheAsync` は、取得を始めた時点で解決する実装（Core。進み具合と終わりは後から
 * 通知で届く）と、終わってから解決する実装がある。解決だけでは終わったかどうかを区別できないので、終わりの
 * 通知（finish・stop・canceled）か失敗（reject）までを取得中として扱う。ただし、取得を始められなかったときに
 * 何も通知せずに解決する実装もある（Core は Weiwudi のエラーを握る）ので、通知がこの時間だけ途絶えたら
 * 取得中の表示をやめる。後から進み具合が届けば、取得中の表示に戻す。
 * 長さは、Weiwudi が範囲の取得で進み具合を問い直す間隔（30 秒）と同じにした。一括取得そのものには
 * 打ち切りが無く、遅い回線では 30 秒を超えて通知が空くこともある。そのときは次の進み具合で取得中の表示に戻す。
 */
const CACHE_FETCH_STALL_MS = 30000;

/** 統計の読み直しで「前と同じ値か」を比べるための鍵（大きさ・枚数・全体の枚数）。 */
function cacheStatsKey(stats: TileCacheStats): string {
  return `${stats.size ?? ""}/${stats.count ?? ""}/${stats.total ?? ""}`;
}

/** 範囲の全部がそろっているか（count が total に届いた。これ以上は増えない）。 */
function cacheStatsComplete(stats: TileCacheStats): boolean {
  return (
    typeof stats.total === "number" &&
    stats.total > 0 &&
    typeof stats.count === "number" &&
    stats.count >= stats.total
  );
}

/** GPS のエラーの種類 → 文言のキー（旧 initGpsHandlers の errorMap）。 */
/** 経路の出発地の「現在地」が取れなかった理由（GPS のエラーの種類 → 短い文）。 */
const GPS_ROUTE_REASON_KEYS: Record<string, string> = {
  user_gps_deny: "route.gps_deny",
  gps_miss: "route.gps_miss",
  gps_timeout: "route.gps_timeout",
  gps_out: "route.gps_out"
};

const GPS_ERROR_KEYS: Record<string, string> = {
  user_gps_deny: "app.user_gps_deny",
  gps_miss: "app.gps_miss",
  gps_timeout: "app.gps_timeout"
};

/** 共有のボタンの組（コピー・X・Facebook。data-share は旧の data 属性と同じ "cp_app" 等）。 */
const SHARE_BUTTONS = (kind: ShareUrlType) => `
      <div class="share-buttons">
        <button type="button" class="share-button" part="share-button" data-share="cp_${kind}"><svg viewBox="0 0 512 512" aria-hidden="true"><path fill="currentColor" d="${SHARE_ICONS.cp}"/></svg><small class="share-copy-label"></small></button>
        <button type="button" class="share-button" part="share-button" data-share="tw_${kind}" title="X"><svg viewBox="0 0 512 512" aria-hidden="true"><path fill="currentColor" d="${SHARE_ICONS.tw}"/></svg><small>X</small></button>
        <button type="button" class="share-button" part="share-button" data-share="fb_${kind}" title="Facebook"><svg viewBox="0 0 512 512" aria-hidden="true"><path fill="currentColor" d="${SHARE_ICONS.fb}"/></svg><small>Facebook</small></button>
      </div>`;

const TEMPLATE = `
<div class="frame" part="frame">
  <slot name="map"></slot>
  <div class="map-title" part="map-title" hidden><span class="text"></span></div>
  <div class="map-switcher" part="map-switcher"></div>
  <div class="ctl-column ctl-column-top-left">
    <div class="ctl ctl-zoom" part="zoom">
      <button type="button" class="zoom-in" part="zoom-in">+</button>
      <button type="button" class="zoom-out" part="zoom-out">&#8722;</button>
    </div>
    <div class="ctl ctl-gps disable" part="gps"><button type="button"><span class="icon">${getIcon("location-crosshairs")}</span></button></div>
    <div class="ctl ctl-home" part="home"><button type="button"><span class="icon">${getIcon("house")}</span></button></div>
    <div class="ctl ctl-search" part="search" hidden><button type="button" aria-expanded="false" aria-controls="search-panel"><span class="icon">${getIcon("magnifying-glass")}</span><span class="search-count" part="search-count" aria-hidden="true" hidden></span></button></div>
  </div>
  <div class="ctl ctl-compass disable" part="compass"><button type="button"><span class="icon needle">${getIcon("compass")}</span></button></div>
  <div class="ctl-column ctl-column-bottom-right">
    <div class="ctl ctl-info" part="info" hidden><button type="button" aria-haspopup="dialog"><span class="icon">${getIcon("circle-info")}</span></button></div>
    <div class="ctl ctl-border" part="border" hidden><button type="button" aria-pressed="false"><span class="icon">${getIcon("layer-group")}</span></button></div>
    <div class="ctl ctl-hide-marker" part="hide-marker" hidden><button type="button" aria-pressed="false"><span class="icon">${getIcon("map-pin")}</span></button></div>
    <div class="ctl ctl-marker-list" part="marker-list" hidden><button type="button" aria-haspopup="dialog"><span class="icon">${getIcon("list")}</span></button></div>
    <div class="ctl ctl-memo" part="memo" hidden><button type="button" aria-haspopup="dialog"><span class="icon">${getIcon("note-sticky")}</span></button></div>
  </div>
  <div class="ctl-column ctl-column-bottom-left">
    <div class="ctl ctl-help" part="help"><button type="button" aria-haspopup="dialog"><span class="icon">${getIcon("circle-question")}</span></button></div>
    <div class="ctl ctl-share" part="share" hidden><button type="button" aria-haspopup="dialog"><span class="icon">${getIcon("share-from-square")}</span></button></div>
    <div class="ctl ctl-about" part="about" hidden><button type="button" aria-haspopup="dialog"><span class="icon">${getIcon("book-open")}</span></button></div>
  </div>
  <input class="slider" part="slider" type="range" min="0" max="100" step="1" value="100" hidden>
${searchPanelTemplate(CLOSE_BUTTON("search-close"))}
  <div class="poi-menu" part="poi-menu" role="menu" hidden><ul></ul></div>
${memoTemplate(CLOSE_BUTTON)}
  <div class="modal map-info-modal" part="map-info-modal" hidden>
    <div class="dialog" role="dialog" aria-modal="true" aria-labelledby="map-info-title">
      <div class="header">
        <h4 class="title" id="map-info-title" part="map-info-title"></h4>
        ${CLOSE_BUTTON("map-info-close")}
      </div>
      <div class="body">
        <dl class="map-meta" part="map-meta"></dl>
        <section class="map-cache" part="map-cache" hidden>
          <h5 class="cache-heading" part="cache-heading"></h5>
          <p class="cache-size" part="cache-size"></p>
          <p class="cache-buttons">
            <button type="button" class="cache-fetch btn-default" part="cache-fetch" hidden></button>
            <button type="button" class="cache-delete btn-default" part="cache-delete" disabled></button>
          </p>
        </section>
      </div>
    </div>
  </div>
  <div class="modal marker-list-modal" part="marker-list-modal" hidden>
    <div class="dialog" role="dialog" aria-modal="true" aria-labelledby="marker-list-title">
      <div class="header">
        <h4 class="title" id="marker-list-title" part="marker-list-title"></h4>
        ${CLOSE_BUTTON("marker-list-close")}
      </div>
      <div class="body">
        <p class="search-notice marker-list-hidden-notice" part="marker-list-hidden-notice" hidden><span class="marker-list-hidden-text"></span><button type="button" class="search-show-markers marker-list-show-markers" part="marker-list-show-markers"></button></p>
        <ul class="layers" part="marker-list-layers"></ul>
      </div>
    </div>
  </div>
  <div class="modal poi-modal" part="poi-modal" hidden>
    <div class="dialog" role="dialog" aria-modal="true" aria-labelledby="poi-title">
      <div class="header">
        <h4 class="title" id="poi-title" part="poi-title"></h4>
        ${CLOSE_BUTTON("poi-close")}
      </div>
      <div class="body" part="poi-body"></div>
      <div class="poi-share recipient" part="poi-share" hidden>${SHARE_BUTTONS("view")}
        <div class="qr" part="poi-qr"></div>
      </div>
    </div>
  </div>
  <div class="modal share-modal" part="share-modal" hidden>
    <div class="dialog" role="dialog" aria-modal="true" aria-labelledby="share-title">
      <div class="header">
        <h4 class="title" id="share-title" part="share-title"></h4>
        ${CLOSE_BUTTON("share-close")}
      </div>
      <div class="body">
        <section class="share-section recipient" part="share-app" data-share-kind="app">
          <h5 class="share-heading"></h5>${SHARE_BUTTONS("app")}
          <div class="qr" part="share-qr-app"></div>
        </section>
        <section class="share-section recipient" part="share-view" data-share-kind="view" hidden>
          <h5 class="share-heading"></h5>
          <p class="share-note" part="share-note" hidden></p>${SHARE_BUTTONS("view")}
          <div class="qr" part="share-qr-view"></div>
        </section>
      </div>
    </div>
  </div>
  <div class="modal gps-modal" part="gps-modal" hidden>
    <div class="dialog" role="dialog" aria-modal="true" aria-labelledby="gps-title">
      <div class="header">
        <h4 class="title" id="gps-title" part="gps-title"></h4>
        ${CLOSE_BUTTON("gps-close")}
      </div>
      <div class="body"><p class="gps-message" part="gps-message"></p></div>
    </div>
  </div>
  <div class="modal help-modal" part="help-modal" hidden>
    <div class="dialog" role="dialog" aria-modal="true" aria-labelledby="help-title">
      <div class="header">
        <h4 class="title" id="help-title" part="help-title"></h4>
        ${CLOSE_BUTTON("help-close")}
      </div>
      <div class="body help-body" part="help-body"></div>
    </div>
  </div>
  <div class="modal about-modal" part="about-modal" hidden>
    <div class="dialog" role="dialog" aria-modal="true" aria-labelledby="about-dialog-title">
      <div class="header">
        <h4 class="title" id="about-dialog-title" part="about-dialog-title"></h4>
        ${CLOSE_BUTTON("about-close")}
      </div>
      <div class="body about-body" part="about-body" role="region" aria-labelledby="about-dialog-title" tabindex="0"></div>
    </div>
  </div>
  <div class="splash" part="splash" hidden>
    <div class="splash-inner">
      <p class="splash-title" part="splash-title"></p>
      <p class="splash-loading" part="splash-loading"></p>
      <p class="splash-image" part="splash-image" hidden><img class="splash-img" part="splash-img" alt="" fetchpriority="high"></p>
    </div>
  </div>
  <div class="splash-live sr-only" role="status" aria-live="polite"></div>
  <div class="load-error" part="load-error" role="alert" hidden>
    <p class="load-error-message" part="load-error-message"></p>
  </div>
  <div class="toast" part="toast" role="status" aria-live="polite"></div>
</div>`;

interface Parts {
  frame: HTMLElement;
  title: HTMLElement;
  titleText: HTMLElement;
  switcher: HTMLElement;
  zoomIn: HTMLButtonElement;
  zoomOut: HTMLButtonElement;
  gps: HTMLElement;
  home: HTMLElement;
  searchButton: HTMLElement;
  compass: HTMLElement;
  needle: HTMLElement;
  infoButton: HTMLElement;
  borderButton: HTMLElement;
  hideMarkerButton: HTMLElement;
  info: HTMLElement;
  infoTitle: HTMLElement;
  infoClose: HTMLButtonElement;
  infoMeta: HTMLElement;
  cacheSection: HTMLElement;
  cacheHeading: HTMLElement;
  cacheSize: HTMLElement;
  cacheFetch: HTMLButtonElement;
  cacheDelete: HTMLButtonElement;
  slider: HTMLInputElement;
  markerListButton: HTMLElement;
  memoButton: HTMLElement;
  markerList: HTMLElement;
  markerListTitle: HTMLElement;
  markerListClose: HTMLButtonElement;
  markerLayers: HTMLUListElement;
  poiMenu: HTMLElement;
  poiMenuList: HTMLUListElement;
  modal: HTMLElement;
  poiTitle: HTMLElement;
  poiClose: HTMLButtonElement;
  poiBody: HTMLElement;
  poiShare: HTMLElement;
  poiQr: HTMLElement;
  shareButton: HTMLElement;
  share: HTMLElement;
  shareTitle: HTMLElement;
  shareClose: HTMLButtonElement;
  shareApp: HTMLElement;
  shareView: HTMLElement;
  qrApp: HTMLElement;
  qrView: HTMLElement;
  gpsModal: HTMLElement;
  gpsTitle: HTMLElement;
  gpsMessage: HTMLElement;
  gpsClose: HTMLButtonElement;
  aboutButton: HTMLElement;
  about: HTMLElement;
  aboutTitle: HTMLElement;
  aboutClose: HTMLButtonElement;
  aboutBody: HTMLElement;
  helpButton: HTMLElement;
  help: HTMLElement;
  helpTitle: HTMLElement;
  helpClose: HTMLButtonElement;
  helpBody: HTMLElement;
  splash: HTMLElement;
  splashTitle: HTMLElement;
  splashLoading: HTMLElement;
  splashImage: HTMLElement;
  splashImg: HTMLImageElement;
  splashLive: HTMLElement;
  loadError: HTMLElement;
  loadErrorMessage: HTMLElement;
  toast: HTMLElement;
}

/** POI の画像・動画の 1 件をオブジェクトの形にしたもの（文字列は src だけの形）。 */
type PoiMediaObject = Exclude<MaplatPoiMedia, string>;

/**
 * <maplat-ui> の実装（最小版）。層 B の公開面のうち、最小の機能に要るものを持つ:
 *   - 属性: lang（自分の属性だけを見る）・compass-action・set-document-title・層 A の全属性（子へ流す）
 *   - プロパティ: 層 A のプロパティのみのキー（子へ流す）・restore（拡張キーを分ける）・appOption
 *   - 読み取り: ready・implementation・version・app・currentLang
 *   - メソッド: translateText・t・openMarker
 *   - イベント: uiReady（層 A のイベントは子から泡立って通る）
 */
// 下の同名の interface で、prototype に置くアクセサの型を足す（実体は static ブロック。層 A の基底と同じ形）
// eslint-disable-next-line @typescript-eslint/no-unsafe-declaration-merging
export class MaplatUiElement extends BaseElement {
  static get observedAttributes(): string[] {
    return [
      "lang",
      ...UI_ATTRS.map(d => d.attr),
      ...LAYER_A_ATTRS.map(d => d.attr)
    ];
  }

  /** 層 B の実装名。 */
  readonly implementation = "ui" as const;
  /** 実装の版。 */
  readonly version: string = MAPLAT_UI_VERSION;

  #root: ShadowRoot;
  #el: Parts;
  #lastInput: "none" | "keyboard" | "pointer" = "none";
  #onDocumentKeyDown = (evt: KeyboardEvent) => {
    if (["Shift", "Control", "Alt", "Meta"].includes(evt.key)) return;
    this.#lastInput = "keyboard";
    const button = this.#root.activeElement;
    if (button instanceof HTMLButtonElement && button.matches(".modal .close"))
      delete button.dataset.focusOrigin;
  };
  #onDocumentPointerDown = () => {
    this.#lastInput = "pointer";
  };
  // プロパティのみのキー（層 A へ流すもの・restore・appOption）の値
  #props = new Map<string, unknown>();
  #app: MaplatAppElement | null = null;
  // 今の子へ層 B が流したキー（近い方が勝つ: 子が自分で持つキーには触れない）。子ごとに持つ（FLOWED_BY_CHILD）
  #flowed = new Set<string>();
  // 層 B の属性を自分で書き戻している最中（attributeChangedCallback で子へ流し直さない）
  #reflecting = false;
  // 状態 URL の値で、起動時に層 B の map-id・transparency より強くするもの（「属性への書き戻し」）
  #urlOverrides = new Map<string, unknown>();
  #unsubscribe: (() => void) | null = null;
  #ready: Deferred = deferred();
  #appReady = false;
  #generation = 0;
  #maps: MapListItem[] = [];
  // 範囲を持つ地図に割り振った枠線の色（mapID → 16 進の色。listMaps の順に ENVELOPE_COLORS を回す）
  #mapColors = new Map<string, string>();
  #currentMapId: string | null = null;
  // 最後に選んだ古地図（重ね地図）。ベースマップの上でもこの地図の範囲を塗る（旧 UI のスワイパーの選択）
  #lastOldMapId: string | null = null;
  #currentMeta: MapMeta | null = null;
  #viewpoint: Viewpoint | null = null;
  #poi: MaplatPoi | null = null;
  // 吹き出しを開いた時刻（開いた直後の背景への click で閉じないため）
  #poiOpenedAt = 0;
  // 表示中の POI の数（poi_number。0 ならマーカー一覧のボタンを隠す＝旧 no_poi）
  #poiCount = 0;
  // 汎用メニュー（part="poi-menu"。旧 UI の contextmenu）。ボタンの data-index で引く。
  // 1 つだけ持ち、重なった POI の選択も旧 API の showContextMenu もこの一般形を使う（二重にしない）。
  #menuItems: MaplatMenuItem[] = [];
  // メニューの項目を作り直す関数（言語の切り替え用）。null なら #menuItems のまま
  #menuProvider: (() => MaplatMenuItem[]) | null = null;
  #menuLabel = "";
  // 重なった POI のメニューに出している POI（言語の切り替えで項目を作り直すために持つ）
  #poiMenuList: MaplatPoi[] = [];
  // clickMarker を受けて、同じ拍に clickMarkers が来なければ単独で開く（旧 UI は clickMarkers だけを見る）
  #pendingMarker: MaplatPoi | null = null;
  // 地図（子の要素）の最後の pointerdown の位置（選択メニューの位置。子の要素の DOM の pointerdown）
  #lastPointer: { clientX: number; clientY: number } | null = null;
  /**
   * 長押しの直後に、Core が押下・離しから作って出すマーカーの click（clickMarker / clickMarkers）を捨てるための印。
   * held は長押しの手がまだ地図の上にある間、until はそれが離れた後（または右クリックの後）の猶予の時刻。
   */
  #markerClickGate = { held: false, until: 0 };
  #warnedMemoAppId = false;
  #sliderDragging = false;
  // 地図の切り替えスライダー（左＝背景の地図・右＝重ねる地図）
  #baseSlider: MapSlider | null = null;
  #overlaySlider: MapSlider | null = null;
  // 重ねる地図のスライダーの中央のカード（枠線の塗りを先に追従させる。旧 updateEnvelope の isActive）
  #activeOverlayMapId: string | null = null;
  // 検索のパネル（地図に載っているマーカーを端末の中で探す。モーダルではない）
  #search: SearchPanel;
  // 地図メモ（地図の長押し・右クリックで足す、題・本文・位置のメモ。端末の中にだけ保存する）
  #memo: MemoController;
  // 表記レイヤー（作り手が設定ファイルの annotations に書いた、地図の上の翻訳や説明の文字）
  #annotation: AnnotationController;
  // 検索・経路の提供元（locationProviders）と、鍵があるときだけ足す同梱の参照実装（inoApiKey・inoApiOrigin）
  #locationProviders: MaplatLocationProvider[] = [];
  #inoApiKey: string | undefined;
  #inoApiOrigin: string | undefined;
  // 提供元をまとめて呼ぶセッション（undefined はまだ作っていない。提供元が無ければ null）。作るだけでは通信しない
  #locationSession: LocationSession | null | undefined;
  // 地図に描いている検索の印（印の id → 印）と、その並びの写し（同じ並びなら描き直さない）
  #searchMarks = new Map<string, SearchMark>();
  #searchMarksKey = "[]";
  /** 地図に足してある経路の線の id（消すときは、この id だけを消す。ページの線には触れない）。 */
  #routeLineIds: string[] = [];
  /** 最後に分かった現在地（[経度, 緯度]）。GPS が止まった・失敗したら null。 */
  #lastGpsLngLat: [number, number] | null = null;
  /** 経路の出発地の「現在地」から位置の取得を始めて、答えを待っている（失敗はモーダルでなく経路の表示に出す）。 */
  #gpsFromRoute = false;
  /** 利用者が、検索の板の外で地図を動かした（経路を収め直さない）。 */
  #userMovedMap = false;
  /** 利用者が板の外で地図を動かした回数（寄せ直しの途中で動かされたら、そこでやめる）。 */
  #userMoveCount = 0;
  /** 経路を収める要求の通し番号。 */
  #fitSeq = 0;
  /** 経路を収める動きの数（動いている間は、地図が動いた知らせを経路の表示へ渡さない）。 */
  #fitRunning = 0;
  // 出している提供元の結果の帰属表記（地図の帰属表記の欄・地図情報に出す）
  #locationAttributions: string[] = [];
  #warned = new Set<string>();
  #setupListener: (() => void) | null = null;
  // 読み込んだ言語ファイルの辞書（内蔵の辞書 + 旧 UI の言語ファイル。null は内蔵の辞書だけ）。
  // 読み込みは非同期なので、ready と言語の切り替えのときに読み終えてから描く（#reloadLang）。
  #strings: Record<string, string> | null = null;
  #stringsLang: string | null = null;
  // 言語の読み込みの世代（読み込み中に言語を切り替えたら、古い読み込みの結果で描かない）
  #localeGeneration = 0;
  // 起動時だけ効く層 B のキーの起動時の値（最初の #setup で取る。以後の変更は警告して無視）
  #startup: Map<string, unknown> | null = null;
  // appOption の起動時の値（同上。層 B の appOption は起動時だけ効くので、要素自身の読み
  // （currentLang・pwa-manifest の既定の appId・プロパティの読み）はこの値を見る。起動後の代入は子へ流すだけ）
  #startupAppOption: Record<string, unknown> | undefined;
  // 旧 API の pwaWorker: false / null（disablePwaWorker）。Service Worker を登録しない
  #pwaNoWorker = false;
  // 状態 URL（state-url）: 起動時に URL から読んだ復元値（子の restore として流す）
  #urlRestore: Restore | null = null;
  // 子が restore を自分で持つ・子の作成が先に始まっていた → ready の後に changeMap で当てる
  #urlRestoreLate = false;
  // URL から状態を当てている間は URL を書かない（旧 restoring）
  #restoring = false;
  // 最後に書いた状態 URL（"#!" の後ろ。同じなら書かない。旧 pathThatSet）
  #pathThatSet: string | undefined;
  #hashListener: (() => void) | null = null;
  // 枠線の表示（層 B の拡張キー showBorder。描画は #updateEnvelope が層 A の setEnvelopes で行う）
  #showBorder = false;
  // マーカーの非表示（旧 setHideMarker。層 A の hideAllMarkers / showAllMarkers が真実を持つ）
  #hideMarker = false;
  // 最後に見た、隠しているマーカーのレイヤーの並び（層 A の hideLayer）。替わったら、検索の輪を描き直す
  #hideLayerSeen: string | undefined;
  // タイルキャッシュ（地図情報の画面）: 一括取得の実行中か・取得中の地図・最後に読んだ統計・描画のまとめ
  #cacheFetching = false;
  // 取得中の地図（取得を始めたときの mapID。表示は今の地図と同じときだけ「取得中」にする）
  #cacheFetchingMapId: string | null = null;
  #cacheStats: TileCacheStats | undefined;
  #cacheFrame = 0;
  // 統計の読み取りの世代（地図情報を閉じた・地図を替えた・言語を変えたら古い読み取りを捨てる）。
  // 一括取得の印とは分ける（取得は閉じる・言語・地図の切り替えでは捨てない）
  #cacheGeneration = 0;
  // 一括取得の印（進み具合と終わりの受け取り。取得を始めるたび・止めるときに増やす）
  #cacheFetchToken = 0;
  // 一括取得の通知が途絶えたかを見る timer（呼び出しが解決してから、終わりの通知が届くまで）
  #cacheFetchStallTimer: ReturnType<typeof setTimeout> | null = null;
  // 起動時の拡張キー（restore・状態 URL・restoreSession の showBorder・openedMarker）を当てたか
  #startupStateApplied = false;
  #pwaStarted = false;
  /** 「この地図について」の画像のうち、Service Worker に残すよう頼んだ物 */
  readonly #aboutImagesKept = new Set<string>();
  // Service Worker の登録の待ち（決着するか上限の時間が過ぎるまで。その後は undefined）
  #pwaPending: Promise<unknown> | undefined;
  // #setup の印（登録の待ちの間に繋ぎ直されたら、古い待ちの続きを捨てる）
  #setupToken = 0;
  // 最後の GPS の結果のエラー（旧 lastGPSError。alwaysGpsOn のときの GPS ボタンの再表示に使う）
  #lastGpsError: string | undefined;
  // 範囲外・GPS エラーのモーダルに出している内容（開いたまま言語を変えたら、これで題名と本文を描き直す）
  #gpsModalOutOfMap = false;
  #gpsModalError: string | undefined;
  // 開いているモーダルと、開く前にフォーカスがあった要素（閉じたときにそこへ戻す。<dialog> を使わずに
  // WAI-ARIA の dialog の作法を満たすための要件: フォーカスを戻す・背景を inert にする）
  #modalInvokers = new Map<HTMLElement, HTMLElement | null>();
  // モーダルを開いたときに自分で inert を付けた背景の要素（閉じるときはこれだけを外す。
  // ページ側が light DOM の子に付けていた inert は触らない）
  #inertByModal = new Set<Element>();
  // モーダルを開いている間だけ light DOM の子の出し入れを見張る（足された子にも inert を付け、
  // 外へ移された子からは自分が付けた inert を外す）
  #inertObserver: MutationObserver | null = null;
  #toastTimer: ReturnType<typeof setTimeout> | undefined;
  // スプラッシュ: 起動時に 1 回だけ出し、最短の表示時間と準備完了の両方を満たした後にフェードで隠す
  #splashShown = false;
  #splashCompleted = false;
  #splashMinMet = false;
  #splashImagePending = false;
  #splashHiding = false;
  #splashShownAt = 0;
  #loadingAnnounced = false;
  #splashDelayTimer: ReturnType<typeof setTimeout> | undefined;
  #splashMinTimer: ReturnType<typeof setTimeout> | undefined;
  #splashImageTimer: ReturnType<typeof setTimeout> | undefined;
  #splashFadeTimer: ReturnType<typeof setTimeout> | undefined;
  #splashImgCleanup: (() => void) | null = null;
  #splashDone: Deferred = deferred();
  // 操作ボタンの自動非表示（旧 setMapOnOff。層 A から層 B へ移した tap-duration / tap-ui-vanish）
  #fadeTimer: ReturnType<typeof setTimeout> | undefined;
  // app-envelope（開発用）: 起動時に 1 回だけ範囲の包囲矩形を console に出す
  #appEnvelopeLogged = false;
  // タッチ端末（旧 "ontouchstart" in window。ズームのボタンを隠す）
  #isTouch = typeof window !== "undefined" && "ontouchstart" in window;

  constructor() {
    super();
    this.#root = this.attachShadow({ mode: "open" });
    const style = document.createElement("style");
    style.textContent = MAPLAT_UI_CSS;
    this.#root.appendChild(style);
    const holder = document.createElement("template");
    holder.innerHTML = TEMPLATE;
    this.#root.appendChild(holder.content);
    const q = <T extends Element = HTMLElement>(selector: string) =>
      this.#root.querySelector(selector) as T;
    this.#el = {
      frame: q(".frame"),
      title: q(".map-title"),
      titleText: q(".map-title .text"),
      switcher: q(".map-switcher"),
      zoomIn: q<HTMLButtonElement>(".zoom-in"),
      zoomOut: q<HTMLButtonElement>(".zoom-out"),
      gps: q(".ctl-gps"),
      home: q(".ctl-home"),
      searchButton: q(".ctl-search"),
      compass: q(".ctl-compass"),
      needle: q(".ctl-compass .needle"),
      infoButton: q(".ctl-info"),
      borderButton: q(".ctl-border"),
      hideMarkerButton: q(".ctl-hide-marker"),
      info: q(".map-info-modal"),
      infoTitle: q(".map-info-modal .title"),
      infoClose: q<HTMLButtonElement>(".map-info-modal .close"),
      infoMeta: q(".map-info-modal dl.map-meta"),
      cacheSection: q(".map-info-modal .map-cache"),
      cacheHeading: q(".map-info-modal .cache-heading"),
      cacheSize: q(".map-info-modal .cache-size"),
      cacheFetch: q<HTMLButtonElement>(".map-info-modal .cache-fetch"),
      cacheDelete: q<HTMLButtonElement>(".map-info-modal .cache-delete"),
      slider: q<HTMLInputElement>(".slider"),
      markerListButton: q(".ctl-marker-list"),
      memoButton: q(".ctl-memo"),
      markerList: q(".marker-list-modal"),
      markerListTitle: q(".marker-list-modal .title"),
      markerListClose: q<HTMLButtonElement>(".marker-list-modal .close"),
      markerLayers: q<HTMLUListElement>(".marker-list-modal ul.layers"),
      poiMenu: q(".poi-menu"),
      poiMenuList: q<HTMLUListElement>(".poi-menu ul"),
      modal: q(".poi-modal"),
      poiTitle: q(".poi-modal .title"),
      poiClose: q<HTMLButtonElement>(".poi-modal .close"),
      poiBody: q(".poi-modal .body"),
      poiShare: q(".poi-modal .poi-share"),
      poiQr: q(".poi-modal .poi-share .qr"),
      shareButton: q(".ctl-share"),
      share: q(".share-modal"),
      shareTitle: q(".share-modal .title"),
      shareClose: q<HTMLButtonElement>(".share-modal .close"),
      shareApp: q('.share-modal [data-share-kind="app"]'),
      shareView: q('.share-modal [data-share-kind="view"]'),
      qrApp: q('.share-modal [data-share-kind="app"] .qr'),
      qrView: q('.share-modal [data-share-kind="view"] .qr'),
      gpsModal: q(".gps-modal"),
      gpsTitle: q(".gps-modal .title"),
      gpsMessage: q(".gps-modal .gps-message"),
      gpsClose: q<HTMLButtonElement>(".gps-modal .close"),
      aboutButton: q(".ctl-about"),
      about: q(".about-modal"),
      aboutTitle: q(".about-modal .title"),
      aboutClose: q<HTMLButtonElement>(".about-modal .close"),
      aboutBody: q(".about-modal .body"),
      helpButton: q(".ctl-help"),
      help: q(".help-modal"),
      helpTitle: q(".help-modal .title"),
      helpClose: q<HTMLButtonElement>(".help-modal .close"),
      helpBody: q(".help-modal .body"),
      splash: q(".splash"),
      splashTitle: q(".splash .splash-title"),
      splashLoading: q(".splash .splash-loading"),
      splashImage: q(".splash .splash-image"),
      splashImg: q<HTMLImageElement>(".splash .splash-img"),
      splashLive: q(".splash-live"),
      loadError: q(".load-error"),
      loadErrorMessage: q(".load-error-message"),
      toast: q(".toast")
    };
    // タッチ端末はズームのボタンを隠す（旧 "ontouchstart" in window → .ol-touch .ol-zoom）
    if (this.#isTouch) this.#el.frame.classList.add("touch");
    // 検索のパネルが要素に触れる口（要素の private には直接触れさせない）
    // eslint-disable-next-line @typescript-eslint/no-this-alias
    const self = this;
    this.#search = new SearchPanel(
      q(".search-panel"),
      q(".ctl-search button"),
      {
        get currentLang() {
          return self.currentLang;
        },
        t: (key, option) => this.t(key, option),
        poiLayers: () => this.#poiLayers(),
        markersHidden: () => this.#hideMarker,
        setHideMarker: flag => this.setHideMarker(flag),
        selectMarker: id => {
          this.#selectMarker(id);
          this.#revealSearchSelection(id);
        },
        unselectMarker: () => this.#unselect(),
        openMarker: id => this.openMarker(id),
        layoutChanged: () => this.#syncSearchLayout(),
        translateText: fragment => this.translateText(fragment),
        session: () => this.#getLocationSession(),
        area: () => this.#searchArea(),
        outside: lnglat => this.#searchOutside(lnglat),
        centerOn: ([longitude, latitude]) =>
          this.#call("setViewpoint", app =>
            app.setViewpoint({ longitude, latitude })
          ),
        showMarks: marks => this.#drawSearchMarks(marks),
        center: () => this.#searchArea().near,
        gpsLngLat: () => this.#gpsLngLat(),
        showRoute: lines => this.#drawRoute(lines),
        showAttributions: list => this.#setLocationAttributions(list),
        keepsPlacesWhenClosed: () => this.#supports("attribution-extras"),
        memoEnabled: () => this.#memo.enabled,
        addMemo: seed => this.#memo.addFromPlace(seed),
        hasMemo: seed => this.#memo.hasFromPlace(seed),
        memos: () =>
          this.#memo.enabled ? (this.#memo.store?.list() ?? []) : [],
        openMemo: id => this.#memo.openEdit(id),
        startGps: () => this.#startGpsForRoute(),
        gpsReason: code => this.#gpsReason(code),
        fitRoute: (points, reset) => this.#fitRoute(points, reset),
        movingMap: () => this.#fitRunning > 0
      }
    );
    // 板の高さは、行を開く・経路の中身が替わる・詳しい道順を開くなどで変わる。下から出る板の上へ上げた
    // 帰属表記の箱と、まわりの部品の配置を、板の大きさに合わせ直す
    if (typeof ResizeObserver !== "undefined")
      new ResizeObserver(() => {
        if (this.#search.isOpen) this.#syncSearchLayout();
      }).observe(this.#search.element);
    this.#memo = new MemoController(this.#root, {
      get currentLang() {
        return self.currentLang;
      },
      t: (key, option) => this.t(key, option),
      appKey: () => this.#memoAppKey(),
      storage: () => {
        try {
          return typeof localStorage !== "undefined" ? localStorage : null;
        } catch {
          return null;
        }
      },
      app: () => (this.#app && this.#appReady ? this.#app : null),
      call: (name, fn) => this.#call(name, fn),
      openModal: modal => this.#openModal(modal),
      closeModal: modal => this.#closeModal(modal),
      toast: (message, action) => this.showToast(message, undefined, action),
      markersHidden: () => this.#hideMarker,
      showMarkers: () => this.setHideMarker(false),
      menuAt: (items, clientX, clientY, label, touch) => {
        const frame = this.#el.frame.getBoundingClientRect();
        // 汎用メニューと同じ口（旧 API の showMenu と同じく、重なった POI の一覧ではない）。
        // タッチ・ペンの入口のときだけ、項目を押しやすい高さにする
        this.#poiMenuList = [];
        this.#showMenuInternal(() => items, {
          at: { x: clientX - frame.left, y: clientY - frame.top },
          label,
          touch: touch === true
        });
      },
      closeMenu: () => this.#closeMenu(),
      center: () => this.#searchArea().near,
      centerOn: ([longitude, latitude]) =>
        this.#call("setViewpoint", app =>
          app.setViewpoint({ longitude, latitude })
        ),
      selectMarker: id => this.#selectMarker(id),
      unselectMarker: () => this.#unselect()
    });
    this.#annotation = new AnnotationController({
      get currentLang() {
        return self.currentLang;
      },
      t: (key, option) => this.t(key, option),
      app: () => (this.#app && this.#appReady ? this.#app : null),
      appData: () => this.#readAppData(),
      call: (name, fn) => this.#call(name, fn),
      warn: message =>
        this.#warnOnce(`annotation:${message}`, `[maplat-ui] ${message}`)
    });
    this.#wire();
    this.#observeControlLayout();
    this.#renderTexts();
  }

  // ---- ライフサイクル ----

  connectedCallback() {
    // 登録前に代入されたプロパティを拾い直す（lazy property upgrade）
    for (const def of [...LAYER_A_ATTRS, ...UI_ATTRS])
      this.#upgradeProperty(def.prop);
    for (const def of LAYER_A_PROPS) this.#upgradeProperty(def.prop);
    for (const prop of UI_ONLY_PROPS) this.#upgradeProperty(prop);
    if (typeof document !== "undefined" && document.readyState === "loading") {
      // 文書の解析中に繋がったときは、子（<maplat-app slot="map">）が解析されるのを待つ
      if (!this.#setupListener) {
        this.#setupListener = () => {
          this.#setupListener = null;
          this.#setup();
        };
        document.addEventListener("DOMContentLoaded", this.#setupListener, {
          once: true
        });
      }
      return;
    }
    this.#setup();
  }

  disconnectedCallback() {
    // DOM 内の移動（外して同じ拍で差し戻す）では外さない
    queueMicrotask(() => {
      if (this.isConnected) return;
      this.#detach();
      if (this.#hashListener && typeof window !== "undefined")
        window.removeEventListener("hashchange", this.#hashListener);
      this.#hashListener = null;
    });
  }

  attributeChangedCallback(
    name: string,
    oldValue: string | null,
    newValue: string | null
  ) {
    if (oldValue === newValue || this.#reflecting) return;
    if (name === "lang") {
      // まず今の言語でスプラッシュ・読み込み失敗を描き直し、言語ファイルを読み終えてから全体を描き直す
      this.#renderSplashTexts();
      this.#renderLoadErrorText();
      void this.#reloadLang();
      return;
    }
    const uiDef = UI_ATTR_BY_NAME.get(name);
    if (uiDef) {
      if (uiDef.startup) {
        // 起動後の変更は警告して無視する（作り直さない。読み取りは起動時の値を返す）
        if (this.#startup)
          this.#rejectStartupWrite(uiDef, `attribute "${name}"`);
        return;
      }
      if (uiDef === ATTR_ENABLE_SHARE) {
        this.#renderShareButton();
        if (this.#parseOwnAttribute(ATTR_ENABLE_SHARE) !== true)
          this.#closeShare();
        this.#renderPoiShare();
      }
      if (uiDef === ATTR_COMPASS_ACTION) this.#renderCompass();
      if (uiDef === ATTR_SET_DOCUMENT_TITLE) this.#applyDocumentTitle();
      if (uiDef === ATTR_ENABLE_BORDER) {
        // 起動後に外されたら、描いた枠線も消す
        if (this.#parseOwnAttribute(ATTR_ENABLE_BORDER) !== true) {
          if (this.#showBorder) this.setShowBorder(false);
        }
        this.#renderBorderButton();
      }
      if (uiDef === ATTR_ENABLE_HIDE_MARKER) this.#renderHideMarkerButton();
      if (uiDef === ATTR_ENABLE_MARKER_LIST) {
        this.#renderMarkerListButton();
        if (this.#parseOwnAttribute(ATTR_ENABLE_MARKER_LIST) !== true)
          this.#closeMarkerList();
      }
      // 起動後に外されたら、パネルを閉じて結果も消す
      if (uiDef === ATTR_ENABLE_SEARCH) this.#renderSearchButton();
      if (uiDef === ATTR_ENABLE_MEMO) this.#renderMemoButton();
      // ヘルプの付随の行（共有・枠線・マーカーの非表示・マーカー一覧・検索）と全体の図は enable-* に従う。
      // 全体の図は実物のボタンの出し分けを読むので、ボタンを更新した後で作り直す
      if (HELP_GATED_ATTRS.has(uiDef) && !this.#el.help.hidden)
        this.#renderHelp();
      // enable-poi-html-no-scroll は次に開く POI から効く
      return;
    }
    const def = LAYER_A_ATTR_BY_NAME.get(name);
    if (def) {
      // 利用者が起動前に書いた値は状態 URL より強い（後から書いた方が値）
      this.#urlOverrides.delete(def.prop);
      this.#flowKey(def.prop);
    }
  }

  static {
    const proto = MaplatUiElement.prototype as unknown as Record<
      string,
      unknown
    >;
    // 属性と同期するキー（層 A へ流すもの・層 B のもの）。値の解釈は層 A と同じ
    for (const def of [...LAYER_A_ATTRS, ...UI_ATTRS]) {
      Object.defineProperty(proto, def.prop, {
        configurable: true,
        enumerable: true,
        get(this: MaplatUiElement) {
          // 起動時だけ効くキーは起動後は起動時の値を返す
          if (this.#startup?.has(def.prop)) return this.#startup.get(def.prop);
          return this.#parseOwnAttribute(def);
        },
        set(this: MaplatUiElement, value: unknown) {
          if (def.startup && this.#startup && UI_ATTR_BY_NAME.get(def.attr)) {
            this.#rejectStartupWrite(def, `property "${def.prop}"`);
            return;
          }
          const text = formatAttributeValue(def, value);
          if (text == null) this.removeAttribute(def.attr);
          else this.setAttribute(def.attr, text);
        }
      });
    }
    // プロパティのみのキー
    for (const def of LAYER_A_PROPS) {
      Object.defineProperty(proto, def.prop, {
        configurable: true,
        enumerable: true,
        get(this: MaplatUiElement) {
          // appOption は起動時だけ効く（起動後は起動時の値を返す。子へは今の値が流れる）
          if (def.prop === "appOption") return this.#ownAppOption();
          return this.#props.get(def.prop);
        },
        set(this: MaplatUiElement, value: unknown) {
          if (def.prop === "restore") this.#checkLateRestore(value);
          if (value == null) this.#props.delete(def.prop);
          else this.#props.set(def.prop, value);
          this.#flowKey(def.prop);
        }
      });
    }
  }

  // ---- 状態の読み取り----

  /** 子の ready の後、UI の部品（地図の一覧・題名・ボタンの状態）が揃ったときに解決する。 */
  get ready(): Promise<void> {
    return this.#ready.promise;
  }

  /**
   * 互換層 `MaplatUi.splashPromise` 用: スプラッシュが消えたとき（出さないときは準備完了のとき）に解決する。
   * @internal
   */
  waitSplashHidden(): Promise<void> {
    return this.#splashDone.promise;
  }

  /** 使っている子（層 A の公開面だけを持つ要素）。子を見つける・作る前は null。 */
  get app(): MaplatAppElement | null {
    return this.#app;
  }

  /**
   * 解決後の言語（lang 属性 → appOption.lang（移行用・起動時の値）→ 設定ファイルの lang → ブラウザ）。
   * appOption は起動時だけ効くので、起動後に代入してもこの解決は変わらない。
   */
  get currentLang(): string {
    const own = this.getAttribute("lang");
    const option = this.#ownAppOption()?.lang;
    const fromFile = this.#readAppData()?.lang;
    const lang =
      own ||
      (typeof option === "string" && option) ||
      (typeof fromFile === "string" && fromFile) ||
      browserLanguage() ||
      "en";
    return normalizeLang(lang);
  }

  // ---- メソッド----

  /** 多言語の文字列から currentLang の値を選ぶ（旧 MaplatUi.translate。HTMLElement.translate と衝突させない）。 */
  translateText(fragment?: Localized): string | undefined {
    return pickLocalized(fragment, this.currentLang);
  }

  /** UI の文言（旧 MaplatUi.t。言語ファイルを読み終えるまでは内蔵の辞書を使う）。 */
  t(key: string, option?: object): string {
    const lang = this.currentLang;
    const strings =
      this.#stringsLang === lang ? (this.#strings ?? undefined) : undefined;
    return translateKey(
      lang,
      key,
      option as Record<string, unknown> | undefined,
      strings
    );
  }

  /** POI の吹き出しを id で開く（旧 handleMarkerActionById）。地図の準備前・見つからないときは何もしない。 */
  openMarker(id: string): void {
    this.#openMarkerById(id, false);
  }

  /**
   * POI を id で開く。`fromStateUrl` が真（状態 URL の `om:` から開く）なら、`directgo` を持つ POI は
   * 遷移させずに何もしない。URL を開いただけで、利用者が押していない遷移を起こさないため。
   * 要素自身は `directgo` の POI を `om:` に書かない（`#openPoi` は遷移して吹き出しを開かない）ので、
   * 要素が書いた URL の復元はこれで変わらない。
   */
  #openMarkerById(id: string, fromStateUrl: boolean): void {
    const app = this.#app;
    if (!app || !this.#appReady) return;
    let datum: MaplatPoi | undefined;
    try {
      datum = app.getMarker(id);
    } catch {
      datum = undefined;
    }
    if (!datum) return;
    if (fromStateUrl && datum.directgo) return;
    this.#openPoi(datum);
  }

  /**
   * 枠線の表示を切り替える（旧 setShowBorder）。層 A の状態に拡張キー showBorder（1/0）として載せ
   * （restoreSession の localStorage・updateState に乗る）、層 A の setEnvelopes で地図の範囲を描く
   * （supports("envelopes") が偽の層 A では何も描かない）。状態 URL の sb にも書く。地図の準備前は何もしない。
   */
  setShowBorder(flag: boolean): void {
    if (!this.#app || !this.#appReady) return;
    this.#showBorder = !!flag;
    // 枠線の表示中だけ、スライダーの範囲を持つ地図のカードに枠を出す（旧 .show-border のスライドの枠）
    this.#baseSlider?.setShowBorder(this.#showBorder);
    this.#overlaySlider?.setShowBorder(this.#showBorder);
    this.#call("requestUpdateState", app =>
      app.requestUpdateState({ showBorder: flag ? 1 : 0 })
    );
    this.#updateEnvelope();
    this.#renderBorderButton();
    this.#updateUrl();
  }

  /**
   * 指定した経緯度に重なる（範囲を持つ）地図の mapID を、範囲の狭い順に返す（旧 ui_marker.ts の
   * xyToMapIDs）。層 A の公開面だけで求める: 画面の 4 隅（getViewExtent）と各地図の範囲
   * （getMapEnvelope）を経緯度で比べる（old は merc と turf を使っていた）。
   * 今の地図は候補から外し、範囲の面積が画面の面積の threshold 倍以上の地図は外す（旧と同じ既定 10）。
   * 地図の準備前は空の配列。
   */
  async mapsAt(point: LngLat, threshold = 10): Promise<string[]> {
    const app = this.#app;
    if (!app || !this.#appReady || !point) return [];
    const view = this.#safeCall(() => app.getViewExtent());
    const viewArea =
      Array.isArray(view) && view.length >= 3 ? polygonArea(view) : 0;
    const current = app.currentMapId ?? this.#currentMapId;
    const found: { mapID: string; area: number }[] = [];
    for (const item of this.#maps) {
      if (!item.hasEnvelope) continue;
      if (item.mapID === current) continue;
      const envelope = this.#safeCall(() => app.getMapEnvelope(item.mapID));
      if (!Array.isArray(envelope) || envelope.length < 3) continue;
      if (!pointInPolygon(point, envelope)) continue;
      const area = polygonArea(envelope);
      // 旧: envelopeAreaIndex / areaIndex < threshold（画面の面積が取れないときは通さない）
      if (!(viewArea > 0 && area / viewArea < threshold)) continue;
      found.push({ mapID: item.mapID, area });
    }
    found.sort((a, b) => a.area - b.area);
    return found.map(f => f.mapID);
  }

  /** 公開面のメソッドを呼び、失敗したら undefined（mapsAt の補助）。 */
  #safeCall<T>(fn: () => T): T | undefined {
    try {
      return fn();
    } catch (err) {
      console.warn(`<${MAPLAT_UI_TAG}>: mapsAt failed`, err);
      return undefined;
    }
  }

  /**
   * マーカーの表示を切り替える（旧 setHideMarker）。層 A の hideAllMarkers / showAllMarkers を呼ぶ
   * （層 A が同じ値を状態の hideMarker に書くので、restoreSession・updateState・状態 URL の hm に乗る）。
   * 地図の準備前は何もしない。
   */
  setHideMarker(flag: boolean): void {
    if (!this.#app || !this.#appReady) return;
    this.#hideMarker = !!flag;
    if (flag) this.#call("hideAllMarkers", app => app.hideAllMarkers());
    else this.#call("showAllMarkers", app => app.showAllMarkers());
    this.#renderHideMarkerButton();
    this.#search.syncMarkersHidden();
    if (!this.#el.markerList.hidden) this.#renderMarkerListNotice();
    this.#updateUrl();
  }

  /**
   * 共有する URL（旧 getShareUrl と同じ）。"view" は今の表示の URL（state-url なら状態を書いてから読む）、
   * "app" は ? と # を落としたアプリの URL。
   */
  getShareUrl(type: ShareUrlType): string {
    if (type === "view") this.#updateUrl();
    return shareUrlOf(
      type,
      typeof location !== "undefined" ? location.href : ""
    );
  }

  /**
   * 短い知らせを出す（旧 showToast。旧は document.body に置いていた。ここでは Shadow DOM の中に置く）。
   * target を渡すとその近く（.recipient の囲みがあればその中央）に、無ければ下の中央に 1.5 秒出す。
   */
  showToast(
    message: string,
    target?: HTMLElement,
    action?: { label: string; run: () => void }
  ): void {
    const anchor =
      target && typeof target.getBoundingClientRect === "function"
        ? ((target.closest?.(".recipient") as HTMLElement | null) ?? target)
        : null;
    this.#presentToast(
      message,
      toastDuration(message, !!action),
      action,
      style => {
        if (anchor) {
          // トーストは地図の枠の中に置くので、枠の左上からの位置にする
          const rect = anchor.getBoundingClientRect();
          const frame = this.#el.frame.getBoundingClientRect();
          style.left = `${rect.left - frame.left + rect.width / 2}px`;
          style.top = `${rect.top - frame.top + rect.height / 2}px`;
          style.bottom = "auto";
          style.transform = "translate(-50%, -50%)";
        } else {
          style.left = "50%";
          style.top = "auto";
          style.bottom = "30px";
          style.transform = "translateX(-50%)";
        }
      }
    );
  }

  /**
   * トーストの本体。1 枚を使い回すので、続けて出すと文言を替えて時間を測り直す（後の知らせが見える）。
   * 位置は place が決める。幅の指定は毎回消してから place に渡す。
   */
  #presentToast(
    message: string,
    durationMs: number,
    action: { label: string; run: () => void } | undefined,
    place: (style: CSSStyleDeclaration) => void
  ) {
    const toast = this.#el.toast;
    toast.textContent = String(message);
    toast.classList.toggle("has-action", action !== undefined);
    if (action) {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "toast-action";
      button.setAttribute("part", "toast-action");
      button.textContent = action.label;
      button.addEventListener("click", () => {
        toast.classList.remove("show");
        action.run();
      });
      toast.append(button);
    }
    toast.style.width = "";
    toast.style.maxWidth = "";
    place(toast.style);
    toast.classList.add("show");
    if (this.#toastTimer) clearTimeout(this.#toastTimer);
    this.#toastTimer = setTimeout(() => {
      this.#toastTimer = undefined;
      toast.classList.remove("show");
    }, durationMs);
  }

  // ---- 旧 UI の互換層（src/legacy/）のための口（移行期だけ）----
  //
  // ここから下はすべて @internal。層 B の公開面（公開の 8 メソッド）には数えない。
  // 旧 API（MaplatUi）の外形を保つために、互換層が要素の部品へ委譲するだけの口を置く。
  // 旧 API は 1.x の間ずっと残す（メジャー版まで）ので、この口も残す。

  /**
   * 言語ファイルの読み込みが済むまで待つ。
   * @internal 旧 UI の onUiConfigure は i18n を読んでから利用者の hook を呼んでいた
   *   （`docs/ui-core-lifecycle.md` の「What Maplat UI does per phase」を参照）。
   *   互換層はこの口を待ってから hook を呼ぶ。読み込みに失敗しても reject しない（en へ落ちる）。
   */
  whenI18nReady(): Promise<void> {
    return this.#ensureLanguage();
  }

  /** @internal 状態 URL を今の状態で書き直す（旧 MaplatUi.updateUrl）。 */
  refreshStateUrl(): void {
    this.#updateUrl();
  }

  /** @internal 枠線（envelope）を描き直す（旧 MaplatUi.updateEnvelope）。 */
  refreshEnvelopes(): void {
    this.#updateEnvelope();
  }

  /** @internal スライダーの見出しを詰め直す（旧 MaplatUi.ellips の移設先。`ellipsize` を呼ぶ）。 */
  refreshEllipsis(): void {
    this.#baseSlider?.refresh();
    this.#overlaySlider?.refresh();
  }

  /** @internal その地図がその行のスライダーにあるか（旧 checkOverlayID。overlay は重ねる地図の行）。 */
  hasMap(mapID: string, kind: "base" | "overlay" = "overlay"): boolean {
    return typeof mapID === "string" && mapID !== ""
      ? this.slider(kind)?.hasMap(mapID) === true
      : false;
  }

  /**
   * @internal 旧 API の `pwaWorker: false / null`（Service Worker を登録しない。manifest は足す）。
   *   互換層が起動前に呼ぶ。属性の `pwa-worker` には「登録しない」の値が無いので、移行期の口として置く。
   */
  disablePwaWorker(): void {
    this.#pwaNoWorker = true;
  }

  /**
   * @internal POI のメディアの表示部品（`@c4h/quyuan` の `qy-swiper` 等）を先に読み込む。
   *   旧 UI は起動時に Chuci を静的に import して登録していた（旧 ui_marker.ts）。旧 API の利用者は
   *   起動の後に `cc-swiper` を自分のページで使えたので、互換層が起動時に呼ぶ（新 UI は最初のメディアで読む）。
   *   Quyuan は同梱の Chuci の `cc-*` を未登録のときだけ登録する ∴ 起動の後も `cc-swiper` は使える。
   */
  preloadMediaViewer(): Promise<void> {
    return loadQuyuan();
  }

  /**
   * @internal 透過度のスライダーを使える・使えないにする（旧 `sliderNew.setEnable`。互換層が委譲する）。
   *   旧と同じく次の地図の切り替えで「重ね地図のときだけ使える」に戻る。
   */
  setTransparencyEnabled(flag: boolean): void {
    this.#el.slider.disabled = !flag;
  }

  /** @internal 地図の切り替えスライダー（旧 baseSwiper / overlaySwiper の facade が委譲する先）。 */
  slider(kind: "base" | "overlay"): MapSlider | null {
    return kind === "base" ? this.#baseSlider : this.#overlaySlider;
  }

  /** @internal 文言のキーが訳せるか（旧 i18n.exists の近似。キーのままなら訳が無い）。 */
  hasTranslation(key: string): boolean {
    return this.t(key) !== key;
  }

  /**
   * 旧 modalSetting(type) の名前で画面を開く。
   * @internal 旧 UI は 1 つのモーダルに class を付け替えていた。ここでは画面ごとの部品を開く。
   *   種類: load（スプラッシュ）・poi・share・help・map（地図情報）・marker_list・gpsD（範囲外）。
   *   地図の準備前は何もしない（旧は core-ready の後に配線していた）。
   */
  openModalByLegacyName(type: string): void {
    switch (type) {
      case "load":
        this.#showSplash();
        return;
      case "poi":
        if (this.#poi) this.#openModal(this.#el.modal);
        return;
      case "share":
        this.#openShare();
        return;
      case "help":
        this.#openHelp();
        return;
      case "map":
        this.#openMapInfo();
        return;
      case "marker_list":
        this.#openMarkerList();
        return;
      case "gpsD":
        this.#showGpsModal(true);
        return;
      case "gpsW":
        this.#showGpsModal(false);
        return;
      default:
        this.#warnOnce(
          `modal:${type}`,
          `<${MAPLAT_UI_TAG}>: unknown legacy modal "${type}"; nothing was opened.`
        );
    }
  }

  // ---- 子の <maplat-app> ----

  #setup() {
    if (!this.isConnected) return;
    this.#start();
    // 待ちの間に繋ぎ直された（DOM 内の移動など）ら、古い待ちの続きは捨てる（子を二重に作らない）
    const token = ++this.#setupToken;
    const connect = () => {
      // 待ちの間に外されたら繋がない（次に繋がったときの #setup が改めて繋ぐ）
      if (token !== this.#setupToken || !this.isConnected) return;
      const found = this.#findChild();
      if (found) {
        if (found !== this.#app || !this.#unsubscribe) this.#bind(found);
      } else {
        // 子が無ければ <maplat-app slot="map"> を自分の light DOM の子として作る。
        // 層 A のキーは繋ぐ前に流す（子は繋がった拍の後で作成を始めるので、同じ拍の値を取りこぼさない）
        const app = document.createElement(MAPLAT_APP_TAG) as MaplatAppElement;
        app.setAttribute("slot", "map");
        this.#bind(app);
        this.appendChild(app);
      }
      document.addEventListener("keydown", this.#onDocumentKeyDown, true);
      document.addEventListener(
        "pointerdown",
        this.#onDocumentPointerDown,
        true
      );
    };
    // Service Worker の登録を、Core に地図を作らせる前に始めて待つ（MaplatCore#187）。
    // これより早く地図を作ると、登録がまだ見えない境界（実測 5〜30 ミリ秒）で Core が制御を待たず、
    // そのページの間タイルキャッシュが効かなくなる
    const child = this.#findChild();
    const registration = this.#startPwa(child);
    // 待つのは enable-cache かつ Service Worker が使えるときだけ。登録の失敗でも例外で止めず進む
    if (registration && this.#awaitSwRegistration(child)) {
      registration.then(connect, connect);
    } else {
      connect();
    }
  }

  /**
   * Service Worker の登録の完了を待つか（Core に地図を作らせる前に）。
   * 待つのは enable-cache が真で Service Worker が使えるときだけ。それ以外は登録の結果に
   * 依らないので待たない（起動を遅らせない）。enable-cache は子が自分で持っていれば子の値
   * （子へ流すときと同じ優先順位）
   */
  #awaitSwRegistration(child: MaplatAppElement | null): boolean {
    const enabled = child?.hasAttribute(ATTR_ENABLE_CACHE.attr)
      ? parseAttributeValue(
          ATTR_ENABLE_CACHE,
          child.getAttribute(ATTR_ENABLE_CACHE.attr),
          () => {},
          MAPLAT_APP_TAG
        )
      : this.#parseOwnAttribute(ATTR_ENABLE_CACHE);
    if (enabled !== true) return false;
    return typeof navigator !== "undefined" && !!navigator.serviceWorker;
  }

  /** 起動（最初の #setup）: 起動時だけ効く層 B のキーの値を取り、状態 URL の監視を始める。 */
  #start() {
    if (!this.#startup) {
      const snapshot = new Map<string, unknown>();
      for (const def of UI_ATTRS)
        if (def.startup) snapshot.set(def.prop, this.#parseOwnAttribute(def));
      this.#startup = snapshot;
      // appOption も起動時の値で固定する（層 B の appOption は起動時だけ効く）
      this.#startupAppOption = this.#props.get("appOption") as
        Record<string, unknown> | undefined;
    }
    if (
      this.#stateUrlOn() &&
      !this.#hashListener &&
      typeof window !== "undefined"
    ) {
      this.#hashListener = () => this.#onHashChange();
      window.addEventListener("hashchange", this.#hashListener);
    }
  }

  /** state-url が起動時に真だったか。 */
  #stateUrlOn(): boolean {
    return this.#startup?.get(ATTR_STATE_URL.prop) === true;
  }

  /**
   * 要素自身が読む appOption（層 B の appOption は起動時だけ効く）。
   * 起動後は起動時の値（起動前は与えられた値）を返す。起動後の代入は子へ流すだけで、
   * 層 B の読み（言語の解決・pwa-manifest の既定の appId・このプロパティの読み）には効かせない。
   */
  #ownAppOption(): Record<string, unknown> | undefined {
    if (this.#startup) return this.#startupAppOption;
    return this.#props.get("appOption") as Record<string, unknown> | undefined;
  }

  // ---- 操作ボタンの自動非表示（旧 src/index.ts:1070-1123 の setMapOnOff）----

  /**
   * 自動非表示の対象（旧 Core の setMapOnOff が隠す .ol-control 全部）。旧は透過度のスライダー・
   * 地図の切り替えのスワイパー・題名も .ol-control だった（旧 ui_init.ts:1486-1492）。
   */
  #controls(): HTMLElement[] {
    return Array.from(
      this.#root.querySelectorAll<HTMLElement>(
        ".ctl, .slider, .map-title, .map-slider"
      )
    );
  }

  #setFade(on: boolean) {
    for (const control of this.#controls())
      control.classList.toggle("fade", on);
  }

  #clearFadeTimer() {
    if (!this.#fadeTimer) return;
    clearTimeout(this.#fadeTimer);
    this.#fadeTimer = undefined;
  }

  /** tap-duration の後にボタンを戻す（旧 moveend の setTimeout）。 */
  #scheduleFade() {
    this.#clearFadeTimer();
    this.#fadeTimer = setTimeout(() => {
      this.#fadeTimer = undefined;
      this.#setFade(false);
    }, this.#tapDuration());
  }

  /**
   * 地図のクリック（旧 mapObject の click）。表示中ならすぐ戻し、隠れていれば tapUIVanish のときだけ
   * 隠して tap-duration の後に戻す（旧と同じ分岐）。
   */
  #onMapClick() {
    this.#clearFadeTimer();
    const controls = this.#controls();
    const hasFade =
      controls.length > 0 && controls[0].classList.contains("fade");
    if (!this.#tapUiVanish() || hasFade) {
      this.#setFade(false);
      return;
    }
    this.#setFade(true);
    this.#scheduleFade();
  }

  /**
   * tap-duration（属性 → 3000。0 も有効）。
   * 要素（新インタフェース）は設定ファイルの機能系キーを読まない
   * （`tapDuration`・`tapUIVanish` が名指しされている）。旧クラスだけが設定ファイルを読む。
   */
  #tapDuration(): number {
    const own = this.#parseOwnAttribute(ATTR_TAP_DURATION);
    if (typeof own === "number" && Number.isFinite(own) && own >= 0) return own;
    return 3000;
  }

  /**
   * tap-ui-vanish（属性 → false。旧名 tapUIVanish）。
   * 設定ファイルの `tapUIVanish` は読まない（上の `#tapDuration` の注釈と同じ）。
   */
  #tapUiVanish(): boolean {
    const own = this.#parseOwnAttribute(ATTR_TAP_UI_VANISH);
    return typeof own === "boolean" ? own : false;
  }

  /**
   * スプラッシュ。起動時に 1 回だけ（initialRestore.mapID・状態 URL・restore・map-id が無いとき）、
   * 設定ファイルが届いた時点で始める。
   *   - 画像あり: 先に題名・文言を出して画像を読み込み、load で箱を出してから 1000 ms 以上出す
   *     （error なら箱を隠して画像なし扱い、準備完了から 3 秒経ったら諦めて隠す）
   *   - 画像なし: 300 ms 以内に準備が終われば出さず、超えたら 600 ms 以上出す
   */
  #showSplash() {
    if (this.#splashCompleted || this.#splashShown) return;
    const app = this.#app;
    if (this.#urlRestore?.mapID) return;
    if (app) {
      try {
        if (app.initialRestore?.mapID) return;
      } catch {
        // 読めない実装では出さない判断はせず、そのまま出す
      }
    }
    this.#splashShown = true;
    this.#clearSplashTimers();
    this.#splashMinMet = false;
    this.#splashImagePending = false;
    this.#splashHiding = false;

    const data = this.#readAppData();
    const splash = typeof data?.splash === "string" ? data.splash : "";
    const src =
      splash !== ""
        ? safeImageUrl(resolveRelativeLink(splash, "img"))
        : undefined;
    if (src === undefined) {
      this.#el.splashImg.removeAttribute("src");
      this.#el.splashImage.hidden = true;
      if (this.#appReady) return;
      this.#splashDelayTimer = setTimeout(() => {
        this.#splashDelayTimer = undefined;
        if (this.#appReady || this.#splashCompleted) return;
        this.#presentSplash(undefined);
      }, SPLASH_NO_IMAGE_DELAY_MS);
      return;
    }
    this.#presentSplash(src);
  }

  #presentSplash(src: string | undefined) {
    const el = this.#el;
    el.loadError.hidden = true;
    this.#renderSplashTexts();
    el.splash.classList.remove("fade-out");
    el.splash.hidden = false;
    this.#splashShownAt = Date.now();
    this.#splashMinMet = false;
    this.#splashHiding = false;
    this.#setBackgroundInert();
    this.#announceLoading();

    if (src === undefined) {
      el.splashImage.hidden = true;
      el.splashImg.removeAttribute("src");
      this.#splashImagePending = false;
      this.#splashMinTimer = setTimeout(() => {
        this.#splashMinTimer = undefined;
        this.#splashMinMet = true;
        this.#tryFinishSplash();
      }, SPLASH_NO_IMAGE_MIN_MS);
      return;
    }

    el.splashImage.hidden = true;
    this.#splashImagePending = true;
    const img = el.splashImg;
    const onLoad = () => {
      if (!this.#splashImagePending) return;
      this.#cleanupSplashImgListeners();
      this.#clearSplashImageTimer();
      this.#splashImagePending = false;
      el.splashImage.hidden = false;
      this.#splashMinMet = false;
      if (this.#splashMinTimer) clearTimeout(this.#splashMinTimer);
      this.#splashMinTimer = setTimeout(() => {
        this.#splashMinTimer = undefined;
        this.#splashMinMet = true;
        this.#tryFinishSplash();
      }, SPLASH_IMAGE_MIN_MS);
    };
    const onError = () => {
      if (!this.#splashImagePending) return;
      this.#cleanupSplashImgListeners();
      this.#clearSplashImageTimer();
      this.#splashImagePending = false;
      el.splashImage.hidden = true;
      img.removeAttribute("src");
      this.#scheduleNoImageRemaining();
    };
    img.addEventListener("load", onLoad);
    img.addEventListener("error", onError);
    this.#splashImgCleanup = () => {
      img.removeEventListener("load", onLoad);
      img.removeEventListener("error", onError);
    };
    img.src = src;
    if (img.complete && img.naturalWidth > 0) onLoad();
  }

  #scheduleNoImageRemaining() {
    const remaining = Math.max(
      0,
      SPLASH_NO_IMAGE_MIN_MS - (Date.now() - this.#splashShownAt)
    );
    if (this.#splashMinTimer) {
      clearTimeout(this.#splashMinTimer);
      this.#splashMinTimer = undefined;
    }
    if (remaining === 0) {
      this.#splashMinMet = true;
      this.#tryFinishSplash();
      return;
    }
    this.#splashMinTimer = setTimeout(() => {
      this.#splashMinTimer = undefined;
      this.#splashMinMet = true;
      this.#tryFinishSplash();
    }, remaining);
  }

  #announceLoading() {
    if (this.#loadingAnnounced) return;
    this.#loadingAnnounced = true;
    this.#el.splashLive.textContent = this.t("html.app_loading_body");
  }

  #renderSplashTexts() {
    const el = this.#el;
    const data = this.#readAppData();
    const rawTitle = this.translateText(data?.appName as Localized | undefined);
    const title = rawTitle?.trim() ? rawTitle : "";
    el.splashTitle.textContent = title;
    el.splashTitle.hidden = title === "";
    el.splashLoading.textContent = this.t("html.app_loading_body");
  }

  #renderLoadErrorText() {
    if (this.#el.loadError.hidden) return;
    this.#el.loadErrorMessage.textContent = this.t("html.app_load_failed");
  }

  #afterAppReadySplash() {
    if (this.#el.splash.hidden) {
      this.#resolveSplashDone();
      return;
    }
    if (this.#splashImagePending && !this.#splashImageTimer) {
      this.#splashImageTimer = setTimeout(() => {
        this.#splashImageTimer = undefined;
        if (!this.#splashImagePending) return;
        this.#cleanupSplashImgListeners();
        this.#splashImagePending = false;
        this.#el.splashImage.hidden = true;
        this.#el.splashImg.removeAttribute("src");
        this.#splashMinMet = true;
        this.#tryFinishSplash();
      }, SPLASH_IMAGE_TIMEOUT_MS);
    }
    this.#tryFinishSplash();
  }

  #tryFinishSplash() {
    if (!this.#appReady) return;
    if (this.#el.splash.hidden) {
      this.#resolveSplashDone();
      return;
    }
    if (this.#splashImagePending || !this.#splashMinMet || this.#splashHiding)
      return;
    this.#hideSplashWithFade();
  }

  #prefersReducedMotion(): boolean {
    return (
      typeof window !== "undefined" &&
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    );
  }

  #hideSplashWithFade() {
    if (this.#el.splash.hidden || this.#splashHiding) return;
    if (this.#prefersReducedMotion()) {
      this.#finishHideSplash();
      return;
    }
    this.#splashHiding = true;
    this.#el.splash.classList.add("fade-out");
    this.#splashFadeTimer = setTimeout(() => {
      this.#splashFadeTimer = undefined;
      this.#finishHideSplash();
    }, SPLASH_FADE_MS);
  }

  #finishHideSplash() {
    this.#clearSplashTimers();
    this.#splashHiding = false;
    this.#splashImagePending = false;
    this.#el.splash.classList.remove("fade-out");
    this.#el.splash.hidden = true;
    this.#setBackgroundInert();
    this.#resolveSplashDone();
  }

  #onAppFailed() {
    this.#clearSplashTimers();
    this.#splashHiding = false;
    this.#splashImagePending = false;
    this.#splashMinMet = false;
    this.#el.splash.classList.remove("fade-out");
    this.#el.splash.hidden = true;
    this.removeAttribute("aria-busy");
    this.#el.loadErrorMessage.textContent = this.t("html.app_load_failed");
    this.#el.loadError.hidden = false;
    this.#setBackgroundInert();
    this.#resolveSplashDone();
  }

  #resolveSplashDone() {
    if (!this.#splashDone.settled) this.#splashDone.resolve();
  }

  #cleanupSplashImgListeners() {
    this.#splashImgCleanup?.();
    this.#splashImgCleanup = null;
  }

  #clearSplashImageTimer() {
    if (!this.#splashImageTimer) return;
    clearTimeout(this.#splashImageTimer);
    this.#splashImageTimer = undefined;
  }

  #clearSplashTimers() {
    this.#cleanupSplashImgListeners();
    if (this.#splashDelayTimer) {
      clearTimeout(this.#splashDelayTimer);
      this.#splashDelayTimer = undefined;
    }
    if (this.#splashMinTimer) {
      clearTimeout(this.#splashMinTimer);
      this.#splashMinTimer = undefined;
    }
    this.#clearSplashImageTimer();
    if (this.#splashFadeTimer) {
      clearTimeout(this.#splashFadeTimer);
      this.#splashFadeTimer = undefined;
    }
  }

  /**
   * PWA を有効にする（pwa-manifest が起動時に与えられていたら 1 回だけ。旧 initPwa）。
   * pwa-manifest が true なら既定のパス ./pwa/${appId}_manifest.json。
   * appId は、子が自分で持つ app-id ＞ 層 B の app-id（子へ流す値）＞ appOption ＞ "sample"。
   * @param child 既定の manifest の appId を読む子（まだ繋いでいない子でも読める）
   * @returns Service Worker の登録の待ち（拒否は受け止めて undefined に解決。上限の時間が過ぎても
   *   解決する）。登録しないとき（`pwa-manifest` が無い・`worker: null`・Service Worker が使えない・
   *   URL が不正）と、待ちが決着した後は undefined
   */
  #startPwa(child?: MaplatAppElement | null): Promise<unknown> | undefined {
    if (this.#pwaStarted || !this.#startup) return this.#pwaPending;
    const manifest = this.#startup.get(ATTR_PWA_MANIFEST.prop);
    if (manifest === undefined || manifest === false) return undefined;
    this.#pwaStarted = true;
    let url: string;
    if (manifest === true) {
      const option = this.#ownAppOption();
      const ownAppId = this.#layerAValue("appId");
      const appId =
        child?.appId ??
        // 子の登録の前（公開面がまだ無い）でも属性は読める
        child?.getAttribute("app-id") ??
        // 子が自分で持たなければ、繋ぐときに層 B の app-id が子へ流れる
        (typeof ownAppId === "string" ? ownAppId : undefined) ??
        (typeof option?.appid === "string" ? option.appid : undefined) ??
        (typeof option?.appId === "string" ? option.appId : undefined) ??
        "sample";
      url = `./pwa/${appId}_manifest.json`;
    } else {
      url = String(manifest);
    }
    const registration = initPwa({
      manifest: url,
      worker: this.#pwaNoWorker
        ? null
        : (this.#startup.get(ATTR_PWA_WORKER.prop) as string | undefined),
      scope: this.#startup.get(ATTR_PWA_SCOPE.prop) as string | undefined
    });
    if (!registration) return undefined;
    // 登録が決着しない（Service Worker のスクリプトの取得が止まった等）ときも、上限の時間で地図の
    // 読み込みへ進む（そのときは今までどおりで、初回のタイルキャッシュが効かないことがある）
    const pending: Promise<unknown> = new Promise<void>(resolve => {
      const timer = setTimeout(resolve, SW_REGISTRATION_WAIT_MS);
      const settle = () => {
        clearTimeout(timer);
        resolve();
      };
      registration.then(settle, settle);
    }).then(() => {
      if (this.#pwaPending === pending) this.#pwaPending = undefined;
    });
    this.#pwaPending = pending;
    return pending;
  }

  #findChild(): MaplatAppElement | null {
    for (const child of Array.from(this.children)) {
      if (
        child.localName === MAPLAT_APP_TAG &&
        child.getAttribute("slot") === "map"
      )
        return child as MaplatAppElement;
    }
    return null;
  }

  #bind(app: MaplatAppElement) {
    this.#detach(true);
    const generation = ++this.#generation;
    this.#app = app;
    // 層 B が流したキーは子ごとに覚える（繋ぎ直したときに、前に流したキーを「子が自分で持つキー」と取り違えない）
    let flowed = FLOWED_BY_CHILD.get(app);
    if (!flowed) {
      flowed = new Set();
      FLOWED_BY_CHILD.set(app, flowed);
    }
    this.#flowed = flowed;
    // 子が自分で持つ状態のキー（map-id 等）は最初に繋いだ時点で決める（後から子が書き戻した属性は含めない）
    if (!OWNED_STATE_BY_CHILD.has(app)) {
      OWNED_STATE_BY_CHILD.set(
        app,
        new Set(
          LAYER_A_STATE_ATTRS.filter(d => app.hasAttribute(d.attr)).map(
            d => d.prop
          )
        )
      );
    }
    this.#appReady = false;
    this.#maps = [];
    this.#mapColors.clear();
    this.#currentMapId = null;
    this.#lastOldMapId = null;
    this.#currentMeta = null;
    this.#viewpoint = null;
    this.#pathThatSet = undefined;
    // 状態 URL: 子へ流す復元値を今の URL から読む（URL は restore より強い。旧 index.ts:158-160）
    this.#urlRestore = this.#stateUrlOn()
      ? parseStateHash(typeof location !== "undefined" ? location.hash : "")
      : null;
    this.#urlRestoreLate = false;
    // 状態 URL は起動時の map-id・transparency より強い（人間の決定「属性への書き戻し」）。起動後は子が実際の
    // 地図・透過度を自分の属性へ書き戻し、層 B が流しているキーなら層 B の属性へも映す（#mirrorChildState）
    this.#urlOverrides = new Map();
    if (this.#urlRestore) {
      if (typeof this.#urlRestore.mapID === "string")
        this.#urlOverrides.set("mapId", this.#urlRestore.mapID);
      if (typeof this.#urlRestore.transparency === "number")
        this.#urlOverrides.set("transparency", this.#urlRestore.transparency);
    }
    if (this.#ready.settled) this.#ready = deferred();
    if (this.#splashDone.settled) this.#splashDone = deferred();
    const ready = this.#ready;
    this.#el.loadError.hidden = true;
    this.setAttribute("aria-busy", "true");
    this.#flowAll();
    // 地図の準備を待つ間に言語ファイルを読み始める（読み終えるまでは内蔵の辞書で描く）
    void this.#reloadLang();

    const handlers: Array<[string, (evt: Event) => void]> =
      SUBSCRIBED_EVENTS.map(type => [
        type,
        (evt: Event) => {
          if (generation !== this.#generation) return;
          this.#onAppEvent(type, (evt as CustomEvent).detail);
        }
      ]);
    for (const [type, handler] of handlers) app.addEventListener(type, handler);
    // 子の要素そのものの pointerdown（子の中身には触れない）: 選択メニューの位置を覚える。
    // メニューが開いていれば閉じ、その押下は地図へ渡さない（旧 showContextMenu と同じ）
    const onPointerDown = (evt: Event) => {
      if (generation !== this.#generation) return;
      const pe = evt as PointerEvent;
      this.#lastPointer = { clientX: pe.clientX, clientY: pe.clientY };
      if (!this.#el.poiMenu.hidden) {
        this.#closeMenu();
        evt.stopPropagation();
      }
    };
    app.addEventListener("pointerdown", onPointerDown, true);
    // 提供元の申告（Google の著作権・TileJSON など）が届いた・変わったら、開いている地図情報の
    // 帰属表記のセルだけを更新する（他の行やフォーカスを壊さない。Core の出典の箱から上がる DOM の事象。
    // 出さない実装では何も起きない）
    const onAttributionChanged = () => {
      if (generation !== this.#generation) return;
      if (!this.#el.info.hidden) this.#updateAttributionsCell();
    };
    app.addEventListener(ATTRIBUTION_CHANGED_EVENT, onAttributionChanged);
    // ---- 操作ボタンの自動非表示（旧 src/index.ts:1070-1123 の setMapOnOff）----
    // 旧は OL の click / pointerdrag / moveend を見ていた。層 B は地図（子の要素）の DOM の click と
    // pointerdown/pointermove（ドラッグ）と、層 A の moveEnd で知る。
    let dragStart: { x: number; y: number } | null = null;
    // ドラッグと判定したか。実ブラウザはマウスのドラッグの後にも DOM の click を出すが、旧 OL の click は
    // 出ないので、ドラッグの後の click では戻さない（moveEnd が tap-duration の後に戻す）
    let dragged = false;
    const onMapPointerDown = (evt: Event) => {
      if (generation !== this.#generation) return;
      const pe = evt as PointerEvent;
      if (pe.pointerType === "mouse" && pe.button !== 0) return;
      // 次の押下からは、前の長押しの印を持ち越さない（離す拍が来なかったときの取り残し）
      this.#markerClickGate = { held: false, until: 0 };
      dragged = false;
      dragStart = { x: pe.clientX, y: pe.clientY };
    };
    const onMapPointerMove = (evt: Event) => {
      if (generation !== this.#generation || !dragStart) return;
      const pe = evt as PointerEvent;
      if (Math.hypot(pe.clientX - dragStart.x, pe.clientY - dragStart.y) < 4)
        return;
      // 旧 pointerdrag: タイマーを止めて、フェードさせる（止まったら moveEnd が戻す）
      dragged = true;
      this.#clearFadeTimer();
      this.#setFade(true);
    };
    const onMapPointerUp = () => {
      dragStart = null;
      // 長押しの手が離れた: 離した拍で Core が出すマーカーの click まで、少しだけ捨て続ける
      const gate = this.#markerClickGate;
      if (gate.held) {
        gate.held = false;
        gate.until = performance.now() + MARKER_CLICK_GRACE_MS;
      }
      // ドラッグとみなしたら、地図が動かず moveEnd が来ない場合でも tap-duration の後に戻す
      // （moveEnd が来れば #scheduleFade が張り直すので、旧の「moveEnd の後」の挙動は保たれる。n2）
      if (dragged) this.#scheduleFade();
    };
    const onMapClick = () => {
      if (generation !== this.#generation) return;
      // ドラッグの後に実ブラウザが出す click では戻さない（戻すのは moveEnd の tap-duration の後）
      if (dragged) return;
      this.#onMapClick();
    };
    app.addEventListener("pointerdown", onMapPointerDown, true);
    app.addEventListener("pointermove", onMapPointerMove, true);
    app.addEventListener("pointerup", onMapPointerUp, true);
    app.addEventListener("pointercancel", onMapPointerUp, true);
    app.addEventListener("click", onMapClick);
    // 地図面の長押し・右クリック（地図メモ）。ドラッグ・ピンチ・タップとは取り合わない（long-press.ts）
    const detachLongPress = attachLongPress({
      target: app,
      enabled: () =>
        generation === this.#generation &&
        this.#memo.enabled &&
        this.#appReady &&
        !this.#memo.isOpen &&
        !this.#sliderDragging,
      onLongPress: point => {
        if (generation !== this.#generation) return;
        // 長押しの後にマーカーの吹き出し・選択メニューが開いて、メモのメニューを消さないようにする
        this.#markerClickGate = {
          held: !point.contextMenu,
          until: performance.now() + MARKER_CLICK_GRACE_MS
        };
        // 地図の位置を調べる前に、押された位置を覚える（メニューを出す位置）
        void this.#memo.onLongPress(
          point.clientX,
          point.clientY,
          point.pointerType === "touch" || point.pointerType === "pen"
        );
      },
      onMovedAfter: () => {
        if (generation !== this.#generation) return;
        this.#memo.cancelLongPress();
      }
    });
    // 子が書き戻した状態（map-id・transparency・display-mode）を、層 B が流しているキーなら層 B の属性へも映す
    // （内部の操作の後に <maplat-ui> の属性が古い値のまま残らないように）
    const observer =
      typeof MutationObserver !== "undefined"
        ? new MutationObserver(() => {
            if (generation !== this.#generation) return;
            this.#mirrorChildState(app);
          })
        : null;
    observer?.observe(app, {
      attributes: true,
      attributeFilter: LAYER_A_STATE_ATTRS.map(d => d.attr)
    });
    this.#unsubscribe = () => {
      for (const [type, handler] of handlers)
        app.removeEventListener(type, handler);
      app.removeEventListener("pointerdown", onPointerDown, true);
      app.removeEventListener(ATTRIBUTION_CHANGED_EVENT, onAttributionChanged);
      app.removeEventListener("pointerdown", onMapPointerDown, true);
      app.removeEventListener("pointermove", onMapPointerMove, true);
      app.removeEventListener("pointerup", onMapPointerUp, true);
      app.removeEventListener("pointercancel", onMapPointerUp, true);
      app.removeEventListener("click", onMapClick);
      detachLongPress();
      this.#clearFadeTimer();
      observer?.disconnect();
    };

    this.#waitAppReady(app, generation).then(
      async ok => {
        if (!ok || generation !== this.#generation) return;
        // 言語ファイルを読み終えてから描く（読み込み中に言語が変わっていたら、最新の言語で読み直す）
        await this.#ensureLanguage();
        if (generation !== this.#generation) return;
        this.#onAppReady(app);
        ready.resolve();
        this.dispatchEvent(
          new CustomEvent("uiReady", {
            bubbles: true,
            composed: false,
            detail: {}
          })
        );
        this.#afterAppReadySplash();
      },
      (err: unknown) => {
        if (generation !== this.#generation) return;
        this.#onAppFailed();
        ready.reject(err);
      }
    );
  }

  /**
   * 子の地図の準備を待つ（公開面の ready だけで判定する）。子の ready は破棄が決まった時点で新しい
   * Promise に替わるので、繋ぎ直した直後に読んでも前の解決済みの Promise は掴まない。
   * @returns 待ちの途中で外された・作り直されたら false
   */
  async #waitAppReady(
    app: MaplatAppElement,
    generation: number
  ): Promise<boolean> {
    // 登録の前の子は ready を持たない
    if (typeof customElements !== "undefined")
      await customElements.whenDefined(MAPLAT_APP_TAG);
    if (generation !== this.#generation) return false;
    await app.ready;
    return generation === this.#generation;
  }

  #detach(rebind = false) {
    // 外す子の地図から、検索の印と足した帰属表記を片付ける（子が残っても、印を残さない）
    this.#removeSearchFromMap();
    // メモの印も同じく片付ける（保存したメモは消さない。付け直したら描き直す）
    this.#memo.closeAll();
    this.#memo.removeFromMap();
    this.#annotation.removeFromMap();
    this.#locationSession?.cancel();
    this.#locationSession = undefined;
    document.removeEventListener("keydown", this.#onDocumentKeyDown, true);
    document.removeEventListener(
      "pointerdown",
      this.#onDocumentPointerDown,
      true
    );
    this.#lastInput = "none";
    this.#generation++;
    // 読み込み中の言語ファイルの結果で、外した後の UI を描き直さない
    this.#localeGeneration++;
    this.#unsubscribe?.();
    this.#unsubscribe = null;
    this.#appReady = false;
    this.#pendingMarker = null;
    // キャッシュの統計の読み取り・進捗の描画を止める（古い子の値を書き戻さない）
    this.#cacheGeneration++;
    this.#cacheFetchToken++;
    this.#clearCacheFetchStallTimer();
    this.#cacheFetching = false;
    this.#cacheFetchingMapId = null;
    this.#cacheStats = undefined;
    if (this.#cacheFrame) {
      cancelAnimationFrame(this.#cacheFrame);
      this.#cacheFrame = 0;
    }
    this.removeAttribute("aria-busy");
    this.#clearFadeTimer();
    this.#clearSplashTimers();
    this.#splashHiding = false;
    this.#splashImagePending = false;
    this.#splashMinMet = false;
    this.#splashShown = false;
    this.#el.splash.classList.remove("fade-out");
    this.#el.splash.hidden = true;
    this.#el.loadError.hidden = true;
    this.#el.splashLive.textContent = "";
    this.#loadingAnnounced = false;
    this.#closeMenu();
    this.#closeMarkerList();
    this.#closeMapInfo();
    this.#closePoi();
    this.#closeShare();
    this.#closeHelp();
    this.#closeAbout();
    this.#renderAboutButton();
    this.#closeGpsModal();
    // 検索のパネルは閉じて結果も消す（付け直したら最初から）
    this.#renderSearchButton();
    this.#renderMemoButton();
    this.#setBackgroundInert();
    // 上でモーダルとスプラッシュを閉じた時点で見張りは止まっている。開閉の経路が増えたときの保険として残す
    this.#stopInertObserver();
    this.#lastGpsError = undefined;
    this.#lastGpsLngLat = null;
    if (!rebind) this.#resolveSplashDone();
  }

  // ---- 層 A のキーの流し方----

  #flowAll() {
    for (const def of LAYER_A_ATTRS) this.#flowKey(def.prop);
    for (const def of LAYER_A_PROPS) this.#flowKey(def.prop);
  }

  /**
   * 子が自分で持つキーか（子に属性で書かれた・子のプロパティが undefined でない）。状態のキー（map-id 等）は
   * 子が内部の操作の結果を自分の属性へ書き戻すので、最初に繋いだ時点で子に書かれていたかで決める。
   */
  #childOwns(app: MaplatAppElement, prop: string): boolean {
    const def = LAYER_A_ATTR_BY_PROP.get(prop);
    if (def?.state) {
      const owned = OWNED_STATE_BY_CHILD.get(app);
      return owned ? owned.has(prop) : app.hasAttribute(def.attr);
    }
    if (def) return app.hasAttribute(def.attr);
    return (app as unknown as Record<string, unknown>)[prop] !== undefined;
  }

  /** 子が書き戻した状態を、層 B が流しているキーに限り層 B の属性へ映す（流し直さない）。 */
  #mirrorChildState(app: MaplatAppElement) {
    for (const def of LAYER_A_STATE_ATTRS) {
      // 層 B が流しているキーだけ（子が自分で持つキー・層 B に書かれていないキーには触れない）
      if (!this.#flowed.has(def.prop) || !this.hasAttribute(def.attr)) continue;
      const value = app.getAttribute(def.attr);
      if (value === null || value === this.getAttribute(def.attr)) continue;
      this.#reflecting = true;
      try {
        this.setAttribute(def.attr, value);
      } finally {
        this.#reflecting = false;
      }
    }
  }

  /**
   * 層 B に与えられた値。restore は状態 URL の復元値があればそれ（URL が restore より強い。旧と同じく丸ごと
   * 置き換える）、層 B の拡張キーを除く。restoreExtensionKeys は層 B の拡張キー showBorder を足す
   * （restoreSession の localStorage から層 A が読む）。
   */
  #layerAValue(prop: string): unknown {
    const def = LAYER_A_ATTR_BY_PROP.get(prop);
    if (def) return this.#parseOwnAttribute(def);
    const value = this.#props.get(prop);
    if (prop === "restore") {
      const source = this.#urlRestore ?? value;
      if (!source || typeof source !== "object") return undefined;
      const restore: Restore = { ...(source as Restore) };
      for (const key of LAYER_B_RESTORE_KEYS) delete restore[key];
      return Object.keys(restore).length > 0 ? restore : undefined;
    }
    if (prop === "restoreExtensionKeys") {
      const own = Array.isArray(value)
        ? (value as unknown[]).filter((k): k is string => typeof k === "string")
        : [];
      return own.includes("showBorder") ? own : [...own, "showBorder"];
    }
    return value;
  }

  #flowKey(prop: string) {
    const app = this.#app;
    if (!app) return;
    const def = LAYER_A_ATTR_BY_PROP.get(prop);
    if (def && this.#urlOverrides.has(prop)) {
      // 状態 URL の値（起動時のみ。map-id・transparency より強い）。子が自分で持つキーなら ready の後に当てる
      if (!this.#flowed.has(prop) && this.#childOwns(app, prop)) {
        this.#urlRestoreLate = true;
        return;
      }
      // 層 B に書かれたキーのときだけ「層 B が流したキー」にする（書かれていなければ、後で外すことも無い）
      if (this.#parseOwnAttribute(def) !== undefined) this.#flowed.add(prop);
      const text = formatAttributeValue(def, this.#urlOverrides.get(prop));
      if (text != null && app.getAttribute(def.attr) !== text)
        app.setAttribute(def.attr, text);
      return;
    }
    // 近い方が勝つ: 子が自分で持つキー（層 B が流したものでない）には触れない
    if (!this.#flowed.has(prop) && this.#childOwns(app, prop)) {
      // 状態 URL は restore より強いので、子が restore を持つなら ready の後に当てる
      if (prop === "restore" && this.#urlRestore) this.#urlRestoreLate = true;
      return;
    }
    const value = this.#layerAValue(prop);
    if (value === undefined) {
      if (!this.#flowed.has(prop)) return;
      this.#flowed.delete(prop);
      if (def) app.removeAttribute(def.attr);
      else (app as unknown as Record<string, unknown>)[prop] = null;
      return;
    }
    this.#flowed.add(prop);
    if (def) {
      // 属性で表せるキーは属性で流す（子の「プロパティ ＞ 属性」を崩さない）
      const text = formatAttributeValue(def, value);
      if (text == null) app.removeAttribute(def.attr);
      else if (app.getAttribute(def.attr) !== text)
        app.setAttribute(def.attr, text);
    } else {
      (app as unknown as Record<string, unknown>)[prop] = value;
      // 子の作成が先に始まっていたら restore は受け取られない（起動時のみのキー）。状態 URL なら ready の後に当てる
      if (
        prop === "restore" &&
        this.#urlRestore &&
        (app as unknown as Record<string, unknown>).restore !== value
      )
        this.#urlRestoreLate = true;
    }
  }

  // ---- 層 A のイベント ----

  #onAppEvent(type: string, detail: unknown) {
    switch (type) {
      case "lifecycle:appdata-ready":
        this.#showSplash();
        // 設定ファイルの lang が決まった時点で描き直し、言語ファイルを読み直す（読み終えてから全体を描く）
        this.#renderSplashTexts();
        this.#renderLoadErrorText();
        void this.#reloadLang();
        this.#applyDocumentTitle();
        break;
      case "mapChanged":
        this.#currentMapId = (detail as MapMeta | undefined)?.mapID ?? null;
        this.#rememberOldMap(this.#currentMapId);
        this.#currentMeta = (detail as MapMeta | undefined) ?? null;
        this.#renderTitle();
        this.#syncSliders();
        this.#renderSlider();
        // 地図の POI レイヤーは地図ごとに替わる（旧 UI は一覧を地図ごとに作り直す）。閉じるのは
        // POI の重なりのメニューだけ: 旧 API の showContextMenu の汎用メニューは、旧 UI でも地図の
        // 切り替えでは閉じなかった（閉じるのは地図の pointerdown。旧 ui_marker.ts の closeMenuHandler）
        if (this.#poiMenuList.length > 0) this.#closeMenu();
        if (this.#appReady) this.#countPois();
        if (!this.#el.markerList.hidden) this.#renderMarkerList();
        // 検索の結果は「この地図のマーカー」なので、地図が替わったら同じ語で探し直す（端末の中だけ）
        if (this.#appReady) this.#search.refresh();
        // 枠線の塗りは、重ねる地図のスライダーの中央の地図の範囲だけ（旧 updateEnvelope の isActive。
        // 切り替えた時点では #syncSliders が中央を今の地図に合わせている）。地図情報も今の地図で描き直す
        this.#updateEnvelope();
        if (!this.#el.info.hidden) this.#renderMapInfo();
        this.#updateUrl();
        break;
      case "changeViewpoint":
        if (detail && typeof detail === "object")
          this.#viewpoint = { ...(detail as Viewpoint) };
        this.#renderCompass();
        // 地図が動いた後は、経路の出発地（地図の中心）を今の中心で調べ直す操作を出す
        // 経路を収める動き（こちらが動かした）では、「いまの地図の中心で調べ直す」を出さない
        if (this.#fitRunning === 0) this.#search.viewMoved();
        break;
      case "gpsEnabledChanged":
        this.#renderGps(
          !!(detail as { enabled?: boolean } | undefined)?.enabled
        );
        // GPS を止めたら、現在地は分からなくなる（経路の出発地の「現在地」を押せなくする）
        if (!(detail as { enabled?: boolean } | undefined)?.enabled)
          this.#lastGpsLngLat = null;
        this.#search.gpsChanged();
        break;
      case "updateState": {
        const state =
          detail && typeof detail === "object"
            ? (detail as {
                transparency?: unknown;
                hideMarker?: unknown;
                hideLayer?: unknown;
              })
            : undefined;
        const transparency = state?.transparency;
        if (typeof transparency === "number" && !this.#sliderDragging) {
          this.#el.slider.value = `${100 - transparency}`;
        }
        // マーカーの非表示は層 A の状態が真実（hideAllMarkers / showAllMarkers が書く）
        if (typeof state?.hideMarker === "number") {
          this.#hideMarker = state.hideMarker !== 0;
          this.#renderHideMarkerButton();
          this.#search.syncMarkersHidden();
        }
        // マーカーのレイヤーを隠す・出すと、検索に当たったマーカーを囲む輪も合わせる（隠したレイヤーに輪だけ残さない）
        const hideLayer = state?.hideLayer;
        if (
          typeof hideLayer === "string" &&
          hideLayer !== this.#hideLayerSeen
        ) {
          this.#hideLayerSeen = hideLayer;
          if (this.#appReady) this.#search.refresh();
        }
        this.#updateUrl();
        break;
      }
      case "outOfMap":
        this.#notifyOutOfMap(OUT_OF_MAP_NOTICE.view);
        break;
      case "gps_error":
        // 経路の出発地の「現在地」から始めた取得の失敗は、経路の表示に理由を出す（画面を覆うモーダルは出さない）
        if (this.#gpsFromRoute) {
          this.#gpsFromRoute = false;
          this.#search.gpsFailed(
            typeof detail === "string" ? detail : "gps_error"
          );
          break;
        }
        this.#showGpsModal(
          false,
          typeof detail === "string" ? detail : undefined
        );
        break;
      case "gps_result": {
        const error =
          detail && typeof detail === "object"
            ? (detail as { error?: unknown }).error
            : undefined;
        // 現在地を覚える（経路の出発地に使う。位置の取得は、GPS のボタンで始めたときにだけ来る）
        const fix =
          detail && typeof detail === "object"
            ? (detail as { lnglat?: unknown }).lnglat
            : undefined;
        this.#lastGpsLngLat =
          typeof error !== "string" &&
          Array.isArray(fix) &&
          typeof fix[0] === "number" &&
          typeof fix[1] === "number" &&
          Number.isFinite(fix[0]) &&
          Number.isFinite(fix[1])
            ? [fix[0], fix[1]]
            : null;
        this.#search.gpsChanged();
        if (typeof error !== "string") {
          this.#lastGpsError = undefined;
          if (this.#lastGpsLngLat) this.#gpsFromRoute = false;
          break;
        }
        if (error === "gps_off") {
          this.#lastGpsError = undefined;
          break;
        }
        if (this.#gpsFromRoute) {
          // 経路の出発地の「現在地」から始めた取得の失敗（範囲外を含む）: 経路の表示に理由を出す
          this.#gpsFromRoute = false;
          this.#lastGpsError = error === "gps_out_hide" ? "gps_out" : error;
          this.#search.gpsFailed(error === "gps_out_hide" ? "gps_out" : error);
          break;
        }
        if (error === "gps_out_hide") {
          // 層 A の契約（element_contract.ts の gps_result）: always-gps-on の範囲外。
          // 位置が更新されるたびに来るので何も出さず、GPS のボタンで知らせるよう「範囲外」としてだけ覚えておく
          this.#lastGpsError = "gps_out";
          break;
        }
        this.#lastGpsError = error;
        // 旧と同じ: always-gps-on のときの gps_out は黙って戻る（知らせはボタンの経路が出す）
        if (this.#app?.alwaysGpsOn === true && error === "gps_out") break;
        if (error === "gps_out")
          this.#showBottomToast(OUT_OF_MAP_NOTICE.gpsOff);
        else this.#showGpsModal(false, error);
        break;
      }
      case "moveEnd":
        // 視点の連続変化が止まったら URL を書く（旧 mapObject の moveend）
        if (detail && typeof detail === "object")
          this.#viewpoint = { ...(detail as Viewpoint) };
        this.#updateUrl();
        // 経路を収める動き（こちらが動かした）では、「いまの地図の中心で調べ直す」を出さない
        if (this.#fitRunning === 0) this.#search.viewMoved();
        // 視点が止まったら、旧 moveend と同じく tap-duration の後にボタンを戻す
        this.#clearFadeTimer();
        this.#scheduleFade();
        break;
      case "clickMarker": {
        if (this.#dropMarkerClick()) break;
        // 実装は clickMarker に続けて同じ拍で clickMarkers（重なる全部）を出す。clickMarkers が来なければ
        // （clickMarker だけを出す実装）単独で開く
        if (!detail || typeof detail !== "object") break;
        const datum = detail as MaplatAppEventDetailMap["clickMarker"];
        this.#pendingMarker = datum;
        queueMicrotask(() => {
          if (this.#pendingMarker !== datum) return;
          this.#pendingMarker = null;
          const [poi] = this.#resolveClickedMarkers([datum]);
          if (poi) this.#openPoiOrPlace(poi);
        });
        break;
      }
      case "clickMarkers": {
        this.#pendingMarker = null;
        if (this.#dropMarkerClick()) break;
        const list = this.#resolveClickedMarkers(
          Array.isArray(detail)
            ? (detail as unknown[]).filter(
                (d): d is MaplatPoi => !!d && typeof d === "object"
              )
            : []
        );
        // 1 件なら吹き出し、複数なら選択メニュー（旧 ui_init.ts の clickMarkers の処理）
        if (list.length === 1) this.#openPoiOrPlace(list[0]);
        else if (list.length > 1) this.#openPoiMenu(list);
        break;
      }
      case "clickText": {
        // 押せる表記（説明のある表記）を押した: 吹き出しを開く（説明のない表記は層 A が押せるものにしない）
        if (this.#dropMarkerClick()) break;
        const poi = this.#annotation.poiOfClick(detail);
        if (poi) this.#openPoi(poi);
        break;
      }
      case "poi_number":
        if (typeof detail === "number") {
          // 層 A の数は検索の印も数えるので、そのぶんを引く（表記は層 A の POI の数に入らない）
          this.#poiCount = Math.max(0, detail - this.#searchMarkCount());
          this.#renderMarkerListButton();
          // マーカーが増減したら、検索の結果も同じ語で探し直す（端末の中だけ）
          if (this.#appReady) this.#search.refresh();
        }
        break;
      default:
        break;
    }
  }

  #onAppReady(app: MaplatAppElement) {
    this.#appReady = true;
    // 状態 URL が map-id・transparency より強いのは起動時だけ（以後は層 B の属性の変更をそのまま流す）
    this.#urlOverrides.clear();
    // 起動した地図・透過度（状態 URL で決まったものを含む）を、層 B が流しているキーなら層 B の属性へも映す
    // （繋ぐ前に流した値・子の書き戻しは監視を始める前のこともある）
    this.#mirrorChildState(app);
    try {
      this.#maps = app.listMaps();
    } catch {
      this.#maps = [];
    }
    this.#assignEnvelopeColors();
    this.#currentMapId = app.currentMapId ?? this.#currentMapId;
    this.#rememberOldMap(this.#currentMapId);
    if (
      this.#currentMapId &&
      (!this.#currentMeta || this.#currentMeta.mapID !== this.#currentMapId)
    ) {
      try {
        this.#currentMeta = app.getMapMeta(this.#currentMapId) ?? null;
      } catch {
        this.#currentMeta = null;
      }
    }
    this.#viewpoint = app.viewpoint ?? this.#viewpoint;
    this.#el.title.hidden = false;
    this.#renderMaps();
    this.#logAppEnvelope();
    this.#renderTitle();
    this.#renderSlider();
    this.#renderGps(app.gpsEnabled);
    this.#renderCompass();
    this.#countPois();
    this.#renderShareButton();
    this.#renderAboutButton();
    this.#renderInfoButton();
    this.#renderBorderButton();
    this.#renderHideMarkerButton();
    this.#renderSearchButton();
    this.#renderMemoButton();
    this.#syncAnnotations();
    this.#applyLang();
    this.#applyDocumentTitle();
    this.#applyStartupState(app);
    this.#splashCompleted = true;
    this.removeAttribute("aria-busy");
    if (this.#splashDelayTimer) {
      clearTimeout(this.#splashDelayTimer);
      this.#splashDelayTimer = undefined;
    }
  }

  /**
   * 起動時の状態を当てる（旧 initUiFromAppData の restore・restoreSession の分岐と、状態 URL の 2 回目以降の経路）。
   *   - 状態 URL を子の restore で渡せなかったら（子が restore を持つ・子の作成が先に始まっていた）changeMap で当てる
   *   - 層 B の拡張キー: restore（状態 URL を含む）が与えられていればその showBorder・hideMarker・openedMarker、
   *     無ければ restoreSession の localStorage の showBorder・hideMarker（層 A が restoreExtensionKeys で読んだ
   *     initialRestore。hideMarker は層 A の initialRestore に元から載る）
   * 2 回目以降（子を繋ぎ直した）は今の showBorder・hideMarker を新しい子に載せ直すだけ。
   */
  #applyStartupState(app: MaplatAppElement) {
    const generation = this.#generation;
    let showBorder = this.#showBorder;
    let hideMarker = this.#hideMarker;
    let opened: string | undefined;
    // 開く POI が状態 URL（`om:`）から来たか（真なら directgo の POI は遷移させない）
    let openedFromUrl = false;
    if (!this.#startupStateApplied) {
      this.#startupStateApplied = true;
      const given = (this.#urlRestore ?? this.#props.get("restore")) as
        Restore | undefined;
      if (given && typeof given === "object") {
        showBorder = !!given.showBorder;
        hideMarker = !!given.hideMarker;
        if (typeof given.openedMarker === "string" && given.openedMarker) {
          opened = given.openedMarker;
          openedFromUrl = given === this.#urlRestore;
        }
      } else if (app.restoreSession === true) {
        const saved = this.#readInitialRestore(app);
        showBorder = !!parseInt(String(saved.showBorder ?? "0"), 10);
        hideMarker = !!parseInt(String(saved.hideMarker ?? "0"), 10);
      } else {
        showBorder = false;
        hideMarker = false;
      }
    }
    const finish = () => {
      if (generation !== this.#generation) return;
      this.setShowBorder(showBorder);
      // 隠すとき・隠れていたのを戻すときだけ呼ぶ（新しく繋いだ子は既定でマーカーを表示している）
      if (hideMarker || this.#hideMarker) this.setHideMarker(hideMarker);
      if (opened) this.#openMarkerById(opened, openedFromUrl);
      this.#updateUrl();
    };
    const late = this.#urlRestore;
    if (late && this.#urlRestoreLate && late.mapID) {
      this.#urlRestoreLate = false;
      this.#applyUrlRestore(late, finish);
    } else {
      finish();
    }
  }

  /** URL から読んだ復元値を changeMap で当てる（旧 index.ts の 2 回目以降の経路）。当てている間は URL を書かない。 */
  #applyUrlRestore(restore: Restore, then?: () => void) {
    const app = this.#app;
    const mapID = restore.mapID;
    if (!app || !mapID) return;
    const generation = this.#generation;
    const layerA: Restore = { ...restore };
    for (const key of LAYER_B_RESTORE_KEYS) delete layerA[key];
    this.#restoring = true;
    Promise.resolve(app.ready)
      .then(() => app.changeMap(mapID, layerA))
      .then(() => this.#annotation.applyHidden(restore.hideTextLayer))
      .catch((err: unknown) =>
        console.warn(`<${MAPLAT_UI_TAG}>: failed to restore the state URL`, err)
      )
      .finally(() => {
        if (generation !== this.#generation) return;
        this.#restoring = false;
        if (then) then();
        else this.#updateUrl();
      });
  }

  /** URL の hash が変わった（戻る・進む・手で書き換えた）: 地図があればその状態へ移す（旧 page.js の処理）。 */
  #onHashChange() {
    if (!this.#stateUrlOn() || !this.#app || !this.#appReady) return;
    const restore = parseStateHash(location.hash);
    if (!restore) return;
    this.#pathThatSet = undefined;
    this.#applyUrlRestore(restore);
  }

  /**
   * 今の状態を URL の "#!" の後ろに書く（旧 updateUrl。state-url のときだけ）。地図・背景地図・透過度は層 A の
   * state、視点は viewpoint（x・y・zoom・rotation）、枠線・開いた POI は層 B の状態から。
   * 履歴は増やさない（history.replaceState。旧 page.js は pushState だった）。
   */
  #updateUrl() {
    if (!this.#stateUrlOn() || this.#restoring) return;
    const app = this.#app;
    if (!app || !this.#appReady || typeof location === "undefined") return;
    // 値の選び方（<maplat-app> の値 → 予備の値。枠線・開いた POI は層 B の値で上書き）は headless が持つ
    // 表記は層 A のマーカーではないので、開いたマーカー（om）に書かない
    const opened = this.#annotation.owns(this.#poi)
      ? undefined
      : this.#poi?.namespaceID;
    const path = buildAppStatePath(app, {
      overrides: {
        showBorder: this.#showBorder,
        openedMarker: typeof opened === "string" ? opened : undefined
      },
      fallbacks: {
        currentMapId: this.#currentMapId,
        viewpoint: this.#viewpoint,
        hideMarker: this.#hideMarker
      }
    });
    if (path === null) return;
    if (path === this.#pathThatSet) return;
    this.#pathThatSet = path;
    try {
      const url = new URL(location.href);
      url.hash = `!${path}`;
      history.replaceState(history.state, "", url.href);
    } catch (err) {
      console.warn(`<${MAPLAT_UI_TAG}>: failed to update the state URL`, err);
    }
  }

  /** restore を起動後に代入した: 層 B の拡張キーは起動時だけ読む（i'）ので警告する（層 A の分は子が警告する）。 */
  #checkLateRestore(value: unknown) {
    if (!this.#startupStateApplied || !value || typeof value !== "object")
      return;
    const v = value as Record<string, unknown>;
    if (LAYER_B_RESTORE_KEYS.some(k => v[k] !== undefined)) {
      this.#warnOnce(
        "startup:restore",
        `<${MAPLAT_UI_TAG}>: "showBorder" / "openedMarker" of property "restore" are read only at startup; the change was ignored (use setShowBorder() / openMarker()).`
      );
    }
  }

  /** 準備の済んだ子にだけ操作を渡す（準備前の押下は何もしない）。 */
  #call(name: string, fn: (app: MaplatAppElement) => unknown) {
    const app = this.#app;
    if (!app || !this.#appReady) return;
    try {
      const result = fn(app);
      if (result && typeof (result as Promise<unknown>).catch === "function") {
        (result as Promise<unknown>).catch(err =>
          console.warn(`<${MAPLAT_UI_TAG}>: ${name} failed`, err)
        );
      }
    } catch (err) {
      console.warn(`<${MAPLAT_UI_TAG}>: ${name} failed`, err);
    }
  }

  /** フォーカスは保ち、キーボードの操作が無い移動だけ囲いを抑える。 */
  #focusDialogClose(button: HTMLButtonElement) {
    if (this.#lastInput === "keyboard") delete button.dataset.focusOrigin;
    else button.dataset.focusOrigin = "script";
    button.focus({ preventScroll: true });
  }

  /** モーダルを開く共通の入口: 開く前のフォーカスを覚え、背景を inert にする。 */
  #openModal(modal: HTMLElement) {
    if (!this.#modalInvokers.has(modal)) {
      const active = (this.#root.activeElement ??
        document.activeElement) as HTMLElement | null;
      this.#modalInvokers.set(modal, active);
      this.#setBackgroundInert();
    }
    modal.hidden = false;
  }

  /** モーダルを閉じる共通の出口: 背景の inert を外し、開く前にフォーカスがあった要素へ戻す。 */
  #closeModal(modal: HTMLElement) {
    modal.hidden = true;
    const invoker = this.#modalInvokers.get(modal);
    if (!this.#modalInvokers.delete(modal)) return;
    this.#setBackgroundInert();
    if (!this.isConnected || !this.#focusReturnable(invoker)) return;
    invoker.focus({ preventScroll: true });
  }

  /** フォーカスを戻せる要素か（まだ DOM にあり、hidden で隠されていないこと）。 */
  #focusReturnable(el: HTMLElement | null | undefined): el is HTMLElement {
    if (!el || !el.isConnected) return false;
    for (let node: Element | null = el; node; node = node.parentElement)
      if (node.hasAttribute("hidden")) return false;
    return true;
  }

  /**
   * モーダルを開いている間だけ背景（地図・コントロール類）を inert にする。モーダル自身とトーストは
   * 除く（トーストは開いたままのモーダルから出す知らせなので、知らせを届けるために残す）。
   * 入れ子があり得るので、最後のモーダルを閉じたときに外す。開く前から inert だった要素
   * （ページ側が付けたもの）は覚えておかず、閉じても外さない。
   */
  #needsBackgroundInert(): boolean {
    return (
      this.#modalInvokers.size > 0 ||
      !this.#el.splash.hidden ||
      !this.#el.loadError.hidden
    );
  }

  #setBackgroundInert() {
    if (!this.#needsBackgroundInert()) {
      this.#stopInertObserver();
      for (const el of this.#inertByModal) el.removeAttribute("inert");
      this.#inertByModal.clear();
      return;
    }
    this.#startInertObserver();
    for (const el of this.#el.frame.children) this.#makeBackgroundInert(el);
    for (const el of this.children) this.#makeBackgroundInert(el);
  }

  /** 背景の 1 要素に inert を付けて覚える（モーダル・スプラッシュ・読み込み失敗・読み上げ・トースト・前から inert の要素は除く）。 */
  #makeBackgroundInert(el: Element) {
    if (
      el.classList.contains("modal") ||
      el === this.#el.toast ||
      el === this.#el.splash ||
      el === this.#el.loadError ||
      el === this.#el.splashLive
    )
      return;
    if (el.hasAttribute("inert")) return;
    el.setAttribute("inert", "");
    this.#inertByModal.add(el);
  }

  #startInertObserver() {
    if (this.#inertObserver || typeof MutationObserver === "undefined") return;
    this.#inertObserver = new MutationObserver(records =>
      this.#onLightDomMutations(records)
    );
    // subtree: 子への inert の変更も見る。外へ移された子に同じ拍で起きた変更も、DOM の transient registered
    // observer で知らせに含まれる（移した直後のページの付け直しを見分ける）
    this.#inertObserver.observe(this, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ["inert"],
      attributeOldValue: true
    });
  }

  /** 見張りを止める。止める前に届いていない知らせは処理する（外へ移された子の扱いを取りこぼさない）。 */
  #stopInertObserver() {
    const observer = this.#inertObserver;
    if (!observer) return;
    this.#inertObserver = null;
    const pending = observer.takeRecords();
    observer.disconnect();
    this.#onLightDomMutations(pending);
  }

  /**
   * light DOM の出し入れと inert の変更を背景の規則に合わせる。
   * - 足された子: モーダルが開いていれば、ほかの背景と同じ規則で inert を付ける
   * - 外へ移された子: もう背景ではないので、自分が付けた inert をその時点で外して忘れる
   *   （同じ拍でページが inert を付け直していれば、それはページのものなので外さない）
   * - 自分が付けた inert をページが付け直した・外した: ページのものとして扱い、閉じても触らない
   */
  #onLightDomMutations(records: MutationRecord[]) {
    records.forEach((record, i) => {
      if (record.type === "attributes") {
        // 自分は inert の無い要素にしか付けないので、前の値がある変更はページによるもの
        if (record.oldValue !== null)
          this.#inertByModal.delete(record.target as Element);
        return;
      }
      for (const node of record.removedNodes) {
        if (!(node instanceof Element) || !this.#inertByModal.has(node))
          continue;
        // 外して同じ拍で戻された子は背景のまま
        if (node.parentNode === this) continue;
        this.#inertByModal.delete(node);
        const touchedByPage = records
          .slice(i + 1)
          .some(r => r.type === "attributes" && r.target === node);
        if (!touchedByPage) node.removeAttribute("inert");
      }
      if (!this.#needsBackgroundInert()) return;
      for (const node of record.addedNodes)
        if (node instanceof Element && node.parentNode === this)
          this.#makeBackgroundInert(node);
    });
  }

  // ---- 部品 ----

  #wire() {
    const el = this.#el;
    this.#root.addEventListener("focusout", evt => {
      const button = evt.target;
      if (
        button instanceof HTMLButtonElement &&
        button.matches(".modal .close")
      )
        delete button.dataset.focusOrigin;
    });
    el.zoomIn.addEventListener("click", () =>
      this.#call("zoomBy", app => app.zoomBy(1))
    );
    el.zoomOut.addEventListener("click", () =>
      this.#call("zoomBy", app => app.zoomBy(-1))
    );
    el.home
      .querySelector("button")!
      .addEventListener("click", () =>
        this.#call("goHome", app => app.goHome())
      );
    el.compass
      .querySelector("button")!
      .addEventListener("click", () =>
        this.#call("compass", app =>
          this.#compassUsesNorth() ? app.resetDirection() : app.resetRotation()
        )
      );
    el.gps.querySelector("button")!.addEventListener("click", () =>
      this.#call("handleGPS", app => {
        // 旧 SetGPS と同じ: always-gps-on なら常に開始、そうでなければ切り替え。
        // 範囲外のまま（最後の結果が gps_out）なら、旧は outOfMap を出し直していた（ここでは知らせを出す）
        if (app.alwaysGpsOn === true) {
          const result = app.handleGPS(true);
          if (this.#lastGpsError === "gps_out")
            this.#notifyOutOfMap(OUT_OF_MAP_NOTICE.gpsKept);
          return result;
        }
        return app.handleGPS(!app.gpsEnabled);
      })
    );
    // 検索の板の外での操作（地図の移動・拡大・キー）を覚える（経路を収め直さないため）
    const noteUserMove = (evt: Event) => {
      if (!evt.composedPath().includes(this.#search.element)) {
        this.#userMovedMap = true;
        this.#userMoveCount++;
      }
    };
    for (const type of ["pointerdown", "wheel", "keydown"])
      el.frame.addEventListener(type, noteUserMove, {
        capture: true,
        passive: true
      });
    el.slider.addEventListener("pointerdown", () => {
      this.#sliderDragging = true;
    });
    el.slider.addEventListener("change", () => {
      this.#sliderDragging = false;
    });
    el.slider.addEventListener("input", () => {
      const transparency = 100 - Number(el.slider.value);
      this.#call("setTransparency", app => app.setTransparency(transparency));
    });
    this.#createSliders();
    el.poiClose.addEventListener("click", () => this.#closePoi());
    el.modal.addEventListener("click", evt => {
      if (evt.target !== el.modal) return;
      // 押して吹き出しを開いた直後は、その指（タッチ）の click が、開いた吹き出しの背景に届く。閉じない
      // （人の手の操作だけ。スクリプトが送った click は isTrusted が偽なので、すぐ閉じる）
      if (
        evt.isTrusted &&
        (evt as PointerEvent).pointerType !== "mouse" &&
        performance.now() - this.#poiOpenedAt <= POI_OPEN_GRACE_MS
      )
        return;
      this.#closePoi();
    });
    // ---- 地図情報・枠線・マーカーの非表示（旧 Copyright・Border・HideMarker の操作ボタン）----
    el.infoButton
      .querySelector("button")!
      .addEventListener("click", () => this.#openMapInfo());
    el.infoClose.addEventListener("click", () => this.#closeMapInfo());
    el.info.addEventListener("click", evt => {
      if (evt.target === el.info) this.#closeMapInfo();
    });
    el.cacheFetch.addEventListener("click", () => void this.#onCacheFetch());
    el.cacheDelete.addEventListener("click", () => void this.#onCacheDelete());
    el.borderButton
      .querySelector("button")!
      .addEventListener("click", () => this.setShowBorder(!this.#showBorder));
    el.hideMarkerButton
      .querySelector("button")!
      .addEventListener("click", () => this.setHideMarker(!this.#hideMarker));
    // ---- マーカー一覧 ----
    el.markerListButton
      .querySelector("button")!
      .addEventListener("click", () => this.#openMarkerList());
    el.markerListClose.addEventListener("click", () => this.#closeMarkerList());
    this.#root
      .querySelector(".marker-list-show-markers")!
      .addEventListener("click", () => {
        this.setHideMarker(false);
        this.#renderMarkerListNotice();
        // 押した入口は消えるので、フォーカスを一覧の閉じるへ移す
        el.markerListClose.focus({ preventScroll: true });
      });
    el.memoButton
      .querySelector("button")!
      .addEventListener("click", () => this.#memo.openList());
    el.markerList.addEventListener("click", evt => {
      if (evt.target === el.markerList) this.#closeMarkerList();
    });
    // ---- 検索（ボタンでパネルを開閉する。パネルの中の操作は search.ts）----
    el.searchButton.querySelector("button")!.addEventListener("click", () => {
      if (!this.#searchEnabled()) return;
      this.#closeMenu();
      this.#search.toggle();
    });
    // ---- 共有（旧 Share の操作ボタン・共有モーダル・POI の吹き出しの共有ボタン）----
    el.shareButton
      .querySelector("button")!
      .addEventListener("click", () => this.#openShare());
    el.shareClose.addEventListener("click", () => this.#closeShare());
    el.share.addEventListener("click", evt => {
      if (evt.target === el.share) this.#closeShare();
    });
    // ---- ヘルプ（旧 maplat_control.ts の Maplat ボタン・ui_init.ts の modal_help）----
    el.helpButton
      .querySelector("button")!
      .addEventListener("click", () => this.#openHelp());
    el.helpClose.addEventListener("click", () => this.#closeHelp());
    el.help.addEventListener("click", evt => {
      if (evt.target === el.help) this.#closeHelp();
    });
    // ---- この地図について（設定の about）----
    el.aboutButton
      .querySelector("button")!
      .addEventListener("click", () => this.#openAbout());
    el.aboutClose.addEventListener("click", () => this.#closeAbout());
    el.about.addEventListener("click", evt => {
      if (evt.target === el.about) this.#closeAbout();
    });
    // ---- 範囲外・GPS のエラー（旧 initGpsHandlers の modal_gpsD）----
    el.gpsClose.addEventListener("click", () => this.#closeGpsModal());
    el.gpsModal.addEventListener("click", evt => {
      if (evt.target === el.gpsModal) this.#closeGpsModal();
    });
    this.#root.addEventListener("click", evt => {
      const button = (evt.target as Element | null)?.closest?.(
        "button[data-share]"
      ) as HTMLButtonElement | null;
      if (button) this.#onShareCommand(button);
    });
    // ---- 汎用メニュー（重なった POI の選択・旧 API の showContextMenu の両方がここを通る）----
    el.poiMenu.addEventListener("click", evt => {
      const button = (evt.target as Element | null)?.closest?.(
        "button[data-index]"
      ) as HTMLButtonElement | null;
      if (!button) return;
      const item = this.#menuItems[Number(button.dataset.index)];
      // メニューは押す前に閉じる（旧 showContextMenu と同じ。callback の中で開き直せる）
      this.#closeMenu();
      if (!item?.callback) return;
      try {
        item.callback();
      } catch (err) {
        // 利用者の callback の失敗で UI を壊さない（旧はそのまま伝播していたが、閉じた後の処理なので）
        console.warn(
          `<${MAPLAT_UI_TAG}>: a menu item callback threw an error.`,
          err
        );
      }
    });
    // 自分の部品（メニューの外）を押したらメニューを閉じる。地図の押下は子の要素の pointerdown で閉じる
    this.#root.addEventListener("pointerdown", evt => {
      if (el.poiMenu.hidden) return;
      const path = evt.composedPath();
      if (path.includes(el.poiMenu)) return;
      if (this.#app && path.includes(this.#app)) return;
      this.#closeMenu();
    });
    this.#root.addEventListener("keydown", evt => {
      if ((evt as KeyboardEvent).key !== "Escape") return;
      if (!el.share.hidden) this.#closeShare();
      else if (!el.help.hidden) this.#closeHelp();
      else if (!el.about.hidden) this.#closeAbout();
      else if (!el.gpsModal.hidden) this.#closeGpsModal();
      else if (!el.info.hidden) this.#closeMapInfo();
      else if (!el.modal.hidden) this.#closePoi();
      else if (!el.poiMenu.hidden) this.#closeMenu();
      else if (this.#memo.closeTop()) return;
      else if (!el.markerList.hidden) this.#closeMarkerList();
      else if (this.#search.isOpen) {
        // 検索のパネルはモーダルではないので、パネルか検索のボタンにフォーカスがあるときだけ Esc で閉じる
        const path = evt.composedPath();
        if (
          path.includes(this.#search.element) ||
          path.includes(el.searchButton)
        )
          this.#search.close();
      }
    });
  }

  #renderTexts() {
    const el = this.#el;
    el.zoomIn.title = this.t("control.zoom_in");
    el.zoomIn.setAttribute("aria-label", el.zoomIn.title);
    el.zoomOut.title = this.t("control.zoom_out");
    el.zoomOut.setAttribute("aria-label", el.zoomOut.title);
    const label = (part: HTMLElement, key: string) => {
      const button = part.querySelector("button")!;
      button.title = this.t(key);
      button.setAttribute("aria-label", button.title);
    };
    label(el.home, "control.home");
    label(el.gps, "control.gps");
    label(
      el.compass,
      this.#compassUsesNorth() ? "control.compass_north" : "control.compass"
    );
    el.slider.title = this.t("control.trans");
    el.slider.setAttribute("aria-label", el.slider.title);
    // 地図の切り替えスライダー（グループ名と矢印の読み上げ名）
    const groupLabels: Array<[MapSlider | null, string]> = [
      [this.#baseSlider, "slider.base"],
      [this.#overlaySlider, "slider.overlay"]
    ];
    for (const [slider, key] of groupLabels) {
      if (!slider) continue;
      slider.setGroupLabel(this.t(key));
      slider.setNavLabels({
        prev: this.t("slider.prev"),
        next: this.t("slider.next")
      });
      slider.refresh();
    }
    for (const close of [el.poiClose, el.markerListClose]) {
      close.querySelector(".sr-only")!.textContent = this.t("html.close");
      close.title = this.t("html.close");
    }
    this.#renderMarkerListNames();
    label(el.infoButton, "control.info");
    label(el.borderButton, "control.border");
    label(el.hideMarkerButton, "control.hide_marker");
    el.infoClose.querySelector(".sr-only")!.textContent = this.t("html.close");
    el.infoClose.title = this.t("html.close");
    el.cacheFetch.textContent = this.t(
      this.#isCacheFetchingCurrent() ? "html.cache_cancel" : "html.cache_fetch"
    );
    el.cacheDelete.textContent = this.t("html.cache_delete");
    el.poiMenu.setAttribute(
      "aria-label",
      this.#menuLabel || this.t("menu.poi_candidates")
    );
    label(el.shareButton, "control.share");
    el.shareTitle.textContent = this.t("html.share_title");
    el.shareApp.querySelector(".share-heading")!.textContent = this.t(
      "html.share_app_title"
    );
    el.shareView.querySelector(".share-heading")!.textContent = this.t(
      "html.share_state_title"
    );
    this.#renderShareNote();
    el.shareClose.querySelector(".sr-only")!.textContent = this.t("html.close");
    el.shareClose.title = this.t("html.close");
    this.#search.renderTexts();
    this.#syncSearchLayout();
    label(el.memoButton, "memo.control");
    this.#memo.renderTexts();
    label(el.aboutButton, "control.about");
    el.aboutTitle.textContent = this.t("control.about");
    el.aboutClose.querySelector(".sr-only")!.textContent = this.t("html.close");
    el.aboutClose.title = this.t("html.close");
    label(el.helpButton, "control.help");
    el.helpTitle.textContent = this.t("html.help_title");
    el.helpClose.querySelector(".sr-only")!.textContent = this.t("html.close");
    el.helpClose.title = this.t("html.close");
    el.gpsClose.querySelector(".sr-only")!.textContent = this.t("html.close");
    el.gpsClose.title = this.t("html.close");
    this.#renderSplashTexts();
    this.#renderLoadErrorText();
    for (const small of Array.from(
      this.#root.querySelectorAll(".share-copy-label")
    ))
      small.textContent = this.t("html.share_copy");
    for (const button of Array.from(
      this.#root.querySelectorAll<HTMLButtonElement>(
        'button[data-share^="cp_"]'
      )
    ))
      button.title = this.t("html.share_copy");
    for (const qr of Array.from(this.#root.querySelectorAll("svg[data-url]")))
      qr.setAttribute("aria-label", this.t("html.share_qr"));
  }

  /**
   * 言語ファイルを読み直してから描く（旧 UI の i18nLoader に当たる。ready と言語の切り替えで待つ）。
   * 読み込み中に言語が変わっていたら、古い読み込みの結果では描かない（最後の言語が勝つ）。
   */
  #reloadLang(): Promise<void> {
    const lang = this.currentLang;
    const generation = ++this.#localeGeneration;
    const task = loadLanguage(lang).then(strings => {
      if (generation !== this.#localeGeneration) return;
      this.#strings = strings;
      this.#stringsLang = lang;
      this.#applyLang();
    });
    return task;
  }

  /** 今の言語を読み終えるまで待つ（読み込み中に言語が変わっていたら、その読み込みも待つ）。 */
  async #ensureLanguage(): Promise<void> {
    for (;;) {
      const task = this.#reloadLang();
      const generation = this.#localeGeneration;
      await task;
      if (generation === this.#localeGeneration) return;
    }
  }

  #applyLang() {
    this.#renderTexts();
    this.#renderTitle();
    // 中身の有無は言語で変わる（ヘルプの行もボタンに従うので、先に決める）
    this.#renderAboutButton();
    // 表記の文字は言語ごと。今の言語で層 A に渡し直す
    if (this.#appReady) this.#syncAnnotations();
    if (!this.#el.markerList.hidden) this.#renderMarkerList();
    if (!this.#el.poiMenu.hidden) {
      if (this.#menuProvider) this.#menuItems = this.#menuProvider();
      this.#renderMenuItems();
    }
    if (!this.#el.info.hidden) this.#renderMapInfo();
    if (!this.#el.help.hidden) this.#renderHelp();
    if (!this.#el.about.hidden) this.#renderAbout();
    if (!this.#el.gpsModal.hidden) this.#renderGpsModal();
    if (this.#poi) this.#renderPoi(this.#poi);
  }

  #applyDocumentTitle() {
    if (
      this.#parseOwnAttribute(ATTR_SET_DOCUMENT_TITLE) === false ||
      typeof document === "undefined"
    )
      return;
    const appName = this.#readAppData()?.appName as Localized | undefined;
    if (appName == null) return;
    const title = this.translateText(appName);
    if (title) document.title = title;
  }

  #renderTitle() {
    const meta = this.#currentMeta;
    const text = meta
      ? this.translateText(meta.officialTitle || meta.title || meta.label)
      : undefined;
    this.#el.titleText.textContent = text || meta?.mapID || "";
  }

  /**
   * app-envelope（開発用。旧 ui_init.ts:471-499 の appBbox）。範囲を持つ全地図の包囲矩形を
   * [minLng, minLat, maxLng, maxLat] の順で 1 回だけ console に出す。起動時のみのキー（i'）。
   */
  #logAppEnvelope() {
    if (this.#appEnvelopeLogged) return;
    this.#appEnvelopeLogged = true;
    if (this.#parseOwnAttribute(ATTR_APP_ENVELOPE) !== true) return;
    const app = this.#app;
    if (!app) return;
    const bbox: number[] = [];
    for (const item of this.#maps) {
      if (!item.hasEnvelope) continue;
      const envelope = this.#safeCall(() => app.getMapEnvelope(item.mapID));
      if (!Array.isArray(envelope)) continue;
      for (const xy of envelope) {
        if (bbox.length === 0) {
          bbox[0] = bbox[2] = xy.longitude;
          bbox[1] = bbox[3] = xy.latitude;
        } else {
          if (xy.longitude < bbox[0]) bbox[0] = xy.longitude;
          if (xy.longitude > bbox[2]) bbox[2] = xy.longitude;
          if (xy.latitude < bbox[1]) bbox[1] = xy.latitude;
          if (xy.latitude > bbox[3]) bbox[3] = xy.latitude;
        }
      }
    }
    console.log(`This app's envelope is: ${bbox}`);
  }

  /**
   * 地図の切り替えスライダーを 2 本作る（左＝背景の地図・右＝重ねる地図）。
   * `listMaps` の並びは `#renderMaps` で渡す。地図を変えるのは `onSelect` だけで、
   * 部品が自分で動き始めるので、ここから `step()` は呼ばない。
   */
  #createSliders() {
    const make = (kind: "base" | "overlay") =>
      new MapSlider({
        kind,
        items: [],
        translate: value => this.translateText(value) ?? "",
        groupLabel: this.t(kind === "base" ? "slider.base" : "slider.overlay"),
        navLabels: {
          prev: this.t("slider.prev"),
          next: this.t("slider.next")
        },
        // サムネイルの無い地図は、要素が既に持っているプレースホルダを使う（2 つ目を作らない）
        placeholder: label => this.#thumbPlaceholder(label),
        onSelect: (mapID, offset) => this.#onSliderSelect(kind, mapID, offset),
        onActiveChange:
          kind === "overlay"
            ? mapID => this.#onOverlayActive(mapID)
            : undefined,
        onActivePreview:
          kind === "overlay" ? mapID => this.#onOverlayActive(mapID) : undefined
      });
    this.#baseSlider = make("base");
    this.#overlaySlider = make("overlay");
    this.#el.switcher.append(
      this.#baseSlider.element,
      this.#overlaySlider.element
    );
    this.#baseSlider.setShowBorder(this.#showBorder);
    this.#overlaySlider.setShowBorder(this.#showBorder);
  }

  /** `listMaps` を背景の地図と重ねる地図に分けて、2 本のスライダーへ渡す（旧 UI の 2 本）。 */
  #renderMaps() {
    const base = this.#baseSlider;
    const overlay = this.#overlaySlider;
    if (!base || !overlay) return;
    const baseItems: MapSliderItem[] = [];
    const overlayItems: MapSliderItem[] = [];
    for (const item of this.#maps) {
      const view: MapSliderItem = {
        mapID: item.mapID,
        label: item.label,
        thumbnail: item.thumbnail ?? null,
        hasEnvelope: !!item.hasEnvelope,
        envelopeColor: this.#mapColors.get(item.mapID),
        isBasemap: !!item.isBasemap
      };
      (item.isBasemap ? baseItems : overlayItems).push(view);
    }
    base.setItems(baseItems);
    overlay.setItems(overlayItems);
    // 起動時は旧 Swiper の initialSlide と同じく、動かさずに今の地図へ置く。
    // 今の地図が無い側は位置を保ち、`.selected` を付けない（旧 ui_init.ts:173-174 と旧の
    // setSlideMapID は、両方に今の地図を渡し、無い側は選択を外すだけ）
    if (this.#currentMapId) {
      for (const slider of [base, overlay]) {
        if (slider.hasMap(this.#currentMapId))
          slider.setSelectedMapID(this.#currentMapId, false);
        else slider.setSelectedOnly(null);
      }
    }
    const current = this.#maps.find(m => m.mapID === this.#currentMapId);
    this.#activeOverlayMapId =
      current && !current.isBasemap
        ? this.#currentMapId
        : (overlay.activeMapID ?? this.#lastOldMapId);
    base.setShowBorder(this.#showBorder);
    overlay.setShowBorder(this.#showBorder);
    this.#updateEnvelope();
  }

  /**
   * 今の地図に 2 本の選択を合わせる（`mapChanged`）。旧 ui_init.ts:173-174 と同じく両方に今の地図を
   * 渡し、今の地図が無い側は位置を保って `.selected` だけ外す（選択は今の地図にだけ付く）。
   */
  #syncSliders() {
    const current = this.#maps.find(m => m.mapID === this.#currentMapId);
    for (const slider of [this.#baseSlider, this.#overlaySlider]) {
      if (!slider) continue;
      if (slider.hasMap(this.#currentMapId))
        slider.setSelectedMapID(this.#currentMapId);
      else slider.setSelectedOnly(null);
    }
    if (current && !current.isBasemap) this.#activeOverlayMapId = current.mapID;
  }

  /**
   * スライダーのカードを選んだ（クリック・Enter）。押したカードは部品がもう動かし始めているので、
   * `step()` は呼ばない（呼ぶと 2 枚動く）。`.selected` だけ先に合わせてから地図を変える
   * （旧 ui_init.ts:582-585 と同じ順序）。
   */
  #onSliderSelect(kind: "base" | "overlay", mapID: string, offset: number) {
    void offset;
    if (kind === "base") this.#baseSlider?.setSelectedOnly(mapID);
    else this.#overlaySlider?.setSelectedOnly(mapID);
    if (mapID !== this.#currentMapId)
      this.#call("changeMap", app => app.changeMap(mapID));
  }

  /** 重ねる地図のスライダーの中央が変わった（drag 中は先に枠線の塗りだけ追従）。 */
  #onOverlayActive(mapID: string | null) {
    this.#activeOverlayMapId = mapID ?? this.#lastOldMapId;
    if (this.#showBorder) this.#updateEnvelope();
  }

  #thumbPlaceholder(label: string): HTMLElement {
    const span = document.createElement("span");
    span.className = "thumb none";
    span.setAttribute("aria-hidden", "true");
    span.textContent = Array.from(label)[0] ?? "?";
    return span;
  }

  #renderSlider() {
    const app = this.#app;
    const slider = this.#el.slider;
    if (!app || !this.#appReady) return;
    // 透過度は重ね表示（overlay、既定 true）のときだけ意味がある
    slider.hidden = app.overlay === false;
    // 背景地図の上に古地図・重ね地図を重ねているときだけ動かせる（旧 checkOverlayID）
    const current = this.#maps.find(m => m.mapID === this.#currentMapId);
    slider.disabled = !current || current.isBasemap;
    if (!this.#sliderDragging)
      slider.value = `${100 - this.#readTransparency(app)}`;
  }

  #renderGps(enabled: boolean) {
    this.#el.gps.classList.toggle("disable", !enabled);
    this.#el.gps.dataset.enabled = enabled ? "true" : "false";
  }

  /** コンパスを押したら北へ向けるか。auto は子の north-up に従う。 */
  #compassUsesNorth(): boolean {
    const action = this.#parseOwnAttribute(ATTR_COMPASS_ACTION) as
      string | undefined;
    if (action === "north") return true;
    if (action === "rotation") return false;
    if (action !== undefined && action !== "auto") {
      this.#warnOnce(
        `compass-action:${action}`,
        `<${MAPLAT_UI_TAG}>: invalid value "${action}" for attribute "compass-action" (use "auto" / "north" / "rotation"); treated as "auto".`
      );
    }
    return this.#app?.northUp === true;
  }

  #renderCompass() {
    const vp = this.#viewpoint;
    const direction = normalizeDegree(vp?.direction ?? 0);
    const rotation = normalizeDegree(vp?.rotation ?? 0);
    // 針は実世界の方位を指す（旧 CompassRotate と同じ）
    this.#el.needle.style.transform = `rotate(${direction}deg)`;
    const north = this.#compassUsesNorth();
    // 押しても変わらない状態なら薄く出す（旧: north-up なら方位 0.1 rad 未満、そうでなければ回転 0）
    const settled = north
      ? Math.abs(direction) < (0.1 * 180) / Math.PI
      : Math.abs(rotation) < 1e-6;
    this.#el.compass.classList.toggle("disable", settled);
    this.#el.compass.dataset.action = north ? "north" : "rotation";
    const button = this.#el.compass.querySelector("button")!;
    button.title = this.t(north ? "control.compass_north" : "control.compass");
    button.setAttribute("aria-label", button.title);
  }

  // ---- 枠線（旧 index.ts の updateEnvelope・setShowBorder・maplat_control.ts の Border）----

  /** 層 A の機能の問い合わせ。実装による分岐には implementation を使わない。 */
  #supports(feature: string): boolean {
    const app = this.#app;
    if (!app || typeof app.supports !== "function") return false;
    try {
      return app.supports(feature) === true;
    } catch {
      return false;
    }
  }

  /** enable-border が真で、層 A が範囲を描ける（supports("envelopes")）ときだけボタンを出す。 */
  #renderBorderButton() {
    const show =
      this.#parseOwnAttribute(ATTR_ENABLE_BORDER) === true &&
      this.#appReady &&
      this.#supports("envelopes");
    this.#el.borderButton.hidden = !show;
    this.#el.borderButton
      .querySelector("button")!
      .setAttribute("aria-pressed", this.#showBorder ? "true" : "false");
  }

  /**
   * 範囲を持つ地図に、listMaps の順で 25 色を順に割り振る（旧 ui_init.ts:473-497 と同じ規則。
   * 25 色を使い切ったら先頭へ戻る）。`#maps` を作り直すたびに呼ぶ。
   */
  #assignEnvelopeColors() {
    this.#mapColors.clear();
    let index = 0;
    for (const item of this.#maps) {
      if (!item.hasEnvelope) continue;
      this.#mapColors.set(
        item.mapID,
        ENVELOPE_COLORS[index % ENVELOPE_COLORS.length]
      );
      index++;
    }
  }

  /** 地図が古地図（重ね地図）なら、最後に選んだ古地図として覚える（ベースマップでは変えない）。 */
  #rememberOldMap(mapID: string | null) {
    if (!mapID) return;
    const item = this.#maps.find(m => m.mapID === mapID);
    if (item?.isOldMap) {
      this.#lastOldMapId = mapID;
      return;
    }
    // まだ古地図を選んでいなければ、旧 UI の重ね地図のスワイパーの既定（先頭の古地図）に合わせる
    if (!this.#lastOldMapId)
      this.#lastOldMapId = this.#maps.find(m => m.isOldMap)?.mapID ?? null;
  }

  /**
   * 範囲を塗る地図: 重ねる地図のスライダーの中央のカード（旧 updateEnvelope の isActive。旧は
   * overlaySwiper の activeIndex のスライドだけを塗る。背景の地図を見ているときも、古地図を見ているときも同じ）。
   * 地図を切り替えた時点では中央は今の地図に合い（#syncSliders）、その後にスライダーを送れば中央へ追従する
   * （drag 中は preview に追従する）。中央が取れないときだけ、今の古地図・最後に選んだ古地図に落とす。
   */
  #envelopeFillMapId(): string | null {
    if (this.#activeOverlayMapId) return this.#activeOverlayMapId;
    const current = this.#maps.find(m => m.mapID === this.#currentMapId);
    if (current?.isOldMap) return this.#currentMapId;
    return this.#lastOldMapId;
  }

  /**
   * 枠線を描き直す（旧 updateEnvelope）。層 A の setEnvelopes に、範囲を持つ地図（listMaps の hasEnvelope）の
   * 一覧を渡し、色は地図ごとの割り当て（ENVELOPE_COLORS）を使う。塗るのは、重ねる地図のスライダーの
   * 中央のカードの地図の範囲だけ（旧は重ね地図のスワイパーの選択中スライドを塗っていた。#envelopeFillMapId）。
   * 非表示のときは空の配列で消す。supports("envelopes") が偽の層 A では何もしない。
   */
  #updateEnvelope() {
    const app = this.#app;
    if (!app || !this.#appReady || !this.#supports("envelopes")) return;
    const items: EnvelopeSpec[] = [];
    if (this.#showBorder) {
      const fillMapId = this.#envelopeFillMapId();
      for (const item of this.#maps) {
        if (!item.hasEnvelope) continue;
        const color = this.#mapColors.get(item.mapID) ?? ENVELOPE_COLORS[0];
        const spec: EnvelopeSpec = {
          mapID: item.mapID,
          stroke: { ...ENVELOPE_STROKE, color }
        };
        if (item.mapID === fillMapId) spec.fill = envelopeFill(color);
        items.push(spec);
      }
    }
    this.#call("setEnvelopes", target => target.setEnvelopes(items));
  }

  // ---- マーカーの非表示（旧 ui_marker.ts の setHideMarker・maplat_control.ts の HideMarker）----

  /** enable-hide-marker が真のときだけボタンを出す（押されている状態は aria-pressed で表す）。 */
  #renderHideMarkerButton() {
    this.#el.hideMarkerButton.hidden = !(
      this.#parseOwnAttribute(ATTR_ENABLE_HIDE_MARKER) === true &&
      this.#appReady
    );
    this.#el.hideMarkerButton
      .querySelector("button")!
      .setAttribute("aria-pressed", this.#hideMarker ? "true" : "false");
  }

  // ---- 検索（ボタンとパネル。探すのは地図に載っているマーカーだけで、端末の中で行う）----

  /**
   * 検索を出すか。enable-search が真なら出す（提供元が無ければ、マーカーだけを検索する）。偽なら出さない。
   * 未指定なら、検索・経路の提供元が 1 つ以上あるときに出す。
   */
  #searchEnabled(): boolean {
    const value = this.#parseOwnAttribute(ATTR_ENABLE_SEARCH);
    if (value === true) return true;
    if (value === false) return false;
    return (this.#getLocationSession()?.providers.length ?? 0) > 0;
  }

  /**
   * 提供元をまとめて呼ぶセッション（提供元が 1 つも無ければ null）。locationProviders の後ろに、inoApiKey が
   * あるときだけ同梱の参照実装を足す。作るだけでは通信しない（最初の通信は、検索の欄に触れたとき）。
   */
  #getLocationSession(): LocationSession | null {
    if (this.#locationSession !== undefined) return this.#locationSession;
    const providers = [...this.#locationProviders];
    if (this.#inoApiKey)
      providers.push(
        createInoProvider({
          apiKey: this.#inoApiKey,
          origin: this.#inoApiOrigin
        })
      );
    const session =
      providers.length > 0
        ? createLocationSession(providers, { lang: () => this.currentLang })
        : null;
    this.#locationSession =
      session && session.providers.length > 0 ? session : null;
    return this.#locationSession;
  }

  /** 提供元が替わった: 進行中の呼び出しを取り消し、出ている結果を消して、検索の出し入れと文言を合わせる。 */
  #locationProvidersChanged() {
    this.#locationSession?.cancel();
    this.#locationSession = undefined;
    this.#search.providersChanged();
    this.#renderSearchButton();
    if (!this.#el.help.hidden) this.#renderHelp();
  }

  /** 検索・経路の提供元（プロパティのみ）。起動後に替えるとすぐ効き、出ている結果は消える。 */
  get locationProviders(): MaplatLocationProvider[] {
    return [...this.#locationProviders];
  }
  set locationProviders(value: MaplatLocationProvider[] | null | undefined) {
    if (value != null && !Array.isArray(value)) {
      this.#warnOnce(
        "set:locationProviders",
        `<${MAPLAT_UI_TAG}>: locationProviders must be an array; the assignment was ignored.`
      );
      return;
    }
    this.#locationProviders = value
      ? value.filter(p => !!p && typeof p === "object")
      : [];
    this.#locationProvidersChanged();
  }

  /**
   * 同梱の、位置検索の提供元の参照実装の鍵（プロパティのみ。ページを見た人に読める値なので、公開用の鍵だけを渡す）。
   * 値があるときだけ、参照実装を locationProviders の後ろに足す。
   */
  get inoApiKey(): string | undefined {
    return this.#inoApiKey;
  }
  set inoApiKey(value: string | null | undefined) {
    const next = typeof value === "string" && value !== "" ? value : undefined;
    if (next === this.#inoApiKey) return;
    this.#inoApiKey = next;
    this.#locationProvidersChanged();
  }

  /** 参照実装の口の起点（プロパティのみ。http(s) の絶対 URL。未指定・形の違う値は既定の起点）。 */
  get inoApiOrigin(): string | undefined {
    return this.#inoApiOrigin;
  }
  set inoApiOrigin(value: string | null | undefined) {
    const next = typeof value === "string" && value !== "" ? value : undefined;
    if (next === this.#inoApiOrigin) return;
    this.#inoApiOrigin = next;
    if (this.#inoApiKey) this.#locationProvidersChanged();
  }

  /** 検索に添える、地図の中心と表示範囲（提供元へ渡すのは、入れた語とこの 2 つだけ）。 */
  #searchArea(): {
    near?: [number, number];
    view?: [number, number, number, number];
  } {
    const app = this.#app;
    if (!app || !this.#appReady) return {};
    const area: {
      near?: [number, number];
      view?: [number, number, number, number];
    } = {};
    try {
      const viewpoint = app.viewpoint ?? this.#viewpoint;
      const longitude = viewpoint?.longitude;
      const latitude = viewpoint?.latitude;
      if (
        typeof longitude === "number" &&
        typeof latitude === "number" &&
        Number.isFinite(longitude) &&
        Number.isFinite(latitude)
      )
        area.near = [longitude, latitude];
      const view = viewBounds(app.getViewExtent());
      if (view) area.view = view;
    } catch {
      // 読めなければ、語だけで聞く
    }
    return area;
  }

  /**
   * 結果が今の地図の範囲の外か（一覧の印に使う目安。実際にどこへ描くかは層 A が決める）。
   * 範囲を持たない地図では、外としない。外で、地図に描かれない場合（hide-outside-pois が真・背面の地図を
   * 重ねない overlay="false"）は "outside-hidden"。
   */
  #searchOutside(
    lnglat: [number, number]
  ): "inside" | "outside" | "outside-hidden" {
    const app = this.#app;
    if (!app || !this.#appReady) return "inside";
    try {
      const mapID = app.currentMapId ?? this.#currentMapId;
      if (!mapID) return "inside";
      const envelope = app.getMapEnvelope(mapID);
      if (!Array.isArray(envelope) || envelope.length < 3) return "inside";
      if (
        pointInPolygon({ longitude: lnglat[0], latitude: lnglat[1] }, envelope)
      )
        return "inside";
      return app.hideOutsidePois === true || app.overlay === false
        ? "outside-hidden"
        : "outside";
    } catch {
      return "inside";
    }
  }

  /**
   * 地図の検索の印を、渡した並びに置き換える（空なら消す）。予約のレイヤーごと置き換えるので、描き直しは
   * 件数によらず一定の回数で済む。座標の変換と、古地図の範囲の外の扱いは層 A が行う（経緯度の POI として足すだけ）。
   * POI の id には予約の接頭辞が付いていて、ページのマーカーの id と重ならない。
   */
  #drawSearchMarks(marks: SearchMark[]) {
    const key = JSON.stringify(marks);
    if (key === this.#searchMarksKey) return;
    if (!this.#app || !this.#appReady) return;
    // 層 A は描き直しの中でマーカーの数を知らせてくる。その中の探し直しが同じ並びを渡しても、描き直さない
    this.#searchMarksKey = key;
    this.#searchMarks = new Map(marks.map(mark => [mark.key, mark]));
    const dense = marks.length > SEARCH_DENSE_MARKS;
    this.#call("search markers", app => {
      if (app.getPoiLayer(SEARCH_LAYER_ID)) app.removePoiLayer(SEARCH_LAYER_ID);
      if (marks.length === 0) return;
      app.addPoiLayer(SEARCH_LAYER_ID, {
        name: this.t("control.search"),
        icon: SEARCH_PLACE_ICON,
        selectedIcon: SEARCH_PLACE_ICON_SELECTED,
        pois: marks.map(mark => {
          const hit = mark.target !== undefined;
          // 印が多いときは、輪を小さく・提供元の結果のマーカーを薄くする（選んだ印は薄くしない）
          const ring = dense ? SEARCH_HIT_ICON_SMALL : SEARCH_HIT_ICON;
          const poi: Record<string, unknown> = {
            id: mark.key,
            namespaceID: mark.key,
            icon: hit
              ? ring
              : dense
                ? SEARCH_PLACE_ICON_FAINT
                : SEARCH_PLACE_ICON,
            selectedIcon: hit ? ring : SEARCH_PLACE_ICON_SELECTED
          };
          // 経路の出発地は、目的地のピンと形の違う印
          if (mark.origin) {
            poi.icon = SEARCH_ORIGIN_ICON;
            poi.selectedIcon = SEARCH_ORIGIN_ICON;
          }
          if (mark.lnglat) poi.lnglat = [mark.lnglat[0], mark.lnglat[1]];
          if (mark.x !== undefined && mark.y !== undefined) {
            poi.x = mark.x;
            poi.y = mark.y;
          }
          if (mark.name !== undefined) poi.name = mark.name;
          if (mark.detail !== undefined) poi.address = mark.detail;
          return poi;
        })
      });
    });
    this.#countPois();
  }

  /**
   * 現在地（経路の出発地に使う）。GPS のボタンで位置の取得が始まっていて、位置が分かっているときだけ返す。
   * ここから位置の取得を始めることはしない（位置の許可の確認を、経路の操作から出さない）。
   */
  #gpsLngLat(): [number, number] | null {
    const app = this.#app;
    const fix = this.#lastGpsLngLat;
    if (!app || !this.#appReady || !fix) return null;
    try {
      return app.gpsEnabled === true ? [fix[0], fix[1]] : null;
    } catch {
      return null;
    }
  }

  /**
   * 地図の経路の線を、渡した並びに置き換える（空なら消す）。区間 1 つが線 1 本（層 A の addLine）。
   * 座標は [経度, 緯度] のまま渡し、今の地図の座標への変換と、地図の切り替えの後の描き直しは層 A が行う。
   * 消すのは自分が足した線だけ（id を覚えておく。ページが自分で足した線には触れない）。
   */
  #drawRoute(lines: RouteLine[]) {
    if (!this.#app || !this.#appReady) return;
    if (lines.length === 0 && this.#routeLineIds.length === 0) return;
    this.#call("route lines", app => {
      for (const id of this.#routeLineIds) app.removeLine(id);
      // 白い縁を先に敷き、その上に区間の線を重ねる（縁どうしが、隣の区間の線を隠さないように）
      const casings = lines.map((line, index) =>
        app.addLine({
          id: `${ROUTE_CASING_PREFIX}${index}`,
          lnglats: line.lnglats.map(point => [point[0], point[1]]),
          stroke: { ...line.casing }
        })
      );
      const colored = lines.map((line, index) =>
        app.addLine({
          id: `${ROUTE_LINE_PREFIX}${index}`,
          lnglats: line.lnglats.map(point => [point[0], point[1]]),
          stroke: { ...line.stroke }
        })
      );
      this.#routeLineIds = [...casings, ...colored];
    });
  }

  /** 地図に今ある検索の印の数（予約のレイヤーの POI の数）。 */
  #searchMarkCount(): number {
    const app = this.#app;
    if (!app || !this.#appReady || this.#searchMarks.size === 0) return 0;
    try {
      const pois = app.getPoiLayer(SEARCH_LAYER_ID)?.pois;
      return Array.isArray(pois) ? pois.length : 0;
    } catch {
      return 0;
    }
  }

  /** 外す子の地図から、検索の印と足した帰属表記を片付ける（#detach が、子との繋がりを切る前に呼ぶ）。 */
  #removeSearchFromMap() {
    const app = this.#app;
    this.#searchMarks.clear();
    this.#searchMarksKey = "[]";
    this.#locationAttributions = [];
    const lines = this.#routeLineIds;
    this.#routeLineIds = [];
    if (!app || !this.#appReady) return;
    // 片付けの失敗で、取り外しを止めない（子も一緒に外れたときは、子の地図はもう無い）
    try {
      for (const id of lines) app.removeLine(id);
    } catch {
      // 何もしない
    }
    try {
      this.#pushExtraAttributions(app, []);
    } catch {
      // 何もしない
    }
    try {
      if (app.getPoiLayer(SEARCH_LAYER_ID)) app.removePoiLayer(SEARCH_LAYER_ID);
    } catch {
      // 何もしない
    }
  }

  /** 層 A の帰属表記の欄へ足す（足せる層 A のときだけ。口の無い実装では何もしない）。 */
  #pushExtraAttributions(app: MaplatAppElement, list: string[]) {
    if (!this.#supports("attribution-extras")) return;
    const set = (
      app as unknown as {
        setExtraAttributions?: (
          owner: string,
          attributions: readonly string[]
        ) => void;
      }
    ).setExtraAttributions;
    if (typeof set === "function")
      set.call(app, LOCATION_ATTRIBUTION_OWNER, list);
  }

  /**
   * 出している提供元の結果の帰属表記を、地図の帰属表記の欄（層 A の setExtraAttributions）と、開いている
   * 地図情報の帰属表記の行に反映する。空の配列で外す。パネルの下端には検索のパネルが同じものを出す。
   */
  #setLocationAttributions(list: string[]) {
    if (JSON.stringify(list) === JSON.stringify(this.#locationAttributions))
      return;
    this.#locationAttributions = [...list];
    this.#call("setExtraAttributions", app =>
      this.#pushExtraAttributions(app, list)
    );
    this.#updateAttributionsCell();
  }

  /**
   * 地図で押されたマーカーの並びを、開く相手に直す: 検索に当たったマーカーを囲む輪は、囲んでいるマーカー
   * そのものに読み替え（同じマーカーが重なれば 1 つにする）、提供元の結果のマーカーはそのまま残す。
   */
  #resolveClickedMarkers(list: MaplatPoi[]): MaplatPoi[] {
    const out: MaplatPoi[] = [];
    const seen = new Set<string>();
    for (const datum of list) {
      const mark = this.#searchMarks.get(poiKey(datum) ?? "");
      let poi: MaplatPoi | undefined = datum;
      if (mark?.target !== undefined) {
        const target = mark.target;
        try {
          poi = this.#app?.getMarker(target) ?? undefined;
        } catch {
          poi = undefined;
        }
      }
      if (!poi) continue;
      const key = poiKey(poi);
      if (key !== undefined) {
        if (seen.has(key)) continue;
        seen.add(key);
      }
      out.push(poi);
    }
    return out;
  }

  /** 押されたのが提供元の結果のマーカーなら、吹き出しを開かずに検索のパネルでその行を開く。ほかは吹き出し。 */
  #openPoiOrPlace(poi: MaplatPoi) {
    // 押されたのが地図メモのマーカーなら、吹き出しではなくメモの編集の画面を開く
    const memoId = this.#memo.memoIdOf(poi);
    if (memoId !== undefined) {
      this.#closeMenu();
      this.#memo.openEdit(memoId);
      return;
    }
    const key = poiKey(poi);
    const mark = key !== undefined ? this.#searchMarks.get(key) : undefined;
    if (mark && mark.target === undefined) {
      this.#closeMenu();
      if (this.#searchEnabled()) this.#search.openRow(mark.key);
      return;
    }
    this.#openPoi(poi);
  }

  /** 地図メモを出すか（enable-memo が真のときだけ。既定は出さない）。 */
  #memoEnabled(): boolean {
    return this.#parseOwnAttribute(ATTR_ENABLE_MEMO) === true;
  }

  /** 長押しの直後のマーカーの click か（捨てる）。 */
  #dropMarkerClick(): boolean {
    const gate = this.#markerClickGate;
    return gate.held || performance.now() < gate.until;
  }

  /** メモの保存の入れ物を分けるアプリの識別（子の app-id ＞ 層 B の app-id ＞ appOption）。無ければ undefined。 */
  #memoExplicitAppId(): string | undefined {
    const app = this.#app;
    const own = this.#layerAValue("appId");
    const option = this.#ownAppOption();
    const id =
      app?.appId ??
      app?.getAttribute("app-id") ??
      (typeof own === "string" ? own : undefined) ??
      (typeof option?.appid === "string" ? option.appid : undefined) ??
      (typeof option?.appId === "string" ? option.appId : undefined);
    return id === undefined || id === null || id === ""
      ? undefined
      : String(id);
  }

  /** メモの保存の入れ物を分けるアプリの識別（無ければ "sample"）。 */
  #memoAppKey(): string {
    return this.#memoExplicitAppId() ?? "sample";
  }

  /** app-id が無いまま enable-memo を付けたとき、保存の名前が共通の sample になることを開発者へ 1 回だけ知らせる。 */
  #warnMemoWithoutAppId() {
    if (this.#warnedMemoAppId || this.#memoExplicitAppId() !== undefined)
      return;
    this.#warnedMemoAppId = true;
    console.warn(
      '[maplat-ui] enable-memo is set without app-id: notes are saved under the shared name "sample" and will be mixed with other apps on the same origin. Set app-id to keep them separate.'
    );
  }

  /** 地図メモのボタンの出し入れ。出さないとき（enable-memo が偽・地図の準備前）は、画面を閉じて地図の印も消す。 */
  #renderMemoButton() {
    const shown = this.#memoEnabled() && this.#appReady;
    this.#el.memoButton.hidden = !shown;
    this.#memo.setEnabled(shown);
    if (shown) {
      this.#warnMemoWithoutAppId();
      this.#memo.sync();
    }
  }

  /**
   * 操作ボタンの列の配置を、実寸に合わせる（高さの低い画面で、右下・左下の列が折り返したとき）:
   *   - 左上の列の高さを --_ctl-top-left-h に入れる（左下の列が左上の列と重ならない高さを CSS が出す）
   *   - 右下の列が 2 列以上になったら、地図の帰属表記（<maplat-app> の maplat-attribution）を、列の左隣へずらす
   *     （1 列のときは、地図側の既定の置き場所のまま）
   * ボタンの出し入れ（hidden）・画面の大きさの変化のたびに測り直す。
   */
  #observeControlLayout() {
    if (typeof ResizeObserver === "undefined") return;
    let queued = false;
    const run = () => {
      if (queued) return;
      queued = true;
      requestAnimationFrame(() => {
        queued = false;
        this.#syncControlLayout();
      });
    };
    const resize = new ResizeObserver(run);
    const columns = this.#root.querySelectorAll<HTMLElement>(".ctl-column");
    resize.observe(this.#el.frame);
    for (const column of columns) resize.observe(column);
    if (typeof MutationObserver !== "undefined") {
      const mutation = new MutationObserver(run);
      for (const column of columns)
        mutation.observe(column, {
          attributes: true,
          attributeFilter: ["hidden"],
          subtree: true
        });
    }
  }

  #attributionShifted = false;

  #syncControlLayout() {
    const frame = this.#el.frame;
    const frameBox = frame.getBoundingClientRect();
    if (!(frameBox.width > 0 && frameBox.height > 0)) return;
    const column = (name: string) =>
      this.#root.querySelector<HTMLElement>(`.ctl-column-${name}`)!;
    const boxes = (col: HTMLElement) =>
      [...col.children]
        .map(child => child.getBoundingClientRect())
        .filter(box => box.width > 0 && box.height > 0);
    const topLeft = Math.ceil(
      column("top-left").getBoundingClientRect().height
    );
    const topLeftValue = `${topLeft}px`;
    if (frame.style.getPropertyValue("--_ctl-top-left-h") !== topLeftValue)
      frame.style.setProperty("--_ctl-top-left-h", topLeftValue);
    const gap =
      parseFloat(getComputedStyle(column("bottom-right")).rowGap) || 7;
    if (frame.style.getPropertyValue("--_ctl-gap") !== `${gap}px`)
      frame.style.setProperty("--_ctl-gap", `${gap}px`);
    const app = this.#app as unknown as HTMLElement | null;
    if (!app) return;
    const right = boxes(column("bottom-right"));
    const columns = new Set(right.map(box => Math.round(box.left))).size;
    if (columns > 1) {
      const rightPx = Math.ceil(
        frameBox.right - Math.min(...right.map(box => box.left)) + gap
      );
      const left = boxes(column("bottom-left"));
      const leftPx = left.length
        ? Math.ceil(
            Math.max(...left.map(box => box.right)) - frameBox.left + gap
          )
        : 0;
      app.style.setProperty("--maplat-attribution-right", `${rightPx}px`);
      app.style.setProperty(
        "--maplat-attribution-max-width",
        `${Math.max(0, Math.floor(frameBox.width - rightPx - leftPx))}px`
      );
      this.#attributionShifted = true;
    } else if (this.#attributionShifted) {
      app.style.removeProperty("--maplat-attribution-right");
      app.style.removeProperty("--maplat-attribution-max-width");
      this.#attributionShifted = false;
    }
  }

  /** 検索のボタンの出し入れ。出さないとき（enable-search が偽・地図の準備前）は、パネルを閉じて結果も消す。 */
  #renderSearchButton() {
    const shown = this.#searchEnabled() && this.#appReady;
    this.#el.searchButton.hidden = !shown;
    if (!shown) this.#search.reset();
    this.#syncSearchLayout();
  }

  /** 検索のボタンの名前。提供元があれば「場所」向け、無ければ「マーカー」向け。 */
  #searchLabelKey(): string {
    return this.#search.searchesPlaces
      ? "control.search"
      : "control.search_markers";
  }

  /**
   * 検索のパネルの開閉・結果の有無・画面の大きさに、まわりの部品を合わせる:
   *   - 検索のボタンの aria-expanded と、閉じても結果が残っている印（data-has-results）
   *   - 枠の class（狭い画面で、板と重なる下の部品を CSS が隠す）
   *   - パネルの左端（広い画面。検索のボタンの右隣）
   *   - 地図の題名は、パネルと重なる間だけ隠す（実寸で確かめる）
   */
  #syncSearchLayout() {
    const el = this.#el;
    const open = this.#search.isOpen;
    el.searchButton
      .querySelector("button")!
      .setAttribute("aria-expanded", open ? "true" : "false");
    el.searchButton.toggleAttribute(
      "data-has-results",
      this.#search.hasResults
    );
    // 結果が残っている間は、件数の印を検索のボタンに重ねる（パネルを閉じていても、結果が地図に出ていると分かる）
    const count = this.#search.resultCount;
    const badge = el.searchButton.querySelector<HTMLElement>(".search-count")!;
    badge.hidden = count === 0;
    badge.textContent = count > 99 ? "99+" : `${count}`;
    const name = this.t(this.#searchLabelKey());
    const control = el.searchButton.querySelector("button")!;
    control.title = count > 0 ? `${name} (${count})` : name;
    control.setAttribute("aria-label", control.title);
    el.frame.classList.toggle("search-open", open);
    // 枠が低いとき（記事に埋め込んだ高さ・横向き）は、板の中の余白を詰める（CSS の .short）
    el.frame.classList.toggle(
      "short",
      el.frame.getBoundingClientRect().height <= SEARCH_SHORT_FRAME_PX
    );
    el.title.classList.remove("search-covered");
    this.#liftMapAttribution(open);
    if (!open) return;
    // パネルの左端は、検索のボタンの右端の実寸に合わせる（ボタンが自動非表示で隠れている間は前の値のまま）
    const button = el.searchButton.getBoundingClientRect();
    if (button.width > 0) {
      const left = button.right - el.frame.getBoundingClientRect().left;
      this.#search.element.style.setProperty(
        "--_search-left",
        `${Math.round(left) + SEARCH_PANEL_GAP_PX}px`
      );
    }
    const a = this.#search.element.getBoundingClientRect();
    const b = el.title.getBoundingClientRect();
    const overlaps =
      a.width > 0 &&
      b.width > 0 &&
      a.left < b.right &&
      b.left < a.right &&
      a.top < b.bottom &&
      b.top < a.bottom;
    el.title.classList.toggle("search-covered", overlaps);
  }

  /** 検索のパネルが下から出る板か（板は枠の幅いっぱいに広がる。横長の画面の左上の板は広がらない）。 */
  #searchIsSheet(): boolean {
    const frame = this.#el.frame.getBoundingClientRect();
    const panel = this.#search.element.getBoundingClientRect();
    return (
      panel.width > 0 &&
      panel.left <= frame.left + 1 &&
      panel.right >= frame.right - 1
    );
  }

  /**
   * 下から出る板が開いている間は、地図の帰属表記の箱を板の上へ上げる（板が覆うと、帰属表記が読めなくなる。
   * 提供元の結果を出している間は、帰属表記が必ず見えること）。位置は層 A の変数（--maplat-attribution-bottom）で
   * 渡す（地図の中の DOM には触れない）。閉じる・左上の板になる画面では、変数を外して既定の位置へ戻す。
   */
  #liftMapAttribution(open: boolean) {
    const app = this.#app;
    if (!app) return;
    const panel = this.#search.element.getBoundingClientRect();
    if (open && panel.height > 0 && this.#searchIsSheet()) {
      const lift = Math.round(app.getBoundingClientRect().bottom - panel.top);
      app.style.setProperty(
        "--maplat-attribution-bottom",
        `${Math.max(0, lift) + 4}px`
      );
    } else app.style.removeProperty("--maplat-attribution-bottom");
  }

  /**
   * 経路の出発地の「現在地」を選んだとき、位置の取得を始める。位置は端末の中で取り、検索・経路の提供元へは
   * 経路の出発地として渡す経緯度のほかは何も送らない（これまでどおり）。
   */
  #startGpsForRoute(): "started" | "waiting" | "unsupported" {
    const app = this.#app;
    if (!app || !this.#appReady) return "unsupported";
    if (typeof navigator === "undefined" || !navigator.geolocation)
      return "unsupported";
    this.#gpsFromRoute = true;
    try {
      if (app.gpsEnabled === true) return "waiting";
      app.handleGPS(true);
      return "started";
    } catch {
      this.#gpsFromRoute = false;
      return "unsupported";
    }
  }

  /** 位置が取れなかった理由の短い文（経路の表示の 1 行に入れる）。 */
  #gpsReason(code: string): string {
    return this.t(GPS_ROUTE_REASON_KEYS[code] ?? "route.gps_miss");
  }

  /** 板に隠れていない範囲（画面上の座標）。板が閉じていれば地図の全体。 */
  #visibleRect(map: DOMRect): {
    left: number;
    top: number;
    right: number;
    bottom: number;
  } {
    const { top, right } = map;
    let { left, bottom } = map;
    if (this.#search.isOpen) {
      const panel = this.#search.element.getBoundingClientRect();
      if (panel.width > 0) {
        if (this.#searchIsSheet()) bottom = Math.min(bottom, panel.top);
        else left = Math.max(left, panel.right);
      }
    }
    return { left, top, right, bottom };
  }

  /**
   * 経路を収める範囲: 板に隠れていない範囲から、上の題名・下の地図の切り替え（下から出る板が開いている間は
   * 隠れる）・地図の帰属表記の箱・四隅のボタンの列の分を除く。避けると狭くなりすぎるもの（幅・高さが
   * ROUTE_FIT_MIN_PX を割る）は、避けない（印が隠れないことを優先する）。
   */
  #routeFitRect(map: DOMRect) {
    const rect = this.#visibleRect(map);
    rect.top += ROUTE_FIT_TOP_RESERVE_PX;
    if (!(this.#search.isOpen && this.#searchIsSheet()))
      rect.bottom -= ROUTE_FIT_BOTTOM_RESERVE_PX;
    const roomy = (r: typeof rect) =>
      r.right - r.left >= ROUTE_FIT_MIN_PX &&
      r.bottom - r.top >= ROUTE_FIT_MIN_PX;
    // 地図の帰属表記の箱（右下。実寸で測る）
    const attrTop = this.#attributionTop();
    if (attrTop !== undefined && attrTop < rect.bottom) {
      const next = { ...rect, bottom: attrTop - ROUTE_FIT_GAP_PX };
      if (roomy(next)) rect.bottom = next.bottom;
    }
    // 四隅のボタンの列（見えているものを実寸で測る）。左半分のものは左端、右半分のものは右端を避ける
    const midX = (map.left + map.right) / 2;
    for (const el of Array.from(
      this.#el.frame.querySelectorAll<HTMLElement>(".ctl")
    )) {
      const b = el.getBoundingClientRect();
      if (b.width === 0 || b.height === 0) continue;
      const next = { ...rect };
      if ((b.left + b.right) / 2 > midX)
        next.right = Math.min(next.right, b.left - ROUTE_FIT_GAP_PX);
      else next.left = Math.max(next.left, b.right + ROUTE_FIT_GAP_PX);
      if (roomy(next)) Object.assign(rect, next);
    }
    return rect;
  }

  /** 地図の帰属表記の箱（見えているもの）の、いちばん上の端。無ければ undefined。 */
  #attributionTop(): number | undefined {
    const app = this.#app;
    if (!app) return undefined;
    let top: number | undefined;
    for (const box of Array.from(
      app.querySelectorAll<HTMLElement>(".maplat-attribution-text")
    )) {
      const b = box.getBoundingClientRect();
      if (b.width > 0 && b.height > 0)
        top = top === undefined ? b.top : Math.min(top, b.top);
    }
    return top;
  }

  /** 視点が一定の間（QUIET）動かなくなり、動き始める時間（MIN）が過ぎるのを待つ（上限あり）。 */
  #untilViewSettled(
    app: MaplatAppElement,
    isStale: () => boolean,
    minMs = REVEAL_MIN_MS
  ) {
    return new Promise<boolean>(resolve => {
      let last = "";
      const startedAt = performance.now();
      let changedAt = startedAt;
      const tick = () => {
        if (isStale()) return resolve(false);
        const at = performance.now();
        const now = JSON.stringify(app.getViewpoint?.() ?? null);
        if (now !== last) changedAt = at;
        last = now;
        const settled =
          at - changedAt >= REVEAL_QUIET_MS && at - startedAt >= minMs;
        if (settled || at - startedAt >= REVEAL_WAIT_MAX_MS)
          return resolve(true);
        setTimeout(tick, REVEAL_POLL_MS);
      };
      setTimeout(tick, REVEAL_POLL_MS);
    });
  }

  /**
   * 経路の全体（出発地・目的地・線の点）を、板に隠れていない範囲へ収める（縁に余白を残す）。大きさは、今の
   * 画面での点の位置から、拡大の段を割り出す。`reset`（新しく調べた）なら利用者が動かした記録を消して収め、
   * そうでなく（候補を替えた）、利用者が板の外で地図を動かしていたら、動かさない。
   */
  #fitRoute(points: [number, number][], reset: boolean) {
    if (reset) this.#userMovedMap = false;
    else if (this.#userMovedMap) return;
    const app = this.#app;
    if (!app || !this.#appReady || points.length === 0) return;
    if (
      typeof app.lngLatToClientPoint !== "function" ||
      typeof app.clientPointToLngLat !== "function"
    )
      return;
    const seq = ++this.#fitSeq;
    this.#revealSeq++;
    const stale = () => seq !== this.#fitSeq;
    let west = Infinity;
    let east = -Infinity;
    let south = Infinity;
    let north = -Infinity;
    for (const [lng, lat] of points) {
      west = Math.min(west, lng);
      east = Math.max(east, lng);
      south = Math.min(south, lat);
      north = Math.max(north, lat);
    }
    const corners: [number, number][] = [
      [west, south],
      [east, south],
      [east, north],
      [west, north]
    ];
    /** 4 隅の、画面上の外接する四角（画面の座標）。 */
    const measure = async () => {
      const at = await Promise.all(
        corners.map(([lng, lat]) => app.lngLatToClientPoint(lng, lat))
      );
      if (at.some(p => !p)) return null;
      const xs = at.map(p => p!.x);
      const ys = at.map(p => p!.y);
      // 印の絵は、点の下端から上へ伸びる（ピンは点より上へ）。点ではなく、絵を含めた大きさで収める
      return {
        left: Math.min(...xs) - ROUTE_FIT_PIN_HALF_WIDTH_PX,
        right: Math.max(...xs) + ROUTE_FIT_PIN_HALF_WIDTH_PX,
        top: Math.min(...ys) - ROUTE_FIT_PIN_HEIGHT_PX,
        bottom: Math.max(...ys)
      };
    };
    const run = async () => {
      const first = await measure();
      if (!first || stale()) return;
      const map = app.getBoundingClientRect();
      const vis = this.#routeFitRect(map);
      const availW = vis.right - vis.left - ROUTE_FIT_PADDING_PX * 2;
      const availH = vis.bottom - vis.top - ROUTE_FIT_PADDING_PX * 2;
      if (availW < 60 || availH < 60) return;
      const vp = app.getViewpoint?.();
      const width = first.right - first.left;
      const height = first.bottom - first.top;
      // 今の拡大で、隠れていない範囲に入りきるか・どれだけ余るか（2 倍で 1 段）
      const scale = Math.min(
        width > 1 ? availW / width : Infinity,
        height > 1 ? availH / height : Infinity
      );
      const target: Record<string, number> = {
        longitude: (west + east) / 2,
        latitude: (south + north) / 2
      };
      if (Number.isFinite(scale) && vp && typeof vp.mercZoom === "number")
        target.mercZoom = Math.min(
          ROUTE_FIT_MAX_ZOOM,
          Math.max(2, vp.mercZoom + Math.log2(scale))
        );
      this.#call("setViewpoint", a => a.setViewpoint(target));
      if (!(await this.#untilViewSettled(app, stale))) return;
      // 動いた後の、点の外接する四角の中央を、隠れていない範囲の中央へ寄せる
      const second = await measure();
      if (!second || stale()) return;
      const vis2 = this.#routeFitRect(app.getBoundingClientRect());
      const tx = (vis2.left + vis2.right) / 2;
      const ty = (vis2.top + vis2.bottom) / 2;
      const px = (second.left + second.right) / 2;
      const py = (second.top + second.bottom) / 2;
      if (Math.hypot(px - tx, py - ty) < 4) return;
      const m = app.getBoundingClientRect();
      const cx = (m.left + m.right) / 2;
      const cy = (m.top + m.bottom) / 2;
      const center = await app.clientPointToLngLat(cx + px - tx, cy + py - ty);
      if (!center || stale()) return;
      this.#call("setViewpoint", a =>
        a.setViewpoint({
          longitude: center.longitude,
          latitude: center.latitude
        })
      );
      // 動きが止まるまで、こちらの動きとして扱う（止まった後の知らせを、利用者が動かしたと取らないため）
      await this.#untilViewSettled(app, stale, 0);
    };
    this.#fitRunning++;
    this.#el.frame.classList.add("route-fitting");
    void run()
      .catch(() => {
        // 収められなければ、そのままの位置（利用者が動かせる）
      })
      .finally(() => {
        this.#fitRunning--;
        if (this.#fitRunning === 0)
          this.#el.frame.classList.remove("route-fitting");
        // 収め終わった位置を、経路の出発地（検索したときの中心）との比べ元にする
        if (seq === this.#fitSeq && this.#fitRunning === 0)
          this.#search.rebaseView();
      });
  }

  /** 選んだ場所を寄せる要求の通し番号（新しい要求が来たら、古い答えは捨てる）。 */
  #revealSeq = 0;

  /**
   * 検索で場所を選んだとき、地図が寄せた中央（枠の中央）が板の下に入るので、板に隠れていない範囲の中央へ
   * 寄せ直す。板の大きさは実寸で測る（幅・高さを決め打ちしない）。層 A の動きの長さは分からないので、
   * 動きが止まるのを待って選んだ場所の画面上の位置を測り、中央から離れていれば動かして、もう一度測る
   * （層 A の動きに上書きされても、次の測り直しで直る。数回まで。途中で利用者が地図を動かしたら、やめる）。
   * 場所の位置が分からない印（x・y だけ）は、層 A が枠の中央へ寄せた、として 1 回だけ動かす。
   */
  #revealSearchSelection(id: string) {
    const app = this.#app;
    if (!app || !this.#appReady || !this.#search.isOpen) return;
    if (typeof app.clientPointToLngLat !== "function") return;
    const seq = ++this.#revealSeq;
    this.#fitSeq++;
    const moved0 = this.#userMoveCount;
    const stale = () =>
      seq !== this.#revealSeq || moved0 !== this.#userMoveCount;
    let known: [number, number] | undefined;
    try {
      const lnglat = app.getMarker(id)?.lnglat;
      if (Array.isArray(lnglat) && Number.isFinite(lnglat[0]))
        known = [lnglat[0], lnglat[1]];
    } catch {
      known = undefined;
    }
    const step = async (round: number): Promise<void> => {
      if (
        !(await this.#untilViewSettled(
          app,
          stale,
          round === 0 ? REVEAL_MIN_MS : 0
        ))
      )
        return;
      if (!this.#search.isOpen) return;
      const map = app.getBoundingClientRect();
      if (
        map.width === 0 ||
        this.#search.element.getBoundingClientRect().width === 0
      )
        return;
      const { left, top, right, bottom } = this.#visibleRect(map);
      // 隠れていない範囲が狭すぎるなら、寄せない（かえって中央から離れる）
      if (right - left < 120 || bottom - top < 120) return;
      const tx = (left + right) / 2;
      const ty = (top + bottom) / 2;
      const cx = (map.left + map.right) / 2;
      const cy = (map.top + map.bottom) / 2;
      let px = cx;
      let py = cy;
      if (known) {
        const at = await app.lngLatToClientPoint(known[0], known[1]);
        if (at) {
          px = at.x;
          py = at.y;
        }
      }
      if (stale()) return;
      if (Math.hypot(tx - px, ty - py) < REVEAL_TOLERANCE_PX) return;
      // いまの中心を、選んだ場所が目標へ動くだけずらす（選んだ場所が px から tx へ動く中心は、c + (p - t)）
      const center = await app.clientPointToLngLat(cx + px - tx, cy + py - ty);
      if (!center || stale()) return;
      this.#call("setViewpoint", a =>
        a.setViewpoint({
          longitude: center.longitude,
          latitude: center.latitude
        })
      );
      // 位置の分かる印だけ、測り直す（分からない印は 1 回で終える）
      if (known && round + 1 < REVEAL_MAX_ROUNDS) await step(round + 1);
    };
    void step(0).catch(() => {
      // 寄せられなければ、層 A が寄せた位置のまま
    });
  }

  // ---- 共有（旧 maplat_control.ts の Share・ui_init.ts の共有モーダルと共有ボタンの処理・ui_marker.ts の吹き出しの共有）----

  /** enable-share が真のときだけボタンを出す（旧 enable_share）。 */
  #renderShareButton() {
    this.#el.shareButton.hidden = !(
      this.#parseOwnAttribute(ATTR_ENABLE_SHARE) === true && this.#appReady
    );
  }

  /** 共有のモーダルを開く: アプリの URL（と state-url なら今の表示の URL）の QR を出す。 */
  #openShare() {
    if (!this.#appReady) return;
    if (this.#parseOwnAttribute(ATTR_ENABLE_SHARE) !== true) return;
    this.#closeMenu();
    this.#closeMarkerList();
    this.#closeMapInfo();
    this.#closePoi();
    const el = this.#el;
    // 状態 URL の欄は state-url のときだけ（旧 .state_url .modal_share_state）
    const view = this.#stateUrlOn();
    el.shareView.hidden = !view;
    this.#renderShareNote();
    this.#openModal(el.share);
    const label = this.t("html.share_qr");
    void renderQr(el.qrApp, this.getShareUrl("app"), label);
    if (view) void renderQr(el.qrView, this.getShareUrl("view"), label);
    this.#focusDialogClose(el.shareClose);
  }

  /**
   * 共有の画面の注意書き: 共有されるのは地図の種類と表示している場所だけで、使える設定になっている機能の
   * 結果（検索の結果・経路・地図メモ）は含まれない。使えない機能の名前は出さない（どれも使えなければ出さない）。
   */
  #renderShareNote() {
    const note = this.#root.querySelector<HTMLElement>(".share-note")!;
    const names: string[] = [];
    if (this.#searchEnabled()) {
      names.push(this.t("html.share_note_search"));
      if (this.#search.searchesRoutes)
        names.push(this.t("html.share_note_route"));
    }
    if (this.#memo.enabled) names.push(this.t("html.share_note_memo"));
    note.hidden = names.length === 0;
    note.textContent =
      names.length === 0
        ? ""
        : this.t("html.share_note", {
            items: names.join(this.t("html.share_note_sep"))
          });
  }

  #closeShare() {
    this.#closeModal(this.#el.share);
  }

  /** 吹き出しの共有（旧: enable-share かつ state-url のときだけ。QR は今の表示の URL＝開いた POI を含む）。 */
  #renderPoiShare() {
    const el = this.#el;
    const show =
      this.#parseOwnAttribute(ATTR_ENABLE_SHARE) === true &&
      this.#stateUrlOn() &&
      !!this.#poi &&
      // 表記（作り手の翻訳や説明の文字）の吹き出しには、共有（コピー・X・Facebook・QR）を出さない
      !this.#annotation.owns(this.#poi);
    el.poiShare.hidden = !show;
    if (show)
      void renderQr(
        el.poiQr,
        this.getShareUrl("view"),
        this.t("html.share_qr")
      );
    else el.poiQr.replaceChildren();
  }

  /** 共有のボタン（data-share="cp_app" 等。旧と同じ「操作_種類」の形）。 */
  #onShareCommand(button: HTMLButtonElement) {
    const [cmd, kind] = (button.dataset.share ?? "").split("_");
    const uri = this.getShareUrl(kind === "view" ? "view" : "app");
    if (cmd === "cp") {
      this.#copyText(uri).then(
        () => this.showToast(this.t("app.copy_toast"), button),
        (err: unknown) =>
          console.warn(`<${MAPLAT_UI_TAG}>: failed to copy the URL`, err)
      );
    } else if (cmd === "tw") {
      window.open(
        twitterShareUrl(uri, document.title),
        "_blank",
        "noopener,noreferrer"
      );
    } else if (cmd === "fb") {
      window.open(
        facebookShareUrl(uri),
        "_blank",
        "width=650,height=450,menubar=no,toolbar=no,scrollbars=yes,noopener,noreferrer"
      );
    }
  }

  /** クリップボードへ写す（headless の copyText。写せなかったら例外を投げて呼び手に知らせる）。 */
  async #copyText(text: string): Promise<void> {
    if (!(await copyText(text))) throw new Error("copy was rejected");
  }

  // ---- 範囲外・GPS のエラー（旧 ui_init.ts:341-419 の initGpsHandlers・modal_gpsD）----

  /** 範囲外を知らせる（旧 outOfMap の処理。presentation-mode が真なら出さない）。 */
  #notifyOutOfMap(key: string) {
    if (this.#parseOwnAttribute(ATTR_PRESENTATION_MODE) === true) return;
    this.#showBottomToast(key);
  }

  /**
   * 知らせ（範囲外・開けないリンク）を、<maplat-ui> の箱の下端の中央にトーストで出す。操作を止めない知らせなので、
   * 開いている画面は閉じず、フォーカスも動かさない。地図の準備前は出さない。
   * トーストは position: fixed で CSS の割合が画面基準になるので、見えている箱の大きさを読んで幅を決める。
   */
  #showBottomToast(key: string) {
    if (!this.#app || !this.#appReady) return;
    const box = this.getBoundingClientRect();
    const left = Math.max(box.left, 0);
    const right = Math.min(box.right, window.innerWidth);
    const bottom = Math.min(box.bottom, window.innerHeight);
    const frame = this.#el.frame.getBoundingClientRect();
    this.#presentToast(this.t(key), OUT_OF_MAP_TOAST_MS, undefined, style => {
      // トーストは地図の枠の中に置くので、枠の左上からの位置にする
      style.left = `${(left + right) / 2 - frame.left}px`;
      style.top = `${bottom - OUT_OF_MAP_TOAST_BOTTOM_PX - frame.top}px`;
      style.bottom = "auto";
      style.transform = "translate(-50%, -100%)";
      style.width = "max-content";
      style.maxWidth = `${right - left - OUT_OF_MAP_TOAST_SIDE_PX * 2}px`;
    });
  }

  /**
   * GPS のエラーのモーダル（旧 modal_gpsD。題名と本文だけの画面）。範囲外の文言は旧 API の
   * modalSetting("gpsD") から開くときだけ使う（範囲外の知らせ自体はトースト）。
   * 旧と同じ文言: 範囲外は app.out_of_map / app.out_of_map_area、エラーは app.gps_error と
   * 種類ごとの app.user_gps_deny・app.gps_miss・app.gps_timeout（知らない種類は app.gps_error）。
   * 地図の準備前は出さない（旧も core-ready の後に購読していた）。
   */
  #showGpsModal(outOfMap: boolean, error?: string) {
    if (!this.#app || !this.#appReady) return;
    const el = this.#el;
    this.#gpsModalOutOfMap = outOfMap;
    this.#gpsModalError = error;
    this.#renderGpsModal();
    this.#closeMenu();
    this.#closeMarkerList();
    this.#closeMapInfo();
    this.#closeShare();
    this.#closeHelp();
    this.#closePoi();
    this.#openModal(el.gpsModal);
    this.#focusDialogClose(el.gpsClose);
  }

  /**
   * モーダルの題名と本文を、覚えている内容（範囲外か・エラーの種類）と今の言語で描く
   * （開いたまま lang を変えたら #applyLang がここを呼ぶ）。
   */
  #renderGpsModal() {
    const el = this.#el;
    const outOfMap = this.#gpsModalOutOfMap;
    el.gpsTitle.textContent = this.t(
      outOfMap ? "app.out_of_map" : "app.gps_error"
    );
    el.gpsMessage.textContent = outOfMap
      ? this.t("app.out_of_map_area")
      : this.t(GPS_ERROR_KEYS[this.#gpsModalError ?? ""] ?? "app.gps_error");
  }

  #closeGpsModal() {
    this.#closeModal(this.#el.gpsModal);
  }

  // ---- この地図について（設定ファイルの about。アプリを作った人が書く紹介の文章と案内のリンク）----

  /** 今の言語の中身。本文も使えるリンクも無ければ null（description だけのアプリも null）。 */
  #resolveAbout() {
    return resolveAbout(this.#readAppData(), { lang: this.currentLang });
  }

  /** 中身のあるアプリでだけ、地図の準備ができたらボタンを出す。 */
  #renderAboutButton() {
    const about = this.#appReady ? this.#resolveAbout() : null;
    this.#el.aboutButton.hidden = !about;
    if (about) this.#keepAboutImages();
    else if (!this.#el.about.hidden) this.#closeAbout();
  }

  /**
   * PWA のアプリでは、本文の画像を先に読んで Service Worker に残す（src/service-worker の img/・imgs/）。
   * 画像は開くまで読まれないので、こうしないと、圏外になってから初めて開いたときに画像が欠ける。
   * 初めて開いたページでは、Service Worker が受け持ち始めてから読む（その前に読むと残らない）。
   * 圏外で言語を替えても出るように、本文のすべての言語の画像を読む。読めなかった物は、次の機会に読み直す。
   */
  #keepAboutImages() {
    if (!this.#pwaStarted || this.#pwaNoWorker) return;
    const sw =
      typeof navigator === "undefined" ? undefined : navigator.serviceWorker;
    const data = this.#readAppData();
    if (!sw || !data) return;
    const body = (data.about as { body?: unknown } | undefined)?.body;
    const langs =
      body && typeof body === "object" ? Object.keys(body) : [this.currentLang];
    const wanted = new Set(
      langs
        .flatMap(lang => resolveAbout(data, { lang })?.body ?? [])
        .flatMap(block =>
          block.type === "list" ? block.items.flat() : block.children
        )
        .flatMap(part => (part.type === "image" ? [part.src] : []))
        .filter(src => !this.#aboutImagesKept.has(src))
    );
    if (wanted.size === 0) return;
    for (const src of wanted) this.#aboutImagesKept.add(src);
    const load = () => {
      for (const src of wanted) {
        const img = new Image();
        img.onerror = () => this.#aboutImagesKept.delete(src);
        img.src = src;
      }
    };
    if (sw.controller) load();
    else sw.addEventListener("controllerchange", load, { once: true });
  }

  #openAbout() {
    if (!this.#appReady || !this.#resolveAbout()) return;
    this.#keepAboutImages();
    this.#closeMenu();
    this.#closeMarkerList();
    this.#closeMapInfo();
    this.#closeShare();
    this.#closePoi();
    this.#renderAbout();
    this.#openModal(this.#el.about);
    this.#focusDialogClose(this.#el.aboutClose);
  }

  #closeAbout() {
    this.#closeModal(this.#el.about);
  }

  /**
   * 本文を今の言語で描く。読み方と HTML への直し方は @maplat/core の 1 つの実装（書き出しの静的な HTML と同じ）で、
   * 出てくる HTML は値をすべてエスケープしてある（書いた人の HTML は文字のまま・行き先は決まった形だけ）。
   */
  #renderAbout() {
    const about = this.#resolveAbout();
    const body = this.#el.aboutBody;
    body.scrollTop = 0;
    // ダイアログの見出し（h4）の下に、アプリの題を h5 で置く
    body.innerHTML = about ? renderAboutHtml(about, { titleLevel: 5 }) : "";
  }

  // ---- ヘルプ（旧 maplat_control.ts の Maplat ボタン・ui_init.ts の modal_help・html.help_*）----

  /** ヘルプを開く（旧: 地図の click_control の "help"。地図の準備後だけ）。 */
  #openHelp() {
    if (!this.#appReady) return;
    this.#closeMenu();
    this.#closeMarkerList();
    this.#closeMapInfo();
    this.#closeShare();
    this.#closePoi();
    this.#renderHelp();
    this.#openModal(this.#el.help);
    this.#focusDialogClose(this.#el.helpClose);
  }

  #closeHelp() {
    this.#closeModal(this.#el.help);
  }

  /**
   * ヘルプの本文（旧 ui_init.ts:1527-1549 の modal_help_content と同じ並び: はじめに → 地図の操作 →
   * 地図の変更 → 現在地 → スポット → その他）。文言は html.help_*（値は信頼できるが、DOM へ入れる前に
   * sanitizeHtml を通す）。旧は ${xxx.png} を pointer_images の URL に差し替えていたが、層 B は画像を
   * 持たないので、同じ位置にボタンの SVG（src/icons.ts）と共通の画像（既定のピン・GPS の点）を置く。
   * その他の行（共有・枠線・マーカーの非表示・マーカー一覧）は enable-* のときだけ出す
   * （旧 CSS の &.enable_share .share_help 等と同じ規則）。
   * 冒頭の説明の後には、旧の fullscreen.png の位置に全体の図（#helpFigure）をその場で組む。
   */
  #renderHelp() {
    const body = this.#el.helpBody;
    body.replaceChildren();
    // 長い説明（HELP_FOLD_CHARS 文字を超える段落）は、3 行に畳み、「続きを読む」で開く
    const section = (tag: "p" | "h4", key: string) => {
      const node = document.createElement(tag);
      if (tag === "p") node.className = "help-text";
      this.#appendHelpHtml(node, this.t(key));
      body.appendChild(node);
      if (
        tag === "p" &&
        key !== "html.help_using_maplat" &&
        (node.textContent ?? "").length > HELP_FOLD_CHARS
      )
        this.#foldHelpText(node);
      return node;
    };
    section("p", "html.help_using_maplat");
    body.appendChild(this.#helpFigure());
    // 先頭の方に、よく使う 2 つの使い方（出ている機能だけ）
    if (this.#searchEnabled() && this.#appReady) {
      section("h4", "html.help_find_title");
      section(
        "p",
        this.#search.searchesRoutes
          ? "html.help_find_route"
          : this.#search.searchesPlaces
            ? "html.help_find_places"
            : "html.help_find_markers"
      );
    }
    if (!this.#el.memoButton.hidden) {
      section("h4", "html.help_note_title");
      section("p", "html.help_note_content");
    }
    section("h4", "html.help_operation_title");
    section("p", "html.help_operation_content");
    section("h4", "html.help_selection_title");
    section("p", "html.help_selection_content");
    section("h4", "html.help_gps_title");
    section("p", "html.help_gps_content");
    section("h4", "html.help_poi_title");
    section("p", "html.help_poi_content");
    // 層 A に文字のレイヤーの口があり、設定ファイルに表記レイヤーがあるときだけ（一覧の説明は、一覧のボタンも
    // 出ているときだけ）
    if (this.#annotation.active) {
      section("p", "html.help_poi_annotation");
      if (!this.#el.markerListButton.hidden)
        section("p", "html.help_poi_annotation_list");
    }
    section("h4", "html.help_etc_title");
    const list = document.createElement("ul");
    list.className = "help-list";
    const item = (key: string) => {
      const li = document.createElement("li");
      this.#appendHelpHtml(li, this.t(key));
      list.appendChild(li);
    };
    item("html.help_etc_attr");
    // 地図情報の画面にタイルのキャッシュの欄が出るときだけ、地図情報の行に 1 文足す
    const app = this.#app;
    if (app && this.#appReady && this.#cacheAvailable(app)) {
      const li = list.lastElementChild as HTMLElement;
      li.appendChild(document.createElement("br"));
      this.#appendHelpHtml(li, this.t("html.help_etc_attr_cache"));
    }
    item("html.help_etc_help");
    if (this.#parseOwnAttribute(ATTR_ENABLE_SHARE) === true)
      item("html.help_share_help");
    if (!this.#el.aboutButton.hidden) item("html.help_etc_about");
    if (this.#parseOwnAttribute(ATTR_ENABLE_BORDER) === true)
      item("html.help_etc_border");
    if (this.#parseOwnAttribute(ATTR_ENABLE_HIDE_MARKER) === true)
      item("html.help_etc_hide_marker");
    if (this.#parseOwnAttribute(ATTR_ENABLE_MARKER_LIST) === true)
      item("html.help_etc_marker_list");
    if (this.#searchEnabled())
      item(
        this.#search.searchesRoutes
          ? "html.help_etc_search_route"
          : this.#search.searchesPlaces
            ? "html.help_etc_search"
            : "html.help_etc_search_markers"
      );
    if (!this.#el.memoButton.hidden) item("html.help_etc_memo");
    // 透過度のスライダーは、重ね表示でないとき（overlay="false"）は出ないので、説明も出さない
    if (!this.#el.slider.hidden) item("html.help_etc_slider");
    body.appendChild(list);
    // 旧と同じ末尾のクレジット（href は固定値。DOM で組む）
    const footer = document.createElement("p");
    footer.className = "help-footer";
    const link = document.createElement("a");
    link.href = "https://www.maplat.jp/";
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.textContent = "Maplat";
    footer.append(
      link,
      document.createTextNode(" © 2015- Kohei Otsuka, Code for History")
    );
    body.appendChild(footer);
  }

  /** 長い段落を畳み、続きを開く・たたむボタンを直後に置く（本文は消さず、見た目だけ畳む）。 */
  #foldHelpText(node: HTMLElement) {
    node.classList.add("help-fold");
    const button = document.createElement("button");
    button.type = "button";
    button.className = "help-more";
    button.setAttribute("part", "help-more");
    button.setAttribute("aria-expanded", "false");
    button.textContent = this.t("html.help_more");
    button.addEventListener("click", () => {
      const open = node.classList.toggle("help-fold-open");
      button.setAttribute("aria-expanded", open ? "true" : "false");
      button.textContent = this.t(open ? "html.help_less" : "html.help_more");
    });
    node.after(button);
  }

  /**
   * 全体の図の背景: 子（slot="map"）の地図の canvas（2D）を、画面に見えている位置と不透明度のまま
   * 1 枚の canvas に重ねて写す（背景の地図と重ねる地図の 2 つの層を含む）。縦長への切り出しは CSS の
   * object-fit: cover。画素は読み出さず写して見せるだけなので、タイルのサーバーが CORS を返さなくても描ける。
   * 写せる canvas が無いときは null。
   */
  #helpMapSnapshot(): HTMLCanvasElement | null {
    const host = this.#app as unknown as HTMLElement | null;
    if (!host || typeof host.querySelectorAll !== "function") return null;
    const box = host.getBoundingClientRect();
    if (!(box.width > 0 && box.height > 0)) return null;
    const layers = [...host.querySelectorAll("canvas")].filter(c => {
      const r = c.getBoundingClientRect();
      if (!(r.width > 0 && r.height > 0) || !(c.width > 0 && c.height > 0))
        return false;
      try {
        return c.getContext("2d") !== null;
      } catch {
        return false;
      }
    });
    if (layers.length === 0) return null;
    // 地図の表示の大きさの 2 倍で写し、長い辺は 1440px まで（図は 168px 幅なので、高い画素密度の画面でも足りる）
    const scale = Math.min(1, 720 / Math.max(box.width, box.height)) * 2;
    const out = document.createElement("canvas");
    out.width = Math.round(box.width * scale);
    out.height = Math.round(box.height * scale);
    const ctx = out.getContext("2d");
    if (!ctx) return null;
    for (const layer of layers) {
      let alpha = 1;
      for (
        let el: Element | null = layer;
        el && el !== host.parentElement;
        el = el.parentElement
      ) {
        const style = getComputedStyle(el);
        if (style.visibility === "hidden" || style.display === "none")
          alpha = 0;
        const opacity = parseFloat(style.opacity);
        if (Number.isFinite(opacity)) alpha *= opacity;
      }
      if (alpha <= 0) continue;
      const r = layer.getBoundingClientRect();
      ctx.globalAlpha = alpha;
      try {
        ctx.drawImage(
          layer,
          (r.left - box.left) * scale,
          (r.top - box.top) * scale,
          r.width * scale,
          r.height * scale
        );
      } catch {
        return null;
      }
    }
    out.setAttribute("aria-hidden", "true");
    return out;
  }

  /**
   * ヘルプの冒頭に出す「全体の図」。旧 UI の fullscreen.png（iPhone の枠の中の画面）と同じ位置に、
   * その場で組む。スマホの枠の中に今の地図を写し（写せないときは先頭の古地図のサムネイル）、
   * タッチ端末の配置（ズーム無し・左上に GPS とホーム・右上にコンパス・左下にヘルプと共有・右下の列・
   * 下に 2 本の地図スライダーと透過度・上に題名）を小さな部品で並べる。出すボタンは、実物で今
   * 出ているものだけ。図は読み上げない（説明は既存の html.help_* の文が担う）。
   */
  #helpFigure(): HTMLElement {
    const figure = document.createElement("div");
    figure.className = "help-figure";
    figure.setAttribute("aria-hidden", "true");

    const phone = document.createElement("div");
    phone.className = "help-phone";
    const screen = document.createElement("div");
    screen.className = "help-phone-screen";
    phone.appendChild(screen);

    // 背景は今の地図を写す。写せないとき（地図がまだ描かれていない・2D の canvas が無い）は
    // 先頭の古地図のサムネイル（小さい画像なので引き伸ばすとぼやける）
    const snapshot = this.#helpMapSnapshot();
    const thumbnail = snapshot ? undefined : this.#helpOldMapThumbnail();
    if (snapshot) {
      snapshot.className = "help-phone-map";
      screen.appendChild(snapshot);
    } else if (thumbnail) {
      const map = document.createElement("img");
      map.className = "help-phone-map";
      map.alt = "";
      map.src = thumbnail;
      screen.appendChild(map);
    }

    const ui = document.createElement("div");
    ui.className = "help-phone-ui";
    screen.appendChild(ui);

    const title = document.createElement("span");
    title.className = "help-phone-title";
    ui.appendChild(title);

    const topLeft = this.#helpFigureStack("help-phone-stack-top-left");
    topLeft.appendChild(this.#helpFigureButton("gps", "location-crosshairs"));
    topLeft.appendChild(this.#helpFigureButton("home", "house"));
    this.#helpFigureVisible(
      topLeft,
      "search",
      "magnifying-glass",
      !this.#el.searchButton.hidden
    );
    ui.appendChild(topLeft);

    const topRight = this.#helpFigureStack("help-phone-stack-top-right");
    topRight.appendChild(this.#helpFigureButton("compass", "compass"));
    ui.appendChild(topRight);

    // 右列は実物と同じく下から 地図情報・枠線・マーカーの非表示・マーカー一覧
    const bottomRight = this.#helpFigureStack("help-phone-stack-bottom-right");
    this.#helpFigureVisible(bottomRight, "info", "circle-info", true);
    this.#helpFigureVisible(
      bottomRight,
      "border",
      "layer-group",
      !this.#el.borderButton.hidden
    );
    this.#helpFigureVisible(
      bottomRight,
      "hide-marker",
      "map-pin",
      !this.#el.hideMarkerButton.hidden
    );
    this.#helpFigureVisible(
      bottomRight,
      "marker-list",
      "list",
      !this.#el.markerListButton.hidden
    );
    this.#helpFigureVisible(
      bottomRight,
      "memo",
      "note-sticky",
      !this.#el.memoButton.hidden
    );
    ui.appendChild(bottomRight);

    // 左下は実物と同じく下から ヘルプ・共有・この地図について
    const bottomLeft = this.#helpFigureStack("help-phone-stack-bottom-left");
    bottomLeft.appendChild(this.#helpFigureButton("help", "circle-question"));
    this.#helpFigureVisible(
      bottomLeft,
      "share",
      "share-from-square",
      !this.#el.shareButton.hidden
    );
    this.#helpFigureVisible(
      bottomLeft,
      "about",
      "book-open",
      !this.#el.aboutButton.hidden
    );
    ui.appendChild(bottomLeft);

    ui.appendChild(this.#helpFigureMapSlider("base"));
    ui.appendChild(this.#helpFigureMapSlider("overlay"));

    const transparency = document.createElement("div");
    transparency.className = "help-phone-transparency";
    const slider = this.#helpImage("slider");
    if (slider) transparency.appendChild(slider);
    ui.appendChild(transparency);

    figure.appendChild(phone);
    return figure;
  }

  /** 図の中のボタンの列（見た目は本文の中の印（.help-icon）の小さなボタンを使い回す）。 */
  #helpFigureStack(className: string): HTMLElement {
    const stack = document.createElement("div");
    stack.className = `help-phone-stack ${className}`;
    return stack;
  }

  /** 図の中の 1 つのボタン。実物のボタンと同じ背景・白いアイコン・角の丸み 2px。 */
  #helpFigureButton(control: string, icon: string): HTMLElement {
    const span = document.createElement("span");
    span.className = "help-icon";
    span.dataset.control = control;
    span.setAttribute("aria-hidden", "true");
    span.innerHTML = getIcon(icon);
    return span;
  }

  /** 図の列へ、実際に出ているボタンだけを足す（実物のボタンの hidden に従う。属性・層 A の機能・POI の有無で出し分けている）。 */
  #helpFigureVisible(
    stack: HTMLElement,
    control: string,
    icon: string,
    show: boolean
  ) {
    if (!show) return;
    stack.appendChild(this.#helpFigureButton(control, icon));
  }

  /** 図の中の地図の切り替えスライダー（サムネイル付きのカードを簡略化したもの）。 */
  #helpFigureMapSlider(kind: "base" | "overlay"): HTMLElement {
    const card = document.createElement("div");
    card.className = "help-phone-map-slider";
    card.dataset.kind = kind;
    const item = this.#maps.find(map =>
      kind === "base" ? map.isBasemap : map.isOldMap
    );
    const thumbnail = safeImageUrl(item?.thumbnail);
    if (thumbnail) {
      const img = document.createElement("img");
      img.className = "help-phone-card-thumb";
      img.alt = "";
      img.src = thumbnail;
      card.appendChild(img);
    }
    const label = document.createElement("span");
    label.className = "help-phone-card-label";
    card.appendChild(label);
    return card;
  }

  /** 今の地図の一覧の先頭の古地図のサムネイル（旧 UI の overlay の絵と同じ選び方）。 */
  #helpOldMapThumbnail(): string | undefined {
    return safeImageUrl(this.#maps.find(m => m.isOldMap)?.thumbnail);
  }

  /**
   * ヘルプの 1 つの文言を、${xxx.png} の位置に画像・アイコンを挟みながら入れる。
   * 旧 UI の言語ファイルは `<img src='${xxx.png}'>` の形で書いてある（旧の translateDom が
   * ${xxx.png} を画像の URL に差し替えていた）。層 B は同じ位置にアイコンを置くので、
   * 囲みの <img> ごと置き換える。内蔵の辞書の裸の ${xxx.png} も同じように扱う。
   */
  #appendHelpHtml(parent: HTMLElement, text: string) {
    const source = String(text ?? "");
    const pattern =
      /<img\s+src=(['"])\$\{([a-z_]+)\.png\}\1\s*>|\$\{([a-z_]+)\.png\}/gi;
    let last = 0;
    let match: RegExpExecArray | null;
    while ((match = pattern.exec(source))) {
      this.#appendSanitized(parent, source.slice(last, match.index));
      const node = this.#helpImage(match[2] ?? match[3]);
      if (node) parent.appendChild(node);
      last = match.index + match[0].length;
    }
    this.#appendSanitized(parent, source.slice(last));
  }

  /** HTML の断片を sanitizeHtml に通して入れる（許可リストの外は落ちる）。 */
  #appendSanitized(parent: HTMLElement, html: string) {
    if (!html) return;
    const holder = document.createElement("template");
    holder.innerHTML = sanitizeHtml(html);
    parent.appendChild(holder.content);
  }

  /** 旧 pointer_images の ${xxx.png} に当たるもの。用意できない名前は何も置かない。 */
  #helpImage(name: string): Element | null {
    switch (name) {
      case "plus":
      case "minus": {
        const span = document.createElement("span");
        span.className = "help-key";
        span.setAttribute("aria-hidden", "true");
        span.textContent = name === "plus" ? "+" : "−";
        return span;
      }
      case "slider": {
        const span = document.createElement("span");
        span.className = "help-slider";
        span.setAttribute("aria-hidden", "true");
        return span;
      }
      case "defaultpin":
      case "bluedot": {
        const src = name === "defaultpin" ? assets.defaultpin : assets.bluedot;
        const img = document.createElement("img");
        img.className = "help-img";
        img.alt = "";
        img.src = src;
        return img;
      }
      case "overlay": {
        // 旧はスライダーのサムネイルの絵。今の地図の一覧の先頭の古地図の画像を使う
        const src = this.#helpOldMapThumbnail();
        if (src === undefined) return null;
        const img = document.createElement("img");
        img.className = "help-img";
        img.alt = "";
        img.src = src;
        return img;
      }
      default:
        break;
    }
    const icon = HELP_ICONS[name];
    if (!icon) return null;
    const span = document.createElement("span");
    span.className = "help-icon";
    span.setAttribute("aria-hidden", "true");
    span.innerHTML = getIcon(icon);
    return span;
  }

  // ---- 地図情報・ライセンス・タイルキャッシュ
  //      （旧 maplat_control.ts の Copyright・ui_init.ts の modal_map の処理・ui_utils.ts の renderLicenseCell）----

  /** 地図情報のボタンは地図の準備ができたら出す（旧は操作ボタンに常に並べていた）。 */
  #renderInfoButton() {
    this.#el.infoButton.hidden = !this.#appReady;
  }

  #openMapInfo() {
    if (!this.#appReady) return;
    this.#closeMenu();
    this.#closeMarkerList();
    this.#closeShare();
    this.#closePoi();
    this.#renderMapInfo();
    this.#openModal(this.#el.info);
    this.#focusDialogClose(this.#el.infoClose);
  }

  #closeMapInfo() {
    this.#closeModal(this.#el.info);
    // 開いている間に始まった統計の読み取り・描画を捨てる（一括取得は止めない・捨てない）
    this.#cacheGeneration++;
    this.#cacheStats = undefined;
    if (this.#cacheFrame) {
      cancelAnimationFrame(this.#cacheFrame);
      this.#cacheFrame = 0;
    }
  }

  /**
   * 地図情報の中身（題名・メタデータ・ライセンス・キャッシュ）を作り直す（旧 ui_init.ts の copyright の処理）。
   * 値は設定ファイル由来の信頼できないもの: HTML は sanitizeHtml を通し、ライセンスの注意書きは textContent。
   * 題名は旧と同じく多言語から今の言語を選ぶ。
   * 表示中の現代の地図（ベースマップ・重ね地図・背面の地図）の帰属表記は、地図ごとに見出しを付けて 1 行に
   * まとめる（#appendDisplayedAttributions）。提供元の申告だけが変わったときはこの作り直しをせず、
   * 帰属表記のセルだけを更新する（#updateAttributionsCell。フォーカスと他の行を保つ）。
   */
  #renderMapInfo() {
    const app = this.#app;
    if (!app || !this.#appReady) return;
    const el = this.#el;
    const mapID = app.currentMapId ?? this.#currentMapId ?? undefined;
    let meta: MapMeta | undefined;
    if (mapID) {
      try {
        meta = app.getMapMeta(mapID) ?? undefined;
      } catch {
        meta = undefined;
      }
    }
    const current = meta ?? this.#currentMeta ?? undefined;
    const values = current as Record<string, unknown> | undefined;
    const item = this.#maps.find(
      m => m.mapID === (mapID ?? (current?.mapID as string | undefined))
    );
    // 旧は source の isWmts() で分けた（古地図＝Maplat の地図、それ以外＝WMTS のベースマップ）
    const isWmts = item ? !item.isOldMap : true;
    el.infoTitle.textContent =
      this.translateText(
        (current?.title || current?.officialTitle || current?.label) as
          Localized | undefined
      ) || (typeof current?.mapID === "string" ? current.mapID : "");
    el.infoMeta.replaceChildren();
    // 表示中の現代の地図。前面の地図がこの中にあれば、その attr は帰属表記の行に出す（同じ文字を二度出さない）
    const displayed = this.#displayedModernMapIds(app, mapID);
    const frontInDisplayed = !!mapID && displayed.includes(mapID);
    for (const key of META_KEYS) {
      if (key === "title" || key === "officialTitle") continue;
      if (key === "attr" && frontInDisplayed) continue;
      // 注意書きはライセンスのセルの中で出す（独立の行にはしない）
      if (key === "licenseNote" || key === "dataLicenseNote") continue;
      const raw = values?.[key];
      if (key === "license" || key === "dataLicense") {
        // 空のときの既定値は地図の種類で決まる（旧 resolveLicenseFallback）
        const license = licenseFallback(
          key,
          typeof raw === "string" ? raw : undefined,
          isWmts
        );
        const noteKey = key === "license" ? "licenseNote" : "dataLicenseNote";
        const note =
          this.translateText(values?.[noteKey] as Localized | undefined) || "";
        this.#appendMetaRow(key, this.#licenseCell(license, note));
        continue;
      }
      const text = this.translateText(raw as Localized | undefined);
      if (!text) continue;
      const dd = document.createElement("dd");
      setSanitizedHtml(dd, sanitizeAuthorHtml(text));
      this.#appendMetaRow(key, dd);
    }
    this.#appendDisplayedAttributions(app, displayed);
    this.#appendIiifMetadata(current?.iiif);
    void this.#refreshCache();
  }

  /**
   * 表示中の現代の地図の mapID（重ね地図 → ベースマップの順。地図の右下の出典の箱の上から下と同じ）。
   *   - 前面が古地図: 背面のベースマップ（層 A の状態の backgroundID。背面が無ければ無し）。
   *   - 前面が重ね地図: その地図と、下のベースマップ（backgroundID）。
   *   - 前面がベースマップ: その地図。
   * 地図の一覧に無い mapID は外す。
   */
  #displayedModernMapIds(
    app: MaplatAppElement,
    frontId: string | undefined
  ): string[] {
    const front = frontId
      ? this.#maps.find(m => m.mapID === frontId)
      : undefined;
    if (!front) return [];
    let backgroundId: unknown;
    try {
      backgroundId = (app.state as { backgroundID?: unknown } | undefined)
        ?.backgroundID;
    } catch {
      backgroundId = undefined;
    }
    const background =
      typeof backgroundId === "string" && backgroundId !== front.mapID
        ? this.#maps.find(m => m.mapID === backgroundId && !m.isOldMap)
        : undefined;
    if (front.isOldMap) return background ? [background.mapID] : [];
    if (front.isOverlay)
      return background ? [front.mapID, background.mapID] : [front.mapID];
    return [front.mapID];
  }

  /**
   * 層 A の実装が出す、地図ごとの提供元の申告（Core の `<maplat-app>` の providerAttributions。
   * Google の Map Tiles API の著作権・TileJSON の attribution など）。口の無い実装・形の違う値は空。
   */
  #providerAttributions(app: MaplatAppElement): Map<string, string[]> {
    const result = new Map<string, string[]>();
    let raw: unknown;
    try {
      raw = (app as unknown as { providerAttributions?: unknown })
        .providerAttributions;
    } catch {
      raw = undefined;
    }
    if (!Array.isArray(raw)) return result;
    for (const entry of raw as unknown[]) {
      if (!entry || typeof entry !== "object") continue;
      const { mapID, attributions } = entry as {
        mapID?: unknown;
        attributions?: unknown;
      };
      if (typeof mapID !== "string" || !Array.isArray(attributions)) continue;
      const texts = attributions.filter(
        (text): text is string => typeof text === "string"
      );
      result.set(mapID, [...(result.get(mapID) ?? []), ...texts]);
    }
    return result;
  }

  /**
   * 表示中の現代の地図の帰属表記の行（項目名 html.attributions）。地図ごとに見出し（地図の題名）と本文を並べる。
   * 本文に出すのは、地図の定義の attr（今までの「地図画像帰属」と同じく sanitizeHtml）と、提供元の申告
   * （狭い許可表 sanitizeIiifHtml で洗い直す）の 2 つだけ。表示される文字とリンク（a[href]）の URL の並びが
   * 同じものは 1 回だけ出す（同じ文でも href が違えば別の出典なので落とさない。リンクの無いものは今までどおり
   * 文字だけで比べる）。どちらも無い地図は見出しごと出さず、出す地図が無ければ行ごと出さない
   * （値の無い項目の行を出さない、地図情報の他の行と同じ規則。「記載なし」のような文言で補わない）。
   */
  #appendDisplayedAttributions(app: MaplatAppElement, mapIds: string[]) {
    const content = this.#buildAttributionsContent(app, mapIds);
    if (content) this.#appendMetaRow("attributions", content);
  }

  /** 帰属表記の行の中身（地図ごとの組の並び）。出す物が無ければ null。 */
  #buildAttributionsContent(
    app: MaplatAppElement,
    mapIds: string[]
  ): DocumentFragment | null {
    const provided =
      mapIds.length > 0 ? this.#providerAttributions(app) : new Map();
    const content = document.createDocumentFragment();
    for (const mapID of mapIds) {
      let meta: MapMeta | undefined;
      try {
        meta = app.getMapMeta(mapID) ?? undefined;
      } catch {
        meta = undefined;
      }
      // 入るのはサニタイザを通った値だけ（型で縛る。素の文字列は push できない）
      const htmls: SanitizedHtml[] = [];
      const configured = this.translateText(meta?.attr);
      if (configured && configured.trim())
        htmls.push(sanitizeAuthorHtml(configured));
      for (const text of provided.get(mapID) ?? [])
        htmls.push(sanitizeProviderHtml(text));
      const items: HTMLElement[] = [];
      const seen = new Set<string>();
      for (const html of htmls) {
        const item = document.createElement("div");
        item.className = "attribution-item";
        setSanitizedHtml(item, html);
        const hrefs = Array.from(
          item.querySelectorAll("a[href]"),
          a => a.getAttribute("href") ?? ""
        );
        const text = normalizedText(item.textContent) || html.trim();
        const key =
          hrefs.length > 0 ? `${text}\u0000${hrefs.join("\u0000")}` : text;
        if (!key || seen.has(key)) continue;
        seen.add(key);
        items.push(item);
      }
      if (items.length === 0) continue;
      const section = document.createElement("section");
      section.className = "attribution-map";
      section.dataset.mapId = mapID;
      const heading = document.createElement("h4");
      heading.textContent =
        this.translateText(
          (meta?.title || meta?.officialTitle || meta?.label) as
            Localized | undefined
        ) || mapID;
      section.append(heading, ...items);
      content.appendChild(section);
    }
    // 検索・経路の提供元の結果を出している間は、その帰属表記も全文を出す（見出しつき。無ければ見出しごと出さない）
    const location = this.#locationAttributions
      .map(text => {
        const item = document.createElement("div");
        item.className = "attribution-item";
        setSanitizedHtml(item, sanitizeProviderHtml(text));
        return item;
      })
      .filter(item => normalizedText(item.textContent) !== "");
    if (location.length > 0) {
      const section = document.createElement("section");
      section.className = "attribution-map attribution-location";
      const heading = document.createElement("h4");
      heading.textContent = this.t("html.attr_location");
      section.append(heading, ...location);
      content.appendChild(section);
    }
    return content.hasChildNodes() ? content : null;
  }

  /**
   * 提供元の申告の更新（attributionChanged）だけを、開いている地図情報の帰属表記のセルに反映する。
   * 行ごとの作り直し（#renderMapInfo）をしないので、他の行とフォーカスが壊れない。中身が変わらなければ
   * DOM を差し替えない。差し替えたときは、フォーカスのあったリンクに相当する所へ戻し、相当する所が
   * 無ければモーダルの中に留める（フォーカスを外に出さない）。
   */
  #updateAttributionsCell() {
    const app = this.#app;
    if (!app || !this.#appReady || this.#el.info.hidden) return;
    const mapID = app.currentMapId ?? this.#currentMapId ?? undefined;
    const displayed = this.#displayedModernMapIds(app, mapID);
    const content = this.#buildAttributionsContent(app, displayed);
    const cell = this.#el.infoMeta.querySelector<HTMLElement>(
      'dd[part~="map-meta-attributions"]'
    );
    if (!content) {
      // 出す物が無くなったら行（dt と dd）ごと外す（元から無ければ何もしない）
      if (!cell) return;
      const focus = this.#captureAttributionFocus(cell);
      const dt = cell.previousElementSibling;
      if (dt?.tagName === "DT") dt.remove();
      cell.remove();
      this.#restoreAttributionFocus(focus, null);
      return;
    }
    if (cell) {
      // 中身が変わらなければ DOM を差し替えない（フォーカスもそのまま保つ）
      if (cell.innerHTML === nodeHtml(content)) return;
      const focus = this.#captureAttributionFocus(cell);
      cell.replaceChildren(content);
      this.#restoreAttributionFocus(focus, cell);
      return;
    }
    // 行が無いときは、メタデータの行の後（IIIF の書誌の行の前）に作る
    const iiif = this.#el.infoMeta.querySelector('dd[part~="map-meta-iiif"]');
    this.#appendMetaRow(
      "attributions",
      content,
      iiif?.previousElementSibling ?? null
    );
  }

  /**
   * 帰属表記のセルの中でフォーカスのある要素の、差し替え後の当たり（地図の mapID・リンクの URL・本文の文字）。
   * フォーカスがセルの外にあれば null（触らなくてよい）。
   */
  #captureAttributionFocus(
    cell: HTMLElement
  ): { mapID?: string; href: string | null; text: string } | null {
    const active = (this.#root.activeElement ??
      document.activeElement) as HTMLElement | null;
    if (!active || !cell.contains(active)) return null;
    const section = active.closest(
      "section.attribution-map"
    ) as HTMLElement | null;
    const item = active.closest(".attribution-item") as HTMLElement | null;
    const anchor = active.closest("a[href]") as HTMLAnchorElement | null;
    return {
      mapID: section?.dataset.mapId,
      href: anchor?.getAttribute("href") ?? null,
      text: normalizedText(item?.textContent ?? active.textContent)
    };
  }

  /**
   * 差し替えの後のフォーカスの戻し先: まず同じ URL のリンク、次に同じ本文のリンクを、同じ地図の組の中で探す。
   * どちらも無ければモーダルの中に留める（閉じるボタンへ）。セルごと外したときは cell に null を渡す。
   */
  #restoreAttributionFocus(
    focus: { mapID?: string; href: string | null; text: string } | null,
    cell: HTMLElement | null
  ) {
    if (!focus) return;
    let target: HTMLAnchorElement | null = null;
    if (cell) {
      const scope = focus.mapID
        ? (Array.from(cell.querySelectorAll("section.attribution-map")).find(
            section => (section as HTMLElement).dataset.mapId === focus.mapID
          ) as HTMLElement | undefined)
        : undefined;
      const links = Array.from(
        (scope ?? cell).querySelectorAll<HTMLAnchorElement>("a[href]")
      );
      target =
        (focus.href !== null
          ? links.find(link => link.getAttribute("href") === focus.href)
          : undefined) ??
        links.find(
          link =>
            normalizedText(
              link.closest(".attribution-item")?.textContent ?? link.textContent
            ) === focus.text
        ) ??
        null;
    }
    if (target) {
      target.focus({ preventScroll: true });
      return;
    }
    // 相当する所が無ければモーダルの中に留める（フォーカスを外に出さない）
    this.#focusDialogClose(this.#el.infoClose);
  }

  /** メタデータの 1 行（dt が項目名・dd が値。項目名は旧と同じく html.<キー> の文言）。before を渡すとその行の前に作る。 */
  #appendMetaRow(key: string, content: Node, before?: Node | null) {
    const dt = document.createElement("dt");
    dt.textContent = this.t(`html.${key}`);
    const dd = document.createElement("dd");
    dd.setAttribute("part", `map-meta-${key}`);
    dd.appendChild(content);
    if (before) {
      this.#el.infoMeta.insertBefore(dt, before);
      this.#el.infoMeta.insertBefore(dd, before);
    } else {
      this.#el.infoMeta.append(dt, dd);
    }
  }

  /**
   * IIIF の書誌の表（地図情報の最後の行）。地図データに写した書誌があり、アプリの設定で表を出す（display が
   * "all"）ときだけ足す。書誌は地図データに写した値だけを使い、Manifest は取りに行かない。
   * 項目名は文字のまま、値は Core の IIIF 向けのサニタイズを通して入れる。
   */
  #appendIiifMetadata(iiif: MapMetaIiif | undefined) {
    if (!iiif || iiif.display !== "all") return;
    // 写す元（from）で群に分ける。manifest・canvas のどちらでもない要素は出さない（地図データは信頼できない入力）
    const groups: Record<"manifest" | "canvas", IiifMetadataEntries> = {
      manifest: [],
      canvas: []
    };
    for (const entry of Array.isArray(iiif.metadata) ? iiif.metadata : []) {
      if (!entry) continue;
      const { from } = entry;
      if (from === "manifest" || from === "canvas") groups[from].push(entry);
    }
    if (groups.manifest.length + groups.canvas.length === 0) return;
    const content = document.createDocumentFragment();
    this.#appendIiifRows(content, "manifest", groups.manifest);
    this.#appendIiifRows(content, "canvas", groups.canvas);
    if (typeof iiif.copiedAt === "string" && iiif.copiedAt) {
      const copiedAt = document.createElement("p");
      copiedAt.setAttribute("part", "iiif-copied-at");
      copiedAt.textContent = `${this.t("html.iiif_copied_at")} ${iiif.copiedAt}`;
      content.appendChild(copiedAt);
    }
    // Manifest へのリンクは http(s) の絶対 URL のときだけ作る
    const href = safeWebUrl(iiif.manifest);
    if (href && /^https?:\/\//i.test(href)) {
      const link = document.createElement("a");
      link.setAttribute("part", "iiif-manifest-link");
      link.href = href;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      link.textContent = this.t("html.iiif_manifest_link");
      content.appendChild(link);
    }
    this.#appendMetaRow("iiif", content);
  }

  /** 書誌の表の 1 群（Manifest か canvas）。空の群は見出しごと出さない。 */
  #appendIiifRows(
    parent: DocumentFragment,
    from: "manifest" | "canvas",
    entries: IiifMetadataEntries
  ) {
    if (entries.length === 0) return;
    const heading = document.createElement("h4");
    heading.textContent = this.t(`html.iiif_${from}`);
    const table = document.createElement("table");
    table.setAttribute("part", `iiif-${from}`);
    const tbody = document.createElement("tbody");
    for (const entry of entries) {
      const row = document.createElement("tr");
      const th = document.createElement("th");
      th.scope = "row";
      th.textContent = this.translateText(entry.label) || "";
      const td = document.createElement("td");
      td.innerHTML = sanitizeIiifHtml(this.translateText(entry.value) || "");
      row.append(th, td);
      tbody.appendChild(row);
    }
    table.appendChild(tbody);
    parent.append(heading, table);
  }

  /**
   * ライセンスのセル（旧 ui_utils.renderLicenseCell と同じ規則: アイコンがあれば出し、注意書きがあれば
   * その下に文章で出す。アイコンを持たない語彙 "Custom" は文章だけ）。アイコンの URL は PNG を import した
   * 表（license_images）から引き、表にない語彙は画像を出さずに文言だけを出す（相対 URL を取りに行かない）。
   */
  #licenseCell(license: string, note: string): DocumentFragment {
    const fragment = document.createDocumentFragment();
    const icon = licenseIconUrl(license);
    if (icon !== undefined) {
      const img = document.createElement("img");
      img.className = "license";
      img.alt = license;
      img.src = icon;
      fragment.appendChild(img);
    } else if (license && license !== LICENSE_WITHOUT_ICON) {
      const span = document.createElement("span");
      span.className = "license-text";
      span.textContent = license;
      fragment.appendChild(span);
    }
    if (note) {
      const div = document.createElement("div");
      div.className = "license_note";
      div.textContent = note;
      fragment.appendChild(div);
    }
    return fragment;
  }

  /** 今の地図のキャッシュを扱えるか（supports("tile-cache")・enable-cache・地図の cacheEnable の 3 つ）。 */
  #cacheAvailable(app: MaplatAppElement): boolean {
    if (!this.#supports("tile-cache")) return false;
    if (app.enableCache !== true) return false;
    try {
      return app.getMapCacheEnable(app.currentMapId ?? undefined) === true;
    } catch {
      return false;
    }
  }

  /**
   * 一括取得の表示を「取得中」にするか。取得中の地図が今の地図と同じときだけ取得中の表示にする
   * （地図を替えたら、裏で続いている取得は今の地図の欄に出さない）。
   */
  #isCacheFetchingCurrent(): boolean {
    if (!this.#cacheFetching) return false;
    return this.#cacheFetchingMapId === (this.#app?.currentMapId ?? null);
  }

  /**
   * キャッシュの欄の出し入れと統計の読み直し（地図情報を開いたとき・地図を切り替えたとき）。
   * 統計の読み取りだけを `#cacheGeneration` で捨てる（一括取得の印 `#cacheFetchToken` とは別）。
   * 読んだ後も、地図情報を開いている間は読み直す（Weiwudi の移行中は 0 や途中の値で返る。移行の順番が
   * 後ろの地図は、前の地図を移している間ずっと同じ値のまま）。
   * - 間隔は `CACHE_STATS_RETRY_MS` から始め、値が変わらなければ `CACHE_STATS_BACKOFF` 倍に広げる
   *   （上限 `CACHE_STATS_RETRY_MAX_MS`）。値が変わったら最初の間隔に戻す。
   * - 全部そろった（count が total に届いた）とき、待った時間の合計が `CACHE_STATS_TOTAL_MS` に届いたとき、
   *   閉じた・地図を替えた・UI を外した・一括取得を始めたときにやめる。
   * 同じ値が続いても止めない: 前の地図を移す 1 バッチが長い端末でも、開いている地図の番が来るまで読み続ける。
   */
  async #refreshCache() {
    const app = this.#app;
    const token = ++this.#cacheGeneration;
    const section = this.#el.cacheSection;
    if (!app || !this.#appReady || !this.#cacheAvailable(app)) {
      section.hidden = true;
      this.#cacheStats = undefined;
      return;
    }
    section.hidden = false;
    this.#el.cacheHeading.textContent = this.t("html.cache_handle");
    const read = async (): Promise<TileCacheStats> => {
      try {
        return (
          (await app.getMapTileCacheStatsAsync(
            app.currentMapId ?? undefined
          )) ?? {}
        );
      } catch (err) {
        console.warn(
          `<${MAPLAT_UI_TAG}>: getMapTileCacheStatsAsync failed`,
          err
        );
        return {};
      }
    };
    let stats = await read();
    if (token !== this.#cacheGeneration) return;
    this.#cacheStats = stats;
    this.#renderCache();
    let key = cacheStatsKey(stats);
    let delay = CACHE_STATS_RETRY_MS;
    let waited = 0;
    while (!cacheStatsComplete(stats)) {
      if (waited + delay > CACHE_STATS_TOTAL_MS) return;
      await new Promise<void>(resolve => setTimeout(resolve, delay));
      waited += delay;
      // 閉じた・地図を替えた・一括取得の進み具合を出しているときは読み直さない（その結果で画面を書き換えない）
      if (!this.#cacheRetryAlive(token)) return;
      stats = await read();
      if (!this.#cacheRetryAlive(token)) return;
      this.#cacheStats = stats;
      this.#renderCache();
      const next = cacheStatsKey(stats);
      delay =
        next === key
          ? Math.min(delay * CACHE_STATS_BACKOFF, CACHE_STATS_RETRY_MAX_MS)
          : CACHE_STATS_RETRY_MS;
      key = next;
    }
  }

  /** 統計の読み直しを続けてよいか（同じ読み取りの回で、地図情報が開いていて、一括取得の表示中でない）。 */
  #cacheRetryAlive(token: number): boolean {
    return (
      token === this.#cacheGeneration &&
      !this.#el.info.hidden &&
      !this.#isCacheFetchingCurrent()
    );
  }

  /** キャッシュの大きさと 2 つのボタンの状態（旧 showStats・updateButtons と同じ規則）。 */
  #renderCache() {
    const el = this.#el;
    if (el.cacheSection.hidden) return;
    const fetching = this.#isCacheFetchingCurrent();
    const stats = this.#cacheStats;
    const size = typeof stats?.size === "number" ? stats.size : 0;
    const count = typeof stats?.count === "number" ? stats.count : 0;
    const total = typeof stats?.total === "number" ? stats.total : 0;
    const sizeText = fetching
      ? this.t("html.cache_processing")
      : encBytes(size);
    el.cacheSize.textContent = total
      ? `${sizeText} (${count} / ${total} tiles [${Math.floor((1000 * count) / total) / 10}%])`
      : `${sizeText} (${count} tiles)`;
    el.cacheFetch.textContent = this.t(
      fetching ? "html.cache_cancel" : "html.cache_fetch"
    );
    el.cacheFetch.classList.toggle("btn-danger", fetching);
    // 全部取り終えていれば一括ダウンロードは押せない（旧と同じく隠さずに無効化する）
    el.cacheFetch.hidden = total === 0 && !fetching;
    el.cacheFetch.disabled = !fetching && total > 0 && count === total;
    el.cacheDelete.textContent = this.t("html.cache_delete");
    el.cacheDelete.disabled = fetching || size <= 0;
  }

  /**
   * 一括ダウンロードの開始・停止（旧 cache_fetch のボタン）。
   * 取得中の印は、旧と同じく終わりの通知（finish・stop・canceled）か失敗が来るまで下ろさない。層 A の
   * 呼び出しの解決は、取得を始めた時点（Core）のことも、終わった時点のこともあるので、解決では下ろさない
   * （`CACHE_FETCH_STALL_MS` の説明）。
   */
  async #onCacheFetch() {
    const app = this.#app;
    if (!app || !this.#appReady || !this.#cacheAvailable(app)) return;
    if (this.#cacheFetching) {
      // ほかの地図を取得している間は、今の地図のボタン（「一括ダウンロード」の表示）では何もしない。
      // 旧も、ほかの地図の取得中は始められず（Weiwudi は 1 度に 1 つ）、走っている取得はそのまま続いた
      if (!this.#isCacheFetchingCurrent()) return;
      // 実行中に押したら止める（旧: ボタンが「ダウンロード停止」になる）。止めたら印を進めて、
      // 走っている取得の終わり（進み具合・後始末）を捨てる
      const mapID = this.#cacheFetchingMapId ?? app.currentMapId ?? undefined;
      this.#cacheFetchToken++;
      this.#clearCacheFetchStallTimer();
      this.#cacheFetching = false;
      this.#cacheFetchingMapId = null;
      this.#renderCache();
      try {
        await app.cancelMapTileCacheAsync(mapID);
      } catch (err) {
        console.warn(`<${MAPLAT_UI_TAG}>: cancelMapTileCacheAsync failed`, err);
      }
      await this.#refreshCache();
      return;
    }
    const mapID = app.currentMapId ?? undefined;
    const token = ++this.#cacheFetchToken;
    const generation = this.#generation;
    // 進み具合と終わりは取得の印と #generation だけで判定する（閉じる・言語・地図の切り替えでは捨てない）
    const alive = () =>
      token === this.#cacheFetchToken && generation === this.#generation;
    // 終わった（終わりの通知・失敗）か、呼び出しが解決したか
    let ended = false;
    let resolved = false;
    this.#clearCacheFetchStallTimer();
    this.#cacheFetching = true;
    this.#cacheFetchingMapId = mapID ?? null;
    this.#renderCache();
    try {
      await app.fetchAllMapTileCacheAsync(mapID, (type, detail) => {
        if (ended || !alive()) return;
        if (type === "proceed") {
          // 通知が途絶えて取得中の表示をやめた後でも、進み具合が届いたら取得中に戻す（旧 fetchHandler と同じ）
          this.#cacheFetching = true;
          this.#cacheFetchingMapId = mapID ?? null;
          if (resolved) this.#watchCacheFetchStall(alive);
        } else {
          ended = true;
          this.#clearCacheFetchStallTimer();
        }
        this.#onCacheProgress(type, detail);
      });
    } catch (err) {
      console.warn(`<${MAPLAT_UI_TAG}>: fetchAllMapTileCacheAsync failed`, err);
      if (ended || !alive()) return;
      // 失敗（旧: fetchAll が投げたら取得中をやめる）
      ended = true;
      this.#endCacheFetch();
      return;
    }
    resolved = true;
    if (ended || !alive()) return;
    // 解決しても終わりの通知がまだなら、取得中のまま通知を待つ（始めた時点で解決する実装）。
    // 通知が来ない実装で取得中のまま固まらないように、途絶えを見張る
    this.#watchCacheFetchStall(alive);
  }

  /** 一括取得の通知の途絶えを見張る（通知が届くたびに掛け直す）。途絶えたら取得中の表示をやめる。 */
  #watchCacheFetchStall(alive: () => boolean) {
    this.#clearCacheFetchStallTimer();
    this.#cacheFetchStallTimer = setTimeout(() => {
      this.#cacheFetchStallTimer = null;
      if (!alive() || !this.#cacheFetching) return;
      this.#endCacheFetch();
    }, CACHE_FETCH_STALL_MS);
  }

  #clearCacheFetchStallTimer() {
    if (this.#cacheFetchStallTimer === null) return;
    clearTimeout(this.#cacheFetchStallTimer);
    this.#cacheFetchStallTimer = null;
  }

  /** 取得中の印を下ろして、ボタンと統計を取得していないときの表示に戻す。 */
  #endCacheFetch() {
    if (this.#cacheFrame) {
      cancelAnimationFrame(this.#cacheFrame);
      this.#cacheFrame = 0;
    }
    this.#cacheFetching = false;
    this.#cacheFetchingMapId = null;
    this.#renderCache();
    void this.#refreshCache();
  }

  /**
   * 一括ダウンロードの進み具合（旧 fetchHandler。proceed は描画 1 回にまとめ、finish・stop・canceled で
   * 統計を読み直す）。detail の値は実装のもの: 数でない値は前の値で補う。取得中の地図が今の地図と
   * 違うときは、表示（統計）には反映しない。
   */
  #onCacheProgress(
    type: TileCacheProgressType,
    detail: TileCacheProgress | undefined
  ) {
    if (type === "proceed") {
      if (!this.#isCacheFetchingCurrent()) return;
      const prev = this.#cacheStats ?? {};
      const size = typeof detail?.size === "number" ? detail.size : prev.size;
      const count =
        typeof detail?.processed === "number"
          ? detail.processed
          : typeof detail?.count === "number"
            ? detail.count
            : prev.count;
      const total =
        typeof detail?.total === "number" ? detail.total : prev.total;
      this.#cacheStats = { size, count, total };
      if (typeof requestAnimationFrame === "function") {
        if (!this.#cacheFrame)
          this.#cacheFrame = requestAnimationFrame(() => {
            this.#cacheFrame = 0;
            this.#renderCache();
          });
      } else {
        this.#renderCache();
      }
      return;
    }
    this.#endCacheFetch();
  }

  /** キャッシュの削除（旧 cache_delete のボタン）。取得の実行中は何もしない（旧と同じく押せない）。 */
  async #onCacheDelete() {
    const app = this.#app;
    if (!app || !this.#appReady || this.#cacheFetching) return;
    if (!this.#cacheAvailable(app)) return;
    try {
      await app.clearMapTileCacheAsync(app.currentMapId ?? undefined);
    } catch (err) {
      console.warn(`<${MAPLAT_UI_TAG}>: clearMapTileCacheAsync failed`, err);
    }
    await this.#refreshCache();
  }

  // ---- マーカー一覧（旧 maplat_control.ts の MarkerList・ui_init.ts の marker_list モーダル）----

  /**
   * 既定のピンの画像（層 A の getDefaultPinIcon。地図が描く既定のピンと同じ絵にする。実装の確認 6）。
   * 問い合わせの口を持たない層 A・使えない値なら共通の assets の既定のピン。
   */
  #defaultPin(): string {
    const app = this.#app as
      (MaplatAppElement & { getDefaultPinIcon?: unknown }) | null;
    if (app && typeof app.getDefaultPinIcon === "function") {
      try {
        const url = safeImageUrl(
          (app.getDefaultPinIcon as (selected?: boolean) => unknown)(false)
        );
        if (url !== undefined) return url;
      } catch {
        // 口が投げたら共通の既定のピン
      }
    }
    return assets.defaultpin;
  }

  /** 層 A の POI レイヤー（listPoiLayers の公開面。app のレイヤー → 現在の地図のレイヤー、POI の無い層は除く）。 */
  #poiLayers(): PoiLayer[] {
    const app = this.#app;
    if (!app || !this.#appReady) return [];
    try {
      // 検索の印・地図メモを描く予約のレイヤーは、ページのマーカーではないので除く
      return toLayerViews(app.listPoiLayers(false, true)).filter(
        l =>
          l.pois.length > 0 &&
          l.namespaceID !== SEARCH_LAYER_ID &&
          l.namespaceID !== MEMO_LAYER_ID
      );
    } catch {
      return [];
    }
  }

  /** 表記レイヤーを今の言語で層 A に渡す。渡したら、一覧とボタンも合わせる。 */
  #syncAnnotations() {
    if (!this.#annotation.sync()) return;
    this.#countPois();
    if (!this.#el.markerList.hidden) this.#renderMarkerList();
  }

  /**
   * 一覧のボタンと画面の題の名前。地図に文字（表記）があるときは「マーカーと文字の一覧」、無いときは「マーカー一覧」。
   * 一覧にマーカーしか並ばないのに「文字」と呼ばず、文字が並ぶのに「マーカー」だけと呼ばない。
   */
  #renderMarkerListNames() {
    const el = this.#el;
    const text = this.#annotation.count(this.#currentMapId) > 0;
    const button = el.markerListButton.querySelector("button")!;
    button.title = this.t(
      text ? "control.marker_list_text" : "control.marker_list"
    );
    button.setAttribute("aria-label", button.title);
    el.markerListTitle.textContent = this.t(
      text ? "html.marker_list_title_text" : "html.marker_list_title"
    );
  }

  #countPois() {
    this.#poiCount = this.#poiLayers().reduce((n, l) => n + l.pois.length, 0);
    this.#renderMarkerListButton();
  }

  /** enable-marker-list が真で、POI があるときだけボタンを出す（旧 enable_marker_list・no_poi）。 */
  #renderMarkerListButton() {
    const enabled =
      this.#parseOwnAttribute(ATTR_ENABLE_MARKER_LIST) === true &&
      this.#appReady &&
      // 表記は層 A の POI の数に入らないので、一覧に出る表記の数を足して数える
      this.#poiCount + this.#annotation.count(this.#currentMapId) > 0;
    this.#el.markerListButton.hidden = !enabled;
    this.#renderMarkerListNames();
  }

  #openMarkerList() {
    if (!this.#appReady) return;
    if (this.#parseOwnAttribute(ATTR_ENABLE_MARKER_LIST) !== true) return;
    this.#closeMenu();
    this.#closeMapInfo();
    this.#renderMarkerList();
    this.#openModal(this.#el.markerList);
    this.#focusDialogClose(this.#el.markerListClose);
  }

  /**
   * 一覧を閉じる。開いていた一覧を閉じるときは、旧 ui_init.ts の resetPanels（hidden.bs.modal）と同じく、
   * 層のパネルも POI の本文もすべて閉じて中身を空にし、マーカーの選択を外す。
   */
  #closeMarkerList() {
    const wasOpen = !this.#el.markerList.hidden;
    this.#closeModal(this.#el.markerList);
    if (!wasOpen) return;
    const ul = this.#el.markerLayers;
    for (const li of Array.from(
      ul.querySelectorAll<HTMLElement>("li.layer.open")
    ))
      this.#setListLayerOpen(li, false);
    this.#closeListPoiContents(ul);
    this.#unselect();
    this.#search.markerClosed();
  }

  /** 一覧の層のパネル（POI の一覧）を開閉する（見た目だけ。中の本文は #closeListPoiContents で閉じる）。 */
  #setListLayerOpen(li: HTMLElement, open: boolean) {
    li.classList.toggle("open", open);
    li.querySelector("ul.pois")!.toggleAttribute("hidden", !open);
    li.querySelector(".layer-label")!.setAttribute(
      "aria-expanded",
      open ? "true" : "false"
    );
  }

  /** scope の中の POI の本文を閉じて中身を空にする（except は残す。旧 .list_poicontent_div の open を外す処理）。 */
  #closeListPoiContents(scope: HTMLElement, except?: HTMLElement) {
    for (const content of Array.from(
      scope.querySelectorAll<HTMLElement>(".poi-content")
    )) {
      if (content === except) continue;
      content.hidden = true;
      content.replaceChildren();
      content.previousElementSibling?.setAttribute("aria-expanded", "false");
    }
  }

  /** 一覧の POI の本文に描くデータ（層 A の getMarker。引けなければ一覧の POI）。 */
  #listPoiDatum(poi: MaplatPoi): MaplatPoi {
    const id = poiKey(poi);
    if (id === undefined) return poi;
    try {
      return this.#app?.getMarker(id) ?? poi;
    } catch {
      return poi;
    }
  }

  /** 一覧を作り直す（開くたび・地図の切り替え・言語の変更で。層の表示状態は listPoiLayers の hide から）。 */
  /** マーカーを非表示にしている間は、一覧の層を ON にしても地図に出ない。理由と戻す入口を一覧の上に出す。 */
  #renderMarkerListNotice() {
    const notice = this.#root.querySelector<HTMLElement>(
      ".marker-list-hidden-notice"
    )!;
    notice.hidden = !this.#hideMarker;
    this.#root.querySelector(".marker-list-hidden-text")!.textContent = this.t(
      "search.markers_hidden"
    );
    this.#root.querySelector(".marker-list-show-markers")!.textContent = this.t(
      "search.show_markers"
    );
  }

  #renderMarkerList() {
    this.#renderMarkerListNotice();
    const ul = this.#el.markerLayers;
    const opened =
      ul.querySelector<HTMLElement>("li.layer.open")?.dataset.layerKey;
    // 開いたまま作り直すとき（地図の切り替え・言語の変更）は、開いていた POI の本文も描き直す
    const openedPoi = ul.querySelector<HTMLElement>(
      'li.layer.open button.poi[aria-expanded="true"]'
    )?.dataset.poiId;
    let restoredPoi = false;
    ul.replaceChildren();
    // ページのマーカー（層 A の POI のレイヤー）の後ろに、表記レイヤー（層 A の文字のレイヤー）を並べる
    const annotationKeys = new Set<string>();
    const layers: PoiLayer[] = this.#poiLayers();
    for (const a of this.#annotation.listing(this.#currentMapId)) {
      annotationKeys.add(a.key);
      layers.push({
        id: a.key,
        namespaceID: a.key,
        name: a.name,
        icon: ANNOTATION_LIST_ICON,
        hide: a.hide,
        pois: a.pois
      } as PoiLayer);
    }
    for (const layer of layers) {
      // 名前の無いマーカーの層は「マーカー」と出す（空の行にしない）
      const name =
        this.translateText(layer.name) || this.t("marker_list.layer_unnamed");
      // 表記レイヤー（作り手の翻訳や説明の文字）は、印と「表記」の札でマーカーのレイヤーと見分ける。
      // 行の印は、表記の文字ではなくレイヤーの印を使う
      const annotation = annotationKeys.has(layer.namespaceID);
      const li = document.createElement("li");
      li.className = annotation ? "layer annotation" : "layer";
      li.setAttribute("part", "marker-list-layer");
      li.dataset.layerKey = layer.namespaceID;

      const row = document.createElement("div");
      row.className = "layer-row";
      const toggle = document.createElement("button");
      toggle.type = "button";
      toggle.className = "layer-label";
      toggle.setAttribute("part", "marker-list-layer-label");
      toggle.setAttribute("aria-expanded", "false");
      const chevron = document.createElement("span");
      chevron.className = "chevron";
      chevron.setAttribute("aria-hidden", "true");
      const icon = createPinIcon(
        poiIconUrl(this.#defaultPin(), layer.icon),
        layer.icon ? layer.iconAnimation : undefined
      );
      const text = document.createElement("span");
      text.className = "name";
      text.textContent = name;
      toggle.append(chevron, icon, text);
      if (annotation) {
        const kind = document.createElement("span");
        kind.className = "kind";
        kind.setAttribute("part", "marker-list-layer-kind");
        kind.textContent = this.t("annotation.badge");
        toggle.append(kind);
      }

      // 層の表示・非表示（旧 layer_onoff の ON/OFF の切り替え）
      const sw = document.createElement("label");
      sw.className = "switch";
      const check = document.createElement("input");
      check.type = "checkbox";
      check.setAttribute("part", "marker-list-layer-switch");
      check.checked = !layer.hide;
      check.setAttribute("aria-label", name || layer.namespaceID);
      const track = document.createElement("span");
      track.className = "track";
      track.setAttribute("aria-hidden", "true");
      sw.append(check, track);
      check.addEventListener("change", () => {
        const key = layer.namespaceID;
        if (annotation) this.#annotation.setHidden(key, !check.checked);
        else if (check.checked)
          this.#call("showPoiLayer", app => app.showPoiLayer(key));
        else this.#call("hidePoiLayer", app => app.hidePoiLayer(key));
      });
      row.append(toggle, sw);

      const pois = document.createElement("ul");
      pois.className = "pois";
      pois.hidden = true;
      for (const poi of layer.pois) {
        const item = document.createElement("li");
        const button = document.createElement("button");
        button.type = "button";
        button.className = "poi";
        button.setAttribute("part", "marker-list-poi");
        const id = poiKey(poi);
        if (id !== undefined) button.dataset.poiId = id;
        const pin = annotation
          ? createPinIcon(poiIconUrl(this.#defaultPin(), layer.icon))
          : createPinIcon(
              poiIconUrl(this.#defaultPin(), poi.icon, layer.icon),
              // 既定のピン（画像の指定が無い）は、地図と同じくコマに切らない
              poi.icon || layer.icon
                ? resolveIconAnimation(
                    poi.iconAnimation,
                    undefined,
                    layer.iconAnimation
                  )
                : undefined
            );
        const label = document.createElement("span");
        label.className = "name";
        label.textContent = annotation
          ? (this.translateText(poi.name) || "").replace(/\s*\n\s*/g, " ")
          : this.translateText(poi.name) || "";
        // 説明の無い表記は、開く本文が無い: 矢印を出さず、押すと地図をそこへ移すだけにする
        const plainLabel = annotation && !this.#annotation.hasDescription(poi);
        if (plainLabel) {
          button.classList.add("plain");
          button.append(pin, label);
          button.addEventListener("click", () => {
            this.#closeListPoiContents(pois);
            // 開く本文が無い文字は、押したら一覧を閉じて、地図でその場所を見せる
            this.#closeMarkerList();
            this.#focusAnnotation(poi);
          });
          item.append(button);
          pois.appendChild(item);
          continue;
        }
        // 旧 poiListItemHtml と同じく、POI の行にもレイヤーと同じ印を置く（開くと下向き）
        const chevron = document.createElement("span");
        chevron.className = "chevron";
        chevron.setAttribute("aria-hidden", "true");
        button.append(chevron, pin, label);
        // 2 段目: POI を押すと、その下に本文を開く（旧 .list_poicontent_div）
        button.setAttribute("aria-expanded", "false");
        const content = document.createElement("div");
        content.className = "poi-content";
        content.setAttribute("part", "marker-list-poi-content");
        content.hidden = true;
        button.addEventListener("click", () =>
          this.#toggleListPoi(pois, button, content, poi)
        );
        if (
          opened === layer.namespaceID &&
          openedPoi !== undefined &&
          id === openedPoi &&
          !restoredPoi
        ) {
          // 選択はそのまま（selectMarker は呼び直さない）。本文だけ今の言語・今のデータで描き直す
          restoredPoi = true;
          content.hidden = false;
          button.setAttribute("aria-expanded", "true");
          this.#renderPoiContent(content, this.#listPoiDatum(poi));
        }
        item.append(button, content);
        pois.appendChild(item);
      }

      // 層の名前を押すと POI の一覧を開閉する（ほかの層は閉じる。旧と同じアコーディオン）。
      // 閉じる層の中の POI の本文も閉じて空にする（旧 ui_init.ts の layer_label の click）
      toggle.addEventListener("click", () => {
        const open = !li.classList.contains("open");
        for (const other of Array.from(
          ul.querySelectorAll<HTMLElement>("li.layer.open")
        )) {
          if (other === li) continue;
          this.#setListLayerOpen(other, false);
          this.#closeListPoiContents(other);
        }
        this.#setListLayerOpen(li, open);
        if (!open) {
          // 旧と同じく、開いていた層を閉じたときはマーカーの選択も外す
          this.#closeListPoiContents(li);
          this.#unselect();
        }
      });
      li.append(row, pois);
      if (opened === layer.namespaceID) this.#setListLayerOpen(li, true);

      ul.appendChild(li);
    }
    // 開いていた POI が作り直した一覧に無ければ（地図の切り替え等）、本文は閉じたので選択も外す
    if (openedPoi !== undefined && !restoredPoi) this.#unselect();
  }

  /**
   * 一覧の POI を押した（旧 ui_init.ts の poiLi の click。2 段目のアコーディオン）: 一覧の中で、その POI の
   * 下に本文を開く。本文は POI の吹き出しと同じ #renderPoiContent で描き（共有のボタンは出さない。旧
   * poiWebControl の showShare = false）、selectMarker でその POI を選ぶ（視点が移る）。もう一度押すと閉じて
   * 中身を空にし、選択を外す。同じ層のほかの POI の本文は閉じる。吹き出し（poi-modal）は開かない。
   */
  #toggleListPoi(
    pois: HTMLElement,
    button: HTMLElement,
    content: HTMLElement,
    poi: MaplatPoi
  ) {
    const wasOpen = !content.hidden;
    this.#closeListPoiContents(pois, content);
    if (wasOpen) {
      content.hidden = true;
      content.replaceChildren();
      button.setAttribute("aria-expanded", "false");
      this.#unselect();
      return;
    }
    content.hidden = false;
    button.setAttribute("aria-expanded", "true");
    this.#renderPoiContent(content, this.#listPoiDatum(poi));
    if (this.#annotation.owns(poi)) {
      this.#focusAnnotation(poi);
      return;
    }
    const id = poiKey(poi);
    if (id !== undefined) this.#selectMarker(id);
  }

  /** POI を選ぶ（視点が移る）。表記は層 A の POI ではないので選べない（地図を移すだけ。#focusAnnotation）。 */
  #selectMarker(id: string) {
    if (this.#annotation.ownsId(id)) return;
    this.#call("selectMarker", app => app.selectMarker(id));
  }

  /** 一覧で押した表記へ地図を移す（拡大の範囲の外なら、範囲の中へ寄せる）。 */
  #focusAnnotation(poi: MaplatPoi) {
    const zoom = this.#viewpoint?.mercZoom;
    const view = this.#annotation.viewpointOf(
      poi,
      typeof zoom === "number" ? zoom : undefined
    );
    if (view) this.#call("setViewpoint", app => app.setViewpoint(view));
  }

  // ---- 汎用メニュー（旧 contextmenu/*・ui_marker.ts の showContextMenu・POI の重なりの選択）----
  //
  // メニューは 1 つだけ。重なった POI の選択はその使い方の 1 つで、
  // 旧 API の showContextMenu もここへ委譲する。part 名は既存の poi-menu / poi-menu-item を引き継ぐ
  // （「map-menu 以外」。map-menu は地図の切り替えメニューとともに消えた）。

  /** 重なった POI のメニュー（旧 ui_marker.ts の showContextMenu の POI 版）。 */
  #openPoiMenu(list: MaplatPoi[]) {
    this.#closeMapInfo();
    this.#poiMenuList = list;
    this.#showMenuInternal(() => this.#poiMenuItems(), {
      label: this.t("menu.poi_candidates")
    });
  }

  /** 重なった POI を項目にする（言語の切り替えのたびに作り直す）。 */
  #poiMenuItems(): MaplatMenuItem[] {
    return this.#poiMenuList.map(datum => ({
      icon: poiIconUrl(this.#defaultPin(), datum.icon),
      iconAnimation: datum.icon ? datum.iconAnimation : undefined,
      // 名前は信頼できない POI データ: 文字として入れる（旧は escapeHtml して HTML に組んでいた）
      text: this.translateText(datum.name) || "",
      html: false,
      // 提供元の結果のマーカーは、吹き出しではなく検索のパネルで開く
      callback: () => this.#openPoiOrPlace(datum)
    }));
  }

  /**
   * 汎用のメニューを開く。
   * @internal 旧 UI の互換層（showContextMenu）と POI の重なりの両方が使う。移行期の口。
   */
  showMenu(options: MaplatMenuOptions): void {
    if (!options || !Array.isArray(options.items)) return;
    // 汎用のメニューに替えたら、POI の重なりのメニューではない（地図の切り替えで閉じない）
    this.#poiMenuList = [];
    this.#showMenuInternal(() => options.items, {
      at: options.at,
      label: options.label
    });
  }

  #showMenuInternal(
    provider: () => MaplatMenuItem[],
    options: {
      at?: { x: number; y: number };
      label?: string;
      touch?: boolean;
    } = {}
  ) {
    const menu = this.#el.poiMenu;
    menu.classList.toggle("touch", options.touch === true);
    this.#menuProvider = provider;
    this.#menuItems = provider();
    this.#menuLabel = options.label ?? this.t("menu.poi_candidates");
    this.#renderMenuItems();
    menu.hidden = false;
    // 位置: 指定（旧 API の pixel）＞ 地図を押した位置（子の要素の pointerdown）。枠の中の座標へ寄せる
    const frame = this.#root
      .querySelector<HTMLElement>(".frame")!
      .getBoundingClientRect();
    const box = menu.getBoundingClientRect();
    // `at` は枠の中の座標（引かない）。最後の pointerdown は client 座標なので枠の左上を引く
    const p = this.#lastPointer;
    let x = options.at
      ? options.at.x
      : p
        ? p.clientX - frame.left
        : frame.width / 2;
    let y = options.at
      ? options.at.y
      : p
        ? p.clientY - frame.top
        : frame.height / 2;
    if (x + box.width > frame.width) x = Math.max(0, x - box.width);
    if (y + box.height > frame.height) y = Math.max(0, y - box.height);
    menu.style.left = `${Math.round(x)}px`;
    menu.style.top = `${Math.round(y)}px`;
    menu
      .querySelector<HTMLButtonElement>("button")
      ?.focus({ preventScroll: true });
    // `menuopen`・`menuclose`（detail なし・泡立たない）は @internal: 互換層の `ui.contextMenu.on("open"/"close")` の
    // ためだけに出す移行期のイベント。層 B の公開イベントには数えない
    this.dispatchEvent(new CustomEvent("menuopen"));
  }

  #renderMenuItems() {
    const menu = this.#el.poiMenu;
    const ul = this.#el.poiMenuList;
    menu.setAttribute("aria-label", this.#menuLabel);
    ul.replaceChildren();
    this.#menuItems.forEach((item, index) => {
      const li = document.createElement("li");
      li.setAttribute("role", "none");
      const button = document.createElement("button");
      button.type = "button";
      button.setAttribute("role", "menuitem");
      button.setAttribute("part", "poi-menu-item");
      button.dataset.index = `${index}`;
      const src = item.icon === undefined ? undefined : safeImageUrl(item.icon);
      if (src !== undefined) {
        button.appendChild(createPinIcon(src, item.iconAnimation));
      }
      const text = document.createElement("span");
      text.className = "name";
      if (item.html === false) text.textContent = item.text;
      // 旧 showContextMenu の text は HTML（旧 contextmenu/html.ts:94）。サニタイザを通す
      else setSanitizedHtml(text, sanitizeAuthorHtml(item.text));
      button.appendChild(text);
      li.appendChild(button);
      ul.appendChild(li);
    });
  }

  /** メニューを閉じる。@internal 互換層の contextMenu facade も使う。 */
  closeMenu(): void {
    this.#closeMenu();
  }

  #closeMenu() {
    const menu = this.#el.poiMenu;
    const wasOpen = !menu.hidden;
    menu.hidden = true;
    this.#menuItems = [];
    this.#menuProvider = null;
    this.#poiMenuList = [];
    this.#el.poiMenuList.replaceChildren();
    // @internal の `menuclose`（上の `menuopen` の注記を参照）
    if (wasOpen) this.dispatchEvent(new CustomEvent("menuclose"));
  }

  // ---- POI の吹き出し（旧 ui_marker.ts の handleMarkerAction・poiWebControl）----

  // 値は設定ファイル・POI ファイル由来の信頼できないもの: 型は形の約束であって、描く前に値を確かめる
  #openPoi(data: MaplatPoi) {
    if (data.directgo) {
      // 旧と同じく、directgo は吹き出しを出さずに遷移する（http/https・相対 URL のときだけ）
      const href =
        typeof data.directgo === "string" ? data.directgo : data.directgo?.href;
      const blank = typeof data.directgo === "object" && !!data.directgo?.blank;
      // safeWebUrl は通した値をそのまま返す（http/https・相対 URL のとき）
      const safe = safeWebUrl(href);
      if (safe === undefined) {
        // 黙って何もしないと押しても反応が無いように見えるので、開けないことだけを知らせる
        this.#showBottomToast(CANNOT_OPEN_LINK_NOTICE);
        return;
      }
      // 逆タブナビングを防ぎ Referer を渡さない: 旧と同じく noopener,noreferrer
      if (blank) window.open(safe, "_blank", "noopener,noreferrer");
      else window.location.href = safe;
      return;
    }
    if (this.#poi) this.#unselect();
    this.#poi = data;
    this.#poiOpenedAt = performance.now();
    this.#closeMenu();
    this.#closeMarkerList();
    this.#closeMapInfo();
    this.#closeShare();
    this.#renderPoi(data);
    this.#openModal(this.#el.modal);
    const id = data.namespaceID;
    if (id !== undefined) this.#selectMarker(id);
    // 状態 URL に開いた POI（om）を書いてから、吹き出しの共有の QR を作る
    this.#updateUrl();
    this.#renderPoiShare();
    this.#focusDialogClose(this.#el.poiClose);
  }

  #closePoi() {
    if (!this.#poi) {
      this.#closeModal(this.#el.modal);
      return;
    }
    this.#unselect();
    // 検索のパネルの開いている行のマーカーなら、行に合わせて選び直す（吹き出しを閉じても行は開いたまま）
    this.#search.markerClosed(poiKey(this.#poi));
    this.#poi = null;
    this.#closeModal(this.#el.modal);
    this.#el.poiBody.replaceChildren();
    this.#renderPoiShare();
    this.#updateUrl();
  }

  #unselect() {
    this.#call("unselectMarker", app => app.unselectMarker());
  }

  #renderPoi(data: MaplatPoi) {
    const el = this.#el;
    el.poiTitle.textContent = this.translateText(data.name) || "";
    this.#renderPoiContent(el.poiBody, data);
  }

  /**
   * POI の本文を container に描く（旧 ui_marker.ts の poiWebControl の本文の部分）。POI の吹き出し（#renderPoi）と
   * マーカー一覧の 2 段目（#toggleListPoi）がこれを呼ぶ: 本文を描く経路はこの 1 本だけで、サニタイズ・
   * テンプレートの結果の扱いも同じになる。共有のボタン・QR はここでは描かない（吹き出しの側の #renderPoiShare）。
   */
  #renderPoiContent(container: HTMLElement, data: MaplatPoi) {
    // enable-poi-html-no-scroll（旧 enablePoiHtmlNoScroll）: html・url の本文に内部のスクロールを持たせない
    const noScroll =
      this.#parseOwnAttribute(ATTR_ENABLE_POI_HTML_NO_SCROLL) === true;
    container.replaceChildren();
    // html があれば Shadow DOM（スタイルの隔離。防御は sanitizeHtml）、無くて url があれば http/https の
    // ときだけ iframe。分岐と組み立ては poi-html.ts の buildPoiBody（実ブラウザの隔離の検証と共有）
    const body = buildPoiBody(
      data,
      noScroll,
      value => this.translateText(value as Localized) || ""
    );
    if (body.kind !== "none") {
      if (body.node) container.appendChild(body.node);
      // テンプレートが <qy-swiper> を書いた POI は、メディアの POI を開く前でも表示部品を読む。
      // 判定はサニタイズの後の DOM で行う（文字列では見ない。sanitizer が落とした要素では読まない）
      if (
        body.kind === "html" &&
        body.node.shadowRoot?.querySelector("qy-swiper")
      )
        void loadQuyuan();
      return;
    }
    const swiper = this.#buildMediaSwiper(data);
    if (swiper) {
      const media = document.createElement("div");
      media.className = "poi-media";
      media.setAttribute("part", "poi-media");
      media.appendChild(swiper);
      container.appendChild(media);
      void loadQuyuan();
    }
    const address = this.translateText(data.address);
    if (address) {
      const p = document.createElement("p");
      p.className = "poi-address";
      p.textContent = address;
      container.appendChild(p);
    }
    const desc = this.translateText(data.desc);
    if (desc) {
      const p = document.createElement("p");
      p.className = "poi-desc";
      // 改行の置換はサニタイズの後（前だと <br> が入力扱いになる）
      setSanitizedHtml(p, newlinesToBr(sanitizeAuthorHtml(desc)));
      container.appendChild(p);
    }
  }

  /**
   * POI の image / media を Quyuan のスライダー（<qy-swiper> と <qy-swiper-slide>）にする（旧 poiWebControl と同じ組み方）。
   * 種類（image・video・youtube・3dmodel・gaussian・panorama）は type か src の拡張子で決め、表示は Quyuan の
   * ビューア（中身は同梱の Chuci）に任せる。属性は共有の buildSlideAttrs（スライドの許可リスト・URL と文字の無害化）で組む。
   * @returns メディアが 1 件も無ければ null
   */
  #buildMediaSwiper(data: MaplatPoi): HTMLElement | null {
    const raw = data.media ?? data.image;
    const items: unknown[] = raw ? (Array.isArray(raw) ? raw : [raw]) : [];
    const slides: string[] = [];
    for (const item of items) {
      const obj: Partial<PoiMediaObject> =
        typeof item === "string"
          ? { src: item }
          : item && typeof item === "object"
            ? { ...(item as PoiMediaObject) }
            : {};
      if (typeof obj.src !== "string" || obj.src === "") continue;
      const type =
        typeof obj.type === "string" && obj.type !== ""
          ? obj.type
          : detectMediaType(obj.src);
      // URL は http/https・相対 URL だけ（safeWebUrl）。buildSlideAttrs も URL の属性を同じく絞る
      const src = safeWebUrl(resolveRelativeLink(obj.src, "img"));
      if (src === undefined) continue;
      const slide: Record<string, unknown> = {
        "image-url": src,
        "image-type": type
      };
      const thumbnail =
        typeof obj.thumbnail === "string" && obj.thumbnail !== ""
          ? safeWebUrl(resolveRelativeLink(obj.thumbnail, "img"))
          : type === "image"
            ? src // 旧と同じく画像は本体をサムネイルにする
            : undefined;
      if (thumbnail !== undefined) slide["thumbnail-url"] = thumbnail;
      // ビューアに渡す追加の属性（material-url・camera-position 等。許可リストの外は buildSlideAttrs が捨てる）
      for (const [key, value] of Object.entries(obj)) {
        if (["src", "type", "thumbnail", "desc", "caption"].includes(key))
          continue;
        slide[key] = value;
      }
      // 説明（caption、旧名 desc）は多言語の値を選んでから渡す（旧は {ja,en} をそのまま文字列にしていた）
      const caption = this.translateText(
        (obj.caption ?? obj.desc) as Localized | undefined
      );
      if (caption) slide.caption = caption;
      const attrs = buildSlideAttrs(slide);
      // 本体の URL を buildSlideAttrs が落としたら（":" を含む相対パス等）スライドにしない
      if (!/(^|\s)image-url="/.test(attrs)) continue;
      slides.push(`<qy-swiper-slide ${attrs}></qy-swiper-slide>`);
    }
    if (slides.length === 0) return null;
    // 値は buildSlideAttrs が属性の文脈へエスケープ済み。<template> の中で組み（登録・実行されない）、
    // 子まで揃えてから文書へ入れる（qy-swiper は繋がった時点の子からスライドを作る）
    const holder = document.createElement("template");
    holder.innerHTML = `<qy-swiper>${slides.join("")}</qy-swiper>`;
    const swiper = holder.content.firstElementChild as HTMLElement;
    swiper.setAttribute("part", "poi-swiper");
    return document.importNode(swiper, true) as HTMLElement;
  }

  // ---- 道具 ----

  #readTransparency(app: MaplatAppElement): number {
    try {
      return Number(app.getTransparency()) || 0;
    } catch {
      return 0;
    }
  }

  #readInitialRestore(app: MaplatAppElement): Readonly<Restore> {
    try {
      return app.initialRestore ?? {};
    } catch {
      return {};
    }
  }

  /** 起動時だけ効く層 B のキーへの起動後の書き込みを警告して無視する。 */
  #rejectStartupWrite(def: AttrDef, what: string) {
    this.#warnOnce(
      `startup:${def.prop}`,
      `<${MAPLAT_UI_TAG}>: ${what} is fixed at startup and cannot be changed after the UI has started; the change was ignored.`
    );
  }

  #readAppData(): Readonly<Record<string, unknown>> | null {
    try {
      return (
        (this.#app?.appData as
          Readonly<Record<string, unknown>> | null | undefined) ?? null
      );
    } catch {
      return null;
    }
  }

  #parseOwnAttribute(def: AttrDef): unknown {
    const raw = this.getAttribute(def.attr);
    return parseAttributeValue(
      def,
      raw,
      msg => this.#warnOnce(`parse:${def.attr}:${raw}`, msg),
      MAPLAT_UI_TAG
    );
  }

  #upgradeProperty(prop: string) {
    const self = this as unknown as Record<string, unknown>;
    if (Object.prototype.hasOwnProperty.call(self, prop)) {
      const value = self[prop];
      delete self[prop];
      self[prop] = value;
    }
  }

  #warnOnce(key: string, message: string) {
    if (this.#warned.has(key)) return;
    this.#warned.add(key);
    console.warn(message);
  }
}

// 属性・プロパティのキーの型（実体は上の static ブロックで prototype に置く）
// eslint-disable-next-line @typescript-eslint/no-unsafe-declaration-merging
export interface MaplatUiElement {
  compassAction: CompassAction | undefined;
  setDocumentTitle: boolean | undefined;
  enableShare: boolean | undefined;
  enableBorder: boolean | undefined;
  enableHideMarker: boolean | undefined;
  stateUrl: boolean | undefined;
  pwaManifest: string | boolean | undefined;
  pwaWorker: string | undefined;
  pwaScope: string | undefined;
  appEnvelope: boolean | undefined;
  enableMarkerList: boolean | undefined;
  enableSearch: boolean | undefined;
  enableMemo: boolean | undefined;
  enablePoiHtmlNoScroll: boolean | undefined;
  presentationMode: boolean | undefined;
  tapDuration: number | undefined;
  tapUiVanish: boolean | undefined;
  appId: string | undefined;
  appSrc: string | undefined;
  mapId: string | undefined;
  transparency: number | undefined;
  noRotate: boolean | undefined;
  northUp: boolean | undefined;
  homeMarginPixels: number | undefined;
  alwaysGpsOn: boolean | undefined;
  fake: boolean | undefined;
  enableCache: boolean | undefined;
  restoreSession: boolean | undefined;
  overlay: boolean | undefined;
  debug: boolean | undefined;
  icon: string | undefined;
  selectedIcon: string | undefined;
  noCenterMarker: boolean | undefined;
  centerMarkerSrc: string | undefined;
  displayMode: string | undefined;
  setting: Record<string, unknown> | undefined;
  restore: Restore | undefined;
  restoreExtensionKeys: string[] | undefined;
  googleApiKey: string | undefined;
  mapboxToken: string | undefined;
  maplibregl: unknown;
  mapboxgl: unknown;
  uiHooks: Record<string, unknown> | undefined;
  appOption: Record<string, unknown> | undefined;
  poiTemplate: string | undefined;
  poiStyle: string | undefined;
  iconTemplate: string | undefined;
}
