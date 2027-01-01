// PWA のアプリ（?pwa）で、圏外になってから初めて「この地図について」を開いても、本文の画像が出ることを確かめる。
// 画像は開くまで読まれないので、準備ができた時に先に読み、Service Worker が残す（src/service-worker の img/・imgs/）。
// 確認ページは vite が配り、その部品は Service Worker に残らないので、ページを読み直さずに通信だけを切る。
import { test, expect } from "@playwright/test";

test.use({ serviceWorkers: "allow" });

const TILE_PNG = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8/5+hHgAHggJ/PchI7wAAAABJRU5ErkJggg==",
  "base64"
);

test("通信を切ってから初めて開いても、本文の画像が出る", async ({
  page,
  context
}) => {
  await context.route(
    url => !/^(localhost|127\.0\.0\.1)$/.test(url.hostname),
    route =>
      route.fulfill({ status: 200, contentType: "image/png", body: TILE_PNG })
  );
  // 言語ごとに別の画像（英語の画像はクエリつき。圏外で言語を替えても出る）
  await context.route("**/apps/about-sample.json", async route => {
    const response = await route.fetch();
    const app = await response.json();
    app.about.body.en = "![English](img/aoume.jpg?v=2)";
    await route.fulfill({ response, json: app });
  });
  await page.goto("/demo/element.html?app=about-sample&pwa");
  await expect(page.getByTestId("status")).toHaveAttribute(
    "data-state",
    "ready",
    { timeout: 90_000 }
  );
  await expect
    .poll(
      () =>
        page.evaluate(async () => {
          const cache = await caches.open("resourcesCache");
          const urls = (await cache.keys()).map(r => r.url);
          return ["img/atago_shrine.jpg", "img/aoume.jpg?v=2"].every(name =>
            urls.some(url => url.endsWith(name))
          );
        }),
      { timeout: 30_000 }
    )
    .toBe(true);
  await context.setOffline(true);
  await page.locator("maplat-ui .ctl-about button").click();
  const img = page.locator("maplat-ui .about-body img");
  await expect
    .poll(() => img.evaluate(el => (el as HTMLImageElement).naturalWidth))
    .toBeGreaterThan(0);
  await page.evaluate(() =>
    document.querySelector("maplat-ui")!.setAttribute("lang", "en")
  );
  await expect(img).toHaveAttribute("alt", "English");
  await expect
    .poll(() => img.evaluate(el => (el as HTMLImageElement).naturalWidth))
    .toBeGreaterThan(0);
});
