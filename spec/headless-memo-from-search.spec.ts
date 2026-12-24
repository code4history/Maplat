// `@maplat/ui/headless` の、検索結果の地図メモへの取り込み（src/headless/memo-from-search.ts）の単体テスト。
// 題・本文・位置の作り方、出典の末尾への付け方と本文の上限、同じ結果の重複、上限、通信の口が無いことを確かめる。
import { describe, it, expect } from "vitest";
import { readFileSync } from "fs";
import { resolve } from "path";
import {
  MEMO_BODY_MAX,
  MEMO_MAX_COUNT,
  addPlaceToMemo,
  attributionText,
  createMemoStore,
  isMemoError,
  memoInputFromPlace,
  type PlaceMemoSeed
} from "../src/headless";

const store = () => createMemoStore({ storage: null, appKey: "t" });

const seed = (extra: Partial<PlaceMemoSeed> = {}): PlaceMemoSeed => ({
  name: "見本ベーカリー",
  detail: "見本市城町 1-2",
  groupLabel: "店舗",
  lnglat: [139.5352, 36.2462],
  attributions: ['© <a href="https://example.test/">見本の地図データ</a>'],
  ...extra
});

const codeOf = (fn: () => unknown) => {
  try {
    fn();
  } catch (error) {
    return isMemoError(error) ? error.code : `other:${String(error)}`;
  }
  return undefined;
};

describe("memoInputFromPlace", () => {
  it("題は名前・本文は補足と種類と出典・位置は経緯度", () => {
    expect(memoInputFromPlace(seed(), { sourceLabel: "出典:" })).toEqual({
      title: "見本ベーカリー",
      body: "見本市城町 1-2\n店舗\n\n出典: © 見本の地図データ (https://example.test/)",
      lnglat: [139.5352, 36.2462]
    });
  });

  it("名前が空なら題は補足で代え、本文に同じ補足を重ねない。帰属表記の HTML はタグを落とす", () => {
    const input = memoInputFromPlace(
      seed({ name: "  ", groupLabel: undefined, attributions: ["<b>x</b>"] })
    );
    expect(input.title).toBe("見本市城町 1-2");
    expect(input.body).toBe("Source: x");
  });

  it("同じ出典は 1 つにし、説明の側を削って出典を残す", () => {
    const input = memoInputFromPlace(
      seed({
        detail: "あ".repeat(MEMO_BODY_MAX * 2),
        attributions: ["© A", "© A", "© B"]
      }),
      { sourceLabel: "出典:" }
    );
    expect(Array.from(input.body).length).toBeLessThanOrEqual(MEMO_BODY_MAX);
    expect(input.body.endsWith("出典: © A\n出典: © B")).toBe(true);
  });

  it("位置が経緯度でなければ position", () => {
    expect(codeOf(() => memoInputFromPlace(seed({ lnglat: [200, 0] })))).toBe(
      "position"
    );
  });
});

