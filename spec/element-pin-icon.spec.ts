// 一覧・メニューのマーカーの絵（src/element/pin-icon.ts）: コマを並べた画像は 1 コマ目だけを canvas に描く。
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createPinIcon } from "../src/element/pin-icon";

const SPRITE = { type: "sprite", width: 40, height: 48, frames: 8 };

describe("createPinIcon", () => {
  const draw = vi.fn();
  let images: Array<{
    onload?: () => void;
    src?: string;
    naturalWidth: number;
    naturalHeight: number;
  }>;
  beforeEach(() => {
    images = [];
    draw.mockReset();
    vi.stubGlobal(
      "Image",
      class {
        naturalWidth = 0;
        naturalHeight = 0;
        constructor() {
          images.push(this);
        }
      }
    );
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue({
      drawImage: draw
    } as never);
  });
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });
  const load = (width: number, height: number) => {
    Object.assign(images[0]!, { naturalWidth: width, naturalHeight: height });
    images[0]!.onload!();
  };

  it("ふつうの画像・ほかの動きは <img>", () => {
    for (const animation of [
      undefined,
      false,
      "pulse",
      { type: "ripple" },
      { type: "sprite" }
    ]) {
      const icon = createPinIcon("a.png", animation) as HTMLImageElement;
      expect(icon.tagName).toBe("IMG");
      expect(icon.getAttribute("src")).toBe("a.png");
      expect(icon.className).toBe("icon");
    }
  });

  it("コマを並べた画像は、読めたら 1 コマ目だけを描く", () => {
    const icon = createPinIcon("s.png", SPRITE) as HTMLCanvasElement;
    expect(icon.tagName).toBe("CANVAS");
    expect(images[0]!.src).toBe("s.png");
    load(320, 48);
    expect([icon.width, icon.height]).toEqual([40, 48]);
    expect(draw.mock.calls[0]!.slice(1)).toEqual([0, 0, 40, 48, 0, 0, 40, 48]);
  });

  it("大きさの合わない画像は全体を、大きさの分からない画像は 32 px で描く", () => {
    const icon = createPinIcon("s.png", SPRITE) as HTMLCanvasElement;
    load(24, 30);
    expect([icon.width, icon.height]).toEqual([24, 30]);
    expect(draw.mock.calls[0]!.slice(1)).toEqual([0, 0, 24, 30, 0, 0, 24, 30]);
    load(0, 0);
    expect([icon.width, icon.height]).toEqual([32, 32]);
  });
});
