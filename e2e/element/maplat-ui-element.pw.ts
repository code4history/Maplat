// <maplat-ui> の確認ページ（demo/element.html: Core の <maplat-app> の上）の e2e。
// 操作一式: 地図が出る・ズーム・ホーム・コンパス・地図の切り替え・POI をクリックして吹き出し・GPS。
// ページの操作は <maplat-ui> の Shadow DOM（open）の部品と、層 A・層 B の公開面だけを使う。
// 外部タイル（t.tilemap.jp・地理院・OSM）は単色の PNG に差し替える（ネットワークに依らない）。
import { test, expect, type Page } from "@playwright/test";
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

/* eslint-disable @typescript-eslint/no-explicit-any */

// 256 角の淡色のタイル（左上に 1 px の線）。MAPLAT_UI_REAL_TILES=1 なら差し替えない（目視用）
const TILE_PNG = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAQAAAAEACAIAAADTED8xAAACD0lEQVR42u3TQQ0AIAwEwfqXUhU8EYGBftBQBOCgk8wZuGRjr4Sx4u3WgZkEgAAcgQBAACAAEAAIAAQAAgABgABAACAAEAAIAAQAAgABgABAACAAEAAIAAQAAgABgABAACAAEAAIAAQAAgABgABAACAAEAAIAAQAAgABgABAACAAEAAIAAQAAgABgABAAAhAAAgABAACAAGAAEAAIAAQAAgABAACAAGAAEAAIAAQAAgABAACAAGAAEAAIAAQAAgABAACAAGAAEAAIAAQAAgABAACAAGAAEAAIAAQAAgABAACAAGAAEAAIAAQAAgABAACQABeQAAgABAACAAEAAIAAYAAQAAgABAACAAEAAIAAYAAQAAgABAACAAEAAIAAYAAQAAgABAACAAEAAIAAYAAQAAgABAACAAEAAIAAYAAQAAgABAACAAEAAIAAYAAQAAgAAQgAATgCAQAAgABgABAACAAEAAIAAQAAgABgABAACAAEAAIAAQAAgABgABAACAAEAAIAAQAAgABgABAACAAEAAIAAQAAgABgABAACAAEAAIAAQAAgABgABAACAAEAAIAAQAAkAAAkAAIAAQAAgABAACAAGAAEAAIAAQAAgABAACAAGAAEAAIAAQAAgABAACAAGAAEAAIAAQAAgABAACAAGAAEAAIAAQAAgABAACAAGAAEAAIAAQAAgABAACgJ8GcPkm8F11ptMAAAAASUVORK5CYII=",
  "base64"
);
const realTiles = process.env.MAPLAT_UI_REAL_TILES === "1";
const EXTERNAL_TILES =
  /t\.tilemap\.jp|cyberjapandata\.gsi\.go\.jp|tile\.openstreetmap\.org|api\.mapbox\.com|mt\d?\.google/;
// 尾曳稲荷神社（public/pois/tatebayashi.json。説明・住所・画像を持つ POI）
const POI = {
  longitude: 139.547491,
  latitude: 36.244844,
  name: "尾曳稲荷神社"
};
const PAGE = "/demo/element.html";
const LABEL = "core";

const shotsDir = process.env.MAPLAT_UI_SHOTS_DIR;

async function shot(
  page: Page,
  name: string,
  testInfo: { outputPath: (n: string) => string }
) {
  await page.waitForTimeout(800);
  const path = shotsDir
    ? join(shotsDir, `${LABEL}-${name}.png`)
    : testInfo.outputPath(`${LABEL}-${name}.png`);
  if (shotsDir) mkdirSync(shotsDir, { recursive: true });
  await page.screenshot({ path });
}

async function openPage(page: Page): Promise<string[]> {
  const errors: string[] = [];
  page.on("pageerror", err => errors.push(String(err.stack ?? err)));
  if (!realTiles) {
    await page.route(EXTERNAL_TILES, route =>
      route.fulfill({ status: 200, contentType: "image/png", body: TILE_PNG })
    );
  }
  await page.goto(PAGE);
  await expect(page.getByTestId("status")).toHaveAttribute(
    "data-state",
    "ready",
    { timeout: 90_000 }
  );
  return errors;
}

const viewpoint = (page: Page) =>
  page.evaluate(() => (window as any).__maplatUi.app.viewpoint);
const app = <T>(page: Page, fn: string, ...args: unknown[]) =>
  page.evaluate(
    ([f, a]) => {
      const el = (window as any).__maplatUi.app;
      return el[f as string](...(a as unknown[]));
    },
    [fn, args] as const
  ) as Promise<T>;

/** 同梱ベースマップ（地理院地図・地理院オルソ）のサムネイルが画像として出ている（読めずに頭文字の代替へ替わっていない）。 */
async function expectBundledThumbnails(slider: ReturnType<Page["locator"]>) {
  for (const id of ["gsi", "gsi_ortho"]) {
    const item = slider
      .locator(`[part~="map-slide"][data-map-id="${id}"]`)
      .first();
    const thumb = item.locator("img.map-slide-thumb");
    await expect(
      thumb,
      `${id}: the thumbnail <img> was replaced by the placeholder`
    ).toHaveCount(1);
    await expect
      .poll(
        () =>
          thumb.evaluate(
            (img: HTMLImageElement) => img.complete && img.naturalWidth > 0
          ),
        { timeout: 10_000 }
      )
      .toBe(true);
  }
}

