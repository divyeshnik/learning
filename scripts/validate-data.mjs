import { pathToFileURL } from 'node:url';
import { normalizeLearningDatasets } from '../src/utils/learningData.js';
import { pathExists, readJson, readText, resolveFromRoot } from './utils/fsHelpers.mjs';

function assert(condition, message) {
  if (!condition) {
    throw new Error(message);
  }
}

function checkNodeVersion() {
  const [major, minor] = process.versions.node.split('.').map(Number);
  const ok = major > 20 || (major === 20 && minor >= 19);
  assert(
    ok,
    `Node.js >= 20.19.0 is required for Vite 7 (current: v${process.versions.node}).`
  );
}

function checkPackageAndLockfile() {
  const pkg = readJson('package.json');
  const lock = readJson('package-lock.json');

  assert(pkg.scripts?.build === 'vite build', 'package.json scripts.build must be "vite build".');
  assert(pkg.scripts?.test, 'package.json scripts.test must be defined.');
  assert(pkg.scripts?.precheck, 'package.json scripts.precheck must be defined.');
  assert(
    pkg.devDependencies?.vite || pkg.dependencies?.vite,
    'vite must be declared in package.json devDependencies or dependencies.'
  );

  const rootPkg = lock.packages?.[''];
  assert(rootPkg, 'package-lock.json is missing root package entry "".');

  for (const section of ['dependencies', 'devDependencies']) {
    const pkgDeps = pkg[section] || {};
    const lockDeps = rootPkg[section] || {};
    const pkgKeys = Object.keys(pkgDeps).sort();
    const lockKeys = Object.keys(lockDeps).sort();
    assert(
      JSON.stringify(pkgKeys) === JSON.stringify(lockKeys),
      `package-lock.json root ${section} keys (${lockKeys.join(', ')}) do not match package.json (${pkgKeys.join(', ')}).`
    );
    for (const key of pkgKeys) {
      assert(
        pkgDeps[key] === lockDeps[key],
        `package-lock.json specifier mismatch for ${key}: lock has "${lockDeps[key]}", package.json has "${pkgDeps[key]}".`
      );
    }
  }

  const lockVite = lock.packages?.['node_modules/vite'];
  assert(lockVite, 'package-lock.json is missing node_modules/vite entry.');
  assert(
    lockVite.peer !== true,
    'node_modules/vite in package-lock.json must not be marked peer-only.'
  );
}

function checkVercelAndPWA() {
  const vercel = readJson('vercel.json');
  assert(vercel.outputDirectory === 'dist', 'vercel.json outputDirectory must be "dist".');
  assert(
    Array.isArray(vercel.rewrites) &&
      vercel.rewrites.some((r) => r.destination === '/index.html'),
    'vercel.json must configure an SPA rewrite to /index.html.'
  );

  const manifest = readJson('public/manifest.webmanifest');
  assert(Boolean(manifest.name), 'public/manifest.webmanifest missing name.');
  assert(Boolean(manifest.start_url), 'public/manifest.webmanifest missing start_url.');
  assert(Array.isArray(manifest.icons) && manifest.icons.length > 0, 'manifest icons missing.');

  for (const icon of manifest.icons) {
    assert(typeof icon.src === 'string' && icon.src.startsWith('/'), `Invalid icon src: ${icon.src}`);
    const rel = `public${icon.src}`;
    assert(pathExists(rel), `Manifest icon missing at ${rel}.`);
  }

  const indexHtml = readText('index.html');
  assert(indexHtml.includes('/src/main.jsx'), 'index.html must reference /src/main.jsx.');
  assert(pathExists('src/main.jsx'), 'src/main.jsx is missing.');
  assert(indexHtml.includes('/manifest.webmanifest'), 'index.html must link manifest.webmanifest.');
  assert(pathExists('public/sw.js'), 'public/sw.js is missing.');

  const sw = readText('public/sw.js');
  assert(
    sw.includes("url.pathname === '/sw.js'"),
    'public/sw.js should bypass caching for /sw.js updates.'
  );
}

function validateCurriculumFiles() {
  const reactData = readJson('react.json');
  const nodeData = readJson('node.json');

  assert(Array.isArray(reactData) && reactData.length > 0, 'react.json must be a non-empty array.');
  assert(Array.isArray(nodeData) && nodeData.length > 0, 'node.json must be a non-empty array.');

  const normalized = normalizeLearningDatasets([
    { id: 'react', label: 'React', data: reactData },
    { id: 'node', label: 'Node.js', data: nodeData },
  ]);

  assert(normalized.topics.length > 0, 'Normalized dataset has zero topics.');
  assert(
    normalized.topics.length === normalized.topicMap.size,
    `Duplicate topic IDs detected: ${normalized.topics.length} topics vs ${normalized.topicMap.size} unique IDs.`
  );

  let warningCount = 0;
  for (const topic of normalized.topics) {
    assert(Boolean(topic.title.trim()), `Topic ${topic.id} has an empty title.`);
    assert(Boolean(topic.explanation.trim()), `Topic "${topic.title}" has an empty explanation.`);
    assert(
      Boolean(topic.oneLineRevision.trim()),
      `Topic "${topic.title}" has an empty oneLineRevision.`
    );
    if (/[\[{;)]n {2,}/.test(topic.code)) {
      warningCount += 1;
    }
  }

  return {
    phasesCount: normalized.phases.length,
    topicsCount: normalized.topics.length,
    codeNewlineWarnings: warningCount,
  };
}

export function runValidation() {
  checkNodeVersion();
  checkPackageAndLockfile();
  checkVercelAndPWA();
  const stats = validateCurriculumFiles();

  console.log(
    `[validate-data] OK: ${stats.phasesCount} phases, ${stats.topicsCount} topics validated.`
  );
  if (stats.codeNewlineWarnings > 0) {
    console.warn(
      `[validate-data] Note: ${stats.codeNewlineWarnings} topic code snippets contain literal "{n  " or "[n  " sequences (non-blocking).`
    );
  }
}

const isMain =
  process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url;

if (isMain) {
  try {
    runValidation();
  } catch (err) {
    console.error(`[validate-data] FAILED: ${err.message}`);
    process.exit(1);
  }
}
