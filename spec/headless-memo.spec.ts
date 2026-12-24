// `@maplat/ui/headless` の地図メモ（src/headless/memo.ts）の単体テスト。
// 追加・一覧・編集・削除、保存先への書き込みと読み直し、アプリごとの分離、表示の切り替え、壊れた保存・保存先の失敗、
// 書き出し・読み込み（壊れた JSON を受けない）、通信の口が無いことを確かめる。
import { describe, it, expect } from "vitest";
import { readFileSync } from "fs";
import { resolve } from "path";
import {
  MEMO_BODY_MAX,
  MEMO_EXPORT_FORMAT,
  MEMO_IMPORT_MAX_CHARS,
  MEMO_MAX_COUNT,
  MEMO_TITLE_MAX,
  MemoError,
  cleanMemoBody,
  cleanMemoTitle,
  createMemoStore,
  isMemoError,
  isValidLngLat,
  memoDisplayTitle,
  memoStorageKey,
  normalizeMemo,
  parseMemoJson,
  serializeMemos,
  type MemoStorage
} from "../src/headless";

/** localStorage と同じ形のメモリ上の保存先（外から中身を見られる）。 */
function fakeStorage(initial: Record<string, string> = {}) {
  const data = new Map(Object.entries(initial));
  const storage: MemoStorage & {
    data: Map<string, string>;
    failWrites: boolean;
  } = {
    data,
    failWrites: false,
    getItem: key => data.get(key) ?? null,
    setItem(key, value) {
      if (storage.failWrites) throw new Error("QuotaExceededError");
      data.set(key, value);
    }
  };
  return storage;
}

let seq = 0;
const store = (storage: MemoStorage | null, appKey = "sample") =>
  createMemoStore({
    storage,
    appKey,
    now: () => new Date(Date.UTC(2027, 1, 1, 0, 0, seq++)),
    newId: () => `id${seq++}`
  });

const codeOf = (fn: () => unknown): string | undefined => {
  try {
    fn();
  } catch (error) {
    return isMemoError(error) ? error.code : `other:${String(error)}`;
  }
  return undefined;
};

describe("入力の正規化", () => {
  it("題は改行を空白にして前後を落とし、上限で切る。本文は改行を保つ", () => {
    expect(cleanMemoTitle("  城\n跡  ")).toBe("城 跡");
    expect(cleanMemoTitle("a".repeat(MEMO_TITLE_MAX + 5))).toHaveLength(
      MEMO_TITLE_MAX
    );
    expect(cleanMemoBody(" 一行目\r\n二行目 ")).toBe("一行目\n二行目");
    expect(cleanMemoBody("x".repeat(MEMO_BODY_MAX + 1))).toHaveLength(
      MEMO_BODY_MAX
    );
    expect(cleanMemoTitle(42)).toBe("");
  });

  it("制御文字と双方向の制御文字を落とす（改行・タブは残す）", () => {
    expect(cleanMemoBody("a\u0000b\u202Ec\td\n")).toBe("abc\td");
  });

  it("上限はコードポイントで数え、サロゲートペアを割らない", () => {
    const emoji = "𠮷".repeat(MEMO_TITLE_MAX + 1);
    const cut = cleanMemoTitle(emoji);
    expect(Array.from(cut)).toHaveLength(MEMO_TITLE_MAX);
    expect(cut.endsWith("\uD842")).toBe(false);
  });

  it("経緯度は有限で範囲内のときだけ正しい", () => {
    expect(isValidLngLat([139.7, 35.7])).toBe(true);
    expect(isValidLngLat([181, 0])).toBe(false);
    expect(isValidLngLat([0, -91])).toBe(false);
    expect(isValidLngLat([NaN, 0])).toBe(false);
    expect(isValidLngLat([1])).toBe(false);
    expect(isValidLngLat("1,2")).toBe(false);
  });

  it("normalizeMemo は不正を null にし、知らないキーを捨てる", () => {
    const base = { id: "a1", title: "題", lnglat: [139.7, 35.7] };
    expect(normalizeMemo(base)).toMatchObject({ id: "a1", title: "題" });
    expect(normalizeMemo({ ...base, extra: "x" })).not.toHaveProperty("extra");
    expect(normalizeMemo({ ...base, id: "a b" })).toBeNull();
    expect(normalizeMemo({ ...base, id: "" })).toBeNull();
    expect(normalizeMemo({ ...base, lnglat: [999, 0] })).toBeNull();
    expect(normalizeMemo({ ...base, title: " ", body: "" })).toBeNull();
    expect(normalizeMemo(null)).toBeNull();
    expect(normalizeMemo([])).toBeNull();
    // 位置は小数 7 桁に丸める
    expect(
      normalizeMemo({ ...base, lnglat: [139.123456789, 35.987654321] })!.lnglat
    ).toEqual([139.1234568, 35.9876543]);
  });

  it("一覧の名前は、題が無ければ本文の最初の行", () => {
    expect(memoDisplayTitle({ title: "題", body: "本文" })).toBe("題");
    expect(memoDisplayTitle({ title: "", body: "一行目\n二行目" })).toBe(
      "一行目"
    );
  });
});

