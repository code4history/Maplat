// デモ（`/index.html`。起動の指定は demo/dev.ts）で、地図の範囲外の知らせ（トースト）が出ることの e2e。
//
// 広い地図の上で遠くへ動かしてから狭い古地図へ切り替えると、視点が行き先の範囲の外になる。このとき
// デモでも、トーストで知らせて標準位置へ戻る。
// デモの起動の指定に `presentationMode: true` があると、この知らせは出ない（presentation-mode は
// 範囲外の知らせを出さない指定）。デモで範囲外の動きを確かめられるように、その指定を置かない。
//
// 外部タイルは単色の PNG に差し替える（ネットワークに依らない）。
/* eslint-disable @typescript-eslint/no-explicit-any */
import { test, expect, type Page } from "@playwright/test";

// デモは pwaManifest: true（Service Worker を登録する）。この試験は Service Worker に依らないので止める
test.use({ serviceWorkers: "block" });

const TILE_PNG = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP4//8/AwAI/AL+XJ/PQAAAAABJRU5ErkJggg==",
  "base64"
);
const EXTERNAL_TILES =
  /t\.tilemap\.jp|cyberjapandata\.gsi\.go\.jp|tile\.openstreetmap\.org|api\.mapbox\.com|mt\d?\.google/;

/** 広い地図の上のこの位置から狭い地図へ切り替えると、視点が行き先の範囲の外になる。 */
const WIDE_MAP = "kanto_rapid-900913";
const NARROW_MAP = "zendoji_garan";
const FAR_FROM_NARROW = { longitude: 139.47, latitude: 36.27, mercZoom: 14 };

const toast = (page: Page) => page.locator('maplat-ui [part="toast"]');
const center = (page: Page) =>
  page.evaluate(() => {
    const { x, y } = (document.querySelector("maplat-ui") as any).app.viewpoint;
    return { x, y } as { x: number; y: number };
  });
const changeMap = (page: Page, mapID: string) =>
  page.evaluate(async id => {
    await (document.querySelector("maplat-ui") as any).app.changeMap(id);
  }, mapID);

test("デモで地図を切り替えて視点が範囲外になると、トーストで知らせて標準位置へ戻る", async ({
  page
}) => {
  test.setTimeout(240_000);
  const errors: string[] = [];
  page.on("pageerror", err => errors.push(String(err.stack ?? err)));
  await page.route(EXTERNAL_TILES, route =>
    route.fulfill({ status: 200, contentType: "image/png", body: TILE_PNG })
  );
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto("/index.html?appid=sample&lang=ja");
  await expect(page.locator("#status")).toHaveText(
    /^READY appid=sample lang=ja$/,
    { timeout: 120_000 }
  );
  await page.waitForFunction(
    () =>
      (document.querySelector("maplat-ui") as any)?.ready?.then?.(() => true),
    null,
    { timeout: 120_000 }
  );
  // デモの <maplat-ui> は presentation-mode で起動していない（落ちても続けて、知らせが出るかまで見る）
  expect
    .soft(
      await page.evaluate(() => {
        const ui = document.querySelector("maplat-ui") as any;
        return {
          attribute: ui.hasAttribute("presentation-mode"),
          property: ui.presentationMode === true
        };
      })
    )
    .toEqual({ attribute: false, property: false });

  // 狭い古地図の標準位置を控える
  await changeMap(page, NARROW_MAP);
  await page.waitForTimeout(1000);
  const home = await center(page);

  // 広い地図で遠くへ動かしてから、狭い古地図へ切り替える
  await changeMap(page, WIDE_MAP);
  await page.evaluate(view => {
    (document.querySelector("maplat-ui") as any).app.setViewpoint(view);
  }, FAR_FROM_NARROW);
  await page.waitForTimeout(500);
  const far = await center(page);
  expect(Math.hypot(far.x - home.x, far.y - home.y)).toBeGreaterThan(100);
  await expect(toast(page)).not.toHaveClass(/show/);
  await page.evaluate(() => {
    const w = window as any;
    w.__outOfMap = 0;
    (document.querySelector("maplat-ui") as any).app.addEventListener(
      "outOfMap",
      () => (w.__outOfMap += 1)
    );
  });
  await changeMap(page, NARROW_MAP);

  // 範囲外になったこと（層 A の outOfMap）と、その知らせのトースト
  await expect
    .poll(() => page.evaluate(() => (window as any).__outOfMap))
    .toBe(1);
  await expect(toast(page)).toHaveClass(/show/);
  await expect(toast(page)).toBeVisible();
  await expect(toast(page)).toHaveText(
    await page.evaluate(
      () =>
        (document.querySelector("maplat-ui") as any).t(
          "app.out_of_map_area"
        ) as string
    )
  );
  // GPS のモーダルではなくトーストで知らせる
  await expect(page.locator('maplat-ui [part="gps-modal"]')).toBeHidden();
  // 標準位置へ戻る
  await expect
    .poll(
      async () => {
        const now = await center(page);
        return Math.hypot(now.x - home.x, now.y - home.y);
      },
      { timeout: 20_000 }
    )
    .toBeLessThan(1);
  expect(errors, errors.join("\n")).toEqual([]);
});
