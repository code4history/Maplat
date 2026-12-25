#!/usr/bin/env node
// 配布物（npm pack の tarball）の消費側の検査。
//
// 何を見るか: `npm pack` の tarball を空のフォルダへ展開し、利用者と同じ道筋で入口が解決できることを確かめる。
//   S. 静的: exports・main・module・types の行き先が tarball に在る／dist の ESM が相対 import で届く先も
//      tarball に在る／外部 URL の import が無い／作業場所のパスが入っていない
//   1. Node の ESM import（`.`・`./element`・`./headless`）
//   2. require（`.`。Node 22.12 以上の require(esm)。それより古い Node では飛ばす）
//   3. esbuild と vite の束ね（`.`・`./element`・`./headless`）
//   4. script タグ相当の UMD（グローバル `MaplatUi` と、CommonJS 風の exports への書き出し）
//   5. TypeScript の型（moduleResolution: bundler / node16 の ESM / nodenext の CJS）
//
// 前提: `pnpm build` のあとに流す（dist/headless は build で作られる。追跡している dist は
// リリースの時にだけ作り直すので、build 前の作業ツリーには headless が無いことがある）。
// 使い方: node scripts/verify-package-consumer.mjs [--keep]  （--keep: 作業の一時フォルダを残す）

import { execFileSync, spawnSync } from 'node:child_process';
import {
  cpSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  realpathSync,
  rmSync,
  statSync,
  symlinkSync,
  writeFileSync
} from 'node:fs';
import { createRequire } from 'node:module';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const KEEP = process.argv.includes('--keep');
const rootRequire = createRequire(path.join(ROOT, 'package.json'));
const pkgJson = JSON.parse(readFileSync(path.join(ROOT, 'package.json'), 'utf8'));

const results = [];
let failed = 0;
const record = (id, name, ok, detail = '') => {
  results.push({ id, name, ok, detail });
  if (!ok) failed++;
  console.log(`${ok ? 'PASS' : 'FAIL'} [${id}] ${name}${detail ? ` — ${detail}` : ''}`);
};
const skip = (id, name, why) => {
  results.push({ id, name, ok: true, detail: `skip: ${why}` });
  console.log(`SKIP [${id}] ${name} — ${why}`);
};
const check = async (id, name, fn) => {
  try {
    const detail = await fn();
    record(id, name, true, typeof detail === 'string' ? detail : '');
  } catch (e) {
    record(id, name, false, String(e?.message ?? e).split('\n').slice(0, 12).join('\n    '));
  }
};
const assert = (cond, msg) => {
  if (!cond) throw new Error(msg);
};

// ---- 準備: pack → 展開 → 利用者のフォルダ ----
const work = mkdtempSync(path.join(process.env.MAPLAT_CONSUMER_TMP ?? os.tmpdir(), 'maplat-ui-consumer-'));
const packDir = path.join(work, 'pack');
const consumer = path.join(work, 'consumer');
const installed = path.join(consumer, 'node_modules', '@maplat', 'ui');
mkdirSync(packDir, { recursive: true });
mkdirSync(path.dirname(installed), { recursive: true });

const packJson = JSON.parse(
  execFileSync('npm', ['pack', '--json', '--ignore-scripts', '--pack-destination', packDir], {
    cwd: ROOT,
    encoding: 'utf8'
  })
);
const tarball = path.join(packDir, packJson[0].filename);
mkdirSync(path.join(work, 'x'));
execFileSync('tar', ['xzf', tarball, '-C', path.join(work, 'x')]);
cpSync(path.join(work, 'x', 'package'), installed, { recursive: true });
console.log(`tarball: ${packJson[0].filename}（${packJson[0].entryCount} ファイル・展開後 ${packJson[0].unpackedSize} バイト）`);

// 利用者側の依存（dependencies・peerDependencies）は、この repo の node_modules を symlink で借りる
// （この検査が確かめるのは @maplat/ui の入口であり、依存の解決ではない）
const nm = path.join(consumer, 'node_modules');
for (const name of [
  ...Object.keys(pkgJson.dependencies ?? {}),
  ...Object.keys(pkgJson.peerDependencies ?? {}),
  'typescript'
]) {
  const src = path.join(ROOT, 'node_modules', name);
  if (!existsSync(src)) continue;
  const dst = path.join(nm, name);
  mkdirSync(path.dirname(dst), { recursive: true });
  if (!existsSync(dst)) symlinkSync(realpathSync(src), dst);
}
// ol の型が引く @types（ol は自前の d.ts）と、ESM の依存が引く先は、各 package の実体から解決される
writeFileSync(path.join(consumer, 'package.json'), JSON.stringify({ name: 'consumer', private: true, type: 'module' }));