describe("追加・一覧・編集・削除", () => {
  it("追加したメモを一覧・取得できる（位置は経緯度で持つ）", () => {
    const s = store(null);
    const memo = s.add({
      title: "  井戸  ",
      body: "古い井戸",
      lnglat: [139.7, 35.7]
    });
    expect(memo).toMatchObject({
      title: "井戸",
      body: "古い井戸",
      lnglat: [139.7, 35.7]
    });
    expect(memo.createdAt).toBe(memo.updatedAt);
    expect(s.list()).toHaveLength(1);
    expect(s.get(memo.id)).toEqual(memo);
  });

  it("題も本文も空なら断る。位置が不正なら断る", () => {
    const s = store(null);
    expect(codeOf(() => s.add({ title: " ", body: "", lnglat: [1, 1] }))).toBe(
      "empty"
    );
    expect(codeOf(() => s.add({ title: "a", lnglat: [200, 1] }))).toBe(
      "position"
    );
    expect(codeOf(() => s.add({ title: "a" }))).toBe("position");
    expect(s.list()).toHaveLength(0);
  });

  it("編集は指定したキーだけを替え、updatedAt を進める（位置は替えない）", () => {
    const s = store(null);
    const memo = s.add({ title: "a", body: "b", lnglat: [10, 20] });
    const next = s.update(memo.id, { body: "c" });
    expect(next).toMatchObject({ title: "a", body: "c", lnglat: [10, 20] });
    expect(next.createdAt).toBe(memo.createdAt);
    expect(next.updatedAt > memo.updatedAt).toBe(true);
    expect(codeOf(() => s.update(memo.id, { title: "", body: "" }))).toBe(
      "empty"
    );
    expect(s.get(memo.id)!.body).toBe("c");
    expect(codeOf(() => s.update("none", { title: "x" }))).toBe("not-found");
  });

  it("削除・全部削除", () => {
    const s = store(null);
    const a = s.add({ title: "a", lnglat: [1, 1] });
    s.add({ title: "b", lnglat: [2, 2] });
    expect(s.remove(a.id).id).toBe(a.id);
    expect(s.list()).toHaveLength(1);
    expect(codeOf(() => s.remove(a.id))).toBe("not-found");
    expect(s.clear()).toBe(1);
    expect(s.list()).toHaveLength(0);
    expect(s.clear()).toBe(0);
  });

  it("件数の上限を超えて足せない", () => {
    const s = store(null);
    for (let i = 0; i < MEMO_MAX_COUNT; i++)
      s.add({ title: `m${i}`, lnglat: [1, 1] });
    expect(codeOf(() => s.add({ title: "over", lnglat: [1, 1] }))).toBe(
      "limit"
    );
  });

  it("返す値を書き換えても、保存庫の中身は変わらない", () => {
    const s = store(null);
    const memo = s.add({ title: "a", lnglat: [1, 2] });
    memo.lnglat[0] = 99;
    s.list()[0].title = "changed";
    expect(s.get(memo.id)).toMatchObject({ title: "a", lnglat: [1, 2] });
  });

  it("変更を購読できる（外すと呼ばれない）", () => {
    const s = store(null);
    let n = 0;
    const off = s.subscribe(() => n++);
    const m = s.add({ title: "a", lnglat: [1, 1] });
    s.update(m.id, { title: "b" });
    s.visible = false;
    s.remove(m.id);
    expect(n).toBe(4);
    off();
    s.add({ title: "c", lnglat: [1, 1] });
    expect(n).toBe(4);
  });
});

