// 多言語の文字列の選択（旧 MaplatUi.translate と <maplat-ui> の選び方）。`@maplat/ui/headless` から公開する。
// 言語の決め方そのもの（`<html lang>` を継がない・既定 en）は `<maplat-ui>` の契約のままで、ここでは
// 渡された言語で断片から値を選ぶ処理だけを持つ。
// import は @maplat/core/common の型だけ（headless の依存の規則。spec/headless-deps.spec.ts）。
import type { Localized } from "@maplat/core/common";

/** 旧 UI と同じ正規化（ui_init.ts の i18nLoader: zh-hk・zh-hant は zh-TW）。 */
export function normalizeLang(lang: string): string {
  const lower = lang.toLowerCase();
  if (lower === "zh-hk" || lower === "zh-hant") return "zh-TW";
  return lang;
}

/** `pickLocalized` の選択の仕方。 */
export interface PickLocalizedOptions {
  /**
   * 基底言語（`en-US` → `en`）にも当たるか。既定は false（渡された言語のままの完全一致だけ。今の挙動）。
   * true のとき、言語を `normalizeLang` で寄せてから（`zh-hk`・`zh-hant` → `zh-TW`）完全一致を見て、
   * 無ければ基底言語のキー、それでも無ければ en → 最初の非空へ落ちる。
   */
  matchBase?: boolean;
}

/**
 * 多言語の文字列（{ja: "…", en: "…"}）から lang の値を選ぶ（旧 MaplatUi.translate の選び方:
 * 現在の言語 → en → 最初の空でない言語。空文字の言語は候補にしない。全部空なら ""）。
 * `matchBase` を選ぶと、言語を `normalizeLang` で寄せたうえで基底言語（`en-US` → `en`）にも当たる
 * （既定は渡された言語のままの完全一致）。
 */
export function pickLocalized(
  fragment: Localized | undefined | null,
  lang: string,
  options?: PickLocalizedOptions
): string | undefined {
  if (fragment == null) return undefined;
  if (typeof fragment === "string") return fragment;
  if (typeof fragment !== "object") return String(fragment);
  const matchBase = options?.matchBase === true;
  const exact = matchBase ? normalizeLang(lang) : lang;
  const base = matchBase ? exact.split("-")[0] : undefined;
  let first: string | undefined;
  let baseMatch: string | undefined;
  let en: string | undefined;
  for (const [key, value] of Object.entries(fragment)) {
    if (!value) continue;
    if (key === exact) return value;
    if (base !== undefined && key === base && baseMatch === undefined)
      baseMatch = value;
    if (key === "en" && en === undefined) en = value;
    if (first === undefined) first = value;
  }
  return baseMatch ?? en ?? first ?? "";
}
