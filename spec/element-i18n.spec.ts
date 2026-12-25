// @vitest-environment jsdom
// <maplat-ui> の全言語化（src/element/i18n.ts）の単体テスト。@maplat/core/conformance の模擬の層 A の上で、
// 旧 UI の assets/locales/<lng>/translation.json が言語ごとに読まれ、キーの合成が旧 UI と同じになることを確かめる。
import { describe, it, expect, afterEach, vi } from "vitest";
import { readFileSync } from "fs";
import { resolve } from "path";
import {
  defineMockMaplatApp,
  getMockLayerAController
} from "@maplat/core/conformance";
import { MAPLAT_UI_TAG } from "@maplat/core/common";
import { defineMaplatUi, type MaplatUiElement } from "../src/element";

defineMockMaplatApp();
defineMaplatUi();

/** 旧 UI の 11 言語（assets/locales のディレクトリ）。 */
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
];

const SETTING = {
  appName: "Test App",
  lang: "en",
  homePosition: [139.7, 35.7],
  defaultZoom: 14,
  sources: [{ mapID: "osm", label: "OSM", isBasemap: true }],
  pois: []
};

type Ui = MaplatUiElement & HTMLElement;

function shadow(ui: Ui) {
  return ui.shadowRoot!;
}
function part(ui: Ui, name: string) {
  return shadow(ui).querySelector(`[part~="${name}"]`) as HTMLElement;
}

/** 旧 UI の言語ファイルを平らなキー（control.home 等）にする。 */
function locale(lang: string): Record<string, string> {
  const raw = JSON.parse(
    readFileSync(
      resolve(__dirname, `../assets/locales/${lang}/translation.json`),
      "utf-8"
    )
  ) as Record<string, unknown>;
  const out: Record<string, string> = {};
  const walk = (value: unknown, prefix: string) => {
    if (value == null || typeof value !== "object") return;
    for (const [key, child] of Object.entries(
      value as Record<string, unknown>
    )) {
      const path = prefix ? `${prefix}.${key}` : key;
      if (child != null && typeof child === "object") walk(child, path);
      else if (typeof child === "string") out[path] = child;
    }
  };
  walk(raw, "");
  return out;
}

/** <maplat-ui> を作って繋ぐ（子は UI が作る）。 */
async function mountUi(setup?: (ui: Ui) => void): Promise<Ui> {
  const ui = document.createElement(MAPLAT_UI_TAG) as Ui;
  ui.setting = structuredClone(SETTING);
  setup?.(ui);
  document.body.appendChild(ui);
  await ui.ready;
  return ui;
}

afterEach(() => {
  document.body.replaceChildren();
  vi.restoreAllMocks();
});