describe("保存と読み直し", () => {
  it("書いたメモは、同じ保存先から作り直した保存庫で読める（表示の状態も）", () => {
    const storage = fakeStorage();
    const s = store(storage);
    const m = s.add({ title: "題", body: "本文", lnglat: [139.7, 35.7] });
    s.visible = false;
    expect(s.persistent).toBe(true);

    const again = store(storage);
    expect(again.list()).toEqual([m]);
    expect(again.visible).toBe(false);
    expect(again.recovered).toBe(false);
  });

  it("編集・削除も保存先に反映される", () => {
    const storage = fakeStorage();
    const s = store(storage);
    const a = s.add({ title: "a", lnglat: [1, 1] });
    const b = s.add({ title: "b", lnglat: [2, 2] });
    s.update(a.id, { title: "a2" });
    s.remove(b.id);
    const again = store(storage);
    expect(again.list().map(m => m.title)).toEqual(["a2"]);
  });

  it("アプリ（app-id）ごとに入れ物が分かれる", () => {
    const storage = fakeStorage();
    store(storage, "app-a").add({ title: "A のメモ", lnglat: [1, 1] });
    store(storage, "app-b").add({ title: "B のメモ", lnglat: [2, 2] });
    expect(
      store(storage, "app-a")
        .list()
        .map(m => m.title)
    ).toEqual(["A のメモ"]);
    expect(
      store(storage, "app-b")
        .list()
        .map(m => m.title)
    ).toEqual(["B のメモ"]);
    expect(store(storage, "app-c").list()).toEqual([]);
    expect(storage.data.has(memoStorageKey("app-a"))).toBe(true);
    expect(storage.data.has(memoStorageKey("app-b"))).toBe(true);
  });

  it("reload でほかのタブが書いたものを取り込み、購読者に知らせる", () => {
    const storage = fakeStorage();
    const a = store(storage);
    const b = store(storage);
    let n = 0;
    b.subscribe(() => n++);
    a.add({ title: "他タブ", lnglat: [1, 1] });
    expect(b.list()).toHaveLength(0);
    b.reload();
    expect(b.list().map(m => m.title)).toEqual(["他タブ"]);
    expect(n).toBe(1);
  });

  it("壊れた保存の中身は読まずに別の名前へ退避し、空から始める", () => {
    const key = memoStorageKey("sample");
    const storage = fakeStorage({ [key]: "{not json" });
    const s = store(storage);
    expect(s.list()).toEqual([]);
    expect(s.recovered).toBe(true);
    expect(storage.data.get(`${key}:broken`)).toBe("{not json");
    // 次に書いても、退避したものは残る
    s.add({ title: "新", lnglat: [1, 1] });
    expect(storage.data.get(`${key}:broken`)).toBe("{not json");
    expect(store(storage).list()).toHaveLength(1);
  });

  it("知らない新しい版の保存は読まずに退避する", () => {
    const key = memoStorageKey("sample");
    const storage = fakeStorage({
      [key]: JSON.stringify({ version: 99, memos: [] })
    });
    const s = store(storage);
    expect(s.recovered).toBe(true);
    expect(storage.data.get(`${key}:broken`)).toContain('"version":99');
  });

  it("保存の中の不正な 1 件・重複・上限超えは読み飛ばす", () => {
    const key = memoStorageKey("sample");
    const good = { id: "g1", title: "良", lnglat: [1, 2] };
    const storage = fakeStorage({
      [key]: JSON.stringify({
        version: 1,
        visible: true,
        memos: [good, good, { id: "bad", lnglat: [999, 0], title: "x" }, 7]
      })
    });
    const s = store(storage);
    expect(s.list().map(m => m.id)).toEqual(["g1"]);
    expect(s.recovered).toBe(false);
  });

  it("保存先へ書けなくても、メモリの中では動かし、persistent を偽にする", () => {
    const storage = fakeStorage();
    const s = store(storage);
    storage.failWrites = true;
    const m = s.add({ title: "容量いっぱい", lnglat: [1, 1] });
    expect(s.persistent).toBe(false);
    expect(s.get(m.id)).toBeTruthy();
    // 書けるようになれば、次の操作で保存され、persistent が戻る
    storage.failWrites = false;
    s.update(m.id, { title: "復旧" });
    expect(s.persistent).toBe(true);
    expect(
      store(storage)
        .list()
        .map(x => x.title)
    ).toEqual(["復旧"]);
  });

  it("保存先が無い（null）ときは、メモリの中だけで動き、persistent は偽", () => {
    const s = store(null);
    s.add({ title: "メモリだけ", lnglat: [1, 1] });
    expect(s.persistent).toBe(false);
    expect(s.list()).toHaveLength(1);
  });

  it("読み出しが投げる保存先でも、保存庫を作れる", () => {
    const broken: MemoStorage = {
      getItem() {
        throw new Error("SecurityError");
      },
      setItem() {
        throw new Error("SecurityError");
      }
    };
    const s = store(broken);
    expect(s.list()).toEqual([]);
    expect(s.persistent).toBe(false);
    s.add({ title: "a", lnglat: [1, 1] });
    expect(s.list()).toHaveLength(1);
  });
});

