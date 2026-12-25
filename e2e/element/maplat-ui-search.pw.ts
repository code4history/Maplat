// <maplat-ui> の確認ページ（demo/element.html?search=1）で、検索のボタンとパネルを確かめる。
//   - 検索のボタン → パネル → 入力 → Enter → 一覧 → 行を開く → マーカーの詳しい情報、を画面で通す
//   - マーカーの検索は外へ何も送らない（検索の前後で通信の記録が 1 件も増えない）
//   - IME の変換中の Enter では送らない・打つだけでは探さない
//   - 狭い画面（390×844）では下から出る板になり、画面キーボードで見える範囲が狭まっても欄と状態の行が見える
//   - キーボードだけで同じ仕事を終えられる
// 資料: public/apps/sample.json（マーカーは 130 件余り。「寺」で 1 種類 10 件を超える）。
// 外部への要求は出さない（タイルと画像は単色の PNG に差し替え、それ以外の localhost 以外の要求は止めて数える）。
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

const PAGE = "/demo/element.html?search=1";
const PLAIN_PAGE = "/demo/element.html";
const SHOTS = process.env.MAPLAT_UI_SHOTS_DIR;

const NARROW = { width: 390, height: 844 };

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
      url.startsWith("http://127.0.0.1:")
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

async function openPage(page: Page, url = PAGE) {
  await page.goto(url);
  await expect(page.getByTestId("status")).toHaveAttribute(
    "data-state",
    "ready",
    { timeout: 90_000 }
  );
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

const searchButton = (page: Page) => page.locator('[part="search"] button');
const panel = (page: Page) => page.locator('[part="search-panel"]');
const input = (page: Page) => page.locator('[part="search-input"]');
const status = (page: Page) => page.locator('[part="search-status"]');
const rows = (page: Page) => page.locator('[part="search-result"]');

/** Shadow DOM の中でフォーカスのある要素の part。 */
const focusedPart = (page: Page) =>
  page.evaluate(() =>
    (window as any).__maplatUi.shadowRoot.activeElement?.getAttribute("part")
  );

test.describe("search panel (wide)", () => {
  test("enable-search が無ければ検索のボタンを出さない", async ({ page }) => {
    const strayHits = await guardNetwork(page);
    await openPage(page, PLAIN_PAGE);
    await waitViewSettled(page);
    await expect(page.locator('[part="search"]')).toBeHidden();
    await expect(panel(page)).toBeHidden();
    await shot(page, "before-wide");
    expect(strayHits).toEqual([]);
  });

  test("検索のボタン → パネル → Enter → 一覧 → 行を開く → マーカーの詳しい情報", async ({
    page
  }) => {
    const strayHits = await guardNetwork(page);
    await openPage(page);
    await waitViewSettled(page);
    // 検索のボタンは最初の 1 画面（左上の列）にある
    const button = await searchButton(page).boundingBox();
    expect(button!.y).toBeLessThan(300);
    await shot(page, "j1-wide-1-before");

    await searchButton(page).click();
    await expect(panel(page)).toBeVisible();
    await expect(input(page)).toBeFocused();
    await expect(searchButton(page)).toHaveAttribute("aria-expanded", "true");
    // パネルは押したボタンのすぐ隣に開く（その場に出す）
    const box = (await panel(page).boundingBox())!;
    expect(box.x - (button!.x + button!.width)).toBeLessThan(16);
    expect(Math.abs(box.y - button!.y)).toBeLessThan(160);
    await shot(page, "j1-wide-2-open");

    // 打つだけでは探さない
    await page.keyboard.type("寺");
    await page.waitForTimeout(300);
    await expect(rows(page)).toHaveCount(0);
    await expect(status(page)).toHaveText("");

    await page.keyboard.press("Enter");
    await expect(rows(page)).toHaveCount(10);
    // 件数は合計の 1 行（種類ごとの数は見出しにある）
    await expect(status(page)).toHaveText(/^\d+ 件/);
    await expect(page.locator('[part="search-group-title"]')).toContainText(
      "この地図のマーカー"
    );
    await expect(page.locator('[part="search-more"]')).toContainText(
      "さらに表示"
    );
    // 一覧と地図を見比べられる: モーダルではなく、地図は操作できる
    expect(
      await page.evaluate(
        () =>
          (window as any).__maplatUi.shadowRoot.querySelectorAll("[inert]")
            .length
      )
    ).toBe(0);
    await shot(page, "j1-wide-3-results");

    // 行を開くと、その下に本文が開き、地図は選んだマーカーへ寄る
    const before = await page.evaluate(
      () => (window as any).__maplatUi.app.viewpoint
    );
    await shot(page, "j2-wide-1-before");
    await rows(page).nth(1).click();
    await expect(rows(page).nth(1)).toHaveAttribute("aria-expanded", "true");
    const detail = page.locator('[part="search-result-detail"]').nth(1);
    await expect(detail).toBeVisible();
    await shot(page, "j2-wide-2-detail");
    await waitViewSettled(page);
    const target = await page.evaluate(() => {
      const ui = (window as any).__maplatUi;
      const id =
        ui.shadowRoot.querySelectorAll("li.search-item")[1].dataset.poiId;
      return { id, lnglat: ui.app.getMarker(id).lnglat, vp: ui.app.viewpoint };
    });
    expect(target.vp.longitude).not.toBeCloseTo(before.longitude, 4);
    expect(target.vp.longitude).toBeCloseTo(target.lnglat[0], 1);
    expect(target.vp.latitude).toBeCloseTo(target.lnglat[1], 1);
    // 選んだマーカーは、パネルに隠れていない範囲に来る（中央の近くかは maplat-ui-search-layout.pw.ts で確かめる）
    const after = (await panel(page).boundingBox())!;
    const markerAt = await page.evaluate(async () => {
      const ui = (window as any).__maplatUi;
      const id =
        ui.shadowRoot.querySelectorAll("li.search-item")[1].dataset.poiId;
      const lnglat = ui.app.getMarker(id).lnglat;
      return ui.app.lngLatToClientPoint(lnglat[0], lnglat[1]);
    });
    expect(markerAt.x).toBeGreaterThan(after.x + after.width);
    await shot(page, "j2-wide-3-selected");

    // マーカーの詳しい情報（POI の吹き出し）を開いて閉じると、行は開いたまま、フォーカスは押したボタンへ戻る
    await page.locator('[part="search-open-marker"]').click();
    await expect(page.locator('[part="poi-modal"]')).toBeVisible();
    await shot(page, "j2-wide-4-marker-details");
    await page.locator('[part="poi-close"]').click();
    await expect(page.locator('[part="poi-modal"]')).toBeHidden();
    await expect(rows(page).nth(1)).toHaveAttribute("aria-expanded", "true");
    expect(await focusedPart(page)).toBe("search-open-marker");

    // 閉じても結果は残る（検索のボタンに印）。検索結果を消すと印も消える
    await page.locator('[part="search-close"]').click();
    await expect(panel(page)).toBeHidden();
    await expect(page.locator('[part="search"]')).toHaveAttribute(
      "data-has-results",
      ""
    );
    expect(await focusedPart(page)).toBeNull();
    await shot(page, "j5-wide-1-closed-with-results");
    await searchButton(page).click();
    await expect(rows(page)).toHaveCount(10);
    await page.locator('[part="search-clear"]').click();
    await expect(rows(page)).toHaveCount(0);
    await expect(input(page)).toBeFocused();
    await shot(page, "j5-wide-2-cleared");
    expect(strayHits).toEqual([]);
  });

  test("マーカーの検索は外へ何も送らない（開く・打つ・Enter・一覧の間、通信の記録が増えない）", async ({
    page
  }) => {
    const strayHits = await guardNetwork(page);
    const requests: string[] = [];
    // ページの要求に加えて、Service Worker・Worker の要求も受けるため、文脈（context）の側で記録する
    page.context().on("request", request => requests.push(request.url()));
    await openPage(page);
    await waitViewSettled(page);
    // 起動の通信（タイル・画像）が止むのを待つ
    await expect
      .poll(
        async () => {
          const n = requests.length;
          await page.waitForTimeout(1500);
          return requests.length - n;
        },
        { timeout: 60_000 }
      )
      .toBe(0);
    // ページの中の通信の口を数える受け皿に差し替える
    await page.evaluate(() => {
      const w = window as any;
      w.__netCalls = [] as string[];
      const count = (name: string) => w.__netCalls.push(name);
      const fetch0 = w.fetch.bind(w);
      w.fetch = (...args: unknown[]) => {
        count("fetch");
        return fetch0(...args);
      };
      const send0 = XMLHttpRequest.prototype.send;
      XMLHttpRequest.prototype.send = function (...args: any[]) {
        count("XMLHttpRequest");
        return send0.apply(this, args as any);
      };
      const beacon0 = navigator.sendBeacon.bind(navigator);
      navigator.sendBeacon = (...args: any[]) => {
        count("sendBeacon");
        return (beacon0 as any)(...args);
      };
      for (const name of ["WebSocket", "EventSource"]) {
        const Original = w[name];
        w[name] = function (...args: unknown[]) {
          count(name);
          return new Original(...args);
        };
      }
    });
    // 記録が働いていること（空のままなら、下の「増えない」は何も確かめていない）
    expect(requests.length).toBeGreaterThan(0);
    const mark = requests.length;

    await searchButton(page).click();
    await expect(input(page)).toBeFocused();
    await page.keyboard.type("寺");
    await page.keyboard.press("Enter");
    await expect(rows(page)).toHaveCount(10);
    await page.locator('[part="search-more"]').click();
    await expect(rows(page)).not.toHaveCount(10);
    // 0 件の語・消す・閉じる・開き直す
    await input(page).fill("この語に当たるマーカーは無い");
    await page.keyboard.press("Enter");
    await expect(status(page)).toContainText("見つかりませんでした");
    await input(page).fill("寺");
    await page.locator('[part="search-submit"]').click();
    await expect(rows(page)).toHaveCount(10);
    await page.locator('[part="search-clear"]').click();
    await page.locator('[part="search-close"]').click();
    await searchButton(page).click();
    await page.waitForTimeout(1500);

    expect(requests.slice(mark)).toEqual([]);
    expect(await page.evaluate(() => (window as any).__netCalls)).toEqual([]);
    expect(strayHits).toEqual([]);
  });

  test("行を開いて地図が寄っても、入れた語とマーカーの名前はどの要求にも現れない（外のホストへの要求も 0 件）", async ({
    page
  }) => {
    const strayHits = await guardNetwork(page);
    const seen: string[] = [];
    // 文脈の側で記録する（Service Worker・Worker・iframe の要求も受ける）。URL と本文を残す
    page
      .context()
      .on("request", request =>
        seen.push(`${request.url()}\n${request.postData() ?? ""}`)
      );
    await openPage(page);
    await waitViewSettled(page);
    // 記録が働いていること（起動の要求が入っている）
    expect(seen.length).toBeGreaterThan(0);
    await searchButton(page).click();
    await page.keyboard.type("寺");
    await page.keyboard.press("Enter");
    await expect(rows(page)).toHaveCount(10);
    const names = await rows(page).evaluateAll(list =>
      list.map(el => el.querySelector(".name")?.textContent ?? "")
    );
    await rows(page).nth(2).click();
    await expect(rows(page).nth(2)).toHaveAttribute("aria-expanded", "true");
    await waitViewSettled(page);
    await page.locator('[part="search-open-marker"]').click();
    await expect(page.locator('[part="poi-modal"]')).toBeVisible();
    await page.locator('[part="poi-close"]').click();
    await page.waitForTimeout(1000);
    const joined = seen.join("\n");
    const decoded = (() => {
      try {
        return decodeURIComponent(joined);
      } catch {
        return joined;
      }
    })();
    for (const word of ["寺", ...names.filter(Boolean)]) {
      expect(joined.includes(word), `未変換: ${word}`).toBe(false);
      expect(joined.includes(encodeURIComponent(word)), `変換: ${word}`).toBe(
        false
      );
      expect(decoded.includes(word), `復号: ${word}`).toBe(false);
    }
    expect(strayHits).toEqual([]);
  });

  test("IME の変換中の Enter では送らない（Chrome と Safari のイベントの順）", async ({
    page
  }) => {
    await guardNetwork(page);
    await openPage(page);
    await searchButton(page).click();
    await input(page).fill("寺");
    const prevented = await page.evaluate(() => {
      const el = (window as any).__maplatUi.shadowRoot.querySelector(
        '[part="search-input"]'
      ) as HTMLInputElement;
      const key = (init: KeyboardEventInit) => {
        const evt = new KeyboardEvent("keydown", {
          bubbles: true,
          cancelable: true,
          composed: true,
          ...init
        });
        el.dispatchEvent(evt);
        return evt.defaultPrevented;
      };
      // Chrome: 変換の確定の Enter の keydown は isComposing: true（key は Process）
      el.dispatchEvent(new CompositionEvent("compositionstart"));
      const chrome = key({
        key: "Process",
        code: "Enter",
        keyCode: 229,
        isComposing: true
      });
      el.dispatchEvent(new CompositionEvent("compositionend", { data: "寺" }));
      // Safari: compositionend の後に keydown が来る（isComposing: false・keyCode: 229）
      el.dispatchEvent(new CompositionEvent("compositionstart"));
      el.dispatchEvent(new CompositionEvent("compositionend", { data: "寺" }));
      const safari = key({ key: "Enter", code: "Enter", keyCode: 229 });
      return { chrome, safari };
    });
    expect(prevented).toEqual({ chrome: true, safari: true });
    await page.waitForTimeout(300);
    await expect(rows(page)).toHaveCount(0);
    await expect(status(page)).toHaveText("");
    // 本物の Enter では送る
    await page.keyboard.press("Enter");
    await expect(rows(page)).toHaveCount(10);
  });

  test("キーボードだけで、検索 → 行を開く → マーカーの詳しい情報 → 閉じる、を終えられる", async ({
    page
  }) => {
    await guardNetwork(page);
    await openPage(page);
    await waitViewSettled(page);
    // 検索のボタンまで Tab で進む（左上の列の最後）
    await page.locator('[part="zoom-in"]').focus();
    for (let i = 0; i < 8; i++) {
      if (await searchButton(page).evaluate(el => el.matches(":focus"))) break;
      await page.keyboard.press("Tab");
    }
    await expect(searchButton(page)).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(input(page)).toBeFocused();
    await page.keyboard.type("城");
    await page.keyboard.press("Enter");
    await expect(rows(page).first()).toBeVisible();
    // 欄 → 検索 → 閉じる → 検索結果を消す → 最初の行
    const order: Array<string | null> = [];
    for (let i = 0; i < 4; i++) {
      await page.keyboard.press("Tab");
      order.push(await focusedPart(page));
    }
    expect(order).toEqual([
      "search-submit",
      "search-close",
      "search-clear",
      "search-result"
    ]);
    await page.keyboard.press("Enter");
    await expect(rows(page).first()).toHaveAttribute("aria-expanded", "true");
    await page.keyboard.press("Tab");
    expect(await focusedPart(page)).toBe("search-open-marker");
    await page.keyboard.press("Enter");
    await expect(page.locator('[part="poi-modal"]')).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(page.locator('[part="poi-modal"]')).toBeHidden();
    expect(await focusedPart(page)).toBe("search-open-marker");
    // Esc でパネルを閉じると、フォーカスは検索のボタンへ戻る
    await page.keyboard.press("Escape");
    await expect(panel(page)).toBeHidden();
    await expect(searchButton(page)).toBeFocused();
  });

  test("ヘルプに検索の行と虫めがねのアイコンが出る", async ({ page }) => {
    await guardNetwork(page);
    await openPage(page);
    await page.locator('[part="help"] button').click();
    const body = page.locator('[part="help-body"]');
    const line = body.locator("li", { hasText: "この地図のマーカーを" });
    await expect(line).toBeVisible();
    await expect(line.locator(".help-icon svg")).toBeVisible();
    await line.scrollIntoViewIfNeeded();
    await shot(page, "help-wide");
  });
});

test.describe("search panel (narrow 390x844)", () => {
  test.use({ viewport: NARROW, hasTouch: true });

  test("enable-search が無いときの画面（前）", async ({ page }) => {
    await guardNetwork(page);
    await openPage(page, PLAIN_PAGE);
    await waitViewSettled(page);
    await expect(page.locator('[part="search"]')).toBeHidden();
    await shot(page, "before-narrow");
  });

  test("下から出る板になり、重なる下の部品を隠す。行を開いて選んだマーカーは板に隠れない", async ({
    page
  }) => {
    const strayHits = await guardNetwork(page);
    await openPage(page);
    await waitViewSettled(page);
    const frame = (await page.locator('[part="frame"]').boundingBox())!;
    // 検索のボタンは最初の 1 画面にある
    const button = (await searchButton(page).boundingBox())!;
    expect(button.y + button.height).toBeLessThan(NARROW.height / 2);
    await expect(page.locator('[part="slider"]')).toBeVisible();
    await shot(page, "j1-narrow-1-before");

    await searchButton(page).tap();
    await expect(panel(page)).toBeVisible();
    await expect(input(page)).toBeFocused();
    await page.waitForTimeout(400);
    const sheet = (await panel(page).boundingBox())!;
    // 左右いっぱい・枠の下端に付く
    expect(Math.abs(sheet.x - frame.x)).toBeLessThan(2);
    expect(Math.abs(sheet.width - frame.width)).toBeLessThan(2);
    expect(
      Math.abs(sheet.y + sheet.height - (frame.y + frame.height))
    ).toBeLessThan(2);
    // 開いている間は、下の地図スライダー・透過度・左下と右下の列を隠す
    await expect(page.locator('[part="slider"]')).toBeHidden();
    await expect(page.locator('[part="map-switcher"]')).toBeHidden();
    await expect(page.locator('[part="help"]')).toBeHidden();
    await expect(page.locator('[part="info"]')).toBeHidden();
    await shot(page, "j1-narrow-2-open");

    await page.keyboard.type("寺");
    await page.keyboard.press("Enter");
    await expect(rows(page)).toHaveCount(10);
    await page.waitForTimeout(300);
    const withResults = (await panel(page).boundingBox())!;
    // 板は枠の半分より低い（地図の中央を隠さない）
    expect(withResults.height).toBeLessThanOrEqual(frame.height * 0.45 + 1);
    expect(withResults.y).toBeGreaterThan(frame.y + frame.height / 2);
    // 欄・「検索」・状態の行・「検索結果を消す」は板の上端にあり、送らずに届く
    for (const part of [
      "search-input",
      "search-submit",
      "search-status",
      "search-clear"
    ]) {
      const box = (await page.locator(`[part="${part}"]`).boundingBox())!;
      expect(box.y, part).toBeGreaterThanOrEqual(withResults.y);
      expect(box.y + box.height, part).toBeLessThanOrEqual(withResults.y + 110);
    }
    // 開いてすぐに打っても、要素の中身が上へ送られない（板の出方が、要素の中に送れる余りを作らない）
    expect(
      await page.evaluate(() => {
        const ui = (window as any).__maplatUi;
        return [ui.scrollTop, ui.scrollLeft, window.scrollY];
      })
    ).toEqual([0, 0, 0]);
    expect((await page.locator('[part="frame"]').boundingBox())!.y).toBe(
      frame.y
    );
    // ページ全体が横に揺れない
    expect(
      await page.evaluate(
        () =>
          document.documentElement.scrollWidth <=
          document.documentElement.clientWidth
      )
    ).toBe(true);
    await shot(page, "j1-narrow-3-results");

    await shot(page, "j2-narrow-1-before");
    await rows(page).nth(1).tap();
    await expect(rows(page).nth(1)).toHaveAttribute("aria-expanded", "true");
    await expect(page.locator('[part="search-open-marker"]')).toBeInViewport();
    await shot(page, "j2-narrow-2-detail");
    await waitViewSettled(page);
    // 選んだマーカー（地図の中央）は、板の上端より上に見えている
    const point = await page.evaluate(async () => {
      const ui = (window as any).__maplatUi;
      const id =
        ui.shadowRoot.querySelectorAll("li.search-item")[1].dataset.poiId;
      const [lng, lat] = ui.app.getMarker(id).lnglat;
      return ui.app.lngLatToClientPoint(lng, lat);
    });
    const open = (await panel(page).boundingBox())!;
    expect(point.y).toBeLessThan(open.y);
    await shot(page, "j2-narrow-3-selected");

    await page.locator('[part="search-open-marker"]').tap();
    await expect(page.locator('[part="poi-modal"]')).toBeVisible();
    await shot(page, "j2-narrow-4-marker-details");
    await page.locator('[part="poi-close"]').tap();

    // 閉じると下の部品が戻り、結果は残る
    await page.locator('[part="search-close"]').tap();
    await expect(panel(page)).toBeHidden();
    await expect(page.locator('[part="slider"]')).toBeVisible();
    await expect(page.locator('[part="help"]')).toBeVisible();
    await expect(page.locator('[part="search"]')).toHaveAttribute(
      "data-has-results",
      ""
    );
    await shot(page, "j5-narrow-1-closed-with-results");
    expect(strayHits).toEqual([]);
  });

  test("画面キーボードで見える範囲が狭まっても、欄と状態の行が見える範囲に残る", async ({
    page
  }) => {
    await guardNetwork(page);
    await openPage(page);
    await waitViewSettled(page);
    await searchButton(page).tap();
    await expect(input(page)).toBeFocused();
    await page.keyboard.type("寺");
    await page.keyboard.press("Enter");
    await expect(rows(page)).toHaveCount(10);
    // 画面キーボードが下の 336px を覆った状態にする（見える範囲の高さだけを小さくして resize を知らせる。
    // iOS Safari は画面キーボードで配置の基準の大きさを変えない）
    const visible = NARROW.height - 336;
    await page.evaluate(height => {
      const vv = window.visualViewport!;
      Object.defineProperty(vv, "height", {
        configurable: true,
        get: () => height
      });
      vv.dispatchEvent(new Event("resize"));
    }, visible);
    await page.waitForTimeout(200);
    const sheet = (await panel(page).boundingBox())!;
    expect(sheet.y + sheet.height).toBeLessThanOrEqual(visible + 1);
    expect(sheet.y).toBeGreaterThanOrEqual(0);
    for (const part of ["search-input", "search-submit", "search-status"]) {
      const box = (await page.locator(`[part="${part}"]`).boundingBox())!;
      expect(box.y, part).toBeGreaterThanOrEqual(0);
      expect(box.y + box.height, part).toBeLessThanOrEqual(visible);
    }
    await shot(page, "narrow-keyboard-covered");
    // 画面キーボードが下がったら、板は枠の下端へ戻る
    await page.evaluate(() => {
      const vv = window.visualViewport!;
      delete (vv as any).height;
      vv.dispatchEvent(new Event("resize"));
    });
    await page.waitForTimeout(200);
    const frame = (await page.locator('[part="frame"]').boundingBox())!;
    const back = (await panel(page).boundingBox())!;
    expect(
      Math.abs(back.y + back.height - (frame.y + frame.height))
    ).toBeLessThan(2);
  });

  test("動きを減らす設定では、板の出方の動きを止める", async ({ page }) => {
    await guardNetwork(page);
    await page.emulateMedia({ reducedMotion: "reduce" });
    await openPage(page);
    await searchButton(page).tap();
    expect(
      await panel(page).evaluate(el => getComputedStyle(el).animationName)
    ).toBe("none");
    await page.emulateMedia({ reducedMotion: "no-preference" });
    expect(
      await panel(page).evaluate(el => getComputedStyle(el).animationName)
    ).toBe("search-sheet-in");
  });
});
