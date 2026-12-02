// 初めて開いたページでも、地図のタイルキャッシュが有効になることの e2e。デモ（`/index.html`）を、
// 実際の Service Worker と Core の <maplat-app> の上で動かす。
//
// Service Worker は、初めて開いたページでは、取得と起動が済んでからページを制御する。Core が地図を
// Service Worker に登録するのがそれより早いと、そのページの間はすべての地図のキャッシュが無効になり、
// 地図情報のキャッシュの欄（一括ダウンロード）も出ない。開き直すと有効になる。
// Service Worker の取得を遅らせても、開き直さずに初回から有効になることを確かめる。
//
// 外部のタイルは単色の PNG に差し替える（Service Worker からの要求も context.route で差し替わる）。
/* eslint-disable @typescript-eslint/no-explicit-any */
import { test, expect, type BrowserContext, type Page } from "@playwright/test";

const TILE_PNG = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP4//8/AwAI/AL+XJ/PQAAAAABJRU5ErkJggg==",
  "base64"
);
const EXTERNAL_TILES =
  /t\.tilemap\.jp|cyberjapandata\.gsi\.go\.jp|tile\.openstreetmap\.org|api\.mapbox\.com|mt\d?\.google/;

async function routeTiles(context: BrowserContext) {
  await context.route(EXTERNAL_TILES, route =>
    route.fulfill({ status: 200, contentType: "image/png", body: TILE_PNG })
  );
}

/** Service Worker のスクリプトの取得を遅らせる（遅い回線・大きいスクリプトの初回）。 */
async function delayServiceWorker(context: BrowserContext, ms: number) {
  await context.route("**/service-worker.js", async route => {
    await new Promise(resolve => setTimeout(resolve, ms));
    await route.continue();
  });
}

async function openDemo(page: Page) {
  await page.goto("/index.html?appid=sample&lang=ja");
  await expect(page.locator("#status")).toHaveText(/^READY appid=sample/, {
    timeout: 120_000
  });
}

/** 今の地図のキャッシュが有効か（層 A の getMapCacheEnable）と、Service Worker がページを制御しているか。 */
const cacheState = (page: Page) =>
  page.evaluate(() => {
    const app = document.querySelector("maplat-app") as any;
    let enabled: boolean;
    try {
      enabled = app.getMapCacheEnable(app.currentMapId) === true;
    } catch {
      enabled = false;
    }
    return { enabled, controlled: !!navigator.serviceWorker.controller };
  });

for (const delay of [0, 1000, 2500]) {
  test(`初めて開いたページで、Service Worker の取得が ${delay} ms 遅れても、開き直さずに地図のキャッシュが有効になる`, async ({
    page,
    context
  }) => {
    test.setTimeout(240_000);
    await routeTiles(context);
    if (delay > 0) await delayServiceWorker(context, delay);
    // 初めて開くページ（この context にはまだ Service Worker の登録が無い）
    expect(
      await context.serviceWorkers().length,
      "初回の前に Service Worker が無いこと"
    ).toBe(0);
    await openDemo(page);
    // 準備ができた時点で有効（地図の登録は準備の中で済む。後から有効にはならない）
    await page.waitForTimeout(1000);
    expect(await cacheState(page)).toEqual({ enabled: true, controlled: true });

    // 地図情報にキャッシュの欄と「一括ダウンロード」が出る
    await page.locator('[part="info"] button').click();
    await expect(page.locator('[part="map-cache"]')).toBeVisible();
    await expect(page.locator('[part="cache-fetch"]')).toBeVisible();
    await expect(page.locator('[part="cache-fetch"]')).toHaveText(
      "一括ダウンロード"
    );
    await expect(page.locator('[part="cache-size"]')).toContainText("tiles");
  });
}
