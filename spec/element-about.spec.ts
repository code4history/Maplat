// @vitest-environment jsdom
// 「この地図について」（設定ファイルの about）のボタンとダイアログ。@maplat/core/conformance の模擬の層 A の上で動かす。
// 本文の読み方・安全の決まりそのものは @maplat/core の spec/about.spec.ts が確かめる。
import { describe, it, expect, afterEach, beforeEach } from "vitest";
import { defineMockMaplatApp } from "@maplat/core/conformance";
import { MAPLAT_UI_TAG } from "@maplat/core/common";
import { defineMaplatUi, type MaplatUiElement } from "../src/element";

defineMockMaplatApp();
defineMaplatUi();

type Ui = MaplatUiElement & HTMLElement;
const ABOUT = {
  body: {
    ja: "## 収めた地図\n\n- 絵図\n\n![城](img/a.jpg)<b>x</b>",
    en: "English body"
  },
  links: [
    { label: { ja: "作った人", en: "Maker" }, url: "https://example.com/" },
    { label: "だめ", url: "javascript:alert(1)" }
  ]
};
const SETTING = {
  appName: { ja: "見本町古地図", en: "Sample Town" },
  description: "短い紹介",
  lang: "ja",
  homePosition: [139.7, 35.7],
  defaultZoom: 14,
  sources: [{ mapID: "osm", label: "OSM", isBasemap: true }]
};
const part = (ui: Ui, name: string) =>
  ui.shadowRoot!.querySelector(`[part~="${name}"]`) as HTMLElement;
const button = (ui: Ui) =>
  part(ui, "about").querySelector("button") as HTMLButtonElement;

async function mountUi(about?: unknown): Promise<Ui> {
  const ui = document.createElement(MAPLAT_UI_TAG) as Ui;
  ui.setting = structuredClone(
    about === undefined ? SETTING : { ...SETTING, about }
  );
  ui.setAttribute("lang", "ja");
  document.body.appendChild(ui);
  await ui.ready;
  await new Promise(r => setTimeout(r, 0));
  return ui;
}

describe("この地図について", () => {
  beforeEach(() => history.replaceState(null, "", "http://localhost:3000/"));
  afterEach(() => document.body.replaceChildren());

  it.each([
    ["about が無い（紹介文だけ）", undefined],
    ["空の about", { body: { ja: " " }, links: [] }],
    ["使えるリンクが無い", { links: [{ label: "x", url: "javascript:a" }] }]
  ])("中身が無いアプリではボタンもヘルプの行も出ない: %s", async (_, about) => {
    const ui = await mountUi(about);
    expect(part(ui, "about").hidden).toBe(true);
    button(ui).click();
    expect(part(ui, "about-modal").hidden).toBe(true);
    (part(ui, "help").querySelector("button") as HTMLButtonElement).click();
    expect(part(ui, "help-body").textContent).not.toContain("この地図の紹介");
  });

  it("ボタンでダイアログが開き、題・紹介・本文・リンクが出る。書いた HTML は文字のまま", async () => {
    const ui = await mountUi(ABOUT);
    expect(part(ui, "about").hidden).toBe(false);
    expect(button(ui).title).toBe("この地図について");
    button(ui).focus();
    button(ui).click();
    const modal = part(ui, "about-modal");
    const body = part(ui, "about-body");
    expect(modal.hidden).toBe(false);
    expect(part(ui, "about-dialog-title").textContent).toBe("この地図について");
    expect(body.querySelector("h5")!.textContent).toBe("見本町古地図");
    expect(body.querySelector(".about-description")!.textContent).toBe(
      "短い紹介"
    );
    expect(body.querySelector("h6")!.textContent).toBe("収めた地図");
    expect(body.querySelector("img")!.getAttribute("src")).toBe("img/a.jpg");
    expect(body.querySelector("b")).toBeNull();
    expect(body.textContent).toContain("<b>x</b>");
    const links = [...body.querySelectorAll("a")];
    expect(links.map(a => a.getAttribute("href"))).toEqual([
      "https://example.com/"
    ]);
    expect(links[0].target).toBe("_blank");
    expect(links[0].rel).toBe("noopener noreferrer");

    // 言語を替えると、開いたまま中身も替わる
    ui.setAttribute("lang", "en");
    await expect
      .poll(() => body.querySelector("h5")!.textContent)
      .toBe("Sample Town");
    expect(body.textContent).toContain("English body");
    expect(body.textContent).toContain("Maker");

    // Esc で閉じ、ボタンへフォーカスが戻る
    body.dispatchEvent(
      new KeyboardEvent("keydown", { key: "Escape", bubbles: true })
    );
    expect(modal.hidden).toBe(true);
    expect(ui.shadowRoot!.activeElement).toBe(button(ui));
  });

  it("背景を押しても、閉じるボタンでも閉じる。要素を外すとボタンも消える", async () => {
    const ui = await mountUi(ABOUT);
    const modal = part(ui, "about-modal");
    button(ui).click();
    modal.click();
    expect(modal.hidden).toBe(true);
    button(ui).click();
    (part(ui, "about-close") as HTMLButtonElement).click();
    expect(modal.hidden).toBe(true);
    button(ui).click();
    ui.remove();
    await new Promise(r => setTimeout(r, 0));
    expect(modal.hidden).toBe(true);
    expect(part(ui, "about").hidden).toBe(true);
  });

  it("言語を替えると、その言語の中身の有無にボタンが従い、空になれば開いた画面も閉じる", async () => {
    const ui = await mountUi({ body: { ja: "##", en: "Hello" } });
    expect(part(ui, "about").hidden).toBe(true);
    ui.setAttribute("lang", "en");
    await expect.poll(() => part(ui, "about").hidden).toBe(false);
    button(ui).click();
    expect(part(ui, "about-modal").hidden).toBe(false);
    ui.setAttribute("lang", "ja");
    await expect.poll(() => part(ui, "about").hidden).toBe(true);
    expect(part(ui, "about-modal").hidden).toBe(true);
  });
});
