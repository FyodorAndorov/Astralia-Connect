import React, { useState } from 'react';
import { Link, NavLink, Outlet } from 'react-router-dom';
import {
  ArrowLeft,
  BookOpen,
  CloudUpload,
  Compass,
  Download,
  ExternalLink,
  FileText,
  GitBranch,
  KeyRound,
  LayoutDashboard,
  Loader2,
  LogOut,
  Megaphone,
  Menu,
  Moon,
  Package,
  Settings,
  ShieldCheck,
  Sparkles,
  Sun,
  X,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { UI_TEXT } from '../../i18n/translations';
import { DEFAULT_ADMIN_PASSCODE } from '../../utils/crypto';
import { BrandLogo } from '../BrandLogo';

export const AdminLayout: React.FC = () => {
  const {
    db,
    lang,
    theme,
    toggleTheme,
    isAdmin,
    loginAdmin,
    quickDemoLogin,
    logoutAdmin,
    dirtySections,
    pendingUploads,
    githubConfig,
    isPublishing,
    publishNow,
  } = useApp();

  const [passcode, setPasscode] = useState('');
  const [error, setError] = useState('');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const t = UI_TEXT[lang];
  const pendingCount = dirtySections.length + pendingUploads.length;
  const hasStorageToken = Boolean(githubConfig.owner && githubConfig.repo && githubConfig.token);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const ok = await loginAdmin(passcode);
    if (!ok) {
      setError('รหัสผ่านผู้ดูแลระบบไม่ถูกต้อง กรุณาลองใหม่อีกครั้ง');
    } else {
      setPasscode('');
    }
  };

  // ADMIN LOGIN GATE
  if (!isAdmin) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#F8FBFF] bg-astral-radial px-4 py-12 dark:bg-[#060E1F]">
        <div className="w-full max-w-md space-y-6">
          <div className="flex items-center justify-between">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-blue-700 hover:text-sky-600 dark:text-sky-300"
            >
              <ArrowLeft className="h-4 w-4" />
              กลับสู่หน้าเว็บผู้เยี่ยมชม
            </Link>
            <button
              type="button"
              onClick={toggleTheme}
              className="rounded-xl border border-sky-200 bg-white p-2 text-slate-700 dark:border-sky-800 dark:bg-[#0D1E3B] dark:text-sky-300"
              aria-label="สลับโหมดสี"
            >
              {theme === 'dark' ? <Sun className="h-4 w-4 text-amber-400" /> : <Moon className="h-4 w-4 text-blue-600" />}
            </button>
          </div>

          <div className="overflow-hidden rounded-3xl border border-sky-200/80 bg-white shadow-2xl shadow-blue-950/10 dark:border-sky-900/80 dark:bg-[#0D1E3B]">
            <div className="bg-gradient-to-r from-sky-500 via-blue-600 to-blue-800 px-6 py-7 text-white">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white/20 backdrop-blur-sm">
                  <ShieldCheck className="h-6 w-6" />
                </div>
                <div>
                  <h1 className="text-lg font-extrabold">Astralia Admin Console</h1>
                  <p className="text-xs text-sky-100">ระบบจัดการมอด อัพเดท โฆษณา สารานุกรม และ GitHub Sync</p>
                </div>
              </div>
            </div>

            <div className="space-y-5 p-6">
              <form onSubmit={handleLogin} className="space-y-4">
                <div>
                  <label className="mb-1.5 block text-xs font-bold text-slate-700 dark:text-slate-300">
                    รหัสผ่านผู้ดูแลระบบ (Admin Passcode)
                  </label>
                  <div className="relative">
                    <KeyRound className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-sky-500" />
                    <input
                      type="password"
                      value={passcode}
                      onChange={(e) => setPasscode(e.target.value)}
                      placeholder="กรอกรหัสผ่านผู้ดูแล..."
                      className="w-full rounded-xl border border-sky-200 bg-sky-50/40 py-3 pl-10 pr-4 text-sm text-slate-900 focus:border-sky-500 focus:bg-white focus:outline-none dark:border-sky-800 dark:bg-[#08152C] dark:text-white"
                      autoFocus
                    />
                  </div>
                  {error && <p className="mt-1.5 text-xs font-semibold text-rose-600 dark:text-rose-400">{error}</p>}
                </div>

                <button
                  type="submit"
                  className="w-full rounded-xl bg-gradient-to-r from-sky-500 via-blue-600 to-blue-700 py-3 text-sm font-bold text-white shadow-lg shadow-sky-500/25 transition hover:from-sky-600 hover:to-blue-800"
                >
                  เข้าสู่ระบบผู้ดูแล
                </button>
              </form>

              {db.settings.isDefaultPasscode && (
                <div className="space-y-3 rounded-2xl border border-sky-200 bg-sky-50/70 p-4 dark:border-sky-800/70 dark:bg-[#09172F]">
                  <div className="flex items-start gap-2 text-xs text-slate-700 dark:text-slate-300">
                    <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-sky-500" />
                    <div>
                      <p className="font-bold text-blue-800 dark:text-sky-300">โหมดเริ่มต้น (Initial Setup)</p>
                      <p className="mt-0.5 leading-relaxed">
                        รหัสผ่านเริ่มต้นคือ{' '}
                        <code className="rounded bg-white px-1.5 py-0.5 font-mono font-bold text-blue-700 dark:bg-slate-800 dark:text-sky-300">
                          {DEFAULT_ADMIN_PASSCODE}
                        </code>{' '}
                        (สามารถเปลี่ยนรหัสผ่านใหม่ได้ทันทีในเมนู ตั้งค่าเว็บไซต์)
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={quickDemoLogin}
                    className="w-full rounded-xl border border-sky-300 bg-white py-2.5 text-xs font-extrabold text-blue-700 transition hover:bg-sky-100 dark:border-sky-700 dark:bg-[#0E2244] dark:text-sky-300 dark:hover:bg-[#132C57]"
                  >
                    เข้าสู่แผงผู้ดูแลทันที (1-Click Demo)
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  const menuItems = [
    { to: '/admin', label: t.admin.dashboard, icon: LayoutDashboard, end: true },
    { to: '/admin/mods', label: t.admin.mods, icon: Package, badge: db.mods.length },
    { to: '/admin/updates', label: t.admin.updates, icon: Download, badge: (db.programs || []).length },
    { to: '/admin/ads', label: t.admin.ads, icon: Megaphone, badge: db.ads.filter((a) => a.active).length },
    { to: '/admin/encyclopedia', label: t.admin.encyclopedia, icon: BookOpen, badge: db.encyclopedia.length },
    { to: '/admin/articles', label: t.admin.articles, icon: FileText, badge: db.articles.length },
    { to: '/admin/hub', label: t.admin.hub, icon: Compass },
    { to: '/admin/github', label: t.admin.github, icon: GitBranch, highlight: pendingCount > 0 },
    { to: '/admin/settings', label: t.admin.settings, icon: Settings },
  ];

  const SidebarContent = (
    <div className="flex h-full flex-col">
      <div className="flex h-16 items-center justify-between border-b border-sky-100 px-4 dark:border-sky-900/70">
        <Link to="/admin" onClick={() => setSidebarOpen(false)}>
          <BrandLogo size="sm" siteName={db.settings.siteName} showTagline tagline="Admin CMS" />
        </Link>
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          className="rounded-lg p-1 text-slate-400 hover:text-slate-700 lg:hidden"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto p-3">
        {menuItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) =>
                `flex items-center justify-between gap-2 rounded-xl px-3 py-2.5 text-xs font-bold transition ${
                  isActive
                    ? 'bg-gradient-to-r from-sky-500 to-blue-700 text-white shadow-sm shadow-sky-500/25'
                    : 'text-slate-600 hover:bg-sky-50 hover:text-blue-700 dark:text-slate-300 dark:hover:bg-white/5 dark:hover:text-sky-300'
                }`
              }
            >
              <span className="flex items-center gap-2.5 truncate">
                <Icon className="h-4 w-4 shrink-0" />
                <span className="truncate">{item.label}</span>
              </span>
              {item.highlight ? (
                <span className="rounded-full bg-amber-400 px-2 py-0.5 font-mono text-[10px] font-extrabold text-slate-950">
                  {pendingCount}
                </span>
              ) : item.badge !== undefined ? (
                <span className="rounded-md bg-black/5 px-1.5 py-0.5 font-mono text-[10px] dark:bg-white/10">
                  {item.badge}
                </span>
              ) : null}
            </NavLink>
          );
        })}
      </nav>

      <div className="space-y-2 border-t border-sky-100 p-3 dark:border-sky-900/70">
        <Link
          to="/"
          className="flex w-full items-center justify-center gap-2 rounded-xl border border-sky-200 bg-sky-50/70 px-3 py-2 text-xs font-bold text-blue-700 hover:bg-sky-100 dark:border-sky-800 dark:bg-sky-950/60 dark:text-sky-300"
        >
          <ExternalLink className="h-3.5 w-3.5" />
          {t.admin.viewSite}
        </Link>
        <button
          type="button"
          onClick={logoutAdmin}
          className="flex w-full items-center justify-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold text-slate-500 hover:bg-rose-50 hover:text-rose-600 dark:text-slate-400 dark:hover:bg-rose-950/40 dark:hover:text-rose-300"
        >
          <LogOut className="h-3.5 w-3.5" />
          {t.admin.logout}
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-[#F4F9FF] text-slate-900 dark:bg-[#060E1F] dark:text-slate-100">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 border-r border-sky-200/80 bg-white dark:border-sky-900/70 dark:bg-[#0A162D] lg:block">
        <div className="sticky top-0 h-screen">{SidebarContent}</div>
      </aside>

      {/* Mobile Drawer Sidebar */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="w-64 bg-white shadow-2xl dark:bg-[#0A162D]">{SidebarContent}</div>
          <div className="flex-1 bg-slate-950/50 backdrop-blur-xs" onClick={() => setSidebarOpen(false)} />
        </div>
      )}

      {/* Main Admin Workspace */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-sky-200/75 astral-glass px-4 sm:px-6 dark:border-sky-900/60">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="rounded-xl border border-sky-200 bg-white p-2 text-slate-700 lg:hidden dark:border-sky-800 dark:bg-[#0D1E3B] dark:text-slate-200"
              aria-label="เปิดแถบข้างแอดมิน"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="flex items-center gap-2">
              <span className="inline-flex h-2.5 w-2.5 rounded-full bg-emerald-500" />
              <span className="text-xs sm:text-sm font-extrabold text-slate-800 dark:text-white">
                โหมดผู้ดูแลระบบ (CMS)
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {pendingCount > 0 && hasStorageToken ? (
              <button
                type="button"
                disabled={isPublishing}
                onClick={() => publishNow()}
                className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-sky-500 to-blue-700 px-3.5 py-2 text-xs font-bold text-white shadow-md shadow-sky-500/25 transition hover:from-sky-600 hover:to-blue-800 disabled:opacity-60"
              >
                {isPublishing ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <CloudUpload className="h-4 w-4" />
                )}
                <span className="hidden sm:inline">
                  {isPublishing ? 'กำลังเผยแพร่...' : `เผยแพร่ขึ้นเว็บจริงทันที (${pendingCount})`}
                </span>
                <span className="sm:hidden">{pendingCount}</span>
              </button>
            ) : (
              <Link
                to="/admin/github"
                className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition ${
                  pendingCount > 0
                    ? 'bg-gradient-to-r from-sky-500 to-blue-700 text-white shadow-md shadow-sky-500/25 hover:from-sky-600 hover:to-blue-800'
                    : 'border border-sky-200 bg-white text-blue-700 hover:bg-sky-50 dark:border-sky-800 dark:bg-[#0D1E3B] dark:text-sky-300'
                }`}
              >
                <CloudUpload className="h-4 w-4" />
                <span className="hidden sm:inline">
                  {pendingCount > 0 ? `รอเผยแพร่ (${pendingCount})` : 'บันทึก & เผยแพร่'}
                </span>
                {pendingCount > 0 && <span className="sm:hidden">{pendingCount}</span>}
              </Link>
            )}

            <button
              type="button"
              onClick={toggleTheme}
              className="rounded-xl border border-sky-200 bg-white p-2 text-slate-700 hover:border-sky-400 dark:border-sky-800 dark:bg-[#0D1E3B] dark:text-sky-200"
              aria-label="สลับโหมดกลางวัน/กลางคืน"
            >
              {theme === 'dark' ? <Sun className="h-4 w-4 text-amber-400" /> : <Moon className="h-4 w-4 text-blue-600" />}
            </button>

            <Link
              to="/"
              className="hidden sm:inline-flex items-center gap-1.5 rounded-xl border border-sky-200 bg-white px-3 py-2 text-xs font-bold text-slate-700 hover:border-sky-400 dark:border-sky-800 dark:bg-[#0D1E3B] dark:text-slate-200"
            >
              <ExternalLink className="h-3.5 w-3.5 text-sky-500" />
              ดูเว็บจริง
            </Link>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          <div className="mx-auto max-w-6xl">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
};