describe("書き出し・読み込み", () => {
  const sample = () => {
    const s = store(null);
    s.add({ title: "一", body: "本文\n二行", lnglat: [139.7, 35.7] });
    s.add({ title: "二", lnglat: [135.5, 34.7] });
    return s;
  };

  it("書き出した JSON は、読み込むと同じメモに戻る", () => {
    const s = sample();
    const json = s.exportJson();
    const parsed = parseMemoJson(json);
    expect(parsed.skipped).toBe(0);
    expect(parsed.memos).toEqual(s.list());
    const root = JSON.parse(json);
    expect(root).toMatchObject({ format: MEMO_EXPORT_FORMAT, version: 1 });
    expect(serializeMemos(s.list())).toBe(json);
  });

  it("別の保存庫（別の端末）へ取り込める。同じ id は取り込む側が勝つ", () => {
    const parsed = parseMemoJson(sample().exportJson());
    const other = store(fakeStorage(), "other");
    other.importMemos({
      memos: [{ ...parsed.memos[0], title: "古い題" }],
      skipped: 0
    });
    expect(other.importMemos(parsed)).toBe(2);
    expect(other.list().map(m => m.title)).toEqual(["一", "二"]);
  });

  it("replace は今のメモをすべて置き換える", () => {
    const s = store(null);
    s.add({ title: "今", lnglat: [1, 1] });
    s.importMemos(parseMemoJson(sample().exportJson()), "replace");
    expect(s.list().map(m => m.title)).toEqual(["一", "二"]);
  });

  it("壊れた JSON・知らない形・版違いは断り、何も取り込まない", () => {
    const s = store(null);
    s.add({ title: "残る", lnglat: [1, 1] });
    const bad = [
      "{",
      "",
      "null",
      "[]",
      "42",
      JSON.stringify({ format: "other", version: 1, memos: [] }),
      JSON.stringify({ format: MEMO_EXPORT_FORMAT, version: 2, memos: [] }),
      JSON.stringify({ format: MEMO_EXPORT_FORMAT, version: 1 }),
      JSON.stringify({ format: MEMO_EXPORT_FORMAT, version: 1, memos: {} })
    ];
    for (const text of bad)
      expect(
        codeOf(() => parseMemoJson(text)),
        text
      ).toBe("format");
    expect(s.list().map(m => m.title)).toEqual(["残る"]);
  });

  it("大きすぎる JSON・上限を超える件数は断る", () => {
    expect(
      codeOf(() => parseMemoJson(" ".repeat(MEMO_IMPORT_MAX_CHARS + 1)))
    ).toBe("too-large");
    const memos = Array.from({ length: MEMO_MAX_COUNT + 1 }, (_, i) => ({
      id: `m${i}`,
      title: "x",
      lnglat: [1, 1]
    }));
    expect(
      codeOf(() =>
        parseMemoJson(
          JSON.stringify({ format: MEMO_EXPORT_FORMAT, version: 1, memos })
        )
      )
    ).toBe("limit");
  });

  it("不正な 1 件・重複した id は、その件だけ読み飛ばして数える", () => {
    const text = JSON.stringify({
      format: MEMO_EXPORT_FORMAT,
      version: 1,
      memos: [
        { id: "a", title: "良い", lnglat: [1, 2] },
        { id: "a", title: "重複", lnglat: [3, 4] },
        { id: "b", title: "位置が不正", lnglat: [1000, 2] },
        { id: "c", title: "", body: "", lnglat: [1, 2] },
        "文字列",
        { id: "d", body: "本文だけ", lnglat: [5, 6], script: "<script>" }
      ]
    });
    const parsed = parseMemoJson(text);
    expect(parsed.memos.map(m => m.id)).toEqual(["a", "d"]);
    expect(parsed.memos[0].title).toBe("良い");
    expect(parsed.memos[1]).not.toHaveProperty("script");
    expect(parsed.skipped).toBe(4);
  });

  it("取り込みで上限を超えるなら、何も変えずに断る", () => {
    const s = store(null);
    for (let i = 0; i < MEMO_MAX_COUNT; i++)
      s.add({ title: `m${i}`, lnglat: [1, 1] });
    const parsed = parseMemoJson(sample().exportJson());
    expect(codeOf(() => s.importMemos(parsed))).toBe("limit");
    expect(s.list()).toHaveLength(MEMO_MAX_COUNT);
  });

  it("MemoError は code を持つ", () => {
    const error = new MemoError("empty");
    expect(isMemoError(error)).toBe(true);
    expect(error.code).toBe("empty");
    expect(isMemoError(new Error("x"))).toBe(false);
  });
});

