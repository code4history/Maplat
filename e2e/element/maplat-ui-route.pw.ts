// <maplat-ui> の確認ページ（demo/element.html）で、検索の結果への経路を確かめる。
// 本物の位置検索のサービスは呼ばない: 提供元は、確認ページの見本（?search=fake。架空の経路を返し、通信しない）。
//   - 「ここへの経路を調べる」→ 徒歩の経路（所要時間・距離・道順）と、地図の点線
//   - 出発地: 現在地は、GPS のボタンで位置の取得を始めるまで押せない（経路の操作からは位置の取得を始めない）
//   - 手段の切り替え（バス・電車）: 乗り換えの案と直行の案の一覧、区間ごとの色分け
//   - 見つからない・失敗・遅い答え。古地図の範囲の外への経路
// 地図の線は、<maplat-app> の addLine・removeLine への呼び出しを数えて確かめる。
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

const FAKE_PAGE = "/demo/element.html?search=fake";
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

/**
 * 確認ページを開き、地図の線と、見本の提供元の経路の呼び出しを数え始める。
 * 線の一覧は id を返さないので、<maplat-app> の addLine・removeLine を見張る。
 */
async function openPage(page: Page, url = FAKE_PAGE) {
  const errors: string[] = [];
  page.on("pageerror", error => errors.push(error.message));
  await page.goto(url);
  await expect(page.getByTestId("status")).toHaveAttribute(
    "data-state",
    "ready",
    { timeout: 90_000 }
  );
  await waitViewSettled(page);
  await page.evaluate(() => {
    const w = window as any;
    const app = w.__maplatUi.app;
    w.__lines = new Map<string, unknown>();
    const add = app.addLine.bind(app);
    const remove = app.removeLine.bind(app);
    app.addLine = (data: any) => {
      const id = add(data);
      w.__lines.set(id, JSON.parse(JSON.stringify({ ...data, id })));
      return id;
    };
    app.removeLine = (id: string) => {
      w.__lines.delete(id);
      return remove(id);
    };
    w.__routeCalls = [] as unknown[];
    const provider = w.__maplatUi.locationProviders[0];
    const route0 = provider.route;
    provider.route = (query: unknown, context: unknown) => {
      w.__routeCalls.push(JSON.parse(JSON.stringify(query)));
      return route0.call(provider, query, context);
    };
    w.__rejections = [] as string[];
    window.addEventListener("unhandledrejection", event =>
      w.__rejections.push(String((event as PromiseRejectionEvent).reason))
    );
  });
  return errors;
}

type DrawnLine = {
  id: string;
  lnglats: Array<[number, number]>;
  stroke: { color: string; width: number; lineDash?: number[] };
};
const allLines = (page: Page) =>
  page.evaluate(
    () => Array.from((window as any).__lines.values()) as DrawnLine[]
  );
/** 区間の線（白い縁は含めない）。 */
const lines = async (page: Page) =>
  (await allLines(page)).filter(line => line.id.startsWith("maplat-ui-route-"));
/** 線の下に敷く白い縁。 */
const casings = async (page: Page) =>
  (await allLines(page)).filter(line =>
    line.id.startsWith("maplat-ui-routecase-")
  );
const routeCalls = (page: Page) =>
  page.evaluate(
    () =>
      (window as any).__routeCalls as Array<{
        from: [number, number];
        to: [number, number];
        mode: string;
      }>
  );

const searchButton = (page: Page) => page.locator('[part="search"] button');
const panel = (page: Page) => page.locator('[part="search-panel"]');
const input = (page: Page) => page.locator('[part="search-input"]');
const rowOf = (page: Page, name: string) =>
  page.locator('[part="search-result"]', { hasText: name });
const routeOpen = (page: Page) =>
  page.locator(
    '[part="search-result-detail"]:not([hidden]) [part="route-open"]'
  );
const route = (page: Page) => page.locator('[part="route"]');
const summary = (page: Page) => page.locator('[part="route-summary"]');
const routeStatus = (page: Page) => page.locator('[part="route-status"]');
const origin = (page: Page) =>
  page.locator('[part="route-origin"] [role="radio"]');
