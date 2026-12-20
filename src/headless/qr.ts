// QR の SVG の組み立て（`@maplat/ui/headless` から公開する）。`qrcode` の create（符号化だけ）の
// 結果（マスの表）から SVG を組む。DOM は `Document` を引数で受ける（グローバルの document を触らない）。
// `qrcode` の読み込みは各利用側の責務のまま（ここでは読まない）。

/** qrcode の create の戻り値のうち使う部分（マスの表）。 */
export interface QrModules {
  size: number;
  get(row: number, col: number): boolean | number;
}

const SVG_NS = "http://www.w3.org/2000/svg";
/** 旧 toCanvas の { width: 128, margin: 1 } と同じ。 */
const QR_WIDTH = 128;
const QR_MARGIN = 1;

/**
 * QR の SVG を組む（暗いマスを 1 本の path にまとめる）。
 * @param modules qrcode の create が返すマスの表
 * @param text 符号化した文字列（`data-url` に載せる）
 * @param label 読み上げる名前（`aria-label`）
 * @param doc SVG を作る Document（利用側が渡す）
 */
export function buildQrSvg(
  modules: QrModules,
  text: string,
  label: string,
  doc: Document
): SVGSVGElement {
  const n = modules.size + QR_MARGIN * 2;
  const svg = doc.createElementNS(SVG_NS, "svg");
  svg.setAttribute("xmlns", SVG_NS);
  svg.setAttribute("viewBox", `0 0 ${n} ${n}`);
  svg.setAttribute("width", `${QR_WIDTH}`);
  svg.setAttribute("height", `${QR_WIDTH}`);
  svg.setAttribute("shape-rendering", "crispEdges");
  svg.setAttribute("role", "img");
  svg.setAttribute("aria-label", label);
  svg.setAttribute("data-url", text);
  svg.setAttribute("part", "qr-code");
  const bg = doc.createElementNS(SVG_NS, "rect");
  bg.setAttribute("width", `${n}`);
  bg.setAttribute("height", `${n}`);
  bg.setAttribute("fill", "#ffffff");
  svg.appendChild(bg);
  let d = "";
  for (let row = 0; row < modules.size; row++) {
    for (let col = 0; col < modules.size; col++) {
      if (modules.get(row, col))
        d += `M${col + QR_MARGIN} ${row + QR_MARGIN}h1v1h-1z`;
    }
  }
  const path = doc.createElementNS(SVG_NS, "path");
  path.setAttribute("d", d);
  path.setAttribute("fill", "#000000");
  svg.appendChild(path);
  return svg;
}
