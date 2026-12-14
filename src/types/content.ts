export type PublishStatus = 'published' | 'draft' | 'archived';

export interface ModVersion {
  id: string;
  version: string;
  releaseDate: string;
  changelog: string;
  fileName: string;
  fileSizeBytes: number;
  sha256: string;
  downloadUrl: string;
  gameVersion: string;
  isLatest: boolean;
  downloads: number;
  /** Optional relative repo path when uploaded through Admin Panel */
  uploadedPath?: string;
}

export interface ModItem {
  id: string;
  slug: string;
  title: string;
  tagline: string;
  description: string;
  /** Optional game or target platform name, e.g. Europa Universalis IV, Minecraft */
  gameName?: string;
  category: string;
  tags: string[];
  author: string;
  authorRole?: string;
  license: string;
  compatibility: string[];
  requirements: string[];
  coverImage: string;
  screenshots: string[];
  versions: ModVersion[];
  downloads: number;
  likes: number;
  status: PublishStatus;
  featured: boolean;
  repoUrl?: string;
  createdAt: string;
  updatedAt: string;
}

export type ChangelogType = 'added' | 'improved' | 'fixed' | 'security' | 'breaking';
export type ReleaseChannel = 'stable' | 'beta' | 'alpha' | 'hotfix';
export type DownloadPlatform = 'Windows' | 'macOS' | 'Linux' | 'Android' | 'Portable' | 'Web' | 'Source';

export interface ChangelogEntry {
  id: string;
  type: ChangelogType;
  text: string;
}

export interface DownloadArtifact {
  id: string;
  platform: DownloadPlatform;
  label: string;
  fileName: string;
  fileSizeBytes: number;
  sha256: string;
  url: string;
}

export interface SoftwareUpdate {
  id: string;
  slug: string;
  productName: string;
  version: string;
  channel: ReleaseChannel;
  title: string;
  summary: string;
  releaseDate: string;
  highlights: string[];
  changelog: ChangelogEntry[];
  downloads: DownloadArtifact[];
  notes: string;
  featured: boolean;
  status: 'published' | 'draft';
  releaseUrl?: string;
}

export interface ProgramVersion {
  id: string;
  version: string;
  channel: ReleaseChannel;
  title: string;
  summary: string;
  releaseDate: string;
  changelog: ChangelogEntry[];
  downloads: DownloadArtifact[];
  notes: string;
  releaseUrl?: string;
  isLatest: boolean;
}

export interface ProgramItem {
  id: string;
  slug: string;
  name: string;
  tagline: string;
  category: string;
  author: string;
  license: string;
  websiteUrl?: string;
  coverImage: string;
  screenshots: string[];
  /** Key capabilities & features shown prominently to visitors */
  features: string[];
  /** System requirements e.g. Windows 10/11 64-bit */
  systemRequirements: string[];
  /** Detailed documentation / installation guide in Markdown */
  description: string;
  tags: string[];
  /** Ordered newest first; publishing a new version replaces the active latest version while preserving changelog history */
  versions: ProgramVersion[];
  downloadsCount: number;
  featured: boolean;
  status: 'published' | 'draft';
  createdAt: string;
  updatedAt: string;
}

export type AdSlot =
  | 'top-announcement'
  | 'home-hero-banner'
  | 'home-mid-leaderboard'
  | 'sidebar-card'
  | 'article-inline';

export type AdStyle = 'image-clean' | 'image' | 'sky-gradient' | 'royal-gradient' | 'ice-glass';

export interface AdItem {
  id: string;
  title: string;
  subtitle: string;
  badgeText: string;
  ctaText: string;
  targetUrl: string;
  slot: AdSlot;
  style: AdStyle;
  imageUrl?: string;
  active: boolean;
  priority: number;
  startDate?: string;
  endDate?: string;
  clicks: number;
  impressions: number;
  createdAt: string;
  updatedAt: string;
}

export interface EncyclopediaCategory {
  id: string;
  slug: string;
  name: string;
  description: string;
  icon: 'book' | 'cpu' | 'sparkles' | 'globe' | 'shield' | 'layers';
  accent: 'sky' | 'blue' | 'indigo' | 'cyan';
}

export interface InfoboxField {
  label: string;
  value: string;
}