describe("11 言語の言語ファイル", () => {
  it.each(LANGS)(
    "%s は control.home 等が旧 UI の言語ファイルの訳になる",
    async lang => {
      const ui = await mountUi(u => u.setAttribute("lang", lang));
      const dict = locale(lang);
      expect(ui.currentLang).toBe(lang);
      for (const key of [
        "control.home",
        "control.help",
        "html.share_title",
        "html.help_title",
        "app.copy_toast"
      ])
        expect(ui.t(key), `${lang}: ${key}`).toBe(dict[key]);
    }
  );

  it.each(LANGS)("%s は範囲外の知らせの文が訳になる", async lang => {
    const ui = await mountUi(u => u.setAttribute("lang", lang));
    const dict = locale(lang);
    for (const key of [
      "app.out_of_map",
      "app.out_of_map_area",
      "app.out_of_map_desc"
    ]) {
      expect(ui.t(key), `${lang}: ${key}`).toBe(dict[key]);
      expect(ui.t(key), `${lang}: ${key}`).not.toBe(key);
      expect(ui.t(key).trim(), `${lang}: ${key}`).not.toBe("");
    }
    // 実際に出るトーストもその言語の文
    getMockLayerAController(ui.app!)!.fire("gps_result", { error: "gps_out" });
    expect(part(ui, "toast").textContent, lang).toBe(
      dict["app.out_of_map_desc"]
    );
  });

  it.each(LANGS)("%s は開けないリンクの知らせの文が訳になる", async lang => {
    const ui = await mountUi(u => u.setAttribute("lang", lang));
    const dict = locale(lang);
    const key = "app.cannot_open_link";
    expect(dict[key], `${lang}: ${key}`).toBeTruthy();
    expect(ui.t(key), `${lang}: ${key}`).toBe(dict[key]);
    expect(ui.t(key), `${lang}: ${key}`).not.toBe(key);
    expect(ui.t(key).trim(), `${lang}: ${key}`).not.toBe("");
    if (lang !== "en")
      expect(ui.t(key), `${lang}: ${key}`).not.toBe(locale("en")[key]);
  });

  it("開けないリンクの知らせの日本語は「このリンクは開けません」", async () => {
    const ui = await mountUi(u => u.setAttribute("lang", "ja"));
    expect(ui.t("app.cannot_open_link")).toBe("このリンクは開けません");
  });

  it("代表の訳（言語ファイルの中身そのもの）を返す", async () => {
    const de = await mountUi(u => u.setAttribute("lang", "de"));
    expect(de.t("control.home")).toBe("Zur Startposition");
    expect(de.t("app.copy_toast")).toBe("In die Zwischenablage kopiert");
    const es = await mountUi(u => u.setAttribute("lang", "es"));
    expect(es.t("control.home")).toBe("Volver a la posición inicial");
    // 標準位置へは自動で戻るので、利用者への指示の文にしない
    const zh = await mountUi(u => u.setAttribute("lang", "zh"));
    expect(zh.t("app.out_of_map_area")).toBe(
      "已经超出地图范围以外。将返回地图标准位置。"
    );
    const ko = await mountUi(u => u.setAttribute("lang", "ko"));
    expect(ko.t("control.home")).toBe("홈 위치로 이동");
    const viLang = await mountUi(u => u.setAttribute("lang", "vi"));
    expect(viLang.t("control.home")).toBe("Về vị trí ban đầu");
  });
});

describe("言語の選び方（旧 UI の i18nLoader と同じ）", () => {
  it("zh-hk と zh-hant は zh-TW に寄せる", async () => {
    for (const lang of ["zh-hk", "zh-hant"]) {
      const ui = await mountUi(u => u.setAttribute("lang", lang));
      expect(ui.currentLang).toBe("zh-TW");
      expect(ui.t("control.home")).toBe("回到起始位置");
      expect(ui.t("app.copy_toast")).toBe("已複製到剪貼簿");
    }
  });

  it("無い言語は en に落ちる（言語ファイルの en と内蔵の en）", async () => {
    const ui = await mountUi(u => u.setAttribute("lang", "pt"));
    expect(ui.currentLang).toBe("pt");
    expect(ui.t("control.home")).toBe("Return to Home Position");
    expect(ui.t("app.copy_toast")).toBe("Copied to clipboard");
    // 言語ファイルに無いキーは内蔵の en
    expect(ui.t("control.zoom_in")).toBe("Zoom in");
  });

  it("言語の基底にも落ちる（en-US は en、de-DE は de）", async () => {
    const en = await mountUi(u => u.setAttribute("lang", "en-US"));
    expect(en.t("control.home")).toBe("Return to Home Position");
    const de = await mountUi(u => u.setAttribute("lang", "de-DE"));
    expect(de.t("control.home")).toBe("Zur Startposition");
  });
});

