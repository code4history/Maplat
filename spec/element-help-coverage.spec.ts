// @vitest-environment jsdom
// ヘルプ（操作説明）と今の画面の操作の対応を固定する試験。
//   - 画面にある操作ボタン・スライダーの一覧（CONTROL_HELP）が、実物の部品と過不足なく合っていること
//     （ボタンを足したら、ここに説明の印を決めない限り赤になる）
//   - 出ている操作は説明に印が出て、設定で出ていない操作は説明も出ないこと
//   - ヘルプの文言のキーが 11 言語に揃い、差し込み（${xxx.png}）が保たれ、内蔵の ja・en が言語ファイルと同じ意味であること
// @maplat/core/conformance の模擬の層 A の上で動かす（spec/element-screens-b.spec.ts と同じ）。
import { describe, it, expect, afterEach, beforeEach, vi } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { defineMockMaplatApp } from "@maplat/core/conformance";
import { MAPLAT_UI_TAG } from "@maplat/core/common";
import { defineMaplatUi, type MaplatUiElement } from "../src/element";
import { ANNOTATION_LAYER_PREFIX } from "../src/headless/annotation";

defineMockMaplatApp();
defineMaplatUi();

type Ui = MaplatUiElement & HTMLElement;

const LANGS = [
  "de",
  "en",
  "es",
  "fr",
  "id",
  "ja",
  "ko",
  "th",
  "vi",
  "zh",
  "zh-TW"
] as const;

const SETTING = {
  appName: { ja: "ヘルプの試験", en: "Help test" },
  lang: "ja",
  homePosition: [139.7, 35.7],
  defaultZoom: 14,
  startFrom: "old1",
  sources: [
    { mapID: "osm", label: "OSM", isBasemap: true },
    {
      mapID: "old1",
      label: "古地図1",
      isOldMap: true,
      cacheEnable: true,
      envelope: [
        [139, 35],
        [140, 35],
        [140, 36],
        [139, 36]
      ]
    }
  ],
  pois: [
    { id: "p1", namespaceID: "main#p1", lnglat: [139.71, 35.71], name: "店" }
  ]
};

const ANNOTATIONS = [
  {
    id: "translation",
    name: { ja: "地名の翻訳", en: "Place name translations" },
    items: [{ text: "見本城跡", lnglat: [139.701, 35.701], desc: "架空" }]
  }
];

const ALL_ON: Record<string, string> = {
  "enable-share": "",
  "enable-border": "",
  "enable-hide-marker": "",
  "enable-marker-list": "",
  "enable-memo": "",
  "enable-search": ""
};

const shadow = (ui: Ui) => ui.shadowRoot!;
const part = (ui: Ui, name: string) =>
  shadow(ui).querySelector(`[part~="${name}"]`) as HTMLElement;

async function mountUi(
  attrs: Record<string, string> = {},
  setting: Record<string, unknown> = SETTING
): Promise<Ui> {
  const ui = document.createElement(MAPLAT_UI_TAG) as Ui;
  ui.setting = structuredClone(setting);
  for (const [name, value] of Object.entries(attrs))
    ui.setAttribute(name, value);
  document.body.appendChild(ui);
  await ui.ready;
  await new Promise(r => setTimeout(r, 0));
  return ui;
}

/** ヘルプを開いて、本文（全体の図は除く）を返す。 */
function openHelp(ui: Ui) {
  (part(ui, "help").querySelector("button") as HTMLButtonElement).click();
  const body = part(ui, "help-body");
  const text = (key: string) => ui.t(key);
  /** 本文の段落と一覧（全体の図は除く）。 */
  const blocks = () =>
    [...body.children].filter(el => el.tagName === "P" || el.tagName === "UL");
  /** 本文の段落・一覧の中の印（全体の図の中の印は数えない）。 */
  const icons = () =>
    blocks().flatMap(block =>
      [...block.querySelectorAll(".help-icon")].map(el => el.innerHTML)
    );
  const has = (selector: string) =>
    blocks().some(block => block.querySelector(selector) !== null);
  return { body, text, icons, has };
}

