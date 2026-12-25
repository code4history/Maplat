// <maplat-ui> の確認ページ（demo/element.html?app=animated-markers-sample）で、動くマーカー（iconAnimation）が
// 設定ファイルから <maplat-app> まで届いて動くことを確かめる。
//   - レイヤーに書いた pulse・マーカーに書いた ripple は動き、false と「選んだときだけ」は止まっている
//   - 「選んだときだけ」のマーカーは、選ぶと動き、選択を外すと止まる
//   - コマ送りの画像（sprite）のマーカーが動き、一覧と重なりのメニューには 1 コマ目だけが出る
//   - 「動きを減らす」設定では、どれも動かない
// 動きは、マーカーの周りを時間を空けて撮った写真が変わるかで見る（描き方そのものは @maplat/core の試験が見る）。
// 資料: public/apps/animated-markers-sample.json。外部への要求は出さない（タイルは単色の PNG に差し替える）。
import { test, expect, type Page } from "@playwright/test";

/* eslint-disable @typescript-eslint/no-explicit-any */

const TILE_PNG = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8/5+hHgAHggJ/PchI7wAAAABJRU5ErkJggg==",
  "base64"
);
const PAGE = "/demo/element.html?app=animated-markers-sample";

// 資料のマーカー（public/apps/animated-markers-sample.json と同じ位置）
const PULSE = [139.5309, 36.2497] as const;
const STILL = [139.5333, 36.2497] as const;
const RIPPLE = [139.5309, 36.2487] as const;
const SELECTED = [139.5333, 36.2487] as const;
const SPRITE = [139.5321, 36.2482] as const;

async function open(page: Page) {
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
  await page.goto(PAGE);
  await expect(page.getByTestId("status")).toHaveAttribute(
    "data-state",
    "ready",
    { timeout: 90_000 }
  );
}

/** マーカーの周り（地点の上 48 px・下 16 px・左右 20 px）を 8 枚撮り、違う写真の枚数を返す。1 なら止まっている。 */
async function frames(page: Page, at: readonly [number, number]) {
  const point = await page.evaluate(async ([lng, lat]) => {
    const ui = document.querySelector("maplat-ui") as any;
    return ui.app.lngLatToClientPoint(lng, lat);
  }, at);
  const clip = {
    x: Math.round(point.x) - 20,
    y: Math.round(point.y) - 48,
    width: 40,
    height: 64
  };
  const seen = new Set<string>();
  for (let i = 0; i < 8; i++) {
    seen.add((await page.screenshot({ clip })).toString("base64"));
    await page.waitForTimeout(130);
  }
  return seen.size;
}

/** 地図のタイルを描き終えて、動かないマーカーの周りが止まるまで待つ。 */
const settled = (page: Page) =>
  expect.poll(() => frames(page, STILL), { timeout: 30_000 }).toBe(1);

test("設定ファイルの iconAnimation が効く。false と「選んだときだけ」は止まっている", async ({
  page
}) => {
  test.setTimeout(150_000);
  await open(page);
  await settled(page);
  expect(await frames(page, PULSE)).toBeGreaterThan(2);
  expect(await frames(page, RIPPLE)).toBeGreaterThan(2);
  expect(await frames(page, SPRITE)).toBeGreaterThan(2);
  expect(await frames(page, SELECTED)).toBe(1);
});

