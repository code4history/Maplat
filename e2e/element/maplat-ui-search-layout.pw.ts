// <maplat-ui> の確認ページ（demo/element.html?search=fake）で、検索のパネルの置き方を確かめる。
// 本物の位置検索のサービスは呼ばない: 提供元は、確認ページの見本（架空の場所を返し、通信しない）。
//   - 行を押して選んだ場所が、パネルに隠れていない範囲の中央の近くに来る（短い辺の 15% 以内）
//   - 下から出る板が開いている間は、地図の帰属表記の箱がどれも、板の上の端より上にある
// 4 つの画面の大きさ（390×844・768×1024・844×390・1280×800）で確かめる。
import { test, expect, type Page } from "@playwright/test";

/* eslint-disable @typescript-eslint/no-explicit-any */

const TILE_PNG = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8/5+hHgAHggJ/PchI7wAAAABJRU5ErkJggg==",
  "base64"
);
const EXTERNAL_IMAGES =
  /t\.tilemap\.jp|cyberjapandata\.gsi\.go\.jp|tile\.openstreetmap\.org/;
const FAKE_PAGE = "/demo/element.html?search=fake";

/** localhost 以外への要求を止め、タイル・画像を差し替える。 */
async function guardNetwork(page: Page) {
  await page.route("**/*", route => {
    const url = route.request().url();
    if (
      url.startsWith("http://localhost:") ||
      url.startsWith("http://127.0.0.1:")
    )
      return route.continue();
    return route.abort();
  });
  await page.route(EXTERNAL_IMAGES, route =>
    route.fulfill({ status: 200, contentType: "image/png", body: TILE_PNG })
  );
}

async function openPage(page: Page) {
  await page.goto(FAKE_PAGE);
  await expect(page.getByTestId("status")).toHaveAttribute(
    "data-state",
    "ready",
    { timeout: 90_000 }
  );
}

/** 検索して「見本城跡」の行を押す（開いた行の印の id を返す）。 */
async function searchAndSelect(page: Page) {
  await page.locator('[part="search"] button').click();
  await page.locator('[part="search-input"]').fill("見本");
  await page.keyboard.press("Enter");
  const row = page.locator('[part="search-result"]', { hasText: "見本城跡" });
  await expect(row).toBeVisible();
  await row.click();
  await expect(row).toHaveAttribute("aria-expanded", "true");
}

/**
 * 選んだ行の場所の画面上の位置と、パネルに隠れていない範囲の中央（画面の座標）。
 * 位置は、印の経緯度を層 A の lngLatToClientPoint で引く。
 */
async function measure(page: Page) {
  return page.evaluate(async () => {
    const ui = (window as any).__maplatUi;
    const app = ui.app;
    const root = ui.shadowRoot as ShadowRoot;
    const li = root.querySelector(
      'li.search-item:has(button[aria-expanded="true"])'
    ) as HTMLElement;
    const lnglat = app.getMarker(li.dataset.poiId!).lnglat as [number, number];
    const at = await app.lngLatToClientPoint(lnglat[0], lnglat[1]);
    const map = app.getBoundingClientRect();
    const panel = root.querySelector(".search-panel")!.getBoundingClientRect();
    const sheet = panel.left <= map.left + 1 && panel.right >= map.right - 1;
    const area = sheet
      ? {
          l: map.left,
          t: map.top,
          r: map.right,
          b: Math.min(map.bottom, panel.top)
        }
      : {
          l: Math.max(map.left, panel.right),
          t: map.top,
          r: map.right,
          b: map.bottom
        };
    return {
      at: at as { x: number; y: number },
      center: { x: (area.l + area.r) / 2, y: (area.t + area.b) / 2 },
      short: Math.min(map.width, map.height),
      sheet
    };
  });
}

const SIZES = [
  { name: "390×844（スマートフォン・縦）", w: 390, h: 844, touch: true },
  { name: "768×1024（タブレット・縦）", w: 768, h: 1024, touch: true },
  { name: "844×390（スマートフォン・横）", w: 844, h: 390, touch: true },
  { name: "1280×800（広い画面）", w: 1280, h: 800, touch: false }
];

for (const size of SIZES) {
  test.describe(`検索のパネルの置き方 ${size.name}`, () => {
    test.use({
      viewport: { width: size.w, height: size.h },
      hasTouch: size.touch,
      isMobile: size.touch
    });

    test("選んだ場所が、隠れていない範囲の中央の近く（短い辺の 15% 以内）に来る", async ({
      page
    }) => {
      await guardNetwork(page);
      await openPage(page);
      await searchAndSelect(page);
      // 層 A の動きと、こちらの寄せ直しが終わるのを待つ（測って、近くに来るまで）
      await expect
        .poll(
          async () => {
            const m = await measure(page);
            return (
              Math.hypot(m.at.x - m.center.x, m.at.y - m.center.y) / m.short
            );
          },
          { timeout: 20_000, intervals: [300] }
        )
        .toBeLessThanOrEqual(0.15);
      // 動きが止まった後も、近いまま
      await page.waitForTimeout(1500);
      const m = await measure(page);
      expect(
        Math.hypot(m.at.x - m.center.x, m.at.y - m.center.y) / m.short
      ).toBeLessThanOrEqual(0.15);
    });
  });
}

/** 下から出る板になる幅（600 未満と、縦長の 900 まで）で、帰属表記の箱が板の上にある。 */
const SHEET_SIZES = [
  { w: 390, h: 844 },
  { w: 599, h: 900 },
  { w: 768, h: 1024 },
  { w: 900, h: 1200 }
];
for (const size of SHEET_SIZES) {
  test.describe(`下から出る板と帰属表記 ${size.w}×${size.h}`, () => {
    test.use({
      viewport: { width: size.w, height: size.h },
      hasTouch: true,
      isMobile: true
    });

    test("帰属表記の箱は、どれも板の上の端より上にある（行を開いた後・経路の表示でも）", async ({
      page
    }) => {
      await guardNetwork(page);
      await openPage(page);
      await searchAndSelect(page);
      const check = async () => {
        const r = await page.evaluate(() => {
          const ui = (window as any).__maplatUi;
          const panel = ui.shadowRoot
            .querySelector(".search-panel")
            .getBoundingClientRect();
          const boxes = Array.from(
            ui.app.querySelectorAll(".maplat-attribution-text")
          ).map((el: any) => el.getBoundingClientRect() as DOMRect);
          return {
            panelTop: panel.top,
            boxes: boxes
              .filter(b => b.width > 0 && b.height > 0)
              .map(b => ({ top: b.top, bottom: b.bottom }))
          };
        });
        expect(r.boxes.length).toBeGreaterThanOrEqual(2);
        for (const box of r.boxes)
          expect(box.bottom).toBeLessThanOrEqual(r.panelTop + 1);
      };
      await expect
        .poll(
          async () => {
            try {
              await check();
              return true;
            } catch {
              return false;
            }
          },
          { timeout: 10_000 }
        )
        .toBe(true);
      // 経路の表示（板の高さが変わる）でも
      await page.locator('[part="route-open"]').first().click();
      await expect(page.locator('[part="route-title"]')).toBeVisible();
      await page.waitForTimeout(1500);
      await expect
        .poll(
          async () => {
            try {
              await check();
              return true;
            } catch {
              return false;
            }
          },
          { timeout: 10_000 }
        )
        .toBe(true);
    });
  });
}