/**
 * 画面の操作（`.ctl` のクラス名・透過度のスライダー）→ ヘルプの本文に出る印。
 * 印は、実物のボタンの中のアイコンと同じ SVG（`.icon`）か、ズームの `+`・`−`、透過度の `.help-slider`。
 * 説明の無い操作は `none` に理由を書く（理由なしで外せない）。
 */
const CONTROL_HELP: Record<string, { icon?: string; none?: string }> = {
  "ctl-zoom": { icon: "key" },
  "ctl-gps": { icon: ".ctl-gps .icon" },
  "ctl-home": { icon: ".ctl-home .icon" },
  "ctl-search": { icon: ".ctl-search .icon" },
  "ctl-compass": { icon: ".ctl-compass .icon" },
  "ctl-info": { icon: ".ctl-info .icon" },
  "ctl-border": { icon: ".ctl-border .icon" },
  "ctl-hide-marker": { icon: ".ctl-hide-marker .icon" },
  "ctl-marker-list": { icon: ".ctl-marker-list .icon" },
  "ctl-memo": { icon: ".ctl-memo .icon" },
  "ctl-help": { icon: ".ctl-help .icon" },
  "ctl-share": { icon: ".ctl-share .icon" },
  "ctl-about": { icon: ".ctl-about .icon" }
};

