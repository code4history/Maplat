// 初めて開いたページで、UI の構成（<maplat-ui pwa-manifest enable-cache>）のタイルキャッシュが
// 効くことの e2e。Service Worker の install をわざと遅らせて競合を強制し、UI が
// navigator.serviceWorker.register の完了を待ってから Core に地図を作らせていることを固定する
// （MaplatCore#187 の UI 側・受け入れ条件）。
//
// 背景: Core は最初の地図の登録の前に Service Worker の制御を最大 3 秒待つが、登録が「まだ見えない」
// ときは待たない（キャッシュ無効＋警告 1 回）。register() を呼ばれてから登録が見えるまでには
// 実測で 5〜30 ミリ秒あり、UI が register() の完了を待たずに地図を作るとこの境界に入る。
//
// 判定の方法: navigator.serviceWorker.register を包み、登録の実体（install）を N ミリ秒遅らせる。
//   - 本番経路（UI の待ちが働く）: 待つので install が終わってから地図を作り、初回でキャッシュが効く
//   - 対照（install を遅らせない）: 同じく効く
//   - 陽性対照（register() の Promise を先に解決させ、UI の待ちを働かなくする）: 効かない
//
// Chromium のみ・再試行なし（playwright.config.ts の既定。判定を 1 発の結果で記録するため）。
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

/**
 * Service Worker の install（登録の実体）を N ミリ秒遅らせる。
 * register() の Promise は実体の完了で解決する（本番の経路と同じ約束）。
 */
async function delayServiceWorkerInstall(context: BrowserContext, ms: number) {
  await context.addInitScript(
    ({ delayMs }) => {
      const sw = navigator.serviceWorker;
      const orig = sw.register.bind(sw);
      sw.register = ((url: string, options?: unknown) =>
        new Promise((resolve, reject) => {
          setTimeout(() => {
            orig(url, options as RegistrationOptions).then(resolve, reject);
          }, delayMs);
        })) as typeof sw.register;
    },
    { delayMs: ms }
  );
}

/**
 * 陽性対照: register() の Promise をすぐに解決させて UI の待ちを働かなくする（install の実体は同じく遅らせる）。
 * 「待ちを外す」を観測可能な形にしたもの。
 */
async function breakServiceWorkerAwait(context: BrowserContext, ms: number) {
  await context.addInitScript(
    ({ delayMs }) => {
      const sw = navigator.serviceWorker;
      const orig = sw.register.bind(sw);
      sw.register = ((url: string, options?: unknown) => {
        setTimeout(() => {
          void orig(url, options as RegistrationOptions).catch(() => undefined);
        }, delayMs);
        return Promise.resolve(undefined);
      }) as typeof sw.register;
    },
    { delayMs: ms }
  );
}

/** UI の構成（<maplat-ui pwa-manifest enable-cache>）の確認ページを開く。 */
async function openElementPage(page: Page) {
  await page.goto("/demo/element.html?pwa&cache=1");
  await expect(page.locator("#status")).toHaveAttribute(
    "data-state",
    "ready",
    { timeout: 120_000 }
  );
}

/** 今の地図のキャッシュが有効か（層 A の getMapCacheEnable）と、Service Worker がページを制御しているか。 */
const cacheState = (page: Page) =>
  page.evaluate(() => {
    const ui = document.querySelector("maplat-ui") as any;
    const app = ui?.app as any;
    let enabled = false;
    try {
      enabled = app.getMapCacheEnable(app.currentMapId) === true;
    } catch {
      // 地図がまだ無い等。キャッシュ無効として扱う
    }
    return { enabled, controlled: !!navigator.serviceWorker?.controller };
  });

test.describe("初回訪問のタイルキャッシュ（UI が register() の完了を待つ）", () => {
  test.skip(({ browserName }) => browserName !== "chromium", "Chromium のみの判定");
  test.setTimeout(180_000);

  for (const delay of [0, 1500]) {
    test(`Service Worker の install を ${delay} ms 遅らせても、開き直さずに地図のキャッシュが有効になる`, async ({
      page,
      context
    }) => {
      await routeTiles(context);
      await delayServiceWorkerInstall(context, delay);
      // 初めて開くページ（この context にはまだ Service Worker の登録が無い）
      expect(
        await context.serviceWorkers().length,
        "初回の前に Service Worker が無いこと"
      ).toBe(0);
      await openElementPage(page);
      // 準備ができた時点で有効（地図の登録は準備の中で済む。後から有効にはならない）
      await page.waitForTimeout(500);
      expect(await cacheState(page)).toEqual({
        enabled: true,
        controlled: true
      });
    });
  }

  test("陽性対照: register() の完了を待たない経路では、install を遅らせると初回のキャッシュが効かない", async ({
    page,
    context
  }) => {
    await routeTiles(context);
    await breakServiceWorkerAwait(context, 1500);
    expect(await context.serviceWorkers().length).toBe(0);
    await openElementPage(page);
    await page.waitForTimeout(500);
    // 待たないので地図の登録が制御より先に走る
    expect((await cacheState(page)).enabled).toBe(false);
    // 制御が来た後でも（読み直すまで）戻らない
    await expect
      .poll(async () => (await cacheState(page)).controlled, { timeout: 20_000 })
      .toBe(true);
    expect((await cacheState(page)).enabled).toBe(false);
  });
});
