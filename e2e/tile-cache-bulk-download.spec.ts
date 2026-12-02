// 地図情報の「一括ダウンロード」のボタンの e2e。デモ（`/index.html`）を、実際の Service Worker と
// Core の <maplat-app> の上で動かす。
//
// 1.2.0 と同じく、一括ダウンロードを始めたら、取得している間はボタンが「ダウンロード停止」になり、
// 押すと止まって「一括ダウンロード」に戻る。
// Core は取得を始めた時点で呼び出しを解決し、進み具合と終わりは後から通知する。解決した時点で
// ボタンを戻すと、取得が続いているのに「一括ダウンロード」のままになる（止められない）。
//
// 外部のタイルは単色の PNG に差し替える（Service Worker からの要求も context.route で差し替わる）。
// 1 枚あたり少し待たせて、確かめている間に取得が終わらないようにする。
/* eslint-disable @typescript-eslint/no-explicit-any */
import { test, expect, type BrowserContext, type Page } from "@playwright/test";

const TILE_PNG = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP4//8/AwAI/AL+XJ/PQAAAAABJRU5ErkJggg==",
  "base64"
);
const EXTERNAL_TILES =
  /t\.tilemap\.jp|cyberjapandata\.gsi\.go\.jp|tile\.openstreetmap\.org|api\.mapbox\.com|mt\d?\.google/;
const TILE_DELAY_MS = 30;

async function routeTiles(context: BrowserContext) {
  await context.route(EXTERNAL_TILES, async route => {
    await new Promise(resolve => setTimeout(resolve, TILE_DELAY_MS));
    await route.fulfill({
      status: 200,
      contentType: "image/png",
      body: TILE_PNG
    });
  });
}

const cacheEnabled = (page: Page) =>
  page.evaluate(() => {
    const app = document.querySelector("maplat-app") as any;
    try {
      return app.getMapCacheEnable(app.currentMapId) === true;
    } catch {
      return false;
    }
  });

async function openDemo(page: Page) {
  await page.goto("/index.html?appid=sample&lang=ja");
  await expect(page.locator("#status")).toHaveText(/^READY appid=sample/, {
    timeout: 120_000
  });
}

/** 「(18 / 1586 tiles [1.1%])」から、取得済みの枚数と全体の枚数を読む。 */
async function tileCount(page: Page) {
  const text = (await page.locator('[part="cache-size"]').textContent()) ?? "";
  const matched = /\((\d+) \/ (\d+) tiles/.exec(text);
  return matched
    ? { count: Number(matched[1]), total: Number(matched[2]), text }
    : { count: -1, total: -1, text };
}

test("一括ダウンロードを始めると、取得している間はボタンが「ダウンロード停止」になり、押すと止まって「一括ダウンロード」に戻る", async ({
  page,
  context
}) => {
  test.setTimeout(240_000);
  await routeTiles(context);
  await openDemo(page);
  // タイルのキャッシュは Service Worker がページを制御してから有効になる。初めて開いたページで
  // 有効にならなかったときは、開き直す（この試験の対象はボタンの表示）
  await page.waitForTimeout(3000);
  if (!(await cacheEnabled(page))) {
    await page.reload();
    await expect(page.locator("#status")).toHaveText(/^READY appid=sample/, {
      timeout: 120_000
    });
  }
  await expect.poll(() => cacheEnabled(page), { timeout: 30_000 }).toBe(true);

  await page.locator('[part="info"] button').click();
  const fetchButton = page.locator('[part="cache-fetch"]');
  const deleteButton = page.locator('[part="cache-delete"]');
  await expect(fetchButton).toBeVisible();
  await expect(fetchButton).toHaveText("一括ダウンロード");
  await expect(fetchButton).toBeEnabled();
  const before = await tileCount(page);
  expect(before.total).toBeGreaterThan(500);
  expect(before.count).toBeLessThan(before.total / 2);

  await fetchButton.click();
  await expect(fetchButton).toHaveText("ダウンロード停止");
  // 取得が進んでいる間、ずっと「ダウンロード停止」のまま（呼び出しは数 ms で解決する）
  let last = before.count;
  for (let i = 0; i < 4; i++) {
    await page.waitForTimeout(750);
    await expect(fetchButton).toHaveText("ダウンロード停止");
    await expect(fetchButton).toHaveClass(/btn-danger/);
    await expect(deleteButton).toBeDisabled();
    const now = await tileCount(page);
    expect(now.text).toContain("計算中...");
    expect(now.count).toBeGreaterThanOrEqual(last);
    last = now.count;
  }
  // 進み具合が届いている（取得は続いていた）
  expect(last).toBeGreaterThan(before.count);
  expect(last).toBeLessThan(before.total);

  // 「ダウンロード停止」を押すと止まって、ボタンと統計が戻る
  await fetchButton.click();
  await expect(fetchButton).toHaveText("一括ダウンロード");
  await expect(fetchButton).not.toHaveClass(/btn-danger/);
  await expect
    .poll(async () => (await tileCount(page)).text, { timeout: 15_000 })
    .not.toContain("計算中...");
  // 止まった: 取得済みの枚数が増えなくなる
  await page.waitForTimeout(1500);
  const stopped = await tileCount(page);
  await page.waitForTimeout(1500);
  expect((await tileCount(page)).count).toBe(stopped.count);
  expect(stopped.count).toBeGreaterThanOrEqual(last);
  expect(stopped.count).toBeLessThan(stopped.total);
  await expect(fetchButton).toHaveText("一括ダウンロード");
  await expect(deleteButton).toBeEnabled();
});
