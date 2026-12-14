import React, { useState } from 'react';
import { Link, NavLink, Outlet } from 'react-router-dom';
import {
  BookOpen,
  CloudUpload,
  Compass,
  Download,
  FileText,
  Globe,
  Home,
  LayoutDashboard,
  Loader2,
  Menu,
  MessageSquare,
  Moon,
  Package,
  Plus,
  Search,
  ShieldCheck,
  Sun,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { UI_TEXT } from '../i18n/translations';
import { AdBanner } from './AdBanner';
import { BrandLogo } from './BrandLogo';

export const VisitorLayout: React.FC = () => {
  const {
    db,
    theme,
    toggleTheme,
    lang,
    setLang,
    isAdmin,
    dirtySections,
    pendingUploads,
    isPublishing,
    publishNow,
    setSearchOpen,
  } = useApp();
  const [mobileOpen, setMobileOpen] = useState(false);
  const t = UI_TEXT[lang];
  const pendingCount = dirtySections.length + pendingUploads.length;

  const navLinks = [
    { to: '/', label: t.nav.home, icon: Home, end: true },
    { to: '/mods', label: t.nav.mods, icon: Package },
    { to: '/updates', label: t.nav.updates, icon: Download },
    { to: '/encyclopedia', label: t.nav.encyclopedia, icon: BookOpen },
    { to: '/articles', label: t.nav.articles, icon: FileText },
    { to: '/hub', label: t.nav.hub, icon: Compass },
  ];

  return (
    <div className="flex min-h-screen flex-col bg-[#F8FBFF] text-[#0B1B34] dark:bg-[#060E1F] dark:text-[#F8FAFC]">
      {/* Top Admin-configurable Announcement Strip */}
      <AdBanner slot="top-announcement" />

      {/* Sticky Glassmorphic Sky-Blue / White Navbar */}
      <header className="sticky top-0 z-40 border-b border-sky-200/75 astral-glass dark:border-sky-900/60">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
          <Link to="/" className="shrink-0">
            <BrandLogo size="md" siteName={db.settings.siteName} />
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden lg:flex items-center gap-1" aria-label="เมนูหลัก">
            {navLinks.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  className={({ isActive }) =>
                    `inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-sm font-semibold transition ${
                      isActive
                        ? 'bg-sky-500/12 text-blue-700 dark:bg-sky-400/15 dark:text-sky-300'
                        : 'text-slate-600 hover:bg-sky-50 hover:text-blue-700 dark:text-slate-300 dark:hover:bg-white/5 dark:hover:text-sky-200'
                    }`
                  }
                >
                  <Icon className="h-4 w-4" />
                  {item.label}
                </NavLink>
              );
            })}
          </nav>

          {/* Right Action Controls */}
          <div className="flex items-center gap-1.5 sm:gap-2">
            {/* Global Search Trigger */}
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="inline-flex items-center gap-2 rounded-xl border border-sky-200/80 bg-white/90 px-2.5 py-1.5 text-xs font-medium text-slate-500 shadow-xs transition hover:border-sky-400 hover:text-blue-700 dark:border-sky-800/70 dark:bg-[#0D1E3B] dark:text-slate-300 dark:hover:border-sky-500"
              aria-label={t.nav.search}
            >
              <Search className="h-4 w-4 text-sky-500" />
              <span className="hidden xl:inline">{t.nav.search}</span>
              <kbd className="hidden xl:inline rounded bg-sky-50 px-1.5 py-0.5 font-mono text-[10px] text-sky-700 dark:bg-sky-900/60 dark:text-sky-300">
                Ctrl+K
              </kbd>
            </button>

            {/* Language Switch */}
            <button
              type="button"
              onClick={() => setLang(lang === 'th' ? 'en' : 'th')}
              title="สลับภาษาเมนู / Switch UI Language"
              className="inline-flex items-center gap-1 rounded-xl border border-sky-200/80 bg-white/90 px-2.5 py-2 text-xs font-bold text-slate-700 transition hover:border-sky-400 hover:text-blue-700 dark:border-sky-800/70 dark:bg-[#0D1E3B] dark:text-slate-200 dark:hover:border-sky-500"
            >
              <Globe className="h-3.5 w-3.5 text-sky-500" />
              <span>{lang.toUpperCase()}</span>
            </button>

            {/* Day / Night Mode Toggle */}
            <button
              type="button"
              onClick={toggleTheme}
              title={theme === 'dark' ? t.theme.switchToLight : t.theme.switchToDark}
              aria-label={theme === 'dark' ? t.theme.switchToLight : t.theme.switchToDark}
              className="inline-flex items-center gap-1.5 rounded-xl border border-sky-200/80 bg-white/90 px-2.5 py-2 text-xs font-semibold text-slate-700 transition hover:border-sky-400 hover:text-blue-700 dark:border-sky-800/70 dark:bg-[#0D1E3B] dark:text-sky-200 dark:hover:border-sky-500"
            >
              {theme === 'dark' ? (
                <>
                  <Sun className="h-4 w-4 text-amber-400" />
                  <span className="hidden md:inline">{t.theme.light}</span>
                </>
              ) : (
                <>
                  <Moon className="h-4 w-4 text-blue-600" />
                  <span className="hidden md:inline">{t.theme.dark}</span>
                </>
              )}
            </button>

            {/* Admin Portal Button */}
            <Link
              to="/admin"
              className={`relative inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-bold transition shadow-sm ${
                isAdmin
                  ? 'bg-gradient-to-r from-sky-500 to-blue-700 text-white shadow-sky-500/25 hover:from-sky-600 hover:to-blue-800'
                  : 'border border-blue-200 bg-blue-50/90 text-blue-700 hover:bg-blue-100 dark:border-blue-800/70 dark:bg-blue-950/70 dark:text-sky-300 dark:hover:bg-blue-900/70'
              }`}
            >
              <ShieldCheck className="h-4 w-4" />
              <span className="hidden sm:inline">{t.nav.admin}</span>
              {isAdmin && pendingCount > 0 && (
                <span className="flex h-2 w-2 rounded-full bg-amber-300 ring-2 ring-blue-700" />
              )}
            </Link>

            {/* Mobile Menu Button */}
            <button
              type="button"
              onClick={() => setMobileOpen((o) => !o)}
              className="inline-flex lg:hidden items-center justify-center rounded-xl border border-sky-200/80 bg-white p-2 text-slate-700 dark:border-sky-800 dark:bg-[#0D1E3B] dark:text-slate-200"
              aria-label="เปิดเมนูนำทาง"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileOpen && (
          <div className="border-t border-sky-100 bg-white/95 px-4 py-3 backdrop-blur-xl dark:border-sky-900/70 dark:bg-[#0A162D]/95 lg:hidden">
            <nav className="grid grid-cols-2 gap-1.5">
              {navLinks.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.end}
                    onClick={() => setMobileOpen(false)}
                    className={({ isActive }) =>
                      `flex items-center gap-2 rounded-xl px-3 py-2.5 text-sm font-semibold transition ${
                        isActive
                          ? 'bg-sky-500/15 text-blue-700 dark:text-sky-300'
                          : 'text-slate-600 hover:bg-sky-50 dark:text-slate-300 dark:hover:bg-white/5'
                      }`
                    }
                  >
                    <Icon className="h-4 w-4" />
                    {item.label}
                  </NavLink>
                );
              })}
            </nav>
          </div>
        )}
      </header>

      {/* Main Content */}
      <main className="flex-1">
        <Outlet />
      </main>

      {/* Floating Admin Quick-Action Pill (Visible ONLY to signed-in Administrators) */}
      {isAdmin && (
        <div className="fixed bottom-4 left-4 z-40 flex flex-wrap items-center gap-1.5 rounded-2xl border border-sky-300/80 bg-white/95 p-1.5 shadow-xl shadow-blue-950/15 backdrop-blur-md dark:border-sky-700/80 dark:bg-[#0B1C38]/95">
          <Link
            to="/admin"
            className="inline-flex items-center gap-1.5 rounded-xl bg-blue-700 px-3 py-1.5 text-xs font-bold text-white hover:bg-blue-800 dark:bg-sky-500 dark:text-slate-950"
          >
            <LayoutDashboard className="h-3.5 w-3.5" />
            แผงควบคุม
          </Link>
          <Link
            to="/admin/mods?new=1"
            className="inline-flex items-center gap-1 rounded-xl px-2.5 py-1.5 text-xs font-bold text-slate-700 hover:bg-sky-50 dark:text-slate-200 dark:hover:bg-white/10"
          >
            <Plus className="h-3.5 w-3.5 text-sky-500" />
            มอด
          </Link>
          <Link
            to="/admin/articles?new=1"
            className="hidden sm:inline-flex items-center gap-1 rounded-xl px-2.5 py-1.5 text-xs font-bold text-slate-700 hover:bg-sky-50 dark:text-slate-200 dark:hover:bg-white/10"
          >
            <Plus className="h-3.5 w-3.5 text-sky-500" />
            บทความ
          </Link>
          {pendingCount > 0 && (
            <button
              type="button"
              disabled={isPublishing}
              onClick={() => publishNow()}
              className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-sky-500 to-blue-700 px-3 py-1.5 text-xs font-bold text-white shadow-sm hover:from-sky-600 hover:to-blue-800 disabled:opacity-60"
            >
              {isPublishing ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <CloudUpload className="h-3.5 w-3.5" />
              )}
              เผยแพร่ทันที ({pendingCount})
            </button>
          )}
        </div>
      )}

      {/* Clean Sky-Blue / Deep Navy Footer */}
      <footer className="mt-16 border-t border-sky-200/75 bg-white dark:border-sky-900/60 dark:bg-[#081226]">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-10 md:grid-cols-4">
            <div className="md:col-span-2 space-y-4">
              <BrandLogo size="md" siteName={db.settings.siteName} showTagline tagline={db.settings.tagline} />
              <p className="max-w-md text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                {db.settings.footerDescription}
              </p>
              <div className="flex flex-wrap items-center gap-2.5 pt-1">
                {db.settings.discordUrl && (
                  <a
                    href={db.settings.discordUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-xl border border-sky-200 bg-sky-50/70 px-3.5 py-2 text-xs font-bold text-blue-700 transition hover:bg-sky-100 dark:border-sky-800 dark:bg-sky-950/60 dark:text-sky-300"
                  >
                    <MessageSquare className="h-4 w-4" />
                    เข้าร่วม Discord ชุมชน
                  </a>
                )}
                <button
                  type="button"
                  onClick={toggleTheme}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:border-sky-300 dark:border-slate-700 dark:bg-slate-800/60 dark:text-slate-200"
                >
                  {theme === 'dark' ? (
                    <Sun className="h-3.5 w-3.5 text-amber-400" />
                  ) : (
                    <Moon className="h-3.5 w-3.5 text-blue-600" />
                  )}
                  {theme === 'dark' ? t.theme.light : t.theme.dark}
                </button>
              </div>
            </div>

            <div>
              <h4 className="mb-3 text-xs font-extrabold uppercase tracking-wider text-blue-700 dark:text-sky-400">
                หมวดหมู่หลัก
              </h4>
              <ul className="space-y-2 text-sm text-slate-600 dark:text-slate-400">
                <li><Link to="/mods" className="hover:text-sky-600 dark:hover:text-sky-300">คลังมอด &amp; ดาวน์โหลด</Link></li>
                <li><Link to="/updates" className="hover:text-sky-600 dark:hover:text-sky-300">อัพเดทโปรแกรม</Link></li>
                <li><Link to="/encyclopedia" className="hover:text-sky-600 dark:hover:text-sky-300">สารานุกรม</Link></li>
                <li><Link to="/articles" className="hover:text-sky-600 dark:hover:text-sky-300">บทความ &amp; คู่มือ</Link></li>
                <li><Link to="/hub" className="hover:text-sky-600 dark:hover:text-sky-300">อื่นๆ, ประกาศ &amp; FAQ</Link></li>
              </ul>
            </div>

            <div>
              <h4 className="mb-3 text-xs font-extrabold uppercase tracking-wider text-blue-700 dark:text-sky-400">
                จัดการเว็บไซต์
              </h4>
              <ul className="space-y-2 text-sm text-slate-600 dark:text-slate-400">
                <li><Link to="/admin" className="hover:text-sky-600 dark:hover:text-sky-300">เข้าสู่ระบบผู้ดูแล (Admin)</Link></li>
                <li><Link to="/hub" className="hover:text-sky-600 dark:hover:text-sky-300">รายการที่บันทึกไว้</Link></li>
                <li><Link to="/hub" className="hover:text-sky-600 dark:hover:text-sky-300">ติดต่อทีมงาน / ส่งมอด</Link></li>
                {db.settings.contactEmail && (
                  <li>
                    <a
                      href={`mailto:${db.settings.contactEmail}`}
                      className="hover:text-sky-600 dark:hover:text-sky-300"
                    >
                      {db.settings.contactEmail}
                    </a>
                  </li>
                )}
              </ul>
            </div>
          </div>

          <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-sky-100 pt-6 text-xs text-slate-500 dark:border-sky-900/50 dark:text-slate-400 sm:flex-row">
            <p>© {new Date().getFullYear()} {db.settings.siteName}. สงวนลิขสิทธิ์</p>
            <p className="text-[11px] text-slate-400 dark:text-slate-500">
              {db.settings.tagline}
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
};
