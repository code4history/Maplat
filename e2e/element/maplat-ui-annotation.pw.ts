// <maplat-ui> の確認ページ（demo/element.html?app=annotation-sample）で、表記レイヤー（設定ファイルの annotations）を確かめる。
// 見本の設定は public/apps/annotation-sample.json（架空の地名。ふつうのマーカー 1 つと、表記のレイヤー 2 つ）。
//   - 表記（文字）は層 A の文字のレイヤー（text-layer）として 1 レイヤー 1 回で渡り、言語（lang）を替えると渡し直す。
//     視点の変化・地図の切り替えでは渡し直さない
//   - 表記のレイヤーは、マーカーの一覧に「地図の文字」の札つきで並び、POI のレイヤーと独立に切り替わる
//     （「マーカーを隠す」は表記を隠さない）
//   - 隠した表記のレイヤーは、拡大の範囲の外へ引いても状態 URL（ht）に残り、その URL を開き直しても隠れたまま
//   - 説明のある表記は押すと説明が開き（マウスとタッチ）、文字だけの表記は押しても何も開かない（地図のクリックになる）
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

/** 層 A の文字のレイヤーの写し（隠しているか・受け取った件数）。 */
const layerOf = (page: Page, key: string) =>
  page.evaluate(k => {
    const layer = (window as any).__maplatUi.app
      .listTextLayers()
      .find((l: any) => l.id === k);
    return layer ? { hide: layer.hide === true, count: layer.count } : null;
  }, key);
/** setTextLayer の呼び出しを控え始める（地図の準備の後から）。 */
const recordTextCalls = (page: Page) =>
  page.evaluate(() => {
    const app = (window as any).__maplatUi.app;
    const calls: Array<{ id: string; texts: string[] }> = [];
    (window as any).__textCalls = calls;
    const original = app.setTextLayer.bind(app);
    app.setTextLayer = (id: string, spec: any) => {
      calls.push({ id, texts: spec.items.map((i: any) => i.text) });
      return original(id, spec);
    };
  });
const textCalls = (
  page: Page
): Promise<Array<{ id: string; texts: string[] }>> =>
  page.evaluate(() => [...(window as any).__textCalls]);
const setLang = (page: Page, lang: string) =>
  page.evaluate(l => (window as any).__maplatUi.setAttribute("lang", l), lang);
const listButton = (page: Page) => page.locator('[part="marker-list"] button');
const listModal = (page: Page) => page.locator('[part="marker-list-modal"]');
const rowOf = (page: Page, key: string) =>
  page.locator(`[part="marker-list-layer"][data-layer-key="${key}"]`);

const hiddenOf = (page: Page) =>
  page.evaluate(() => (window as any).__maplatUi.app.state.hideTextLayer);
/** 地図の上のカーソルの形（層 A が地図の枠に書く）。 */
const cursorOf = (page: Page) =>
  page.evaluate(() => {
    const app = (window as any).__maplatUi.app;
    const viewports = Array.from(
      (app.mapDivDocument ?? app).querySelectorAll(".ol-viewport")
    ) as HTMLElement[];
    return viewports.map(v => v.parentElement?.style.cursor ?? "").join(",");
  });
const pointOf = (page: Page, lng: number, lat: number) =>
  page.evaluate(
    async ([x, y]) =>
      (await (window as any).__maplatUi.app.lngLatToClientPoint(x, y)) as {
        x: number;
        y: number;
      } | null,
    [lng, lat]
  );

