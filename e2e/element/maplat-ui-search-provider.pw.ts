// <maplat-ui> の確認ページ（demo/element.html）で、検索・経路の提供元（locationProviders・inoApiKey）の検索を確かめる。
// 本物の位置検索のサービスは呼ばない: 提供元は、確認ページの見本（?search=fake。架空の場所を返し、通信しない）と、
// 架空の起点（places.example.test）への要求をこの試験が答える形の 2 通り。
//   - 提供元を呼ぶのは Enter と「検索」ボタンだけ（打つたび・IME の変換中の Enter では呼ばない）
//   - 入れた語は提供元の検索の口にだけ出る。マーカーの名前はどこへも出ない。鍵は URL に出ない（ヘッダだけ）
//   - 結果を種類ごとに並べ、地図に印を描く。帰属表記を地図の欄と地図情報に出す
//   - 401・403・429・502・時間切れ・オフラインで、理由を出し、地図とマーカーの検索は止めない
// 画面の写真の保存先は環境変数 MAPLAT_UI_SHOTS_DIR（無ければ撮らない）。
import { test, expect, type Page, type Route } from "@playwright/test";
import { mkdirSync } from "node:fs";
import { join } from "node:path";
import { INO_DEFAULT_ORIGIN } from "../../src/headless/ino";

/* eslint-disable @typescript-eslint/no-explicit-any */

const TILE_PNG = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8/5+hHgAHggJ/PchI7wAAAABJRU5ErkJggg==",
  "base64"
);
const EXTERNAL_IMAGES =
  /t\.tilemap\.jp|cyberjapandata\.gsi\.go\.jp|tile\.openstreetmap\.org/;

const FAKE_PAGE = "/demo/element.html?search=fake";
const MARKERS_PAGE = "/demo/element.html?search=1";
const PLAIN_PAGE = "/demo/element.html";
/** 架空の起点（この試験が答える）。 */
const PLACES_ORIGIN = "https://places.example.test";
/** 参照実装の既定の起点（1 回も要求が出てはいけない）。 */
const DEFAULT_ORIGIN_HOST = new URL(INO_DEFAULT_ORIGIN).host;
const KEY = "e2e-public-key-93ab";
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

interface PlacesCall {
  method: string;
  url: URL;
  headers: Record<string, string>;
  body: string | null;
}

/**
 * 架空の起点への要求に答える（本物のサービスと同じく、失敗の応答にも呼んだ Origin を許すヘッダを付ける）。
 * `reply` が何も返さなければ、起こしは「起きている」、検索は架空の 2 件を返す。
 */
async function mockPlaces(
  page: Page,
  reply?: (
    call: PlacesCall
  ) =>
    | { status: number; body: unknown; headers?: Record<string, string> }
    | "hang"
    | undefined
    | void
) {
  const calls: PlacesCall[] = [];
  await page.route(`${PLACES_ORIGIN}/**`, async (route: Route) => {
    const request = route.request();
    const call: PlacesCall = {
      method: request.method(),
      url: new URL(request.url()),
      headers: request.headers(),
      body: request.postData()
    };
    const cors = {
      "access-control-allow-origin": call.headers.origin ?? "*",
      "access-control-allow-headers": "X-Ino-Key, Content-Type",
      "access-control-allow-methods": "GET, POST"
    };
    if (call.method === "OPTIONS")
      return route.fulfill({ status: 204, headers: cors });
    calls.push(call);
    const custom = reply?.(call);
    if (custom === "hang") return;
    const answer =
      custom ??
      (call.url.pathname === "/api/warm"
        ? { status: 200, body: { search: { state: "warm" } } }
        : {
            status: 200,
            body: {
              results: [
                {
                  name: "見本駅前ベーカリー",
                  group: "poi",
                  detail: "見本市駅前 1-2",
                  lat: 36.2493,
                  lon: 139.5335,
                  attribution: "© 見本の店舗データ"
                },
                {
                  name: "見本市駅前一丁目",
                  group: "address",
                  lat: 36.2488,
                  lon: 139.5341
                }
              ],
              attributions: ["© 見本の地図データ"]
            }
          });
    return route.fulfill({
      status: answer.status,
      contentType: "application/json",
      headers: { ...cors, ...(answer.headers ?? {}) },
      body: JSON.stringify(answer.body)
    });
  });
  return calls;
}

