// <maplat-ui> の確認ページ（demo/element.html?memo=1）で、地図メモを確かめる（Core の <maplat-app> の上で動かす）。
//   - 地図面の右クリック・マウスの長押し・タッチの長押し →「ここにメモを追加」→ 題と本文 → 保存 → 地図に印が出る
//   - 読み込み直した後（ページを開き直した後）にも、同じ位置に印が出る
//   - 印を押して編集・削除（確認つき）。一覧からも編集・「地図で見る」
//   - 表示の切り替えは、メモの印だけを出し入れする（ページのマーカーに触れない）
//   - 古地図と現代の地図を切り替えても、同じ場所に出る
//   - 地図のドラッグ・タップ・短い押下では、メモのメニューが出ない
//   - 書き出し・読み込み（壊れた JSON は取り込まない）。外へ何も送らない
// 地図の印は canvas に描かれるので、その位置の画素（橙）を読んで「出ている」ことを確かめる。
// 外部への要求は出さない（タイルと画像は単色の PNG に差し替え、それ以外の localhost 以外の要求は止めて数える）。
// 画面の写真の保存先は環境変数 MAPLAT_UI_SHOTS_DIR（無ければ撮らない）。
import { test, expect, type Page } from "@playwright/test";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

/* eslint-disable @typescript-eslint/no-explicit-any */

const TILE_PNG = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8/5+hHgAHggJ/PchI7wAAAABJRU5ErkJggg==",
  "base64"
);
const EXTERNAL_IMAGES =
  /t\.tilemap\.jp|cyberjapandata\.gsi\.go\.jp|tile\.openstreetmap\.org/;

const PAGE = "/demo/element.html?memo=1";
const PLAIN_PAGE = "/demo/element.html";
const SHOTS = process.env.MAPLAT_UI_SHOTS_DIR;
const NARROW = { width: 390, height: 844 };
const HOLD_MS = 800;

async function shot(page: Page, name: string) {
  if (!SHOTS) return;
  mkdirSync(SHOTS, { recursive: true });
  await page.screenshot({ path: join(SHOTS, `${name}.png`) });
}

/** localhost 以外への要求を止めて数える受け皿と、タイル・画像の差し替えを置く。 */
async function guardNetwork(page: Page) {
  const strayHits: string[] = [];
  await page.route("**/*", route => {
    const url = route.request().url();
    if (
      url.startsWith("http://localhost:") ||
      url.startsWith("http://127.0.0.1:") ||
      url.startsWith("blob:") ||
      url.startsWith("data:")
    ) {
      return route.continue();
    }
    strayHits.push(url);
    return route.abort();
  });
  await page.route(EXTERNAL_IMAGES, route =>
    route.fulfill({ status: 200, contentType: "image/png", body: TILE_PNG })
  );
  return strayHits;
}

/** 視点が止まるまで待つ（連続 3 回、同じ視点を読めたら止まったとみなす）。 */
async function waitViewSettled(page: Page) {
  let last = "";
  let stable = 0;
  for (let i = 0; i < 60 && stable < 3; i++) {
    await page.waitForTimeout(250);
    const now = await page.evaluate(() =>
      JSON.stringify((window as any).__maplatUi.app.viewpoint)
    );
    if (now === last) stable++;
    else {
      stable = 0;
      last = now;
    }
  }
}

async function openPage(page: Page, url = PAGE) {
  const errors: string[] = [];
  page.on("pageerror", error => errors.push(error.message));
  await page.goto(url);
  await expect(page.getByTestId("status")).toHaveAttribute(
    "data-state",
    "ready",
    { timeout: 90_000 }
  );
  await waitViewSettled(page);
  return errors;
}

const memoButton = (page: Page) => page.locator('[part="memo"] button');
const menu = (page: Page) => page.locator('[part="poi-menu"]');
const menuItem = (page: Page) => page.locator('[part="poi-menu-item"]');
const editor = (page: Page) => page.locator('[part="memo-edit-modal"]');
const list = (page: Page) => page.locator('[part="memo-modal"]');
const titleInput = (page: Page) => page.locator('[part="memo-title-input"]');
const bodyInput = (page: Page) => page.locator('[part="memo-body-input"]');
const save = (page: Page) => page.locator('[part="memo-save"]');

const storedMemos = (page: Page) =>
  page.evaluate(() => {
    const key = Object.keys(localStorage).find(k =>
      k.startsWith("maplat-memo:v1:")
    );
    return key ? JSON.parse(localStorage.getItem(key)!) : null;
  });

