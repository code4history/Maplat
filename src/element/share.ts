// <maplat-ui> の共有の QR の表示（QR の SVG の組み立ては headless の buildQrSvg、符号化の qrcode は
// ここが初めて使うときに動的 import する。spec/element-deps.spec.ts が静的な import の無いことを確かめる）。
// 共有の URL の組み立て（shareUrlOf など）は `@maplat/ui/headless` が持つ。
import { buildQrSvg, type QrModules } from "../headless/qr";

/** qrcode の create（符号化だけ）の入口。 */
interface QrLibrary {
  create(
    text: string,
    options?: { errorCorrectionLevel?: string }
  ): {
    modules: QrModules;
  };
}

let qrLoading: Promise<QrLibrary | null> | null = null;

/** qrcode を読む（CommonJS なので default に入っていることがある）。読めなければ次の機会に読み直す。 */
function loadQr(): Promise<QrLibrary | null> {
  if (!qrLoading) {
    qrLoading = import("qrcode")
      .then((mod: unknown) => {
        const m = mod as Partial<QrLibrary> & { default?: Partial<QrLibrary> };
        const lib = typeof m.create === "function" ? m : m.default;
        if (!lib || typeof lib.create !== "function")
          throw new Error("qrcode has no create()");
        return lib as QrLibrary;
      })
      .catch((err: unknown) => {
        qrLoading = null;
        console.warn("<maplat-ui>: failed to load qrcode (QR code)", err);
        return null;
      });
  }
  return qrLoading;
}

// 入れ物ごとの最後の依頼（読み込み待ちの間に別の URL で描き直されたら、古い方を描かない）
const pending = new WeakMap<Element, string>();

/**
 * container の中身を text の QR に替える。
 * @returns 描いたら true（qrcode が読めない・符号化できない・より新しい依頼に替わったら false）
 */
export async function renderQr(
  container: HTMLElement,
  text: string,
  label: string
): Promise<boolean> {
  pending.set(container, text);
  const lib = await loadQr();
  if (pending.get(container) !== text) return false;
  if (!lib) return false;
  let modules: QrModules;
  try {
    modules = lib.create(text, { errorCorrectionLevel: "M" }).modules;
  } catch (err) {
    console.warn("<maplat-ui>: failed to make a QR code", err);
    return false;
  }
  container.replaceChildren(
    buildQrSvg(modules, text, label, container.ownerDocument)
  );
  return true;
}