test("コマ送りの画像のマーカーは、一覧と重なりのメニューに 1 コマ目だけを出す", async ({
  page
}, testInfo) => {
  test.setTimeout(150_000);
  await open(page);
  const ui = page.locator("maplat-ui");
  // 重なりのメニュー（祭りの会場ともう 1 件。本物の押下では重ねないので、イベントを出す）
  await page.evaluate(() => {
    const el = document.querySelector("maplat-ui") as any;
    const pois = el.app.listPoiLayers().flatMap((l: any) => l.pois);
    const pick = (id: string) =>
      el.app.getMarker(pois.find((p: any) => p.id === id).namespaceID);
    el.showMenu({
      items: ["place-festival", "place-reception"].map(id => {
        const poi = pick(id);
        return {
          icon: poi.icon ?? "img/stones.png",
          iconAnimation: poi.iconAnimation,
          text: id,
          html: false
        };
      })
    });
  });
  /** 絵の大きさと、元の画像の 1 コマ目との画素の差（ふつうの <img> なら差は null）。 */
  const compare = (icon: ReturnType<typeof ui.locator>) =>
    icon.evaluate(async (el: any) => {
      if (!(el instanceof HTMLCanvasElement))
        return { tag: el.tagName, width: el.naturalWidth, diff: null };
      const sheet = new Image();
      sheet.src = "img/animated_flag.png";
      await sheet.decode();
      const c = document.createElement("canvas");
      c.width = 40;
      c.height = 48;
      const ctx = c.getContext("2d")!;
      ctx.drawImage(sheet, 0, 0, 40, 48, 0, 0, 40, 48);
      const a = ctx.getImageData(0, 0, 40, 48).data;
      const b = el.getContext("2d")!.getImageData(0, 0, 40, 48).data;
      let diff = 0;
      let opaque = 0;
      for (let i = 0; i < a.length; i++) {
        diff += Math.abs(a[i] - b[i]);
        if (i % 4 === 3 && b[i] > 0) opaque++;
      }
      return {
        tag: el.tagName,
        width: el.width,
        height: el.height,
        diff: opaque > 100 ? diff : -1
      };
    });
  const first = { tag: "CANVAS", width: 40, height: 48, diff: 0 };
  const menuIcons = ui.locator('[part="poi-menu-item"] .icon');
  await expect(menuIcons).toHaveCount(2);
  await expect
    .poll(() => compare(menuIcons.first()), { timeout: 20_000 })
    .toEqual(first);
  await page.screenshot({ path: testInfo.outputPath("sprite-menu.png") });
  await page.keyboard.press("Escape");

  await ui.locator('[part="marker-list"] button').click();
  const row = ui.locator(
    '[part="marker-list-layer"]:has([data-poi-id$="place-festival"])'
  );
  await row.locator('[part="marker-list-layer-label"]').click();
  const icon = row.locator('[data-poi-id$="place-festival"] .icon');
  await expect.poll(() => compare(icon), { timeout: 20_000 }).toEqual(first);
  const box = (await icon.boundingBox())!;
  expect(Math.round(box.width)).toBe(32);
  expect(Math.round(box.height)).toBe(32);
  // ほかのマーカーは今までどおり <img>
  await expect(
    row.locator('[data-poi-id$="place-reception"] img.icon')
  ).toHaveCount(1);
  await page.screenshot({ path: testInfo.outputPath("sprite-list.png") });
});

test("「選んだときだけ」のマーカーは、選ぶと動き、選択を外すと止まる", async ({
  page
}) => {
  test.setTimeout(150_000);
  await open(page);
  await settled(page);
  const select = (id: string | null) =>
    page.evaluate(async key => {
      const ui = document.querySelector("maplat-ui") as any;
      if (key === null) {
        ui.app.unselectMarker();
        return;
      }
      const poi = ui.app
        .listPoiLayers()
        .flatMap((layer: any) => layer.pois)
        .find((p: any) => p.id === key);
      ui.app.selectMarker(poi.namespaceID ?? poi.id);
    }, id);
  await select("place-selected");
  await expect
    .poll(() => frames(page, SELECTED), { timeout: 20_000 })
    .toBeGreaterThan(2);
  await select(null);
  await expect.poll(() => frames(page, SELECTED), { timeout: 20_000 }).toBe(1);
});

test("「動きを減らす」設定では動かない", async ({ page }) => {
  test.setTimeout(150_000);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await open(page);
  await settled(page);
  expect(await frames(page, PULSE)).toBe(1);
  expect(await frames(page, RIPPLE)).toBe(1);
  expect(await frames(page, SPRITE)).toBe(1);
});
