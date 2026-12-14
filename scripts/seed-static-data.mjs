import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const dataDir = path.join(rootDir, 'public', 'data');

// Import TypeScript source directly (Node 22.6+/26 supports TS stripping natively)
const { DEFAULT_DATABASE } = await import('../src/data/defaultDatabase.ts');

fs.mkdirSync(dataDir, { recursive: true });

const files = {
  'database.json': DEFAULT_DATABASE,
  'mods.json': DEFAULT_DATABASE.mods,
  'programs.json': DEFAULT_DATABASE.programs || [],
  'updates.json': DEFAULT_DATABASE.updates,
  'ads.json': DEFAULT_DATABASE.ads,
  'encyclopedia.json': {
    categories: DEFAULT_DATABASE.encyclopediaCategories,
    entries: DEFAULT_DATABASE.encyclopedia,
  },
  'articles.json': DEFAULT_DATABASE.articles,
  'hub.json': {
    resources: DEFAULT_DATABASE.resources,
    faqs: DEFAULT_DATABASE.faqs,
    statuses: DEFAULT_DATABASE.statuses,
    announcements: DEFAULT_DATABASE.announcements,
    customSections: DEFAULT_DATABASE.customSections || [],
  },
  'settings.json': DEFAULT_DATABASE.settings,
};

for (const [fileName, payload] of Object.entries(files)) {
  const target = path.join(dataDir, fileName);
  fs.writeFileSync(target, JSON.stringify(payload, null, 2) + '\n', 'utf8');
  console.log(`Generated public/data/${fileName}`);
}