async function openPage(page: Page, url = FAKE_PAGE) {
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

/** 見本の提供元の search が呼ばれた回数と引数を数える（ページの中）。 */
async function countProviderCalls(page: Page) {
  await page.evaluate(() => {
    const w = window as any;
    w.__providerCalls = [] as unknown[];
    const provider = w.__maplatUi.locationProviders[0];
    const search0 = provider.search;
    provider.search = (query: unknown, context: unknown) => {
      w.__providerCalls.push(JSON.parse(JSON.stringify(query)));
      return search0.call(provider, query, context);
    };
  });
  return () => page.evaluate(() => (window as any).__providerCalls as any[]);
}

/** 架空の起点を向いた参照実装を、鍵で有効にする。 */
async function enableReferenceProvider(page: Page) {
  await page.evaluate(
    ({ key, origin }) => {
      const ui = (window as any).__maplatUi;
      ui.inoApiOrigin = origin;
      ui.inoApiKey = key;
    },
    { key: KEY, origin: PLACES_ORIGIN }
  );
}

const searchButton = (page: Page) => page.locator('[part="search"] button');
const panel = (page: Page) => page.locator('[part="search-panel"]');
const input = (page: Page) => page.locator('[part="search-input"]');
const status = (page: Page) => page.locator('[part="search-status"]');
const rows = (page: Page) => page.locator('[part="search-result"]');
const titles = (page: Page) => page.locator('[part="search-group-title"]');
const errors = (page: Page) => page.locator('[part="search-error"]');
const rowOf = (page: Page, name: string) =>
  page.locator('[part="search-result"]', { hasText: name });

const searchMarks = (page: Page) =>
  page.evaluate(() => {
    const layer = (window as any).__maplatUi.app.getPoiLayer(
      "maplat-ui-search"
    );
    return layer
      ? (layer.pois as any[]).map(p => ({
          id: p.id as string,
          name: p.name as string | undefined,
          lnglat: p.lnglat as [number, number]
        }))
      : [];
  });

/**
 * 何十件の結果が、同じ出どころの帰属表記を持つ応答（架空の名前）。結果ごとの帰属表記は 2 つの形で届く:
 * 出どころごとに分けた並び（attributions）を持つ結果と、つないだ 1 本の文字列（attribution）だけの結果。
 */
const SOURCES = [
  "Sample Maps Foundation, maps.example.org",
  "Copyright 2024 Sample Square Labs, Inc. (https://example.com/places/terms)",
  "© OpenStreetMap contributors",
  "見本の店舗データ整備プロジェクト",
  "Sample Gazetteer Project (CC BY 4.0)",
  "見本県オープンデータカタログ"
];
const JOINED = [
  `${SOURCES[0]}・${SOURCES[2]} / ${SOURCES[3]}`,
  `${SOURCES[0]} / ${SOURCES[1]}`,
  `${SOURCES[2]} | ${SOURCES[4]}`,
  `${SOURCES[5]}・${SOURCES[0]} / ${SOURCES[1]} / ${SOURCES[2]}`
];
function manySourcesReply(call: PlacesCall) {
  if (call.url.pathname !== "/api/search") return undefined;
  return {
    status: 200,
    body: {
      results: Array.from({ length: 40 }, (_, i) => ({
        name: `見本商店 ${i + 1} 号店`,
        group: "poi",
        detail: `見本市城下町 ${i + 1} 番地`,
        lat: 36.2493 + Math.floor(i / 8) * 0.0006 - 0.001,
        lon: 139.5321 + (i % 8) * 0.0007 - 0.002,
        // 古い形の応答は attribution だけ。新しい形は attributions も持つ
        attribution: JOINED[i % JOINED.length],
        ...(i % 2 === 0
          ? { attributions: [SOURCES[i % 3], SOURCES[3 + (i % 3)]] }
          : {})
      }))
    }
  };
}

/** 帰属表記の重なりが消え、2 行で切れ、「すべて表示」で開くことを確かめる（広い画面・狭い画面で同じ）。 */
async function expectAttributionFolded(page: Page, name: string) {
  const footer = page.locator('[part="location-attribution"]');
  const list = footer.locator(".search-attribution-list");
  const toggle = page.locator('[part="location-attribution-toggle"]');
  // 出どころごとに 1 回だけ（40 件の結果に付いていても）
  await expect(footer.locator(".attribution-item")).toHaveCount(SOURCES.length);
  const texts = await footer.locator(".attribution-item").allTextContents();
  expect([...texts].sort()).toEqual([...SOURCES].sort());
  // 地図の右下の欄にも、出どころごとに 1 回だけ
  const box = await page
    .locator("maplat-app .maplat-attribution")
    .textContent();
  for (const source of SOURCES)
    expect(box!.split(source).length - 1, source).toBe(1);
  // 2 行で切れている（結果の一覧を押しつぶさない）
  const lineHeight = await list.evaluate(el =>
    parseFloat(getComputedStyle(el).lineHeight)
  );
  const folded = (await list.boundingBox())!;
  expect(folded.height).toBeLessThanOrEqual(lineHeight * 2 + 1);
  const results = (await page
    .locator('[part="search-results"]')
    .boundingBox())!;
  expect(results.height).toBeGreaterThan(folded.height * 3);
  const view = page.viewportSize()!;
  const footerBox = (await footer.boundingBox())!;
  expect(footerBox.y + footerBox.height).toBeLessThanOrEqual(view.height);
  await expect(toggle).toBeVisible();
  await expect(toggle).toHaveText("すべて表示");
  await expect(toggle).toHaveAttribute("aria-expanded", "false");
  await shot(page, `${name}-1-folded`);
  // 開くと全部が見える（最後の出どころまで）。一覧は残る
  await toggle.click();
  await expect(toggle).toHaveAttribute("aria-expanded", "true");
  await expect(toggle).toHaveText("折りたたむ");
  const opened = (await list.boundingBox())!;
  expect(opened.height).toBeGreaterThan(folded.height);
  expect(
    await list.evaluate(el => el.scrollHeight <= el.clientHeight + 1)
  ).toBe(true);
  expect(
    (await page.locator('[part="search-results"]').boundingBox())!.height
  ).toBeGreaterThan(60);
  await shot(page, `${name}-2-expanded`);
  await toggle.click();
  await expect(toggle).toHaveAttribute("aria-expanded", "false");
  expect((await list.boundingBox())!.height).toBeLessThanOrEqual(
    lineHeight * 2 + 1
  );
}

test.describe("search providers (wide)", () => {
  test("提供元があれば、enable-search が無くても検索を出す。文言は「場所」向け", async ({
    page
  }) => {
    const strayHits = await guardNetwork(page);
    await openPage(page, PLAIN_PAGE);
    await expect(page.locator('[part="search"]')).toBeHidden();
    await openPage(page);
    await waitViewSettled(page);
    await expect(page.locator('[part="search"]')).toBeVisible();
    await expect(searchButton(page)).toHaveAttribute("title", "場所を検索");
    await shot(page, "p1-wide-1-before");
    await searchButton(page).click();
    await expect(input(page)).toBeFocused();
    await expect(input(page)).toHaveAttribute(
      "placeholder",
      "場所・住所・マーカーを検索"
    );
    await shot(page, "p1-wide-2-open");
    expect(strayHits).toEqual([]);
  });

  test("検索 → 種類ごとの一覧と地図の印 → 行を開く → 詳しい情報 → 閉じても結果が残る → 消す", async ({
    page
  }) => {
    const strayHits = await guardNetwork(page);
    await openPage(page);
    await waitViewSettled(page);
    const calls = await countProviderCalls(page);
    await searchButton(page).click();

    // 打つだけ・IME の変換中の Enter では、提供元を呼ばない
    await page.keyboard.type("見本");
    await page.waitForTimeout(400);
    expect(await calls()).toEqual([]);
    await input(page).evaluate((el: HTMLInputElement) => {
      el.dispatchEvent(
        new CompositionEvent("compositionstart", { bubbles: true })
      );
      // Chrome: 変換の確定の Enter は isComposing: true
      el.dispatchEvent(
        new KeyboardEvent("keydown", {
          key: "Process",
          code: "Enter",
          keyCode: 229,
          isComposing: true,
          bubbles: true,
          cancelable: true,
          composed: true
        })
      );
      el.dispatchEvent(
        new CompositionEvent("compositionend", { bubbles: true, data: "見本" })
      );
      // Safari: compositionend の後に来る keydown は isComposing: false・keyCode: 229
      el.dispatchEvent(
        new KeyboardEvent("keydown", {
          key: "Enter",
          code: "Enter",
          keyCode: 229,
          bubbles: true,
          cancelable: true,
          composed: true
        })
      );
    });
    await page.waitForTimeout(400);
    expect(await calls()).toEqual([]);
    await expect(rows(page)).toHaveCount(0);

    // Enter で 1 回だけ呼ぶ。渡るのは語・地図の中心・表示範囲だけ
    await page.keyboard.press("Enter");
    await expect(titles(page)).toHaveText([
      /^住所 \(1\)$/,
      /^著名な場所 \(1\)$/,
      /^店舗・施設 \(12\)$/,
      /^博物館 \(1\)$/
    ]);
    const sent = await calls();
    expect(sent).toHaveLength(1);
    expect(Object.keys(sent[0]).sort()).toEqual(["near", "text", "view"]);
    expect(sent[0].text).toBe("見本");
    expect(sent[0].near).toHaveLength(2);
    expect(sent[0].view).toHaveLength(4);
    await expect(status(page)).toHaveText("15 件");
    await expect(page.locator('[part="search-more"]')).toHaveText(
      "さらに表示（残り 2 件）"
    );
    await waitViewSettled(page);
    await shot(page, "p1-wide-3-results");

    // 地図の印: 予約のレイヤーに、接頭辞つきの id の 15 件（best の結果へ中心が寄っている）
    const marks = await searchMarks(page);
    expect(marks).toHaveLength(15);
    for (const mark of marks) expect(mark.id).toMatch(/^maplat-ui-search-\d+$/);
    const viewpoint = await page.evaluate(
      () => (window as any).__maplatUi.app.viewpoint
    );
    expect(viewpoint.longitude).toBeCloseTo(139.5335, 3);
    expect(viewpoint.latitude).toBeCloseTo(36.2488, 3);
    // 印と名前
    await expect(
      rowOf(page, "見本市城下町一丁目").locator(".search-badge")
    ).toHaveText("最有力");
    await expect(
      rowOf(page, "遠くの見本博物館").locator(".search-badge")
    ).toHaveText("地図の範囲外");

    // 帰属表記: パネルの下端・地図の帰属表記の欄
    await expect(page.locator('[part="location-attribution"]')).toContainText(
      "© 見本の地図データ"
    );
    await expect(page.locator("maplat-app .maplat-attribution")).toContainText(
      "© 見本の地図データ"
    );

    // 行を開く: 詳しい情報が下に開き、地図の印が選ばれて中心が寄る
    await shot(page, "p2-wide-1-before");
    const bakery = rowOf(page, "見本ベーカリー");
    await bakery.click();
    await expect(bakery).toHaveAttribute("aria-expanded", "true");
    const detail = page.locator('[part="search-result-detail"]:not([hidden])');
    await expect(detail).toContainText("営業時間");
    await expect(detail).toContainText("月〜金 9:00〜18:00");
    await expect(detail.locator('a[href^="tel:"]')).toHaveText("000-0000-0000");
    await expect(detail.locator('a[target="_blank"]')).toHaveAttribute(
      "rel",
      "noopener noreferrer"
    );
    await expect(detail).toContainText("© 見本の店舗データ");
    await waitViewSettled(page);
    const selected = await page.evaluate(() => {
      const ui = (window as any).__maplatUi;
      const key = ui.shadowRoot.querySelector(
        'li.search-item:has([aria-expanded="true"])'
      ).dataset.poiId;
      return {
        key,
        lnglat: ui.app.getMarker(key).lnglat,
        vp: ui.app.viewpoint
      };
    });
    expect(selected.key).toMatch(/^maplat-ui-search-\d+$/);
    // 地図は選んだ場所へ寄る（パネルに隠れていない範囲の中央へ寄せるので、視点の中心はそこから少しずれる。
    // 画面上の位置は maplat-ui-search-layout.pw.ts で確かめる）
    expect(selected.vp.longitude).toBeCloseTo(selected.lnglat[0], 1);
    expect(selected.vp.latitude).toBeCloseTo(selected.lnglat[1], 1);
    await expect(page.locator('[part="poi-modal"]')).toBeHidden();
    await shot(page, "p2-wide-2-detail");
    // 行を開いても、提供元は呼ばれない
    expect(await calls()).toHaveLength(1);

    // 地図情報にも、見出しつきで帰属表記の全文が出る
    await page.locator('[part="info"] button').click();
    const location = page.locator(
      '[part~="map-meta-attributions"] .attribution-location'
    );
    await expect(location.locator("h4")).toHaveText("検索と経路の帰属表記");
    await expect(location).toContainText("© 見本の地図データ");
    await expect(location).toContainText("© 見本の店舗データ");
    await shot(page, "p2-wide-3-map-info");
    await page.locator('[part="map-info-close"]').click();

    // 閉じても結果は残り、検索のボタンに件数の印が出る
    await page.locator('[part="search-close"]').click();
    await expect(panel(page)).toBeHidden();
    await expect(page.locator('[part="search-count"]')).toHaveText("15");
    expect(await searchMarks(page)).toHaveLength(15);
    await shot(page, "p5-wide-1-closed-with-results");

    // 「検索」ボタンでも 1 回呼ぶ
    await searchButton(page).click();
    await page.locator('[part="search-submit"]').click();
    await expect(rows(page)).not.toHaveCount(0);
    expect(await calls()).toHaveLength(2);

    // 検索結果を消すと、印・帰属表記・件数の印も消える
    await page.locator('[part="search-clear"]').click();
    await expect(rows(page)).toHaveCount(0);
    expect(await searchMarks(page)).toEqual([]);
    await expect(page.locator('[part="search-count"]')).toBeHidden();
    await expect(
      page.locator("maplat-app .maplat-attribution")
    ).not.toContainText("見本の地図データ");
    await shot(page, "p5-wide-2-cleared");
    expect(strayHits).toEqual([]);
  });

  test("地図で結果のマーカーを押すと、吹き出しではなく、パネルでその行が開く", async ({
    page
  }) => {
    await guardNetwork(page);
    await openPage(page);
    await waitViewSettled(page);
    await searchButton(page).click();
    await page.keyboard.type("見本");
    await page.keyboard.press("Enter");
    await expect(rows(page)).not.toHaveCount(0);
    // 結果を選んで中心へ寄せ（選択中の印が地図の中央に立つ）、パネルを閉じる
    const castle = rowOf(page, "見本城跡");
    await castle.click();
    await expect(castle).toHaveAttribute("aria-expanded", "true");
    await waitViewSettled(page);
    await page.locator('[part="search-close"]').click();
    await expect(panel(page)).toBeHidden();
    // 選んだ印の画面上の位置（隠れていない範囲の中央へ寄せてある）の少し上＝印の胴を押す
    const at = await page.evaluate(async () => {
      const ui = (window as any).__maplatUi;
      const key = ui.shadowRoot.querySelector(
        'li.search-item:has([aria-expanded="true"])'
      ).dataset.poiId;
      const lnglat = ui.app.getMarker(key).lnglat;
      return ui.app.lngLatToClientPoint(lnglat[0], lnglat[1]);
    });
    await page.mouse.click(at.x, at.y - 14);
    // ページのマーカーと重なっていれば選択メニューが出るので、結果の方を選ぶ
    const menuItem = page.locator('[part="poi-menu"] button', {
      hasText: "見本城跡"
    });
    await expect(panel(page).or(menuItem).first()).toBeVisible();
    if (await menuItem.isVisible()) await menuItem.click();
    await expect(panel(page)).toBeVisible();
    await expect(castle).toHaveAttribute("aria-expanded", "true");
    await expect(page.locator('[part="poi-modal"]')).toBeHidden();
    await shot(page, "p2-wide-4-opened-from-map");
  });

  test("古地図の範囲の外の結果: 行に印を付ける。hide-outside-pois のときは、地図に表示されない旨を書く", async ({
    page
  }) => {
    await guardNetwork(page);
    await openPage(page);
    await waitViewSettled(page);
    await searchButton(page).click();
    await page.keyboard.type("見本");
    await page.keyboard.press("Enter");
    const far = rowOf(page, "遠くの見本博物館");
    await expect(far.locator(".search-badge")).toHaveText("地図の範囲外");
    // 範囲の中の結果には付けない
    await expect(rowOf(page, "見本城跡").locator(".search-badge")).toHaveCount(
      0
    );
    // 範囲の外の結果も、経緯度の POI として層 A へ渡している（どこへ描くかは層 A が決める）
    const marks = await searchMarks(page);
    expect(marks.find(m => m.name === "遠くの見本博物館")!.lnglat).toEqual([
      139.9, 36.6
    ]);
    // 選ぶと、範囲の外でも地図の中心が寄る
    await far.click();
    await waitViewSettled(page);
    const viewpoint = await page.evaluate(
      () => (window as any).__maplatUi.app.viewpoint
    );
    expect(viewpoint.longitude).toBeCloseTo(139.9, 1);
    expect(viewpoint.latitude).toBeCloseTo(36.6, 1);
    await shot(page, "p3-wide-1-outside-selected");

    await page.evaluate(() =>
      (window as any).__maplatUi.setAttribute("hide-outside-pois", "")
    );
    await input(page).focus();
    await page.keyboard.press("Enter");
    await expect(far.locator(".search-badge")).toHaveText(
      "地図の範囲外（地図には表示されません）"
    );
    await shot(page, "p3-wide-2-outside-hidden");
  });

  test("検索に当たったマーカーは、地図で輪に囲まれて見分けられる", async ({
    page
  }) => {
    const strayHits = await guardNetwork(page);
    await openPage(page, MARKERS_PAGE);
    await waitViewSettled(page);
    await shot(page, "hit-wide-1-before");
    await searchButton(page).click();
    await page.keyboard.type("寺");
    await page.keyboard.press("Enter");
    await expect(rows(page)).toHaveCount(10);
    const marks = await searchMarks(page);
    expect(marks.length).toBeGreaterThan(10);
    for (const mark of marks) {
      expect(mark.id).toMatch(/^maplat-ui-search-hit-\d+$/);
      expect(mark.name).toBeUndefined();
    }
    await waitViewSettled(page);
    await shot(page, "hit-wide-2-results");
    await rows(page).nth(1).click();
    await waitViewSettled(page);
    await shot(page, "hit-wide-3-selected");
    await page.locator('[part="search-close"]').click();
    await expect(page.locator('[part="search-count"]')).not.toBeHidden();
    await shot(page, "hit-wide-4-closed-with-results");
    expect(strayHits).toEqual([]);
  });

  test("遅い答え: 2 秒を超えたら、時間がかかっている旨を出す。待つ間もマーカーの当たりと地図は使える", async ({
    page
  }) => {
    await guardNetwork(page);
    await openPage(page, `${FAKE_PAGE}&search-delay=4000`);
    await waitViewSettled(page);
    await searchButton(page).click();
    await page.keyboard.type("寺");
    await page.keyboard.press("Enter");
    await expect(status(page)).toContainText("検索中…");
    // マーカーの当たりは、すぐ出ている
    await expect(titles(page).first()).toContainText("この地図のマーカー");
    await expect(status(page)).toContainText("検索に時間がかかっています", {
      timeout: 4000
    });
    await shot(page, "p7-wide-1-slow");
    const zoom = await page.evaluate(
      () => (window as any).__maplatUi.app.viewpoint.zoom
    );
    await page.evaluate(() => (window as any).__maplatUi.app.zoomBy(-1));
    await expect
      .poll(() =>
        page.evaluate(() => (window as any).__maplatUi.app.viewpoint.zoom)
      )
      .toBeLessThan(zoom);
    await expect(titles(page)).toContainText(["店舗・施設 (12)"], {
      timeout: 10_000
    });
    await expect(status(page)).not.toContainText("時間がかかっています");
  });

  test("キーボードだけで、検索 → 結果の行を開く → 閉じる、を終えられる", async ({
    page
  }) => {
    await guardNetwork(page);
    await openPage(page);
    await waitViewSettled(page);
    await searchButton(page).focus();
    await page.keyboard.press("Enter");
    await expect(input(page)).toBeFocused();
    await page.keyboard.type("見本");
    await page.keyboard.press("Enter");
    await expect(rows(page)).not.toHaveCount(0);
    // 欄 → 検索 → 閉じる → 検索結果を消す → 最初の行
    for (let i = 0; i < 4; i++) await page.keyboard.press("Tab");
    await expect(rows(page).first()).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(rows(page).first()).toHaveAttribute("aria-expanded", "true");
    await page.keyboard.press("Escape");
    await expect(panel(page)).toBeHidden();
    await expect(searchButton(page)).toBeFocused();
  });
});

test.describe("reference provider over HTTP (mocked origin)", () => {
  test("鍵はヘッダだけに付き、URL に出ない。語は検索の口にだけ出る。マーカーの名前はどこへも出ない", async ({
    page
  }) => {
    const strayHits = await guardNetwork(page);
    const places = await mockPlaces(page);
    const seen: Array<{ url: string; body: string; headers: string }> = [];
    page.context().on("request", request =>
      seen.push({
        url: request.url(),
        body: request.postData() ?? "",
        headers: JSON.stringify(request.headers())
      })
    );
    await openPage(page, MARKERS_PAGE);
    await waitViewSettled(page);
    await enableReferenceProvider(page);
    // 鍵を渡しただけでは通信しない
    await page.waitForTimeout(500);
    expect(places).toHaveLength(0);

    // 最初のフォーカスで起こしを 1 回（語は付かない）
    await searchButton(page).click();
    await expect.poll(() => places.length).toBe(1);
    expect(places[0].method).toBe("POST");
    expect(places[0].url.pathname).toBe("/api/warm");

    // 打つだけでは何も出ない
    await page.keyboard.type("寺");
    await page.waitForTimeout(500);
    expect(places).toHaveLength(1);

    await page.keyboard.press("Enter");
    await expect(titles(page)).toContainText(["店舗・施設 (1)"]);
    await expect(titles(page).first()).toContainText("この地図のマーカー");
    expect(places).toHaveLength(2);
    const search = places[1];
    expect(search.method).toBe("GET");
    expect(search.url.pathname).toBe("/api/search");
    expect(search.url.searchParams.get("q")).toBe("寺");
    expect([...search.url.searchParams.keys()].sort()).toEqual([
      "near",
      "q",
      "view"
    ]);
    // near は「緯度,経度」
    const [lat, lng] = search.url.searchParams
      .get("near")!
      .split(",")
      .map(Number);
    expect(lat).toBeGreaterThan(30);
    expect(lat).toBeLessThan(40);
    expect(lng).toBeGreaterThan(130);

    const names = await page
      .locator('li.search-group[data-group="markers"] [part="search-result"]')
      .evaluateAll(list =>
        list.map(el => el.querySelector(".name")?.textContent ?? "")
      );
    expect(names.length).toBeGreaterThan(0);
    // 行を開く・吹き出しを開く（地図が寄る・画像を読む）間も、語・名前・鍵は外へ出ない
    await rows(page).nth(1).click();
    await waitViewSettled(page);
    await page.locator('[part="search-open-marker"]').click();
    await expect(page.locator('[part="poi-modal"]')).toBeVisible();
    await page.locator('[part="poi-close"]').click();
    await rowOf(page, "見本駅前ベーカリー").click();
    await waitViewSettled(page);
    await page.waitForTimeout(800);

    const decode = (text: string) => {
      try {
        return decodeURIComponent(text);
      } catch {
        return text;
      }
    };
    for (const request of seen) {
      const everything = `${request.url}\n${request.body}`;
      // 鍵は、どの URL・本文にも出ない
      expect(everything, request.url).not.toContain(KEY);
      const toPlaces = request.url.startsWith(PLACES_ORIGIN);
      // 鍵のヘッダは、架空の起点への要求にだけ付く
      expect(request.headers.includes(KEY), request.url).toBe(toPlaces);
      // マーカーの名前は、どこへも出ない
      for (const name of names.filter(Boolean)) {
        expect(everything.includes(name), `${name} → ${request.url}`).toBe(
          false
        );
        expect(
          decode(everything).includes(name),
          `${name} → ${request.url}`
        ).toBe(false);
      }
      // 入れた語は、提供元の検索の口にだけ出る
      if (!(toPlaces && new URL(request.url).pathname === "/api/search")) {
        expect(decode(everything).includes("寺"), request.url).toBe(false);
        expect(everything.includes(encodeURIComponent("寺")), request.url).toBe(
          false
        );
      }
    }
    for (const call of places) {
      expect(call.headers["x-ino-key"]).toBe(KEY);
      expect(call.url.href).not.toContain(KEY);
    }
    // 参照実装の既定の起点へは、1 回も出ない（架空の起点のほかに、外への要求は無い）
    expect(seen.some(r => r.url.includes(DEFAULT_ORIGIN_HOST))).toBe(false);
    expect(strayHits).toEqual([]);
    // 画面に、参照実装の名前は出ない
    const text = await page.evaluate(
      () =>
        `${(window as any).__maplatUi.shadowRoot.textContent} ${document.querySelector("maplat-app .maplat-attribution")?.textContent ?? ""}`
    );
    expect(text).not.toMatch(/\bino\b/i);
  });

  test("最初の検索が遅いとき: 2 秒を超えたら「検索サービスを準備しています」を出す", async ({
    page
  }) => {
    await guardNetwork(page);
    let release: (() => void) | undefined;
    const pending: Route[] = [];
    await mockPlaces(page);
    // 検索の口だけ、合図まで答えを止める
    await page.route(`${PLACES_ORIGIN}/api/search**`, async route => {
      if (route.request().method() === "OPTIONS") return route.fallback();
      pending.push(route);
      release = () => {
        for (const held of pending.splice(0)) void held.fallback();
      };
    });
    await openPage(page, MARKERS_PAGE);
    await waitViewSettled(page);
    await enableReferenceProvider(page);
    await searchButton(page).click();
    await page.keyboard.type("寺");
    await page.keyboard.press("Enter");
    await expect(status(page)).toContainText("検索中…");
    await expect(status(page)).toContainText(
      "検索サービスを準備しています。最初の検索は 1 分ほどかかることがあります",
      { timeout: 5000 }
    );
    await shot(page, "p7-wide-2-preparing");
    release?.();
    await expect(titles(page)).toContainText(["店舗・施設 (1)"]);
    await expect(status(page)).not.toContainText("準備しています");
  });

  for (const scenario of [
    {
      name: "401（鍵が無い・無効）",
      status: 401,
      body: { error: "invalid key", reason: "key" },
      text: "検索サービスは使えません（鍵が無いか、無効です）",
      retry: false
    },
    {
      name: "403（このサイトでは使えない）",
      status: 403,
      body: { error: "origin not allowed", reason: "referer" },
      text: "検索サービスは、このサイトでは使えません",
      retry: false
    },
    {
      name: "429（1 日の上限）",
      status: 429,
      body: { error: "limit", reason: "daily_limit" },
      text: "検索サービスの 1 日の利用量の上限に達しました。日を改めて試してください",
      retry: true
    },
    {
      name: "429（1 か月の上限）",
      status: 429,
      body: { error: "limit", reason: "monthly_limit" },
      text: "検索サービスの 1 か月の利用量の上限に達しました",
      retry: true
    },
    {
      name: "502（一時的な失敗）",
      status: 502,
      body: { error: "upstream failed" },
      text: "検索サービスで検索できませんでした",
      retry: true
    }
  ]) {
    test(`${scenario.name}: 理由を出し、地図とマーカーの検索は止めない`, async ({
      page
    }) => {
      const strayHits = await guardNetwork(page);
      const places = await mockPlaces(page, call =>
        call.url.pathname === "/api/search"
          ? { status: scenario.status, body: scenario.body }
          : undefined
      );
      await openPage(page, MARKERS_PAGE);
      await waitViewSettled(page);
      await enableReferenceProvider(page);
      await searchButton(page).click();
      await page.keyboard.type("寺");
      await page.keyboard.press("Enter");
      await expect(errors(page)).toHaveCount(1);
      await expect(errors(page).locator(".search-error-text")).toHaveText(
        scenario.text
      );
      await expect(errors(page)).toHaveAttribute("role", "alert");
      await expect(page.locator('[part="search-retry"]')).toHaveCount(
        scenario.retry ? 1 : 0
      );
      // 提供元の言い分（応答の error）は画面に出さない
      await expect(panel(page)).not.toContainText(scenario.body.error);
      // マーカーの検索は働く
      await expect(rows(page)).toHaveCount(10);
      await expect(status(page)).toHaveText(/\d+ 件/);
      await shot(
        page,
        `p8-wide-error-${scenario.status}-${scenario.body.reason ?? "none"}`
      );
      // 地図は操作できる（行を開くと寄る・ズームできる）
      const before = await page.evaluate(
        () => (window as any).__maplatUi.app.viewpoint
      );
      await rows(page).nth(1).click();
      await waitViewSettled(page);
      const after = await page.evaluate(
        () => (window as any).__maplatUi.app.viewpoint
      );
      expect(after.longitude).not.toBeCloseTo(before.longitude, 5);
      await page.evaluate(() => (window as any).__maplatUi.app.zoomBy(-1));
      await expect
        .poll(() =>
          page.evaluate(() => (window as any).__maplatUi.app.viewpoint.zoom)
        )
        .toBeLessThan(after.zoom);
      // 鍵・サイトの失敗の後は、もう呼ばない。ほかは、次の Enter でまた呼ぶ
      const searches = () =>
        places.filter(c => c.url.pathname === "/api/search").length;
      expect(searches()).toBe(1);
      await input(page).focus();
      await page.keyboard.press("Enter");
      await page.waitForTimeout(800);
      expect(searches()).toBe(scenario.retry ? 2 : 1);
      await expect(errors(page)).toHaveCount(1);
      await expect(rows(page)).toHaveCount(10);
      expect(strayHits).toEqual([]);
    });
  }

  test("時間切れ: 検索できなかった旨と「もう一度検索する」を出す。地図とマーカーの検索は止めない", async ({
    page
  }) => {
    await guardNetwork(page);
    await openPage(page, MARKERS_PAGE);
    await waitViewSettled(page);
    // 答えない提供元（3 秒で時間切れ）
    await page.evaluate(() => {
      (window as any).__maplatUi.locationProviders = [
        {
          id: "never-answers",
          timeoutMs: 3000,
          search: (_query: unknown, context: { signal: AbortSignal }) =>
            new Promise((_resolve, reject) =>
              context.signal.addEventListener("abort", () =>
                reject(
                  Object.assign(new Error("aborted"), { name: "AbortError" })
                )
              )
            )
        }
      ];
    });
    await searchButton(page).click();
    await page.keyboard.type("寺");
    await page.keyboard.press("Enter");
    await expect(rows(page)).toHaveCount(10);
    await expect(errors(page).locator(".search-error-text")).toHaveText(
      "検索サービスで検索できませんでした",
      { timeout: 8000 }
    );
    await expect(page.locator('[part="search-retry"]')).toHaveText(
      "もう一度検索する"
    );
    await expect(rows(page)).toHaveCount(10);
    await expect(status(page)).not.toContainText("検索中");
    await shot(page, "p8-wide-error-timeout");
    await rows(page).first().click();
    await expect(rows(page).first()).toHaveAttribute("aria-expanded", "true");
  });

  test("オフライン: 通信できない旨を出す。地図は出たままで、マーカーの検索は働く。繋がれば、もう一度検索できる", async ({
    page
  }) => {
    await guardNetwork(page);
    const places = await mockPlaces(page);
    await openPage(page, MARKERS_PAGE);
    await waitViewSettled(page);
    await enableReferenceProvider(page);
    await page.context().setOffline(true);
    await searchButton(page).click();
    await page.keyboard.type("寺");
    await page.keyboard.press("Enter");
    await expect(errors(page).locator(".search-error-text")).toHaveText(
      "通信できません。この地図のマーカーだけを検索しました"
    );
    await expect(rows(page)).toHaveCount(10);
    await expect(page.locator("maplat-app canvas").first()).toBeVisible();
    // オフラインの間は、提供元へ 1 回も出ていない
    expect(places).toHaveLength(0);
    await shot(page, "p8-wide-error-offline");
    await rows(page).nth(1).click();
    await expect(rows(page).nth(1)).toHaveAttribute("aria-expanded", "true");
    await page.context().setOffline(false);
    await page.locator('[part="search-retry"]').click();
    await expect(errors(page)).toHaveCount(0);
    await expect(titles(page)).toContainText(["店舗・施設 (1)"]);
  });

  test("同じ出どころが何十件の結果に付いていても、帰属表記は出どころごとに 1 回。2 行で切り「すべて表示」で開く", async ({
    page
  }) => {
    const strayHits = await guardNetwork(page);
    await mockPlaces(page, manySourcesReply);
    await openPage(page, PLAIN_PAGE);
    await waitViewSettled(page);
    await enableReferenceProvider(page);
    await searchButton(page).click();
    await input(page).fill("商店");
    await page.keyboard.press("Enter");
    await expect(titles(page)).toContainText(["店舗・施設 (40)"]);
    await waitViewSettled(page);
    await expectAttributionFolded(page, "attr-wide");
    // 開いた行の帰属表記は、その結果の出どころだけ（分けて 1 行ずつ）
    await rows(page).first().click();
    await expect(
      page.locator(
        '[part="search-result-detail"]:not([hidden]) .search-detail-attribution .attribution-item'
      )
    ).toHaveText([SOURCES[0], SOURCES[3]]);
    // 地図情報の画面にも、出どころごとに 1 回
    await page.locator('[part="info"] button').click();
    await expect(
      page.locator(
        '[part="map-meta-attributions"] .attribution-location .attribution-item'
      )
    ).toHaveCount(SOURCES.length);
    expect(strayHits.filter(u => !u.startsWith(PLACES_ORIGIN))).toEqual([]);
  });
});

test.describe("search providers (narrow 390x844)", () => {
  test.use({ viewport: NARROW, hasTouch: true });

  test("下から出る板に、種類ごとの一覧・失敗の理由・帰属表記が収まる。欄と状態の行は見えている", async ({
    page
  }) => {
    await guardNetwork(page);
    await openPage(page);
    await waitViewSettled(page);
    await shot(page, "p1-narrow-1-before");
    await searchButton(page).tap();
    await expect(panel(page)).toBeVisible();
    await shot(page, "p1-narrow-2-open");
    await input(page).fill("見本");
    await page.keyboard.press("Enter");
    await expect(titles(page)).toContainText(["住所 (1)"]);
    await waitViewSettled(page);
    await shot(page, "p1-narrow-3-results");
    const view = page.viewportSize()!;
    for (const locator of [input(page), status(page)]) {
      const box = (await locator.boundingBox())!;
      expect(box.y).toBeGreaterThanOrEqual(0);
      expect(box.y + box.height).toBeLessThanOrEqual(view.height);
      expect(box.x + box.width).toBeLessThanOrEqual(view.width);
    }
    // 長い名前・住所でも、板は横にはみ出さない
    const sheet = (await panel(page).boundingBox())!;
    expect(sheet.width).toBeLessThanOrEqual(view.width);
    expect(
      await panel(page).evaluate(el => el.scrollWidth <= el.clientWidth + 1)
    ).toBe(true);
    await rowOf(page, "見本ベーカリー").tap();
    await expect(
      page.locator('[part="search-result-detail"]:not([hidden])')
    ).toContainText("営業時間");
    await waitViewSettled(page);
    await shot(page, "p2-narrow-1-detail");
    await page.locator('[part="search-close"]').tap();
    await expect(page.locator('[part="search-count"]')).toHaveText("15");
    await shot(page, "p5-narrow-1-closed-with-results");
  });

  test("失敗の理由は、板の上の方（結果の一覧の上）に出て、送らずに見える", async ({
    page
  }) => {
    await guardNetwork(page);
    await openPage(page, `${FAKE_PAGE}&search-fail=forbidden`);
    await waitViewSettled(page);
    await searchButton(page).tap();
    await input(page).fill("寺");
    await page.keyboard.press("Enter");
    await expect(errors(page).locator(".search-error-text")).toHaveText(
      "見本の検索は、このサイトでは使えません"
    );
    await expect(rows(page)).toHaveCount(10);
    const view = page.viewportSize()!;
    const box = (await errors(page).boundingBox())!;
    expect(box.y + box.height).toBeLessThanOrEqual(view.height);
    const first = (await rows(page).first().boundingBox())!;
    expect(box.y).toBeLessThan(first.y);
    await shot(page, "p8-narrow-error-forbidden");
  });

  test("狭い画面でも、帰属表記は 2 行で切れて一覧を押しつぶさない。「すべて表示」で開く", async ({
    page
  }) => {
    await guardNetwork(page);
    await mockPlaces(page, manySourcesReply);
    await openPage(page, PLAIN_PAGE);
    await waitViewSettled(page);
    await enableReferenceProvider(page);
    await searchButton(page).tap();
    await input(page).fill("商店");
    await page.keyboard.press("Enter");
    await expect(titles(page)).toContainText(["店舗・施設 (40)"]);
    await waitViewSettled(page);
    await expectAttributionFolded(page, "attr-narrow");
  });
});
