import { spawn, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const distDir = path.join(rootDir, 'dist');

if (!fs.existsSync(path.join(distDir, 'index.html'))) {
  throw new Error('dist/index.html not found — run `npm run build` first.');
}

const port = 4179;
const viteBin = path.join(rootDir, 'node_modules', 'vite', 'bin', 'vite.js');
const srv = spawn(process.execPath, [viteBin, 'preview', '--port', String(port), '--host', '127.0.0.1', '--strictPort'], {
  cwd: rootDir,
  stdio: 'ignore',
});

async function waitForServer(url, retries = 25) {
  for (let i = 0; i < retries; i++) {
    try {
      const res = await fetch(url);
      if (res.ok) return;
    } catch {
      // retry
    }
    await new Promise((r) => setTimeout(r, 200));
  }
  throw new Error('Preview server failed to start within timeout');
}

try {
  const baseUrl = `http://127.0.0.1:${port}/`;
  await waitForServer(baseUrl);

  const htmlRes = await fetch(baseUrl);
  const html = await htmlRes.text();
  const assetRefs = [...html.matchAll(/(?:src|href)="(\.\/[^"]+)"/g)].map((m) =>
    m[1].replace(/^\.\//, '')
  );

  const distAssets = fs.readdirSync(path.join(distDir, 'assets')).map((f) => `assets/${f}`);

  const endpoints = [
    '',
    '404.html',
    'favicon.svg',
    'data/database.json',
    'data/mods.json',
    'data/programs.json',
    'data/updates.json',
    'data/ads.json',
    'data/encyclopedia.json',
    'data/articles.json',
    'data/hub.json',
    'data/settings.json',
    'images/hero-astralia.jpg',
    'images/mod-prism-ui.jpg',
    'images/mod-aurora-shaders.jpg',
    'images/mod-starforge-core.jpg',
    'images/article-cloud-sync.jpg',
    'images/banner-astralia-promo.jpg',
    ...assetRefs,
    ...distAssets,
  ];

  const unique = [...new Set(endpoints)];
  for (const ep of unique) {
    const res = await fetch(baseUrl + ep);
    const buf = await res.arrayBuffer();
    if (res.status !== 200 || buf.byteLength === 0) {
      throw new Error(`Failed endpoint /${ep}: status=${res.status}, bytes=${buf.byteLength}`);
    }
  }

  const dbRes = await fetch(baseUrl + 'data/database.json');
  const db = await dbRes.json();
  console.log(`VERIFIED ALL ${unique.length} PRODUCTION ENDPOINTS (HTTP 200, non-empty)`);
  console.log(
    `DATA COUNTS: mods=${db.mods.length}, updates=${db.updates.length}, ads=${db.ads.length}, wiki=${db.encyclopedia.length}, articles=${db.articles.length}, resources=${db.resources.length}, faqs=${db.faqs.length}`
  );
} finally {
  if (process.platform === 'win32' && srv.pid) {
    spawnSync('taskkill', ['/pid', String(srv.pid), '/f', '/t'], { stdio: 'ignore' });
  } else {
    try {
      srv.kill('SIGTERM');
    } catch {
      // ignore
    }
  }
}
process.exit(0);
