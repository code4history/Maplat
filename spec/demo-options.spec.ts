import { readFileSync } from "fs";
import { resolve } from "path";
import { describe, expect, it } from "vitest";

// デモ（index.html が読む demo/dev.ts）の起動の指定。
// デモは、ライブラリの既定の動きを触って確かめる場所なので、動きを止める指定を置かない。

const source = readFileSync(resolve(__dirname, "../demo/dev.ts"), "utf8");

/** `const option = { … };` の中身（コメントを除く）。 */
function optionBody(): string {
  const matched = /const option = \{([\s\S]*?)\n\};/.exec(source);
  if (!matched) throw new Error("demo/dev.ts に const option = {…} が無い");
  return matched[1].replace(/\/\*[\s\S]*?\*\//g, "").replace(/\/\/.*$/gm, "");
}

describe("デモの起動の指定（demo/dev.ts）", () => {
  it("起動の指定を読めている（この試験の前提）", () => {
    expect(optionBody()).toMatch(/\benableBorder:\s*true\b/);
  });

  it("presentationMode を指定しない（指定すると、地図の範囲外の知らせ〔トースト〕がデモで出ない）", () => {
    expect(optionBody()).not.toMatch(/\bpresentationMode\b/);
    // 後から足す形（appOption.presentationMode = … など）も無い。理由を書いたコメントには反応しない
    const code = source
      .replace(/\/\*[\s\S]*?\*\//g, "")
      .replace(/\/\/.*$/gm, "");
    expect(code).not.toMatch(/\bpresentationMode\b/);
    expect(code).not.toMatch(/presentation-mode/);
  });
});
