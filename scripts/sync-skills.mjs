import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const REPO_RE = /^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/;
const NAME_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const REF_RE = /^[A-Za-z0-9._/-]+$/;

function parseArgs(argv) {
  const opts = { source: '', localRoot: '', dryRun: false, allowMissing: false };
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '--source') opts.source = argv[++i] ?? '';
    else if (arg === '--local-root') opts.localRoot = argv[++i] ?? '';
    else if (arg === '--dry-run') opts.dryRun = true;
    else if (arg === '--allow-missing') opts.allowMissing = true;
    else throw new Error(`Unknown argument: ${arg}`);
  }
  return opts;
}

function assertSafeRelPath(rel, mustBeUnderSkills) {
  if (typeof rel !== 'string' || !rel || path.isAbsolute(rel)) {
    throw new Error(`Invalid relative path: ${rel}`);
  }
  const normalized = rel.replace(/\\/g, '/');
  if (normalized.split('/').some(part => !part || part === '.' || part === '..')) {
    throw new Error(`Unsafe path segment in: ${rel}`);
  }
  if (mustBeUnderSkills && !normalized.startsWith('skills/')) {
    throw new Error(`Target path must stay under skills/: ${rel}`);
  }
  return normalized;
}

function listFiles(dir, base = dir) {
  const entries = fs.readdirSync(dir, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name, 'en'));
  const files = [];
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    const stat = fs.lstatSync(full);
    if (stat.isSymbolicLink()) {
      throw new Error(`Refusing symlink in skill directory: ${full}`);
    }
    if (stat.isDirectory()) {
      files.push(...listFiles(full, base));
    } else if (stat.isFile()) {
      files.push(path.relative(base, full).replace(/\\/g, '/'));
    } else {
      throw new Error(`Unsupported file type in skill directory: ${full}`);
    }
  }
  return files;
}

function digestDirectory(dir, files) {
  const hash = createHash('sha256');
  for (const rel of files) {
    hash.update(rel);
    hash.update('\0');
    hash.update(fs.readFileSync(path.join(dir, rel)));
    hash.update('\0');
  }
  return hash.digest('hex');
}

function git(args, cwd) {
  return execFileSync('git', args, {
    cwd,
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'pipe'],
    env: { ...process.env, GIT_TERMINAL_PROMPT: '0', GIT_ALLOW_PROTOCOL: 'https' },
  }).trim();
}

function readJsonIfExists(file, fallback) {
  if (!fs.existsSync(file)) return fallback;
  return JSON.parse(fs.readFileSync(file, 'utf8'));
}

