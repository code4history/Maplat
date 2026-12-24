// `@maplat/ui/headless`（src/headless/）の依存の規則の機械検査（Issue #350）。
//   1. 外部のパッケージは @maplat/core/common の型（import type）だけ。@maplat/core 本体・OpenLayers・
//      DOM のグローバルに届かない
//   2. headless から <maplat-ui> の実装（src/element/**）へ届かない（純粋ロジックだけ）
//   3. PNG は assets/parts/*.png だけ（ライセンスのアイコン 12 枚）
//   4. package.json の入口（exports["./headless"]）の向き先と、sideEffects を置いていないこと
// 束ねた後の検査（Rollup のモジュール ID・素の Node での読み込み）は vite.config.js の
// maplat-headless-layer-check がビルドのたびに行う。
// 方式は spec/element-deps.spec.ts と同じ（型だけの import・動的 import も数える）。
import { describe, it, expect } from "vitest";
import { readFileSync, existsSync } from "fs";
import { resolve, dirname } from "path";

const ROOT = resolve(__dirname, "..");
const ENTRY = "src/headless/index.ts";
/** 許す外部のパッケージ（型だけの import に限る）。 */
const ALLOWED_EXTERNAL = new Set(["@maplat/core/common"]);
/** 禁じるもの（@maplat/core 本体・OpenLayers・地図ライブラリ・DOM に届くもの）。 */
const FORBIDDEN =
  /^(@maplat\/core(\/(element|dist\/.*|common\/.*))?$|ol(\/|$)|maplibre-gl|mapbox-gl|@c4h\/|@turf\/|i18next|bootstrap|qrcode)/;

/** コメントを除いたソース（コメント内の import の例は数えない）。 */
function stripComments(src: string): string {
  return src.replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");
}

/** 入口から相対 import をたどり、[ファイル, 外部の import 先] を集める。 */
function walk(entry: string) {
  const files = new Set<string>();
  const external = new Map<string, Set<string>>();
  /** 静的な import（副作用 import を含む。型だけの import は除く）で読む外部のパッケージ。 */
  const staticExternal = new Set<string>();
  /** 型だけの import（`import type` / `export type`）。実行時には消える。 */
  const typeOnly = new Set<string>();
  const stack = [resolve(ROOT, entry)];
  while (stack.length) {
    const file = stack.pop()!;
    if (files.has(file)) continue;
    files.add(file);
    if (!/\.(ts|js)$/.test(file)) continue;
    const src = stripComments(readFileSync(file, "utf-8"));
    const specs: Array<{ spec: string; type: boolean }> = [];
    for (const m of src.matchAll(
      /(?:import|export)\s+(type\s+)?[^;]*?from\s*["']([^"']+)["']/g
    ))
      specs.push({ spec: m[2], type: !!m[1] });
    for (const m of src.matchAll(/import\s*["']([^"']+)["']/g))
      specs.push({ spec: m[1], type: false });
    for (const { spec, type } of specs) {
      if (!spec.startsWith(".")) {
        if (type) typeOnly.add(spec);
        else staticExternal.add(spec);
        if (!external.has(spec)) external.set(spec, new Set());
        external.get(spec)!.add(file.replace(`${ROOT}/`, ""));
      } else {
        const base = resolve(dirname(file), spec);
        const hit = [base, `${base}.ts`, `${base}/index.ts`].find(
          c => existsSync(c) && /\.(ts|js|json|css|scss|png|jpg|svg)$/.test(c)
        );
        if (!hit) throw new Error(`cannot resolve ${spec} from ${file}`);
        stack.push(hit);
      }
    }
    // 動的 import もたどる（headless は使っていない想定だが、使うと検査に拾う）
    for (const m of src.matchAll(
      /(?:import|require)\s*\(\s*["']([^"']+)["']\s*\)/g
    )) {
      const spec = m[1];
      if (spec.startsWith(".")) {
        const base = resolve(dirname(file), spec);
        const hit = [base, `${base}.ts`, `${base}/index.ts`].find(
          c => existsSync(c) && /\.(ts|js|json|css|scss|png|jpg|svg)$/.test(c)
        );
        if (!hit) throw new Error(`cannot resolve ${spec} from ${file}`);
        stack.push(hit);
      } else {
        if (!external.has(spec)) external.set(spec, new Set());
        external.get(spec)!.add(file.replace(`${ROOT}/`, ""));
      }
    }
  }
  return {
    files: [...files].map(f => f.replace(`${ROOT}/`, "")).sort(),
    external,
    staticExternal,
    typeOnly
  };
}