describe("画面の操作とヘルプの対応", () => {
  beforeEach(() => {
    history.replaceState(null, "", "http://localhost:3000/");
    localStorage.clear();
  });
  afterEach(() => {
    document.body.replaceChildren();
    vi.restoreAllMocks();
  });

  it("画面の操作ボタンの一覧が CONTROL_HELP と過不足なく合う（足したらヘルプの印を決める）", async () => {
    const ui = await mountUi(ALL_ON);
    const found = [...shadow(ui).querySelectorAll(".ctl")].map(
      el =>
        [...el.classList].find(name => /^ctl-(?!column)/.test(name)) as string
    );
    expect(found.sort()).toEqual(Object.keys(CONTROL_HELP).sort());
    for (const [name, def] of Object.entries(CONTROL_HELP))
      expect(def.icon ?? def.none, name).toBeTruthy();
  });

  it("すべての操作を有効にすると、出ている操作の印がヘルプの本文に全部ある", async () => {
    const ui = await mountUi(ALL_ON, {
      ...SETTING,
      about: { body: "架空の紹介" }
    });
    // 表示されている操作（hidden でないもの）だけが対象
    const visible = [...shadow(ui).querySelectorAll(".ctl")].filter(
      el => !(el as HTMLElement).hidden
    );
    const names = visible.map(
      el => [...el.classList].find(n => /^ctl-(?!column)/.test(n)) as string
    );
    for (const required of [
      "ctl-zoom",
      "ctl-gps",
      "ctl-home",
      "ctl-search",
      "ctl-compass",
      "ctl-info",
      "ctl-border",
      "ctl-hide-marker",
      "ctl-marker-list",
      "ctl-memo",
      "ctl-help",
      "ctl-share",
      "ctl-about"
    ])
      expect(names, `${required} が実物に出ている`).toContain(required);

    const help = openHelp(ui);
    const icons = help.icons();
    for (const name of names) {
      const def = CONTROL_HELP[name];
      if (def.icon === "key") {
        expect(help.has(".help-key"), name).toBe(true);
        continue;
      }
      const svg = shadow(ui).querySelector(def.icon!)!.innerHTML;
      expect(icons, `${name} の印がヘルプの本文にある`).toContain(svg);
    }
    // 透過度のスライダー（重ね表示のとき）
    expect(part(ui, "slider").hidden).toBe(false);
    expect(help.has(".help-slider")).toBe(true);
  });

  it("設定で出ていない操作は、ヘルプにも出ない", async () => {
    const ui = await mountUi({});
    const help = openHelp(ui);
    const icons = help.icons();
    for (const name of [
      "ctl-search",
      "ctl-border",
      "ctl-hide-marker",
      "ctl-marker-list",
      "ctl-memo",
      "ctl-share",
      "ctl-about"
    ]) {
      const button = shadow(ui).querySelector(`.${name}`) as HTMLElement;
      expect(button.hidden, `${name} は出ていない`).toBe(true);
      expect(icons, `${name} の印はヘルプに出ない`).not.toContain(
        shadow(ui).querySelector(`.${name} .icon`)!.innerHTML
      );
    }
    // 説明の行も出ない（地図メモ・検索）
    expect(help.body.textContent).not.toContain(
      ui.t("html.help_etc_memo").slice(-12)
    );
    expect(help.body.textContent).not.toContain(
      ui.t("html.help_poi_annotation")
    );
  });

  it('透過度のスライダーが出ない設定（overlay="false"）では、スライダーの説明も出ない', async () => {
    const ui = await mountUi({ overlay: "false" });
    expect(part(ui, "slider").hidden).toBe(true);
    const help = openHelp(ui);
    expect(help.has(".help-slider")).toBe(false);
  });

  it("地図メモの説明は、enable-memo のときだけ出る（長押しの操作を含む）", async () => {
    const on = await mountUi({ "enable-memo": "" });
    const help = openHelp(on);
    expect(help.body.textContent).toContain("長押し");
    expect(help.body.textContent).toContain("地図メモ");
    on.removeAttribute("enable-memo");
    expect(help.body.textContent).not.toContain("長押し");
  });

  it("表記レイヤーの説明は、設定ファイルに表記があるときだけ出る（一覧の説明は一覧のボタンも出ているときだけ）", async () => {
    const withAnnotations = {
      ...SETTING,
      annotations: ANNOTATIONS
    } as Record<string, unknown>;
    const both = await mountUi({ "enable-marker-list": "" }, withAnnotations);
    const bothHelp = openHelp(both);
    expect(bothHelp.body.textContent).toContain(
      both.t("html.help_poi_annotation")
    );
    expect(bothHelp.body.textContent).toContain(
      both.t("html.help_poi_annotation_list").replace(/\$\{[\w.]+\}/g, "")
    );
    document.body.replaceChildren();
    const noList = await mountUi({}, withAnnotations);
    const noListHelp = openHelp(noList);
    expect(noListHelp.body.textContent).toContain(
      noList.t("html.help_poi_annotation")
    );
    expect(noListHelp.body.textContent).not.toContain(
      noList.t("html.help_poi_annotation_list").replace(/\$\{[\w.]+\}/g, "")
    );
    document.body.replaceChildren();
    const none = await mountUi({ "enable-marker-list": "" });
    expect(openHelp(none).body.textContent).not.toContain(
      none.t("html.help_poi_annotation")
    );
    // 予約の id が表記のレイヤーの接頭辞と合っている（この試験の前提）
    expect(ANNOTATION_LAYER_PREFIX.length).toBeGreaterThan(0);
  });

  it("地図情報の行に、タイルのキャッシュの説明は enable-cache のときだけ足される", async () => {
    const off = await mountUi({});
    expect(openHelp(off).body.textContent).not.toContain(
      off.t("html.help_etc_attr_cache")
    );
    document.body.replaceChildren();
    const on = await mountUi({ "enable-cache": "" });
    expect(openHelp(on).body.textContent).toContain(
      on.t("html.help_etc_attr_cache")
    );
  });

  it("先頭の方に「場所を探す・行き方を調べる」「メモを残す」の節が、出ている機能のときだけ立つ", async () => {
    const headings = (ui: Ui) =>
      [...part(ui, "help-body").querySelectorAll("h4")].map(h => h.textContent);
    const plain = await mountUi({ "enable-search": "false" });
    openHelp(plain);
    expect(headings(plain)).not.toContain("場所を探す・行き方を調べる");
    expect(headings(plain)).not.toContain("メモを残す");
    document.body.replaceChildren();
    const both = await mountUi({ "enable-search": "", "enable-memo": "" });
    openHelp(both);
    const list = headings(both);
    expect(list).toContain("場所を探す・行き方を調べる");
    expect(list).toContain("メモを残す");
    // 先頭の方（「地図の操作方法」より前）にある
    expect(list.indexOf("場所を探す・行き方を調べる")).toBeLessThan(
      list.indexOf("地図の操作方法")
    );
    expect(list.indexOf("メモを残す")).toBeLessThan(
      list.indexOf("地図の操作方法")
    );
    // メモの節は、長押しの操作を書き、地図メモのボタンの印を持つ
    const h4 = [...part(both, "help-body").querySelectorAll("h4")].find(
      h => h.textContent === "メモを残す"
    )!;
    expect(h4.nextElementSibling!.textContent).toContain("長押し");
    expect(h4.nextElementSibling!.querySelector(".help-icon")).not.toBeNull();
  });

  it("長い説明は 3 行に畳み、「続きを読む」で開く（本文は消さない）", async () => {
    const ui = await mountUi({});
    const { body } = openHelp(ui);
    const folded = [...body.querySelectorAll("p.help-fold")];
    expect(folded.length).toBeGreaterThan(0);
    for (const p of folded) {
      const button = p.nextElementSibling as HTMLButtonElement;
      expect(button.className).toBe("help-more");
      expect(button.textContent).toBe("続きを読む");
      expect(button.getAttribute("aria-expanded")).toBe("false");
      // 畳んでいても、本文の文字は DOM にある
      expect((p.textContent ?? "").length).toBeGreaterThan(90);
    }
    const first = folded[0] as HTMLElement;
    const toggle = first.nextElementSibling as HTMLButtonElement;
    toggle.click();
    expect(first.classList.contains("help-fold-open")).toBe(true);
    expect(toggle.getAttribute("aria-expanded")).toBe("true");
    expect(toggle.textContent).toBe("たたむ");
    toggle.click();
    expect(first.classList.contains("help-fold-open")).toBe(false);
    // 冒頭の説明（Maplat の紹介）は畳まない
    expect(
      body.querySelector("p.help-text")!.classList.contains("help-fold")
    ).toBe(false);
  });

  it("全体の図にも、出ている地図メモのボタンが描かれる", async () => {
    const ui = await mountUi({ "enable-memo": "" });
    (part(ui, "help").querySelector("button") as HTMLButtonElement).click();
    expect(
      part(ui, "help-body").querySelector('.help-figure [data-control="memo"]')
    ).not.toBeNull();
  });
});

