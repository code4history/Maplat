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

/**
 * 印の数がこれを超えたら、地図が印で埋まる。当たったマーカーを囲む輪は小さく、提供元の結果のマーカーは
 * 薄くして、下の地図とマーカーが読めるようにする（選んだ印は、薄くしない）。
 */
export const SEARCH_DENSE_MARKS = 20;

/** 印が多いときの、当たったマーカーを囲む小さな輪（輪の下端が地点。同じく中は塗らない）。 */
export const SEARCH_HIT_ICON_SMALL = svg(
  `<circle cx="20" cy="20" r="16" fill="none" stroke="#fff" stroke-width="5"/><circle cx="20" cy="20" r="16" fill="none" stroke="#1a5fd0" stroke-width="2.500"/>`,
  40,
  38
);

/** 印が多いときの、提供元の結果のマーカー（薄い。選んだものは SEARCH_PLACE_ICON_SELECTED のまま）。 */
export const SEARCH_PLACE_ICON_FAINT = svg(
  `<g opacity=".45"><path d="M14 39S2 23.5 2 14a12 12 0 1 1 24 0c0 9.500-12 25-12 25z" fill="#1a5fd0" stroke="#fff" stroke-width="2"/><circle cx="14" cy="14" r="5" fill="#fff"/></g>`,
  28,
  40
);

/**
 * 経路の出発地の印。目的地（しずくの形のピン）と、色だけでなく形でも見分けられるよう、白い台に濃い輪と
 * 中心の点を置いた丸に、短い尖りを付けたもの（下端が地点）。
 */
export const SEARCH_ORIGIN_ICON = svg(
  `<path d="M16 31 8.500 21h15z" fill="#0b3a8a" stroke="#fff" stroke-width="1.500" stroke-linejoin="round"/><circle cx="16" cy="14" r="11" fill="#fff" stroke="#0b3a8a" stroke-width="4"/><circle cx="16" cy="14" r="4" fill="#0b3a8a"/>`,
  32,
  32
);