const mode = (page: Page) => page.locator('[part="route-mode"] [role="radio"]');
const options = (page: Page) => page.locator('[part="route-option"]');
const legs = (page: Page) => page.locator('[part="route-legs"] li');

/** 検索して、結果の行を開く。 */
async function searchAndOpenRow(page: Page, name: string, tap = false) {
  if (tap) await searchButton(page).tap();
  else await searchButton(page).click();
  await input(page).fill("見本");
  await page.keyboard.press("Enter");
  await expect(rowOf(page, "見本城跡")).toBeVisible();
  await waitViewSettled(page);
  const row = rowOf(page, name);
  if (tap) await row.tap();
  else await row.click();
  await expect(row).toHaveAttribute("aria-expanded", "true");
  await waitViewSettled(page);
}

test.describe("route (wide)", () => {
  test("行を開く →「ここへの経路を調べる」→ 徒歩の経路と点線 → 現在地から調べ直す → 経路を消す", async ({
    page,
    context
  }) => {
    // 位置の取得を許した状態でも、GPS のボタンを押すまでは位置を取らない
    await context.grantPermissions(["geolocation"]);
    await context.setGeolocation({
      longitude: 139.534,
      latitude: 36.2502,
      accuracy: 10
    });
    const strayHits = await guardNetwork(page);
    const errors = await openPage(page);
    const center = await page.evaluate(() => {
      const viewpoint = (window as any).__maplatUi.app.viewpoint;
      return [viewpoint.longitude, viewpoint.latitude] as [number, number];
    });
    await searchAndOpenRow(page, "見本ベーカリー");
    await shot(page, "j3-wide-1-before");
    await expect(routeOpen(page)).toHaveText("ここへの経路を調べる");
    expect(await routeCalls(page)).toHaveLength(0);
    await routeOpen(page).click();
    await expect(route(page)).toBeVisible();
    await shot(page, "j3-wide-2-pressed");
    await expect(summary(page)).toHaveText(/^徒歩 \d+ 分 · [\d.]+ km$/);
    await expect(page.locator('[part="route-title"]')).toContainText(
      "見本ベーカリー"
    );
    await expect(page.locator('[part="search-results"]')).toBeHidden();
    // 渡したのは、出発地（検索を送ったときの地図の中心）・目的地・手段だけ
    const calls = await routeCalls(page);
    expect(calls).toHaveLength(1);
    expect(Object.keys(calls[0]).sort()).toEqual(["from", "mode", "to"]);
    expect(calls[0].mode).toBe("walk");
    expect(calls[0].from[0]).toBeCloseTo(center[0], 4);
    expect(calls[0].from[1]).toBeCloseTo(center[1], 4);
    expect(calls[0].to[0]).toBeCloseTo(139.5301, 4);
    // 地図の線: 徒歩は点線 1 本
    const drawn = await lines(page);
    expect(drawn.map(line => [line.id, line.stroke])).toEqual([
      ["maplat-ui-route-0", { color: "#1a5fd0", width: 5, lineDash: [1, 9] }]
    ]);
    expect(drawn[0].lnglats).toHaveLength(5);
    // 線の下には、同じ形の白い縁（幅 9）を敷く
    const edges = await casings(page);
    expect(edges.map(line => line.stroke)).toEqual([
      { color: "#ffffff", width: 9 }
    ]);
    expect(edges[0].lnglats).toEqual(drawn[0].lnglats);
    // 経路の帰属表記: パネルの下端と、地図の右下の欄
    await expect(page.locator('[part="location-attribution"]')).toContainText(
      "© 見本の経路データ"
    );
    await expect(page.locator("maplat-app .maplat-attribution")).toContainText(
      "© 見本の経路データ"
    );
    // 道順は閉じていて、開くと読める
    const steps = page.locator('[part="route-steps"]');
    await expect(steps.locator("li").first()).toBeHidden();
    await steps.locator("summary").click();
    await expect(steps.locator("li")).toHaveCount(3);
    await waitViewSettled(page);
    await shot(page, "j3-wide-3-result");

    // 出発地: 「現在地」は最初から押せる。押すまで、位置の取得は始まらない
    expect(
      await page.evaluate(() => (window as any).__maplatUi.app.gpsEnabled)
    ).toBe(false);
    await expect(origin(page).nth(0)).toHaveText("現在地");
    await expect(origin(page).nth(0)).toBeEnabled();
    await expect(origin(page).nth(1)).toHaveText("検索したときの地図の中心");
    await expect(origin(page).nth(1)).toHaveAttribute("aria-checked", "true");
    await expect(page.locator('[part="route-origin-note"]')).toBeHidden();
    await shot(page, "j4-wide-1-origin-before");
    // 「現在地」を押すと、位置の取得を始め、取れたら現在地から調べ直す
    await origin(page).nth(0).click();
    await expect(origin(page).nth(0)).toHaveAttribute("aria-checked", "true", {
      timeout: 20_000
    });
    await expect(page.locator('[part="route-origin-note"]')).toBeHidden();
    await expect.poll(async () => (await routeCalls(page)).length).toBe(2);
    const fromGps = (await routeCalls(page))[1].from;
    expect(fromGps[0]).toBeCloseTo(139.534, 2);
    expect(fromGps[1]).toBeCloseTo(36.2502, 2);
    await expect(summary(page)).toHaveText(/^徒歩 \d+ 分/);
    await waitViewSettled(page);
    await shot(page, "j4-wide-2-origin-gps");

    // 経路を消す: 線が消えて、検索の一覧に戻る
    await page.locator('[part="route-clear"]').click();
    await expect(route(page)).toBeHidden();
    await expect(rowOf(page, "見本ベーカリー")).toBeVisible();
    expect(await lines(page)).toEqual([]);
    await expect(
      page.locator('[part="location-attribution"]')
    ).not.toContainText("© 見本の経路データ");
    expect(errors).toEqual([]);
    expect(strayHits).toEqual([]);
  });

  test("手段を「バス・電車」に切り替える → 候補の一覧 → 区間ごとの色分け → 候補を選び直す → 一覧に戻る・経路へ戻る", async ({
    page
  }) => {
    await guardNetwork(page);
    await openPage(page);
    await searchAndOpenRow(page, "見本ベーカリー");
    await routeOpen(page).click();
    await expect(summary(page)).toHaveText(/^徒歩/);
    await expect(mode(page)).toHaveText(["徒歩", "バス・電車"]);
    await expect(mode(page).nth(0)).toHaveAttribute("aria-checked", "true");
    await shot(page, "j4-wide-3-mode-before");
    await mode(page).nth(1).click();
    await expect(mode(page).nth(1)).toHaveAttribute("aria-checked", "true");
    await expect(options(page)).toHaveCount(3);
    await expect(options(page).nth(0)).toContainText(
      /^バス・電車 34 分 · [\d.]+ km · \d+:\d\d 発 → \d+:\d\d 着/
    );
    // 候補の一覧を出すときは、同じことを書くまとめの行は出さない
    await expect(summary(page)).toBeHidden();
    await expect(options(page).nth(0)).toHaveAttribute("aria-checked", "true");
    await expect(options(page).nth(0)).toContainText(
      "徒歩 → バス 見本循環バス 城下町線 → 電車 見本鉄道 見本線 → 徒歩"
    );
    // 直行の案（乗り物を使わない）も一覧にある
    await expect(options(page).nth(2)).toContainText(/^徒歩 \d+ 分/);
    // 区間の一覧: 色だけに頼らず、手段の名前と路線の名前を並べる
    await expect(legs(page)).toHaveCount(4);
    await expect(legs(page).nth(1)).toContainText("バス 見本循環バス 城下町線");
    await expect(legs(page).nth(1)).toContainText("見本城前 → 見本駅前");
    await expect(legs(page).nth(1)).toContainText("12 分");
    // 地図の線: 徒歩は点線、バスは赤紫、電車は緑
    expect((await lines(page)).map(line => line.stroke)).toEqual([
      { color: "#1a5fd0", width: 5, lineDash: [1, 9] },
      { color: "#b3005f", width: 5 },
      { color: "#1c8f4a", width: 5 },
      { color: "#1a5fd0", width: 5, lineDash: [1, 9] }
    ]);
    await waitViewSettled(page);
    await shot(page, "j4-wide-4-transit");

    // 2 件目の候補を選ぶ: 地図の線が、その候補のものに替わる
    await options(page).nth(1).click();
    await expect(options(page).nth(1)).toHaveAttribute("aria-checked", "true");
    await expect(options(page).nth(1)).toContainText(/^バス・電車 41 分/);
    expect((await lines(page)).map(line => line.stroke.color)).toEqual([
      "#1a5fd0",
      "#b3005f",
      "#1a5fd0"
    ]);
    await shot(page, "j4-wide-5-option-2");

    // 検索結果に戻る: 線は残り、一覧の上に経路へ戻る入口が出る
    await page.locator('[part="route-back"]').click();
    await expect(route(page)).toBeHidden();
    await expect(page.locator('[part="route-bar"]')).toContainText(
      "見本ベーカリー"
    );
    expect(await lines(page)).toHaveLength(3);
    await shot(page, "j3-wide-4-back-to-results");
    const before = (await routeCalls(page)).length;
    await page.locator('[part="route-show"]').click();
    await expect(route(page)).toBeVisible();
    await expect(options(page).nth(1)).toHaveAttribute("aria-checked", "true");
    expect(await routeCalls(page)).toHaveLength(before);

    // パネルを閉じても線は残る。検索結果を消すと、線も消える
    await page.locator('[part="search-close"]').click();
    await expect(panel(page)).toBeHidden();
    expect(await lines(page)).toHaveLength(3);
    await waitViewSettled(page);
    await shot(page, "j5-wide-1-closed-with-route");
    await searchButton(page).click();
    await page.locator('[part="route-back"]').click();
    await page.locator('[part="search-clear"]').click();
    expect(await lines(page)).toEqual([]);
  });

  test("地図を動かすと「いまの地図の中心で調べ直す」が出る（勝手には調べ直さない）", async ({
    page
  }) => {
    await guardNetwork(page);
    await openPage(page);
    await searchAndOpenRow(page, "見本ベーカリー");
    await routeOpen(page).click();
    await expect(summary(page)).toHaveText(/^徒歩/);
    const recenter = page.locator('[part="route-recenter"]');
    await expect(recenter).toBeHidden();
    // 経路を収める動き（要素が動かす）が終わってから、利用者の操作として地図を動かす
    await expect(page.locator('[part="frame"]')).not.toHaveClass(
      /route-fitting/,
      { timeout: 30_000 }
    );
    await expect(recenter).toBeHidden();
    await page.evaluate(() =>
      (window as any).__maplatUi.app.setViewpoint({
        longitude: 139.5362,
        latitude: 36.2455
      })
    );
    await expect(recenter).toBeVisible();
    await waitViewSettled(page);
    expect(await routeCalls(page)).toHaveLength(1);
    await shot(page, "j4-wide-6-recenter");
    await recenter.click();
    await expect.poll(async () => (await routeCalls(page)).length).toBe(2);
    const calls = await routeCalls(page);
    expect(calls[1].from[0]).toBeCloseTo(139.5362, 3);
    expect(calls[1].from[1]).toBeCloseTo(36.2455, 3);
    await expect(recenter).toBeHidden();
  });

  test("古地図の範囲の外への経路: 線は描かれ、失敗しない。線がずれて見えうる旨を書く", async ({
    page
  }) => {
    await guardNetwork(page);
    const errors = await openPage(page);
    await searchAndOpenRow(page, "遠くの見本博物館");
    await routeOpen(page).click();
    await expect(summary(page)).toHaveText(/^徒歩/);
    await expect(page.locator('[part="route-outside-note"]')).toHaveText(
      "地図の範囲外では、経路の線がベースマップとずれて見えることがあります"
    );
    expect(await lines(page)).toHaveLength(1);
    await waitViewSettled(page);
    await shot(page, "route-wide-outside");
    // 地図を切り替えても、線は残る（描き直しは <maplat-app> が行う）
    await page.evaluate(() => (window as any).__maplatUi.app.changeMap("gsi"));
    await waitViewSettled(page);
    expect(await lines(page)).toHaveLength(1);
    expect(errors).toEqual([]);
    expect(await page.evaluate(() => (window as any).__rejections)).toEqual([]);
  });

  test("見つからない・失敗・遅い答え", async ({ page }) => {
    await guardNetwork(page);
    // 見つからない: 手段の切り替えは残る
    await openPage(page, `${FAKE_PAGE}&route=none`);
    await searchAndOpenRow(page, "見本ベーカリー");
    await routeOpen(page).click();
    await expect(routeStatus(page)).toHaveText("経路が見つかりませんでした");
    await expect(mode(page)).toHaveCount(2);
    expect(await lines(page)).toEqual([]);
    await shot(page, "route-wide-none");

    // 失敗: 理由と「もう一度調べる」。地図は使える
    await openPage(page, `${FAKE_PAGE}&route-fail=failed`);
    await searchAndOpenRow(page, "見本ベーカリー");
    await routeOpen(page).click();
    const error = page.locator('[part="route-error"]');
    await expect(error).toContainText("経路を調べられませんでした");
    await expect(page.locator('[part="route-retry"]')).toHaveText(
      "もう一度調べる"
    );
    await shot(page, "route-wide-error");
    await page.locator('[part="route-retry"]').click();
    await expect.poll(async () => (await routeCalls(page)).length).toBe(2);
    await page.locator('[part="zoom"] button').first().click();

    // 遅い答え: 2 秒を超えたら、時間がかかっている旨
    await openPage(page, `${FAKE_PAGE}&route-delay=3500`);
    await searchAndOpenRow(page, "見本ベーカリー");
    await routeOpen(page).click();
    await expect(routeStatus(page)).toHaveText("経路を調べています…");
    await expect(routeStatus(page)).toHaveText(
      "経路の検索に時間がかかっています",
      { timeout: 4000 }
    );
    await shot(page, "route-wide-slow");
    await expect(summary(page)).toHaveText(/^徒歩/, { timeout: 6000 });
  });

  test("キーボードだけで、検索 → 行を開く → 経路を調べる → 手段を切り替える、を終えられる", async ({
    page
  }) => {
    await guardNetwork(page);
    await openPage(page);
    await searchButton(page).focus();
    await page.keyboard.press("Enter");
    await expect(input(page)).toBeFocused();
    await page.keyboard.type("見本ベーカリー");
    await page.keyboard.press("Enter");
    await expect(rowOf(page, "見本ベーカリー")).toBeVisible();
    // Tab で最初の行へ
    for (let i = 0; i < 8; i++) {
      await page.keyboard.press("Tab");
      if (
        await page.evaluate(
          () =>
            (window as any).__maplatUi.shadowRoot.activeElement?.getAttribute(
              "part"
            ) === "search-result"
        )
      )
        break;
    }
    await page.keyboard.press("Enter");
    await page.keyboard.press("Tab");
    await expect(routeOpen(page)).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(route(page)).toBeVisible();
    await expect(page.locator('[part="route-back"]')).toBeFocused();
    await expect(summary(page)).toHaveText(/^徒歩/);
    // 出発地の切り替え（選んでいる「地図の中心」）→ 手段の切り替え。矢印キーで「バス・電車」へ
    // （結果が題のすぐ下にあるので、出発地の切り替えは、道順の「details」の後ろ）
    for (let i = 0; i < 4; i++) {
      await page.keyboard.press("Tab");
      if (
        await origin(page)
          .nth(1)
          .evaluate(
            el =>
              el.getRootNode() instanceof ShadowRoot &&
              (el.getRootNode() as ShadowRoot).activeElement === el
          )
      )
        break;
    }
    await expect(origin(page).nth(1)).toBeFocused();
    await page.keyboard.press("Tab");
    await expect(mode(page).nth(0)).toBeFocused();
    await page.keyboard.press("ArrowRight");
    await expect(mode(page).nth(1)).toHaveAttribute("aria-checked", "true");
    await expect(mode(page).nth(1)).toBeFocused();
    await expect(options(page)).toHaveCount(3);
    // 候補の一覧（結果は題のすぐ下にあるので、操作の前）へ、Shift+Tab で戻る。矢印キーで次の候補を選ぶ
    for (let i = 0; i < 6; i++) {
      await page.keyboard.press("Shift+Tab");
      if (
        await options(page)
          .nth(0)
          .evaluate(el => (el.getRootNode() as ShadowRoot).activeElement === el)
      )
        break;
    }
    await expect(options(page).nth(0)).toBeFocused();
    await page.keyboard.press("ArrowDown");
    await expect(options(page).nth(1)).toHaveAttribute("aria-checked", "true");
    await expect(options(page).nth(1)).toBeFocused();
  });
});

