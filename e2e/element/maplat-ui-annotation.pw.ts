// <maplat-ui> の確認ページ（demo/element.html?app=annotation-sample）で、表記レイヤー（設定ファイルの annotations）を確かめる。
// 見本の設定は public/apps/annotation-sample.json（架空の地名。ふつうのマーカー 1 つと、表記のレイヤー 2 つ）。
//   - 表記（文字）が地図に出る・言語（lang）を替えると文字が替わる
//   - 表記のレイヤーは、マーカーの一覧に「表記」の札つきで並び、POI のレイヤーと独立に切り替わる
//   - 拡大すると、拡大の範囲を持つ表記が出る（範囲の外でも、レイヤーは在って中身だけが空）
//   - 隠した表記のレイヤーは、拡大の範囲の外へ引いても状態 URL に残り、その URL を開き直して拡大すると隠れたまま
//   - 説明のある表記は押すと説明が開き、文字だけの表記は押しても何も開かない
//   - 表記の無いアプリ（既定の見本）では何も足されず、一覧も変わらない
//   - 狭い画面（390×844）とデスクトップ幅で、一覧の行・スイッチが画面に収まり、押しやすい高さ（36px 以上）
//   - 外へ取りに行かない（地図の画像以外の通信が無い）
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

const PAGE = "/demo/element.html?app=annotation-sample";
const PLAIN_PAGE = "/demo/element.html";
const SHOTS = process.env.MAPLAT_UI_SHOTS_DIR;
const NARROW = { width: 390, height: 844 };
const DESKTOP = { width: 1280, height: 800 };
const TR = "maplat-ui-annotation:translation";
const GUIDE = "maplat-ui-annotation:guide";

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

const decode = (url: string) =>
  decodeURIComponent(url.replace("data:image/svg+xml,", ""));
/** 層 A の POI レイヤーの写し（id・hide・各 POI の id と画像の文字）。 */
const layerOf = (page: Page, key: string) =>
  page.evaluate(k => {
    const layer = (window as any).__maplatUi.app.getPoiLayer(k);
    return layer
      ? {
          hide: layer.hide === true,
          name: layer.name,
          pois: layer.pois.map((p: any) => ({ id: p.id, icon: p.icon }))
        }
      : null;
  }, key);
const labelsOf = async (page: Page, key: string) =>
  ((await layerOf(page, key))?.pois ?? []).map((p: any) => decode(p.icon));
const setLang = (page: Page, lang: string) =>
  page.evaluate(l => (window as any).__maplatUi.setAttribute("lang", l), lang);
const listButton = (page: Page) => page.locator('[part="marker-list"] button');
const listModal = (page: Page) => page.locator('[part="marker-list-modal"]');
const rowOf = (page: Page, key: string) =>
  page.locator(`[part="marker-list-layer"][data-layer-key="${key}"]`);

