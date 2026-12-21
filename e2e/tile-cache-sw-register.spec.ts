// 初めて開いたページで、UI の構成（<maplat-ui pwa-manifest enable-cache>）のタイルキャッシュが
// 効くことの e2e。Service Worker の install をわざと遅らせて競合を強制し、UI が
// navigator.serviceWorker.register の完了を待ってから Core に地図を作らせていることを固定する
// （MaplatCore#187 の UI 側・受け入れ条件）。
//
// 背景: Core は最初の地図の登録の前に Service Worker の制御を最大 3 秒待つが、登録が「まだ見えない」
// ときは待たない（キャッシュ無効＋警告 1 回）。register() を呼ばれてから登録が見えるまでには
// 実測で 5〜30 ミリ秒あり、UI が register() の完了を待たずに地図を作るとこの境界に入る。
//
// 判定の方法: navigator.serviceWorker.register を包み、登録の実体を試験が放すまで止める
// （時間で遅らせない。端末の速さで結果が変わらないようにする）。
//   - 本番経路（UI の待ちが働く）: register() が呼ばれた後も、放すまで子 <maplat-app> を繋がない。
//     放すと地図を作り、初回でキャッシュが効く
//   - 対照（register を包まない）: 同じく効く
//   - 陽性対照（register() の Promise を先に解決させ、UI の待ちを働かなくする）: 登録の実体より先に
//     地図ができ、キャッシュが効かない。その後に登録して制御が来ても戻らない
//
// Chromium のみ・再試行なし（この describe で 0 に固定する。判定を 1 発の結果で記録するため）。
/* eslint-disable @typescript-eslint/no-explicit-any */
import { test, expect, type BrowserContext, type Page } from "@playwright/test";

const TILE_PNG = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP4//8/AwAI/AL+XJ/PQAAAAABJRU5ErkJggg==",
  "base64"
);
const EXTERNAL_TILES =
  /t\.tilemap\.jp|cyberjapandata\.gsi\.go\.jp|tile\.openstreetmap\.org|api\.mapbox\.com|mt\d?\.google/;

async function routeTiles(context: BrowserContext) {
  await context.route(EXTERNAL_TILES, route =>
    route.fulfill({ status: 200, contentType: "image/png", body: TILE_PNG })
  );
}

/**
 * Service Worker の登録の実体を、試験が window.__releaseSwRegister() を呼ぶまで止める。
 *   - follow: register() の Promise は実体の完了で解決する（本番の経路と同じ約束）
 *   - early: register() の Promise をすぐに解決させる（UI の待ちが働かない形。陽性対照）
 * register() が呼ばれたら window.__swRegisterCalled が true になる。
 */
async function holdServiceWorkerRegister(
  context: BrowserContext,
  mode: "follow" | "early"
) {
  await context.addInitScript(
    ({ early }) => {
      const sw = navigator.serviceWorker;
      const orig = sw.register.bind(sw);
      const w = window as any;
      w.__swRegisterCalled = false;
      let release!: () => void;
      const released = new Promise<void>(resolve => {
        release = resolve;
      });
      w.__releaseSwRegister = release;
      sw.register = ((url: string, options?: unknown) => {
        w.__swRegisterCalled = true;
        const real = released.then(() =>
          orig(url, options as RegistrationOptions)
        );
        if (!early) return real;
        void real.catch(() => undefined);
        return Promise.resolve(undefined);
      }) as typeof sw.register;
    },
    { early: mode === "early" }
  );
}

const PAGE = "/demo/element.html?pwa&cache=1";

async function expectReady(page: Page) {
  await expect(page.locator("#status")).toHaveAttribute("data-state", "ready", {
    timeout: 120_000
  });
}

/** 今の地図のキャッシュが有効か（層 A の getMapCacheEnable）と、Service Worker がページを制御しているか。 */
const cacheState = (page: Page) =>
  page.evaluate(() => {
    const ui = document.querySelector("maplat-ui") as any;
    const app = ui?.app as any;
    let enabled = false;
    try {
      enabled = app.getMapCacheEnable(app.currentMapId) === true;
    } catch {
      // 地図がまだ無い等。キャッシュ無効として扱う
    }
    return { enabled, controlled: !!navigator.serviceWorker?.controller };
  });

test.describe("初回訪問のタイルキャッシュ（UI が register() の完了を待つ）", () => {
  test.skip(
    ({ browserName }) => browserName !== "chromium",
    "Chromium のみの判定"
  );
  // CI の既定は再試行あり。競合の判定は 1 発の結果で決める（偶然の合格を再試行で拾わない）
  test.describe.configure({ retries: 0 });
  test.setTimeout(180_000);

  test("対照: register を止めないとき、開き直さずに地図のキャッシュが有効になる", async ({
    page,
    context
  }) => {
    await routeTiles(context);
    // 初めて開くページ（この context にはまだ Service Worker の登録が無い）
    expect(
      context.serviceWorkers().length,
      "初回の前に Service Worker が無いこと"
    ).toBe(0);
    await page.goto(PAGE);
    await expectReady(page);
    // 準備ができた時点で有効（地図の登録は準備の中で済む。後から有効にはならない）
    expect(await cacheState(page)).toEqual({ enabled: true, controlled: true });
  });

  test("register() が解決するまで子 <maplat-app> を繋がず、解決の後は開き直さずに地図のキャッシュが有効になる", async ({
    page,
    context
  }) => {
    await routeTiles(context);
    await holdServiceWorkerRegister(context, "follow");
    expect(context.serviceWorkers().length).toBe(0);
    await page.goto(PAGE);
    await page.waitForFunction(() => (window as any).__swRegisterCalled);
    // register() は呼ばれたが、まだ解決していない: 子を繋いでいない（地図を作らせていない）
    const bound = () =>
      page.evaluate(
        () => (document.querySelector("maplat-ui") as any).app !== null
      );
    expect(await bound(), "register() の解決の前に子を繋いでいないこと").toBe(
      false
    );
    await page.waitForTimeout(500);
    expect(await bound()).toBe(false);
    await expect(page.locator("#status")).toHaveAttribute(
      "data-state",
      "loading"
    );

    await page.evaluate(() => (window as any).__releaseSwRegister());
    await expectReady(page);
    expect(await cacheState(page)).toEqual({ enabled: true, controlled: true });
  });

  test("陽性対照: register() の完了を待たない経路では、初回のキャッシュが効かない", async ({
    page,
    context
  }) => {
    await routeTiles(context);
    await holdServiceWorkerRegister(context, "early");
    expect(context.serviceWorkers().length).toBe(0);
    await page.goto(PAGE);
    // 待たないので、登録の実体より先に地図ができる
    await expectReady(page);
    expect(await cacheState(page)).toEqual({
      enabled: false,
      controlled: false
    });
    // 登録して制御が来た後でも（読み直すまで）戻らない
    await page.evaluate(() => (window as any).__releaseSwRegister());
    await expect
      .poll(async () => (await cacheState(page)).controlled, {
        timeout: 20_000
      })
      .toBe(true);
    expect((await cacheState(page)).enabled).toBe(false);
  });
});