describe("レビューの直し（保存・読み込みの堅さ）", () => {
  it("reload: 保存できていないメモ（容量超過でメモリにだけある分）を消さない", () => {
    const storage = fakeStorage();
    const s = store(storage);
    s.add({ title: "保存済み", lnglat: [1, 1] });
    storage.failWrites = true;
    s.add({ title: "メモリだけ", lnglat: [2, 2] });
    expect(s.persistent).toBe(false);
    s.reload();
    expect(s.list().map(m => m.title)).toEqual(["保存済み", "メモリだけ"]);
    // 書けるようになれば、読み直しのときに保存へ戻る
    storage.failWrites = false;
    s.reload();
    expect(s.persistent).toBe(true);
    expect(store(storage).list()).toHaveLength(2);
  });

  it("reload: getItem が投げても今の中身を残す", () => {
    const storage = fakeStorage();
    const s = store(storage);
    s.add({ title: "残る", lnglat: [1, 1] });
    storage.getItem = () => {
      throw new Error("denied");
    };
    s.reload();
    expect(s.list().map(m => m.title)).toEqual(["残る"]);
    expect(s.persistent).toBe(false);
  });

  it("importMemos は渡された結果も確かめ直す（不正な件・重複・形の違うものを通さない）", () => {
    const s = store(null);
    const bad = {
      memos: [
        { id: "ok1", title: "良", body: "", lnglat: [1, 2] },
        { id: "ok1", title: "重複", body: "", lnglat: [3, 4] },
        { id: "bad id!", title: "x", body: "", lnglat: [1, 2] },
        { id: "far", title: "x", body: "", lnglat: [999, 0] },
        { id: "empty", title: "", body: "", lnglat: [1, 2] }
      ],
      skipped: 0
    } as unknown as Parameters<typeof s.importMemos>[0];
    expect(s.importMemos(bad)).toBe(1);
    expect(s.list().map(m => m.id)).toEqual(["ok1"]);
    expect(s.list()[0].title).toBe("良");
    expect(
      codeOf(() =>
        s.importMemos({} as unknown as Parameters<typeof s.importMemos>[0])
      )
    ).toBe("format");
  });

  it("保存の中身が上限を超えていても黙って切らない。version は正の整数だけ受ける", () => {
    const key = memoStorageKey("sample");
    const many = Array.from({ length: MEMO_MAX_COUNT + 3 }, (_, i) => ({
      id: `n${i}`,
      title: `t${i}`,
      lnglat: [1, 1]
    }));
    const s = store(
      fakeStorage({
        [key]: JSON.stringify({ version: 1, visible: true, memos: many })
      })
    );
    expect(s.list()).toHaveLength(MEMO_MAX_COUNT + 3);
    expect(codeOf(() => s.add({ title: "x", lnglat: [1, 1] }))).toBe("limit");
    for (const version of [0, -1, 0.5]) {
      const t = store(
        fakeStorage({
          [key]: JSON.stringify({ version, memos: many })
        })
      );
      expect(t.recovered).toBe(true);
      expect(t.list()).toHaveLength(0);
    }
  });

  it("自分で書き出した最大のファイルは、読み込みの上限に収まり、読み戻せる", () => {
    const s = store(null);
    // 題と本文を上限いっぱいにし、JSON で 2 文字に展開される文字（"・\\・絵文字）だけで埋める
    const body = '"'.repeat(MEMO_BODY_MAX);
    const title = "😀".repeat(MEMO_TITLE_MAX);
    for (let i = 0; i < MEMO_MAX_COUNT; i++)
      s.add({ title, body, lnglat: [-179.1234567, -89.1234567] });
    const text = s.exportJson();
    expect(text.length).toBeLessThanOrEqual(MEMO_IMPORT_MAX_CHARS);
    expect(parseMemoJson(text).memos).toHaveLength(MEMO_MAX_COUNT);
  });

  it("対にならないサロゲートは落とす（JSON が他の道具で壊れない）", () => {
    expect(cleanMemoBody("a\uD800b\uDC00c😀")).toBe("abc😀");
    expect(cleanMemoTitle("\uDBFF")).toBe("");
  });
});

describe("外へ出さない", () => {
  it("headless のメモのソースに、通信・読み込みの API を書かない", () => {
    const src = readFileSync(
      resolve(__dirname, "../src/headless/memo.ts"),
      "utf-8"
    )
      .replace(/\/\*[\s\S]*?\*\//g, "")
      .replace(/^\s*\/\/.*$/gm, "");
    for (const forbidden of [
      "fetch(",
      "XMLHttpRequest",
      "WebSocket",
      "sendBeacon",
      "EventSource",
      "importScripts",
      "import("
    ])
      expect(src, forbidden).not.toContain(forbidden);
    // 外部の import は 1 つも無い
    expect(src).not.toMatch(/^\s*import\s/m);
  });
});