const installedPkg = JSON.parse(readFileSync(path.join(installed, 'package.json'), 'utf8'));
const walk = dir =>
  readdirSync(dir, { withFileTypes: true }).flatMap(e =>
    e.isDirectory() ? walk(path.join(dir, e.name)) : [path.join(dir, e.name)]
  );

// ---- S. 静的 ----
await check('S1', 'exports・main・module・types の行き先が tarball に在る', () => {
  const targets = new Set();
  const collect = v => {
    if (typeof v === 'string') targets.add(v);
    else if (v && typeof v === 'object') Object.values(v).forEach(collect);
  };
  collect(installedPkg.exports);
  for (const k of ['main', 'module', 'types']) if (installedPkg[k]) targets.add(installedPkg[k]);
  const missing = [];
  for (const t of targets) {
    if (t.includes('*')) continue; // "./dist/*" のような型は、行き先の根が在ることだけ見る
    if (!existsSync(path.join(installed, t))) missing.push(t);
  }
  assert(missing.length === 0, `無い: ${missing.join(', ')}（先に pnpm build を流す）`);
  return `${targets.size} 件`;
});

await check('S2', 'dist の ESM が相対 import で届く先がすべて tarball に在る（chunk の同梱）', () => {
  const entries = [];
  const e = installedPkg.exports;
  for (const k of Object.keys(e)) {
    const v = e[k];
    const f = typeof v === 'string' ? v : (v.import ?? v.default);
    if (typeof f === 'string' && f.endsWith('.js') && !f.includes('*')) entries.push(path.join(installed, f));
  }
  const seen = new Set();
  const missing = [];
  // 文の頭の `import … from "./x"`・`export … from "./x"`・`import "./x"`・`import("./x")` だけを追う
  // （束ねた ol などの文字列・コメントの中の import は追わない）
  const re = /^(?:(?:import|export)\b[^;"'`]*?\bfrom\s*|import\s*)["'](\.{1,2}\/[^"']+)["']|(?<![{\w.<|])import\s*\(\s*["'](\.{1,2}\/[^"']+)["']/gm;
  const queue = [...entries];
  while (queue.length) {
    const f = queue.pop();
    if (seen.has(f)) continue;
    seen.add(f);
    if (!existsSync(f)) {
      missing.push(path.relative(installed, f));
      continue;
    }
    const text = readFileSync(f, 'utf8');
    // コメントの行（束ねた ol の JSDoc の `import("./x.js").T` など）は追わない
    const code = text
      .split('\n')
      .filter(l => !/^\s*(\*|\/\/|\/\*)/.test(l))
      .join('\n');
    for (const m of code.matchAll(re)) queue.push(path.resolve(path.dirname(f), m[1] ?? m[2]));
  }
  assert(missing.length === 0, `届かない: ${missing.join(', ')}`);
  return `ESM ${seen.size} ファイル`;
});

