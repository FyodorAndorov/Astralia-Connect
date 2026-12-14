import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Clock,
  Compass,
  Cpu,
  Download,
  FileText,
  Globe,
  Heart,
  Layers,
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
  const { db, lang, isAdmin, setSearchOpen } = useApp();

  const publishedMods = useMemo(() => db.mods.filter((m) => m.status === 'published'), [db.mods]);
  const featuredMods = useMemo(() => {
    const feat = publishedMods.filter((m) => m.featured);
    return (feat.length >= 3 ? feat : publishedMods).slice(0, 3);
  }, [publishedMods]);

  const publishedUpdates = useMemo(
    () =>
      db.updates
        .filter((u) => u.status === 'published')
        .sort((a, b) => b.releaseDate.localeCompare(a.releaseDate)),
    [db.updates]
  );

  const latestUpdate = publishedUpdates.find((u) => u.featured) || publishedUpdates[0];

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

  const totalDownloads = useMemo(
    () => publishedMods.reduce((sum, m) => sum + m.downloads, 0),
    [publishedMods]
  );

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

  return (
    <div className="bg-astral-radial">
      {/* HERO SECTION */}
      <section className="relative overflow-hidden border-b border-sky-200/70 bg-astral-grid dark:border-sky-900/50">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8 lg:py-20">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
            {/* Left Copy & Controls */}
            <div className="space-y-6 lg:col-span-7">
              <div className="inline-flex items-center gap-2 rounded-full border border-sky-200 bg-white/90 px-3.5 py-1.5 text-xs font-bold text-blue-700 shadow-xs backdrop-blur-sm dark:border-sky-800/80 dark:bg-[#0D1F3F]/90 dark:text-sky-300">
                <span className="flex h-2 w-2 rounded-full bg-sky-500 animate-pulse" />
                <span>{db.settings.heroBadge}</span>
              </div>

              <h1 className="text-3xl font-extrabold leading-[1.2] tracking-tight text-slate-900 dark:text-white sm:text-5xl">
                {db.settings.heroTitle}
              </h1>

              <p className="max-w-2xl text-base leading-relaxed text-slate-600 dark:text-slate-300 sm:text-lg">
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
                  ค้นหามอด, อัพเดทโปรแกรม, สารานุกรม หรือบทความ...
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
                  สำรวจคลังมอด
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
                  แผงผู้ดูแลระบบ
                </Link>
              </div>

              {/* Live Stats Strip */}
              <div className="grid grid-cols-2 gap-3 pt-4 sm:grid-cols-4">
                {[
                  {
                    label: 'มอดในคลัง',
                    value: `${publishedMods.length}`,
                    sub: publishedMods.length > 0 ? `${formatNumber(totalDownloads)} โหลด` : 'พร้อมอัพโหลด',
                  },
                  {
                    label: 'รุ่นล่าสุด',
                    value: latestUpdate ? `v${latestUpdate.version}` : '—',
                    sub: latestUpdate ? latestUpdate.productName : 'ยังไม่มีรุ่น',
                  },
                  {
                    label: 'สารานุกรม',
                    value: `${publishedWiki.length}`,
                    sub: `${db.encyclopediaCategories.length} หมวดหมู่`,
                  },
                  {
                    label: 'บทความ',
                    value: `${publishedArticles.length}`,
                    sub: publishedArticles.length > 0 ? 'เผยแพร่แล้ว' : 'รอเพิ่มเนื้อหา',
                  },
                ].map((stat) => (
                  <div
                    key={stat.label}
                    className="rounded-2xl border border-sky-100 bg-white/85 px-4 py-3 shadow-xs backdrop-blur-sm dark:border-sky-900/60 dark:bg-[#0C1C38]/85"
                  >
                    <div className="font-mono text-xl font-extrabold text-blue-700 dark:text-sky-300">
                      {stat.value}
                    </div>
                    <div className="text-xs font-bold text-slate-800 dark:text-slate-200">{stat.label}</div>
                    <div className="truncate text-[11px] text-slate-500 dark:text-slate-400">{stat.sub}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Right Visual Showcase Card */}
            <div className="lg:col-span-5">
              <div className="relative">
                <div
                  aria-hidden="true"
                  className="absolute -inset-3 rounded-[2rem] bg-gradient-to-tr from-sky-400/25 via-blue-600/15 to-white/30 blur-2xl dark:from-sky-500/20 dark:via-blue-600/20 dark:to-transparent"
                />
                <div className="relative overflow-hidden rounded-3xl border border-sky-200/80 bg-white shadow-2xl shadow-blue-950/15 dark:border-sky-800/70 dark:bg-[#0D1E3A]">
                  <div className="relative aspect-[16/10] overflow-hidden">
                    <img
                      src="./images/hero-astralia.jpg"
                      alt={db.settings.siteName}
                      className="h-full w-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#061530]/85 via-[#061530]/20 to-transparent" />
                    <div className="absolute bottom-4 left-4 right-4 flex items-end justify-between gap-2 text-white">
                      <div>
                        <span className="inline-flex items-center gap-1 rounded-full bg-sky-500/90 px-2.5 py-0.5 text-[11px] font-bold">
                          <Sparkles className="h-3 w-3" />
                          {latestUpdate ? 'รุ่นเสถียรล่าสุด' : 'พร้อมเริ่มต้นใช้งาน'}
                        </span>
                        <h2 className="mt-1.5 text-lg font-extrabold leading-tight">
                          {latestUpdate
                            ? `${latestUpdate.productName} v${latestUpdate.version}`
                            : db.settings.siteName}
                        </h2>
                      </div>
                      <Link
                        to={latestUpdate ? '/updates' : '/admin'}
                        className="shrink-0 rounded-xl bg-white px-3.5 py-2 text-xs font-bold text-blue-700 shadow hover:bg-sky-50 transition"
                      >
                        {latestUpdate ? 'ดาวน์โหลด' : 'เพิ่มเนื้อหา'}
                      </Link>
                    </div>
                  </div>

                  <div className="space-y-3 p-5">
                    <div className="text-xs font-bold uppercase tracking-wider text-sky-600 dark:text-sky-400">
                      ระบบที่พร้อมใช้งาน
                    </div>
                    <ul className="space-y-2 text-xs sm:text-sm text-slate-600 dark:text-slate-300">
                      <li className="flex items-center gap-2.5">
                        <CheckCircle2 className="h-4 w-4 shrink-0 text-sky-500" />
                        <span>คลังมอด &amp; อัพเดทโปรแกรม พร้อมคำนวณ SHA-256 อัตโนมัติ</span>
                      </li>
                      <li className="flex items-center gap-2.5">
                        <CheckCircle2 className="h-4 w-4 shrink-0 text-sky-500" />
                        <span>สารานุกรม บทความ และระบบจัดการโฆษณาหลายตำแหน่ง</span>
                      </li>
                      <li className="flex items-center gap-2.5">
                        <CheckCircle2 className="h-4 w-4 shrink-0 text-sky-500" />
                        <span>ซิงค์และเผยแพร่ข้อมูลตรงขึ้น GitHub Pages จากหน้าเว็บ</span>
                      </li>
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl space-y-16 px-4 py-12 sm:px-6 lg:px-8">
        {/* HERO PROMO / AD BANNER (renders only when admin adds an active ad) */}
        <AdBanner slot="home-hero-banner" />

        {/* FEATURED MODS SECTION */}
        <section>
          <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-sky-600 dark:text-sky-400">
                <Package className="h-4 w-4" />
                MOD SHOWCASE
              </span>
              <h2 className="mt-1 text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
                คลังมอดล่าสุด
              </h2>
            </div>
            <Link
              to="/mods"
              className="inline-flex items-center gap-1.5 rounded-xl border border-sky-200 bg-white px-4 py-2 text-sm font-bold text-blue-700 transition hover:bg-sky-50 dark:border-sky-800 dark:bg-[#0D1E3B] dark:text-sky-300"
            >
              ดูคลังมอดทั้งหมด ({publishedMods.length})
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          {featuredMods.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-sky-200 bg-white/80 px-6 py-12 text-center dark:border-sky-800/80 dark:bg-[#0D1E3B]/70">
              <Package className="mb-3 h-10 w-10 text-sky-400/70" />
              <p className="text-sm font-bold text-slate-800 dark:text-slate-100">ยังไม่มีมอดในคลัง</p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                อัพโหลดมอดแรกของคุณผ่านแผงผู้ดูแลระบบ เพื่อแสดงผลที่นี่ทันที
              </p>
              <Link
                to={isAdmin ? '/admin/mods?new=1' : '/admin'}
                className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-sky-500 px-4 py-2 text-xs font-bold text-white shadow-sm hover:bg-sky-600"
              >
                <Plus className="h-3.5 w-3.5" />
                เพิ่มมอดแรก
              </Link>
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
                      <div className="absolute left-3 top-3 flex items-center gap-1.5">
                        <span className="rounded-lg bg-white/92 px-2.5 py-1 text-[11px] font-bold text-blue-700 shadow-xs backdrop-blur-sm dark:bg-[#091833]/90 dark:text-sky-300">
                          {mod.category}
                        </span>
                        {mod.featured && (
                          <span className="rounded-lg bg-sky-500 px-2 py-1 text-[11px] font-bold text-white shadow-xs">
                            แนะนำ
                          </span>
                        )}
                      </div>
                      {latestVer && (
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
                          โดย {mod.author}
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

        {/* SOFTWARE UPDATES SPOTLIGHT */}
        <section className="rounded-3xl border border-sky-200/80 bg-white p-6 shadow-sm dark:border-sky-900/70 dark:bg-[#0B1A34] sm:p-8">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-blue-600 dark:text-sky-400">
                <Download className="h-4 w-4" />
                SOFTWARE RELEASES
              </span>
              <h2 className="mt-1 text-2xl font-extrabold text-slate-900 dark:text-white">
                อัพเดทโปรแกรมและบันทึกรุ่นล่าสุด
              </h2>
            </div>
            <Link
              to="/updates"
              className="inline-flex items-center gap-1.5 text-sm font-bold text-blue-700 hover:text-sky-600 dark:text-sky-300"
            >
              ดูประวัติอัพเดททั้งหมด
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          {publishedUpdates.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-sky-200 bg-sky-50/40 px-6 py-10 text-center dark:border-sky-800/70 dark:bg-[#09162E]">
              <Download className="mb-2.5 h-8 w-8 text-sky-400/70" />
              <p className="text-sm font-bold text-slate-800 dark:text-slate-100">ยังไม่มีรายการอัพเดทโปรแกรม</p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                เพิ่มเวอร์ชันโปรแกรมและบันทึกการเปลี่ยนแปลงได้ที่แผงผู้ดูแลระบบ
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
              {publishedUpdates.slice(0, 3).map((upd) => {
                const channelStyle =
                  upd.channel === 'stable'
                    ? 'bg-sky-100 text-blue-800 dark:bg-sky-500/20 dark:text-sky-300'
                    : upd.channel === 'beta'
                      ? 'bg-indigo-100 text-indigo-800 dark:bg-indigo-500/20 dark:text-indigo-300'
                      : 'bg-amber-100 text-amber-800 dark:bg-amber-500/20 dark:text-amber-300';

                return (
                  <div
                    key={upd.id}
                    className="flex flex-col rounded-2xl border border-sky-100 bg-sky-50/40 p-5 transition hover:border-sky-300 dark:border-sky-900/60 dark:bg-[#102344]/70"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-xs font-extrabold text-blue-700 dark:text-sky-300">
                        {upd.productName} · v{upd.version}
                      </span>
                      <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase ${channelStyle}`}>
                        {upd.channel}
                      </span>
                    </div>
                    <h3 className="mt-2.5 text-base font-bold text-slate-900 dark:text-white">
                      {upd.title}
                    </h3>
                    <p className="mt-2 flex-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                      {upd.summary}
                    </p>
                    <div className="mt-4 flex items-center justify-between border-t border-sky-200/60 pt-3 text-xs dark:border-sky-800/50">
                      <span className="text-slate-500 dark:text-slate-400">
                        {formatThaiDate(upd.releaseDate, lang)}
                      </span>
                      <Link
                        to="/updates"
                        className="inline-flex items-center gap-1 font-bold text-blue-700 hover:text-sky-500 dark:text-sky-300"
                      >
                        รายละเอียด &amp; โหลด
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    </div>
                  </div>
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
                ENCYCLOPEDIA &amp; WIKI
              </span>
              <h2 className="mt-1 text-2xl font-extrabold text-slate-900 dark:text-white sm:text-3xl">
                สารานุกรมและคลังองค์ความรู้
              </h2>
            </div>
            <Link
              to="/encyclopedia"
              className="inline-flex items-center gap-1.5 rounded-xl border border-sky-200 bg-white px-4 py-2 text-sm font-bold text-blue-700 transition hover:bg-sky-50 dark:border-sky-800 dark:bg-[#0D1E3B] dark:text-sky-300"
            >
              เปิดสารานุกรมทั้งหมด
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          {db.encyclopediaCategories.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-sky-200 bg-white/80 px-6 py-10 text-center dark:border-sky-800/80 dark:bg-[#0D1E3B]/70">
              <BookOpen className="mb-2.5 h-9 w-9 text-sky-400/70" />
              <p className="text-sm font-bold text-slate-800 dark:text-slate-100">ยังไม่มีหมวดหมู่สารานุกรม</p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                สร้างหมวดหมู่และหัวข้อสารานุกรมได้เองในหน้าจัดการสารานุกรม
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
                ARTICLES &amp; GUIDES
              </span>
              <h2 className="mt-1 text-2xl font-extrabold text-slate-900 dark:text-white sm:text-3xl">
                บทความและข่าวสารล่าสุด
              </h2>
            </div>
            <Link
              to="/articles"
              className="inline-flex items-center gap-1.5 rounded-xl border border-sky-200 bg-white px-4 py-2 text-sm font-bold text-blue-700 transition hover:bg-sky-50 dark:border-sky-800 dark:bg-[#0D1E3B] dark:text-sky-300"
            >
              อ่านบทความทั้งหมด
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
                        <span className="rounded-md bg-sky-100 px-2 py-0.5 font-bold text-blue-700 dark:bg-sky-900/70 dark:text-sky-300">
                          {art.category}
                        </span>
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

        {/* COMMUNITY & OTHERS QUICK HUB BANNER */}
        <section className="rounded-3xl border border-sky-200/80 bg-gradient-to-br from-sky-50 via-white to-blue-50 p-6 sm:p-8 dark:border-sky-800/60 dark:from-[#0C1D3C] dark:via-[#0F244A] dark:to-[#09152E]">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
            <div className="max-w-2xl space-y-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-sky-600 dark:text-sky-400">
                <Compass className="h-4 w-4" />
                COMMUNITY, STATUS &amp; MORE
              </span>
              <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white">
                ศูนย์รวมชุมชน ประกาศสำคัญ สถานะระบบ และคำถามที่พบบ่อย
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-300">
                จัดการประกาศ เครื่องมือเสริม สถานะบริการ รายการโปรด และคำถามที่พบบ่อยทั้งหมดได้จากแผงผู้ดูแลระบบ
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link
                to="/hub"
                className="inline-flex items-center gap-2 rounded-xl bg-blue-700 px-5 py-3 text-sm font-bold text-white shadow-md shadow-blue-700/20 transition hover:bg-blue-800 dark:bg-sky-500 dark:text-slate-950 dark:hover:bg-sky-400"
              >
                เข้าสู่ศูนย์ชุมชน &amp; อื่นๆ
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/admin"
                className="inline-flex items-center gap-2 rounded-xl border border-sky-300 bg-white px-5 py-3 text-sm font-bold text-blue-700 transition hover:bg-sky-50 dark:border-sky-700 dark:bg-[#0A1833] dark:text-sky-300"
              >
                <ShieldCheck className="h-4 w-4" />
                เข้าสู่ระบบผู้ดูแล
              </Link>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};