for (const [label, viewport] of [
  ["narrow", NARROW],
  ["desktop", DESKTOP]
] as const) {
  test.describe(`表記レイヤー（${label}）`, () => {
    test.use({ viewport });

    test("表記が地図に出て、言語を替えると文字が替わる。ふつうのマーカーはそのまま", async ({
      page
    }) => {
      const stray = await guardNetwork(page);
      await openPage(page);
      const ja = await labelsOf(page, TR);
      expect(ja).toHaveLength(3);
      expect(ja[0]).toContain("見本城跡");
      expect(ja[2]).toContain("商店街");
      // 拡大の範囲を持つレイヤーは、今の拡大では中身が空（レイヤーは在る）
      expect((await layerOf(page, GUIDE))?.pois).toEqual([]);
      // ふつうのマーカーのレイヤーは、表記と別に在る
      expect(
        await page.evaluate(
          () => (window as any).__maplatUi.app.getPoiLayer("main").pois.length
        )
      ).toBe(1);
      await shot(page, `annotation-${label}-1-ja`);

      await setLang(page, "en");
      await expect
        .poll(async () => (await labelsOf(page, TR))[0] ?? "")
        .toContain("Sample Castle Ruins");
      const en = await labelsOf(page, TR);
      expect(en[1]).toContain("Sample Shrine");
      expect(en[2]).toContain("Shopping Street");
      expect((await layerOf(page, TR))!.name.en).toBe(
        "Place name translations"
      );
      await shot(page, `annotation-${label}-2-en`);

      await setLang(page, "ja");
      await expect
        .poll(async () => (await labelsOf(page, TR))[0] ?? "")
        .toContain("見本城跡");
      expect(stray).toEqual([]);
    });

    test("マーカーの一覧に「表記」の札つきで並び、POI のレイヤーと独立に切り替わる", async ({
      page
    }) => {
      await guardNetwork(page);
      await openPage(page);
      await listButton(page).click();
      await expect(listModal(page)).toBeVisible();
      const rows = listModal(page).locator('[part="marker-list-layer"]');
      expect(
        await rows.evaluateAll(r =>
          r.map(x => (x as HTMLElement).dataset.layerKey)
        )
      ).toEqual(["main", TR]);
      const row = rowOf(page, TR);
      await expect(row.locator(".layer-row .name")).toHaveText("地名の翻訳");
      await expect(row.locator('[part="marker-list-layer-kind"]')).toHaveText(
        "表記"
      );
      await expect(
        rowOf(page, "main").locator('[part="marker-list-layer-kind"]')
      ).toHaveCount(0);
      await shot(page, `annotation-${label}-3-list`);

      // 行・スイッチは画面に収まり、押しやすい高さ
      for (const target of [
        row.locator('[part="marker-list-layer-label"]'),
        row.locator(".switch")
      ]) {
        const box = (await target.boundingBox())!;
        expect(box.height).toBeGreaterThanOrEqual(28);
        expect(box.x).toBeGreaterThanOrEqual(0);
        expect(box.x + box.width).toBeLessThanOrEqual(viewport.width);
        expect(box.y + box.height).toBeLessThanOrEqual(viewport.height);
      }
      const labelBox = (await row
        .locator('[part="marker-list-layer-label"]')
        .boundingBox())!;
      expect(labelBox.height).toBeGreaterThanOrEqual(36);

      // 表記だけを隠す: ふつうのマーカーのレイヤーは出たまま
      const trSwitch = row.locator('[part="marker-list-layer-switch"]');
      await trSwitch.click();
      await expect(trSwitch).not.toBeChecked();
      await expect.poll(async () => (await layerOf(page, TR))?.hide).toBe(true);
      expect((await layerOf(page, "main"))?.hide).toBe(false);
      expect(
        await page.evaluate(() =>
          String((window as any).__maplatUi.app.state.hideLayer ?? "")
        )
      ).toContain(TR);
      // 言語を替えて作り直しても、隠した状態は保たれる
      await setLang(page, "en");
      await expect(row.locator(".layer-row .name")).toHaveText(
        "Place name translations"
      );
      await expect(row.locator('[part="marker-list-layer-kind"]')).toHaveText(
        "Labels"
      );
      expect((await layerOf(page, TR))?.hide).toBe(true);
      await shot(page, `annotation-${label}-4-hidden-en`);
      await trSwitch.click();
      await expect
        .poll(async () => (await layerOf(page, TR))?.hide)
        .toBe(false);

      // ふつうのマーカーだけを隠す: 表記は出たまま
      const mainSwitch = rowOf(page, "main").locator(
        '[part="marker-list-layer-switch"]'
      );
      await mainSwitch.click();
      await expect
        .poll(async () => (await layerOf(page, "main"))?.hide)
        .toBe(true);
      expect((await layerOf(page, TR))?.hide).toBe(false);
      await shot(page, `annotation-${label}-5-poi-hidden`);
    });

    test("拡大すると、拡大の範囲を持つ表記が出て、戻すと消える", async ({
      page
    }) => {
      await guardNetwork(page);
      await openPage(page);
      expect((await layerOf(page, GUIDE))?.pois).toEqual([]);
      await page.evaluate(() =>
        (window as any).__maplatUi.app.setViewpoint({
          longitude: 139.529,
          latitude: 36.25,
          mercZoom: 17
        })
      );
      await expect
        .poll(async () => (await layerOf(page, GUIDE))?.pois.length)
        .toBe(1);
      await shot(page, `annotation-${label}-6-zoomed`);
      await page.evaluate(() =>
        (window as any).__maplatUi.app.setViewpoint({ mercZoom: 18.5 })
      );
      await expect
        .poll(async () => (await layerOf(page, GUIDE))?.pois.length)
        .toBe(2);
      await page.evaluate(() =>
        (window as any).__maplatUi.app.setViewpoint({ mercZoom: 14 })
      );
      await expect
        .poll(async () => (await layerOf(page, GUIDE))?.pois.length)
        .toBe(0);
    });

    test("隠した表記は、拡大の範囲の外へ引いても状態 URL に残り、URL を開き直して拡大すると隠れたまま", async ({
      page
    }) => {
      await guardNetwork(page);
      await openPage(page);
      const zoomTo = (mercZoom: number) =>
        page.evaluate(
          z => (window as any).__maplatUi.app.setViewpoint({ mercZoom: z }),
          mercZoom
        );
      const viewUrl = () =>
        page.evaluate(() => (window as any).__maplatUi.getShareUrl("view"));
      await zoomTo(17);
      await expect
        .poll(async () => (await layerOf(page, GUIDE))?.pois.length)
        .toBe(1);
      // 一覧のスイッチで隠す
      await listButton(page).click();
      const sw = rowOf(page, GUIDE).locator(
        '[part="marker-list-layer-switch"]'
      );
      await sw.click();
      await expect
        .poll(async () => (await layerOf(page, GUIDE))?.hide)
        .toBe(true);
      // 範囲の外へ引く: 中身は空でも、隠した状態は状態 URL に残る
      await zoomTo(12);
      await expect
        .poll(async () => (await layerOf(page, GUIDE))?.pois.length)
        .toBe(0);
      expect((await layerOf(page, GUIDE))?.hide).toBe(true);
      const url = await viewUrl();
      expect(decodeURIComponent(url)).toContain(`hl:${GUIDE}`);
      // その URL を開き直して拡大すると、隠れたまま
      await page.goto("about:blank");
      await guardNetwork(page);
      await page.goto(url);
      await expect(page.getByTestId("status")).toHaveAttribute(
        "data-state",
        "ready",
        { timeout: 90_000 }
      );
      await zoomTo(17);
      await expect
        .poll(async () => (await layerOf(page, GUIDE))?.pois.length)
        .toBe(1);
      expect((await layerOf(page, GUIDE))?.hide).toBe(true);
      expect(decodeURIComponent(await viewUrl())).toContain(`hl:${GUIDE}`);
      await shot(page, `annotation-${label}-8-hidden-after-reopen`);
    });

    test("説明のある表記は押すと説明が開き、文字だけの表記は押しても何も開かない", async ({
      page
    }) => {
      await guardNetwork(page);
      await openPage(page);
      const poiModal = page.locator('[part="poi-modal"]');
      // 画面に出ている表記を、地図の上の位置から押す（神社＝説明あり）
      await page.evaluate(() =>
        (window as any).__maplatUi.app.setViewpoint({
          longitude: 139.536,
          latitude: 36.251,
          mercZoom: 17
        })
      );
      await page.waitForTimeout(800);
      const point = (lng: number, lat: number) =>
        page.evaluate(
          async ([x, y]) => {
            const p = await (window as any).__maplatUi.app.lngLatToClientPoint(
              x,
              y
            );
            return p as { x: number; y: number } | null;
          },
          [lng, lat]
        );
      const shrine = (await point(139.536, 36.251))!;
      // マーカーは下端が地点で、文字は地点の上にある
      await page.mouse.click(shrine.x, shrine.y - 12);
      await expect(poiModal).toBeVisible({ timeout: 10_000 });
      await expect(page.locator('[part="poi-title"]')).toHaveText("見本神社");
      await expect(poiModal).toContainText("架空の神社です");
      await shot(page, `annotation-${label}-7-bubble`);
      // 閉じて、説明の無い表記（商店街）を押す: 何も開かない
      await page.keyboard.press("Escape");
      await expect(poiModal).toBeHidden();
      await page.evaluate(() =>
        (window as any).__maplatUi.app.setViewpoint({
          longitude: 139.53,
          latitude: 36.2468,
          mercZoom: 17
        })
      );
      await page.waitForTimeout(800);
      const street = (await point(139.53, 36.2468))!;
      await page.mouse.click(street.x, street.y - 12);
      await page.waitForTimeout(800);
      await expect(poiModal).toBeHidden();
    });

    test("表記の無いアプリでは、何も足されず、一覧も変わらない", async ({
      page
    }) => {
      const stray = await guardNetwork(page);
      await openPage(page, PLAIN_PAGE);
      const keys = await page.evaluate(() =>
        (window as any).__maplatUi.app
          .listPoiLayers(false, true)
          .map((l: any) => l.namespaceID)
      );
      expect(keys.length).toBeGreaterThan(0);
      expect(
        keys.some((k: string) => k.startsWith("maplat-ui-annotation:"))
      ).toBe(false);
      await listButton(page).click();
      await expect(listModal(page)).toBeVisible();
      await expect(
        listModal(page).locator('[part="marker-list-layer-kind"]')
      ).toHaveCount(0);
      await expect(
        listModal(page).locator('[part="marker-list-layer"]')
      ).toHaveCount(keys.length);
      expect(stray).toEqual([]);
    });
  });
}

test("古地図の座標 0（画像の左端・上端）に置いた表記でも、例外を出さずにほかの表記と一緒に描く", async ({
  page
}) => {
  await guardNetwork(page);
  const errors: string[] = [];
  page.on("pageerror", error => errors.push(String(error)));
  const config = await (
    await page.request.get("/apps/annotation-sample.json")
  ).json();
  config.annotations = [
    {
      id: "corner",
      mapID: "tatebayashi_ojozu",
      items: [
        { text: "左上の角", x: 0, y: 0 },
        { text: "左端", x: 0, y: 500 },
        { text: "見本の内側", x: 1000, y: 1000 }
      ]
    }
  ];
  await page.route("**/apps/annotation-sample.json", route =>
    route.fulfill({ json: config })
  );
  await openPage(page);
  await expect
    .poll(
      async () =>
        (await layerOf(page, "maplat-ui-annotation:corner"))?.pois.length
    )
    .toBe(3);
  await page.waitForTimeout(1000);
  expect(errors).toEqual([]);
});