/** clickMarker / clickMarkers の detail を記録する（JSON にできる形で写す）。 */
async function recordMarkerClicks(page: Page) {
  await page.evaluate(() => {
    const w = window as any;
    w.__markerClicks = [];
    for (const type of ["clickMarker", "clickMarkers"]) {
      w.__maplatUi.addEventListener(type, (e: CustomEvent) =>
        w.__markerClicks.push({
          type,
          detail: JSON.parse(JSON.stringify(e.detail))
        })
      );
    }
  });
}

/** 記録した detail を保存し、共通の型 MaplatPoi（@maplat/core/common）の形を確かめる。 */
async function checkMarkerClicks(
  page: Page,
  testInfo: { outputPath: (n: string) => string }
) {
  const clicks = (await page.evaluate(
    () => (window as any).__markerClicks
  )) as Array<{ type: string; detail: any }>;
  const name = `${LABEL}-click-marker-detail.json`;
  const path = shotsDir ? join(shotsDir, name) : testInfo.outputPath(name);
  if (shotsDir) mkdirSync(shotsDir, { recursive: true });
  writeFileSync(path, `${JSON.stringify(clicks, null, 2)}\n`);
  const one = clicks.find(c => c.type === "clickMarker")?.detail;
  const all = clicks.find(c => c.type === "clickMarkers")?.detail;
  expect(one, "clickMarker was not dispatched").toBeTruthy();
  expect(typeof one.namespaceID).toBe("string");
  expect(["string", "number"]).toContain(typeof one.id);
  expect(one.lnglat).toHaveLength(2);
  expect(one.name).toBeTruthy();
  expect(
    Array.isArray(all) && all.length >= 1,
    "clickMarkers is not a non-empty array"
  ).toBe(true);
  expect(all[0]).toEqual(one);
}

