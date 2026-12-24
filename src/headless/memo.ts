// 地図メモ（利用者が地図の上に自分で置く、題・本文・位置のメモ）の保存と書き出し・読み込み。
// `@maplat/ui/headless` から公開する。UI なしで、メモの追加・一覧・編集・削除ができる。
//
// 位置は経緯度（[経度, 緯度]）で持つ。古地図でも現代の地図でも、地図の側が経緯度から今の地図の座標へ
// 変換して描くので、地図を切り替えても同じ場所に出る。
// 保存先は、渡された `MemoStorage`（localStorage と同じ形）だけ。端末の外へは何も送らない
// （このファイルに通信・読み込みの API を書かないことを、spec/headless-memo.spec.ts がソースの文字列で確かめる）。
// 保存の入れ物はアプリ（app-id）ごとに分ける。1 つの入れ物に版（version）を持ち、将来の形の変更に備える。
//
// 後から、検索結果の取り込み（`source`）と、表記レイヤーのような別の種類（`kind`）を足せるよう、
// 1 件のメモは未知のキーを読み飛ばして必要なキーだけを取る（書くときは知っているキーだけを書く）。
// import は無い（headless の依存の規則）。

/** 題の上限（文字数。UTF-16 の単位ではなくコードポイントで数える）。 */
export const MEMO_TITLE_MAX = 100;
/** 本文の上限（文字数）。 */
export const MEMO_BODY_MAX = 2000;
/** 1 つのアプリに置けるメモの数の上限。 */
export const MEMO_MAX_COUNT = 500;
/**
 * 書き出し・読み込みの JSON の大きさの上限（文字数）。自分で書き出した最大のファイル
 * （MEMO_MAX_COUNT 件・題と本文が上限いっぱいで、すべての文字が 2 文字ぶんに展開されるもの。整形つき）が
 * 収まる大きさにしてある（spec/headless-memo.spec.ts で確かめる）。
 */
export const MEMO_IMPORT_MAX_CHARS = 2_500_000;
/** 書き出しの JSON の形の名前と版。 */
export const MEMO_EXPORT_FORMAT = "maplat-memos";
export const MEMO_FORMAT_VERSION = 1;

/** 1 つの地図メモ。 */
export interface MapMemo {
  /** メモの id（このアプリの中で一意）。 */
  id: string;
  /** 題（空でもよい。空のとき、表示側は本文の先頭などで代える）。 */
  title: string;
  /** 本文（改行を含む文字だけ。HTML としては扱わない）。 */
  body: string;
  /** 位置（[経度, 緯度]）。 */
  lnglat: [number, number];
  /** 作った時刻（ISO 8601・UTC）。 */
  createdAt: string;
  /** 最後に直した時刻（ISO 8601・UTC）。 */
  updatedAt: string;
}

/** メモを足す・直すときの入力（id と時刻は付けない・今ある値は直すキーだけ渡す）。 */
export interface MemoInput {
  title?: string;
  body?: string;
  lnglat?: [number, number];
}