describe("内蔵の辞書と旧 UI の言語ファイルの合成", () => {
  it("言語ファイルにあるキーは、内蔵の辞書と食い違っても言語ファイルが正", async () => {
    const ja = await mountUi(u => u.setAttribute("lang", "ja"));
    // 内蔵の ja は ${plus.png} ${minus.png}。旧 UI の ja は <img src='${plus.png}'> の囲み。
    expect(ja.t("html.help_operation_content")).toContain(
      "<img src='${plus.png}'> <img src='${minus.png}'>ボタン"
    );
    expect(ja.t("html.help_operation_content")).not.toContain(
      "${plus.png} ${minus.png}"
    );
    const en = await mountUi(u => u.setAttribute("lang", "en"));
    expect(en.t("html.help_operation_content")).toContain(
      "<img src='${plus.png}'> <img src='${minus.png}'> buttons"
    );
    // 言語ファイルにしか無いキー（今の画面では使わないもの）も引ける
    expect(ja.t("control.zoom")).toBe("地図ズーム変更");
    expect(ja.t("app.acquiring_gps_desc")).toBe("GPSデータ取得中です。");
  });

  it("内蔵の辞書にしか無いキーは ja・en は内蔵、ほかの 9 言語はその言語の訳", async () => {
    const ja = await mountUi(u => u.setAttribute("lang", "ja"));
    expect(ja.t("control.zoom_in")).toBe("拡大");
    expect(ja.t("control.zoom_out")).toBe("縮小");
    expect(ja.t("slider.base")).toBe("ベースマップ");
    expect(ja.t("html.share_qr")).toBe("QR コード");
    const en = await mountUi(u => u.setAttribute("lang", "en"));
    expect(en.t("control.zoom_in")).toBe("Zoom in");
    expect(en.t("slider.overlay")).toBe("Overlay maps");
    // 使われなくなった地図の切り替えメニューの文言（地図の切り替えをスライダーにしたときに消した。レビュー Minor）は引けない
    for (const key of [
      "control.map_menu",
      "menu.base_maps",
      "menu.overlay_maps"
    ])
      expect(en.t(key), key).toBe(key);
    // 内蔵の辞書にしか無い 9 キー（地図の切り替えスライダーの 4 つを含む）
    const builtinOnly: Record<string, string> = {
      "control.zoom_in": "Zoom in",
      "control.zoom_out": "Zoom out",
      "control.compass_north": "Turn North Up",
      "slider.base": "Base maps",
      "slider.overlay": "Overlay maps",
      "slider.prev": "Previous map",
      "slider.next": "Next map",
      "menu.poi_candidates": "Choose a spot",
      "html.share_qr": "QR code"
    };
    for (const lang of LANGS.filter(l => l !== "ja" && l !== "en")) {
      const ui = await mountUi(u => u.setAttribute("lang", lang));
      for (const [key, english] of Object.entries(builtinOnly))
        expect(ui.t(key), `${lang}: ${key}`).not.toBe(english);
    }
    // 代表（言語ファイルの近いキーの用語に合わせた訳）
    const de = await mountUi(u => u.setAttribute("lang", "de"));
    expect(de.t("control.zoom_in")).toBe("Vergrößern");
    expect(de.t("control.compass_north")).toBe("Norden nach oben drehen");
    expect(de.t("html.share_qr")).toBe("QR-Code");
    expect(de.t("slider.prev")).toBe("Vorherige Karte");
    const fr = await mountUi(u => u.setAttribute("lang", "fr"));
    expect(fr.t("control.zoom_in")).toBe("Zoom avant");
    expect(fr.t("slider.overlay")).toBe("Cartes historiques / superpositions");
    expect(fr.t("html.share_qr")).toBe("Code QR");
    const zhTW = await mountUi(u => u.setAttribute("lang", "zh-TW"));
    expect(zhTW.t("control.zoom_in")).toBe("放大");
    expect(zhTW.t("control.compass_north")).toBe("北方朝上");
    expect(zhTW.t("html.share_qr")).toBe("QR 碼");
  });

  it("旧 UI の <img src='${...}'> の囲みは、ヘルプのアイコンに置き換わる", async () => {
    const ui = await mountUi(u => u.setAttribute("lang", "ja"));
    part(ui, "help").querySelector("button")!.click();
    const body = part(ui, "help-body");
    const text = body.textContent ?? "";
    expect(text).not.toContain("${");
    expect(text).not.toContain("<img");
    expect(body.querySelectorAll(".help-icon").length).toBeGreaterThan(0);
    expect(body.querySelector(".help-key")!.textContent).toBe("+");
  });
});

