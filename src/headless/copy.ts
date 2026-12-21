// コピー（旧 `<maplat-ui>` のクリップボードへ写す処理）。`@maplat/ui/headless` から公開する。
// navigator.clipboard と execCommand（textarea）の両方を守り付きで試す。Node でも読み込めて呼べる
// （`navigator`・`document` が無くても落とさず false を返す）。失敗は例外ではなく false で返す。

/**
 * 文字列をクリップボードへ写す。
 * @returns 写せたら true（Clipboard も execCommand も使えなかった・拒否されたら false）
 */
export async function copyText(text: string): Promise<boolean> {
  try {
    const nav =
      typeof navigator !== "undefined"
        ? (navigator as Navigator & {
            clipboard?: { writeText?: (t: string) => Promise<void> };
          })
        : undefined;
    if (nav?.clipboard?.writeText) {
      await nav.clipboard.writeText(text);
      return true;
    }
    if (typeof document === "undefined" || !document.body) return false;
    const area = document.createElement("textarea");
    area.value = text;
    area.setAttribute("readonly", "");
    area.style.position = "fixed";
    area.style.opacity = "0";
    document.body.appendChild(area);
    try {
      area.select();
      const exec = (
        document as Document & { execCommand?: (cmd: string) => boolean }
      ).execCommand;
      if (!exec || !exec.call(document, "copy")) return false;
      return true;
    } finally {
      area.remove();
    }
  } catch {
    return false;
  }
}
