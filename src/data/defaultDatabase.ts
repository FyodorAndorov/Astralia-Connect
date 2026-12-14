import type { SiteDatabase } from '../types/content.ts';
import { DEFAULT_ADMIN_PASSCODE_HASH } from '../utils/crypto.ts';

/**
 * Clean blank starter database for Astralia Connect.
 * Contains zero pre-filled demo mods, updates, ads, wiki entries, articles, or hub items
 * so the site administrator can populate everything cleanly from scratch via the Admin CMS.
 */
export const DEFAULT_DATABASE: SiteDatabase = {
  schemaVersion: 2,
  lastModified: '2026-12-14T14:00:00.000Z',
  settings: {
    siteName: 'Astralia Connect',
    tagline: 'ศูนย์รวมมอด อัพเดทโปรแกรม โฆษณา สารานุกรม และบทความ',
    heroBadge: 'Astralia Connect · ศูนย์รวมมอด โปรแกรม สารานุกรม และบทความ',
    heroTitle: 'ยินดีต้อนรับสู่ Astralia Connect',
    heroSubtitle:
      'เว็บไซต์ศูนย์รวมมอด อัพเดทโปรแกรมและเครื่องมือ โฆษณาประชาสัมพันธ์ สารานุกรม บทความ และเนื้อหาชุมชน ครบจบในที่เดียว',
    footerDescription:
      'Astralia Connect — เว็บไซต์ศูนย์รวมมอด อัพเดทโปรแกรม สารานุกรม บทความ และชุมชนออนไลน์',
    githubOwner: 'FyodorAndorov',
    githubRepo: 'Astralia-Connect',
    githubBranch: 'main',
    githubDataPath: 'public/data',
    githubUploadPath: 'public/uploads',
    discordUrl: 'https://discord.gg/6DVnT8fMHA',
    githubOrgUrl: 'https://github.com/FyodorAndorov/Astralia-Connect',
    contactEmail: 'fyodorandorov1@gmail.com',
    adminPasscodeHash: DEFAULT_ADMIN_PASSCODE_HASH,
    isDefaultPasscode: true,
    enableAds: true,
    enableCommunitySubmissions: true,
    defaultLanguage: 'th',
  },
  mods: [],
  programs: [],
  updates: [],
  ads: [],
  encyclopediaCategories: [],
  encyclopedia: [],
  articles: [],
  resources: [],
  faqs: [],
  statuses: [],
  announcements: [],
  customSections: [],
};