// 層 B の上書き（<maplat-ui> の画面の作りが旧 UI と違うために意味が変わった文言）。旧 UI の言語ファイルより
// 後に重なる。
describe("層 B の上書き（画面の作りが旧 UI と違う文言）", () => {
  /** 言語 → [旧 UI の言語ファイルのスライダーの説明にだけ出る語, メニューの説明にだけ出る語]。 */
  const SELECTION: Record<string, [string, string]> = {
    ja: ["サムネイル付きのスライダ", "メニュー"],
    en: ["Two sliders with thumbnails", "menu"],
    de: ["Schieberegler mit Thumbnails", "Menü"],
    es: ["controles deslizantes con miniaturas", "menú"],
    fr: ["curseurs avec des vignettes", "menu"],
    id: ["penggeser dengan gambar mini", "menu"],
    ko: ["섬네일이 있는 슬라이더", "메뉴"],
    th: ["แถบเลื่อนพร้อมภาพขนาดย่อ", "เมนู"],
    vi: ["thanh trượt với hình thu nhỏ", "menu"],
    zh: ["缩略图", "菜单"],
    "zh-TW": ["縮圖", "選單"]
  };

  /** 言語 → 枠線の説明から無くなった 2 文（境界の内側のクリック・マウスオーバーでの切り替え。今の画面に無い操作）の目印。 */
  const BORDER: Record<string, [string, string]> = {
    ja: ["境界の内側をクリック", "パソコンではマウスオーバーで地図を選び"],
    en: ["clicking inside a border", "hover over a map to select it"],
    de: ["innerhalb der Grenze", "wählen Sie eine Karte mit der Maus aus"],
    es: ["dentro de un límite", "seleccione un mapa pasando el ratón"],
    fr: [
      "à l'intérieur d'une limite",
      "sélectionnez une carte en la survolant"
    ],
    id: ["bagian dalam batas", "pilih peta dengan mengarahkan mouse"],
    ko: ["경계 안쪽을 클릭", "마우스를 올려 지도를 선택하고"],
    th: ["ภายในขอบเขต", "เลื่อนเมาส์ไปเลือกแผนที่แล้วคลิก"],
    vi: ["bên trong đường biên", "chọn bản đồ bằng cách di chuột"],
    zh: ["边界内侧", "用鼠标移到想看的地图上"],
    "zh-TW": ["邊界內側", "以滑鼠移到想看的地圖上並點擊切換"]
  };

  it("html.help_selection_content は 11 言語とも旧 UI のスライダーの説明（メニューの説明ではない）", async () => {
    expect(Object.keys(SELECTION).sort()).toEqual([...LANGS].sort());
    for (const lang of LANGS) {
      const ui = await mountUi(u => u.setAttribute("lang", lang));
      const text = ui.t("html.help_selection_content");
      expect(text, lang).toContain(SELECTION[lang][0]);
      expect(text, lang).toContain("${overlay.png}");
      expect(text, lang).not.toContain(SELECTION[lang][1]);
    }
  });

  it("html.help_etc_border は 11 言語とも、今の画面（範囲の線とスライダーの枠）の説明で、無い操作を書かない", async () => {
    expect(Object.keys(BORDER).sort()).toEqual([...LANGS].sort());
    for (const lang of LANGS) {
      const ui = await mountUi(u => u.setAttribute("lang", lang));
      const text = ui.t("html.help_etc_border");
      expect(text, lang).toContain("<img src='${border.png}'>");
      expect(text, lang).not.toContain(BORDER[lang][0]);
      expect(text, lang).not.toContain(BORDER[lang][1]);
    }
    // 画面のヘルプにも、その文は出ない（ja）
    const ja = await mountUi(u => {
      u.setAttribute("lang", "ja");
      u.enableBorder = true;
    });
    part(ja, "help").querySelector("button")!.click();
    const body = part(ja, "help-body");
    expect(body.textContent).not.toContain("境界の内側をクリック");
    expect(body.textContent).not.toContain("マウスオーバー");
    expect(body.textContent).toContain("各地図の範囲を");
  });
});

describe("読み込みと描画の順序", () => {
  it("読み込み中に言語を切り替えても、最後の言語で描かれる", async () => {
    const ui = document.createElement(MAPLAT_UI_TAG) as Ui;
    ui.setting = structuredClone(SETTING);
    // 1 回目の読み込み（de）が終わる前に fr へ切り替える
    ui.setAttribute("lang", "de");
    ui.setAttribute("lang", "fr");
    document.body.appendChild(ui);
    await ui.ready;
    expect(ui.t("control.home")).toBe("Revenir à la position d'accueil");
    expect(part(ui, "home").querySelector("button")!.title).toBe(
      "Revenir à la position d'accueil"
    );
  });

  it("ready の時点で言語ファイルを読み終えている", async () => {
    const ui = await mountUi(u => u.setAttribute("lang", "ko"));
    expect(ui.t("control.home")).toBe("홈 위치로 이동");
    expect(part(ui, "home").querySelector("button")!.title).toBe(
      "홈 위치로 이동"
    );
  });
});

