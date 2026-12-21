// ライセンスのアイコン（地図情報のライセンスの行）。`@maplat/ui/headless` から公開する。
// 旧 UI（src/pointer_images.ts）と同じく PNG を import してバンドラに URL を解かせる（配布物の置き場や
// ページの基点に依らない）。バンドルでは PNG 12 枚が data URL になる。ここは画像の import と表・
// 語彙の処理だけを持つ（地図・層 A には触れない）。
// キーは旧 ui_utils.renderLicenseCell が作るファイル名（ライセンスの語彙を小文字にして空白を _ にしたもの）。
// @ts-expect-error - PNG imports handled by Vite
import Maplat from "../../assets/parts/Maplat.png";
// @ts-expect-error - PNG imports handled by Vite
import allright from "../../assets/parts/all_right_reserved.png";
// @ts-expect-error - PNG imports handled by Vite
import attr from "../../assets/parts/attr.png";
// @ts-expect-error - PNG imports handled by Vite
import cc0 from "../../assets/parts/cc0.png";
// @ts-expect-error - PNG imports handled by Vite
import ccbnn from "../../assets/parts/cc_by-nc-nd.png";
// @ts-expect-error - PNG imports handled by Vite
import ccbns from "../../assets/parts/cc_by-nc-sa.png";
// @ts-expect-error - PNG imports handled by Vite
import ccbnc from "../../assets/parts/cc_by-nc.png";
// @ts-expect-error - PNG imports handled by Vite
import ccbnd from "../../assets/parts/cc_by-nd.png";
// @ts-expect-error - PNG imports handled by Vite
import ccbs from "../../assets/parts/cc_by-sa.png";
// @ts-expect-error - PNG imports handled by Vite
import ccb from "../../assets/parts/cc_by.png";
// @ts-expect-error - PNG imports handled by Vite
import odbl from "../../assets/parts/odbl.png";
// @ts-expect-error - PNG imports handled by Vite
import pd from "../../assets/parts/pd.png";

/** ライセンスの語彙（小文字・空白を _ にしたファイル名）からアイコンの URL を引く表。 */
export const LICENSE_ICONS: Record<string, string> = {
  "maplat.png": Maplat,
  "all_right_reserved.png": allright,
  "attr.png": attr,
  "cc0.png": cc0,
  "cc_by-nc-nd.png": ccbnn,
  "cc_by-nc-sa.png": ccbns,
  "cc_by-nc.png": ccbnc,
  "cc_by-nd.png": ccbnd,
  "cc_by-sa.png": ccbs,
  "cc_by.png": ccb,
  "odbl.png": odbl,
  "pd.png": pd
};

/** アイコンを持たないライセンスの語彙（旧 ui_utils の LICENSE_WITHOUT_ICON と同じ文字列）。 */
export const LICENSE_WITHOUT_ICON = "Custom";

/**
 * ライセンスの語彙からアイコンの URL（バンドルでは data URL）を引く。
 * アイコンを持たない語彙（`LICENSE_WITHOUT_ICON`）・表にない語彙・空は undefined
 * （相対 URL を取りに行かず、文言だけで出す）。
 */
export function licenseIconUrl(license: string): string | undefined {
  if (!license || license === LICENSE_WITHOUT_ICON) return undefined;
  const fileName = `${license.toLowerCase().replace(/ /g, "_")}.png`;
  return LICENSE_ICONS[fileName];
}

/**
 * ライセンスが空のときの既定値（旧 ui_utils.resolveLicenseFallback と同じ規則）。
 * 旧は source の isWmts() で分けていたが、層 B には無いので listMaps() の isOldMap で代用する
 * （古地図＝Maplat の地図、それ以外＝WMTS のベースマップ。同じ分岐になる）。
 */
export function licenseFallback(
  key: "license" | "dataLicense",
  value: string | undefined,
  isWmts: boolean
): string {
  if (value) return value;
  if (key === "license") return "All right reserved";
  return isWmts ? "All right reserved" : "CC BY-SA";
}
