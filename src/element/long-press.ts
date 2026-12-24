// 地図面の長押し（タッチ・ペンの長押し、マウスの長押しと右クリック）を見つける。
//
// 地図のドラッグ・ピンチ・タップと取り合わないために、次のとおりにする。
//   - 押した位置から SLOP_PX より動いたら、長押しではない（ドラッグとして地図に任せる）
//   - 2 本目の指が触れたら（ピンチ）、長押しではない
//   - 指（ボタン）を離す・取り消されるまでに DELAY_MS 経たなければ、長押しではない（タップとして地図に任せる）
//   - 長押しを見つけたら、直後の click は地図へ渡さない（長押しの後にマーカーが開いたり、
//     操作ボタンの出し入れが起きたりしない）
// 見つけても、押下・移動・離したことの事象は止めない（地図の側の状態を壊さない）。止めるのは、直後の
// click と、ブラウザ既定の右クリックのメニュー（contextmenu）だけ。
// 右クリック（contextmenu）は、同じ長押しで 2 回呼ばないようにしてから、同じ口へ渡す。
// 地図の中身（OpenLayers の DOM）には触れず、地図の要素そのものの事象だけを見る。

/** 長押しとみなす時間（ミリ秒）。ブラウザの既定の長押し（約 500 ms）より少し長く、タップとは区別できる長さ。 */
export const LONG_PRESS_DELAY_MS = 550;
/** この距離（px）より動いたら、長押しではなくドラッグ。タッチの指先の揺れを許す大きさ。 */
export const LONG_PRESS_SLOP_PX = 10;
/** 長押しの後に出る click を地図へ渡さない時間（ミリ秒）。 */
const CLICK_SUPPRESS_MS = 500;
/** 同じ長押しから起きた contextmenu を無視する時間（ミリ秒）。 */
const CONTEXT_DEDUPE_MS = 800;

export interface LongPressPoint {
  clientX: number;
  clientY: number;
  /** "touch" | "pen" | "mouse"（右クリックは "mouse"）。 */
  pointerType: string;
  /** 右クリックによるか。 */
  contextMenu: boolean;
}

export interface LongPressOptions {
  /** 見張る要素（地図の要素）。 */
  target: HTMLElement;
  /** 長押し・右クリックを見つけた。 */
  onLongPress: (point: LongPressPoint) => void;
  /** 長押しが成立した後、押したまま slop より動かされた（メニューを閉じるための知らせ）。 */
  onMovedAfter?: () => void;
  /** 今の押下から長押しを数え始めてよいか（地図の準備前・メニューが開いている間などは偽）。 */
  enabled?: () => boolean;
  delayMs?: number;
  slopPx?: number;
}

/**
 * 長押しの見張りを付ける。外すための関数を返す。
 * 試験では、`delayMs` を短くして実時間で確かめる（フェイクタイマーでもよい）。
 */
export function attachLongPress(options: LongPressOptions): () => void {
  const { target, onLongPress } = options;
  const delay = options.delayMs ?? LONG_PRESS_DELAY_MS;
  const slop = options.slopPx ?? LONG_PRESS_SLOP_PX;
  const enabled = options.enabled ?? (() => true);

  let timer: ReturnType<typeof setTimeout> | undefined;
  let pressed: { id: number; x: number; y: number; type: string } | null = null;
  let lastFiredAt = -Infinity;
  /** 長押しが成立し、まだ手が離れていない押下（動いたことを知らせるため）。 */
  let held: { id: number; x: number; y: number } | null = null;
  const now = () =>
    typeof performance !== "undefined" ? performance.now() : Date.now();

  const cancel = () => {
    held = null;
    if (timer !== undefined) clearTimeout(timer);
    timer = undefined;
    pressed = null;
  };

  const onDown = (evt: Event) => {
    const e = evt as PointerEvent;
    // 2 本目以降の指（ピンチ）・マウスの左以外のボタン（右は contextmenu で扱う）は数えない
    if (!e.isPrimary) {
      cancel();
      return;
    }
    cancel();
    if (e.pointerType === "mouse" && e.button !== 0) return;
    if (!enabled()) return;
    pressed = {
      id: e.pointerId,
      x: e.clientX,
      y: e.clientY,
      type: e.pointerType || "mouse"
    };
    timer = setTimeout(() => {
      timer = undefined;
      const start = pressed;
      pressed = null;
      if (!start || !enabled()) return;
      lastFiredAt = now();
      suppressNextClick();
      held = { id: start.id, x: start.x, y: start.y };
      onLongPress({
        clientX: start.x,
        clientY: start.y,
        pointerType: start.type,
        contextMenu: false
      });
    }, delay);
  };

  const onMove = (evt: Event) => {
    const e = evt as PointerEvent;
    if (held && e.pointerId === held.id) {
      if (Math.hypot(e.clientX - held.x, e.clientY - held.y) > slop) {
        held = null;
        options.onMovedAfter?.();
      }
      return;
    }
    if (!pressed) return;
    if (e.pointerId !== pressed.id) return;
    if (Math.hypot(e.clientX - pressed.x, e.clientY - pressed.y) > slop)
      cancel();
  };

  const onEnd = (evt: Event) => {
    const e = evt as PointerEvent;
    if (held && e.pointerId === held.id) held = null;
    if (pressed && e.pointerId !== pressed.id) return;
    cancel();
  };

  const onContextMenu = (evt: Event) => {
    const e = evt as MouseEvent;
    // ブラウザ既定のメニュー（右クリック・Android の長押し）は、見張りが有効な間は出さない
    if (!enabled()) return;
    e.preventDefault();
    // 長押しで出した直後の contextmenu（Android Chrome が長押しの後に出す）は、同じ操作なので数えない
    if (now() - lastFiredAt < CONTEXT_DEDUPE_MS) return;
    cancel();
    lastFiredAt = now();
    suppressNextClick();
    onLongPress({
      clientX: e.clientX,
      clientY: e.clientY,
      pointerType: "mouse",
      contextMenu: true
    });
  };

  /** 直後の click を、地図へ渡さない（長押しの手を離したときに出る click）。 */
  const suppressNextClick = () => {
    const until = now() + CLICK_SUPPRESS_MS;
    const swallow = (evt: Event) => {
      if (now() > until) return;
      evt.stopPropagation();
      evt.preventDefault();
      done();
    };
    const done = () => {
      clearTimeout(expire);
      target.removeEventListener("click", swallow, true);
    };
    const expire = setTimeout(done, CLICK_SUPPRESS_MS + 50);
    target.addEventListener("click", swallow, true);
  };

  target.addEventListener("pointerdown", onDown, true);
  target.addEventListener("pointermove", onMove, true);
  target.addEventListener("pointerup", onEnd, true);
  target.addEventListener("pointercancel", onEnd, true);
  target.addEventListener("contextmenu", onContextMenu, true);
  return () => {
    cancel();
    target.removeEventListener("pointerdown", onDown, true);
    target.removeEventListener("pointermove", onMove, true);
    target.removeEventListener("pointerup", onEnd, true);
    target.removeEventListener("pointercancel", onEnd, true);
    target.removeEventListener("contextmenu", onContextMenu, true);
  };
}