/** localStorage と同じ形の保存先（これだけを使う）。 */
export interface MemoStorage {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

/** 書き出しの JSON の形。 */
export interface MemoExport {
  format: typeof MEMO_EXPORT_FORMAT;
  version: number;
  memos: MapMemo[];
}

export type MemoErrorCode =
  | "empty" // 題も本文も空
  | "position" // 位置が経緯度として正しくない
  | "limit" // 件数の上限
  | "not-found" // 直す・消す相手が無い
  | "format" // 読み込みの JSON が壊れている・知らない形
  | "too-large"; // 読み込みの JSON が大きすぎる

/** メモの操作の失敗（`code` で見分ける）。 */
export class MemoError extends Error {
  readonly code: MemoErrorCode;
  constructor(code: MemoErrorCode, message?: string) {
    super(message ?? code);
    this.name = "MemoError";
    this.code = code;
  }
}

export function isMemoError(error: unknown): error is MemoError {
  return error instanceof MemoError;
}

const isFiniteNumber = (value: unknown): value is number =>
  typeof value === "number" && Number.isFinite(value);

/** 経緯度として正しいか（経度 -180〜180・緯度 -90〜90）。 */
export function isValidLngLat(value: unknown): value is [number, number] {
  return (
    Array.isArray(value) &&
    value.length === 2 &&
    isFiniteNumber(value[0]) &&
    isFiniteNumber(value[1]) &&
    value[0] >= -180 &&
    value[0] <= 180 &&
    value[1] >= -90 &&
    value[1] <= 90
  );
}

/** 小数 7 桁（約 1 cm）に丸める。 */
function roundLngLat(value: [number, number]): [number, number] {
  const round = (n: number) => Math.round(n * 1e7) / 1e7;
  return [round(value[0]), round(value[1])];
}

/** コードポイントで数えて切り詰める（サロゲートペアを割らない）。 */
function clip(text: string, max: number): string {
  const chars = Array.from(text);
  return chars.length <= max ? text : chars.slice(0, max).join("");
}

// 制御文字（改行・タブ以外）と、書式を乱す文字（双方向の制御）を落とす
const CONTROL =
  // eslint-disable-next-line no-control-regex
  /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F\u202A-\u202E\u2066-\u2069]/g;

// 対にならないサロゲート（JSON に書くと 6 文字に展開され、他の道具でも読めなくなる）
const LONE_SURROGATE =
  /[\uD800-\uDBFF](?![\uDC00-\uDFFF])|(?<![\uD800-\uDBFF])[\uDC00-\uDFFF]/g;

/** 題の正規化（改行は空白 1 つにし、前後の空白を落とす・上限で切る）。 */
export function cleanMemoTitle(value: unknown): string {
  if (typeof value !== "string") return "";
  return clip(
    value
      .replace(/\r\n?|\n/g, " ")
      .replace(CONTROL, "")
      .replace(LONE_SURROGATE, "")
      .trim(),
    MEMO_TITLE_MAX
  );
}

/** 本文の正規化（改行は \n にそろえ、前後の空白を落とす・上限で切る）。 */
export function cleanMemoBody(value: unknown): string {
  if (typeof value !== "string") return "";
  return clip(
    value
      .replace(/\r\n?/g, "\n")
      .replace(CONTROL, "")
      .replace(LONE_SURROGATE, "")
      .trim(),
    MEMO_BODY_MAX
  );
}

const ISO_TIME = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d{1,3})?Z$/;

function cleanTime(value: unknown, fallback: string): string {
  return typeof value === "string" &&
    ISO_TIME.test(value) &&
    !Number.isNaN(Date.parse(value))
    ? value
    : fallback;
}

/** メモの id として使える形か（英数字と - _ . のみ・64 文字まで）。 */
function isValidId(value: unknown): value is string {
  return typeof value === "string" && /^[A-Za-z0-9._-]{1,64}$/.test(value);
}

/**
 * 外から来た 1 件（読み込みの JSON・保存先の中身）を、メモにする。使えなければ null。
 * 知らないキーは読み飛ばし、題・本文・位置・時刻・id を確かめて正規化する。
 */
export function normalizeMemo(
  raw: unknown,
  now: string = new Date().toISOString()
): MapMemo | null {
  if (raw === null || typeof raw !== "object" || Array.isArray(raw))
    return null;
  const item = raw as Record<string, unknown>;
  if (!isValidId(item.id)) return null;
  if (!isValidLngLat(item.lnglat)) return null;
  const title = cleanMemoTitle(item.title);
  const body = cleanMemoBody(item.body);
  if (title === "" && body === "") return null;
  const createdAt = cleanTime(item.createdAt, now);
  return {
    id: item.id,
    title,
    body,
    lnglat: roundLngLat(item.lnglat),
    createdAt,
    updatedAt: cleanTime(item.updatedAt, createdAt)
  };
}