describe("addPlaceToMemo", () => {
  it("足すと、メモに入る（一覧に 1 件・位置と題つき）", () => {
    const s = store();
    const result = addPlaceToMemo(s, seed());
    expect(result.status).toBe("added");
    expect(s.list()).toHaveLength(1);
    expect(s.list()[0].title).toBe("見本ベーカリー");
    expect(s.list()[0].lnglat).toEqual([139.5352, 36.2462]);
  });

  it("位置と題が同じ結果は 2 回足さず、今あるメモを返す。題か位置が違えば別のメモ", () => {
    const s = store();
    const first = addPlaceToMemo(s, seed());
    const again = addPlaceToMemo(s, seed({ detail: "別の補足" }));
    expect(again.status).toBe("duplicate");
    expect(again.memo.id).toBe(first.memo.id);
    expect(s.list()).toHaveLength(1);
    expect(addPlaceToMemo(s, seed({ name: "別の店" })).status).toBe("added");
    expect(addPlaceToMemo(s, seed({ lnglat: [139.54, 36.2462] })).status).toBe(
      "added"
    );
    expect(s.list()).toHaveLength(3);
  });

  it("利用者が題を直したメモは、同じ結果を足し直せる（題が違うため）", () => {
    const s = store();
    const first = addPlaceToMemo(s, seed());
    s.update(first.memo.id, { title: "お気に入り" });
    expect(addPlaceToMemo(s, seed()).status).toBe("added");
  });

  it("上限なら limit。上限でも、同じ結果は重複として返す", () => {
    const s = store();
    for (let i = 0; i < MEMO_MAX_COUNT; i++)
      s.add({ title: `m${i}`, lnglat: [139, 35] });
    expect(codeOf(() => addPlaceToMemo(s, seed()))).toBe("limit");
    expect(s.list()).toHaveLength(MEMO_MAX_COUNT);
    const full = store();
    addPlaceToMemo(full, seed());
    for (let i = 1; i < MEMO_MAX_COUNT; i++)
      full.add({ title: `m${i}`, lnglat: [139, 35] });
    expect(addPlaceToMemo(full, seed()).status).toBe("duplicate");
  });

  it("通信の口を持たない", () => {
    const src = readFileSync(
      resolve(__dirname, "../src/headless/memo-from-search.ts"),
      "utf-8"
    )
      .replace(/\/\*[\s\S]*?\*\//g, "")
      .replace(/^\s*\/\/.*$/gm, "");
    expect(src).not.toMatch(/\bfetch\b|XMLHttpRequest|WebSocket|sendBeacon/);
  });
});

describe("帰属表記の文字（実体参照・ロゴだけのリンク・URL）", () => {
  const body = (attribution: string) =>
    memoInputFromPlace(seed({ attributions: [attribution] }), {
      sourceLabel: "S:"
    }).body;

  it("名前つき・10 進・16 進の実体参照を文字に戻す", () => {
    expect(body("&copy; A &#169; B &#xa9; C &reg; D &amp; E &mdash; F")).toBe(
      "見本市城町 1-2\n店舗\n\nS: © A © B © C ® D & E — F"
    );
    expect(attributionText("a&nbsp;b&amp;lt;")).toBe("a b&lt;");
  });

  it("ロゴだけのリンクは alt → title → href の順で文字に代え、URL を残す", () => {
    expect(
      attributionText(
        '<a href="https://x.test/a"><img src="l.png" alt="Logo X"></a>'
      )
    ).toBe("Logo X (https://x.test/a)");
    expect(
      attributionText(
        '<a href="https://x.test/a" title="T"><img src="l.png"></a>'
      )
    ).toBe("T (https://x.test/a)");
    expect(
      attributionText('<a href="https://x.test/a"><img src="l.png"></a>')
    ).toBe("https://x.test/a");
  });

  it("文字のあるリンクは「文字 (URL)」にし、同じ URL が文字にあれば重ねない", () => {
    expect(attributionText('© <a href="https://x.test/">X</a>')).toBe(
      "© X (https://x.test/)"
    );
    expect(
      attributionText('<a href="https://x.test/">https://x.test/</a>')
    ).toBe("https://x.test/");
  });

  it("http(s) 以外の href は残さない", () => {
    expect(attributionText('<a href="javascript:alert(1)">X</a>')).toBe("X");
    expect(
      attributionText('<a href="javascript:alert(1)"><img alt=""></a>')
    ).toBe("");
  });

  it("閉じていないタグ・script・style は落とす", () => {
    expect(attributionText("© X <b")).toBe("© X");
    expect(attributionText("© X <script>alert(1)")).toBe("© X");
    expect(
      attributionText('© <style>a{}</style>X <a href="https://x.test/">Y')
    ).toBe("© X Y (https://x.test/)");
  });
});

describe("出典が多いとき・提供元の名前のタグ・重複の境目", () => {
  it("出典だけで上限を超えるときは、出典を切らずに「ほか N 件」に畳む", () => {
    const sources = Array.from(
      { length: 40 },
      (_, i) => `© ${i} ${"あ".repeat(100)}`
    );
    const input = memoInputFromPlace(seed({ attributions: sources }), {
      sourceLabel: "S:",
      moreLabel: n => `ほか ${n} 件`
    });
    expect(Array.from(input.body).length).toBeLessThanOrEqual(MEMO_BODY_MAX);
    const lines = input.body.split("\n").filter(l => l.startsWith("S:"));
    expect(lines.at(-1)).toMatch(/^S: ほか \d+ 件$/);
    for (const line of lines.slice(0, -1)) expect(line).toMatch(/あ{100}$/);
    const kept = lines.length - 1;
    expect(lines.at(-1)).toBe(`S: ほか ${40 - kept} 件`);
    expect(kept).toBeGreaterThan(0);
  });

  it("名前・補足のタグも落として題・本文に入れる", () => {
    const input = memoInputFromPlace(
      seed({
        name: "<b>見本</b> &amp; 店",
        detail: "<i>城町</i>",
        attributions: []
      })
    );
    expect(input.title).toBe("見本 & 店");
    expect(input.body).toBe("城町\n店舗");
  });

  it("小数 7 桁の境目: 8 桁目だけ違えば重複、7 桁目が違えば別", () => {
    const s = store();
    addPlaceToMemo(s, seed({ lnglat: [139.5352, 36.2462] }));
    expect(
      addPlaceToMemo(s, seed({ lnglat: [139.535200004, 36.2462] })).status
    ).toBe("duplicate");
    expect(
      addPlaceToMemo(s, seed({ lnglat: [139.5352001, 36.2462] })).status
    ).toBe("added");
  });

  it("題が空でも、位置と本文が同じなら重複", () => {
    const s = store();
    const empty = seed({ name: "", detail: "", groupLabel: "店舗" });
    expect(addPlaceToMemo(s, empty).status).toBe("added");
    expect(addPlaceToMemo(s, empty).status).toBe("duplicate");
    expect(addPlaceToMemo(s, { ...empty, groupLabel: "駅" }).status).toBe(
      "added"
    );
  });
});