test("Core の <maplat-app> の上で <maplat-ui> の操作一式が動く", async ({
  page
}, testInfo) => {
  const errors = await openPage(page);
  const ui = page.locator("maplat-ui#ui");

  // ---- 形: 層 A は light DOM の子・層 B の部品は open の Shadow DOM ----
  const shape = await page.evaluate(() => {
    const el = (window as any).__maplatUi as HTMLElement & {
      app: any;
      shadowRoot: ShadowRoot;
    };
    return {
      shadow: el.shadowRoot?.mode,
      appIsChild: el.app?.parentElement === el,
      slot: el.app?.getAttribute("slot"),
      implementation: el.app?.implementation,
      uiImplementation: (el as any).implementation,
      appId: el.app?.getAttribute("app-id")
    };
  });
  expect(shape).toMatchObject({
    shadow: "open",
    appIsChild: true,
    slot: "map",
    implementation: "core",
    uiImplementation: "ui",
    appId: "sample"
  });
  // 地図の canvas は最初の描画のフレームで作られる（ready は描画の完了を約束しない）ので待つ
  await expect
    .poll(
      () =>
        page.evaluate(
          () =>
            (window as any).__maplatUi.app?.querySelectorAll("canvas").length ??
            0
        ),
      { timeout: 15_000 }
    )
    .toBeGreaterThan(0);
  await expect(ui.locator('[part="map-title"] .text')).not.toHaveText("");
  for (const name of [
    "zoom-in",
    "zoom-out",
    "home",
    "compass",
    "gps",
    "slider"
  ]) {
    await expect(ui.locator(`[part="${name}"]`)).toBeVisible();
  }
  await shot(page, "1-map", testInfo);

  // ---- ズーム（zoomBy）----
  const z0 = (await viewpoint(page)).zoom as number;
  await ui.locator('[part="zoom-in"]').click();
  await expect
    .poll(async () => (await viewpoint(page)).zoom, { timeout: 15_000 })
    .toBeGreaterThan(z0 + 0.5);
  const z1 = (await viewpoint(page)).zoom as number;
  await ui.locator('[part="zoom-out"]').click();
  await expect
    .poll(async () => (await viewpoint(page)).zoom, { timeout: 15_000 })
    .toBeLessThan(z1 - 0.5);

  // ---- ホーム（goHome）: 視点を動かしてから戻す ----
  await ui.locator('[part="home"] button').click();
  await page.waitForTimeout(1000);
  const home = await viewpoint(page);
  await app(page, "setViewpoint", {
    longitude: home.longitude + 0.01,
    latitude: home.latitude + 0.005
  });
  await expect
    .poll(
      async () => Math.abs((await viewpoint(page)).longitude - home.longitude),
      { timeout: 15_000 }
    )
    .toBeGreaterThan(0.005);
  await ui.locator('[part="home"] button').click();
  await expect
    .poll(
      async () => {
        const vp = await viewpoint(page);
        return Math.hypot(
          vp.longitude - home.longitude,
          vp.latitude - home.latitude
        );
      },
      { timeout: 15_000 }
    )
    .toBeLessThan(0.0005);

  // ---- コンパス: 回して、押したら戻る（north-up が無いので resetRotation）----
  const compass = ui.locator('[part="compass"]');
  await expect(compass).toHaveClass(/disable/);
  await app(page, "setViewpoint", { rotation: 60 });
  await expect
    .poll(async () => Math.abs((await viewpoint(page)).rotation), {
      timeout: 15_000
    })
    .toBeGreaterThan(30);
  await expect(compass).not.toHaveClass(/disable/);
  await expect(compass).toHaveAttribute("data-action", "rotation");
  await shot(page, "2-rotated", testInfo);
  await compass.locator("button").click();
  await expect
    .poll(async () => Math.abs((await viewpoint(page)).rotation), {
      timeout: 15_000
    })
    .toBeLessThan(0.5);
  await expect(compass).toHaveClass(/disable/);

  // ---- 地図の切り替えスライダー（listMaps・changeMap）----
  const startMap = await page.evaluate(
    () => (window as any).__maplatUi.app.currentMapId
  );
  const baseSlider = ui.locator('[part="map-slider"][data-kind="base"]');
  const overlaySlider = ui.locator('[part="map-slider"][data-kind="overlay"]');
  await expect(baseSlider).toBeVisible();
  await expect(overlaySlider).toBeVisible();
  expect(
    await baseSlider.locator('[part~="map-slide"]').count()
  ).toBeGreaterThan(1);
  expect(
    await overlaySlider.locator('[part~="map-slide"]').count()
  ).toBeGreaterThan(1);
  // 今の地図（重ねる地図）のカードが選ばれている
  await expect(
    overlaySlider
      .locator(`[part~="map-slide"][data-map-id="${startMap}"]`)
      .first()
  ).toHaveClass(/selected/);
  await expectBundledThumbnails(baseSlider);
  await shot(page, "3-sliders", testInfo);
  // 背景の地図の先頭（スライダーの中央のカード）を押すと、その地図へ変わる
  // （地図を変えるのは onSelect だけ）
  const firstBase = await page.evaluate(
    () =>
      (window as any).__maplatUi.app
        .listMaps()
        .filter((m: any) => m.isBasemap)[0].mapID as string
  );
  await baseSlider
    .locator(`[part~="map-slide"][data-map-id="${firstBase}"]`)
    .first()
    .click();
  await expect
    .poll(
      () => page.evaluate(() => (window as any).__maplatUi.app.currentMapId),
      { timeout: 20_000 }
    )
    .toBe(firstBase);
  await expect(ui.locator('[part="slider"]')).toBeDisabled();
  await shot(page, "4-base", testInfo);
  // 重ねる地図へ戻す: 矢印 1 回で古地図を中央へ送り、そのカードを押す（矢印だけでは地図は変わらない）
  const castle = overlaySlider
    .locator('[part~="map-slide"][data-map-id="tatebayashi_castle_akimoto"]')
    .first();
  await overlaySlider.locator('[part="map-slider-next"]').click();
  await castle.click();
  await expect
    .poll(
      () => page.evaluate(() => (window as any).__maplatUi.app.currentMapId),
      { timeout: 20_000 }
    )
    .toBe("tatebayashi_castle_akimoto");
  await expect(ui.locator('[part="slider"]')).toBeEnabled();
  // 透過度のスライダー（setTransparency）
  await ui.locator('[part="slider"]').fill("60");
  await expect
    .poll(() => app<number>(page, "getTransparency"), { timeout: 10_000 })
    .toBe(40);

  // ---- POI をクリックして吹き出し（clickMarker）----
  await app(page, "setViewpoint", {
    longitude: POI.longitude,
    latitude: POI.latitude,
    mercZoom: 18
  });
  await page.waitForTimeout(1500);
  const modal = ui.locator('[part="poi-modal"]');
  await recordMarkerClicks(page);
  let opened = false;
  for (const dy of [-14, -8, -20, -3, -26]) {
    const pt = await app<{ x: number; y: number } | null>(
      page,
      "lngLatToClientPoint",
      POI.longitude,
      POI.latitude
    );
    expect(pt).not.toBeNull();
    await page.mouse.click(pt!.x, pt!.y + dy);
    try {
      await expect(modal).toBeVisible({ timeout: 2500 });
      opened = true;
      break;
    } catch {
      // アイコンの当たり判定を外したら少しずらして押し直す
    }
  }
  expect(opened, "clicking the POI icon should open the POI dialog").toBe(true);
  await expect(ui.locator('[part="poi-title"]')).toContainText(POI.name);
  await expect(ui.locator('[part="poi-body"] .poi-desc')).not.toBeEmpty();
  await expect(ui.locator('[part="poi-body"] .poi-address')).toContainText(
    "館林市"
  );
  await checkMarkerClicks(page, testInfo);
  await shot(page, "5-poi", testInfo);
  await ui.locator('[part="poi-close"]').click();
  await expect(modal).toBeHidden();

  expect(errors, errors.join("\n")).toEqual([]);
});

test("GPS ボタン（handleGPS・gpsEnabledChanged）", async ({
  page,
  context
}) => {
  await context.grantPermissions(["geolocation"]);
  await context.setGeolocation({
    longitude: 139.5321,
    latitude: 36.2493,
    accuracy: 10
  });
  const errors = await openPage(page);
  const gps = page.locator("maplat-ui#ui").locator('[part="gps"]');
  await expect(gps).toHaveClass(/disable/);
  await gps.locator("button").click();
  await expect
    .poll(
      () => page.evaluate(() => (window as any).__maplatUi.app.gpsEnabled),
      { timeout: 20_000 }
    )
    .toBe(true);
  await expect(gps).not.toHaveClass(/disable/);
  await gps.locator("button").click();
  await expect
    .poll(
      () => page.evaluate(() => (window as any).__maplatUi.app.gpsEnabled),
      { timeout: 20_000 }
    )
    .toBe(false);
  await expect(gps).toHaveClass(/disable/);
  expect(errors, errors.join("\n")).toEqual([]);
});