test.describe("route (narrow 390x844)", () => {
  test.use({ viewport: NARROW, hasTouch: true });

  test("下から出る板に、経路の表示が収まる。切り替えと「検索結果に戻る」は送らずに届く", async ({
    page
  }) => {
    await guardNetwork(page);
    await openPage(page);
    await searchAndOpenRow(page, "見本ベーカリー", true);
    // 「ここへの経路を調べる」は、行を開いたその場に見えている（送らなくてよい）
    const view0 = page.viewportSize()!;
    const openBox = (await routeOpen(page).boundingBox())!;
    expect(openBox.y).toBeGreaterThanOrEqual(0);
    expect(openBox.y + openBox.height).toBeLessThanOrEqual(view0.height);
    const sheet = (await panel(page).boundingBox())!;
    expect(openBox.y).toBeGreaterThanOrEqual(sheet.y);
    await shot(page, "j3-narrow-1-before");
    await routeOpen(page).tap();
    await expect(summary(page)).toHaveText(/^徒歩/);
    await waitViewSettled(page);
    await shot(page, "j3-narrow-2-result");
    const view = page.viewportSize()!;
    // 結果（題と所要時間）は、送らずに見えている。出発地と手段の切り替えは、その後ろ（板の中を送って届く）
    for (const locator of [
      page.locator('[part="route-back"]'),
      summary(page)
    ]) {
      const box = (await locator.boundingBox())!;
      expect(box.y).toBeGreaterThanOrEqual(0);
      expect(box.y + box.height).toBeLessThanOrEqual(view.height);
      expect(box.x + box.width).toBeLessThanOrEqual(view.width);
    }
    for (const locator of [origin(page).nth(1), mode(page).nth(1)]) {
      await locator.scrollIntoViewIfNeeded();
      const box = (await locator.boundingBox())!;
      expect(box.y).toBeGreaterThanOrEqual(0);
      expect(box.y + box.height).toBeLessThanOrEqual(view.height);
      expect(box.x + box.width).toBeLessThanOrEqual(view.width);
    }
    // 板は横にはみ出さない
    expect(
      await panel(page).evaluate(el => el.scrollWidth <= el.clientWidth + 1)
    ).toBe(true);
    await mode(page).nth(1).tap();
    await expect(options(page)).toHaveCount(3);
    await waitViewSettled(page);
    await shot(page, "j4-narrow-1-transit");
    expect(
      await route(page).evaluate(el => el.scrollWidth <= el.clientWidth + 1)
    ).toBe(true);
    // 閉じると、地図に線が残る
    await page.locator('[part="search-close"]').tap();
    await expect(panel(page)).toBeHidden();
    expect((await lines(page)).length).toBeGreaterThan(0);
    await waitViewSettled(page);
    await shot(page, "j5-narrow-1-closed-with-route");
  });
});