describe("@maplat/ui/headless は @maplat/core/common の型だけに依る", () => {
  const { files, external, staticExternal, typeOnly } = walk(ENTRY);

  it("外部の import は @maplat/core/common だけ", () => {
    const bad = [...external.keys()].filter(
      s => !ALLOWED_EXTERNAL.has(s) || FORBIDDEN.test(s)
    );
    expect(
      bad,
      `forbidden imports: ${bad.map(b => `${b} ← ${[...external.get(b)!]}`).join(", ")}`
    ).toEqual([]);
    expect([...external.keys()].sort()).toEqual(["@maplat/core/common"]);
  });

  it("@maplat/core/common は import type だけで読む（実行時に届かない）", () => {
    expect(staticExternal.has("@maplat/core/common")).toBe(false);
    expect(typeOnly.has("@maplat/core/common")).toBe(true);
  });

  it("headless から <maplat-ui> の実装（src/element）へ届かない", () => {
    const hit = files.filter(f => f.startsWith("src/element/"));
    expect(hit, `headless reaches ${hit.join(", ")}`).toEqual([]);
  });

  it("たどるファイルは src/headless/** と assets/parts/*.png だけ", () => {
    const bad = files.filter(
      f =>
        !f.startsWith("src/headless/") && !/^assets\/parts\/[^/]+\.png$/.test(f)
    );
    expect(bad, `unexpected files: ${bad.join(", ")}`).toEqual([]);
  });

  it("たどるファイルの一覧（意図しない連鎖の増加に気づくため）", () => {
    expect(files).toEqual([
      "assets/parts/Maplat.png",
      "assets/parts/all_right_reserved.png",
      "assets/parts/attr.png",
      "assets/parts/cc0.png",
      "assets/parts/cc_by-nc-nd.png",
      "assets/parts/cc_by-nc-sa.png",
      "assets/parts/cc_by-nc.png",
      "assets/parts/cc_by-nd.png",
      "assets/parts/cc_by-sa.png",
      "assets/parts/cc_by.png",
      "assets/parts/odbl.png",
      "assets/parts/pd.png",
      "src/headless/annotation.ts",
      "src/headless/bytes.ts",
      "src/headless/copy.ts",
      "src/headless/index.ts",
      "src/headless/ino.ts",
      "src/headless/lang.ts",
      "src/headless/license-icons.ts",
      "src/headless/location.ts",
      "src/headless/memo-from-search.ts",
      "src/headless/memo.ts",
      "src/headless/poi-search.ts",
      "src/headless/qr.ts",
      "src/headless/share.ts",
      "src/headless/state-url.ts"
    ]);
  });

  it("検査そのものが禁止の import を見つけられる（自己検査）", () => {
    expect(FORBIDDEN.test("@maplat/core")).toBe(true);
    expect(FORBIDDEN.test("@maplat/core/element")).toBe(true);
    expect(FORBIDDEN.test("ol")).toBe(true);
    expect(FORBIDDEN.test("qrcode")).toBe(true);
    expect(FORBIDDEN.test("@maplat/core/common")).toBe(false);
  });
});

describe("package.json の入口", () => {
  const pkg = JSON.parse(readFileSync(resolve(ROOT, "package.json"), "utf-8"));

  it('exports["./headless"] は dist/headless/index の JS と型を指す', () => {
    expect(pkg.exports["./headless"]).toEqual({
      types: "./dist/headless/index.d.ts",
      import: "./dist/headless/index.js",
      default: "./dist/headless/index.js"
    });
  });

  it('sideEffects を置かない（置くと、束ねたときに import "@maplat/ui/element" の登録が消える）', () => {
    expect("sideEffects" in pkg).toBe(false);
  });
});
