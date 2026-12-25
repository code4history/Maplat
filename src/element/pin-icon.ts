// マーカーの画像を、一覧・メニューの小さな絵として出す部品。
//
// ふつうの画像は <img>。コマを並べた 1 枚の画像（@maplat/core の iconAnimation の "sprite"）は、全体を出すと
// 何の絵か分からないので、1 コマ目だけを <canvas> に描く（一覧では動かさない）。
// 並べ方の読み方・大きさの判定は、地図に描く側と同じ @maplat/core/common の関数を使う。
import {
  iconSpriteFits,
  iconSpriteRect,
  normalizeIconAnimation
} from "@maplat/core/common";

/** class="icon" の絵を作る。src は呼ぶ側で許可リスト（safeImageUrl）を通した URL。animation は POI の iconAnimation。 */
export function createPinIcon(src: string, animation?: unknown): HTMLElement {
  const sprite = normalizeIconAnimation(animation);
  if (sprite?.type !== "sprite") {
    const img = document.createElement("img");
    img.className = "icon";
    img.alt = "";
    img.src = src;
    return img;
  }
  const canvas = document.createElement("canvas");
  canvas.className = "icon";
  canvas.setAttribute("aria-hidden", "true");
  canvas.width = sprite.width;
  canvas.height = sprite.height;
  const sheet = new Image();
  sheet.onload = () => {
    // 大きさが並べ方と合わない画像は、地図と同じく 1 枚の画像として出す
    const { x, y, width, height } = iconSpriteFits(
      sprite,
      sheet.naturalWidth,
      sheet.naturalHeight
    )
      ? iconSpriteRect(sprite, 0)
      : {
          x: 0,
          y: 0,
          // 大きさの書かれていない SVG は 0 になる
          width: sheet.naturalWidth || 32,
          height: sheet.naturalHeight || 32
        };
    canvas.width = width;
    canvas.height = height;
    canvas
      .getContext("2d")
      ?.drawImage(sheet, x, y, width, height, 0, 0, width, height);
  };
  sheet.src = src;
  return canvas;
}