/** メモの一覧を、書き出しの JSON にする（整形つき・知っているキーだけ）。 */
export function serializeMemos(memos: readonly MapMemo[]): string {
  const data: MemoExport = {
    format: MEMO_EXPORT_FORMAT,
    version: MEMO_FORMAT_VERSION,
    memos: memos.map(memo => ({
      id: memo.id,
      title: memo.title,
      body: memo.body,
      lnglat: [memo.lnglat[0], memo.lnglat[1]],
      createdAt: memo.createdAt,
      updatedAt: memo.updatedAt
    }))
  };
  return JSON.stringify(data, null, 2);
}

/** 読み込みの結果。使えなかった件は数だけ返す。 */
export interface ParsedMemos {
  memos: MapMemo[];
  /** 形が正しくなくて読み飛ばした件数。 */
  skipped: number;
}

/**
 * 書き出しの JSON を読む。壊れた JSON・知らない形・大きすぎるものは `MemoError`（"format"・"too-large"）で断る。
 * 1 件ずつの不正（位置が経緯度でない・題も本文も空・id が使えない）は、その件だけ読み飛ばす。
 * 同じ id が重なったら最初の 1 件だけ取る。上限（MEMO_MAX_COUNT）を超える件は断る（黙って切らない）。
 */
export function parseMemoJson(
  text: string,
  now: string = new Date().toISOString()
): ParsedMemos {
  if (typeof text !== "string") throw new MemoError("format");
  if (text.length > MEMO_IMPORT_MAX_CHARS) throw new MemoError("too-large");
  let data: unknown;
  try {
    data = JSON.parse(text);
  } catch {
    throw new MemoError("format");
  }
  if (data === null || typeof data !== "object" || Array.isArray(data))
    throw new MemoError("format");
  const root = data as Record<string, unknown>;
  if (root.format !== MEMO_EXPORT_FORMAT) throw new MemoError("format");
  if (
    !isFiniteNumber(root.version) ||
    !Number.isInteger(root.version) ||
    root.version < 1 ||
    root.version > MEMO_FORMAT_VERSION
  )
    throw new MemoError("format");
  if (!Array.isArray(root.memos)) throw new MemoError("format");
  if (root.memos.length > MEMO_MAX_COUNT) throw new MemoError("limit");
  const seen = new Set<string>();
  const memos: MapMemo[] = [];
  let skipped = 0;
  for (const raw of root.memos) {
    const memo = normalizeMemo(raw, now);
    if (!memo || seen.has(memo.id)) {
      skipped++;
      continue;
    }
    seen.add(memo.id);
    memos.push(memo);
  }
  return { memos, skipped };
}

/** 保存先の入れ物の名前（アプリごと）。 */
export function memoStorageKey(appKey: string): string {
  return `maplat-memo:v${MEMO_FORMAT_VERSION}:${appKey}`;
}

/** 保存の入れ物の中身。 */
interface Saved {
  version: number;
  visible: boolean;
  memos: MapMemo[];
}

export interface MemoStoreOptions {
  /** 保存先（localStorage と同じ形）。無ければ、メモリの中だけ（保存されない）。 */
  storage?: MemoStorage | null;
  /** アプリの識別（app-id。同じ保存先でも、アプリが違えばメモは混ざらない）。 */
  appKey: string;
  /** 今の時刻（試験用）。 */
  now?: () => Date;
  /** 新しい id を作る（試験用）。 */
  newId?: () => string;
}

/** 取り込みの方法: merge は同じ id を取り込む側で上書き・replace は今のメモをすべて置き換える。 */
export type MemoImportMode = "merge" | "replace";

/** メモの保存庫。 */
export interface MemoStore {
  /** 保存先に書けているか（偽なら、この画面を閉じると消える）。 */
  readonly persistent: boolean;
  /** 保存先の中身を読めなかった（壊れていた）か。壊れていた中身は別の名前で残してある。 */
  readonly recovered: boolean;
  /** 地図に出すか（表示の切り替え。メモの中身とは別に保存する）。 */
  visible: boolean;
  list(): MapMemo[];
  get(id: string): MapMemo | undefined;
  add(input: MemoInput): MapMemo;
  update(id: string, patch: MemoInput): MapMemo;
  remove(id: string): MapMemo;
  /** すべて消す。消した件数を返す。 */
  clear(): number;
  /** 書き出しの JSON。 */
  exportJson(): string;
  /** 読み込み済みの結果（parseMemoJson の戻り値）を取り込む。取り込んだ件数を返す。 */
  importMemos(parsed: ParsedMemos, mode?: MemoImportMode): number;
  /** 保存先から読み直す（ほかのタブが書いたものを取り込む）。 */
  reload(): void;
  /** 変わったら呼ぶ。外すための関数を返す。 */
  subscribe(listener: () => void): () => void;
}

