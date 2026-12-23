// 検索の結果を地図で見分けるための印（data: URL の SVG。外へ取りに行かないので、オフラインでも出る）。
// 層 A はマーカーの画像を、下端の中央が地点に合うように置く。

const svg = (body: string, width: number, height: number): string =>
  `data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">${body}</svg>`
  )}`;

/** 検索・経路の提供元の結果のマーカー（青。既定のマーカーと見分けられる色）。 */
export const SEARCH_PLACE_ICON = svg(
  `<path d="M14 39S2 23.5 2 14a12 12 0 1 1 24 0c0 9.500-12 25-12 25z" fill="#1a5fd0" stroke="#fff" stroke-width="2"/><circle cx="14" cy="14" r="5" fill="#fff"/>`,
  28,
  40
);

/** 選択中の、提供元の結果のマーカー（ひとまわり大きく、濃い青に黄色の点）。 */
export const SEARCH_PLACE_ICON_SELECTED = svg(
  `<path d="M18 51S2 31 2 18a16 16 0 1 1 32 0c0 13-16 33-16 33z" fill="#0b3a8a" stroke="#fff" stroke-width="2"/><circle cx="18" cy="18" r="7" fill="#ffd54a"/>`,
  36,
  52
);

/**
 * 検索に当たったマーカーを囲む輪（輪の下端が地点。既定のマーカーの全体が輪の中に入る大きさ）。
 * 中は塗らない（重なっても下のマーカーが見え、輪の中を押せば下のマーカーに届く）。
 */
export const SEARCH_HIT_ICON = svg(
  `<circle cx="32" cy="32" r="28" fill="none" stroke="#fff" stroke-width="6"/><circle cx="32" cy="32" r="28" fill="none" stroke="#1a5fd0" stroke-width="3"/>`,
  64,
  62
);
