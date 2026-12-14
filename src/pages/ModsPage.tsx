import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Bookmark,
  Download,
  Filter,
  Heart,
  LayoutGrid,
  List,
  Package,
  Search,
  Sparkles,
  Upload,
} from 'lucide-react';
import { AdBanner } from '../components/AdBanner';
import { useApp } from '../context/AppContext';
import { formatBytes, formatNumber, formatThaiDate, resolveAssetUrl } from '../utils/format';

export const ModsPage: React.FC = () => {
  const { db, lang, isBookmarked, toggleBookmark, isAdmin } = useApp();
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('all');
  const [compat, setCompat] = useState('all');
  const [sortBy, setSortBy] = useState<'featured' | 'downloads' | 'latest' | 'likes'>('featured');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  const publishedMods = useMemo(() => db.mods.filter((m) => m.status === 'published'), [db.mods]);

  const categories = useMemo(
    () => Array.from(new Set(publishedMods.map((m) => m.category))),
    [publishedMods]
  );

  const compatVersions = useMemo(
    () => Array.from(new Set(publishedMods.flatMap((m) => m.compatibility))),
    [publishedMods]
  );

  const filteredMods = useMemo(() => {
    const q = search.trim().toLowerCase();
    return publishedMods
      .filter((m) => {
        if (category !== 'all' && m.category !== category) return false;
        if (compat !== 'all' && !m.compatibility.includes(compat)) return false;
        if (!q) return true;
        return `${m.title} ${m.gameName || ''} ${m.tagline} ${m.author} ${m.category} ${m.tags.join(' ')}`
          .toLowerCase()
          .includes(q);
      })
      .sort((a, b) => {
        if (sortBy === 'downloads') return b.downloads - a.downloads;
        if (sortBy === 'likes') return b.likes - a.likes;
        if (sortBy === 'latest') return b.updatedAt.localeCompare(a.updatedAt);
        // featured first, then downloads
        if (a.featured !== b.featured) return a.featured ? -1 : 1;
        return b.downloads - a.downloads;
      });
  }, [publishedMods, search, category, compat, sortBy]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Page Header */}
      <div className="mb-8 flex flex-col justify-between gap-4 rounded-3xl border border-sky-200/80 bg-gradient-to-br from-white via-sky-50/70 to-blue-50/80 p-6 shadow-xs dark:border-sky-900/70 dark:from-[#0C1D3B] dark:via-[#0F2347] dark:to-[#0A1831] sm:flex-row sm:items-center sm:p-8">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-sky-600 dark:text-sky-400">
            <Package className="h-4 w-4" />
            ASTRALIA MOD REPOSITORY
          </span>
          <h1 className="mt-1 text-2xl font-extrabold text-slate-900 dark:text-white sm:text-3xl">
            คลังมอดและส่วนเสริมทั้งหมด
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm text-slate-600 dark:text-slate-300">
            คัดสรรและตรวจสอบลายเซ็น SHA-256 ทุกไฟล์ พร้อมแยกหมวดหมู่ เวอร์ชันที่รองรับ และประวัติการอัพเดทชัดเจน
          </p>
        </div>
        <Link
          to={isAdmin ? '/admin/mods' : '/hub'}
          className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-gradient-to-r from-sky-500 to-blue-700 px-5 py-3 text-sm font-bold text-white shadow-md shadow-sky-500/20 transition hover:from-sky-600 hover:to-blue-800"
        >
          <Upload className="h-4 w-4" />
          {isAdmin ? 'อัพโหลดมอดใหม่ (Admin)' : 'ส่งมอดเข้าร่วมคลัง'}
        </Link>
      </div>

      {/* Filter & Search Toolbar */}
      <div className="mb-6 space-y-4 rounded-2xl border border-sky-100 bg-white p-4 shadow-xs dark:border-sky-900/70 dark:bg-[#0C1D3A]">
        <div className="flex flex-col gap-3 md:flex-row md:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-sky-500" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="ค้นหาชื่อมอด, ผู้สร้าง, แท็ก (เช่น UI, Shaders, FPS)..."
              className="w-full rounded-xl border border-sky-200 bg-sky-50/40 py-2.5 pl-10 pr-4 text-sm text-slate-900 placeholder-slate-400 focus:border-sky-500 focus:bg-white focus:outline-none dark:border-sky-800/80 dark:bg-[#08152C] dark:text-white"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex items-center gap-1.5 rounded-xl border border-sky-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 dark:border-sky-800 dark:bg-[#08152C] dark:text-slate-200">
              <Filter className="h-3.5 w-3.5 text-sky-500" />
              <select
                value={compat}
                onChange={(e) => setCompat(e.target.value)}
                aria-label="กรองตามเวอร์ชันที่รองรับ"
                className="bg-transparent focus:outline-none"
              >
                <option value="all">รองรับทุกเวอร์ชัน</option>
                {compatVersions.map((v) => (
                  <option key={v} value={v}>
                    {v}
                  </option>
                ))}
              </select>
            </div>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
              aria-label="เรียงลำดับมอด"
              className="rounded-xl border border-sky-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 focus:border-sky-500 focus:outline-none dark:border-sky-800 dark:bg-[#08152C] dark:text-slate-200"
            >
              <option value="featured">แนะนำก่อน</option>
              <option value="downloads">ยอดดาวน์โหลดสูงสุด</option>
              <option value="latest">อัพเดทล่าสุด</option>
              <option value="likes">ถูกใจมากที่สุด</option>
            </select>

            <div className="inline-flex rounded-xl border border-sky-200 p-0.5 dark:border-sky-800">
              <button
                type="button"
                onClick={() => setViewMode('grid')}
                aria-label="มุมมองตาราง"
                className={`rounded-lg p-1.5 ${
                  viewMode === 'grid'
                    ? 'bg-sky-500 text-white'
                    : 'text-slate-500 hover:text-blue-700 dark:text-slate-400'
                }`}
              >
                <LayoutGrid className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => setViewMode('list')}
                aria-label="มุมมองรายการ"
                className={`rounded-lg p-1.5 ${
                  viewMode === 'list'
                    ? 'bg-sky-500 text-white'
                    : 'text-slate-500 hover:text-blue-700 dark:text-slate-400'
                }`}
              >
                <List className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Category Filter Pills */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setCategory('all')}
            className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
              category === 'all'
                ? 'bg-blue-700 text-white shadow-xs dark:bg-sky-500 dark:text-slate-950'
                : 'bg-sky-50 text-slate-600 hover:bg-sky-100 dark:bg-sky-950/70 dark:text-slate-300'
            }`}
          >
            ทั้งหมด ({publishedMods.length})
          </button>
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                category === cat
                  ? 'bg-blue-700 text-white shadow-xs dark:bg-sky-500 dark:text-slate-950'
                  : 'bg-sky-50 text-slate-600 hover:bg-sky-100 dark:bg-sky-950/70 dark:text-slate-300'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Main Content + Sidebar */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="lg:col-span-9">
          {filteredMods.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-sky-200 bg-white py-16 text-center dark:border-sky-800 dark:bg-[#0C1D3A]">
              <Package className="mx-auto mb-3 h-10 w-10 text-sky-300 dark:text-sky-700" />
              {publishedMods.length === 0 ? (
                <>
                  <p className="text-base font-bold text-slate-800 dark:text-slate-200">ยังไม่มีมอดในคลัง</p>
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                    ผู้ดูแลระบบสามารถอัพโหลดมอดแรกเข้าคลังได้ทันที
                  </p>
                  <Link
                    to={isAdmin ? '/admin/mods?new=1' : '/admin'}
                    className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-sky-500 px-4 py-2 text-xs font-bold text-white hover:bg-sky-600"
                  >
                    <Upload className="h-3.5 w-3.5" />
                    อัพโหลดมอดแรก
                  </Link>
                </>
              ) : (
                <>
                  <p className="text-base font-bold text-slate-800 dark:text-slate-200">ไม่พบมอดที่ตรงกับตัวกรอง</p>
                  <button
                    type="button"
                    onClick={() => {
                      setSearch('');
                      setCategory('all');
                      setCompat('all');
                    }}
                    className="mt-3 rounded-xl bg-sky-500 px-4 py-2 text-xs font-bold text-white hover:bg-sky-600"
                  >
                    ล้างตัวกรองทั้งหมด
                  </button>
                </>
              )}
            </div>
          ) : viewMode === 'grid' ? (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
              {filteredMods.map((mod) => {
                const latest = mod.versions.find((v) => v.isLatest) || mod.versions[0];
                const saved = isBookmarked('mods', mod.id);
                return (
                  <div
                    key={mod.id}
                    className="group relative flex flex-col overflow-hidden rounded-2xl border border-sky-100 bg-white shadow-xs transition hover:-translate-y-0.5 hover:border-sky-300 hover:shadow-xl hover:shadow-sky-500/10 dark:border-sky-900/70 dark:bg-[#0D1E3B]"
                  >
                    <Link to={`/mods/${mod.slug}`} className="relative aspect-[16/10] overflow-hidden bg-sky-50 dark:bg-slate-900">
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
                      <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
                        {mod.gameName && (
                          <span className="rounded-lg bg-blue-700/90 px-2.5 py-1 text-[11px] font-bold text-white backdrop-blur-sm">
                            {mod.gameName}
                          </span>
                        )}
                        {mod.category && (
                          <span className="rounded-lg bg-white/92 px-2.5 py-1 text-[11px] font-bold text-blue-700 backdrop-blur-sm dark:bg-[#091833]/90 dark:text-sky-300">
                            {mod.category}
                          </span>
                        )}
                        {mod.featured && (
                          <span className="inline-flex items-center gap-1 rounded-lg bg-sky-500 px-2 py-1 text-[11px] font-bold text-white">
                            <Sparkles className="h-3 w-3" />
                            แนะนำ
                          </span>
                        )}
                      </div>
                    </Link>

                    <button
                      type="button"
                      onClick={() => toggleBookmark('mods', mod.id)}
                      aria-label="บันทึกมอดไว้ดูภายหลัง"
                      className={`absolute right-3 top-3 rounded-xl p-2 shadow-sm backdrop-blur-md transition ${
                        saved
                          ? 'bg-sky-500 text-white'
                          : 'bg-white/85 text-slate-600 hover:bg-white hover:text-blue-700 dark:bg-slate-900/75 dark:text-slate-300'
                      }`}
                    >
                      <Bookmark className={`h-4 w-4 ${saved ? 'fill-current' : ''}`} />
                    </button>

                    <div className="flex flex-1 flex-col p-5">
                      <div className="flex items-start justify-between gap-2">
                        <Link
                          to={`/mods/${mod.slug}`}
                          className="text-lg font-extrabold text-slate-900 hover:text-blue-700 dark:text-white dark:hover:text-sky-300"
                        >
                          {mod.title}
                        </Link>
                        {latest && (
                          <span className="shrink-0 rounded-lg bg-sky-50 px-2 py-0.5 font-mono text-xs font-bold text-blue-700 dark:bg-sky-900/60 dark:text-sky-300">
                            v{latest.version}
                          </span>
                        )}
                      </div>
                      <p className="mt-1.5 line-clamp-2 flex-1 text-sm text-slate-600 dark:text-slate-300">
                        {mod.tagline}
                      </p>

                      <div className="mt-3 flex flex-wrap gap-1.5">
                        {mod.tags.slice(0, 4).map((tag) => (
                          <span
                            key={tag}
                            className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600 dark:bg-slate-800/80 dark:text-slate-300"
                          >
                            #{tag}
                          </span>
                        ))}
                      </div>

                      <div className="mt-4 flex items-center justify-between border-t border-sky-100 pt-3.5 text-xs text-slate-500 dark:border-sky-900/60 dark:text-slate-400">
                        <span>{mod.author} · {latest ? formatBytes(latest.fileSizeBytes) : '-'}</span>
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
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="space-y-4">
              {filteredMods.map((mod) => {
                const latest = mod.versions.find((v) => v.isLatest) || mod.versions[0];
                return (
                  <Link
                    key={mod.id}
                    to={`/mods/${mod.slug}`}
                    className="group flex flex-col gap-4 rounded-2xl border border-sky-100 bg-white p-4 shadow-xs transition hover:border-sky-300 hover:shadow-md dark:border-sky-900/70 dark:bg-[#0D1E3B] sm:flex-row sm:items-center"
                  >
                    <img
                      src={resolveAssetUrl(mod.coverImage)}
                      alt={mod.title}
                      className="h-28 w-full shrink-0 rounded-xl object-cover sm:w-44"
                    />
                    <div className="min-w-0 flex-1 space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-lg font-extrabold text-slate-900 group-hover:text-blue-700 dark:text-white dark:group-hover:text-sky-300">
                          {mod.title}
                        </h3>
                        {latest && (
                          <span className="rounded-md bg-sky-100 px-2 py-0.5 font-mono text-xs font-bold text-blue-700 dark:bg-sky-900/70 dark:text-sky-300">
                            v{latest.version}
                          </span>
                        )}
                        <span className="rounded-md bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                          {mod.category}
                        </span>
                      </div>
                      <p className="line-clamp-2 text-sm text-slate-600 dark:text-slate-300">{mod.tagline}</p>
                      <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500 dark:text-slate-400">
                        <span>ผู้สร้าง: {mod.author}</span>
                        <span>อัพเดท: {formatThaiDate(mod.updatedAt, lang)}</span>
                        <span>ดาวน์โหลด: {formatNumber(mod.downloads)}</span>
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </div>

        {/* Right Sidebar */}
        <aside className="space-y-6 lg:col-span-3">
          <AdBanner slot="sidebar-card" />

          <div className="rounded-2xl border border-sky-100 bg-white p-5 shadow-xs dark:border-sky-900/70 dark:bg-[#0D1E3B]">
            <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">
              สถิติคลังมอด
            </h3>
            <dl className="mt-3 space-y-2.5 text-xs">
              <div className="flex justify-between">
                <dt className="text-slate-500 dark:text-slate-400">จำนวนมอดทั้งหมด</dt>
                <dd className="font-mono font-bold text-blue-700 dark:text-sky-300">{publishedMods.length}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-500 dark:text-slate-400">หมวดหมู่</dt>
                <dd className="font-mono font-bold text-blue-700 dark:text-sky-300">{categories.length}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-500 dark:text-slate-400">ยอดดาวน์โหลดรวม</dt>
                <dd className="font-mono font-bold text-blue-700 dark:text-sky-300">
                  {formatNumber(publishedMods.reduce((s, m) => s + m.downloads, 0))}
                </dd>
              </div>
            </dl>
          </div>
        </aside>
      </div>
    </div>
  );
};