/** 地図の経緯度の、今の画面の位置（client 座標）。 */
const clientPoint = (page: Page, lnglat: [number, number]) =>
  page.evaluate(
    ([lng, lat]) =>
      (window as any).__maplatUi.app.lngLatToClientPoint(lng, lat),
    lnglat
  ) as Promise<{ x: number; y: number }>;

/**
 * その位置の上（ピンの形のところ）にある、メモの印の色（橙）の画素の数。
 * 写真を撮って、ページの中で画素を読む（画像を読む依存を足さない）。
 */
async function orangeNear(
  page: Page,
  point: { x: number; y: number }
): Promise<number> {
  const viewport = page.viewportSize()!;
  const x = Math.max(0, Math.round(point.x) - 24);
  const y = Math.max(0, Math.round(point.y) - 56);
  const width = Math.min(48, viewport.width - x);
  const height = Math.min(60, viewport.height - y);
  const png = await page.screenshot({ clip: { x, y, width, height } });
  return page.evaluate(async base64 => {
    const blob = await (await fetch(`data:image/png;base64,${base64}`)).blob();
    const bitmap = await createImageBitmap(blob);
    const canvas = document.createElement("canvas");
    canvas.width = bitmap.width;
    canvas.height = bitmap.height;
    const ctx = canvas.getContext("2d")!;
    ctx.drawImage(bitmap, 0, 0);
    const data = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
    let count = 0;
    for (let i = 0; i < data.length; i += 4)
      if (
        data[i] > 190 &&
        data[i + 1] > 100 &&
        data[i + 1] < 170 &&
        data[i + 2] < 60
      )
        count++;
    return count;
  }, png.toString("base64"));
}

const memoLayerCount = (page: Page) =>
  page.evaluate(
    () =>
      (window as any).__maplatUi.app.getPoiLayer("maplat-ui-memo")?.pois
        .length ?? 0
  );

/** ページのマーカー（メモ以外）の、今の画面の位置の一覧。 */
const markerPoints = (page: Page) =>
  page.evaluate(async () => {
    const app = (window as any).__maplatUi.app;
    const out: Array<{ x: number; y: number }> = [];
    for (const layer of app.listPoiLayers(false, true)) {
      if (layer.namespaceID === "maplat-ui-memo") continue;
      for (const poi of layer.pois) {
        if (!poi.lnglat) continue;
        const p = await app.lngLatToClientPoint(poi.lnglat[0], poi.lnglat[1]);
        if (p) out.push({ x: p.x, y: p.y });
      }
    }
    return out;
  });

/** ページのマーカーと重ならない（80 px 以上離れた）、地図面の位置を 1 つ選ぶ。 */
async function freeSpot(page: Page, near: { x: number; y: number }) {
  const markers = await markerPoints(page);
  const size = page.viewportSize()!;
  const candidates: Array<{ x: number; y: number }> = [];
  for (let dy = 0; dy <= 200; dy += 40)
    for (let dx = -200; dx <= 200; dx += 40)
      candidates.push({ x: near.x + dx, y: near.y + dy });
  for (const c of candidates) {
    if (
      c.x < 120 ||
      c.y < 120 ||
      c.x > size.width - 80 ||
      c.y > size.height - 160
    )
      continue;
    if (markers.every(m => Math.hypot(m.x - c.x, m.y - c.y) > 80)) return c;
  }
  throw new Error("no free spot on the map");
}

/** マウスで長押しして、メニューを出す。 */
async function mouseHold(page: Page, x: number, y: number) {
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.waitForTimeout(HOLD_MS);
  await page.mouse.up();
}

/** 追加の画面を開く（右クリック → 「ここにメモを追加」）。 */
async function openNewByRightClick(page: Page, x: number, y: number) {
  await page.mouse.click(x, y, { button: "right" });
  await expect(menu(page)).toBeVisible();
  await menuItem(page).first().click();
  await expect(editor(page)).toBeVisible();
}

async function waitMemoStored(page: Page, count: number) {
  await expect
    .poll(async () => (await storedMemos(page))?.memos?.length ?? 0)
    .toBe(count);
}