// ---- POI まわり（マーカー一覧・重なった POI の選択メニュー・メディア）----

// public/pois/swiper-demo.json（画像 3 枚＋YouTube／動画・3D・点群の POI）
const MEDIA_LAYER = "swiper_demo";
const MEDIA_POI_A = {
  id: "swiper-a",
  longitude: 139.539,
  latitude: 36.251
};
const MEDIA_POI_B = "swiper-b";
// 重なった POI の選択メニューの確かめに、同じ点へ 2 つ置く（既存の POI の無いところ）
const OVERLAP = { longitude: 139.5352, latitude: 36.2468 };
const MEDIA_HOSTS = /code4history\.dev|w3schools\.com/;

/** POI のスライダーのスライドの種類（qy-swiper-slide の image-type）。 */
const slideTypes = (page: Page) =>
  page.evaluate(() =>
    Array.from(
      (window as any).__maplatUi.shadowRoot.querySelectorAll(
        '[part="poi-swiper"] > qy-swiper-slide'
      )
    ).map((s: any) => s.getAttribute("image-type"))
  );

/** 点 (lng, lat) のマーカーを押す（アイコンの当たり判定に合うまで少しずらして押し直す）。 */
async function clickMarkerAt(
  page: Page,
  lnglat: { longitude: number; latitude: number },
  opened: ReturnType<Page["locator"]>
): Promise<boolean> {
  for (const dy of [-14, -8, -20, -3, -26]) {
    const pt = await app<{ x: number; y: number } | null>(
      page,
      "lngLatToClientPoint",
      lnglat.longitude,
      lnglat.latitude
    );
    expect(pt).not.toBeNull();
    await page.mouse.click(pt!.x, pt!.y + dy);
    try {
      await expect(opened).toBeVisible({ timeout: 2500 });
      return true;
    } catch {
      // 外したら押し直す
    }
  }
  return false;
}