function defaultNewId(): string {
  const random = Math.floor(Math.random() * 0x7fffffff)
    .toString(36)
    .padStart(6, "0");
  return `m${Date.now().toString(36)}${random}`;
}

/**
 * メモの保存庫を作る。読み書きは同期。保存先が使えない・いっぱいのときは、メモリの中では動かしたまま
 * `persistent` を偽にして、追加・編集・削除は `MemoError("storage")` を投げずに続ける
 * （利用者の入力を捨てない。呼び出し側は `persistent` を見て知らせる）。
 */
export function createMemoStore(options: MemoStoreOptions): MemoStore {
  const storage = options.storage ?? null;
  const key = memoStorageKey(options.appKey);
  const now = options.now ?? (() => new Date());
  const newId = options.newId ?? defaultNewId;
  const listeners = new Set<() => void>();
  let memos: MapMemo[] = [];
  let visible = true;
  let persistent = storage !== null;
  let recovered = false;

  const stamp = () => now().toISOString();

  /** 保存先から読む。壊れていたら、別の名前に退避して空から始める。 */
  const load = (keep = false) => {
    // 読み直し（keep）のときは、読めなかった・保存できていない分を消さないよう、今の中身を覚えておく
    const previous = keep ? { memos, visible } : null;
    memos = [];
    visible = true;
    recovered = false;
    if (!storage) return;
    let raw: string | null;
    try {
      raw = storage.getItem(key);
    } catch {
      persistent = false;
      if (previous) {
        memos = previous.memos;
        visible = previous.visible;
      }
      return;
    }
    if (raw === null) return;
    try {
      const data = JSON.parse(raw) as unknown;
      if (data === null || typeof data !== "object" || Array.isArray(data))
        throw new Error("not an object");
      const saved = data as Partial<Saved>;
      if (
        !isFiniteNumber(saved.version) ||
        !Number.isInteger(saved.version) ||
        saved.version < 1 ||
        saved.version > MEMO_FORMAT_VERSION ||
        !Array.isArray(saved.memos)
      )
        throw new Error("unknown shape");
      const seen = new Set<string>();
      for (const item of saved.memos) {
        const memo = normalizeMemo(item, stamp());
        // 上限を超える件も黙って切らない（追加は上限で断る。ほかの端末・版が書いた分を失わない）
        if (memo && !seen.has(memo.id)) {
          seen.add(memo.id);
          memos.push(memo);
        }
      }
      visible = saved.visible !== false;
    } catch {
      // 読めない中身は消さずに別の名前で残し、次に書くときに上書きされないようにする
      recovered = true;
      memos = [];
      visible = true;
      try {
        storage.setItem(`${key}:broken`, raw);
      } catch {
        // 退避できなくても続ける
      }
    }
  };

  const save = () => {
    if (!storage) {
      persistent = false;
      return;
    }
    const data: Saved = { version: MEMO_FORMAT_VERSION, visible, memos };
    try {
      storage.setItem(key, JSON.stringify(data));
      persistent = true;
    } catch {
      persistent = false;
    }
  };

  const changed = () => {
    for (const listener of [...listeners]) listener();
  };

  const find = (id: string) => memos.findIndex(memo => memo.id === id);

  const checkPosition = (value: unknown): [number, number] => {
    if (!isValidLngLat(value)) throw new MemoError("position");
    return roundLngLat(value);
  };

  load();

  return {
    get persistent() {
      return persistent;
    },
    get recovered() {
      return recovered;
    },
    get visible() {
      return visible;
    },
    set visible(flag: boolean) {
      const next = flag !== false;
      if (next === visible) return;
      visible = next;
      save();
      changed();
    },
    list: () => memos.map(memo => ({ ...memo, lnglat: [...memo.lnglat] })),
    get: id => {
      const memo = memos[find(id)];
      return memo ? { ...memo, lnglat: [...memo.lnglat] } : undefined;
    },
    add(input) {
      const title = cleanMemoTitle(input.title);
      const body = cleanMemoBody(input.body);
      if (title === "" && body === "") throw new MemoError("empty");
      const lnglat = checkPosition(input.lnglat);
      if (memos.length >= MEMO_MAX_COUNT) throw new MemoError("limit");
      let id = newId();
      while (!isValidId(id) || find(id) >= 0) id = defaultNewId();
      const time = stamp();
      const memo: MapMemo = {
        id,
        title,
        body,
        lnglat,
        createdAt: time,
        updatedAt: time
      };
      memos.push(memo);
      save();
      changed();
      return { ...memo, lnglat: [...memo.lnglat] };
    },
    update(id, patch) {
      const index = find(id);
      if (index < 0) throw new MemoError("not-found");
      const current = memos[index];
      const title =
        patch.title === undefined ? current.title : cleanMemoTitle(patch.title);
      const body =
        patch.body === undefined ? current.body : cleanMemoBody(patch.body);
      if (title === "" && body === "") throw new MemoError("empty");
      const lnglat =
        patch.lnglat === undefined
          ? current.lnglat
          : checkPosition(patch.lnglat);
      const next: MapMemo = {
        ...current,
        title,
        body,
        lnglat,
        updatedAt: stamp()
      };
      memos[index] = next;
      save();
      changed();
      return { ...next, lnglat: [...next.lnglat] };
    },
    remove(id) {
      const index = find(id);
      if (index < 0) throw new MemoError("not-found");
      const [removed] = memos.splice(index, 1);
      save();
      changed();
      return removed;
    },
    clear() {
      const count = memos.length;
      if (count === 0) return 0;
      memos = [];
      save();
      changed();
      return count;
    },
    exportJson: () => serializeMemos(memos),
    importMemos(parsed, mode = "merge") {
      // 渡された結果を信用せず、parseMemoJson と同じ確かめ（形・id・位置・正規化・同じ id の重なり）を通す
      if (
        parsed === null ||
        typeof parsed !== "object" ||
        !Array.isArray(parsed.memos)
      )
        throw new MemoError("format");
      if (parsed.memos.length > MEMO_MAX_COUNT) throw new MemoError("limit");
      const stamped = stamp();
      const incoming = new Map<string, MapMemo>();
      for (const raw of parsed.memos) {
        const memo = normalizeMemo(raw, stamped);
        if (memo && !incoming.has(memo.id)) incoming.set(memo.id, memo);
      }
      const base = mode === "replace" ? [] : memos.slice();
      const byId = new Map(base.map(memo => [memo.id, memo]));
      for (const memo of incoming.values()) byId.set(memo.id, memo);
      if (byId.size > MEMO_MAX_COUNT) throw new MemoError("limit");
      memos = Array.from(byId.values());
      save();
      changed();
      return incoming.size;
    },
    reload() {
      const unsaved = !persistent && storage !== null;
      const before = memos;
      load(true);
      if (unsaved && before !== memos) {
        // 保存できていなかった分（容量超過でメモリにだけあるメモ）を、読み直した中身の上へ戻す
        const byId = new Map(memos.map(memo => [memo.id, memo]));
        for (const memo of before) byId.set(memo.id, memo);
        memos = Array.from(byId.values());
        save();
      }
      changed();
    },
    subscribe(listener) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    }
  };
}

/** 一覧に出す名前（題が空なら、本文の最初の行）。どちらも空なら ""。 */
export function memoDisplayTitle(
  memo: Pick<MapMemo, "title" | "body">
): string {
  if (memo.title !== "") return memo.title;
  const first = memo.body.split("\n", 1)[0] ?? "";
  return clip(first, 30);
}