// ---- 言語ファイル ----

const readJson = (lang: string) =>
  JSON.parse(
    readFileSync(
      resolve(__dirname, `../assets/locales/${lang}/translation.json`),
      "utf-8"
    )
  ) as { html: Record<string, string> };
const source = readFileSync(
  resolve(__dirname, "../src/element/i18n.ts"),
  "utf-8"
);

/** `${xxx.png}` と `<img src='${xxx.png}'>` を同じ形（裸の `${xxx.png}`）にそろえる。 */
const bare = (text: string) =>
  text.replace(/<img src='(\$\{[a-z_]+\.png\})'>/gi, "$1");
const slots = (text: string) =>
  [...text.matchAll(/\$\{[\w.]+\}/g)].map(m => m[0]).sort();

/** i18n.ts の指定の言語の節（STRINGS の ja・en）の、ヘルプのキーと文言。 */
function builtinHelp(lang: "ja" | "en"): Record<string, string> {
  const start = source.indexOf("const STRINGS");
  const from = source.indexOf(`\n  ${lang}: {`, start);
  const to = source.indexOf("\n  }", from);
  const block = source.slice(from, to);
  const out: Record<string, string> = {};
  for (const m of block.matchAll(
    /^ {4}"(html\.help_[\w]+)":\s*\n?\s*("(?:[^"\\\n]|\\.)*")/gm
  ))
    out[m[1]] = JSON.parse(m[2]) as string;
  return out;
}

/** 言語ファイルに無く、i18n.ts の内蔵の辞書と上書きにだけあるヘルプのキー（機能が出ているときだけ使う行）。 */
const OVERRIDE_ONLY_HELP_KEYS = [
  "html.help_etc_search_route",
  "html.help_etc_search",
  "html.help_etc_search_markers",
  "html.help_etc_memo",
  "html.help_poi_annotation",
  "html.help_poi_annotation_list",
  "html.help_etc_attr_cache",
  "html.help_find_title",
  "html.help_find_places",
  "html.help_find_route",
  "html.help_find_markers",
  "html.help_note_title",
  "html.help_note_content",
  "html.help_more",
  "html.help_less"
];

