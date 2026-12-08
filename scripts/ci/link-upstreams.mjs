#!/usr/bin/env node
import { appendFileSync, cpSync, existsSync, mkdirSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';

const root = process.cwd();
const configPath = path.join(root, 'ci/upstream-links.json');
const entries = JSON.parse(readFileSync(configPath, 'utf8'));
if (!Array.isArray(entries)) throw new Error('ci/upstream-links.json must contain an array');
if (entries.length === 0) {
  console.log('ci/upstream-links.json is empty; installed npm dependencies are unchanged.');
  process.exit(0);
}

const names = new Set();
for (const entry of entries) {
  if (!entry || !/^@[a-z0-9._-]+\/[a-z0-9._-]+$/i.test(entry.package)) throw new Error(`Invalid package name: ${entry?.package}`);
  if (names.has(entry.package)) throw new Error(`Duplicate package: ${entry.package}`);
  names.add(entry.package);
  if (!/^code4history\/[A-Za-z0-9_.-]+$/.test(entry.repository)) throw new Error(`Only public code4history repositories are allowed: ${entry.repository}`);
  if (entry.ref !== 'master') throw new Error(`Only the public master ref is allowed for ${entry.package}`);
}

const tempBase = process.env.RUNNER_TEMP || os.tmpdir();
const cloneRoot = path.join(tempBase, 'upstreams', path.basename(root));
rmSync(cloneRoot, { recursive: true, force: true });
mkdirSync(cloneRoot, { recursive: true });
const records = new Map();
const run = (command, args, cwd, env = process.env) => {
  console.log(`$ ${command} ${args.join(' ')}`);
  const result = spawnSync(command, args, { cwd, env, stdio: 'inherit' });
  if (result.error) throw result.error;
  if (result.status !== 0) throw new Error(`${command} exited with ${result.status}`);
};

for (const entry of entries) {
  const repoDir = path.join(cloneRoot, entry.repository.split('/')[1]);
  run('git', ['clone', '--depth', '1', '--branch', entry.ref, `https://github.com/${entry.repository}.git`, repoDir], cloneRoot);
  const sha = spawnSync('git', ['rev-parse', 'HEAD'], { cwd: repoDir, encoding: 'utf8' }).stdout.trim();
  const packageJson = JSON.parse(readFileSync(path.join(repoDir, 'package.json'), 'utf8'));
  if (packageJson.name !== entry.package) throw new Error(`${entry.repository} package name is ${packageJson.name}, expected ${entry.package}`);
  const workspaceConfig = path.join(repoDir, 'ci/pnpm-workspace.ci.yaml');
  if (!existsSync(workspaceConfig)) throw new Error(`${entry.repository} has no ci/pnpm-workspace.ci.yaml`);
  cpSync(workspaceConfig, path.join(repoDir, 'pnpm-workspace.yaml'));
  run('pnpm', ['install', '--frozen-lockfile', '--ignore-scripts'], repoDir);
  records.set(entry.package, { ...entry, repoDir, sha, packageJson });
}

function linkPackage(parentDir, packageName, targetDir) {
  const dest = path.join(parentDir, 'node_modules', ...packageName.split('/'));
  mkdirSync(path.dirname(dest), { recursive: true });
  rmSync(dest, { recursive: true, force: true });
  symlinkSync(targetDir, dest, 'dir');
}

function dependenciesOf(record) {
  const deps = new Set();
  for (const field of ['dependencies', 'optionalDependencies', 'peerDependencies']) {
    for (const name of Object.keys(record.packageJson[field] || {})) if (records.has(name)) deps.add(name);
  }
  return deps;
}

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
for (const entry of entries) visit(entry.package);

function expandScript(repoDir, scriptName, stack = []) {
  if (stack.includes(scriptName)) throw new Error(`Cyclic build scripts: ${[...stack, scriptName].join(' -> ')}`);
  const pkg = JSON.parse(readFileSync(path.join(repoDir, 'package.json'), 'utf8'));
  let script = pkg.scripts?.[scriptName];
  if (!script) throw new Error(`Missing ${scriptName} script in ${repoDir}`);
  script = script.replace(/\bpnpm\s+run\s+([\w:.-]+)/g, (_match, child) => `(${expandScript(repoDir, child, [...stack, scriptName])})`);
  if (/\bpnpm\s+run\b/.test(script)) throw new Error(`Could not safely expand pnpm run in ${repoDir}#${scriptName}`);
  return script;
}

for (const packageName of sorted) {
  const record = records.get(packageName);
  for (const dependency of dependenciesOf(record)) linkPackage(record.repoDir, dependency, records.get(dependency).repoDir);
  run('pnpm', ['rebuild', '--pending'], record.repoDir);
  const trackedDist = spawnSync('git', ['ls-files', '--', 'dist'], { cwd: record.repoDir, encoding: 'utf8' }).stdout.trim();
  if (!trackedDist) {
    const script = expandScript(record.repoDir, 'build');
    const env = { ...process.env, PATH: `${path.join(record.repoDir, 'node_modules/.bin')}${path.delimiter}${process.env.PATH || ''}` };
    run('bash', ['-e', '-c', script], record.repoDir, env);
  }
}

for (const entry of entries) linkPackage(root, entry.package, records.get(entry.package).repoDir);
run('pnpm', ['rebuild', '--pending'], root);
for (const cache of ['node_modules/.vite', 'node_modules/.vitest-cache']) rmSync(path.join(root, cache), { recursive: true, force: true });

const lines = ['| Package | Repository | Ref | SHA |', '|---|---|---|---|'];
for (const entry of entries) {
  const record = records.get(entry.package);
  const line = `| ${entry.package} | ${entry.repository} | ${entry.ref} | ${record.sha} |`;
  lines.push(line);
  console.log(`Linked ${entry.package} <- ${entry.repository}@${record.sha}`);
}
const summary = process.env.GITHUB_STEP_SUMMARY;
if (summary) writeFileSync(summary, `\n### CI upstream links\n\n${lines.join('\n')}\n`, { flag: 'a' });
const githubEnv = process.env.GITHUB_ENV;
if (githubEnv) {
  const linkMap = Object.fromEntries([...records].map(([packageName, record]) => [packageName, record.repoDir]));
  appendFileSync(githubEnv, `MAPLAT_CI_UPSTREAM_LINKS=${JSON.stringify(linkMap)}\n`);
}
