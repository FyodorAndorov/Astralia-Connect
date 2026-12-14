import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AppWindow,
  ArrowRight,
  CheckCircle2,
  Download,
  History,
  Plus,
  Search,
  Sparkles,
} from 'lucide-react';
import { AdBanner } from '../components/AdBanner';
import { useApp } from '../context/AppContext';
import type { ReleaseChannel } from '../types/content';
import { formatNumber, formatThaiDate, resolveAssetUrl } from '../utils/format';

const CHANNEL_BADGE: Record<ReleaseChannel, string> = {
  stable: 'bg-sky-500 text-white',
  beta: 'bg-indigo-600 text-white',
  alpha: 'bg-slate-600 text-white',
  hotfix: 'bg-amber-500 text-white',
};

export const UpdatesPage: React.FC = () => {
  const { db, lang, isAdmin, recordProgramDownload, notify } = useApp();
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('all');

  const publishedPrograms = useMemo(
    () =>
      (db.programs || [])
        .filter((p) => p.status === 'published')
        .sort((a, b) => (a.featured === b.featured ? b.updatedAt.localeCompare(a.updatedAt) : a.featured ? -1 : 1)),
    [db.programs]
  );

  const categories = useMemo(
    () => Array.from(new Set(publishedPrograms.map((p) => p.category).filter(Boolean))),
    [publishedPrograms]
  );

  const filteredPrograms = useMemo(() => {
    const q = search.trim().toLowerCase();
    return publishedPrograms.filter((p) => {
      if (category !== 'all' && p.category !== category) return false;
      if (!q) return true;
      return `${p.name} ${p.tagline} ${p.category} ${p.features.join(' ')} ${p.tags.join(' ')}`
        .toLowerCase()
        .includes(q);
    });
  }, [publishedPrograms, category, search]);

  const handleQuickDownload = (
    e: React.MouseEvent,
    programId: string,
    url: string,
    fileName: string
  ) => {
    e.preventDefault();
    e.stopPropagation();
    recordProgramDownload(programId);
    const a = document.createElement('a');
    a.href = resolveAssetUrl(url);
    a.download = fileName || '';
    if (url.startsWith('http')) {
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
    }
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    notify(`กำลังดาวน์โหลด ${fileName || 'โปรแกรม'}`);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Page Header */}
      <div className="mb-8 flex flex-col justify-between gap-4 rounded-3xl border border-sky-200/80 bg-gradient-to-br from-white via-sky-50/70 to-blue-50/80 p-6 shadow-xs dark:border-sky-900/70 dark:from-[#0C1D3B] dark:via-[#0F2347] dark:to-[#0A1831] sm:flex-row sm:items-center sm:p-8">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-sky-600 dark:text-sky-400">
            <AppWindow className="h-4 w-4" />
            PROGRAMS &amp; UPDATES
          </span>
          <h1 className="mt-1 text-2xl font-extrabold text-slate-900 dark:text-white sm:text-3xl">
            โปรแกรมและอัพเดทเวอร์ชันล่าสุด
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm text-slate-600 dark:text-slate-300">
            ดูคุณสมบัติเด่น คู่มือใช้งาน และดาวน์โหลดเวอร์ชันล่าสุดของแต่ละโปรแกรม — เวอร์ชันใหม่จะแทนที่รุ่นเก่าโดยอัตโนมัติพร้อมเก็บประวัติ Changelog ครบทุกเวอร์ชัน
          </p>
        </div>
        {isAdmin && (
          <Link
            to="/admin/updates?new=1"
            className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-gradient-to-r from-sky-500 to-blue-700 px-5 py-3 text-sm font-bold text-white shadow-md shadow-sky-500/20 hover:from-sky-600 hover:to-blue-800"
          >
            <Plus className="h-4 w-4" />
            เพิ่มโปรแกรมใหม่
          </Link>
        )}
      </div>

      {/* Search & Category Filter */}
      {publishedPrograms.length > 0 && (
        <div className="mb-6 flex flex-col gap-3 rounded-2xl border border-sky-100 bg-white p-4 shadow-xs dark:border-sky-900/70 dark:bg-[#0D1E3B] sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1 max-w-md">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-sky-500" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="ค้นหาชื่อโปรแกรม หรือคุณสมบัติ..."
              className="w-full rounded-xl border border-sky-200 bg-sky-50/40 py-2 pl-10 pr-4 text-sm text-slate-900 focus:border-sky-500 focus:bg-white focus:outline-none dark:border-sky-800 dark:bg-[#08152C] dark:text-white"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setCategory('all')}
              className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                category === 'all'
                  ? 'bg-blue-700 text-white dark:bg-sky-500 dark:text-slate-950'
                  : 'bg-sky-50 text-slate-600 hover:bg-sky-100 dark:bg-sky-950/60 dark:text-slate-300'
              }`}
            >
              ทั้งหมด ({publishedPrograms.length})
            </button>
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                  category === cat
                    ? 'bg-blue-700 text-white dark:bg-sky-500 dark:text-slate-950'
                    : 'bg-sky-50 text-slate-600 hover:bg-sky-100 dark:bg-sky-950/60 dark:text-slate-300'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Programs List */}
      {filteredPrograms.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-sky-200 bg-white px-6 py-16 text-center dark:border-sky-800 dark:bg-[#0D1E3B]">
          <AppWindow className="mx-auto mb-3 h-10 w-10 text-sky-300 dark:text-sky-700" />
          <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
            {publishedPrograms.length === 0 ? 'ยังไม่มีโปรแกรมในหมวดนี้' : 'ไม่พบโปรแกรมที่ตรงกับการค้นหา'}
          </h2>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            {publishedPrograms.length === 0
              ? 'ผู้ดูแลระบบสามารถเพิ่มโปรแกรม คุณสมบัติ และปล่อยอัพเดทพร้อม Changelog ได้จากแผงควบคุม'
              : 'ลองล้างตัวกรองหรือค้นหาด้วยคำอื่น'}
          </p>
          {publishedPrograms.length === 0 && (
            <Link
              to={isAdmin ? '/admin/updates?new=1' : '/admin'}
              className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-sky-500 px-5 py-2.5 text-xs font-bold text-white hover:bg-sky-600"
            >
              <Plus className="h-4 w-4" />
              เพิ่มโปรแกรมแรก
            </Link>
          )}
        </div>
      ) : (
        <div className="space-y-6">
          {filteredPrograms.map((prog) => {
            const latest = prog.versions.find((v) => v.isLatest) || prog.versions[0];
            const primaryDownload = latest?.downloads[0];

            return (
              <article
                key={prog.id}
                className="group overflow-hidden rounded-3xl border border-sky-100 bg-white shadow-xs transition hover:border-sky-300 hover:shadow-xl hover:shadow-sky-500/10 dark:border-sky-900/70 dark:bg-[#0D1E3B]"
              >
                <div className="grid grid-cols-1 lg:grid-cols-12">
                  {/* Cover */}
                  <Link
                    to={`/programs/${prog.slug}`}
                    className="relative aspect-[16/10] overflow-hidden bg-sky-50 lg:col-span-4 lg:aspect-auto dark:bg-slate-900"
                  >
                    {prog.coverImage ? (
                      <img
                        src={resolveAssetUrl(prog.coverImage)}
                        alt={prog.name}
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    ) : (
                      <div className="flex h-full min-h-[200px] w-full items-center justify-center bg-gradient-to-br from-sky-500 via-blue-600 to-blue-800 text-white">
                        <AppWindow className="h-16 w-16 opacity-90" />
                      </div>
                    )}
                    <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
                      {prog.category && (
                        <span className="rounded-lg bg-white/92 px-2.5 py-1 text-[11px] font-bold text-blue-700 backdrop-blur-sm dark:bg-[#091833]/90 dark:text-sky-300">
                          {prog.category}
                        </span>
                      )}
                      {prog.featured && (
                        <span className="inline-flex items-center gap-1 rounded-lg bg-sky-500 px-2 py-1 text-[11px] font-bold text-white">
                          <Sparkles className="h-3 w-3" />
                          แนะนำ
                        </span>
                      )}
                    </div>
                  </Link>

                  {/* Program Profile, Features & Latest Version */}
                  <div className="flex flex-col justify-between p-6 lg:col-span-8">
                    <div>
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <Link
                            to={`/programs/${prog.slug}`}
                            className="text-xl font-extrabold text-slate-900 hover:text-blue-700 dark:text-white dark:hover:text-sky-300"
                          >
                            {prog.name}
                          </Link>
                          {latest && (
                            <>
                              <span className="rounded-lg bg-blue-700 px-2.5 py-0.5 font-mono text-xs font-extrabold text-white">
                                v{latest.version}
                              </span>
                              <span
                                className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${CHANNEL_BADGE[latest.channel]}`}
                              >
                                {latest.channel}
                              </span>
                            </>
                          )}
                        </div>
                        {latest && (
                          <span className="text-xs text-slate-500 dark:text-slate-400">
                            อัพเดทล่าสุด {formatThaiDate(latest.releaseDate, lang)}
                          </span>
                        )}
                      </div>

                      {prog.tagline && (
                        <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                          {prog.tagline}
                        </p>
                      )}

                      {/* Key Features Preview */}
                      {prog.features.length > 0 && (
                        <div className="mt-4">
                          <div className="mb-2 text-[11px] font-extrabold uppercase tracking-wider text-sky-600 dark:text-sky-400">
                            คุณสมบัติเด่น
                          </div>
                          <ul className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                            {prog.features.slice(0, 4).map((feat, idx) => (
                              <li
                                key={idx}
                                className="flex items-start gap-2 text-xs text-slate-700 dark:text-slate-200"
                              >
                                <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-sky-500" />
                                <span className="line-clamp-1">{feat}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}

                      {/* Latest Update Summary Strip */}
                      {latest && (latest.summary || latest.changelog.length > 0) && (
                        <div className="mt-4 rounded-xl border border-sky-100 bg-sky-50/50 px-3.5 py-2.5 text-xs text-slate-600 dark:border-sky-900/60 dark:bg-[#09162E] dark:text-slate-300">
                          <span className="font-bold text-blue-700 dark:text-sky-300">
                            อัพเดท v{latest.version}:{' '}
                          </span>
                          {latest.summary || latest.changelog[0]?.text}
                        </div>
                      )}
                    </div>

                    {/* Footer Actions */}
                    <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-sky-100 pt-4 dark:border-sky-900/60">
                      <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500 dark:text-slate-400">
                        <span className="inline-flex items-center gap-1">
                          <Download className="h-3.5 w-3.5 text-sky-500" />
                          {formatNumber(prog.downloadsCount || 0)} ดาวน์โหลด
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <History className="h-3.5 w-3.5 text-blue-500" />
                          {prog.versions.length} เวอร์ชัน (Changelog)
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <Link
                          to={`/programs/${prog.slug}`}
                          className="inline-flex items-center gap-1.5 rounded-xl border border-sky-200 bg-white px-4 py-2 text-xs font-bold text-blue-700 transition hover:bg-sky-50 dark:border-sky-800 dark:bg-[#08152C] dark:text-sky-300"
                        >
                          ดูคุณสมบัติ &amp; Changelog
                          <ArrowRight className="h-3.5 w-3.5" />
                        </Link>
                        {primaryDownload?.url && latest && (
                          <button
                            type="button"
                            onClick={(e) =>
                              handleQuickDownload(e, prog.id, primaryDownload.url, primaryDownload.fileName)
                            }
                            className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-sky-500 to-blue-700 px-4 py-2 text-xs font-bold text-white shadow-sm shadow-sky-500/20 hover:from-sky-600 hover:to-blue-800"
                          >
                            <Download className="h-3.5 w-3.5" />
                            ดาวน์โหลด v{latest.version}
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      <div className="mt-10">
        <AdBanner slot="home-mid-leaderboard" />
      </div>
    </div>
  );
};
