// 表記レイヤーの件数の上限いっぱい（3,000 件）で、起動が間に合うこと（上限の件数で ready になること）を固定する。
// 設定ファイルの annotations を、同じ見本の設定の上に生成して差し替える（地名は架空。文字はすべて別の値＝最悪の場合）。
// 合否は緩い上限（30 秒）だけで、表記の無い同じ設定との差（ready の増分）は数字として出す。
// 起動までの時間は環境変数 MAPLAT_UI_LOAD_COUNTS（例 "133,300"）で測れる。
import { test, expect } from "@playwright/test";
import {
  ANNOTATION_MAX_ITEMS,
  ANNOTATION_MAX_ITEMS_PER_LAYER
} from "../../src/headless/annotation";

/* eslint-disable @typescript-eslint/no-explicit-any */

const TILE_PNG = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8/5+hHgAHggJ/PchI7wAAAABJRU5ErkJggg==",
  "base64"
);
const EXTERNAL_IMAGES =
  /t\.tilemap\.jp|cyberjapandata\.gsi\.go\.jp|tile\.openstreetmap\.org/;
const PAGE = "/demo/element.html?app=annotation-sample";

/** 見本の設定の annotations を、total 件（上限のレイヤー数に分けて）に差し替える。 */
function generate(total: number, perLayer: number) {
  const layers: unknown[] = [];
  let made = 0;
  for (let l = 0; made < total; l++) {
    const items: unknown[] = [];
    while (items.length < perLayer && made < total) {
      const i = made++;
      items.push({
        text: {
          ja: `見本地名${i}`,
          en: `Sample place ${i}`
        },
        desc: i % 5 === 0 ? { ja: `見本の説明${i}` } : undefined,
        lnglat: [
          139.5321 + ((i % 60) - 30) * 0.0004,
          36.2493 + (Math.floor(i / 60) - 25) * 0.0003
        ]
      });
    }
    layers.push({ id: `load${l}`, name: `見本${l}`, items });
  }
  return layers;
}

const counts = (process.env.MAPLAT_UI_LOAD_COUNTS ?? "")
  .split(",")
  .map(s => Number(s.trim()))
  .filter(n => n > 0);

async function measure(page: any, total: number, perLayer: number) {
  const base = await (
    await page.request.get("/apps/annotation-sample.json")
  ).json();
  base.annotations = total > 0 ? generate(total, perLayer) : [];
  await page.route("**/apps/annotation-sample.json", (route: any) =>
    route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify(base)
    })
  );
  await page.route(EXTERNAL_IMAGES, (route: any) =>
    route.fulfill({ status: 200, contentType: "image/png", body: TILE_PNG })
  );
  const started = Date.now();
  await page.goto(PAGE);
  await expect(page.getByTestId("status")).toHaveAttribute(
    "data-state",
    "ready",
    { timeout: 110_000 }
  );
  // 層 A の文字のレイヤーが受け取った件数
  const shown = await page.evaluate(() =>
    (window as any).__maplatUi.app
      .listTextLayers()
      .filter((l: any) => l.id.startsWith("maplat-ui-annotation:"))
      .reduce((n: number, l: any) => n + l.count, 0)
  );
  // 画面の応答が戻るまで（主スレッドが詰まっていないこと）を含めて測る
  const ms = Date.now() - started;
  return { ms, shown };
}

for (const total of counts) {
  test(`計測: 表記 ${total} 件で ready になるまで`, async ({ page }) => {
    const { ms, shown } = await measure(page, total, 200);
    console.log(`LOAD total=${total} ready_ms=${ms} shown=${shown}`);
    expect(shown).toBeGreaterThan(0);
  });
}

test("上限いっぱいの表記（全体の上限・1 レイヤーの上限）で、起動が 30 秒以内に済む。表記の無い設定との差を出す", async ({
  page
}) => {
  const baseline = await measure(page, 0, 1);
  const { ms, shown } = await measure(
    page,
    ANNOTATION_MAX_ITEMS,
    ANNOTATION_MAX_ITEMS_PER_LAYER
  );
  console.log(
    `LOAD max total=${ANNOTATION_MAX_ITEMS} ready_ms=${ms} baseline_ms=${baseline.ms} delta_ms=${ms - baseline.ms} shown=${shown}`
  );
  expect(shown).toBe(ANNOTATION_MAX_ITEMS);
  expect(ms).toBeLessThan(30_000);
});

test("設定に上限を大きく超える件数（4,000 件）があっても、上限の件数だけを出して起動する", async ({
  page
}) => {
  const { ms, shown } = await measure(
    page,
    ANNOTATION_MAX_ITEMS + 1000,
    ANNOTATION_MAX_ITEMS_PER_LAYER
  );
  console.log(
    `LOAD over total=${ANNOTATION_MAX_ITEMS + 1000} ready_ms=${ms} shown=${shown}`
  );
  expect(shown).toBe(ANNOTATION_MAX_ITEMS);
  expect(ms).toBeLessThan(30_000);
});