export interface EncyclopediaEntry {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  categoryId: string;
  summary: string;
  content: string;
  infobox: InfoboxField[];
  tags: string[];
  relatedSlugs: string[];
  coverImage?: string;
  author: string;
  status: 'published' | 'draft';
  featured: boolean;
  views: number;
  createdAt: string;
  updatedAt: string;
}

export interface ArticleItem {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  content: string;
  category: string;
  tags: string[];
  author: string;
  authorRole: string;
  coverImage: string;
  readTimeMinutes: number;
  featured: boolean;
  status: 'published' | 'draft';
  likes: number;
  views: number;
  publishedAt: string;
  updatedAt: string;
}

export interface CommunityResource {
  id: string;
  title: string;
  description: string;
  url: string;
  category: 'tool' | 'guide' | 'community' | 'partner' | 'download';
  badge: string;
  icon: 'compass' | 'code' | 'message' | 'sparkles' | 'download' | 'shield' | 'globe' | 'zap';
  featured: boolean;
  active: boolean;
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
  category: string;
  order: number;
  active: boolean;
}

export interface ServiceStatusItem {
  id: string;
  name: string;
  description: string;
  status: 'operational' | 'degraded' | 'maintenance';
  uptime: string;
  updatedAt: string;
}

export interface CustomAnnouncement {
  id: string;
  title: string;
  body: string;
  type: 'info' | 'event' | 'warning' | 'release';
  date: string;
  pinned: boolean;
  active: boolean;
  linkUrl?: string;
  linkLabel?: string;
}

export interface CustomSectionItem {
  id: string;
  slug: string;
  title: string;
  badge: string;
  summary: string;
  content: string;
  coverImage?: string;
  active: boolean;
  updatedAt: string;
}

export interface SiteSettings {
  siteName: string;
  tagline: string;
  heroBadge: string;
  heroTitle: string;
  heroSubtitle: string;
  footerDescription: string;
  githubOwner: string;
  githubRepo: string;
  githubBranch: string;
  githubDataPath: string;
  githubUploadPath: string;
  discordUrl: string;
  githubOrgUrl: string;
  contactEmail: string;
  adminPasscodeHash: string;
  isDefaultPasscode: boolean;
  enableAds: boolean;
  enableCommunitySubmissions: boolean;
  defaultLanguage: 'th' | 'en';
}

export interface PendingUploadFile {
  id: string;
  path: string;
  fileName: string;
  base64Content: string;
  mimeType: string;
  sizeBytes: number;
  addedAt: string;
  /** Temporary browser preview Data URL replaced with publicRelativeUrl upon GitHub publish */
  previewDataUrl?: string;
  /** Relative URL served by GitHub Pages after commit, e.g. ./uploads/mods/cover.webp */
  publicRelativeUrl?: string;
}

export interface AdminActivityLog {
  id: string;
  action: 'create' | 'update' | 'delete' | 'publish' | 'settings' | 'upload';
  section: string;
  targetTitle: string;
  timestamp: string;
}

export interface SiteDatabase {
  schemaVersion: number;
  lastModified: string;
  settings: SiteSettings;
  mods: ModItem[];
  programs?: ProgramItem[];
  updates: SoftwareUpdate[];
  ads: AdItem[];
  encyclopediaCategories: EncyclopediaCategory[];
  encyclopedia: EncyclopediaEntry[];
  articles: ArticleItem[];
  resources: CommunityResource[];
  faqs: FaqItem[];
  statuses: ServiceStatusItem[];
  announcements: CustomAnnouncement[];
  customSections?: CustomSectionItem[];
}

export type DataSectionKey =
  | 'settings'
  | 'mods'
  | 'updates'
  | 'ads'
  | 'encyclopedia'
  | 'articles'
  | 'hub';

export interface GitHubConfig {
  owner: string;
  repo: string;
  branch: string;
  token: string;
  dataPath: string;
  uploadPath: string;
}

export interface GitHubUserInfo {
  login: string;
  name?: string;
  avatar_url: string;
  html_url: string;
}

export interface GitHubRepoInfo {
  full_name: string;
  default_branch: string;
  private: boolean;
  html_url: string;
  permissions?: {
    admin?: boolean;
    push?: boolean;
    pull?: boolean;
  };
}
