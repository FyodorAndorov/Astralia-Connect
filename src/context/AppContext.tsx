import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { DEFAULT_DATABASE } from '../data/defaultDatabase';
import { fetchStaticDatabase, publishToGitHub, rewriteDatabaseUploadUrls } from '../services/githubSync';
import {
  clearLocalDatabase,
  loadActivityLog,
  loadAdminSession,
  loadBookmarks,
  loadDirtySections,
  loadGitHubConfig,
  loadLangPreference,
  loadLikes,
  loadLocalDatabase,
  loadPendingUploads,
  loadThemePreference,
  saveActivityLog,
  saveAdminSession,
  saveBookmarks,
  saveDirtySections,
  saveGitHubConfig,
  saveLangPreference,
  saveLikes,
  saveLocalDatabase,
  savePendingUploads,
  saveThemePreference,
  type UserBookmarks,
} from '../services/storage';
import type {
  AdminActivityLog,
  AdItem,
  ArticleItem,
  CommunityResource,
  CustomAnnouncement,
  CustomSectionItem,
  DataSectionKey,
  EncyclopediaCategory,
  EncyclopediaEntry,
  FaqItem,
  GitHubConfig,
  ModItem,
  PendingUploadFile,
  ProgramItem,
  ProgramVersion,
  ServiceStatusItem,
  SiteDatabase,
  SiteSettings,
  SoftwareUpdate,
} from '../types/content';
import { sha256Hex } from '../utils/crypto';
import { generateId } from '../utils/format';

export interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'info';
  text: string;
}