// 検索のパネルの文言と、機能が出ているときだけ出るヘルプの行（地図メモ・表記・キャッシュ）は src/element/i18n.ts（内蔵の辞書と層 B の上書き）にだけある。言語ファイルの検査
// （用語集の検査・spec/locales.spec.ts）の対象の外なので、ここで 11 言語の全キーを機械で確かめる。
describe("検索のパネルと機能別のヘルプの行の文言（11 言語の全キー）", () => {
  const source = readFileSync(
    resolve(__dirname, "../src/element/i18n.ts"),
    "utf-8"
  );
  /** 内蔵の辞書（STRINGS）の ja の節から、検索の文言のキーを機械で取る。 */
  const KEYS = (() => {
    const start = source.indexOf("const STRINGS");
    const jaBlock = source.slice(start, source.indexOf("\n  en: {", start));
    return Array.from(jaBlock.matchAll(/^ {4}"([\w.]+)":/gm), m => m[1]).filter(
      key =>
        /^(search\.|route\.|control\.search|html\.help_etc_search|html\.help_etc_memo|html\.help_poi_annotation|html\.help_etc_attr_cache|html\.attr_location)/.test(
          key
        )
    );
  })();
  /**
   * 訳が英語と同じ形になりうるキー（単位・記号だけの文と、「Bus」「Train」のように同じ綴りの語）。
   * 「en と同じ文でない」の検査からだけ除く（引けること・差し込みは確かめる）。
   */
  const SAME_AS_EN_OK = new Set([
    "route.km",
    "route.minutes",
    "route.times",
    "route.leg_bus",
    "route.leg_rail"
  ]);
  /** 差し込み（{{name}}・${name.png}）の並び。 */
  const slots = (text: string) =>
    Array.from(text.matchAll(/\{\{\s*[\w.-]+\s*\}\}|\$\{[\w.]+\}/g), m =>
      m[0].replace(/\s+/g, "")
    ).sort();
  const glossary = JSON.parse(
    readFileSync(
      resolve(__dirname, "../docs/i18n/maplat-glossary.json"),
      "utf-8"
    )
  ) as {
    concepts: Array<{
      id: string;
      locales: Record<string, { acceptedForms: string[] }>;
    }>;
  };
  const forms = (concept: string, lang: string) =>
    glossary.concepts
      .find(c => c.id === concept)!
      .locales[lang].acceptedForms.map(f => f.toLowerCase());

  it("キーを機械で取れている（検索のボタン・欄・一覧・ヘルプ）", () => {
    expect(KEYS.length).toBeGreaterThanOrEqual(77);
    for (const key of [
      // 経路の表示の文言
      "route.open",
      "route.back",
      "route.to",
      "route.show",
      "route.origin",
      "route.origin_gps",
      "route.origin_center",
      "route.gps_waiting",
      "route.gps_unsupported",
      "route.gps_failed",
      "route.gps_deny",
      "route.gps_miss",
      "route.gps_timeout",
      "route.gps_out",
      "route.recenter",
      "route.mode",
      "route.mode_walk",
      "route.mode_transit",
      "route.leg_walk",
      "route.leg_bus",
      "route.leg_rail",
      "route.leg_other",
      "route.searching",
      "route.slow",
      "route.minutes",
      "route.km",
      "route.times",
      "route.options",
      "route.steps",
      "route.none",
      "route.err_failed",
      "route.err_unreachable",
      "route.retry",
      "route.clear",
      "route.outside_note",
      "html.help_etc_search_route",
      "search.attr_more",
      "search.attr_less",
      // 検索・経路の提供元があるときの文言（「場所」向け）と、結果・失敗の文言
      "control.search",
      "search.placeholder",
      "search.searching",
      "search.slow",
      "search.preparing",
      "search.group_address",
      "search.group_landmark",
      "search.group_poi",
      "search.group_other",
      "search.best",
      "search.outside",
      "search.outside_hidden",
      "search.opening_hours",
      "search.phone",
      "search.website",
      "search.service",
      "search.err_unavailable",
      "route.err_unavailable",
      "search.no_marker_results",
      "search.clear_with_route",
      "search.group_memos",
      "search.open_memo",
      "search.err_rate_limited",
      "search.err_daily_limit",
      "search.err_monthly_limit",
      "search.err_unreachable",
      "search.err_failed",
      "search.retry",
      "search.retry_in",
      "html.attr_location",
      "html.help_etc_search",
      "control.search_markers",
      "search.placeholder_markers",
      "search.submit",
      "search.total",
      "search.total_limit",
      "search.no_results",
      "html.help_etc_search_markers",
      "html.help_etc_memo",
      "html.help_poi_annotation",
      "html.help_poi_annotation_list",
      "html.help_etc_attr_cache"
    ])
      expect(KEYS, key).toContain(key);
  });

  it.each(LANGS)(
    "%s: 全キーが引ける・en と同じ文でない・差し込みが保たれる",
    async lang => {
      const ui = await mountUi(u => u.setAttribute("lang", lang));
      const en = await mountUi(u => u.setAttribute("lang", "en"));
      const ja = await mountUi(u => u.setAttribute("lang", "ja"));
      for (const key of KEYS) {
        const text = ui.t(key);
        expect(text, `${lang}: ${key}`).not.toBe(key);
        expect(text.trim(), `${lang}: ${key}`).not.toBe("");
        if (lang !== "en" && !SAME_AS_EN_OK.has(key))
          expect(text, `${lang}: ${key}`).not.toBe(en.t(key));
        expect(slots(text), `${lang}: ${key}`).toEqual(slots(ja.t(key)));
      }
    }
  );

  it.each(LANGS)(
    "%s: マーカー・地図・レイヤーは用語集の語を使う",
    async lang => {
      const ui = await mountUi(u => u.setAttribute("lang", lang));
      const ja = await mountUi(u => u.setAttribute("lang", "ja"));
      const pairs: Array<[string, string]> = [
        ["マーカー", "marker"],
        ["地図", "map"],
        ["レイヤ", "layer"],
        ["帰属表記", "attribution"]
      ];
      for (const key of KEYS) {
        const text = ui.t(key).toLowerCase();
        for (const [word, concept] of pairs) {
          if (!ja.t(key).includes(word)) continue;
          expect(
            forms(concept, lang).some(form => text.includes(form)),
            `${lang}: ${key} (${concept}): ${ui.t(key)}`
          ).toBe(true);
        }
      }
    }
  );

  it("日本語は「ピン」「出典」を使わない", async () => {
    const ja = await mountUi(u => u.setAttribute("lang", "ja"));
    for (const key of KEYS) {
      expect(ja.t(key), key).not.toContain("ピン");
      expect(ja.t(key), key).not.toContain("出典");
    }
  });

  it("件数・語・残りの件数は差し込まれる", async () => {
    const ja = await mountUi(u => u.setAttribute("lang", "ja"));
    expect(ja.t("search.total", { count: 2 })).toBe("2 件");
    expect(ja.t("search.total_limit", { count: 50 })).toBe("50 件以上");
    expect(ja.t("search.no_results", { query: "寺" })).toBe(
      "見つかりませんでした: 寺"
    );
    expect(ja.t("search.more", { count: 3 })).toBe("さらに表示（残り 3 件）");
  });

  it("提供元の名前・待ちの秒数は差し込まれる。名前の無い提供元は「検索サービス」と書く", async () => {
    const ja = await mountUi(u => u.setAttribute("lang", "ja"));
    expect(ja.t("search.err_failed", { name: ja.t("search.service") })).toBe(
      "検索サービスで検索できませんでした"
    );
    expect(ja.t("search.retry_in", { count: 12 })).toBe(
      "あと 12 秒で、もう一度検索できます"
    );
    // 鍵・サイトの失敗は、鍵の話を見る人の画面に出さない
    const en = await mountUi(u => u.setAttribute("lang", "en"));
    expect(en.t("search.err_unavailable")).toBe(
      "Place search is unavailable right now"
    );
  });
});
