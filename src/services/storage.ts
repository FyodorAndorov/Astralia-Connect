import type {
  AdminActivityLog,
  DataSectionKey,
  GitHubConfig,
  PendingUploadFile,
  SiteDatabase,
} from '../types/content';

const KEYS = {
  DB: 'astralia_db_v2',
  DIRTY_SECTIONS: 'astralia_dirty_sections_v2',
  PENDING_UPLOADS: 'astralia_pending_uploads_v2',
  ACTIVITY_LOG: 'astralia_activity_log_v2',
  GITHUB_CONFIG: 'astralia_github_config_v1',
  ADMIN_AUTH: 'astralia_admin_session_v1',
  BOOKMARKS: 'astralia_bookmarks_v2',
  LIKES: 'astralia_likes_v2',
  THEME: 'astralia_theme',
  LANG: 'astralia_lang',
  DISMISSED_BANNER: 'astralia_dismissed_banner_v2',
} as const;

function safeGet<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function safeSet(key: string, value: unknown): boolean {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

export function loadLocalDatabase(): SiteDatabase | null {
  return safeGet<SiteDatabase | null>(KEYS.DB, null);
}

export function saveLocalDatabase(db: SiteDatabase): boolean {
  return safeSet(KEYS.DB, db);
}

export function clearLocalDatabase(): void {
  try {
    localStorage.removeItem(KEYS.DB);
    localStorage.removeItem(KEYS.DIRTY_SECTIONS);
    localStorage.removeItem(KEYS.PENDING_UPLOADS);
  } catch {
    // ignore
  }
}

export function loadDirtySections(): DataSectionKey[] {
  return safeGet<DataSectionKey[]>(KEYS.DIRTY_SECTIONS, []);
}

export function saveDirtySections(sections: DataSectionKey[]): void {
  safeSet(KEYS.DIRTY_SECTIONS, Array.from(new Set(sections)));
}

export function loadPendingUploads(): PendingUploadFile[] {
  return safeGet<PendingUploadFile[]>(KEYS.PENDING_UPLOADS, []);
}

export function savePendingUploads(files: PendingUploadFile[]): boolean {
  return safeSet(KEYS.PENDING_UPLOADS, files);
}

export function loadActivityLog(): AdminActivityLog[] {
  return safeGet<AdminActivityLog[]>(KEYS.ACTIVITY_LOG, []);
}

export function saveActivityLog(logs: AdminActivityLog[]): void {
  safeSet(KEYS.ACTIVITY_LOG, logs.slice(0, 60));
}

export function loadGitHubConfig(): GitHubConfig {
  return safeGet<GitHubConfig>(KEYS.GITHUB_CONFIG, {
    owner: '',
    repo: '',
    branch: 'main',
    token: '',
    dataPath: 'public/data',
    uploadPath: 'public/uploads',
  });
}

export function saveGitHubConfig(config: GitHubConfig): void {
  safeSet(KEYS.GITHUB_CONFIG, config);
}

export function loadAdminSession(): boolean {
  try {
    return sessionStorage.getItem(KEYS.ADMIN_AUTH) === '1' || localStorage.getItem(KEYS.ADMIN_AUTH) === '1';
  } catch {
    return false;
  }
}

export function saveAdminSession(authenticated: boolean, remember = true): void {
  try {
    if (authenticated) {
      sessionStorage.setItem(KEYS.ADMIN_AUTH, '1');
      if (remember) localStorage.setItem(KEYS.ADMIN_AUTH, '1');
    } else {
      sessionStorage.removeItem(KEYS.ADMIN_AUTH);
      localStorage.removeItem(KEYS.ADMIN_AUTH);
    }
  } catch {
    // ignore
  }
}

export interface UserBookmarks {
  mods: string[];
  articles: string[];
  encyclopedia: string[];
}

export function loadBookmarks(): UserBookmarks {
  return safeGet<UserBookmarks>(KEYS.BOOKMARKS, { mods: [], articles: [], encyclopedia: [] });
}

export function saveBookmarks(bm: UserBookmarks): void {
  safeSet(KEYS.BOOKMARKS, bm);
}

export function loadLikes(): string[] {
  return safeGet<string[]>(KEYS.LIKES, []);
}

export function saveLikes(likes: string[]): void {
  safeSet(KEYS.LIKES, likes);
}

export function loadThemePreference(): 'light' | 'dark' {
  try {
    const saved = localStorage.getItem(KEYS.THEME);
    if (saved === 'dark' || saved === 'light') return saved;
    if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
      return 'dark';
    }
  } catch {
    // ignore
  }
  return 'light';
}

export function saveThemePreference(theme: 'light' | 'dark'): void {
  try {
    localStorage.setItem(KEYS.THEME, theme);
  } catch {
    // ignore
  }
}

export function loadLangPreference(): 'th' | 'en' {
  try {
    const saved = localStorage.getItem(KEYS.LANG);
    if (saved === 'en' || saved === 'th') return saved;
  } catch {
    // ignore
  }
  return 'th';
}

export function saveLangPreference(lang: 'th' | 'en'): void {
  try {
    localStorage.setItem(KEYS.LANG, lang);
  } catch {
    // ignore
  }
}

export function triggerJsonDownload(filename: string, data: unknown): void {
  const json = JSON.stringify(data, null, 2);
  const blob = new Blob([json], { type: 'application/json;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
