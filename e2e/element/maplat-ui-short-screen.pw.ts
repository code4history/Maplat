// <maplat-ui> を高さの低い画面（横向きの端末。高さ 320〜420）で開き、操作ボタン・帰属表記・スライダーが
// 重ならないことを実測で確かめる。右下と左下の列は、高さ 420 以下で 2 列に折り返す。
// 右下の列が 2 列になるときは、地図の帰属表記が列の左隣へずれる。
import { test, expect, type Page } from "@playwright/test";

/* eslint-disable @typescript-eslint/no-explicit-any */

const PAGE = "/demo/element.html";
const ATTRS = [
  "enable-border",
  "enable-hide-marker",
  "enable-share",
  "enable-memo",
  "enable-marker-list",
  "enable-search"
];

test.use({
  viewport: { width: 844, height: 390 },
  hasTouch: true,
  isMobile: true
});

async function openPage(page: Page) {
  await page.goto(PAGE);
  await expect(page.getByTestId("status")).toHaveAttribute(
    "data-state",
    "ready",
    { timeout: 90_000 }
  );
  await page.evaluate(attrs => {
    const ui = (window as any).__maplatUi as HTMLElement;
    for (const name of attrs) ui.setAttribute(name, "");
  }, ATTRS);
}

/** 出ている操作ボタン・帰属表記・透過度のスライダーのうち、重なっている組と、画面の外へはみ出す物。 */
function measure(page: Page) {
  return page.evaluate(() => {
    const ui = (window as any).__maplatUi as HTMLElement;
    const root = ui.shadowRoot!;
    const boxes: Array<[string, DOMRect]> = [];
    for (const el of root.querySelectorAll<HTMLElement>(".ctl")) {
      const rect = el.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0)
        boxes.push([el.getAttribute("part") ?? el.className, rect]);
    }
    const attribution = ui.querySelector(".maplat-attribution");
    if (attribution) {
      const rect = attribution.getBoundingClientRect();
      if (rect.width > 0) boxes.push(["attribution", rect]);
    }
    const slider = root.querySelector<HTMLElement>(".slider");
    if (slider && !slider.hidden) {
      const rect = slider.getBoundingClientRect();
      if (rect.width > 0) boxes.push(["opacity-slider", rect]);
    }
    const overlaps: string[] = [];
    for (let i = 0; i < boxes.length; i++)
      for (let j = i + 1; j < boxes.length; j++) {
        const [a, A] = boxes[i];
        const [b, B] = boxes[j];
        const w = Math.min(A.right, B.right) - Math.max(A.left, B.left);
        const h = Math.min(A.bottom, B.bottom) - Math.max(A.top, B.top);
        if (w > 1 && h > 1) overlaps.push(`${a}×${b}`);
      }
    const outside = boxes
      .filter(([, r]) => r.top < -0.5 || r.left < -0.5)
      .map(([name]) => name);
    const columns = new Set(
      [...root.querySelectorAll<HTMLElement>(".ctl-column-bottom-right > .ctl")]
        .map(el => el.getBoundingClientRect())
        .filter(r => r.width > 0)
        .map(r => Math.round(r.left))
    ).size;
    return { overlaps, outside, columns };
  });
}

test("高さ 320〜420: ボタン・帰属表記・スライダーが重ならず、画面の外へはみ出さない", async ({
  page
}) => {
  await openPage(page);
  // 帰属表記が出るまで待つ（地図の準備の後）
  await expect(page.locator("maplat-ui .maplat-attribution")).toBeVisible({
    timeout: 60_000
  });
  for (const height of [420, 400, 380, 360, 340, 320]) {
    await page.setViewportSize({ width: 844, height });
    await expect
      .poll(async () => (await measure(page)).overlaps, {
        message: `height ${height}`
      })
      .toEqual([]);
    const result = await measure(page);
    expect(result.outside, `height ${height}`).toEqual([]);
  }
});

test("右下の列は、入りきらないと 2 列に折り返す（高さが十分なら 1 列）", async ({
  page
}) => {
  await openPage(page);
  await expect(page.locator("maplat-ui .maplat-attribution")).toBeVisible({
    timeout: 60_000
  });
  await page.setViewportSize({ width: 844, height: 800 });
  await expect.poll(async () => (await measure(page)).columns).toBe(1);
  await page.setViewportSize({ width: 844, height: 320 });
  await expect
    .poll(async () => (await measure(page)).columns)
    .toBeGreaterThan(1);
});