interface AppContextValue {
  db: SiteDatabase;
  loading: boolean;
  theme: 'light' | 'dark';
  toggleTheme: () => void;
  setTheme: (theme: 'light' | 'dark') => void;
  lang: 'th' | 'en';
  setLang: (lang: 'th' | 'en') => void;
  isAdmin: boolean;
  loginAdmin: (passcode: string) => Promise<boolean>;
  quickDemoLogin: () => void;
  logoutAdmin: () => void;
  githubConfig: GitHubConfig;
  setGitHubConfig: (cfg: GitHubConfig) => void;
  dirtySections: DataSectionKey[];
  pendingUploads: PendingUploadFile[];
  addPendingUpload: (file: Omit<PendingUploadFile, 'id' | 'addedAt'>) => PendingUploadFile;
  removePendingUpload: (id: string) => void;
  markPublished: (commitMessage?: string) => void;
  isPublishing: boolean;
  publishNow: (commitMessage?: string) => Promise<{ ok: boolean; commitUrl?: string }>;
  activityLog: AdminActivityLog[];
  // Bookmarks & Likes (Visitor UX)
  bookmarks: UserBookmarks;
  toggleBookmark: (type: keyof UserBookmarks, id: string) => void;
  isBookmarked: (type: keyof UserBookmarks, id: string) => boolean;
  likes: string[];
  toggleLike: (key: string, onDelta?: (delta: number) => void) => void;
  isLiked: (key: string) => boolean;
  // Visitor counters
  recordModDownload: (modId: string, versionId?: string) => void;
  recordProgramDownload: (programId: string) => void;
  recordAdClick: (adId: string) => void;
  // Admin CRUD mutators
  upsertMod: (mod: ModItem) => void;
  deleteMod: (id: string) => void;
  upsertProgram: (program: ProgramItem) => void;
  deleteProgram: (id: string) => void;
  publishProgramUpdate: (programId: string, newVersion: ProgramVersion) => void;
  upsertUpdate: (upd: SoftwareUpdate) => void;
  deleteUpdate: (id: string) => void;
  upsertAd: (ad: AdItem) => void;
  deleteAd: (id: string) => void;
  upsertWikiCategory: (cat: EncyclopediaCategory) => void;
  deleteWikiCategory: (id: string) => void;
  upsertWikiEntry: (entry: EncyclopediaEntry) => void;
  deleteWikiEntry: (id: string) => void;
  upsertArticle: (article: ArticleItem) => void;
  deleteArticle: (id: string) => void;
  upsertResource: (res: CommunityResource) => void;
  deleteResource: (id: string) => void;
  upsertFaq: (faq: FaqItem) => void;
  deleteFaq: (id: string) => void;
  upsertStatus: (st: ServiceStatusItem) => void;
  deleteStatus: (id: string) => void;
  upsertAnnouncement: (ann: CustomAnnouncement) => void;
  deleteAnnouncement: (id: string) => void;
  upsertCustomSection: (sec: CustomSectionItem) => void;
  deleteCustomSection: (id: string) => void;
  updateSettings: (partial: Partial<SiteSettings>) => void;
  replaceDatabase: (newDb: SiteDatabase, markDirty?: boolean) => void;
  resetToDefaultData: () => void;
  // Global Search Modal
  searchOpen: boolean;
  setSearchOpen: (open: boolean) => void;
  // Toasts
  toasts: ToastMessage[];
  notify: (text: string, type?: ToastMessage['type']) => void;
  dismissToast: (id: string) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [db, setDb] = useState<SiteDatabase>(() => loadLocalDatabase() || DEFAULT_DATABASE);
  const [loading, setLoading] = useState<boolean>(true);
  const [theme, setThemeState] = useState<'light' | 'dark'>(() => loadThemePreference());
  const [lang, setLangState] = useState<'th' | 'en'>(() => loadLangPreference());
  const [isAdmin, setIsAdmin] = useState<boolean>(() => loadAdminSession());
  const [githubConfig, setGitHubConfigState] = useState<GitHubConfig>(() => loadGitHubConfig());
  const [dirtySections, setDirtySections] = useState<DataSectionKey[]>(() => loadDirtySections());
  const [pendingUploads, setPendingUploads] = useState<PendingUploadFile[]>(() => loadPendingUploads());
  const [activityLog, setActivityLog] = useState<AdminActivityLog[]>(() => loadActivityLog());
  const [bookmarks, setBookmarks] = useState<UserBookmarks>(() => loadBookmarks());
  const [likes, setLikes] = useState<string[]>(() => loadLikes());
  const [searchOpen, setSearchOpen] = useState(false);
  const [isPublishing, setIsPublishing] = useState(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const notify = useCallback((text: string, type: ToastMessage['type'] = 'success') => {
    const id = generateId('toast');
    setToasts((prev) => [...prev.slice(-3), { id, type, text }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4200);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  // Load static published database on boot if user has no unsaved local drafts
  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const localDirty = loadDirtySections();
        const localDb = loadLocalDatabase();
        const remoteStatic = await fetchStaticDatabase();
        if (!active) return;

        const remoteTime = remoteStatic ? new Date(remoteStatic.lastModified).getTime() : 0;
        const localTime = localDb ? new Date(localDb.lastModified).getTime() : 0;
        const shouldUseRemote =
          Boolean(remoteStatic) &&
          (!localDb || (localDirty.length === 0 && remoteTime >= localTime));

        if (remoteStatic && shouldUseRemote) {
          setDb(remoteStatic);
          // Pre-fill GitHub config owner/repo from published settings if empty
          if (remoteStatic.settings.githubOwner && remoteStatic.settings.githubRepo) {
            setGitHubConfigState((prev) => {
              if (prev.owner && prev.repo) return prev;
              const merged: GitHubConfig = {
                ...prev,
                owner: remoteStatic.settings.githubOwner,
                repo: remoteStatic.settings.githubRepo,
                branch: remoteStatic.settings.githubBranch || 'main',
                dataPath: remoteStatic.settings.githubDataPath || 'public/data',
                uploadPath: remoteStatic.settings.githubUploadPath || 'public/uploads',
              };
              saveGitHubConfig(merged);
              return merged;
            });
          }
        }
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  // Apply theme class to <html>
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    saveThemePreference(theme);
  }, [theme]);

  // Keyboard shortcut Ctrl+K / Cmd+K for global search
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const setTheme = useCallback((t: 'light' | 'dark') => setThemeState(t), []);
  const toggleTheme = useCallback(() => setThemeState((prev) => (prev === 'dark' ? 'light' : 'dark')), []);

  const setLang = useCallback((nextLang: 'th' | 'en') => {
    setLangState(nextLang);
    saveLangPreference(nextLang);
  }, []);

  const setGitHubConfig = useCallback((cfg: GitHubConfig) => {
    setGitHubConfigState(cfg);
    saveGitHubConfig(cfg);
  }, []);

  const pushActivity = useCallback(
    (action: AdminActivityLog['action'], section: string, targetTitle: string) => {
      setActivityLog((prev) => {
        const next: AdminActivityLog[] = [
          {
            id: generateId('log'),
            action,
            section,
            targetTitle,
            timestamp: new Date().toISOString(),
          },
          ...prev,
        ].slice(0, 60);
        saveActivityLog(next);
        return next;
      });
    },
    []
  );

  const mutateDb = useCallback(
    (
      updater: (prev: SiteDatabase) => SiteDatabase,
      section?: DataSectionKey,
      logInfo?: { action: AdminActivityLog['action']; sectionLabel: string; target: string }
    ) => {
      setDb((prev) => {
        const next: SiteDatabase = {
          ...updater(prev),
          lastModified: new Date().toISOString(),
        };
        saveLocalDatabase(next);
        return next;
      });
      if (section) {
        setDirtySections((prev) => {
          const merged = Array.from(new Set([...prev, section]));
          saveDirtySections(merged);
          return merged;
        });
      }
      if (logInfo) {
        pushActivity(logInfo.action, logInfo.sectionLabel, logInfo.target);
      }
    },
    [pushActivity]
  );

  const loginAdmin = useCallback(
    async (passcode: string): Promise<boolean> => {
      const hash = await sha256Hex(passcode.trim());
      if (hash === db.settings.adminPasscodeHash) {
        setIsAdmin(true);
        saveAdminSession(true, true);
        return true;
      }
      return false;
    },
    [db.settings.adminPasscodeHash]
  );

  const quickDemoLogin = useCallback(() => {
    setIsAdmin(true);
    saveAdminSession(true, true);
    notify('เข้าสู่ระบบผู้ดูแล (โหมดทดลองใช้งาน) สำเร็จ', 'success');
  }, [notify]);

  const logoutAdmin = useCallback(() => {
    setIsAdmin(false);
    saveAdminSession(false);
    notify('ออกจากระบบผู้ดูแลแล้ว', 'info');
  }, [notify]);

  const addPendingUpload = useCallback(
    (file: Omit<PendingUploadFile, 'id' | 'addedAt'>): PendingUploadFile => {
      const item: PendingUploadFile = {
        ...file,
        id: generateId('upload'),
        addedAt: new Date().toISOString(),
      };
      setPendingUploads((prev) => {
        const filtered = prev.filter((p) => p.path !== item.path);
        const next = [item, ...filtered];
        savePendingUploads(next);
        return next;
      });
      pushActivity('upload', 'ไฟล์สื่อ/มอด', item.fileName);
      return item;
    },
    [pushActivity]
  );

  const removePendingUpload = useCallback((id: string) => {
    setPendingUploads((prev) => {
      const next = prev.filter((f) => f.id !== id);
      savePendingUploads(next);
      return next;
    });
  }, []);

  const markPublished = useCallback(
    (commitMessage?: string) => {
      setDirtySections([]);
      saveDirtySections([]);
      setPendingUploads([]);
      savePendingUploads([]);
      pushActivity('publish', 'เผยแพร่เว็บ', commitMessage || 'เผยแพร่ข้อมูลทั้งหมดขึ้นเว็บจริง');
    },
    [pushActivity]
  );

  const publishNow = useCallback(
    async (customMessage?: string): Promise<{ ok: boolean; commitUrl?: string }> => {
      if (!githubConfig.owner || !githubConfig.repo || !githubConfig.token) {
        notify('กรุณาเชื่อมต่อ Token ในหน้า "บันทึก & เผยแพร่เว็บ" ก่อนกดเผยแพร่', 'error');
        return { ok: false };
      }
      setIsPublishing(true);
      try {
        const msg =
          customMessage?.trim() ||
          `chore(content): อัพเดทข้อมูลเว็บไซต์ ${db.settings.siteName}`;
        const res = await publishToGitHub(githubConfig, db, pendingUploads, msg);
        // Update local state with clean rewritten relative paths so local preview matches published data
        if (pendingUploads.length > 0) {
          const cleanDb = rewriteDatabaseUploadUrls(db, pendingUploads);
          setDb(cleanDb);
          saveLocalDatabase(cleanDb);
        }
        markPublished(msg);
        notify(`เผยแพร่ขึ้นเว็บจริงสำเร็จ! (${res.filesCommitted} ไฟล์) หน้าเว็บจะอัพเดทใน ~1 นาที`, 'success');
        return { ok: true, commitUrl: res.commitUrl };
      } catch (err) {
        notify(err instanceof Error ? err.message : 'เผยแพร่ข้อมูลไม่สำเร็จ', 'error');
        return { ok: false };
      } finally {
        setIsPublishing(false);
      }
    },
    [db, githubConfig, markPublished, notify, pendingUploads]
  );

  // Visitor Bookmarks & Likes
  const toggleBookmark = useCallback(
    (type: keyof UserBookmarks, id: string) => {
      setBookmarks((prev) => {
        const list = prev[type];
        const exists = list.includes(id);
        const next: UserBookmarks = {
          ...prev,
          [type]: exists ? list.filter((x) => x !== id) : [id, ...list],
        };
        saveBookmarks(next);
        notify(exists ? 'นำออกจากรายการที่บันทึกแล้ว' : 'บันทึกรายการไว้ดูภายหลังแล้ว', 'info');
        return next;
      });
    },
    [notify]
  );

  const isBookmarked = useCallback(
    (type: keyof UserBookmarks, id: string) => bookmarks[type].includes(id),
    [bookmarks]
  );

  const toggleLike = useCallback((key: string, onDelta?: (delta: number) => void) => {
    setLikes((prev) => {
      const exists = prev.includes(key);
      const next = exists ? prev.filter((x) => x !== key) : [...prev, key];
      saveLikes(next);
      if (onDelta) onDelta(exists ? -1 : 1);
      return next;
    });
  }, []);

  const isLiked = useCallback((key: string) => likes.includes(key), [likes]);

  const recordModDownload = useCallback((modId: string, versionId?: string) => {
    setDb((prev) => {
      const next: SiteDatabase = {
        ...prev,
        mods: prev.mods.map((m) => {
          if (m.id !== modId) return m;
          return {
            ...m,
            downloads: m.downloads + 1,
            versions: m.versions.map((v) =>
              !versionId || v.id === versionId ? { ...v, downloads: v.downloads + 1 } : v
            ),
          };
        }),
      };
      saveLocalDatabase(next);
      return next;
    });
  }, []);

  const recordProgramDownload = useCallback((programId: string) => {
    setDb((prev) => {
      const next: SiteDatabase = {
        ...prev,
        programs: (prev.programs || []).map((p) =>
          p.id === programId ? { ...p, downloadsCount: (p.downloadsCount || 0) + 1 } : p
        ),
      };
      saveLocalDatabase(next);
      return next;
    });
  }, []);

  const recordAdClick = useCallback((adId: string) => {
    setDb((prev) => {
      const next: SiteDatabase = {
        ...prev,
        ads: prev.ads.map((a) => (a.id === adId ? { ...a, clicks: a.clicks + 1 } : a)),
      };
      saveLocalDatabase(next);
      return next;
    });
  }, []);

  // Admin CRUD operations
  const upsertMod = useCallback(
    (mod: ModItem) => {
      const exists = db.mods.some((m) => m.id === mod.id);
      mutateDb(
        (prev) => ({
          ...prev,
          mods: exists ? prev.mods.map((m) => (m.id === mod.id ? mod : m)) : [mod, ...prev.mods],
        }),
        'mods',
        { action: exists ? 'update' : 'create', sectionLabel: 'คลังมอด', target: mod.title }
      );
      notify(exists ? `บันทึกการแก้ไขมอด "${mod.title}" แล้ว` : `เพิ่มมอด "${mod.title}" สำเร็จ`);
    },
    [db.mods, mutateDb, notify]
  );

  const deleteMod = useCallback(
    (id: string) => {
      const target = db.mods.find((m) => m.id === id);
      mutateDb(
        (prev) => ({ ...prev, mods: prev.mods.filter((m) => m.id !== id) }),
        'mods',
        { action: 'delete', sectionLabel: 'คลังมอด', target: target?.title || id }
      );
      notify(`ลบมอด "${target?.title || id}" แล้ว`, 'info');
    },
    [db.mods, mutateDb, notify]
  );

  const upsertProgram = useCallback(
    (program: ProgramItem) => {
      const list = db.programs || [];
      const exists = list.some((p) => p.id === program.id);
      mutateDb(
        (prev) => ({
          ...prev,
          programs: exists
            ? (prev.programs || []).map((p) => (p.id === program.id ? program : p))
            : [program, ...(prev.programs || [])],
        }),
        'updates',
        { action: exists ? 'update' : 'create', sectionLabel: 'โปรแกรม', target: program.name }
      );
      notify(exists ? `บันทึกข้อมูลโปรแกรม "${program.name}" แล้ว` : `เพิ่มโปรแกรม "${program.name}" สำเร็จ`);
    },
    [db.programs, mutateDb, notify]
  );

  const deleteProgram = useCallback(
    (id: string) => {
      const target = (db.programs || []).find((p) => p.id === id);
      mutateDb(
        (prev) => ({ ...prev, programs: (prev.programs || []).filter((p) => p.id !== id) }),
        'updates',
        { action: 'delete', sectionLabel: 'โปรแกรม', target: target?.name || id }
      );
      notify(`ลบโปรแกรม "${target?.name || id}" แล้ว`, 'info');
    },
    [db.programs, mutateDb, notify]
  );

  /**
   * Publishes a new version update for an existing program:
   * automatically promotes the new version to latest (replacing previous active release)
   * while preserving older versions in changelog history.
   */
  const publishProgramUpdate = useCallback(
    (programId: string, newVersion: ProgramVersion) => {
      const target = (db.programs || []).find((p) => p.id === programId);
      mutateDb(
        (prev) => ({
          ...prev,
          programs: (prev.programs || []).map((p) => {
            if (p.id !== programId) return p;
            const existingIdx = p.versions.findIndex((v) => v.id === newVersion.id);
            let nextVersions: ProgramVersion[];
            if (existingIdx >= 0) {
              nextVersions = p.versions.map((v) =>
                v.id === newVersion.id
                  ? newVersion
                  : newVersion.isLatest
                    ? { ...v, isLatest: false }
                    : v
              );
            } else {
              const demoted = newVersion.isLatest
                ? p.versions.map((v) => ({ ...v, isLatest: false }))
                : p.versions;
              nextVersions = [newVersion, ...demoted];
            }
            return {
              ...p,
              versions: nextVersions,
              updatedAt: new Date().toISOString(),
            };
          }),
        }),
        'updates',
        {
          action: 'update',
          sectionLabel: 'อัพเดทโปรแกรม',
          target: `${target?.name || programId} v${newVersion.version}`,
        }
      );
      notify(`ปล่อยอัพเดท ${target?.name || ''} v${newVersion.version} แทนที่รุ่นก่อนหน้าเรียบร้อยแล้ว`);
    },
    [db.programs, mutateDb, notify]
  );

  const upsertUpdate = useCallback(
    (upd: SoftwareUpdate) => {
      const exists = db.updates.some((u) => u.id === upd.id);
      mutateDb(
        (prev) => ({
          ...prev,
          updates: exists ? prev.updates.map((u) => (u.id === upd.id ? upd : u)) : [upd, ...prev.updates],
        }),
        'updates',
        { action: exists ? 'update' : 'create', sectionLabel: 'อัพเดทโปรแกรม', target: `${upd.productName} v${upd.version}` }
      );
      notify(exists ? `อัพเดทข้อมูลรุ่น v${upd.version} แล้ว` : `เพิ่มอัพเดท ${upd.productName} v${upd.version} สำเร็จ`);
    },
    [db.updates, mutateDb, notify]
  );

  const deleteUpdate = useCallback(
    (id: string) => {
      const target = db.updates.find((u) => u.id === id);
      mutateDb(
        (prev) => ({ ...prev, updates: prev.updates.filter((u) => u.id !== id) }),
        'updates',
        { action: 'delete', sectionLabel: 'อัพเดทโปรแกรม', target: target?.title || id }
      );
      notify('ลบรายการอัพเดทแล้ว', 'info');
    },
    [db.updates, mutateDb, notify]
  );

  const upsertAd = useCallback(
    (ad: AdItem) => {
      const exists = db.ads.some((a) => a.id === ad.id);
      mutateDb(
        (prev) => ({
          ...prev,
          ads: exists ? prev.ads.map((a) => (a.id === ad.id ? ad : a)) : [ad, ...prev.ads],
        }),
        'ads',
        { action: exists ? 'update' : 'create', sectionLabel: 'โฆษณา', target: ad.title }
      );
      notify(exists ? 'บันทึกแบนเนอร์โฆษณาแล้ว' : 'สร้างแบนเนอร์โฆษณาใหม่สำเร็จ');
    },
    [db.ads, mutateDb, notify]
  );

  const deleteAd = useCallback(
    (id: string) => {
      const target = db.ads.find((a) => a.id === id);
      mutateDb(
        (prev) => ({ ...prev, ads: prev.ads.filter((a) => a.id !== id) }),
        'ads',
        { action: 'delete', sectionLabel: 'โฆษณา', target: target?.title || id }
      );
      notify('ลบโฆษณาแล้ว', 'info');
    },
    [db.ads, mutateDb, notify]
  );

  const upsertWikiCategory = useCallback(
    (cat: EncyclopediaCategory) => {
      const exists = db.encyclopediaCategories.some((c) => c.id === cat.id);
      mutateDb(
        (prev) => ({
          ...prev,
          encyclopediaCategories: exists
            ? prev.encyclopediaCategories.map((c) => (c.id === cat.id ? cat : c))
            : [...prev.encyclopediaCategories, cat],
        }),
        'encyclopedia',
        { action: exists ? 'update' : 'create', sectionLabel: 'หมวดสารานุกรม', target: cat.name }
      );
      notify(exists ? 'บันทึกหมวดหมู่สารานุกรมแล้ว' : 'เพิ่มหมวดหมู่สารานุกรมใหม่แล้ว');
    },
    [db.encyclopediaCategories, mutateDb, notify]
  );

  const deleteWikiCategory = useCallback(
    (id: string) => {
      const target = db.encyclopediaCategories.find((c) => c.id === id);
      mutateDb(
        (prev) => ({
          ...prev,
          encyclopediaCategories: prev.encyclopediaCategories.filter((c) => c.id !== id),
        }),
        'encyclopedia',
        { action: 'delete', sectionLabel: 'หมวดสารานุกรม', target: target?.name || id }
      );
      notify('ลบหมวดหมู่สารานุกรมแล้ว', 'info');
    },
    [db.encyclopediaCategories, mutateDb, notify]
  );

  const upsertWikiEntry = useCallback(
    (entry: EncyclopediaEntry) => {
      const exists = db.encyclopedia.some((e) => e.id === entry.id);
      mutateDb(
        (prev) => ({
          ...prev,
          encyclopedia: exists
            ? prev.encyclopedia.map((e) => (e.id === entry.id ? entry : e))
            : [entry, ...prev.encyclopedia],
        }),
        'encyclopedia',
        { action: exists ? 'update' : 'create', sectionLabel: 'สารานุกรม', target: entry.title }
      );
      notify(exists ? `บันทึกสารานุกรม "${entry.title}" แล้ว` : `สร้างหัวข้อสารานุกรม "${entry.title}" สำเร็จ`);
    },
    [db.encyclopedia, mutateDb, notify]
  );

  const deleteWikiEntry = useCallback(
    (id: string) => {
      const target = db.encyclopedia.find((e) => e.id === id);
      mutateDb(
        (prev) => ({ ...prev, encyclopedia: prev.encyclopedia.filter((e) => e.id !== id) }),
        'encyclopedia',
        { action: 'delete', sectionLabel: 'สารานุกรม', target: target?.title || id }
      );
      notify('ลบหัวข้อสารานุกรมแล้ว', 'info');
    },
    [db.encyclopedia, mutateDb, notify]
  );

  const upsertArticle = useCallback(
    (article: ArticleItem) => {
      const exists = db.articles.some((a) => a.id === article.id);
      mutateDb(
        (prev) => ({
          ...prev,
          articles: exists
            ? prev.articles.map((a) => (a.id === article.id ? article : a))
            : [article, ...prev.articles],
        }),
        'articles',
        { action: exists ? 'update' : 'create', sectionLabel: 'บทความ', target: article.title }
      );
      notify(exists ? `บันทึกบทความ "${article.title}" แล้ว` : `เผยแพร่บทความ "${article.title}" สำเร็จ`);
    },
    [db.articles, mutateDb, notify]
  );

  const deleteArticle = useCallback(
    (id: string) => {
      const target = db.articles.find((a) => a.id === id);
      mutateDb(
        (prev) => ({ ...prev, articles: prev.articles.filter((a) => a.id !== id) }),
        'articles',
        { action: 'delete', sectionLabel: 'บทความ', target: target?.title || id }
      );
      notify('ลบบทความแล้ว', 'info');
    },
    [db.articles, mutateDb, notify]
  );

  const upsertResource = useCallback(
    (res: CommunityResource) => {
      const exists = db.resources.some((r) => r.id === res.id);
      mutateDb(
        (prev) => ({
          ...prev,
          resources: exists ? prev.resources.map((r) => (r.id === res.id ? res : r)) : [res, ...prev.resources],
        }),
        'hub',
        { action: exists ? 'update' : 'create', sectionLabel: 'ทรัพยากรชุมชน', target: res.title }
      );
      notify('บันทึกทรัพยากรชุมชนแล้ว');
    },
    [db.resources, mutateDb, notify]
  );

  const deleteResource = useCallback(
    (id: string) => {
      mutateDb(
        (prev) => ({ ...prev, resources: prev.resources.filter((r) => r.id !== id) }),
        'hub',
        { action: 'delete', sectionLabel: 'ทรัพยากรชุมชน', target: id }
      );
      notify('ลบทรัพยากรชุมชนแล้ว', 'info');
    },
    [mutateDb, notify]
  );

  const upsertFaq = useCallback(
    (faq: FaqItem) => {
      const exists = db.faqs.some((f) => f.id === faq.id);
      mutateDb(
        (prev) => ({
          ...prev,
          faqs: exists ? prev.faqs.map((f) => (f.id === faq.id ? faq : f)) : [...prev.faqs, faq],
        }),
        'hub',
        { action: exists ? 'update' : 'create', sectionLabel: 'คำถามที่พบบ่อย', target: faq.question }
      );
      notify('บันทึกคำถามที่พบบ่อย (FAQ) แล้ว');
    },
    [db.faqs, mutateDb, notify]
  );

  const deleteFaq = useCallback(
    (id: string) => {
      mutateDb(
        (prev) => ({ ...prev, faqs: prev.faqs.filter((f) => f.id !== id) }),
        'hub',
        { action: 'delete', sectionLabel: 'คำถามที่พบบ่อย', target: id }
      );
      notify('ลบคำถามที่พบบ่อยแล้ว', 'info');
    },
    [mutateDb, notify]
  );

  const upsertStatus = useCallback(
    (st: ServiceStatusItem) => {
      const exists = db.statuses.some((s) => s.id === st.id);
      mutateDb(
        (prev) => ({
          ...prev,
          statuses: exists ? prev.statuses.map((s) => (s.id === st.id ? st : s)) : [...prev.statuses, st],
        }),
        'hub',
        { action: exists ? 'update' : 'create', sectionLabel: 'สถานะระบบ', target: st.name }
      );
      notify('อัพเดทสถานะระบบแล้ว');
    },
    [db.statuses, mutateDb, notify]
  );

  const deleteStatus = useCallback(
    (id: string) => {
      mutateDb(
        (prev) => ({ ...prev, statuses: prev.statuses.filter((s) => s.id !== id) }),
        'hub',
        { action: 'delete', sectionLabel: 'สถานะระบบ', target: id }
      );
      notify('ลบรายการสถานะระบบแล้ว', 'info');
    },
    [mutateDb, notify]
  );

  const upsertAnnouncement = useCallback(
    (ann: CustomAnnouncement) => {
      const exists = db.announcements.some((a) => a.id === ann.id);
      mutateDb(
        (prev) => ({
          ...prev,
          announcements: exists
            ? prev.announcements.map((a) => (a.id === ann.id ? ann : a))
            : [ann, ...prev.announcements],
        }),
        'hub',
        { action: exists ? 'update' : 'create', sectionLabel: 'ประกาศชุมชน', target: ann.title }
      );
      notify('บันทึกประกาศชุมชนแล้ว');
    },
    [db.announcements, mutateDb, notify]
  );

  const deleteAnnouncement = useCallback(
    (id: string) => {
      mutateDb(
        (prev) => ({ ...prev, announcements: prev.announcements.filter((a) => a.id !== id) }),
        'hub',
        { action: 'delete', sectionLabel: 'ประกาศชุมชน', target: id }
      );
      notify('ลบประกาศแล้ว', 'info');
    },
    [mutateDb, notify]
  );

  const upsertCustomSection = useCallback(
    (sec: CustomSectionItem) => {
      const list = db.customSections || [];
      const exists = list.some((s) => s.id === sec.id);
      mutateDb(
        (prev) => ({
          ...prev,
          customSections: exists
            ? (prev.customSections || []).map((s) => (s.id === sec.id ? sec : s))
            : [sec, ...(prev.customSections || [])],
        }),
        'hub',
        { action: exists ? 'update' : 'create', sectionLabel: 'เนื้อหาอิสระ', target: sec.title }
      );
      notify(exists ? `บันทึก "${sec.title}" แล้ว` : `เพิ่มหัวข้อ "${sec.title}" แล้ว`);
    },
    [db.customSections, mutateDb, notify]
  );

  const deleteCustomSection = useCallback(
    (id: string) => {
      mutateDb(
        (prev) => ({
          ...prev,
          customSections: (prev.customSections || []).filter((s) => s.id !== id),
        }),
        'hub',
        { action: 'delete', sectionLabel: 'เนื้อหาอิสระ', target: id }
      );
      notify('ลบเนื้อหาเพิ่มเติมแล้ว', 'info');
    },
    [mutateDb, notify]
  );

  const updateSettings = useCallback(
    (partial: Partial<SiteSettings>) => {
      mutateDb(
        (prev) => ({
          ...prev,
          settings: { ...prev.settings, ...partial },
        }),
        'settings',
        { action: 'settings', sectionLabel: 'ตั้งค่าเว็บไซต์', target: 'อัพเดทการตั้งค่าหลัก' }
      );
      notify('บันทึกการตั้งค่าเว็บไซต์เรียบร้อยแล้ว');
    },
    [mutateDb, notify]
  );

  const replaceDatabase = useCallback(
    (newDb: SiteDatabase, markDirty = false) => {
      setDb(newDb);
      saveLocalDatabase(newDb);
      if (markDirty) {
        const all: DataSectionKey[] = ['settings', 'mods', 'updates', 'ads', 'encyclopedia', 'articles', 'hub'];
        setDirtySections(all);
        saveDirtySections(all);
      } else {
        setDirtySections([]);
        saveDirtySections([]);
      }
      notify('นำเข้าฐานข้อมูลเว็บไซต์เรียบร้อยแล้ว');
    },
    [notify]
  );

  const resetToDefaultData = useCallback(() => {
    clearLocalDatabase();
    setDb(DEFAULT_DATABASE);
    setDirtySections([]);
    setPendingUploads([]);
    notify('รีเซ็ตข้อมูลกลับสู่ค่าเริ่มต้นแล้ว', 'info');
  }, [notify]);

  const value = useMemo<AppContextValue>(
    () => ({
      db,
      loading,
      theme,
      toggleTheme,
      setTheme,
      lang,
      setLang,
      isAdmin,
      loginAdmin,
      quickDemoLogin,
      logoutAdmin,
      githubConfig,
      setGitHubConfig,
      dirtySections,
      pendingUploads,
      addPendingUpload,
      removePendingUpload,
      markPublished,
      isPublishing,
      publishNow,
      activityLog,
      bookmarks,
      toggleBookmark,
      isBookmarked,
      likes,
      toggleLike,
      isLiked,
      recordModDownload,
      recordProgramDownload,
      recordAdClick,
      upsertMod,
      deleteMod,
      upsertProgram,
      deleteProgram,
      publishProgramUpdate,
      upsertUpdate,
      deleteUpdate,
      upsertAd,
      deleteAd,
      upsertWikiCategory,
      deleteWikiCategory,
      upsertWikiEntry,
      deleteWikiEntry,
      upsertArticle,
      deleteArticle,
      upsertResource,
      deleteResource,
      upsertFaq,
      deleteFaq,
      upsertStatus,
      deleteStatus,
      upsertAnnouncement,
      deleteAnnouncement,
      upsertCustomSection,
      deleteCustomSection,
      updateSettings,
      replaceDatabase,
      resetToDefaultData,
      searchOpen,
      setSearchOpen,
      toasts,
      notify,
      dismissToast,
    }),
    [
      db,
      loading,
      theme,
      toggleTheme,
      setTheme,
      lang,
      setLang,
      isAdmin,
      loginAdmin,
      quickDemoLogin,
      logoutAdmin,
      githubConfig,
      setGitHubConfig,
      dirtySections,
      pendingUploads,
      addPendingUpload,
      removePendingUpload,
      markPublished,
      isPublishing,
      publishNow,
      activityLog,
      bookmarks,
      toggleBookmark,
      isBookmarked,
      likes,
      toggleLike,
      isLiked,
      recordModDownload,
      recordProgramDownload,
      recordAdClick,
      upsertMod,
      deleteMod,
      upsertProgram,
      deleteProgram,
      publishProgramUpdate,
      upsertUpdate,
      deleteUpdate,
      upsertAd,
      deleteAd,
      upsertWikiCategory,
      deleteWikiCategory,
      upsertWikiEntry,
      deleteWikiEntry,
      upsertArticle,
      deleteArticle,
      upsertResource,
      deleteResource,
      upsertFaq,
      deleteFaq,
      upsertStatus,
      deleteStatus,
      upsertAnnouncement,
      deleteAnnouncement,
      upsertCustomSection,
      deleteCustomSection,
      updateSettings,
      replaceDatabase,
      resetToDefaultData,
      searchOpen,
      toasts,
      notify,
      dismissToast,
    ]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