function main() {
  const opts = parseArgs(process.argv.slice(2));
  const configPath = path.join(root, 'sync-sources.json');
  const manifestPath = path.join(root, 'sync-manifest.json');
  const config = JSON.parse(fs.readFileSync(configPath, 'utf8'));
  if (!config || !Array.isArray(config.sources)) {
    throw new Error('sync-sources.json must contain a sources array');
  }

  const existingManifest = readJsonIfExists(manifestPath, { version: 1, skills: {} });
  const nextSkills = { ...(existingManifest.skills || {}) };
  const selected = config.sources.filter(src => !opts.source || src.name === opts.source);
  if (opts.source && !selected.length) {
    throw new Error(`Source not found in sync-sources.json: ${opts.source}`);
  }

  const configuredNames = new Set(config.sources.map(s => s.name));
  for (const oldName of Object.keys(nextSkills)) {
    if (!configuredNames.has(oldName)) {
      const stale = nextSkills[oldName];
      const stalePath = stale?.targetPath ? path.join(root, assertSafeRelPath(stale.targetPath, true)) : null;
      console.log(`Removing retired synced skill: ${oldName}`);
      if (!opts.dryRun && stalePath && fs.existsSync(stalePath)) {
        fs.rmSync(stalePath, { recursive: true, force: true });
      }
      delete nextSkills[oldName];
    }
  }

  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'skills-sync-'));
  let changed = false;
  let missing = 0;

  try {
    for (const src of selected) {
      if (!NAME_RE.test(src.name)) throw new Error(`Invalid skill name: ${src.name}`);
      if (!REPO_RE.test(src.repo)) throw new Error(`Invalid repo slug: ${src.repo}`);
      if (!REF_RE.test(src.ref) || src.ref.includes('..')) throw new Error(`Invalid ref: ${src.ref}`);
      const sourceRel = assertSafeRelPath(src.sourcePath, false);
      const targetRel = assertSafeRelPath(src.targetPath, true);

      let checkoutDir;
      let commit;
      if (opts.localRoot) {
        const repoName = src.repo.split('/')[1];
        checkoutDir = path.join(path.resolve(opts.localRoot), repoName);
        if (!fs.existsSync(checkoutDir)) {
          const msg = `Local repo not found: ${checkoutDir}`;
          if (opts.allowMissing) {
            console.log(`SKIP (${src.name}): ${msg}`);
            missing++;
            continue;
          }
          throw new Error(msg);
        }
        commit = execFileSync('git', ['rev-parse', 'HEAD'], { cwd: checkoutDir, encoding: 'utf8' }).trim();
      } else {
        checkoutDir = path.join(tmp, src.name);
        const url = `https://github.com/${src.repo}.git`;
        git(['clone', '--depth', '1', '--branch', src.ref, '--single-branch', '--config', 'core.hooksPath=/dev/null', url, checkoutDir]);
        commit = git(['rev-parse', 'HEAD'], checkoutDir);
      }

      const sourceDir = path.join(checkoutDir, sourceRel);
      const entryFile = path.join(sourceDir, 'SKILL.md');
      if (!fs.existsSync(entryFile)) {
        const msg = `${src.repo}@${src.ref}:${sourceRel}/SKILL.md not found`;
        if (opts.allowMissing) {
          console.log(`SKIP (${src.name}): ${msg}`);
          missing++;
          continue;
        }
        throw new Error(msg);
      }

      const files = listFiles(sourceDir);
      const contentHash = digestDirectory(sourceDir, files);
      const targetDir = path.join(root, targetRel);
      const targetExists = fs.existsSync(targetDir);
      const targetHash = targetExists ? digestDirectory(targetDir, listFiles(targetDir)) : '';
      const prev = nextSkills[src.name];

      if (targetHash === contentHash && prev?.commit === commit && prev?.repo === src.repo && prev?.sourcePath === sourceRel && prev?.targetPath === targetRel) {
        console.log(`UNCHANGED: ${src.name} (${commit.slice(0, 7)})`);
        continue;
      }

      console.log(`${targetExists ? 'UPDATE' : 'ADD'}: ${src.name} from ${src.repo}@${commit.slice(0, 7)} (${files.length} file(s))`);
      changed = true;
      if (!opts.dryRun) {
        const stageDir = `${targetDir}.sync-tmp`;
        fs.rmSync(stageDir, { recursive: true, force: true });
        fs.mkdirSync(stageDir, { recursive: true });
        for (const rel of files) {
          const dest = path.join(stageDir, rel);
          fs.mkdirSync(path.dirname(dest), { recursive: true });
          fs.copyFileSync(path.join(sourceDir, rel), dest);
        }
        fs.rmSync(targetDir, { recursive: true, force: true });
        fs.renameSync(stageDir, targetDir);
      }

      nextSkills[src.name] = {
        repo: src.repo,
        ref: src.ref,
        sourcePath: sourceRel,
        targetPath: targetRel,
        commit,
        sha256: contentHash,
      };
    }
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }

  const orderedSkills = Object.fromEntries(
    Object.keys(nextSkills).sort((a, b) => a.localeCompare(b, 'en')).map(key => [key, nextSkills[key]])
  );
  const manifestContent = JSON.stringify({ version: 1, skills: orderedSkills }, null, 2) + '\n';
  const prevRaw = fs.existsSync(manifestPath) ? fs.readFileSync(manifestPath, 'utf8') : '';

  if (!opts.dryRun && (changed || manifestContent !== prevRaw)) {
    fs.writeFileSync(manifestPath, manifestContent, 'utf8');
    console.log('Updated sync-manifest.json');
  }
  console.log(`Done: changed=${changed}, missing=${missing}, dryRun=${opts.dryRun}`);
}

main();
