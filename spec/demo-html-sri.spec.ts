// デモのページが読み込む第三者の配布物（CDN の script・stylesheet）は、中身の差し替えを
// ブラウザが検出できるように integrity と crossorigin を持つこと。
import { describe, it, expect } from "vitest";
import { readFileSync, readdirSync } from "fs";
import { join, relative, resolve } from "path";

const TAG = /<(script|link)\b[^>]*>/g;
const EXTERNAL = /\b(?:src|href)=["'](?:https?:)?\/\//;
const PRECONNECT = /\brel=["']preconnect["']/;
const INTEGRITY = /\bintegrity=["']sha384-[A-Za-z0-9+/]+={0,2}["']/;
const CROSSORIGIN = /\bcrossorigin=["']anonymous["']/;

describe("index.html の第三者の配布物", () => {
  const html = readFileSync(resolve(__dirname, "../index.html"), "utf8");
  const thirdParty = [...html.matchAll(TAG)]
    .map(match => match[0])
    .filter(tag => EXTERNAL.test(tag) && !PRECONNECT.test(tag));

  it(`第三者の要素を拾えている（${thirdParty.length} 件）`, () => {
    expect(thirdParty.length).toBeGreaterThan(0);
  });

  it("すべてが sha384 の integrity を持つ", () => {
    expect(thirdParty.filter(tag => !INTEGRITY.test(tag))).toEqual([]);
  });

  it('すべてが crossorigin="anonymous" を持つ', () => {
    expect(thirdParty.filter(tag => !CROSSORIGIN.test(tag))).toEqual([]);
  });
});

// SR-DEC26-B2-7: デモの build は public/ をそのまま写すので、public/ の HTML も Pages に出る。
// index.html と同じ規則（第三者の配布物は integrity を持つ）を、Pages に出る HTML すべてに当てる。
describe("Pages に出る public/ の HTML", () => {
  const root = resolve(__dirname, "../public");
  const htmlFiles = (dir: string): string[] =>
    readdirSync(dir, { withFileTypes: true }).flatMap(entry => {
      const path = join(dir, entry.name);
      if (entry.isDirectory()) return htmlFiles(path);
      return /\.html?$/i.test(entry.name) ? [path] : [];
    });

  const thirdPartyTags = () =>
    htmlFiles(root).flatMap(file => {
      const html = readFileSync(file, "utf8");
      return [...html.matchAll(TAG)]
        .map(match => match[0])
        .filter(tag => EXTERNAL.test(tag) && !PRECONNECT.test(tag))
        .map(tag => ({ file: relative(root, file), tag }));
    });

  it("第三者の script・stylesheet を integrity なしで読む HTML が無い", () => {
    expect(
      thirdPartyTags()
        .filter(({ tag }) => !INTEGRITY.test(tag))
        .map(({ file, tag }) => `${file}: ${tag}`)
    ).toEqual([]);
  });

  it('第三者の script・stylesheet を crossorigin="anonymous" なしで読む HTML が無い', () => {
    expect(
      thirdPartyTags()
        .filter(({ tag }) => !CROSSORIGIN.test(tag))
        .map(({ file, tag }) => `${file}: ${tag}`)
    ).toEqual([]);
  });
});