test("POI まわり: マーカー一覧・重なった POI の選択メニュー・メディア付きの吹き出し", async ({
  page
}, testInfo) => {
  test.setTimeout(240_000);
  if (!realTiles) {
    await page.route(MEDIA_HOSTS, route =>
      route.fulfill({ status: 200, contentType: "image/png", body: TILE_PNG })
    );
  }
  const errors = await openPage(page);
  const ui = page.locator("maplat-ui#ui");
  const poiModal = ui.locator('[part="poi-modal"]');

  // ---- マーカー一覧（enable-marker-list・listPoiLayers）----
  const listButton = ui.locator('[part="marker-list"]');
  await expect(listButton).toBeVisible();
  await listButton.locator("button").click();
  const list = ui.locator('[part="marker-list-modal"]');
  await expect(list).toBeVisible();
  await expect(ui.locator('[part="marker-list-title"]')).toHaveText(
    "マーカー一覧表示"
  );
  const expectedKeys = await page.evaluate(() =>
    (window as any).__maplatUi.app
      .listPoiLayers(false, true)
      .filter((l: any) => l.pois.length > 0)
      .map((l: any) => l.namespaceID)
  );
  expect(expectedKeys.length).toBeGreaterThanOrEqual(2);
  const layerRows = list.locator('[part="marker-list-layer"]');
  await expect(layerRows).toHaveCount(expectedKeys.length);
  expect(
    await layerRows.evaluateAll(rows =>
      rows.map(r => (r as HTMLElement).dataset.layerKey)
    )
  ).toEqual(expectedKeys);
  await shot(page, "6-marker-list", testInfo);

  // 層の表示・非表示（hidePoiLayer / showPoiLayer。層 A の state の hideLayer に載る）
  const mediaRow = list.locator(
    `[part="marker-list-layer"][data-layer-key="${MEDIA_LAYER}"]`
  );
  const mediaSwitch = mediaRow.locator('[part="marker-list-layer-switch"]');
  await expect(mediaSwitch).toBeChecked();
  await mediaSwitch.click();
  await expect(mediaSwitch).not.toBeChecked();
  await expect
    .poll(
      () =>
        page.evaluate(
          id => (window as any).__maplatUi.app.getPoiLayer(id)?.hide === true,
          MEDIA_LAYER
        ),
      { timeout: 10_000 }
    )
    .toBe(true);
  await expect
    .poll(
      () =>
        page.evaluate(() =>
          String((window as any).__maplatUi.app.state.hideLayer ?? "")
        ),
      { timeout: 10_000 }
    )
    .toContain(MEDIA_LAYER);
  await mediaSwitch.click();
  await expect(mediaSwitch).toBeChecked();
  await expect
    .poll(
      () =>
        page.evaluate(
          id => !(window as any).__maplatUi.app.getPoiLayer(id)?.hide,
          MEDIA_LAYER
        ),
      { timeout: 10_000 }
    )
    .toBe(true);

  // 層を開いて POI を選ぶ → 一覧の中で、その POI の下に本文が開く（2 段目のアコーディオン）。
  // 吹き出しは開かず、その POI へ視点が移る（selectMarker）
  await mediaRow.locator('[part="marker-list-layer-label"]').click();
  const poiItem = mediaRow.locator(
    `[part="marker-list-poi"][data-poi-id$="${MEDIA_POI_A.id}"]`
  );
  await expect(poiItem).toBeVisible();
  await shot(page, "7-marker-list-open", testInfo);
  await poiItem.click();
  await expect(list).toBeVisible();
  await expect(poiModal).toBeHidden();
  await expect(poiItem).toHaveAttribute("aria-expanded", "true");
  const listContent = mediaRow.locator(
    '[part="marker-list-poi-content"]:not([hidden])'
  );
  await expect(listContent).toHaveCount(1);
  await expect(listContent.locator('[part="poi-swiper"]')).toBeVisible();
  await expect
    .poll(
      async () => {
        const vp = await viewpoint(page);
        return Math.hypot(
          vp.longitude - MEDIA_POI_A.longitude,
          vp.latitude - MEDIA_POI_A.latitude
        );
      },
      { timeout: 15_000 }
    )
    .toBeLessThan(0.0005);
  await shot(page, "7b-marker-list-poi-content", testInfo);
  // もう一度押すと閉じて空になる
  await poiItem.click();
  await expect(listContent).toHaveCount(0);
  await expect(poiItem).toHaveAttribute("aria-expanded", "false");
  // 一覧を閉じてから、同じ POI を吹き出しで開く（以降は吹き出しの確認）
  await ui.locator('[part="marker-list-close"]').click();
  await expect(list).toBeHidden();
  await page.evaluate(
    id => (window as any).__maplatUi.openMarker(id),
    MEDIA_POI_A.id
  );
  await expect(poiModal).toBeVisible();
  await expect(ui.locator('[part="poi-title"]')).toContainText("swiper確認A");

  // ---- メディア（Quyuan の qy-swiper。<maplat-ui> の Shadow DOM の中で Quyuan〔中身は Chuci〕の Shadow DOM が動く）----
  expect(await slideTypes(page)).toEqual([
    "image",
    "image",
    "image",
    "youtube"
  ]);
  const swiper = ui.locator('[part="poi-swiper"]');
  await expect(swiper).toBeVisible();
  await expect
    .poll(
      () =>
        swiper.evaluate(
          (el: any) =>
            el.shadowRoot?.querySelectorAll(".cc-slide img.viewer")
              .length ?? 0
        ),
      { timeout: 20_000 }
    )
    .toBeGreaterThanOrEqual(4);
  const box = await swiper.boundingBox();
  expect(box!.height).toBeGreaterThan(200);
  await page.waitForTimeout(1000);
  await shot(page, "8-poi-media", testInfo);
  expect(await swiper.evaluate((el: Element) => el.localName)).toBe(
    "qy-swiper"
  );
  // 中央の画像を押すと Quyuan のビューア（qy-viewer。文書の body に置かれる）が吹き出しの上に開く
  await swiper.locator('.cc-slide img.viewer[tabindex="0"]').click();
  const viewer = page.locator("qy-viewer qy-viewer-inner");
  await expect(viewer.locator(".backdrop")).toBeVisible({
    timeout: 15_000
  });
  // 枠が開いただけでなく、画像の表示部品ができ、誤りの表示が出ていないこと
  await expect(viewer.locator(".renderer-host > *").first()).toBeAttached({
    timeout: 15_000
  });
  await expect(viewer.locator(".spinner")).toBeHidden({ timeout: 15_000 });
  await expect(viewer.locator(".viewer-error")).toBeHidden();
  await shot(page, "9-media-viewer", testInfo);
  await viewer.locator(".nav-close").click();
  await expect(viewer.locator(".backdrop")).toBeHidden({
    timeout: 10_000
  });
  await expect(poiModal).toBeVisible();
  // 動画・3D・点群の POI（openMarker）
  await page.evaluate(
    id => (window as any).__maplatUi.openMarker(id),
    MEDIA_POI_B
  );
  await expect(ui.locator('[part="poi-title"]')).toContainText("swiper確認B");
  expect(await slideTypes(page)).toEqual(["video", "3dmodel", "gaussian"]);
  await ui.locator('[part="poi-close"]').click();
  await expect(poiModal).toBeHidden();

  // ---- 重なった POI の選択メニュー（clickMarkers が複数）----
  const ids = await page.evaluate(o => {
    const a = (window as any).__maplatUi.app;
    return [
      a.addMarker(
        {
          lnglat: [o.longitude, o.latitude],
          name: { ja: "重なり甲", en: "Overlap A" }
        },
        "main"
      ),
      a.addMarker(
        {
          lnglat: [o.longitude, o.latitude],
          name: { ja: "重なり乙", en: "Overlap B" }
        },
        "main"
      )
    ];
  }, OVERLAP);
  expect(ids.every(Boolean)).toBe(true);
  await app(page, "setViewpoint", { ...OVERLAP, mercZoom: 18 });
  await page.waitForTimeout(1500);
  const menu = ui.locator('[part="poi-menu"]');
  expect(
    await clickMarkerAt(page, OVERLAP, menu),
    "clicking overlapping markers should open the candidate menu"
  ).toBe(true);
  await expect(poiModal).toBeHidden();
  const items = menu.locator('[part="poi-menu-item"]');
  const names = await items.locator(".name").allTextContents();
  expect(names).toEqual(expect.arrayContaining(["重なり甲", "重なり乙"]));
  // メニューは押した位置の近く（<maplat-ui> の枠の中）
  const menuBox = await menu.boundingBox();
  const pt = await app<{ x: number; y: number }>(
    page,
    "lngLatToClientPoint",
    OVERLAP.longitude,
    OVERLAP.latitude
  );
  expect(Math.abs(menuBox!.x - pt.x)).toBeLessThan(200);
  expect(Math.abs(menuBox!.y - pt.y)).toBeLessThan(200);
  await shot(page, "10-poi-menu", testInfo);
  // 地図の次の押下で閉じる（その押下は地図へ渡さない＝吹き出しも開かない）
  await page.mouse.click(pt.x - 150, pt.y + 120);
  await expect(menu).toBeHidden();
  await expect(poiModal).toBeHidden();
  // 開き直して候補を選ぶ → その POI の吹き出し
  expect(await clickMarkerAt(page, OVERLAP, menu)).toBe(true);
  await items.filter({ hasText: "重なり乙" }).click();
  await expect(menu).toBeHidden();
  await expect(poiModal).toBeVisible();
  await expect(ui.locator('[part="poi-title"]')).toHaveText("重なり乙");
  await shot(page, "11-poi-from-menu", testInfo);
  await ui.locator('[part="poi-close"]').click();

  expect(errors, errors.join("\n")).toEqual([]);
});