for (const [label, viewport, touch] of [
  ["narrow", NARROW, true],
  ["desktop", DESKTOP, false]
] as const) {
  test.describe(`表記レイヤー（${label}）`, () => {
    test.use({ viewport, hasTouch: touch });

    /** 地図の上の点を押す（narrow はタッチ、desktop はマウス）。 */
    const press = async (page: Page, x: number, y: number) => {
      if (touch) await page.touchscreen.tap(x, y);
      else await page.mouse.click(x, y);
    };

    test("表記は文字のレイヤーとして 1 レイヤー 1 回で渡り、言語を替えると渡し直す。視点・地図の切り替えでは呼ばない", async ({
      page
    }) => {
      const stray = await guardNetwork(page);
      await openPage(page);
      // 見本の表記のレイヤーが、層 A の文字のレイヤーに在る（POI のレイヤーには出ない）
      expect(await layerOf(page, TR)).toEqual({ hide: false, count: 3 });
      expect(await layerOf(page, GUIDE)).toEqual({ hide: false, count: 2 });
      expect(
        await page.evaluate(() =>
          (window as any).__maplatUi.app
            .listPoiLayers(false, true)
            .map((l: any) => l.namespaceID)
            .filter((k: string) => k.startsWith("maplat-ui-annotation:"))
        )
      ).toEqual([]);
      // ふつうのマーカーのレイヤーは、表記と別に在る
      expect(
        await page.evaluate(
          () => (window as any).__maplatUi.app.getPoiLayer("main").pois.length
        )
      ).toBe(1);
      await shot(page, `annotation-${label}-1-ja`);

      await recordTextCalls(page);
      await setLang(page, "en");
      await expect.poll(async () => (await textCalls(page)).length).toBe(2);
      const en = await textCalls(page);
      const tr = en.find(c => c.id === TR)!;
      expect(tr.texts[0]).toBe("Sample Castle Ruins");
      expect(tr.texts[1]).toBe("Sample Shrine");
      expect(tr.texts[2]).toBe("Sample\nShopping Street");
      await shot(page, `annotation-${label}-2-en`);

      // 視点の変化・地図の切り替えでは呼ばない
      await page.evaluate(() =>
        (window as any).__maplatUi.app.setViewpoint({ mercZoom: 17 })
      );
      await page.waitForTimeout(600);
      const other = await page.evaluate(() => {
        const app = (window as any).__maplatUi.app;
        const ids = app
          .listMaps()
          .map((m: any) => m.mapID)
          .filter((id: string) => id !== app.currentMapId);
        return ids[0] as string | undefined;
      });
      if (other) {
        await page.evaluate(
          id => (window as any).__maplatUi.app.changeMap(id),
          other
        );
        await page.waitForTimeout(800);
      }
      expect((await textCalls(page)).length).toBe(2);

      await setLang(page, "ja");
      await expect.poll(async () => (await textCalls(page)).length).toBe(4);
      expect(stray).toEqual([]);
    });

    test("マーカーの一覧に「地図の文字」の札つきで並び、POI のレイヤーと独立に切り替わる。「マーカーを隠す」は表記を隠さない", async ({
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
      ).toEqual(["main", TR, GUIDE]);
      const row = rowOf(page, TR);
      await expect(row.locator(".layer-row .name")).toHaveText("地名の翻訳");
      await expect(row.locator('[part="marker-list-layer-kind"]')).toHaveText(
        "地図の文字"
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

      // 表記だけを隠す: ふつうのマーカーのレイヤーは出たまま。隠した状態は層 A の state.hideTextLayer に載る
      const trSwitch = row.locator('[part="marker-list-layer-switch"]');
      await trSwitch.click();
      await expect(trSwitch).not.toBeChecked();
      await expect.poll(async () => (await layerOf(page, TR))?.hide).toBe(true);
      expect(await hiddenOf(page)).toBe(TR);
      expect(
        await page.evaluate(
          () => (window as any).__maplatUi.app.getPoiLayer("main").hide === true
        )
      ).toBe(false);
      // 言語を替えて渡し直しても、隠した状態は保たれる
      await setLang(page, "en");
      await expect(row.locator(".layer-row .name")).toHaveText(
        "Place name translations"
      );
      await expect(row.locator('[part="marker-list-layer-kind"]')).toHaveText(
        "Map text"
      );
      expect((await layerOf(page, TR))?.hide).toBe(true);
      await expect(trSwitch).not.toBeChecked();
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
        .poll(async () =>
          page.evaluate(
            () =>
              (window as any).__maplatUi.app.getPoiLayer("main").hide === true
          )
        )
        .toBe(true);
      expect((await layerOf(page, TR))?.hide).toBe(false);
      await shot(page, `annotation-${label}-5-poi-hidden`);

      // 「マーカーを隠す」は、表記を隠さない
      await page.evaluate(() =>
        (window as any).__maplatUi.app.hideAllMarkers()
      );
      await page.waitForTimeout(300);
      expect((await layerOf(page, TR))?.hide).toBe(false);
      expect((await layerOf(page, GUIDE))?.hide).toBe(false);
    });

    test("一覧の表記の行: 説明の無い行は押すと地図を移すだけ、説明のある行は本文が開く（拡大の範囲の外なら範囲の中へ寄る）", async ({
      page
    }) => {
      await guardNetwork(page);
      await openPage(page);
      await listButton(page).click();
      await expect(listModal(page)).toBeVisible();
      // 拡大の範囲（minZoom 16）を持つ「案内」のレイヤー: 説明の無い行（見本の井戸＝minZoom 18）
      await rowOf(page, GUIDE)
        .locator('[part="marker-list-layer-label"]')
        .click();
      const wells = rowOf(page, GUIDE).locator("button.poi.plain");
      await expect(wells).toHaveCount(1);
      await expect(wells.first().locator(".chevron")).toHaveCount(0);
      // 移す視点を控える（寄せた拡大そのものを確かめる。地図が実際に動き終わるまでは待たない）
      await page.evaluate(() => {
        const app = (window as any).__maplatUi.app;
        const moves: unknown[] = [];
        (window as any).__moves = moves;
        const original = app.setViewpoint.bind(app);
        app.setViewpoint = (view: unknown) => {
          moves.push(view);
          return original(view);
        };
      });
      await wells.first().click();
      // 開く本文が無いので、一覧は閉じて、地図を見せる
      await expect(listModal(page)).toBeHidden();
      const moves = await page.evaluate(() => (window as any).__moves);
      // 「見本の井戸」は minZoom 18 の表記: 範囲の中（18）へ寄せて、表記の位置へ移す
      expect(moves).toEqual([
        { longitude: 139.5335, latitude: 36.248, mercZoom: 18 }
      ]);
      // 動き終わる（視点が 2 回続けて同じ）のを待って、表記の位置に着いたことを確かめる
      let last = "";
      await expect
        .poll(
          async () => {
            const now = await page.evaluate(() => {
              const v = (window as any).__maplatUi.app.viewpoint;
              return JSON.stringify([v.mercZoom, v.longitude, v.latitude]);
            });
            const settled = now === last;
            last = now;
            return settled;
          },
          { timeout: 30_000, intervals: [700] }
        )
        .toBe(true);
      const vp = await page.evaluate(
        () => (window as any).__maplatUi.app.viewpoint
      );
      expect(Math.abs(vp.longitude - 139.5335)).toBeLessThan(0.002);
      expect(Math.abs(vp.latitude - 36.248)).toBeLessThan(0.002);
      // 説明のある行は本文が開く（一覧は閉じたので、開き直す）
      await listButton(page).click();
      await expect(listModal(page)).toBeVisible();
      await rowOf(page, GUIDE)
        .locator('[part="marker-list-layer-label"]')
        .click();
      await rowOf(page, GUIDE)
        .locator("button.poi:not(.plain)")
        .first()
        .click();
      await expect(
        rowOf(page, GUIDE).locator(".poi-content").first()
      ).toContainText("拡大の範囲");
      await shot(page, `annotation-${label}-9-list-rows`);
    });

    test("隠した表記は、拡大の範囲の外へ引いても状態 URL（ht）に残り、URL を開き直しても隠れたまま", async ({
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
      // 一覧のスイッチで隠す
      await listButton(page).click();
      const sw = rowOf(page, GUIDE).locator(
        '[part="marker-list-switch"], [part="marker-list-layer-switch"]'
      );
      await sw.click();
      await expect
        .poll(async () => (await layerOf(page, GUIDE))?.hide)
        .toBe(true);
      // 範囲の外へ引いても、隠した状態は状態 URL に残る
      await zoomTo(12);
      await page.waitForTimeout(500);
      expect((await layerOf(page, GUIDE))?.hide).toBe(true);
      expect(await hiddenOf(page)).toBe(GUIDE);
      const url = await viewUrl();
      expect(decodeURIComponent(url)).toContain("ht:guide");
      expect(decodeURIComponent(url)).not.toContain("hl:");
      // その URL を開き直す（拡大の範囲の外のまま）: 隠れたまま
      await page.goto("about:blank");
      await guardNetwork(page);
      await page.goto(url);
      await expect(page.getByTestId("status")).toHaveAttribute(
        "data-state",
        "ready",
        { timeout: 90_000 }
      );
      expect((await layerOf(page, GUIDE))?.hide).toBe(true);
      expect((await layerOf(page, TR))?.hide).toBe(false);
      await zoomTo(17);
      await page.waitForTimeout(500);
      expect((await layerOf(page, GUIDE))?.hide).toBe(true);
      expect(decodeURIComponent(await viewUrl())).toContain("ht:guide");
      // 出し直すと URL から消える
      await listButton(page).click();
      await rowOf(page, GUIDE)
        .locator('[part="marker-list-layer-switch"]')
        .click();
      await expect
        .poll(async () => (await layerOf(page, GUIDE))?.hide)
        .toBe(false);
      await expect
        .poll(async () => decodeURIComponent(await viewUrl()))
        .not.toContain("ht:");
      await shot(page, `annotation-${label}-8-hidden-after-reopen`);
    });

    test("説明のある表記は押すと説明が開き、文字だけの表記は押しても何も開かず地図のクリックになる", async ({
      page
    }) => {
      await guardNetwork(page);
      await openPage(page);
      const poiModal = page.locator('[part="poi-modal"]');
      await page.evaluate(() => {
        const app = (window as any).__maplatUi.app;
        (window as any).__events = [] as string[];
        for (const name of ["clickText", "clickMap", "clickMarker"])
          app.addEventListener(name, () => (window as any).__events.push(name));
        // 押し方の切り分け用（落ちたとき、どこまで届いたかを失敗の表示に出す）
        for (const name of ["pointerdown", "pointerup", "click"])
          app.addEventListener(
            name,
            (e: any) =>
              (window as any).__pointer.push(`${name}:${e.pointerType ?? "-"}`),
            true
          );
        (window as any).__pointer = [] as string[];
        return app.setViewpoint({
          longitude: 139.536,
          latitude: 36.251,
          mercZoom: 17
        });
      });
      await page.waitForTimeout(1000);
      // 文字は地点の上（下地の下端が地点の 10px 上）にある
      const shrine = (await pointOf(page, 139.536, 36.251))!;
      // 押せる表記（説明あり）の上だけ指の形になる（マウスのとき）
      if (!touch) {
        await page.mouse.move(shrine.x, shrine.y - 24);
        await expect.poll(() => cursorOf(page)).toContain("pointer");
      }
      // 吹き出しの hidden が書かれた順と呼び出しの元を控える（押し方の切り分け用）
      await page.evaluate(() => {
        const ui = (window as any).__maplatUi as HTMLElement;
        const modal = ui.shadowRoot!.querySelector('[part="poi-modal"]')!;
        const log: string[] = [];
        (window as any).__modalLog = log;
        const desc = Object.getOwnPropertyDescriptor(
          HTMLElement.prototype,
          "hidden"
        )!;
        modal.addEventListener(
          "click",
          (e: any) =>
            log.push(
              `click type=${e.pointerType} trusted=${e.isTrusted} target=${e.target === modal ? "modal" : e.target?.localName}`
            ),
          true
        );
        Object.defineProperty(modal, "hidden", {
          configurable: true,
          get: () => desc.get!.call(modal),
          set: (value: boolean) => {
            log.push(
              `hidden=${value} ${(new Error().stack ?? "").split("\n").slice(2, 5).join(" <- ")}`
            );
            desc.set!.call(modal, value);
          }
        });
      });
      await press(page, shrine.x, shrine.y - 24);
      await page.waitForTimeout(1500);
      expect(
        await page.evaluate(() => ({
          events: (window as any).__events,
          pointer: (window as any).__pointer
        })),
        "押した後に届いた事象（clickText が出ていること）"
      ).toMatchObject({ events: ["clickText"] });
      try {
        await expect(poiModal).toBeVisible({ timeout: 10_000 });
      } catch (error) {
        // 開いたのに閉じられたのか、そもそも開かなかったのかを、失敗の表示に出す
        const log = await page.evaluate(() => (window as any).__modalLog);
        throw new Error(`${String(error)}\nmodal log: ${JSON.stringify(log)}`, {
          cause: error
        });
      }
      await expect(page.locator('[part="poi-title"]')).toHaveText("見本神社");
      await expect(poiModal).toContainText("架空の神社です");
      expect(await page.evaluate(() => (window as any).__events)).toEqual([
        "clickText"
      ]);
      await shot(page, `annotation-${label}-7-bubble`);
      // 閉じて、説明の無い表記（商店街）を押す: 吹き出しは開かず、地図のクリックになる
      await page.locator('[part="poi-close"]').click();
      await expect(poiModal).toBeHidden();
      await page.evaluate(() => {
        (window as any).__events.length = 0;
        return (window as any).__maplatUi.app.setViewpoint({
          longitude: 139.53,
          latitude: 36.2468,
          mercZoom: 17
        });
      });
      await page.waitForTimeout(1000);
      const street = (await pointOf(page, 139.53, 36.2468))!;
      // 説明の無い表記は押せる見た目にならない（指の形にならない）
      if (!touch) {
        await page.mouse.move(street.x, street.y - 28);
        await page.waitForTimeout(300);
        expect(await cursorOf(page)).not.toContain("pointer");
      }
      await press(page, street.x, street.y - 28);
      await page.waitForTimeout(800);
      await expect(poiModal).toBeHidden();
      const events = await page.evaluate(() => (window as any).__events);
      expect(events).toContain("clickMap");
      expect(events).not.toContain("clickText");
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
        await page.evaluate(() =>
          (window as any).__maplatUi.app.listTextLayers()
        )
      ).toEqual([]);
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

test("古地図の座標 0（画像の左端・上端）に置いた表記でも、例外を出さずにほかの表記と一緒に受け取られる", async ({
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
  expect(await layerOf(page, "maplat-ui-annotation:corner")).toEqual({
    hide: false,
    count: 3
  });
  await page.waitForTimeout(1000);
  expect(errors).toEqual([]);
});