test.describe("地図メモ（広い画面・マウス）", () => {
  test("右クリック → メモを追加 → 地図に印 → ページを開き直しても同じ位置に出る → 印を押して編集 → 削除", async ({
    page
  }) => {
    const strayHits = await guardNetwork(page);
    const errors = await openPage(page);
    await shot(page, "memo-wide-0-before");
    await expect(memoButton(page)).toBeVisible();
    expect(await memoLayerCount(page)).toBe(0);

    const at = await freeSpot(page, { x: 760, y: 470 });
    await page.mouse.click(at.x, at.y, { button: "right" });
    await expect(menu(page)).toBeVisible();
    await expect(menuItem(page)).toHaveText("ここにメモを追加");
    // メニューは押した位置のそば
    const box = (await menu(page).boundingBox())!;
    expect(Math.abs(box.x - at.x)).toBeLessThan(40);
    expect(Math.abs(box.y - at.y)).toBeLessThan(40);
    await shot(page, "memo-wide-1-menu");
    await menuItem(page).click();
    await expect(editor(page)).toBeVisible();
    await expect(titleInput(page)).toBeFocused();
    await expect(page.locator('[part="memo-position"]')).toContainText("緯度");
    await titleInput(page).fill("古い井戸");
    await bodyInput(page).fill("石組みの井戸。\n夏でも水が冷たい。");
    await shot(page, "memo-wide-2-editor");
    await save(page).click();
    await expect(editor(page)).toBeHidden();
    await waitMemoStored(page, 1);
    await waitViewSettled(page);

    const memo = (await storedMemos(page)).memos[0];
    expect(memo).toMatchObject({
      title: "古い井戸",
      body: "石組みの井戸。\n夏でも水が冷たい。"
    });
    const lnglat = memo.lnglat as [number, number];
    // 押した点に、地図の中の経緯度として保存されている（押した位置へ戻して一致する）
    const back = await clientPoint(page, lnglat);
    expect(Math.abs(back.x - at.x)).toBeLessThan(3);
    expect(Math.abs(back.y - at.y)).toBeLessThan(3);
    await expect.poll(() => orangeNear(page, back)).toBeGreaterThan(20);
    await expect(page.locator(".toast, [part='toast']").first()).toContainText(
      "古い井戸"
    );
    await shot(page, "memo-wide-3-result");

    // ページを開き直した後も、同じ経緯度に出る
    await page.reload();
    await expect(page.getByTestId("status")).toHaveAttribute(
      "data-state",
      "ready",
      { timeout: 90_000 }
    );
    await waitViewSettled(page);
    expect(await memoLayerCount(page)).toBe(1);
    const again = await clientPoint(page, lnglat);
    await expect.poll(() => orangeNear(page, again)).toBeGreaterThan(20);

    // 印を押すと、吹き出しではなく編集の画面が開く
    await page.mouse.click(again.x, again.y - 18);
    await expect(editor(page)).toBeVisible();
    await expect(titleInput(page)).toHaveValue("古い井戸");
    await titleInput(page).fill("古い井戸（改）");
    await save(page).click();
    await expect(editor(page)).toBeHidden();
    await expect
      .poll(async () => (await storedMemos(page)).memos[0].title)
      .toBe("古い井戸（改）");

    // 削除: 確認に題が出て、やめれば残り、確定すれば印も消える
    await page.mouse.click(again.x, again.y - 18);
    await expect(editor(page)).toBeVisible();
    await page.locator('[part="memo-delete"]').click();
    await expect(page.locator(".memo-delete-text")).toContainText(
      "古い井戸（改）"
    );
    await shot(page, "memo-wide-4-delete-confirm");
    await page.locator(".memo-delete-no").click();
    expect((await storedMemos(page)).memos).toHaveLength(1);
    await page.locator('[part="memo-delete"]').click();
    await page.locator(".memo-delete-yes").click();
    await expect(editor(page)).toBeHidden();
    await waitMemoStored(page, 0);
    await expect.poll(() => orangeNear(page, again)).toBe(0);
    expect(await memoLayerCount(page)).toBe(0);

    expect(errors).toEqual([]);
    expect(strayHits).toEqual([]);
  });

  test("ページのマーカーと重なる場所のメモは、押すと選択のメニューに並び、メモを選ぶと編集の画面が開く", async ({
    page
  }) => {
    await guardNetwork(page);
    await openPage(page);
    const size = page.viewportSize()!;
    const marker = (await markerPoints(page)).find(
      m => m.x > 150 && m.x < size.width - 150 && m.y > 200 && m.y < 600
    );
    expect(marker, "a page marker in view").toBeTruthy();
    await openNewByRightClick(page, marker!.x, marker!.y);
    await titleInput(page).fill("重なるメモ");
    await save(page).click();
    await waitMemoStored(page, 1);
    await waitViewSettled(page);
    await page.mouse.click(marker!.x, marker!.y - 12);
    await expect(menu(page)).toBeVisible();
    await shot(page, "memo-wide-9-overlap-menu");
    const entry = page.locator('[part="poi-menu-item"]', {
      hasText: "重なるメモ"
    });
    await expect(entry).toHaveCount(1);
    await entry.click();
    await expect(editor(page)).toBeVisible();
    await expect(titleInput(page)).toHaveValue("重なるメモ");
  });

  test("マウスの長押しでも出る。ドラッグ・短い押下では出ず、ドラッグで地図は動く", async ({
    page
  }) => {
    await guardNetwork(page);
    await openPage(page);
    // ドラッグ: 700 ms 押したまま動かす → 出ない・地図は動く
    const before = await page.evaluate(() =>
      JSON.stringify((window as any).__maplatUi.app.viewpoint)
    );
    await page.mouse.move(600, 400);
    await page.mouse.down();
    await page.mouse.move(700, 430, { steps: 6 });
    await page.waitForTimeout(HOLD_MS);
    await page.mouse.up();
    await waitViewSettled(page);
    await expect(menu(page)).toBeHidden();
    expect(
      await page.evaluate(() =>
        JSON.stringify((window as any).__maplatUi.app.viewpoint)
      )
    ).not.toBe(before);
    // 短い押下（クリック）
    await page.mouse.click(600, 400);
    await page.waitForTimeout(HOLD_MS);
    await expect(menu(page)).toBeHidden();
    // 長押し
    await mouseHold(page, 650, 420);
    await expect(menu(page)).toBeVisible();
    await expect(menuItem(page)).toHaveText("ここにメモを追加");
    // 地図の別の所を押すとメニューは閉じる
    await page.mouse.click(300, 300);
    await expect(menu(page)).toBeHidden();
  });

  test("ページのマーカーの上の長押し: 離しても吹き出しは開かず、メモのメニューが残る。押したまま大きく動かすと閉じる", async ({
    page
  }) => {
    await guardNetwork(page);
    await openPage(page);
    const size = page.viewportSize()!;
    const marker = (await markerPoints(page)).find(
      m => m.x > 150 && m.x < size.width - 150 && m.y > 200 && m.y < 600
    );
    expect(marker, "a page marker in view").toBeTruthy();
    const x = Math.round(marker!.x);
    const y = Math.round(marker!.y - 12);
    // 長押しして離す（離した拍に Core がマーカーの click を出す）
    await mouseHold(page, x, y);
    await expect(menu(page)).toBeVisible();
    await expect(menuItem(page)).toHaveCount(1);
    await expect(menuItem(page)).toHaveText("ここにメモを追加");
    await page.waitForTimeout(1200);
    await expect(menu(page)).toBeVisible();
    await expect(page.locator('[part="poi-modal"]')).toBeHidden();
    await shot(page, "memo-wide-marker-longpress");
    // 後の普通のクリックは、これまでどおりマーカーを開く
    await page.mouse.click(300, 300);
    await expect(menu(page)).toBeHidden();
    await page.mouse.click(x, y);
    await expect(
      page.locator(
        '[part="poi-modal"]:not([hidden]), [part="poi-menu"]:not([hidden])'
      )
    ).toHaveCount(1);
    await page.mouse.click(300, 300);
    // 押したまま 10 px を超えて動かすと、出ていたメニューは閉じる
    await page.mouse.move(600, 420);
    await page.mouse.down();
    await page.waitForTimeout(HOLD_MS);
    await expect(menu(page)).toBeVisible();
    // メニューは押した点から右下へ開くので、重ならない左上へ動かす（マウスの事象は下のメニューには届かない）
    await page.mouse.move(560, 380, { steps: 4 });
    await expect(menu(page)).toBeHidden();
    await page.mouse.up();
    await expect(menu(page)).toBeHidden();
  });

  test("表示のスイッチは、メモの印だけを出し入れする（ページのマーカーは変わらない）", async ({
    page
  }) => {
    await guardNetwork(page);
    await openPage(page);
    const mainBefore = await page.evaluate(
      () => (window as any).__maplatUi.app.getPoiLayer("main").pois.length
    );
    await openNewByRightClick(page, 700, 450);
    await titleInput(page).fill("スイッチ");
    await save(page).click();
    await waitMemoStored(page, 1);
    await waitViewSettled(page);
    const lnglat = (await storedMemos(page)).memos[0].lnglat as [
      number,
      number
    ];
    const point = await clientPoint(page, lnglat);
    await expect.poll(() => orangeNear(page, point)).toBeGreaterThan(20);

    await memoButton(page).click();
    await expect(list(page)).toBeVisible();
    await shot(page, "memo-wide-5-list");
    const sw = page.locator('[part="memo-visible-switch"]');
    await expect(sw).toBeChecked();
    await sw.evaluate((el: HTMLInputElement) => el.click());
    await expect(sw).not.toBeChecked();
    await page.locator('[part="memo-close"]').click();
    await expect(list(page)).toBeHidden();
    await expect.poll(() => orangeNear(page, point)).toBe(0);
    expect(await memoLayerCount(page)).toBe(0);
    expect((await storedMemos(page)).memos).toHaveLength(1);
    expect(
      await page.evaluate(
        () => (window as any).__maplatUi.app.getPoiLayer("main").pois.length
      )
    ).toBe(mainBefore);

    // 切ったまま開き直しても、切ったまま
    await page.reload();
    await expect(page.getByTestId("status")).toHaveAttribute(
      "data-state",
      "ready",
      { timeout: 90_000 }
    );
    await waitViewSettled(page);
    expect(await memoLayerCount(page)).toBe(0);
    await memoButton(page).click();
    await expect(sw).not.toBeChecked();
    await sw.evaluate((el: HTMLInputElement) => el.click());
    await page.locator('[part="memo-close"]').click();
    const again = await clientPoint(page, lnglat);
    await expect.poll(() => orangeNear(page, again)).toBeGreaterThan(20);
  });

  test("古地図と現代の地図を切り替えても、メモは同じ場所（同じ経緯度）に出る", async ({
    page
  }) => {
    await guardNetwork(page);
    await openPage(page);
    await openNewByRightClick(page, 700, 450);
    await titleInput(page).fill("どちらの地図でも");
    await save(page).click();
    await waitMemoStored(page, 1);
    const lnglat = (await storedMemos(page)).memos[0].lnglat as [
      number,
      number
    ];
    const ids = await page.evaluate(() =>
      (window as any).__maplatUi.app.listMaps().map((m: any) => m.mapID)
    );
    expect(ids).toEqual(expect.arrayContaining(["tatebayashi_ojozu", "osm"]));
    const seen: string[] = [];
    for (const mapID of ["osm", "tatebayashi_ojozu", "osm"]) {
      await page.evaluate(
        id => (window as any).__maplatUi.app.changeMap(id),
        mapID
      );
      await waitViewSettled(page);
      expect(
        await page.evaluate(() => (window as any).__maplatUi.app.currentMapId)
      ).toBe(mapID);
      const layer = await page.evaluate(() => {
        const l = (window as any).__maplatUi.app.getPoiLayer("maplat-ui-memo");
        return l ? l.pois.map((p: any) => p.lnglat) : null;
      });
      expect(layer, mapID).toEqual([lnglat]);
      // 今の地図で、その経緯度に当たる画面の位置に印がある
      const point = await clientPoint(page, lnglat);
      expect(point, mapID).toBeTruthy();
      await expect
        .poll(() => orangeNear(page, point), { message: mapID })
        .toBeGreaterThan(20);
      seen.push(`${mapID}:${Math.round(point.x)},${Math.round(point.y)}`);
    }
    await shot(page, "memo-wide-6-map-switched");
    expect(seen).toHaveLength(3);
  });

  test("一覧: 編集・「地図で見る」・書き出し・読み込み（壊れた JSON は取り込まない）・すべて削除", async ({
    page
  }, testInfo) => {
    await guardNetwork(page);
    await openPage(page);
    await memoButton(page).click();
    await expect(page.locator('[part="memo-empty"]')).toBeVisible();
    await shot(page, "memo-wide-7-list-empty");
    // 長押しを使わない入口: 地図の中心に追加
    await page.locator('[part="memo-add-center"]').click();
    await expect(editor(page)).toBeVisible();
    await titleInput(page).fill("中心のメモ");
    await save(page).click();
    await expect(editor(page)).toBeHidden();
    await waitMemoStored(page, 1);
    await expect(
      page.locator('[part="memo-item"] .memo-item-title')
    ).toHaveText("中心のメモ");
    await expect(page.locator('[part="memo-status"]')).toContainText(
      "中心のメモ"
    );

    // 一覧から編集
    await page.locator('[part="memo-item-main"]').click();
    await expect(editor(page)).toBeVisible();
    await bodyInput(page).fill("本文を足した");
    await save(page).click();
    await expect(page.locator(".memo-item-body")).toHaveText("本文を足した");

    // 書き出し
    await page.locator('[part="memo-more"] summary').click();
    const [download] = await Promise.all([
      page.waitForEvent("download"),
      page.locator('[part="memo-to-file"]').click()
    ]);
    expect(download.suggestedFilename()).toMatch(
      /^maplat-memos-sample-\d{4}-\d{2}-\d{2}\.json$/
    );
    const file = testInfo.outputPath("memos.json");
    await download.saveAs(file);
    const exported = JSON.parse(readFileSync(file, "utf-8"));
    expect(exported).toMatchObject({ format: "maplat-memos", version: 1 });
    expect(exported.memos).toHaveLength(1);
    expect(exported.memos[0]).toMatchObject({
      title: "中心のメモ",
      body: "本文を足した"
    });
    await shot(page, "memo-wide-8-exported");

    // すべて削除（確認の件数つき）→ 空 → 読み込みで戻る
    await page.locator('[part="memo-clear"]').click();
    await expect(page.locator(".memo-clear-text")).toContainText("1 件");
    await page.locator(".memo-clear-yes").click();
    await waitMemoStored(page, 0);
    await expect(page.locator('[part="memo-empty"]')).toBeVisible();
    // 壊れたファイルは取り込まない
    const broken = testInfo.outputPath("broken.json");
    writeFileSync(broken, "{ not json");
    await page.locator(".memo-file").setInputFiles(broken);
    await expect(page.locator('[part="memo-status"]')).toContainText(
      "何も読み込んでいません"
    );
    expect((await storedMemos(page)).memos).toHaveLength(0);
    await page.locator(".memo-file").setInputFiles(file);
    await expect(page.locator('[part="memo-status"]')).toContainText(
      "1 件を読み込みました"
    );
    await waitMemoStored(page, 1);
    const restored = (await storedMemos(page)).memos[0];
    expect(restored.lnglat).toEqual(exported.memos[0].lnglat);

    // 「地図で見る」: その場所が地図の中心になり、一覧は閉じる
    await page.locator('[part="memo-item-show"]').click();
    await expect(list(page)).toBeHidden();
    await waitViewSettled(page);
    const vp = await page.evaluate(
      () => (window as any).__maplatUi.app.viewpoint
    );
    expect(vp.longitude).toBeCloseTo(restored.lnglat[0], 4);
    expect(vp.latitude).toBeCloseTo(restored.lnglat[1], 4);
  });

  test("enable-memo が無ければ、ボタンも右クリックのメニューも出ない（ブラウザ既定のまま）", async ({
    page
  }) => {
    await guardNetwork(page);
    await openPage(page, PLAIN_PAGE);
    await expect(memoButton(page)).toBeHidden();
    const prevented = await page.evaluate(() => {
      const app = (window as any).__maplatUi.app as HTMLElement;
      const evt = new MouseEvent("contextmenu", {
        bubbles: true,
        cancelable: true,
        clientX: 500,
        clientY: 400
      });
      app.dispatchEvent(evt);
      return evt.defaultPrevented;
    });
    expect(prevented).toBe(false);
    await mouseHold(page, 500, 400);
    await expect(menu(page)).toBeHidden();
  });

  test("キーボードだけで、メモを追加・保存・閉じられる", async ({ page }) => {
    await guardNetwork(page);
    await openPage(page);
    await memoButton(page).focus();
    await page.keyboard.press("Enter");
    await expect(list(page)).toBeVisible();
    await expect(page.locator('[part="memo-add-center"]')).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(editor(page)).toBeVisible();
    await expect(titleInput(page)).toBeFocused();
    await page.keyboard.type("キーボードのメモ");
    await page.keyboard.press("Enter"); // 本文へ
    await expect(bodyInput(page)).toBeFocused();
    await page.keyboard.type("本文");
    await page.keyboard.press("Control+Enter");
    await expect(editor(page)).toBeHidden();
    await waitMemoStored(page, 1);
    // Esc で一覧を閉じ、フォーカスは地図メモのボタンへ戻る
    await page.keyboard.press("Escape");
    await expect(list(page)).toBeHidden();
    await expect(memoButton(page)).toBeFocused();
  });
});