// ---- POI のテンプレート（poiTemplate）が書いた qy-swiper（public/pois/poi-template-*.json）----
// テンプレートは POI を開くときにも当たる（マーカーのクリック・openMarker・マーカー一覧・状態 URL のどれからでも同じ本文）。
// 最初の試験は地図のマーカーを押して開き、後ろの試験でほかの開き方が同じ本文になることを確かめる。
const TEMPLATE_POI = { longitude: 139.5385, latitude: 36.2505 };
const LEGACY_TEMPLATE_POI = { longitude: 139.538, latitude: 36.25 };
const TEMPLATE_DESC_HEAD = "同じデータ（name・desc・photos）を";

/** スライドの属性（image-url・image-type）。root の下の qy-swiper-slide（open な Shadow DOM を貫く）。 */
const slideAttrs = (root: ReturnType<Page["locator"]>) =>
  root
    .locator("qy-swiper > qy-swiper-slide")
    .evaluateAll(els =>
      els.map(el => ({
        url: el.getAttribute("image-url"),
        type: el.getAttribute("image-type")
      }))
    );

test("POI のテンプレートが書いた qy-swiper: 最初に開いても描け、media のスライダーと同じ属性になる。旧い記法は評価されない", async ({
  page
}, testInfo) => {
  test.setTimeout(240_000);
  if (!realTiles) {
    await page.route(MEDIA_HOSTS, route =>
      route.fulfill({ status: 200, contentType: "image/png", body: TILE_PNG })
    );
  }
  const dialogs: string[] = [];
  page.on("dialog", d => {
    dialogs.push(d.message());
    void d.dismiss();
  });
  const errors = await openPage(page);
  const ui = page.locator("maplat-ui#ui");
  const poiModal = ui.locator('[part="poi-modal"]');
  // 新しいページで、メディアの POI を一度も開いていない（表示部品はまだ読まれていない）
  expect(
    await page.evaluate(() => !!customElements.get("qy-swiper"))
  ).toBe(false);

  // ---- 新しい記法（Nunjucks）のテンプレートの POI を最初に開く ----
  await app(page, "setViewpoint", { ...TEMPLATE_POI, mercZoom: 18 });
  await page.waitForTimeout(1500);
  expect(
    await clickMarkerAt(page, TEMPLATE_POI, poiModal),
    "clicking the template POI should open the info window"
  ).toBe(true);
  await expect(ui.locator('[part="poi-title"]')).toContainText(
    "テンプレートで指定"
  );
  const htmlHost = ui.locator('[part="poi-html"]');
  await expect(htmlHost).toBeVisible();
  // テンプレートが組んだ見出しと、入れ子の Shadow DOM の中の qy-swiper（サニタイズの後も残る）
  await expect(htmlHost.locator("b").first()).toContainText(
    "スライダー: テンプレートで指定"
  );
  const tplSwiper = htmlHost.locator("qy-swiper");
  await expect(tplSwiper).toHaveCount(1);
  const tplSlides = await slideAttrs(htmlHost);
  expect(tplSlides).toHaveLength(3);
  await expect
    .poll(() => page.evaluate(() => !!customElements.get("qy-swiper")), {
      timeout: 20_000
    })
    .toBe(true);
  await expect
    .poll(
      () =>
        tplSwiper.evaluate(
          (el: any) =>
            el.shadowRoot?.querySelectorAll(".cc-slide img.viewer")
              .length ?? 0
        ),
      { timeout: 20_000 }
    )
    .toBeGreaterThanOrEqual(3);
  // 入れ子の Shadow DOM の中でも高さが付く（無いと 0 になる）
  const tplBox = await tplSwiper.boundingBox();
  expect(tplBox!.height).toBeGreaterThan(200);
  await page.waitForTimeout(1000);
  await shot(page, "12-poi-template-swiper", testInfo);
  // 画像を押すとビューア（qy-viewer。文書の body）が開く
  await tplSwiper.locator('.cc-slide img.viewer[tabindex="0"]').click();
  const viewer = page.locator("qy-viewer qy-viewer-inner");
  await expect(viewer.locator(".backdrop")).toBeVisible({
    timeout: 15_000
  });
  // 枠が開いただけでなく、画像の表示部品ができ、誤りの表示が出ていないこと
  await expect(viewer.locator(".renderer-host > *").first()).toBeAttached({
    timeout: 15_000
  });
  await expect(viewer.locator(".spinner")).toBeHidden({ timeout: 15_000 });
  await expect(viewer.locator(".viewer-error")).toBeHidden();
  await shot(page, "13-poi-template-viewer", testInfo);
  await viewer.locator(".nav-close").click();
  await expect(viewer.locator(".backdrop")).toBeHidden({
    timeout: 10_000
  });
  await ui.locator('[part="poi-close"]').click();
  await expect(poiModal).toBeHidden();

  // ---- media で指定した POI（同じ画像）と、1 枚目のスライドの属性が揃っている ----
  await page.evaluate(
    id => (window as any).__maplatUi.openMarker(id),
    MEDIA_POI_A.id
  );
  await expect(poiModal).toBeVisible();
  const mediaSlides = await slideAttrs(ui.locator('[part="poi-media"]'));
  expect(mediaSlides.map(s => s.type)).toEqual([
    "image",
    "image",
    "image",
    "youtube"
  ]);
  expect(tplSlides[0]).toEqual(mediaSlides[0]);
  expect(tplSlides.map(s => s.url)).toEqual(
    mediaSlides.slice(0, 3).map(s => s.url)
  );
  await ui.locator('[part="poi-close"]').click();
  await expect(poiModal).toBeHidden();

  // ---- 旧い記法（lodash）のテンプレートの POI: 評価されず、題名と desc だけ ----
  await app(page, "setViewpoint", { ...LEGACY_TEMPLATE_POI, mercZoom: 18 });
  await page.waitForTimeout(1500);
  expect(
    await clickMarkerAt(page, LEGACY_TEMPLATE_POI, poiModal),
    "clicking the legacy-template POI should open the info window"
  ).toBe(true);
  await expect(ui.locator('[part="poi-title"]')).toHaveText(
    "テンプレート: 旧い記法"
  );
  await expect(ui.locator('[part="poi-html"]')).toHaveCount(0);
  await expect(ui.locator('[part="poi-media"]')).toHaveCount(0);
  const desc = ui.locator('[part="poi-body"] .poi-desc');
  await expect(desc).toContainText(TEMPLATE_DESC_HEAD);
  await shot(page, "14-poi-template-legacy", testInfo);
  await ui.locator('[part="poi-close"]').click();
  await expect(poiModal).toBeHidden();

  // ---- caption に実体参照で書いたタグは、要素にならない ----
  // Core は caption を結果が変わらなくなるまでテキスト化する。実体参照を戻すとタグの形になり、
  // 次の回でタグとして落ちるので、説明は空になる（文字としても出ない）
  const capId = await page.evaluate(() =>
    (window as any).__maplatUi.app.addMarker(
      {
        lnglat: [139.537, 36.249],
        name: "caption",
        html: '<qy-swiper><qy-swiper-slide image-url="https://t.tilemap.jp/maplat/img/Tatebayashi/Stones/no256-DSC_7083.JPG" image-type="image" caption="&amp;lt;img src=x onerror=alert(1)&amp;gt;"></qy-swiper-slide></qy-swiper>'
      },
      "main"
    )
  );
  expect(capId).toBeTruthy();
  await page.evaluate(
    id => (window as any).__maplatUi.openMarker(id),
    String(capId)
  );
  await expect(poiModal).toBeVisible();
  const capSwiper = ui.locator('[part="poi-html"] qy-swiper');
  const caption = capSwiper.locator(".slider-caption");
  await expect(capSwiper).toBeVisible({ timeout: 20_000 });
  await expect
    .poll(() => capSwiper.evaluate((el: any) => !!el.shadowRoot), {
      timeout: 20_000
    })
    .toBe(true);
  expect((await caption.allTextContents()).join("")).toBe("");
  // 説明の中も、スライダーの Shadow DOM の中も、onerror を持つ要素が無い（文字として出ている）
  expect(
    await capSwiper.evaluate(
      (el: any) => el.shadowRoot?.querySelectorAll("[onerror]").length ?? -1
    )
  ).toBe(0);
  await expect(caption.locator("img")).toHaveCount(0);
  await ui.locator('[part="poi-close"]').click();

  expect(dialogs).toEqual([]);
  expect(errors, errors.join("\n")).toEqual([]);
});

