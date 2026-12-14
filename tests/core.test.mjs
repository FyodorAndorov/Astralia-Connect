import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

import { DEFAULT_DATABASE } from '../src/data/defaultDatabase.ts';
import { rewriteDatabaseUploadUrls } from '../src/services/githubSync.ts';
import {
  DEFAULT_ADMIN_PASSCODE,
  DEFAULT_ADMIN_PASSCODE_HASH,
  base64ToUtf8,
  sha256Hex,
  utf8ToBase64,
} from '../src/utils/crypto.ts';
import {
  estimateReadTime,
  formatBytes,
  isAdWithinSchedule,
  slugify,
} from '../src/utils/format.ts';
import { extractTocHeadings, renderMarkdownToHtml } from '../src/utils/markdown.ts';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');

test('Default admin passcode SHA-256 hash matches exact passcode', async () => {
  const computed = await sha256Hex(DEFAULT_ADMIN_PASSCODE);
  assert.equal(computed, DEFAULT_ADMIN_PASSCODE_HASH);
  assert.equal(computed.length, 64);
});

test('DEFAULT_DATABASE starter template is cleanly blank', () => {
  assert.deepEqual(DEFAULT_DATABASE.mods, []);
  assert.deepEqual(DEFAULT_DATABASE.programs, []);
  assert.deepEqual(DEFAULT_DATABASE.updates, []);
  assert.deepEqual(DEFAULT_DATABASE.ads, []);
  assert.deepEqual(DEFAULT_DATABASE.encyclopediaCategories, []);
  assert.deepEqual(DEFAULT_DATABASE.encyclopedia, []);
  assert.deepEqual(DEFAULT_DATABASE.articles, []);
  assert.deepEqual(DEFAULT_DATABASE.resources, []);
  assert.deepEqual(DEFAULT_DATABASE.faqs, []);
  assert.deepEqual(DEFAULT_DATABASE.statuses, []);
  assert.deepEqual(DEFAULT_DATABASE.announcements, []);
  assert.equal(DEFAULT_DATABASE.settings.adminPasscodeHash, DEFAULT_ADMIN_PASSCODE_HASH);
});

test('UTF-8 Base64 roundtrip preserves Thai text for GitHub API commits', () => {
  const thaiSample = 'Astralia Connect — คลังมอด อัพเดทโปรแกรม โฆษณา สารานุกรม และบทความ ✨';
  const encoded = utf8ToBase64(thaiSample);
  const decoded = base64ToUtf8(encoded);
  assert.equal(decoded, thaiSample);
});

test('Markdown renderer escapes raw HTML/XSS while rendering rich blocks & wiki links', () => {
  const md = [
    '## หัวข้อทดสอบ',
    '',
    'ข้อความ **หนา** และ `code` พร้อมลิงก์ [[astralia-mod-loader|Mod Loader]]',
    '',
    '<script>alert("xss")</script>',
    '',
    '| คอลัมน์ A | คอลัมน์ B |',
    '| --- | --- |',
    '| 1 | 2 |',
  ].join('\n');

  const html = renderMarkdownToHtml(md);
  assert.ok(html.includes('<h2 id="หัวข้อทดสอบ">หัวข้อทดสอบ</h2>'));
  assert.ok(html.includes('<strong>หนา</strong>'));
  assert.ok(html.includes('href="#/encyclopedia/astralia-mod-loader"'));
  assert.ok(html.includes('<table>'));
  assert.ok(!html.includes('<script>'));
  assert.ok(html.includes('&lt;script&gt;'));
});

test('TOC heading extractor extracts H2 and H3 headings and ignores code fences', () => {
  const md = [
    '## บทนำ',
    '```md',
    '## ไม่ใช่หัวข้อจริง',
    '```',
    '### รายละเอียดย่อย',
    '## สรุป',
  ].join('\n');
  const toc = extractTocHeadings(md);
  assert.equal(toc.length, 3);
  assert.equal(toc[0].text, 'บทนำ');
  assert.equal(toc[1].level, 3);
  assert.equal(toc[2].text, 'สรุป');
});

