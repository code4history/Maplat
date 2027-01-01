// 確認ページ（demo/element.html?app=about-sample）で、「この地図について」が実際の <maplat-app> の上で開き、
// 広い画面・スマートフォンの縦と横のどれでも、中身を最後まで読めてリンクを押せることを確かめる。
// 資料: public/apps/about-sample.json。外部への要求は出さない（タイルは単色の PNG に差し替える）。
import { mkdirSync } from "node:fs";
import { test, expect, type Page } from "@playwright/test";

const TILE_PNG = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8/5+hHgAHggJ/PchI7wAAAABJRU5ErkJggg==",
  "base64"
);
const SHOTS = process.env.MAPLAT_UI_SHOTS_DIR;

async function open(page: Page, app: string) {
  await page.route("**/*", route => {
    const { hostname } = new URL(route.request().url());
    return hostname === "localhost" || hostname === "127.0.0.1"
      ? route.continue()
      : route.fulfill({
          status: 200,
          contentType: "image/png",
          body: TILE_PNG
        });
  });
  await page.goto(`/demo/element.html?app=${app}`);
  await expect(page.getByTestId("status")).toHaveAttribute(
    "data-state",
    "ready",
    { timeout: 90_000 }
  );
}

for (const [name, width, height] of [
  ["wide", 1280, 800],
  ["phone", 390, 844],
  ["phone-landscape", 844, 390]
] as const)
  test(`「この地図について」が開き、最後のリンクまで届く（${name}）`, async ({
    page
  }) => {
    await page.setViewportSize({ width, height });
    await open(page, "about-sample");
    const button = page.locator("maplat-ui .ctl-about button");
    await expect(button).toBeVisible();
    if (SHOTS) {
      mkdirSync(SHOTS, { recursive: true });
      await page.screenshot({ path: `${SHOTS}/about-${name}-button.png` });
    }
    await button.click();
    const dialog = page.getByRole("dialog", { name: "この地図について" });
    await expect(dialog).toBeVisible();
    await expect(
      dialog.getByRole("heading", { name: "収めた地図" })
    ).toBeVisible();
    await expect
      .poll(() =>
        dialog
          .locator("img")
          .evaluate(img => (img as HTMLImageElement).naturalWidth)
      )
      .toBeGreaterThan(0);
    if (SHOTS) await page.screenshot({ path: `${SHOTS}/about-${name}.png` });
    // 中身は枠からはみ出さず、最後のリンクまでスクロールで届いて押せる
    const last = dialog.getByRole("link", { name: "問い合わせ" });
    await last.scrollIntoViewIfNeeded();
    await last.click({ trial: true });
    const box = (await dialog.boundingBox())!;
    expect(box.x).toBeGreaterThanOrEqual(0);
    expect(box.x + box.width).toBeLessThanOrEqual(width);
    if (SHOTS)
      await page.screenshot({ path: `${SHOTS}/about-${name}-end.png` });
    // 本文の枠はキーボードで選べて、PageDown で先頭から読み進められる
    const body = dialog.getByRole("region", { name: "この地図について" });
    await body.evaluate(el => (el.scrollTop = 0));
    await dialog.getByRole("button").first().focus();
    await page.keyboard.press("Tab");
    await expect(body).toBeFocused();
    if (await body.evaluate(el => el.scrollHeight > el.clientHeight + 40)) {
      await page.keyboard.press("PageDown");
      await expect
        .poll(() => body.evaluate(el => el.scrollTop))
        .toBeGreaterThan(0);
    }
    const popup = page.waitForEvent("popup");
    await dialog.getByRole("link", { name: "この見本を作った人" }).click();
    expect((await popup).url()).toBe("https://example.com/");
    await dialog.getByRole("button").first().click();
    await expect(dialog).toBeHidden();
  });

test("中身を書いていないアプリには、ボタンが出ない", async ({ page }) => {
  await open(page, "sample");
  await expect(page.locator("maplat-ui .ctl-help button")).toBeVisible();
  await expect(page.locator("maplat-ui .ctl-about")).toBeHidden();
});