// ---- テンプレートの POI を、マーカーのクリック以外（openMarker・マーカー一覧・状態 URL）で開く ----
const TEMPLATE_POI_ID = "poi-template-nunjucks";
const LEGACY_TEMPLATE_POI_ID = "poi-template-legacy";
const TEMPLATE_LAYER = "poi_template_nunjucks_demo";

async function routeMedia(page: Page) {
  if (!realTiles) {
    await page.route(MEDIA_HOSTS, route =>
      route.fulfill({ status: 200, contentType: "image/png", body: TILE_PNG })
    );
  }
}

/**
 * テンプレートの POI の吹き出しが開いていて、テンプレートの本文（見出し・qy-swiper 1 つ・スライド 3）が出ている。スライドの属性を返す。
 * `scope` を渡すと、吹き出しではなく、その中（マーカー一覧の POI の下に開く本文）を見る。
 */
async function expectTemplateBody(
  ui: ReturnType<Page["locator"]>,
  scope?: ReturnType<Page["locator"]>
) {
  if (!scope) await expect(ui.locator('[part="poi-modal"]')).toBeVisible();
  const htmlHost = (scope ?? ui).locator('[part="poi-html"]');
  await expect(htmlHost).toBeVisible();
  await expect(htmlHost.locator("b").first()).toContainText(
    "スライダー: テンプレートで指定"
  );
  await expect(htmlHost.locator("qy-swiper")).toHaveCount(1);
  const slides = await slideAttrs(htmlHost);
  expect(slides).toHaveLength(3);
  return slides;
}