test('Formatting & scheduling utilities work accurately for Thai and Latin text', () => {
  assert.equal(formatBytes(0), '0 B');
  assert.equal(formatBytes(1024 * 1024 * 14.5), '14.5 MB');
  assert.equal(slugify('Astralia Prism UI v2.4!'), 'astralia-prism-ui-v24');
  assert.equal(slugify('สารานุกรม มอด ไทย'), 'สารานุกรม-มอด-ไทย');
  assert.ok(estimateReadTime('ทดสอบบทความภาษาไทยที่มีความยาวระดับหนึ่ง '.repeat(40)) >= 2);
  assert.equal(isAdWithinSchedule('2020-01-01', '2099-12-31'), true);
  assert.equal(isAdWithinSchedule('2099-01-01', '2099-12-31'), false);
});

test('rewriteDatabaseUploadUrls replaces base64 preview URLs with clean relative GitHub paths', () => {
  const db = JSON.parse(JSON.stringify(DEFAULT_DATABASE));
  const fakeDataUrl = 'data:image/webp;base64,UklGRh4AAABXRUJQVlA4TBEAAAAvAAAAAAfQ//73v/+BiOh/AAA=';
  db.mods.push({
    id: 'mod-test',
    slug: 'mod-test',
    title: 'Test Mod',
    tagline: '',
    description: '',
    category: 'General',
    tags: [],
    author: 'Admin',
    license: 'MIT',
    compatibility: [],
    requirements: [],
    coverImage: fakeDataUrl,
    screenshots: [],
    versions: [],
    downloads: 0,
    likes: 0,
    status: 'published',
    featured: false,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  });

  const rewritten = rewriteDatabaseUploadUrls(db, [
    {
      id: 'u1',
      path: 'public/uploads/mods/prism-new.webp',
      fileName: 'prism-new.webp',
      base64Content: 'UklGRg==',
      mimeType: 'image/webp',
      sizeBytes: 1234,
      addedAt: new Date().toISOString(),
      previewDataUrl: fakeDataUrl,
      publicRelativeUrl: './uploads/mods/prism-new.webp',
    },
  ]);

  assert.equal(rewritten.mods[0].coverImage, './uploads/mods/prism-new.webp');
  assert.equal(db.mods[0].coverImage, fakeDataUrl, 'original object should remain unchanged');
});

test('Live public/data/database.json has valid schema and GitHub Pages files exist', () => {
  const dbPath = path.join(rootDir, 'public', 'data', 'database.json');
  assert.ok(fs.existsSync(dbPath), 'public/data/database.json should exist');
  const db = JSON.parse(fs.readFileSync(dbPath, 'utf8'));

  // Schema checks only — allows user to freely add/remove items and change admin passcode from live CMS!
  assert.ok(db && typeof db === 'object');
  assert.ok(db.settings && typeof db.settings.siteName === 'string');
  assert.ok(typeof db.settings.adminPasscodeHash === 'string' && db.settings.adminPasscodeHash.length === 64);
  assert.ok(Array.isArray(db.mods));
  assert.ok(Array.isArray(db.updates));
  assert.ok(Array.isArray(db.ads));
  assert.ok(Array.isArray(db.encyclopediaCategories));
  assert.ok(Array.isArray(db.encyclopedia));
  assert.ok(Array.isArray(db.articles));
  assert.ok(Array.isArray(db.resources));
  assert.ok(Array.isArray(db.faqs));
  assert.ok(Array.isArray(db.statuses));
  assert.ok(Array.isArray(db.announcements));

  // Verify required GitHub Pages deployment files
  assert.ok(fs.existsSync(path.join(rootDir, '.github', 'workflows', 'deploy.yml')));
  assert.ok(fs.existsSync(path.join(rootDir, 'public', '.nojekyll')));
  assert.ok(fs.existsSync(path.join(rootDir, 'public', '404.html')));
  assert.ok(fs.existsSync(path.join(rootDir, 'public', 'favicon.svg')));
  assert.ok(fs.existsSync(path.join(rootDir, 'public', 'images', 'hero-astralia.jpg')));
  assert.ok(fs.existsSync(path.join(rootDir, 'README.md')));
  assert.ok(fs.existsSync(path.join(rootDir, 'LICENSE')));
});
