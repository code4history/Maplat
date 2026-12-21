// バイト数の表し方（旧 ui_utils.encBytes と同じ規則・同じ刻み）。`@maplat/ui/headless` から公開する。
// 1000 で割って単位を進め、小数 1 桁に落とす。負の値は 0 に丸める（表示上の桁が負にならないように）。

/** バイト数を人間が読む形に整える（`1.5 KBytes` など）。負の値は 0 に丸める。 */
export function encBytes(bytes: number): string {
  const value = bytes < 0 ? 0 : bytes;
  const suffixes = ["Bytes", "KBytes", "MBytes", "GBytes"];
  let n = value;
  let suffix = "Bytes";
  for (const s of suffixes) {
    suffix = s;
    if (n < 1000) break;
    n = n / 1000;
  }
  return `${Math.floor(n * 10) / 10} ${suffix}`;
}
