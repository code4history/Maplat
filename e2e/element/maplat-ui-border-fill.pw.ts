// 枠線（地図の範囲の表示）の塗りの e2e。demo/element.html（Core の <maplat-app> の上）で、重ねる地図の
// スライダーの矢印を実際に押して確かめる。
//
// 1.2.0 と同じく、古地図を見ている間も、塗るのは重ねる地図のスライダーの正面（中央）の地図の範囲だけ。
// スライダーを送ると、地図は替えずに、塗りだけが正面の地図へ移る（今の地図に固定しない）。
//
// 塗りは、<maplat-ui> が層 A の setEnvelopes に渡した指定（fill を持つ地図）で見る。
// 外部タイルは単色の PNG に差し替える（ネットワークに依らない）。
import { test, expect, type Page } from "@playwright/test";

/* eslint-disable @typescript-eslint/no-explicit-any */

const TILE_PNG = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP4//8/AwAI/AL+XJ/PQAAAAABJRU5ErkJggg==",
  "base64"
);
const EXTERNAL_TILES =
  /t\.tilemap\.jp|cyberjapandata\.gsi\.go\.jp|tile\.openstreetmap\.org|api\.mapbox\.com|mt\d?\.google/;

const ui = (page: Page) => page.locator("maplat-ui#ui");
const overlay = (page: Page) =>
  ui(page).locator('[part="map-slider"][data-kind="overlay"]');
const currentMap = (page: Page) =>
  page.evaluate(() => (window as any).__maplatUi.app.currentMapId as string);

/** 層 A の setEnvelopes に渡った最後の指定のうち、塗り（fill）を持つ地図と、枠線を描く地図。 */
const envelopes = (page: Page) =>
  page.evaluate(() => {
    const calls = (window as any).__envelopeCalls as any[][];
    const last = calls[calls.length - 1] ?? [];
    return {
      filled: last.filter(item => item.fill).map(item => item.mapID as string),
      drawn: last.map(item => item.mapID as string)
    };
  });

/** 重ねる地図のスライダーの正面（枠の中央にいちばん近い）のカードの地図。 */
const centerCard = (page: Page) =>
  page.evaluate(() => {
    const root = (window as any).__maplatUi.shadowRoot as ShadowRoot;
    const slider = root.querySelector(
      '[part="map-slider"][data-kind="overlay"]'
    ) as HTMLElement;
    const box = slider.getBoundingClientRect();
    const middle = box.left + box.width / 2;
    let best: { mapID: string; distance: number } | null = null;
    for (const card of slider.querySelectorAll<HTMLElement>(
      '[part~="map-slide"]'
    )) {
      const rect = card.getBoundingClientRect();
      const mapID = card.dataset.mapId;
      if (!mapID || rect.width === 0) continue;
      const distance = Math.abs(rect.left + rect.width / 2 - middle);
      if (!best || distance < best.distance) best = { mapID, distance };
    }
    return best?.mapID ?? null;
  });

test("古地図を見ている間も、枠線の塗りは重ねる地図のスライダーの正面の地図へ移る（今の地図に固定しない）", async ({
  page
}) => {
  const errors: string[] = [];
  page.on("pageerror", err => errors.push(String(err.stack ?? err)));
  await page.route(EXTERNAL_TILES, route =>
    route.fulfill({ status: 200, contentType: "image/png", body: TILE_PNG })
  );
  await page.goto("/demo/element.html");
  await expect(page.getByTestId("status")).toHaveAttribute(
    "data-state",
    "ready",
    { timeout: 90_000 }
  );
  await expect(ui(page).locator('[part="splash"]')).toBeHidden();

  // 層 A の setEnvelopes に渡る指定を記録する（元の口もそのまま呼ぶ）
  await page.evaluate(() => {
    const w = window as any;
    const app = w.__maplatUi.app;
    const original = app.setEnvelopes.bind(app);
    w.__envelopeCalls = [];
    app.setEnvelopes = (items: any[]) => {
      w.__envelopeCalls.push(items.map(item => ({ ...item })));
      return original(items);
    };
  });

  // 今の地図は古地図（重ねる地図のスライダーにある地図）
  const start = await currentMap(page);
  expect(await centerCard(page)).toBe(start);
  await page.evaluate(() => (window as any).__maplatUi.setShowBorder(true));
  await expect
    .poll(async () => (await envelopes(page)).filled)
    .toEqual([start]);
  const drawn = (await envelopes(page)).drawn;
  expect(drawn.length).toBeGreaterThan(1);

  // 矢印でスライダーを送る: 地図は替わらず、塗りだけが正面の地図へ移る
  const seen = [start];
  for (let step = 0; step < 2; step++) {
    await overlay(page).locator('[part="map-slider-next"]').click();
    await expect
      .poll(() => centerCard(page), { timeout: 10_000 })
      .not.toBe(seen[seen.length - 1]);
    const front = (await centerCard(page))!;
    expect(seen).not.toContain(front);
    await expect
      .poll(async () => (await envelopes(page)).filled, { timeout: 10_000 })
      .toEqual([front]);
    expect(await currentMap(page)).toBe(start);
    // 枠線は同じ地図を描いたまま（塗りだけが替わる）
    expect((await envelopes(page)).drawn).toEqual(drawn);
    seen.push(front);
  }

  // 戻すと、塗りも戻る
  await overlay(page).locator('[part="map-slider-prev"]').click();
  await expect
    .poll(async () => (await envelopes(page)).filled, { timeout: 10_000 })
    .toEqual([seen[1]]);
  expect(await centerCard(page)).toBe(seen[1]);
  expect(await currentMap(page)).toBe(start);
  expect(errors, errors.join("\n")).toEqual([]);
});