test("POI のテンプレート: openMarker() で開いても、マーカーを押したときと同じ本文になる", async ({
  page
}) => {
  test.setTimeout(240_000);
  await routeMedia(page);
  const errors = await openPage(page);
  const ui = page.locator("maplat-ui#ui");
  const poiModal = ui.locator('[part="poi-modal"]');

  // マーカーを押して開く（基準）
  await app(page, "setViewpoint", { ...TEMPLATE_POI, mercZoom: 18 });
  await page.waitForTimeout(1500);
  expect(await clickMarkerAt(page, TEMPLATE_POI, poiModal)).toBe(true);
  const byMarker = await expectTemplateBody(ui);
  await ui.locator('[part="poi-close"]').click();
  await expect(poiModal).toBeHidden();

  // openMarker で開く
  await page.evaluate(
    id => (window as any).__maplatUi.openMarker(id),
    TEMPLATE_POI_ID
  );
  const byOpenMarker = await expectTemplateBody(ui);
  expect(byOpenMarker).toEqual(byMarker);
  expect(errors, errors.join("\n")).toEqual([]);
});

test("POI のテンプレート: マーカー一覧の行の下に開いても同じ本文になる", async ({
  page
}) => {
  test.setTimeout(240_000);
  await routeMedia(page);
  const errors = await openPage(page);
  const ui = page.locator("maplat-ui#ui");

  await ui.locator('[part="marker-list"] button').click();
  const list = ui.locator('[part="marker-list-modal"]');
  await expect(list).toBeVisible();
  const row = list.locator(
    `[part="marker-list-layer"][data-layer-key="${TEMPLATE_LAYER}"]`
  );
  await row.locator('[part="marker-list-layer-label"]').click();
  const item = row.locator(
    `[part="marker-list-poi"][data-poi-id$="${TEMPLATE_POI_ID}"]`
  );
  await expect(item).toBeVisible();
  await item.click();
  // 一覧は開いたまま、その POI の下に本文が開く（吹き出しは開かない）
  await expect(list).toBeVisible();
  await expect(ui.locator('[part="poi-modal"]')).toBeHidden();
  const content = row.locator('[part="marker-list-poi-content"]:not([hidden])');
  await expect(content).toHaveCount(1);
  const inList = await expectTemplateBody(ui, content);
  // 一覧を閉じて、同じ POI を吹き出しで開く: 本文は同じ
  await ui.locator('[part="marker-list-close"]').click();
  await expect(list).toBeHidden();
  await page.evaluate(
    id => (window as any).__maplatUi.openMarker(id),
    TEMPLATE_POI_ID
  );
  expect(await expectTemplateBody(ui)).toEqual(inList);
  expect(errors, errors.join("\n")).toEqual([]);
});

test("POI のテンプレート: 状態 URL（om:）で開き直しても同じ本文になる", async ({
  page,
  context
}) => {
  test.setTimeout(240_000);
  await routeMedia(page);
  const errors = await openPage(page);
  const ui = page.locator("maplat-ui#ui");

  await page.evaluate(
    id => (window as any).__maplatUi.openMarker(id),
    TEMPLATE_POI_ID
  );
  await expectTemplateBody(ui);
  const url = await page.evaluate(() =>
    (window as any).__maplatUi.getShareUrl("view")
  );
  expect(decodeURIComponent(url)).toContain("/om:");

  const second = await context.newPage();
  const secondErrors: string[] = [];
  second.on("pageerror", err => secondErrors.push(String(err.stack ?? err)));
  await routeMedia(second);
  await second.goto(url);
  await expect(second.getByTestId("status")).toHaveAttribute(
    "data-state",
    "ready",
    { timeout: 90_000 }
  );
  const secondUi = second.locator("maplat-ui#ui");
  await expectTemplateBody(secondUi);
  // 閉じると URL から om が消える
  await secondUi.locator('[part="poi-close"]').click();
  await expect
    .poll(() =>
      second.evaluate(() => decodeURIComponent(location.hash.slice(2)))
    )
    .not.toContain("/om:");
  await second.close();
  expect(errors, errors.join("\n")).toEqual([]);
  expect(secondErrors, secondErrors.join("\n")).toEqual([]);
});

test("POI のテンプレート: 旧い記法の POI は openMarker() で開いても評価されず、題名と desc だけ", async ({
  page
}) => {
  test.setTimeout(240_000);
  await routeMedia(page);
  const errors = await openPage(page);
  const ui = page.locator("maplat-ui#ui");

  await page.evaluate(
    id => (window as any).__maplatUi.openMarker(id),
    LEGACY_TEMPLATE_POI_ID
  );
  await expect(ui.locator('[part="poi-modal"]')).toBeVisible();
  await expect(ui.locator('[part="poi-title"]')).toHaveText(
    "テンプレート: 旧い記法"
  );
  await expect(ui.locator('[part="poi-html"]')).toHaveCount(0);
  await expect(ui.locator('[part="poi-body"] .poi-desc')).toContainText(
    TEMPLATE_DESC_HEAD
  );
  expect(errors, errors.join("\n")).toEqual([]);
});
