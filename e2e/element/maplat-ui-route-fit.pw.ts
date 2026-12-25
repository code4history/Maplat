// <maplat-ui> の確認ページ（demo/element.html?search=fake）で、経路を調べた後の地図の収まりを確かめる。
// 本物の位置検索のサービスは呼ばない: 提供元は、確認ページの見本（架空の経路を返し、通信しない）。
//   - 出発地と目的地の印（絵の大きさを含む）が、パネル・地図の帰属表記の箱・四隅のボタン・地図の題名の帯に
//     隠れず、画面の内側に収まる（4 つの画面の大きさ。ドイツ語の横向きを含む）
import { test, expect, type Page } from "@playwright/test";

/* eslint-disable @typescript-eslint/no-explicit-any */

const TILE_PNG = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8/5+hHgAHggJ/PchI7wAAAABJRU5ErkJggg==",
  "base64"
);
const EXTERNAL_IMAGES =
  /t\.tilemap\.jp|cyberjapandata\.gsi\.go\.jp|tile\.openstreetmap\.org/;

async function guardNetwork(page: Page) {
  await page.route("**/*", route => {
    const url = route.request().url();
    if (
      url.startsWith("http://localhost:") ||
      url.startsWith("http://127.0.0.1:")
    )
      return route.continue();
    return route.abort();
  });
  await page.route(EXTERNAL_IMAGES, route =>
    route.fulfill({ status: 200, contentType: "image/png", body: TILE_PNG })
  );
}

/** 印の絵の大きさ（点の下端から上へ。search-icons.ts の目的地の選択中のピンと、出発地の印）。 */
const DEST_PIN = { halfWidth: 18, height: 52 };
const ORIGIN_PIN = { halfWidth: 16, height: 31 };

const SIZES = [
  { name: "390×844", w: 390, h: 844, touch: true, lang: "ja" },
  { name: "768×1024", w: 768, h: 1024, touch: true, lang: "ja" },
  { name: "844×390（ドイツ語）", w: 844, h: 390, touch: true, lang: "de" },
  { name: "1280×800", w: 1280, h: 800, touch: false, lang: "ja" }
];

for (const size of SIZES) {
  test.describe(`経路の収まり ${size.name}`, () => {
    test.use({
      viewport: { width: size.w, height: size.h },
      hasTouch: size.touch,
      isMobile: size.touch
    });

    test("出発地と目的地の印が、ほかの部品に隠れずに見える", async ({
      page
    }) => {
      await guardNetwork(page);
      await page.goto(`/demo/element.html?search=fake`);
      await expect(page.getByTestId("status")).toHaveAttribute(
        "data-state",
        "ready",
        { timeout: 90_000 }
      );
      await page.evaluate(
        lang => (window as any).__maplatUi.setAttribute("lang", lang),
        size.lang
      );
      await page.locator('[part="search"] button').click();
      await page.locator('[part="search-input"]').fill("見本");
      await page.keyboard.press("Enter");
      const row = page.locator('[part="search-result"]', {
        hasText: "見本城跡"
      });
      await expect(row).toBeVisible();
      await row.click();
      await expect(row).toHaveAttribute("aria-expanded", "true");
      const destId = await page.evaluate(
        () =>
          (window as any).__maplatUi.shadowRoot.querySelector(
            'li.search-item:has(button[aria-expanded="true"])'
          ).dataset.poiId as string
      );
      await page.locator('[part="route-open"]').first().click();
      await expect(page.locator('[part="route-title"]')).toBeVisible();

      const measure = () =>
        page.evaluate(async destId => {
          const ui = (window as any).__maplatUi;
          const app = ui.app;
          const pois = app.getPoiLayer("maplat-ui-search")?.pois ?? [];
          const dest = pois.find((p: any) => p.id === destId);
          const origin = pois.find((p: any) =>
            String(p.id).endsWith("route-origin")
          );
          if (!dest || !origin) return null;
          const at = async (poi: any) =>
            app.lngLatToClientPoint(poi.lnglat[0], poi.lnglat[1]);
          const rects = (nodes: Iterable<Element>) =>
            Array.from(nodes)
              .map(el => el.getBoundingClientRect())
              .filter(b => b.width > 0 && b.height > 0)
              .map(b => ({ l: b.left, t: b.top, r: b.right, b: b.bottom }));
          const root = ui.shadowRoot as ShadowRoot;
          const panel = root
            .querySelector(".search-panel")!
            .getBoundingClientRect();
          return {
            dest: await at(dest),
            origin: await at(origin),
            view: { w: window.innerWidth, h: window.innerHeight },
            blockers: [
              { l: panel.left, t: panel.top, r: panel.right, b: panel.bottom },
              ...rects(app.querySelectorAll(".maplat-attribution-text")),
              ...rects(root.querySelectorAll(".ctl")),
              ...rects(
                Array.from(root.querySelectorAll(".map-title")).filter(
                  el => getComputedStyle(el).visibility !== "hidden"
                )
              )
            ]
          };
        }, destId);

      const hidden = (m: NonNullable<Awaited<ReturnType<typeof measure>>>) => {
        const problems: string[] = [];
        for (const [name, p, pin] of [
          ["目的地", m.dest, DEST_PIN],
          ["出発地", m.origin, ORIGIN_PIN]
        ] as const) {
          const box = {
            l: p.x - pin.halfWidth,
            r: p.x + pin.halfWidth,
            t: p.y - pin.height,
            b: p.y
          };
          if (box.l < 0 || box.t < 0 || box.r > m.view.w || box.b > m.view.h)
            problems.push(`${name}の印が画面の外`);
          for (const [i, o] of m.blockers.entries())
            if (box.l < o.r && o.l < box.r && box.t < o.b && o.t < box.b)
              problems.push(`${name}の印が部品 ${i} に重なる`);
        }
        return problems;
      };
      // 経路が届いて、収め終わるまで待つ（測って、隠れなくなるまで）
      await expect
        .poll(
          async () => {
            const m = await measure();
            return m ? hidden(m) : ["印がまだ無い"];
          },
          { timeout: 25_000, intervals: [400] }
        )
        .toEqual([]);
      await page.waitForTimeout(1500);
      const m = await measure();
      expect(m).not.toBeNull();
      expect(hidden(m!)).toEqual([]);
    });
  });
}
