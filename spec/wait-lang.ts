import { expect, vi } from "vitest";
import { readFileSync } from "fs";
import { resolve } from "path";

/**
 * <maplat-ui> の言語を替えた後、言語ファイルを読み終えて画面の文言が替わるまで待つ。
 * 言語ファイルは動的な import で読むので、掛かる時間は機械の混み具合で変わる（決まった時間だけ待つと、時々落ちる）。
 */
export async function waitLang(
  ui: { t(key: string): string },
  lang: string
): Promise<void> {
  const home = JSON.parse(
    readFileSync(
      resolve(__dirname, `../assets/locales/${lang}/translation.json`),
      "utf-8"
    )
  ).control.home as string;
  await vi.waitFor(() => expect(ui.t("control.home")).toBe(home), {
    timeout: 5000
  });
}
