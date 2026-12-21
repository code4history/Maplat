#!/usr/bin/env node
// CI だけで使う上流 link。ci/upstream-links.json の宣言に沿って公開上流の master（または train/YYYY-MM の枝）を作業場所の外へ clone し、
// 上流の上流から順に必ず build してから、下流の node_modules をその clone への symlink に差し替える。
// 5 つの下流 repo（MaplatTin・MaplatCore・Maplat・MaplatEditor・MaplatCorePro）に同一内容で置く。説明は ci/README.md。
import { appendFileSync, cpSync, existsSync, mkdirSync, readFileSync, realpathSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';

const root = process.cwd();
const configPath = path.join(root, 'ci/upstream-links.json');
const entries = JSON.parse(readFileSync(configPath, 'utf8'));
if (!Array.isArray(entries)) throw new Error('ci/upstream-links.json must contain an array');

const run = (command, args, cwd, env = process.env) => {
  console.log(`$ ${command} ${args.join(' ')}`);
  const result = spawnSync(command, args, { cwd, env, stdio: 'inherit' });
  if (result.error) throw result.error;
  if (result.status !== 0) throw new Error(`${command} exited with ${result.status}`);
};
const capture = (command, args, cwd) => {
  const result = spawnSync(command, args, { cwd, encoding: 'utf8' });
  if (result.error) throw result.error;
  if (result.status !== 0) throw new Error(`${command} ${args.join(' ')} exited with ${result.status}: ${result.stderr}`);
  return result.stdout.trim();
};

// 宣言の検査。link するものは code4history の公開 repo の master か、公開前の変更を集める train/YYYY-MM の枝だけ。
// { "package": "...", "source": "npm" } は「上流が依存しているが、意図して npm の版を使う」宣言（clone しない）。
const names = new Set();
const linked = [];
for (const entry of entries) {
  if (!entry || !/^@[a-z0-9._-]+\/[a-z0-9._-]+$/i.test(entry.package)) throw new Error(`Invalid package name: ${entry?.package}`);
  if (names.has(entry.package)) throw new Error(`Duplicate package: ${entry.package}`);
  names.add(entry.package);
  if (entry.source === 'npm') {
    if ('repository' in entry || 'ref' in entry) throw new Error(`${entry.package}: an npm entry must not have repository or ref`);
    continue;
  }
  if (entry.source !== undefined) throw new Error(`${entry.package}: unknown source ${entry.source}`);
  if (!/^code4history\/[A-Za-z0-9_.-]+$/.test(entry.repository)) throw new Error(`Only public code4history repositories are allowed: ${entry.repository}`);
  if (entry.ref !== 'master' && !/^train\/\d{4}-(0[1-9]|1[0-2])$/.test(entry.ref)) {
    throw new Error(`Only the public master ref or a train/YYYY-MM branch is allowed for ${entry.package}`);
  }
  linked.push(entry);
}

if (linked.length === 0) {
  // install を --ignore-scripts で行う下流（MaplatTin）のため、link が無いときも保留した依存の script は走らせる
  run('pnpm', ['rebuild', '--pending'], root);
  console.log('ci/upstream-links.json links nothing; installed npm dependencies are unchanged.');
  process.exit(0);
}

const tempBase = process.env.RUNNER_TEMP || os.tmpdir();
const cloneRoot = path.join(tempBase, 'upstreams', path.basename(root));
rmSync(cloneRoot, { recursive: true, force: true });
mkdirSync(cloneRoot, { recursive: true });
const records = new Map();

for (const entry of linked) {
  const repoDir = path.join(cloneRoot, entry.repository.split('/')[1]);
  run('git', ['clone', '--depth', '1', '--branch', entry.ref, `https://github.com/${entry.repository}.git`, repoDir], cloneRoot);
  const sha = capture('git', ['rev-parse', 'HEAD'], repoDir);
  const packageJson = JSON.parse(readFileSync(path.join(repoDir, 'package.json'), 'utf8'));
  if (packageJson.name !== entry.package) throw new Error(`${entry.repository} package name is ${packageJson.name}, expected ${entry.package}`);
  const workspaceConfig = path.join(repoDir, 'ci/pnpm-workspace.ci.yaml');
  if (!existsSync(workspaceConfig)) throw new Error(`${entry.repository} has no ci/pnpm-workspace.ci.yaml`);
  cpSync(workspaceConfig, path.join(repoDir, 'pnpm-workspace.yaml'));
  run('pnpm', ['install', '--frozen-lockfile', '--ignore-scripts'], repoDir);
  records.set(entry.package, { ...entry, repoDir, sha, packageJson });
}

const RUNTIME_FIELDS = ['dependencies', 'optionalDependencies', 'peerDependencies'];
const isFamily = (name) => name.startsWith('@maplat/') || name.startsWith('@c4h/');

// 上流が依存する @maplat/*・@c4h/* は、link か npm かを宣言で決めておく。黙って npm の版で build させない
const undeclared = [];
for (const record of records.values()) {
  for (const field of RUNTIME_FIELDS) {
    for (const name of Object.keys(record.packageJson[field] || {})) {
      if (isFamily(name) && !names.has(name)) undeclared.push(`${record.package} -> ${name} (${field})`);
    }
  }
}
if (undeclared.length > 0) {
  throw new Error(`Upstream dependencies missing from ci/upstream-links.json (add a master or train/YYYY-MM entry, or { "package": ..., "source": "npm" }):\n  ${undeclared.join('\n  ')}`);
}

function linkPackage(parentDir, packageName, targetDir) {
  const dest = path.join(parentDir, 'node_modules', ...packageName.split('/'));
  mkdirSync(path.dirname(dest), { recursive: true });
  rmSync(dest, { recursive: true, force: true });
  symlinkSync(targetDir, dest, 'dir');
}

function dependenciesOf(record) {
  const deps = new Set();
  for (const field of RUNTIME_FIELDS) {
    for (const name of Object.keys(record.packageJson[field] || {})) if (records.has(name)) deps.add(name);
  }
  return [...deps].sort();
}

// 上流の上流から順に並べる（例: Transform → Tin → Core）。Core の dist は Transform を同梱するので、
// Transform を先に build して link しておかないと、記録した SHA と違う Transform が下流に届く
const sorted = [];
const visiting = new Set();
const visited = new Set();
function visit(packageName) {
  if (visiting.has(packageName)) throw new Error(`Upstream dependency cycle at ${packageName}`);
  if (visited.has(packageName)) return;
  visiting.add(packageName);
  for (const dependency of dependenciesOf(records.get(packageName))) visit(dependency);
  visiting.delete(packageName);
  visited.add(packageName);
  sorted.push(packageName);
}
for (const entry of linked) visit(entry.package);

function expandScript(repoDir, scriptName, stack = []) {
  if (stack.includes(scriptName)) throw new Error(`Cyclic build scripts: ${[...stack, scriptName].join(' -> ')}`);
  const pkg = JSON.parse(readFileSync(path.join(repoDir, 'package.json'), 'utf8'));
  let script = pkg.scripts?.[scriptName];
  if (!script) throw new Error(`Missing ${scriptName} script in ${repoDir}`);
  script = script.replace(/\bpnpm\s+run\s+([\w:.-]+)/g, (_match, child) => `(${expandScript(repoDir, child, [...stack, scriptName])})`);
  if (/\bpnpm\s+run\b/.test(script)) throw new Error(`Could not safely expand pnpm run in ${repoDir}#${scriptName}`);
  return script;
}

// --ignore-scripts で保留した依存の build（esbuild など）を、link より先に流す。
// pnpm 12 の rebuild は node_modules の symlink を lock どおりに張り直すので、後に流すと差し替えた link が
// npm の版へ戻る（名前を指定した rebuild でも同じ。pnpm 11 では戻さない。12.23.0 で実測）。
// 一方で rebuild は自身の prepare（MaplatTin の build）も流し、link の前だと npm の版に対して build して落ちる。
// build はこの後で必ず明示して流すので、rebuild の間だけ自身の prepare を外す（上流の clone にも下流の根にも使う）
function rebuildPendingDependencies(repoDir) {
  const packageJsonPath = path.join(repoDir, 'package.json');
  const original = readFileSync(packageJsonPath, 'utf8');
  const pkg = JSON.parse(original);
  if (pkg.scripts?.prepare !== undefined) {
    delete pkg.scripts.prepare;
    writeFileSync(packageJsonPath, `${JSON.stringify(pkg, null, 2)}\n`);
  }
  try {
    run('pnpm', ['rebuild', '--pending'], repoDir);
  } finally {
    writeFileSync(packageJsonPath, original);
  }
}

// dist が Git 管理下の上流（Transform・Core・Tin・Atlas）も必ず build する。追跡している dist は
// src だけの commit で古くなりうるため、そのまま使うと古い dist を黙って試すことになる
for (const packageName of sorted) {
  const record = records.get(packageName);
  rebuildPendingDependencies(record.repoDir);
  for (const dependency of dependenciesOf(record)) linkPackage(record.repoDir, dependency, records.get(dependency).repoDir);
  const script = expandScript(record.repoDir, 'build');
  const env = { ...process.env, PATH: `${path.join(record.repoDir, 'node_modules/.bin')}${path.delimiter}${process.env.PATH || ''}` };
  run('bash', ['-e', '-c', script], record.repoDir, env);
  const trackedDist = capture('git', ['ls-files', '--', 'dist'], record.repoDir);
  record.distNote = trackedDist
    ? `rebuilt; ${capture('git', ['status', '--porcelain', '--', 'dist'], record.repoDir).split('\n').filter(Boolean).length} tracked dist file(s) differ from the commit`
    : 'built';
}

// 下流の rebuild も link より先に流す（理由は rebuildPendingDependencies の注記）。下流自身の prepare も同じく外す。
// MaplatTin の prepare（= build）は未公開の上流 API を型検査で使うので、link の前だと npm の版に対して落ちる
// （下流の build は CI の workflow が link の後で明示して流す）。ほかの install 系の script（MaplatEditor の
// postinstall は Electron の取得だけ）は上流に依らないので、そのまま流す
rebuildPendingDependencies(root);
for (const entry of linked) linkPackage(root, entry.package, records.get(entry.package).repoDir);
for (const cache of ['node_modules/.vite', 'node_modules/.vitest-cache']) rmSync(path.join(root, cache), { recursive: true, force: true });

// 記録する SHA が、build して link した clone と一致することを確かめる
const resolved = (parentDir, packageName) => realpathSync(path.join(parentDir, 'node_modules', ...packageName.split('/')));
for (const record of records.values()) {
  const head = capture('git', ['rev-parse', 'HEAD'], record.repoDir);
  if (head !== record.sha) throw new Error(`${record.repository} moved from ${record.sha} to ${head} during the build`);
  if (resolved(root, record.package) !== realpathSync(record.repoDir)) throw new Error(`${record.package} is not linked to its clone`);
  for (const dependency of dependenciesOf(record)) {
    if (resolved(record.repoDir, dependency) !== realpathSync(records.get(dependency).repoDir)) {
      throw new Error(`${record.package} does not resolve ${dependency} to its clone`);
    }
  }
}

const lines = ['| Package | Source | SHA | Build |', '|---|---|---|---|'];
for (const entry of entries) {
  const record = records.get(entry.package);
  if (!record) {
    lines.push(`| ${entry.package} | npm (declared) | - | - |`);
    console.log(`Kept ${entry.package} from npm (declared)`);
    continue;
  }
  lines.push(`| ${entry.package} | ${entry.repository}@${entry.ref} | ${record.sha} | ${record.distNote} |`);
  console.log(`Linked ${entry.package} <- ${entry.repository}@${record.sha} (${record.distNote})`);
}
console.log(`Build order: ${sorted.join(' -> ')}`);
const summary = process.env.GITHUB_STEP_SUMMARY;
if (summary) writeFileSync(summary, `\n### CI upstream links\n\n${lines.join('\n')}\n\nBuild order: ${sorted.join(' → ')}\n`, { flag: 'a' });
const githubEnv = process.env.GITHUB_ENV;
if (githubEnv) {
  const linkMap = Object.fromEntries([...records].map(([packageName, record]) => [packageName, record.repoDir]));
  appendFileSync(githubEnv, `MAPLAT_CI_UPSTREAM_LINKS=${JSON.stringify(linkMap)}\n`);
}
