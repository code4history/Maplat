// <maplat-ui> の確認ページ（demo/element.html?search=fake&memo=1）で、検索結果を地図メモへ取り込む操作を確かめる。
// 提供元は確認ページの見本（架空の場所を返し、通信しない）。本物の位置検索のサービスは呼ばない。
//   - 結果の行を開くと「メモに追加」が出る（enable-memo のときだけ）。押すと、題・補足・出典・位置のメモが入り、
//     知らせと地図の印が出る
//   - 同じ結果は 2 回足さず知らせる・上限（500 件）なら理由を出す
//   - 地図のマーカーの当たりも取り込める
//   - 狭い画面（390×844）とデスクトップ幅で、ボタンが画面に収まり、押しやすい高さ（36px 以上）で、隠れない
// 画面の写真の保存先は環境変数 MAPLAT_UI_SHOTS_DIR（無ければ撮らない）。
import { test, expect, type Page } from "@playwright/test";
import { mkdirSync } from "node:fs";
import { join } from "node:path";

/* eslint-disable @typescript-eslint/no-explicit-any */

const TILE_PNG = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8/5+hHgAHggJ/PchI7wAAAABJRU5ErkJggg==",
  "base64"
);
const EXTERNAL_IMAGES =
  /t\.tilemap\.jp|cyberjapandata\.gsi\.go\.jp|tile\.openstreetmap\.org/;

const PAGE = "/demo/element.html?search=fake&memo=1";
const NO_MEMO_PAGE = "/demo/element.html?search=fake";
const MARKERS_PAGE = "/demo/element.html?search=1&memo=1";
const SHOTS = process.env.MAPLAT_UI_SHOTS_DIR;
const NARROW = { width: 390, height: 844 };
const DESKTOP = { width: 1280, height: 800 };

async function shot(page: Page, name: string) {
  if (!SHOTS) return;
  mkdirSync(SHOTS, { recursive: true });
  await page.screenshot({ path: join(SHOTS, `${name}.png`) });
}

async function guardNetwork(page: Page) {
  const strayHits: string[] = [];
  await page.route("**/*", route => {
    const url = route.request().url();
    if (
      url.startsWith("http://localhost:") ||
      url.startsWith("http://127.0.0.1:") ||
      url.startsWith("blob:") ||
      url.startsWith("data:")
    )
      return route.continue();
    strayHits.push(url);
    return route.abort();
  });
  await page.route(EXTERNAL_IMAGES, route =>
    route.fulfill({ status: 200, contentType: "image/png", body: TILE_PNG })
  );
  return strayHits;
}

async function openPage(page: Page, url = PAGE) {
  await page.goto(url);
  await expect(page.getByTestId("status")).toHaveAttribute(
    "data-state",
    "ready",
    { timeout: 90_000 }
  );
}

const searchButton = (page: Page) => page.locator('[part="search"] button');
const input = (page: Page) => page.locator('[part="search-input"]');
const rowOf = (page: Page, name: string) =>
  page.locator('[part="search-result"]', { hasText: name });
const addButton = (page: Page) => page.locator('[part="search-add-memo"]');
const toast = (page: Page) => page.locator(".toast, [part='toast']").first();
const memoCount = (page: Page) =>
  page.evaluate(
    () =>
      (window as any).__maplatUi.app.getPoiLayer("maplat-ui-memo")?.pois
        .length ?? 0
  );
const storedMemos = (page: Page) =>
  page.evaluate(() => {
    const key = Object.keys(localStorage).find(k =>
      k.startsWith("maplat-memo:v1:")
    );
    return key ? JSON.parse(localStorage.getItem(key)!).memos : [];
  });

async function search(page: Page, text: string) {
  await searchButton(page).click();
  await input(page).fill(text);
  await input(page).press("Enter");
}

