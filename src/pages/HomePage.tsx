import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Bookmark,
  BookOpen,
  Clock,
  Compass,
  Cpu,
  Download,
  FileText,
  Globe,
  Heart,
  Layers,
  Megaphone,
  Package,
  Plus,
  Search,
  Shield,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { AdBanner } from '../components/AdBanner';
import { useApp } from '../context/AppContext';
import { formatNumber, formatThaiDate, resolveAssetUrl } from '../utils/format';

export const HomePage: React.FC = () => {
  const { db, lang, isAdmin, bookmarks, setSearchOpen } = useApp();

  const publishedMods = useMemo(() => db.mods.filter((m) => m.status === 'published'), [db.mods]);
  const featuredMods = useMemo(() => {
    const feat = publishedMods.filter((m) => m.featured);
    return (feat.length >= 3 ? feat : publishedMods).slice(0, 6);
  }, [publishedMods]);

  const publishedPrograms = useMemo(
    () =>
      (db.programs || [])
        .filter((p) => p.status === 'published')
        .sort((a, b) => (a.featured === b.featured ? b.updatedAt.localeCompare(a.updatedAt) : a.featured ? -1 : 1)),
    [db.programs]
  );

  const publishedWiki = useMemo(
    () => db.encyclopedia.filter((e) => e.status === 'published'),
    [db.encyclopedia]
  );

  const publishedArticles = useMemo(
    () =>
      db.articles
        .filter((a) => a.status === 'published')
        .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt)),
    [db.articles]
  );

  const activeExtrasCount = useMemo(
    () =>
      (db.customSections || []).filter((s) => s.active).length +
      db.resources.filter((r) => r.active).length +
      db.announcements.filter((a) => a.active).length,
    [db.announcements, db.customSections, db.resources]
  );

  const totalSaved =
    bookmarks.mods.length + bookmarks.articles.length + bookmarks.encyclopedia.length;

  const renderCategoryIcon = (icon: string) => {
    switch (icon) {
      case 'cpu':
        return <Cpu className="h-5 w-5" />;
      case 'layers':
        return <Layers className="h-5 w-5" />;
      case 'sparkles':
        return <Sparkles className="h-5 w-5" />;
      case 'shield':
        return <Shield className="h-5 w-5" />;
      case 'globe':
        return <Globe className="h-5 w-5" />;
      default:
        return <BookOpen className="h-5 w-5" />;
    }
  };

  const quickModules = [
    {
      to: '/mods',
      title: 'คลังมอด',
      desc: 'ค้นหาและดาวน์โหลดมอดแยกตามเกมและหมวดหมู่',
      count: `${publishedMods.length} มอด`,
      icon: Package,
      accent: 'from-sky-400 to-blue-600',
    },
    {
      to: '/programs',
      title: 'โปรแกรม & อัพเดท',
      desc: 'ดูคุณสมบัติเด่น ดาวน์โหลดรุ่นล่าสุด และอ่าน Changelog',
      count: `${publishedPrograms.length} โปรแกรม`,
      icon: Download,
      accent: 'from-blue-500 to-blue-700',
    },
    {
      to: '/encyclopedia',
      title: 'สารานุกรม',
      desc: 'คลังข้อมูลอ้างอิง คู่มือ และองค์ความรู้ต่างๆ',
      count: `${publishedWiki.length} หัวข้อ`,
      icon: BookOpen,
      accent: 'from-cyan-500 to-sky-600',
    },
    {
      to: '/articles',
      title: 'บทความ',
      desc: 'บทความ รีวิว ทิปส์ และข่าวสารที่น่าสนใจ',
      count: `${publishedArticles.length} บทความ`,
      icon: FileText,
      accent: 'from-sky-500 to-indigo-600',
    },
    {
      to: '/hub',
      title: 'อื่นๆ & ชุมชน',
      desc: 'ประกาศ ทรัพยากร เนื้อหาอิสระ FAQ และติดต่อ',
      count: `${activeExtrasCount} รายการ`,
      icon: Compass,
      accent: 'from-blue-600 to-indigo-700',
    },
    {
      to: '/hub',
      title: 'ที่บันทึกไว้',
      desc: 'รวมมอด สารานุกรม และบทความที่คุณบุ๊กมาร์กไว้',
      count: `${totalSaved} รายการ`,
      icon: Bookmark,
      accent: 'from-sky-400 to-cyan-600',
    },
  ];

  return (
    <div className="bg-astral-radial">
      {/* HERO SECTION */}
      <section className="relative overflow-hidden border-b border-sky-200/70 bg-astral-grid dark:border-sky-900/50">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
            {/* Left Copy & Search */}
            <div className="space-y-6 lg:col-span-6">
              {db.settings.heroBadge && (
                <div className="inline-flex items-center gap-2 rounded-full border border-sky-200 bg-white/90 px-3.5 py-1.5 text-xs font-bold text-blue-700 shadow-xs backdrop-blur-sm dark:border-sky-800/80 dark:bg-[#0D1F3F]/90 dark:text-sky-300">
                  <span className="flex h-2 w-2 rounded-full bg-sky-500 animate-pulse" />
                  <span>{db.settings.heroBadge}</span>
                </div>
              )}

              <h1 className="text-3xl font-extrabold leading-[1.2] tracking-tight text-slate-900 dark:text-white sm:text-5xl">
                {db.settings.heroTitle}
              </h1>

              <p className="max-w-xl text-base leading-relaxed text-slate-600 dark:text-slate-300 sm:text-lg">
                {db.settings.heroSubtitle}
              </p>

              {/* Quick Instant Search Bar */}
              <button
                type="button"
                onClick={() => setSearchOpen(true)}
                className="group flex w-full max-w-xl items-center justify-between gap-3 rounded-2xl border border-sky-200/90 bg-white/95 px-4 py-3.5 text-left shadow-md shadow-sky-900/5 transition hover:border-sky-400 hover:shadow-lg hover:shadow-sky-500/10 dark:border-sky-800/80 dark:bg-[#0C1D3A]/95 dark:hover:border-sky-500"
              >
                <span className="flex items-center gap-3 text-sm text-slate-400 group-hover:text-slate-600 dark:group-hover:text-slate-200">
                  <Search className="h-5 w-5 text-sky-500" />
                  ค้นหามอด, โปรแกรม, สารานุกรม หรือบทความทั้งเว็บ...
                </span>
                <kbd className="hidden sm:inline-flex rounded-lg border border-sky-100 bg-sky-50 px-2.5 py-1 font-mono text-xs font-semibold text-sky-700 dark:border-sky-800 dark:bg-sky-950 dark:text-sky-300">
                  Ctrl + K
                </kbd>
              </button>

              {/* Primary CTAs */}
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Link
                  to="/mods"
                  className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-sky-500 via-blue-600 to-blue-700 px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-sky-500/25 transition hover:-translate-y-0.5 hover:from-sky-600 hover:to-blue-800"
                >
                  <Package className="h-4 w-4" />
                  เข้าสู่คลังมอด
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  to="/updates"
                  className="inline-flex items-center gap-2 rounded-xl border border-sky-200 bg-white px-5 py-3.5 text-sm font-bold text-blue-700 shadow-xs transition hover:border-sky-400 hover:bg-sky-50 dark:border-sky-800 dark:bg-[#0E203F] dark:text-sky-300 dark:hover:bg-[#132B52]"
                >
                  <Download className="h-4 w-4" />
                  อัพเดทโปรแกรม
                </Link>
                <Link
                  to="/admin"
                  className="inline-flex items-center gap-2 rounded-xl border border-slate-200/90 bg-white/80 px-4 py-3.5 text-sm font-semibold text-slate-700 transition hover:border-sky-300 hover:text-blue-700 dark:border-slate-700 dark:bg-slate-900/50 dark:text-slate-300 dark:hover:text-sky-300"
                >
                  <ShieldCheck className="h-4 w-4 text-sky-500" />
                  จัดการเว็บ (Admin)
                </Link>
              </div>
            </div>

            {/* Right Clear 6-Function Navigation Grid */}
            <div className="lg:col-span-6">
              <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3">
                {quickModules.map((mod) => {
                  const Icon = mod.icon;
                  return (
                    <Link
                      key={mod.title}
                      to={mod.to}
                      className="group flex flex-col justify-between rounded-2xl border border-sky-200/80 bg-white/95 p-4 shadow-sm transition-all duration-200 hover:-translate-y-1 hover:border-sky-400 hover:shadow-lg hover:shadow-sky-500/10 dark:border-sky-900/80 dark:bg-[#0C1D3A]/95 dark:hover:border-sky-500"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <span
                            className={`flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br ${mod.accent} text-white shadow-sm`}
                          >
                            <Icon className="h-5 w-5" />
                          </span>
                          <span className="rounded-md bg-sky-50 px-2 py-0.5 font-mono text-[11px] font-bold text-blue-700 dark:bg-sky-950/80 dark:text-sky-300">
                            {mod.count}
                          </span>
                        </div>
                        <h2 className="mt-3 text-sm font-extrabold text-slate-900 group-hover:text-blue-700 dark:text-white dark:group-hover:text-sky-300">
                          {mod.title}
                        </h2>
                        <p className="mt-1 line-clamp-2 text-[11px] leading-relaxed text-slate-500 dark:text-slate-400">
                          {mod.desc}
                        </p>
                      </div>
                      <div className="mt-3 inline-flex items-center gap-1 text-[11px] font-bold text-sky-600 dark:text-sky-400">
                        เปิดดู <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5" />
                      </div>
                    </Link>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl space-y-14 px-4 py-12 sm:px-6 lg:px-8">
        {/* HERO PROMO / AD BANNER */}
        <AdBanner slot="home-hero-banner" />

        {/* PINNED ANNOUNCEMENTS STRIP (renders when admin adds announcements) */}
        {db.announcements.some((a) => a.active) && (
          <section className="rounded-2xl border border-sky-200/80 bg-white p-5 shadow-xs dark:border-sky-900/70 dark:bg-[#0D1E3B]">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="flex items-center gap-2 text-sm font-extrabold text-blue-700 dark:text-sky-300">
                <Megaphone className="h-4 w-4" />
                ประกาศล่าสุด
              </h2>
              <Link to="/hub" className="text-xs font-bold text-sky-600 hover:underline dark:text-sky-400">
                ดูทั้งหมด →
              </Link>
            </div>
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              {db.announcements
                .filter((a) => a.active)
                .slice(0, 2)
                .map((ann) => (
                  <div
                    key={ann.id}
                    className="rounded-xl border border-sky-100 bg-sky-50/50 p-3.5 dark:border-sky-900/60 dark:bg-[#09162E]"
                  >
                    <div className="flex items-center justify-between gap-2 text-[11px] text-slate-400">
                      <span className="font-bold uppercase text-sky-600 dark:text-sky-400">{ann.type}</span>
                      <span>{formatThaiDate(ann.date, lang)}</span>
                    </div>
                    <div className="mt-1 text-sm font-bold text-slate-900 dark:text-white">{ann.title}</div>
                    <p className="mt-0.5 line-clamp-2 text-xs text-slate-600 dark:text-slate-300">{ann.body}</p>
                  </div>
                ))}
            </div>
          </section>
        )}

        {/* MODS SHOWCASE SECTION */}
        <section>
          <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-sky-600 dark:text-sky-400">
                <Package className="h-4 w-4" />
                MODS
              </span>
              <h2 className="mt-1 text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
                คลังมอดล่าสุด
              </h2>
            </div>
            <div className="flex items-center gap-2">
              {isAdmin && (
                <Link
                  to="/admin/mods?new=1"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-sky-500 px-3.5 py-2 text-xs font-bold text-white hover:bg-sky-600"
                >
                  <Plus className="h-3.5 w-3.5" />
                  อัพโหลดมอด
                </Link>
              )}
              <Link
                to="/mods"
                className="inline-flex items-center gap-1.5 rounded-xl border border-sky-200 bg-white px-4 py-2 text-sm font-bold text-blue-700 transition hover:bg-sky-50 dark:border-sky-800 dark:bg-[#0D1E3B] dark:text-sky-300"
              >
                ดูทั้งหมด ({publishedMods.length})
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>

          {featuredMods.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-sky-200 bg-white/80 px-6 py-12 text-center dark:border-sky-800/80 dark:bg-[#0D1E3B]/70">
              <Package className="mb-3 h-10 w-10 text-sky-400/70" />
              <p className="text-sm font-bold text-slate-800 dark:text-slate-100">ยังไม่มีมอดในคลัง</p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                สามารถเพิ่มมอดและไฟล์ดาวน์โหลดได้จากแผงผู้ดูแลระบบ
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {featuredMods.map((mod) => {
                const latestVer = mod.versions.find((v) => v.isLatest) || mod.versions[0];
                return (
                  <Link
                    key={mod.id}
                    to={`/mods/${mod.slug}`}
                    className="group flex flex-col overflow-hidden rounded-2xl border border-sky-100 bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-sky-300 hover:shadow-xl hover:shadow-sky-500/10 dark:border-sky-900/70 dark:bg-[#0D1E3B] dark:hover:border-sky-600"
                  >
                    <div className="relative aspect-[16/10] overflow-hidden bg-sky-50 dark:bg-slate-900">
                      {mod.coverImage ? (
                        <img
                          src={resolveAssetUrl(mod.coverImage)}
                          alt={mod.title}
                          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                          loading="lazy"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-sky-100 to-blue-100 dark:from-sky-950 dark:to-blue-950">
                          <Package className="h-10 w-10 text-sky-400" />
                        </div>
                      )}
                      <div className="absolute left-3 top-3 flex flex-wrap items-center gap-1.5">
                        {mod.gameName && (
                          <span className="rounded-lg bg-blue-700/90 px-2.5 py-1 text-[11px] font-bold text-white backdrop-blur-sm">
                            {mod.gameName}
                          </span>
                        )}
                        {mod.category && (
                          <span className="rounded-lg bg-white/92 px-2.5 py-1 text-[11px] font-bold text-blue-700 shadow-xs backdrop-blur-sm dark:bg-[#091833]/90 dark:text-sky-300">
                            {mod.category}
                          </span>
                        )}
                      </div>
                      {latestVer?.version && (
                        <span className="absolute bottom-3 right-3 rounded-lg bg-slate-950/75 px-2.5 py-1 font-mono text-[11px] font-semibold text-sky-200 backdrop-blur-sm">
                          v{latestVer.version}
                        </span>
                      )}
                    </div>
                    <div className="flex flex-1 flex-col p-5">
                      <h3 className="text-lg font-extrabold text-slate-900 group-hover:text-blue-700 dark:text-white dark:group-hover:text-sky-300 transition">
                        {mod.title}
                      </h3>
                      <p className="mt-1.5 line-clamp-2 flex-1 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                        {mod.tagline}
                      </p>
                      <div className="mt-4 flex items-center justify-between border-t border-sky-100 pt-3.5 text-xs text-slate-500 dark:border-sky-900/60 dark:text-slate-400">
                        <span className="font-semibold text-slate-700 dark:text-slate-300">
                          {mod.author ? `โดย ${mod.author}` : formatThaiDate(mod.updatedAt, lang)}
                        </span>
                        <div className="flex items-center gap-3 font-mono">
                          <span className="inline-flex items-center gap-1">
                            <Download className="h-3.5 w-3.5 text-sky-500" />
                            {formatNumber(mod.downloads)}
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <Heart className="h-3.5 w-3.5 text-blue-500" />
                            {formatNumber(mod.likes)}
                          </span>
                        </div>
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </section>

        {/* PROGRAMS & UPDATES SPOTLIGHT */}
        <section className="rounded-3xl border border-sky-200/80 bg-white p-6 shadow-sm dark:border-sky-900/70 dark:bg-[#0B1A34] sm:p-8">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-blue-600 dark:text-sky-400">
                <Download className="h-4 w-4" />
                PROGRAMS &amp; UPDATES
              </span>
              <h2 className="mt-1 text-2xl font-extrabold text-slate-900 dark:text-white">
                โปรแกรมและอัพเดทเวอร์ชันล่าสุด
              </h2>
            </div>
            <Link
              to="/programs"
              className="inline-flex items-center gap-1.5 text-sm font-bold text-blue-700 hover:text-sky-600 dark:text-sky-300"
            >
              ดูโปรแกรมทั้งหมด ({publishedPrograms.length})
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          {publishedPrograms.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-sky-200 bg-sky-50/40 px-6 py-10 text-center dark:border-sky-800/70 dark:bg-[#09162E]">
              <Download className="mb-2.5 h-8 w-8 text-sky-400/70" />
              <p className="text-sm font-bold text-slate-800 dark:text-slate-100">ยังไม่มีโปรแกรมในหมวดนี้</p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                เมื่อเพิ่มโปรแกรม คุณสมบัติ และเวอร์ชันอัพเดท รายการจะแสดงที่นี่ทันที
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
              {publishedPrograms.slice(0, 3).map((prog) => {
                const latest = prog.versions.find((v) => v.isLatest) || prog.versions[0];
                const channelStyle =
                  latest?.channel === 'beta'
                    ? 'bg-indigo-100 text-indigo-800 dark:bg-indigo-500/20 dark:text-indigo-300'
                    : latest?.channel === 'hotfix'
                      ? 'bg-amber-100 text-amber-800 dark:bg-amber-500/20 dark:text-amber-300'
                      : 'bg-sky-100 text-blue-800 dark:bg-sky-500/20 dark:text-sky-300';

                return (
                  <Link
                    key={prog.id}
                    to={`/programs/${prog.slug}`}
                    className="group flex flex-col rounded-2xl border border-sky-100 bg-sky-50/40 p-5 transition hover:border-sky-300 hover:shadow-md dark:border-sky-900/60 dark:bg-[#102344]/70"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-xs font-extrabold text-blue-700 dark:text-sky-300">
                        {latest ? `v${latest.version}` : prog.category || 'โปรแกรม'}
                      </span>
                      {latest && (
                        <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase ${channelStyle}`}>
                          {latest.channel}
                        </span>
                      )}
                    </div>
                    <h3 className="mt-2 text-base font-extrabold text-slate-900 group-hover:text-blue-700 dark:text-white dark:group-hover:text-sky-300">
                      {prog.name}
                    </h3>
                    <p className="mt-1.5 line-clamp-2 flex-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                      {prog.tagline}
                    </p>
                    {prog.features.length > 0 && (
                      <div className="mt-3 space-y-1 text-[11px] text-slate-600 dark:text-slate-300">
                        {prog.features.slice(0, 2).map((f, i) => (
                          <div key={i} className="truncate">• {f}</div>
                        ))}
                      </div>
                    )}
                    <div className="mt-4 flex items-center justify-between border-t border-sky-200/60 pt-3 text-xs dark:border-sky-800/50">
                      <span className="text-slate-500 dark:text-slate-400">
                        {latest ? formatThaiDate(latest.releaseDate, lang) : formatThaiDate(prog.updatedAt, lang)}
                      </span>
                      <span className="inline-flex items-center gap-1 font-bold text-blue-700 dark:text-sky-300">
                        ดูคุณสมบัติ &amp; โหลด
                        <ArrowRight className="h-3.5 w-3.5" />
                      </span>
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </section>

        {/* MID LEADERBOARD AD */}
        <AdBanner slot="home-mid-leaderboard" />

        {/* ENCYCLOPEDIA CATEGORIES */}
        <section>
          <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-sky-600 dark:text-sky-400">
                <BookOpen className="h-4 w-4" />
                ENCYCLOPEDIA
              </span>
              <h2 className="mt-1 text-2xl font-extrabold text-slate-900 dark:text-white sm:text-3xl">
                สารานุกรมและคลังความรู้
              </h2>
            </div>
            <Link
              to="/encyclopedia"
              className="inline-flex items-center gap-1.5 rounded-xl border border-sky-200 bg-white px-4 py-2 text-sm font-bold text-blue-700 transition hover:bg-sky-50 dark:border-sky-800 dark:bg-[#0D1E3B] dark:text-sky-300"
            >
              เปิดสารานุกรม ({publishedWiki.length})
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          {db.encyclopediaCategories.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-sky-200 bg-white/80 px-6 py-10 text-center dark:border-sky-800/80 dark:bg-[#0D1E3B]/70">
              <BookOpen className="mb-2.5 h-9 w-9 text-sky-400/70" />
              <p className="text-sm font-bold text-slate-800 dark:text-slate-100">ยังไม่มีหมวดหมู่สารานุกรม</p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                สามารถสร้างหมวดหมู่และเพิ่มข้อมูลสารานุกรมได้จากแผงผู้ดูแลระบบ
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {db.encyclopediaCategories.map((cat) => {
                const count = publishedWiki.filter((e) => e.categoryId === cat.id).length;
                return (
                  <Link
                    key={cat.id}
                    to={`/encyclopedia?category=${cat.id}`}
                    className="group rounded-2xl border border-sky-100 bg-white p-5 shadow-xs transition hover:-translate-y-0.5 hover:border-sky-300 hover:shadow-md dark:border-sky-900/70 dark:bg-[#0D1E3B] dark:hover:border-sky-600"
                  >
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-sky-500 to-blue-700 text-white shadow-sm shadow-sky-500/20">
                      {renderCategoryIcon(cat.icon)}
                    </div>
                    <h3 className="mt-4 text-base font-extrabold text-slate-900 group-hover:text-blue-700 dark:text-white dark:group-hover:text-sky-300">
                      {cat.name}
                    </h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                      {cat.description}
                    </p>
                    <div className="mt-3 text-xs font-bold text-sky-600 dark:text-sky-400">
                      {count} หัวข้อ →
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </section>

        {/* LATEST ARTICLES */}
        <section>
          <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-blue-600 dark:text-sky-400">
                <FileText className="h-4 w-4" />
                ARTICLES
              </span>
              <h2 className="mt-1 text-2xl font-extrabold text-slate-900 dark:text-white sm:text-3xl">
                บทความล่าสุด
              </h2>
            </div>
            <Link
              to="/articles"
              className="inline-flex items-center gap-1.5 rounded-xl border border-sky-200 bg-white px-4 py-2 text-sm font-bold text-blue-700 transition hover:bg-sky-50 dark:border-sky-800 dark:bg-[#0D1E3B] dark:text-sky-300"
            >
              อ่านบทความทั้งหมด ({publishedArticles.length})
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          {publishedArticles.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-sky-200 bg-white/80 px-6 py-10 text-center dark:border-sky-800/80 dark:bg-[#0D1E3B]/70">
              <FileText className="mb-2.5 h-9 w-9 text-sky-400/70" />
              <p className="text-sm font-bold text-slate-800 dark:text-slate-100">ยังไม่มีบทความ</p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                เริ่มเขียนบทความหรือคู่มือแรกของคุณได้ในแผงผู้ดูแลระบบ
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
              {publishedArticles.slice(0, 4).map((art) => (
                <Link
                  key={art.id}
                  to={`/articles/${art.slug}`}
                  className="group flex flex-col overflow-hidden rounded-2xl border border-sky-100 bg-white shadow-xs transition hover:border-sky-300 hover:shadow-lg dark:border-sky-900/70 dark:bg-[#0D1E3B] sm:flex-row"
                >
                  <div className="aspect-[16/10] shrink-0 overflow-hidden bg-sky-50 sm:aspect-auto sm:w-48 dark:bg-slate-900">
                    {art.coverImage ? (
                      <img
                        src={resolveAssetUrl(art.coverImage)}
                        alt={art.title}
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                        loading="lazy"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-sky-100 to-blue-100 dark:from-sky-950 dark:to-blue-950">
                        <FileText className="h-8 w-8 text-sky-400" />
                      </div>
                    )}
                  </div>
                  <div className="flex flex-1 flex-col justify-between p-5">
                    <div>
                      <div className="flex items-center gap-2 text-xs">
                        {art.category && (
                          <span className="rounded-md bg-sky-100 px-2 py-0.5 font-bold text-blue-700 dark:bg-sky-900/70 dark:text-sky-300">
                            {art.category}
                          </span>
                        )}
                        <span className="inline-flex items-center gap-1 text-slate-400">
                          <Clock className="h-3 w-3" />
                          {art.readTimeMinutes} นาที
                        </span>
                      </div>
                      <h3 className="mt-2 line-clamp-2 text-base font-extrabold text-slate-900 group-hover:text-blue-700 dark:text-white dark:group-hover:text-sky-300">
                        {art.title}
                      </h3>
                      <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                        {art.excerpt}
                      </p>
                    </div>
                    <div className="mt-3 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                      <span>{art.author}</span>
                      <span>{formatThaiDate(art.publishedAt, lang)}</span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
};
