// `@maplat/ui/headless` の入口。DOM にも `<maplat-ui>` の内部状態にも依存しない純粋なロジックだけを公開する。
// `<maplat-ui>` を使わずに独自の UI を組む利用側（層 B を自前で書く場合）が、同じ規則の実装を写さずに使える
// ようにするため（Issue #350）。`@maplat/ui` の公開 API として semver で守る。
//
// 依存は @maplat/core/common の型（import type）だけ。@maplat/core 本体・OpenLayers・DOM のグローバルに
// 届かない（spec/headless-deps.spec.ts が機械的に確かめる）。
export {
  LAYER_B_RESTORE_KEYS,
  parseStateHash,
  buildStatePath,
  buildAppStatePath
} from "./state-url";
export type {
  StateUrlValues,
  StateViewpoint,
  ShareApp,
  BuildAppStatePathOptions
} from "./state-url";
export {
  shareUrlOf,
  twitterShareUrl,
  facebookShareUrl,
  lineShareUrl,
  buildShareUrl
} from "./share";
export type { ShareUrlType } from "./share";
export { encBytes } from "./bytes";
export { normalizeLang, pickLocalized } from "./lang";
export type { PickLocalizedOptions } from "./lang";
export { copyText } from "./copy";
export { buildQrSvg } from "./qr";
export type { QrModules } from "./qr";
export {
  LICENSE_ICONS,
  LICENSE_WITHOUT_ICON,
  licenseIconUrl,
  licenseFallback
} from "./license-icons";
// 検索・経路の提供元（location provider）。マーカーの端末内検索は通信の口を持たない。
export {
  LocationProviderError,
  LOCATION_ERROR_CODES,
  LOCATION_DEFAULT_TIMEOUT_MS,
  LOCATION_GROUP_IDS,
  isLocationProviderError,
  isLocationAbortError,
  createLocationSession,
  groupSearchResults,
  collectAttributions,
  resultAttributions,
  viewBounds,
  routeLegStroke
} from "./location";
export type {
  LocationLngLat,
  LocationCallContext,
  LocationSearchQuery,
  LocationSearchResult,
  LocationSearchResponse,
  LocationRouteMode,
  LocationRouteQuery,
  LocationRouteLeg,
  LocationRoute,
  LocationRouteResponse,
  LocationReverseResult,
  LocationWarmState,
  MaplatLocationProvider,
  LocationErrorCode,
  LocationErrorReason,
  LocationProviderErrorOptions,
  LocationSessionOptions,
  LocationSession,
  LocationSearchPart,
  LocationResultGroup,
  LocationLegStroke
} from "./location";
export { searchPois, POI_SEARCH_LIMIT } from "./poi-search";
export type { PoiSearchHit } from "./poi-search";
export { createInoProvider, INO_DEFAULT_ORIGIN, INO_KEY_HEADER } from "./ino";
export type { InoProviderOptions } from "./ino";
// 地図メモ（利用者が地図の上に置く、題・本文・位置のメモ）。保存先は渡された localStorage と同じ形の入れ物だけで、
// 通信の口を持たない。
export {
  MEMO_TITLE_MAX,
  MEMO_BODY_MAX,
  MEMO_MAX_COUNT,
  MEMO_IMPORT_MAX_CHARS,
  MEMO_EXPORT_FORMAT,
  MEMO_FORMAT_VERSION,
  MemoError,
  isMemoError,
  isValidLngLat,
  cleanMemoTitle,
  cleanMemoBody,
  normalizeMemo,
  serializeMemos,
  parseMemoJson,
  memoStorageKey,
  createMemoStore,
  memoDisplayTitle
} from "./memo";
export {
  memoInputFromPlace,
  addPlaceToMemo,
  findPlaceMemo,
  attributionText
} from "./memo-from-search";
export type {
  PlaceMemoSeed,
  PlaceMemoOptions,
  PlaceMemoResult
} from "./memo-from-search";
export type {
  MapMemo,
  MemoInput,
  MemoStorage,
  MemoExport,
  MemoErrorCode,
  ParsedMemos,
  MemoStoreOptions,
  MemoImportMode,
  MemoStore
} from "./memo";
// 表記レイヤー（地図の上に翻訳や説明の文字を置く。アプリの設定ファイルの `annotations` に作り手が書く）。
// 設定の検査・見える表記の選び方・文字の画像（SVG）の作り方で、通信の口は持たない。
export {
  ANNOTATIONS_KEY,
  ANNOTATION_LAYER_PREFIX,
  ANNOTATION_MAX_LAYERS,
  ANNOTATION_MAX_ITEMS_PER_LAYER,
  ANNOTATION_MAX_ITEMS,
  ANNOTATION_TEXT_MAX,
  ANNOTATION_DESC_MAX,
  ANNOTATION_MAX_LINES,
  ANNOTATION_DESC_MAX_LINES,
  ANNOTATION_LINE_MAX,
  ANNOTATION_MAX_RENDER_LINES,
  ANNOTATION_DEFAULT_COLOR,
  ANNOTATION_DEFAULT_SIZE,
  ANNOTATION_SIZE_MIN,
  ANNOTATION_SIZE_MAX,
  ANNOTATION_FONT_STACK,
  annotationFontStack,
  wrapAnnotationText,
  parseAnnotations,
  annotationLayerKey,
  isAnnotationKey,
  inZoomRange,
  selectAnnotations,
  estimateTextWidth,
  buildAnnotationIcon
} from "./annotation";
export type {
  AnnotationItem,
  AnnotationLayer,
  ParsedAnnotations,
  AnnotationContext,
  AnnotationSelection,
  MeasureText,
  AnnotationIconOptions,
  AnnotationIcon
} from "./annotation";