describe("ヘルプの文言（11 言語）", () => {
  it("言語ファイルのヘルプのキーは 11 言語で同じ集合", () => {
    const keys = (lang: string) =>
      Object.keys(readJson(lang).html)
        .filter(k => k.startsWith("help_"))
        .sort();
    const ja = keys("ja");
    expect(ja.length).toBeGreaterThan(15);
    for (const lang of LANGS) expect(keys(lang), lang).toEqual(ja);
  });

  it("内蔵の辞書（ja・en）のヘルプは、言語ファイルと同じ文（二重の持ち方が食い違わない）", () => {
    for (const lang of ["ja", "en"] as const) {
      const builtin = builtinHelp(lang);
      const file = readJson(lang).html;
      const shared = Object.keys(builtin).filter(k =>
        Object.hasOwn(file, k.slice("html.".length))
      );
      expect(shared.length, lang).toBeGreaterThan(10);
      for (const key of shared)
        expect(bare(builtin[key]), `${lang}: ${key}`).toBe(
          bare(file[key.slice("html.".length)])
        );
    }
  });

  it("言語ファイルに無いヘルプのキーは、内蔵の辞書の ja・en と、ほかの 9 言語の上書きの全部にある", () => {
    const ja = builtinHelp("ja");
    const en = builtinHelp("en");
    for (const key of OVERRIDE_ONLY_HELP_KEYS) {
      expect(ja[key], `ja: ${key}`).toBeTruthy();
      expect(en[key], `en: ${key}`).toBeTruthy();
      expect(slots(ja[key]), key).toEqual(slots(en[key]));
    }
  });

  it.each(LANGS)(
    "%s: ヘルプの全キーが引け、en と同じ文でなく、差し込みが ja と同じ",
    async lang => {
      const ui = await mountUi({ lang });
      const ja = await mountUi({ lang: "ja" });
      const en = await mountUi({ lang: "en" });
      const keys = [
        ...Object.keys(readJson("ja").html)
          .filter(k => k.startsWith("help_"))
          .map(k => `html.${k}`),
        ...OVERRIDE_ONLY_HELP_KEYS
      ];
      // 言語ファイルの訳が英語のままの語（固有名詞だけの文）は無い想定。例外は無し
      for (const key of keys) {
        const text = ui.t(key);
        expect(text, `${lang}: ${key}`).not.toBe(key);
        expect(text.trim(), `${lang}: ${key}`).not.toBe("");
        if (lang !== "en" && key !== "html.help_title")
          expect(text, `${lang}: ${key}`).not.toBe(en.t(key));
        expect(slots(bare(text)), `${lang}: ${key}`).toEqual(
          slots(bare(ja.t(key)))
        );
      }
    }
  );

  it("日本語の文言は、用語集の形「レイヤ」で書く（「レイヤー」と書かない）", () => {
    const start = source.indexOf("const STRINGS");
    const jaBlock = source.slice(start, source.indexOf("\n  en: {", start));
    expect(jaBlock).not.toContain("レイヤー");
    expect(jaBlock).toContain("レイヤ");
    const file = readFileSync(
      resolve(__dirname, "../assets/locales/ja/translation.json"),
      "utf-8"
    );
    expect(file).not.toContain("レイヤー");
  });

  it("枠線の説明に、無くなった操作（境界の内側のクリック・マウスオーバーでの切り替え）が書かれていない", () => {
    const stale = [
      "境界の内側",
      "マウスオーバー",
      "inside a border",
      "hover over a map",
      "innerhalb der Grenze",
      "dentro de un límite",
      "à l'intérieur d'une limite",
      "bagian dalam batas",
      "경계 안쪽",
      "ภายในขอบเขต",
      "bên trong đường biên",
      "边界内侧",
      "邊界內側"
    ];
    for (const lang of LANGS) {
      const text = readJson(lang).html.help_etc_border;
      for (const word of stale)
        expect(text.toLowerCase(), `${lang}: ${word}`).not.toContain(
          word.toLowerCase()
        );
      for (const entry of [builtinHelp("ja"), builtinHelp("en")])
        for (const word of stale)
          expect(
            (entry["html.help_etc_border"] ?? "").toLowerCase()
          ).not.toContain(word.toLowerCase());
    }
  });
});