for (const [label, viewport] of [
  ["narrow", NARROW],
  ["desktop", DESKTOP]
] as const) {
  test.describe(`検索結果 → 地図メモ（${label}）`, () => {
    test.use({ viewport });

    test("結果を開いて「メモに追加」→ メモに入り、知らせと地図の印が出る・同じ結果は足さない", async ({
      page
    }) => {
      const stray = await guardNetwork(page);
      await openPage(page);
      await search(page, "見本");
      await expect(rowOf(page, "見本城跡")).toBeVisible({ timeout: 15_000 });
      await rowOf(page, "見本城跡").click();
      const add = addButton(page);
      await expect(add).toBeVisible();
      await expect(add).toHaveText("メモに追加");
      // 押しやすい高さで、画面に収まり、ほかの部品に隠れない
      const box = (await add.boundingBox())!;
      expect(box.height).toBeGreaterThanOrEqual(36);
      expect(box.x).toBeGreaterThanOrEqual(0);
      expect(box.x + box.width).toBeLessThanOrEqual(viewport.width);
      expect(box.y + box.height).toBeLessThanOrEqual(viewport.height);
      const centre = { x: box.x + box.width / 2, y: box.y + box.height / 2 };
      expect(
        await page.evaluate(({ x, y }) => {
          const ui = (window as any).__maplatUi as HTMLElement;
          const hit = ui.shadowRoot!.elementFromPoint(x, y);
          return !!hit?.closest('[part~="search-add-memo"]');
        }, centre)
      ).toBe(true);
      await shot(page, `search-memo-${label}-1-row`);
      await add.click();
      await expect(toast(page)).toContainText("見本城跡");
      await expect(toast(page)).toContainText("追加");
      await expect.poll(() => memoCount(page)).toBe(1);
      const [memo] = await storedMemos(page);
      expect(memo.title).toBe("見本城跡");
      expect(memo.body).toContain("見本市城町");
      expect(memo.body).toContain("帰属表記: © 見本の地図データ");
      expect(memo.lnglat[0]).toBeCloseTo(139.5352, 4);
      expect(memo.lnglat[1]).toBeCloseTo(36.2462, 4);
      await shot(page, `search-memo-${label}-2-added`);
      // 押した場所のそばで「追加済み」になり、押せない
      await expect(add).toHaveText("メモに追加済み");
      await expect(add).toHaveAttribute("aria-disabled", "true");
      // 押した後もフォーカスは外れない
      await expect(add).toBeFocused();
      // 押し直しても足さない
      await add.click({ force: true });
      expect(await storedMemos(page)).toHaveLength(1);
      // 行を閉じて開き直すと、最初から「追加済み」（足さない）
      await rowOf(page, "見本城跡").click();
      await rowOf(page, "見本城跡").click();
      await expect(add).toHaveText("メモに追加済み");
      await add.click({ force: true });
      expect(await storedMemos(page)).toHaveLength(1);
      expect(await memoCount(page)).toBe(1);
      await shot(page, `search-memo-${label}-3-duplicate`);
      expect(stray).toEqual([]);
    });

    test("上限（500 件）なら足さず、理由を出す", async ({ page }) => {
      await guardNetwork(page);
      await openPage(page);
      await page.evaluate(() => {
        const memos = Array.from({ length: 500 }, (_, i) => ({
          id: `m${i}`,
          title: `m${i}`,
          body: "",
          lnglat: [139, 35],
          createdAt: "2027-02-01T00:00:00Z",
          updatedAt: "2027-02-01T00:00:00Z"
        }));
        const key = "maplat-memo:v1:sample";
        localStorage.setItem(
          key,
          JSON.stringify({ version: 1, visible: true, memos })
        );
        window.dispatchEvent(new StorageEvent("storage", { key }));
      });
      await search(page, "見本");
      await rowOf(page, "見本城跡").click();
      await addButton(page).click();
      await expect(toast(page)).toContainText("500");
      expect(await storedMemos(page)).toHaveLength(500);
      await shot(page, `search-memo-${label}-4-limit`);
    });
  });
}

test("地図のマーカーの当たりも、メモに取り込める", async ({ page }) => {
  await guardNetwork(page);
  await openPage(page, MARKERS_PAGE);
  await searchButton(page).click();
  await input(page).fill("寺");
  await input(page).press("Enter");
  const first = page.locator('[part="search-result"]').first();
  await expect(first).toBeVisible({ timeout: 15_000 });
  const name = (await first.locator(".name").textContent())!;
  await first.click();
  await addButton(page).click();
  await expect.poll(() => memoCount(page)).toBe(1);
  const [memo] = await storedMemos(page);
  expect(memo.title).toBe(name);
  await expect(toast(page)).toContainText("追加");
});

test("enable-memo が無ければ「メモに追加」は出ない", async ({ page }) => {
  await guardNetwork(page);
  await openPage(page, NO_MEMO_PAGE);
  await search(page, "見本");
  await rowOf(page, "見本城跡").click();
  await expect(
    page.locator('[part="search-result-detail"]:not([hidden])')
  ).toBeVisible();
  await expect(addButton(page)).toHaveCount(0);
});