await check('S3', '外部 URL の import が無い（dist の ESM・UMD）', () => {
  const bad = [];
  const re = /(?:\bfrom\s*|\bimport\s*\(?\s*|\bimport\s+|\brequire\s*\(\s*)["']https?:\/\/[^"']{0,80}/g;
  for (const f of walk(path.join(installed, 'dist')).filter(f => /\.(m?js|cjs)$/.test(f))) {
    const text = readFileSync(f, 'utf8');
    for (const m of text.matchAll(re)) bad.push(`${path.relative(installed, f)}: ${m[0]}`);
  }
  assert(bad.length === 0, bad.slice(0, 5).join('\n'));
});

await check('S4', '作業場所のパスが tarball に入っていない', () => {
  const needles = [
    /\/home\/[a-z0-9_-]+\//i,
    /\/Users\/[A-Za-z0-9_-]+\//,
    /[A-Za-z]:\\Users\\/,
    // build した機械の置き場所（どこに clone していても拾えるように、その場で調べる）
    ...[path.dirname(ROOT), os.homedir()]
      .filter(dir => dir.length > 3)
      .map(dir => new RegExp(dir.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')))
  ];
  const bad = [];
  for (const f of walk(installed)) {
    if (!/\.(m?js|cjs|d\.ts|css|json|md|map|svg|html)$/i.test(f)) continue;
    if (statSync(f).size > 20 * 1024 * 1024) continue;
    const text = readFileSync(f, 'utf8');
    for (const n of needles) if (n.test(text)) bad.push(`${path.relative(installed, f)}: ${n}`);
  }
  assert(bad.length === 0, bad.slice(0, 8).join('\n'));
});

// ---- 1. Node の ESM import ----
const runNode = (args, cwd = consumer) =>
  spawnSync(process.execPath, args, { cwd, encoding: 'utf8', timeout: 120000 });

const SUBPATHS = [
  ['.', 'MaplatUi'],
  ['./element', 'defineMaplatUi'],
  ['./headless', 'buildStatePath']
];
const spec = sub => (sub === '.' ? '@maplat/ui' : `@maplat/ui/${sub.slice(2)}`);

for (const [sub, sym] of SUBPATHS) {
  await check(`1${sub}`, `Node の ESM import: ${spec(sub)} に ${sym} がある`, () => {
    const r = runNode([
      '--input-type=module',
      '-e',
      `const m = await import(${JSON.stringify(spec(sub))}); if (typeof m[${JSON.stringify(sym)}] === 'undefined') { console.error(Object.keys(m).join(',')); process.exit(1); }`
    ]);
    assert(r.status === 0, `${r.stderr.trim().split('\n').slice(0, 6).join('\n')}`);
  });
}

// ---- 2. require ----
{
  const [major, minor] = process.versions.node.split('.').map(Number);
  if (major > 22 || (major === 22 && minor >= 12)) {
    for (const [sub, sym] of SUBPATHS) {
      await check(`2${sub}`, `require: ${spec(sub)} に ${sym} がある`, () => {
        const r = runNode([
          '-e',
          `const m = require(${JSON.stringify(spec(sub))}); if (typeof m[${JSON.stringify(sym)}] === 'undefined') { console.error(Object.keys(m).join(',')); process.exit(1); }`
        ]);
        assert(r.status === 0, `${r.stderr.trim().split('\n').slice(0, 6).join('\n')}`);
      });
    }
  } else {
    skip('2', 'require', `Node ${process.versions.node} は require(esm) を持たない（22.12 以上）`);
  }
}

// ---- 3. 束ね（esbuild・vite） ----
const entrySrc = SUBPATHS.map(([sub, sym], i) => `import { ${sym} as s${i} } from ${JSON.stringify(spec(sub))};\nglobalThis.__s${i} = s${i};`).join('\n');
writeFileSync(path.join(consumer, 'entry.js'), entrySrc);

await check('3a', 'esbuild で束ねる（3 入口・ol は束ねの対象）', async () => {
  const esbuild = rootRequire('esbuild');
  const out = path.join(consumer, 'out-esbuild');
  const r = await esbuild.build({
    entryPoints: [path.join(consumer, 'entry.js')],
    bundle: true,
    format: 'esm',
    platform: 'browser',
    outdir: out,
    write: true,
    logLevel: 'silent',
    // ol・maplibre-gl・mapbox-gl は利用者側の依存。mapbox-gl は任意（動的 import）なので束ねから外す
    external: ['mapbox-gl'],
    loader: { '.png': 'dataurl', '.woff': 'dataurl', '.woff2': 'dataurl', '.ttf': 'dataurl', '.svg': 'dataurl' }
  });
  assert(r.errors.length === 0, 'esbuild の errors');
  const size = statSync(path.join(out, 'entry.js')).size;
  assert(size > 100000, `出力が小さすぎる: ${size}`);
  return `${Math.round(size / 1024)} KiB`;
});

await check('3b', 'vite（rollup）で束ねる（3 入口）', async () => {
  const { build } = await import(pathToUrl(rootRequire.resolve('vite')));
  const out = path.join(consumer, 'out-vite');
  await build({
    root: consumer,
    configFile: false,
    logLevel: 'silent',
    build: {
      outDir: out,
      emptyOutDir: true,
      minify: false,
      lib: { entry: path.join(consumer, 'entry.js'), formats: ['es'], fileName: 'entry' },
      rollupOptions: { external: ['mapbox-gl'] }
    },
    resolve: { dedupe: ['ol'] }
  });
  const files = readdirSync(out);
  assert(files.some(f => f.endsWith('.js')), `出力が無い: ${files.join(',')}`);
  return files.join(', ');
});

function pathToUrl(p) {
  return new URL(`file://${p}`).href;
}

// ---- 4. script タグ（UMD） ----
await check('4', 'UMD: CommonJS 風の exports への書き出し（require("ol") を受ける）', () => {
  // UMD は読み込み時に HTMLElement などを使うので、DOM のある場（jsdom）の中で、exports・module・require を
  // グローバルに置いて評価する（CommonJS の束ね・Node の vm 相当）
  const { JSDOM } = rootRequire('jsdom');
  const dom = new JSDOM('<!doctype html>', { runScripts: 'outside-only' });
  const olNs = rootRequire('ol');
  const mod = { exports: {} };
  dom.window.exports = mod.exports;
  dom.window.module = mod;
  dom.window.require = id => {
    if (id === 'ol') return olNs;
    throw new Error(`UMD が想定外のものを require した: ${id}`);
  };
  dom.window.eval(readFileSync(path.join(installed, 'dist/maplat_ui.umd.js'), 'utf8'));
  assert(typeof mod.exports.MaplatUi !== 'undefined', 'exports.MaplatUi が無い');
});

await check('4g', 'UMD: script タグ相当（ブラウザ風のグローバルに MaplatUi が立つ）', () => {
  const { JSDOM } = rootRequire('jsdom');
  const dom = new JSDOM('<!doctype html><div id="m"></div>', { runScripts: 'outside-only' });
  dom.window.ol = rootRequire('ol');
  dom.window.eval(readFileSync(path.join(installed, 'dist/maplat_ui.umd.js'), 'utf8'));
  assert(typeof dom.window.MaplatUi === 'function', `window.MaplatUi が関数でない: ${typeof dom.window.MaplatUi}`);
  assert(existsSync(path.join(installed, 'dist/maplat_ui.css')), 'dist/maplat_ui.css が無い');
});

// ---- 5. TypeScript ----
const tsc = path.join(ROOT, 'node_modules', '.bin', 'tsc');
const tsCases = [
  {
    id: '5a',
    name: 'TypeScript moduleResolution=bundler',
    file: 'bundler.ts',
    opts: { module: 'esnext', moduleResolution: 'bundler' }
  },
  {
    id: '5b',
    name: 'TypeScript moduleResolution=node16（ESM の .mts）',
    file: 'node16.mts',
    opts: { module: 'node16', moduleResolution: 'node16' }
  },
  {
    id: '5c',
    name: 'TypeScript moduleResolution=nodenext（CJS の .cts。require(esm) の型）',
    file: 'nodenext.cts',
    opts: { module: 'nodenext', moduleResolution: 'nodenext' }
  }
];
for (const c of tsCases) {
  await check(c.id, c.name, () => {
    const dir = path.join(consumer, `ts-${c.id}`);
    mkdirSync(dir, { recursive: true });
    const isCts = c.file.endsWith('.cts');
    const imp = isCts
      ? `import ui = require('@maplat/ui');\nimport el = require('@maplat/ui/element');\nimport hl = require('@maplat/ui/headless');\nexport const a: unknown = [ui.MaplatUi, el.defineMaplatUi, hl.buildStatePath];\n`
      : `import { MaplatUi } from '@maplat/ui';\nimport { defineMaplatUi } from '@maplat/ui/element';\nimport { buildStatePath } from '@maplat/ui/headless';\nexport const a: unknown = [MaplatUi, defineMaplatUi, buildStatePath];\n`;
    writeFileSync(path.join(dir, c.file), imp);
    writeFileSync(
      path.join(dir, 'tsconfig.json'),
      JSON.stringify({
        compilerOptions: {
          ...c.opts,
          target: 'es2022',
          strict: true,
          noEmit: true,
          // 依存（ol・maplibre-gl など）の型の検査は、この検査の対象にしない。@maplat/ui の入口の解決を見る
          skipLibCheck: true,
          types: []
        },
        files: [c.file]
      })
    );
    const r = spawnSync(tsc, ['-p', dir], { cwd: consumer, encoding: 'utf8', timeout: 180000 });
    assert(r.status === 0, `${r.stdout.trim().split('\n').slice(0, 8).join('\n')}`);
  });
}

// ---- 後始末と表 ----
if (!KEEP) rmSync(work, { recursive: true, force: true });
else console.log(`作業フォルダを残した: ${work}`);

console.log('\n| id | 検査 | 結果 |\n|---|---|---|');
for (const r of results) console.log(`| ${r.id} | ${r.name} | ${r.ok ? (r.detail.startsWith('skip') ? 'SKIP' : 'PASS') : 'FAIL'} |`);
if (failed) {
  console.error(`\n${failed} 件が失敗`);
  process.exit(1);
}
console.log('\nverify-package-consumer: all ok');
