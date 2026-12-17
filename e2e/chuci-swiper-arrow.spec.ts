import { test, expect } from '@playwright/test';

/**
 * Chuci の cc-swiper のナビゲーション矢印が 1 本ずつであること（見た目の判定）
 *
 * Quyuan 1.x（Chuci 1.x）は Swiper 12 を使い、Navigation が空のボタンに <svg class="swiper-navigation-icon"> を挿入し、
 * cc-swiper も ::after に chevron を描いたので、矢印が 2 本ずつ描かれる不具合があった。
 * Quyuan 2.0（Chuci 2.0）は Swiper を使わない。前後のボタンは shadow root の `#previous`・`#next`（`.nav`）で、
 * 中身は空、矢印は ::after の CSS mask（data: の SVG）1 つだけで描く。ここでは、その 2.0 の形で
 * 「ボタンの中に別の描画（子要素・文字・::before）が無く、::after の chevron だけが 44px で描かれる」ことを確かめる。
 *
 * UI は POI のメディアに Quyuan の qy-swiper（cc-swiper を継承し CSS も同じ）を使う ∴ 同じ検査を qy-swiper でも行う。
 * cc-swiper の側は「旧 API の起動の後に cc-swiper を使える」（Quyuan が同梱の Chuci の cc-* を登録する）の実ブラウザの
 * 検査を兼ねる。
 */
for (const tag of ['cc-swiper', 'qy-swiper'] as const) {
  test(`${tag} の左右の矢印は ::after の chevron（CSS mask）1 つだけが描かれる`, async ({ page }) => {
    test.setTimeout(120000);
    await page.setViewportSize({ width: 1280, height: 800 });
    // 旧 API の互換層が起動時に <maplat-ui> の preloadMediaViewer() で @c4h/quyuan を読み、qy-swiper と（同梱の Chuci の）cc-swiper を登録する
    await page.goto('/e2e/fixtures/swiper-loop.html?base=1&overlay=1');
    await page.waitForFunction(() => document.getElementById('status')?.textContent === 'READY', null, { timeout: 90000 });
    await page.waitForFunction(
      () => !!customElements.get('cc-swiper') && !!customElements.get('qy-swiper'),
      null,
      { timeout: 30000 }
    );
    await page.evaluate(t => {
      const d = document.createElement('div');
      d.id = 'cc-arrow-probe';
      d.style.cssText = 'position:fixed;top:0;left:0;width:400px;height:300px;z-index:99999;background:#fff';
      d.innerHTML =
        `<${t} style="height:300px">` +
        `<${t}-slide image-url="img/aoume.jpg" thumbnail-url="img/aoume.jpg"></${t}-slide>` +
        `<${t}-slide image-url="img/atago_shrine.jpg" thumbnail-url="img/atago_shrine.jpg"></${t}-slide>` +
        `</${t}>`;
      document.body.appendChild(d);
    }, tag);
    // スライダーの描画（2 枚以上なら前後のボタンが出る）を待つ
    await page.waitForFunction(
      t => {
        const root = (document.querySelector(`#cc-arrow-probe ${t}`) as any)?.shadowRoot as ShadowRoot | undefined;
        return (
          !!root &&
          root.querySelectorAll('.cc-slide').length === 2 &&
          ['#previous', '#next'].every(sel => {
            const b = root.querySelector(sel) as HTMLElement | null;
            return !!b && !b.hidden;
          })
        );
      },
      tag,
      { timeout: 30000 }
    );
    await page.waitForTimeout(500);
    const buttons = await page.evaluate(t => {
      const root = (document.querySelector(`#cc-arrow-probe ${t}`) as any).shadowRoot as ShadowRoot;
      const navCount = root.querySelectorAll('.nav').length;
      return ['#previous', '#next'].map(sel => {
        const b = root.querySelector(sel) as HTMLElement;
        const before = getComputedStyle(b, '::before');
        const after = getComputedStyle(b, '::after');
        const rect = b.getBoundingClientRect();
        return {
          sel,
          navCount,
          isNav: b.classList.contains('nav'),
          backgroundImage: getComputedStyle(b).backgroundImage,
          childElements: b.childElementCount,
          text: (b.textContent ?? '').trim(),
          beforeContent: before.content,
          afterContent: after.content,
          afterMaskImage: (after.maskImage || (after as any).webkitMaskImage || '').slice(0, 40),
          afterBackgroundColor: after.backgroundColor,
          afterWidth: after.width,
          afterHeight: after.height,
          buttonSize: [Math.round(rect.width), Math.round(rect.height)]
        };
      });
    }, tag);
    test.info().annotations.push({ type: 'cc-arrow', description: JSON.stringify(buttons) });
    console.log(`[chuci-arrow ${tag}] ${JSON.stringify(buttons)}`);
    for (const b of buttons) {
      expect.soft(b.isNav, `${b.sel} は .nav`).toBe(true);
      // 前後のボタンは 2 つだけで、ボタン自身に背景の絵を持たない（矢印を 2 重に描かない）
      expect.soft(b.navCount, '.nav の数').toBe(2);
      expect.soft(b.backgroundImage, `${b.sel} の背景の絵`).toBe('none');
      // ボタンの中に別の描画（Swiper の SVG のような子要素・文字・::before）が無い
      expect.soft(b.childElements, `${b.sel} の子要素`).toBe(0);
      expect.soft(b.text, `${b.sel} の文字`).toBe('');
      expect.soft(b.beforeContent, `${b.sel} の ::before`).toBe('none');
      // 矢印は ::after の CSS mask（data: の SVG）1 つ
      expect.soft(b.afterContent, `${b.sel} の ::after`).not.toBe('none');
      expect.soft(b.afterMaskImage, `${b.sel} の ::after の chevron`).toMatch(/^url\("data:image\/svg\+xml/);
      expect.soft(b.afterBackgroundColor, `${b.sel} の ::after の色`).not.toBe('rgba(0, 0, 0, 0)');
      expect.soft([b.afterWidth, b.afterHeight], `${b.sel} の ::after の寸法`).toEqual(['44px', '44px']);
      expect.soft(b.buttonSize, `${b.sel} の寸法`).toEqual([44, 44]);
    }
  });
}