test.describe("地図メモ（狭い画面・タッチ）", () => {
  test.use({
    viewport: NARROW,
    hasTouch: true,
    isMobile: true,
    deviceScaleFactor: 2
  });

  async function touchHold(page: Page, x: number, y: number, ms = HOLD_MS) {
    const cdp = await page.context().newCDPSession(page);
    await cdp.send("Input.dispatchTouchEvent", {
      type: "touchStart",
      touchPoints: [{ x, y }]
    });
    await page.waitForTimeout(ms);
    await cdp.send("Input.dispatchTouchEvent", {
      type: "touchEnd",
      touchPoints: []
    });
    await cdp.detach();
  }

  test("タッチの長押し → メモを追加 → 印 → 開き直しても出る。ドラッグ・タップでは出ない", async ({
    page
  }) => {
    const strayHits = await guardNetwork(page);
    const errors = await openPage(page);
    await shot(page, "memo-narrow-0-before");

    // ドラッグ: 動かしながら 800 ms 押す → 出ない
    const cdp = await page.context().newCDPSession(page);
    await cdp.send("Input.dispatchTouchEvent", {
      type: "touchStart",
      touchPoints: [{ x: 200, y: 400 }]
    });
    // 指の速さで動かす（ヘッドレスの描画は遅く、ゆっくり動かすと事象の配送が長押しの時間を越える）
    for (let i = 1; i <= 8; i++) {
      await cdp.send("Input.dispatchTouchEvent", {
        type: "touchMove",
        touchPoints: [{ x: 200 + i * 30, y: 400 }]
      });
      await page.waitForTimeout(40);
    }
    await page.waitForTimeout(HOLD_MS);
    await cdp.send("Input.dispatchTouchEvent", {
      type: "touchEnd",
      touchPoints: []
    });
    await cdp.detach();
    await waitViewSettled(page);
    await expect(menu(page)).toBeHidden();
    // タップ
    await page.touchscreen.tap(200, 420);
    await page.waitForTimeout(HOLD_MS);
    await expect(menu(page)).toBeHidden();

    // 長押し
    await touchHold(page, 150, 500);
    await expect(menu(page)).toBeVisible();
    await expect(menuItem(page)).toHaveText("ここにメモを追加");
    await shot(page, "memo-narrow-1-menu");
    await menuItem(page).tap();
    await expect(editor(page)).toBeVisible();
    await titleInput(page).fill("スマホのメモ");
    await bodyInput(page).fill("長押しで足した");
    await shot(page, "memo-narrow-2-editor");
    // 保存ボタンは、画面キーボードが出ていなくても最初の 1 画面にある
    const saveBox = (await save(page).boundingBox())!;
    expect(saveBox.y + saveBox.height).toBeLessThanOrEqual(NARROW.height);
    await save(page).tap();
    await expect(editor(page)).toBeHidden();
    await waitMemoStored(page, 1);
    await waitViewSettled(page);
    const lnglat = (await storedMemos(page)).memos[0].lnglat as [
      number,
      number
    ];
    const point = await clientPoint(page, lnglat);
    expect(Math.abs(point.x - 150)).toBeLessThan(4);
    expect(Math.abs(point.y - 500)).toBeLessThan(4);
    await expect.poll(() => orangeNear(page, point)).toBeGreaterThan(20);
    await shot(page, "memo-narrow-3-result");

    // 開き直しても出る
    await page.reload();
    await expect(page.getByTestId("status")).toHaveAttribute(
      "data-state",
      "ready",
      { timeout: 90_000 }
    );
    await waitViewSettled(page);
    const again = await clientPoint(page, lnglat);
    await expect.poll(() => orangeNear(page, again)).toBeGreaterThan(20);

    // 一覧（スマホ幅）
    await memoButton(page).tap();
    await expect(list(page)).toBeVisible();
    await shot(page, "memo-narrow-4-list");
    // 横に揺れない
    const overflow = await page.evaluate(() => {
      const ui = (window as any).__maplatUi as HTMLElement;
      const dialog = ui.shadowRoot!.querySelector(
        ".memo-modal .dialog"
      ) as HTMLElement;
      return dialog.scrollWidth - dialog.clientWidth;
    });
    expect(overflow).toBeLessThanOrEqual(0);

    expect(errors).toEqual([]);
    expect(strayHits).toEqual([]);
  });
  test("ページのマーカーの上のタッチの長押し: 選択のメニューに置き換わらず、メモのメニュー（押しやすい高さ）が残る。メモの編集は一覧の上に透けない", async ({
    page
  }) => {
    await guardNetwork(page);
    await openPage(page);
    const marker = (await markerPoints(page)).find(
      m => m.x > 60 && m.x < NARROW.width - 60 && m.y > 150 && m.y < 650
    );
    expect(marker, "a page marker in view").toBeTruthy();
    const x = Math.round(marker!.x);
    const y = Math.round(marker!.y - 12);
    await touchHold(page, x, y);
    await expect(menu(page)).toBeVisible();
    await expect(menuItem(page)).toHaveCount(1);
    await expect(menuItem(page)).toHaveText("ここにメモを追加");
    await page.waitForTimeout(1200);
    await expect(menu(page)).toBeVisible();
    await expect(menuItem(page)).toHaveCount(1);
    await expect(page.locator('[part="poi-modal"]')).toBeHidden();
    const height = (await menuItem(page).boundingBox())!.height;
    expect(height).toBeGreaterThanOrEqual(44);
    await shot(page, "memo-narrow-marker-longpress");

    // 編集の画面を開いたとき、後ろの一覧（すべて削除など）が透けない
    await menuItem(page).tap();
    await titleInput(page).fill("透けない確認");
    await save(page).tap();
    await waitMemoStored(page, 1);
    await memoButton(page).tap();
    await expect(list(page)).toBeVisible();
    await page.locator('[part="memo-item-main"]').first().tap();
    await expect(editor(page)).toBeVisible();
    await expect(list(page)).toBeHidden();
    await shot(page, "memo-narrow-editor-over-list");
    // 閉じると一覧に戻る
    await page.locator('[part="memo-cancel"]').tap();
    await expect(editor(page)).toBeHidden();
    await expect(list(page)).toBeVisible();
  });
  test("指の端末: 一覧と編集のボタン・スイッチ・閉じるは 44px 以上。横向き（低い画面）でも保存のボタンが見え、書きかけは背景を押しても消えない", async ({
    page
  }) => {
    await guardNetwork(page);
    await openPage(page);
    await touchHold(page, 150, 500);
    await menuItem(page).tap();
    await titleInput(page).fill("大きさの確認");
    await save(page).tap();
    await waitMemoStored(page, 1);
    await memoButton(page).tap();
    await expect(list(page)).toBeVisible();
    for (const selector of [
      '[part="memo-modal"] .close',
      '[part="memo-add-center"]',
      '[part="memo-item-edit"]',
      '[part="memo-item-show"]',
      '[part="memo-visible"] .switch',
      ".memo-more-summary"
    ]) {
      const box = (await page.locator(selector).first().boundingBox())!;
      expect(box.height, `${selector} height`).toBeGreaterThanOrEqual(43.5);
      expect(box.width, `${selector} width`).toBeGreaterThanOrEqual(43.5);
    }

    // 横向き（高さ 390）の編集: 本文は 3 行、保存のボタンが画面の中にある
    await page.setViewportSize({ width: 844, height: 390 });
    await page.locator('[part="memo-item-edit"]').first().tap();
    await expect(editor(page)).toBeVisible();
    const body = (await bodyInput(page).boundingBox())!;
    expect(body.height).toBeLessThan(110);
    const saveBox = (await save(page).boundingBox())!;
    expect(saveBox.y).toBeGreaterThanOrEqual(0);
    expect(saveBox.y + saveBox.height).toBeLessThanOrEqual(390);
    await shot(page, "memo-land-editor");

    // 書きかけは、暗い所を押しても閉じない。キャンセルでは確かめる
    await titleInput(page).fill("書きかけに変えた");
    await page.mouse.click(5, 5);
    await expect(editor(page)).toBeVisible();
    await page.locator('[part="memo-cancel"]').tap();
    await expect(page.locator('[part="memo-discard"]')).toBeVisible();
    await page.locator('[part="memo-discard-no"]').tap();
    await expect(editor(page)).toBeVisible();
    await expect(titleInput(page)).toHaveValue("書きかけに変えた");
  });
});
