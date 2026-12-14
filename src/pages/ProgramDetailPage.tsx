import React, { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  AlertTriangle,
  AppWindow,
  ArrowLeft,
  Check,
  CheckCircle2,
  ChevronDown,
  Copy,
  Cpu,
  Download,
  ExternalLink,
  History,
  ListChecks,
  PlusCircle,
  Share2,
  Shield,
  Sparkles,
  Tag,
  Wrench,
  X,
} from 'lucide-react';
import { AdBanner } from '../components/AdBanner';
import { MarkdownRenderer } from '../components/MarkdownRenderer';
import { useApp } from '../context/AppContext';
import type { ChangelogType, DownloadArtifact, ReleaseChannel } from '../types/content';
import { formatBytes, formatNumber, formatThaiDate, resolveAssetUrl } from '../utils/format';

const CHANGELOG_META: Record<
  ChangelogType,
  { label: string; color: string; icon: React.ReactNode }
> = {
  added: {
    label: 'เพิ่มใหม่',
    color: 'bg-sky-100 text-blue-800 dark:bg-sky-500/20 dark:text-sky-300',
    icon: <PlusCircle className="h-3.5 w-3.5" />,
  },
  improved: {
    label: 'ปรับปรุง',
    color: 'bg-blue-100 text-blue-800 dark:bg-blue-500/20 dark:text-blue-300',
    icon: <Sparkles className="h-3.5 w-3.5" />,
  },
  fixed: {
    label: 'แก้ไขบั๊ก',
    color: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-300',
    icon: <Wrench className="h-3.5 w-3.5" />,
  },
  security: {
    label: 'ความปลอดภัย',
    color: 'bg-indigo-100 text-indigo-800 dark:bg-indigo-500/20 dark:text-indigo-300',
    icon: <Shield className="h-3.5 w-3.5" />,
  },
  breaking: {
    label: 'สำคัญ',
    color: 'bg-amber-100 text-amber-800 dark:bg-amber-500/20 dark:text-amber-300',
    icon: <AlertTriangle className="h-3.5 w-3.5" />,
  },
};

const CHANNEL_BADGE: Record<ReleaseChannel, string> = {
  stable: 'bg-sky-500 text-white',
  beta: 'bg-indigo-600 text-white',
  alpha: 'bg-slate-600 text-white',
  hotfix: 'bg-amber-500 text-white',
};

export const ProgramDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const { db, lang, recordProgramDownload, notify } = useApp();

  const [activeTab, setActiveTab] = useState<'overview' | 'changelog' | 'downloads'>('overview');
  const [expandedOldId, setExpandedOldId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [lightboxImg, setLightboxImg] = useState<string | null>(null);

  const programs = db.programs || [];
  const program = useMemo(() => programs.find((p) => p.slug === slug), [programs, slug]);

  if (!program) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center">
        <AppWindow className="mx-auto mb-4 h-12 w-12 text-sky-400" />
        <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">ไม่พบโปรแกรมที่ต้องการ</h1>
        <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
          โปรแกรมนี้อาจถูกลบหรือยังอยู่ในสถานะฉบับร่าง
        </p>
        <Link
          to="/programs"
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-sky-500 px-5 py-2.5 text-sm font-bold text-white hover:bg-sky-600"
        >
          <ArrowLeft className="h-4 w-4" />
          กลับไปยังหมวดโปรแกรม
        </Link>
      </div>
    );
  }

  const latestVersion = program.versions.find((v) => v.isLatest) || program.versions[0];
  const previousVersions = program.versions.filter((v) => v.id !== latestVersion?.id);
  const otherPrograms = programs.filter((p) => p.id !== program.id && p.status === 'published').slice(0, 4);

  const handleDownload = (artifact: DownloadArtifact) => {
    recordProgramDownload(program.id);
    if (artifact.url) {
      const a = document.createElement('a');
      a.href = resolveAssetUrl(artifact.url);
      a.download = artifact.fileName || '';
      if (artifact.url.startsWith('http')) {
        a.target = '_blank';
        a.rel = 'noopener noreferrer';
      }
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      notify(`กำลังดาวน์โหลด ${artifact.fileName || artifact.label}`);
      return;
    }
    notify('ยังไม่ได้กำหนดลิงก์ดาวน์โหลดสำหรับไฟล์นี้', 'error');
  };

  const copyText = async (text: string, id: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      notify('คัดลอกแล้ว', 'info');
      setTimeout(() => setCopiedId(null), 1800);
    } catch {
      notify('ไม่สามารถคัดลอกได้', 'error');
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Breadcrumb */}
      <div className="mb-5 flex items-center gap-2 text-xs font-semibold text-slate-500 dark:text-slate-400">
        <Link to="/programs" className="inline-flex items-center gap-1 hover:text-blue-700 dark:hover:text-sky-300">
          <ArrowLeft className="h-3.5 w-3.5" />
          โปรแกรม &amp; อัพเดท
        </Link>
        {program.category && (
          <>
            <span>/</span>
            <span>{program.category}</span>
          </>
        )}
        <span>/</span>
        <span className="truncate text-slate-800 dark:text-slate-200">{program.name}</span>
      </div>

      {/* HERO SHOWCASE */}
      <div className="mb-8 overflow-hidden rounded-3xl border border-sky-200/80 bg-white shadow-sm dark:border-sky-900/70 dark:bg-[#0D1E3B]">
        <div className="grid grid-cols-1 lg:grid-cols-12">
          <div className="relative aspect-[16/10] bg-sky-50 lg:col-span-5 lg:aspect-auto dark:bg-slate-900">
            {program.coverImage ? (
              <img
                src={resolveAssetUrl(program.coverImage)}
                alt={program.name}
                className="h-full w-full cursor-zoom-in object-cover"
                onClick={() => setLightboxImg(resolveAssetUrl(program.coverImage))}
              />
            ) : (
              <div className="flex h-full min-h-[240px] w-full items-center justify-center bg-gradient-to-br from-sky-500 via-blue-600 to-blue-800 text-white">
                <AppWindow className="h-20 w-20 opacity-90" />
              </div>
            )}
          </div>

          <div className="flex flex-col justify-between p-6 sm:p-8 lg:col-span-7">
            <div className="space-y-4">
              <div className="flex flex-wrap items-center gap-2">
                {program.category && (
                  <span className="rounded-lg bg-sky-100 px-3 py-1 text-xs font-bold text-blue-700 dark:bg-sky-900/70 dark:text-sky-300">
                    {program.category}
                  </span>
                )}
                {latestVersion && (
                  <>
                    <span className="rounded-lg bg-blue-700 px-3 py-1 font-mono text-xs font-extrabold text-white">
                      รุ่นล่าสุด v{latestVersion.version}
                    </span>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase ${CHANNEL_BADGE[latestVersion.channel]}`}
                    >
                      {latestVersion.channel}
                    </span>
                  </>
                )}
                {program.license && (
                  <span className="rounded-lg border border-sky-200 px-2.5 py-1 font-mono text-xs text-slate-600 dark:border-sky-800 dark:text-slate-300">
                    {program.license}
                  </span>
                )}
              </div>

              <div>
                <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white sm:text-3xl">
                  {program.name}
                </h1>
                {program.tagline && (
                  <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                    {program.tagline}
                  </p>
                )}
              </div>

              {/* Latest Version Active Download Strip */}
              {latestVersion ? (
                <div className="rounded-2xl border border-sky-200/80 bg-sky-50/60 p-4 dark:border-sky-800/80 dark:bg-[#08152C]">
                  <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="font-extrabold text-blue-800 dark:text-sky-300">
                      ดาวน์โหลดเวอร์ชันล่าสุด (v{latestVersion.version})
                    </span>
                    <span className="text-slate-500 dark:text-slate-400">
                      อัพเดทเมื่อ {formatThaiDate(latestVersion.releaseDate, lang)}
                    </span>
                  </div>

                  {latestVersion.downloads.length > 0 ? (
                    <div className="flex flex-wrap gap-2">
                      {latestVersion.downloads.map((dl) => (
                        <button
                          key={dl.id}
                          type="button"
                          onClick={() => handleDownload(dl)}
                          className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-sky-500 via-blue-600 to-blue-700 px-4 py-2.5 text-xs font-bold text-white shadow-md shadow-sky-500/20 transition hover:from-sky-600 hover:to-blue-800"
                        >
                          <Download className="h-4 w-4" />
                          <span>
                            {dl.label || dl.platform}
                            {dl.fileSizeBytes > 0 ? ` (${formatBytes(dl.fileSizeBytes)})` : ''}
                          </span>
                        </button>
                      ))}
                    </div>
                  ) : latestVersion.releaseUrl ? (
                    <a
                      href={latestVersion.releaseUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-sky-500 to-blue-700 px-5 py-2.5 text-xs font-bold text-white shadow-md"
                    >
                      <Download className="h-4 w-4" />
                      ไปหน้าดาวน์โหลดรุ่นล่าสุด
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  ) : (
                    <p className="text-xs text-slate-500">ยังไม่มีไฟล์แนบในรุ่นล่าสุด</p>
                  )}

                  {latestVersion.summary && (
                    <p className="mt-2.5 text-xs text-slate-600 dark:text-slate-300">
                      <strong>สรุปการอัพเดทล่าสุด:</strong> {latestVersion.summary}
                    </p>
                  )}
                </div>
              ) : (
                <div className="rounded-2xl border border-dashed border-sky-200 bg-sky-50/40 p-4 text-xs text-slate-500 dark:border-sky-800 dark:bg-[#08152C]">
                  ยังไม่มีเวอร์ชันที่ปล่อยให้ดาวน์โหลด
                </div>
              )}
            </div>

            <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-sky-100 pt-4 text-xs dark:border-sky-900/60">
              <div className="flex flex-wrap items-center gap-4 text-slate-500 dark:text-slate-400">
                {program.author && (
                  <span>
                    ผู้พัฒนา: <strong className="text-slate-800 dark:text-slate-200">{program.author}</strong>
                  </span>
                )}
                <span>ดาวน์โหลด {formatNumber(program.downloadsCount || 0)} ครั้ง</span>
                <span>ประวัติทั้งหมด {program.versions.length} เวอร์ชัน</span>
              </div>
              <button
                type="button"
                onClick={() => copyText(window.location.href, 'share')}
                className="inline-flex items-center gap-1.5 rounded-xl border border-sky-200 px-3 py-1.5 font-bold text-slate-600 hover:border-sky-400 dark:border-sky-800 dark:text-slate-300"
              >
                <Share2 className="h-3.5 w-3.5" />
                แชร์ลิงก์
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* TAB NAVIGATION */}
      <div className="mb-6 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setActiveTab('overview')}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-extrabold transition ${
            activeTab === 'overview'
              ? 'bg-gradient-to-r from-sky-500 to-blue-700 text-white shadow-md shadow-sky-500/20'
              : 'border border-sky-200 bg-white text-slate-700 hover:bg-sky-50 dark:border-sky-800 dark:bg-[#0D1E3B] dark:text-slate-200'
          }`}
        >
          <ListChecks className="h-4 w-4" />
          คุณสมบัติ &amp; รายละเอียด
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('changelog')}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-extrabold transition ${
            activeTab === 'changelog'
              ? 'bg-gradient-to-r from-sky-500 to-blue-700 text-white shadow-md shadow-sky-500/20'
              : 'border border-sky-200 bg-white text-slate-700 hover:bg-sky-50 dark:border-sky-800 dark:bg-[#0D1E3B] dark:text-slate-200'
          }`}
        >
          <History className="h-4 w-4" />
          Changelog &amp; ประวัติอัพเดท ({program.versions.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('downloads')}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-extrabold transition ${
            activeTab === 'downloads'
              ? 'bg-gradient-to-r from-sky-500 to-blue-700 text-white shadow-md shadow-sky-500/20'
              : 'border border-sky-200 bg-white text-slate-700 hover:bg-sky-50 dark:border-sky-800 dark:bg-[#0D1E3B] dark:text-slate-200'
          }`}
        >
          <Download className="h-4 w-4" />
          ไฟล์ดาวน์โหลดรุ่นล่าสุด ({latestVersion?.downloads.length || 0})
        </button>
      </div>

      {/* MAIN CONTENT + SIDEBAR */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-8">
          {/* TAB 1: FEATURES & OVERVIEW */}
          {activeTab === 'overview' && (
            <>
              {/* Key Features Grid */}
              {program.features.length > 0 && (
                <section className="rounded-3xl border border-sky-100 bg-white p-6 shadow-xs dark:border-sky-900/70 dark:bg-[#0D1E3B]">
                  <h2 className="mb-4 flex items-center gap-2 text-lg font-extrabold text-slate-900 dark:text-white">
                    <Sparkles className="h-5 w-5 text-sky-500" />
                    คุณสมบัติเด่นของโปรแกรม (Features)
                  </h2>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {program.features.map((feat, idx) => (
                      <div
                        key={idx}
                        className="flex items-start gap-2.5 rounded-2xl border border-sky-100 bg-sky-50/50 p-3.5 text-sm text-slate-800 dark:border-sky-900/60 dark:bg-[#09162E] dark:text-slate-200"
                      >
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-sky-500" />
                        <span>{feat}</span>
                      </div>
                    ))}
                  </div>
                </section>
              )}

              {/* Screenshots Gallery */}
              {program.screenshots.length > 0 && (
                <section className="rounded-3xl border border-sky-100 bg-white p-6 shadow-xs dark:border-sky-900/70 dark:bg-[#0D1E3B]">
                  <h2 className="mb-4 text-lg font-extrabold text-slate-900 dark:text-white">
                    ภาพตัวอย่างโปรแกรม
                  </h2>
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    {program.screenshots.map((img, i) => (
                      <button
                        key={i}
                        type="button"
                        onClick={() => setLightboxImg(resolveAssetUrl(img))}
                        className="overflow-hidden rounded-2xl border border-sky-100 dark:border-sky-800/70"
                      >
                        <img
                          src={resolveAssetUrl(img)}
                          alt={`${program.name} screenshot ${i + 1}`}
                          className="aspect-video w-full object-cover transition hover:scale-105"
                        />
                      </button>
                    ))}
                  </div>
                </section>
              )}

              {/* Markdown Guide / Description */}
              {program.description && (
                <section className="rounded-3xl border border-sky-100 bg-white p-6 shadow-xs dark:border-sky-900/70 dark:bg-[#0D1E3B] sm:p-8">
                  <MarkdownRenderer content={program.description} />
                </section>
              )}

              {/* Latest Changelog Quick Preview at bottom of Overview */}
              {latestVersion && latestVersion.changelog.length > 0 && (
                <section className="rounded-3xl border border-sky-100 bg-white p-6 shadow-xs dark:border-sky-900/70 dark:bg-[#0D1E3B]">
                  <div className="mb-4 flex items-center justify-between gap-2">
                    <h2 className="flex items-center gap-2 text-base font-extrabold text-slate-900 dark:text-white">
                      <History className="h-5 w-5 text-sky-500" />
                      มีอะไรใหม่ในรุ่น v{latestVersion.version}
                    </h2>
                    <button
                      type="button"
                      onClick={() => setActiveTab('changelog')}
                      className="text-xs font-bold text-blue-700 hover:underline dark:text-sky-300"
                    >
                      ดูประวัติทั้งหมด ({program.versions.length}) →
                    </button>
                  </div>
                  <ul className="space-y-2">
                    {latestVersion.changelog.map((item) => {
                      const meta = CHANGELOG_META[item.type] || CHANGELOG_META.improved;
                      return (
                        <li
                          key={item.id}
                          className="flex items-start gap-2.5 rounded-xl bg-sky-50/40 px-3.5 py-2.5 text-sm text-slate-700 dark:bg-[#09162E] dark:text-slate-200"
                        >
                          <span
                            className={`mt-0.5 inline-flex shrink-0 items-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-bold ${meta.color}`}
                          >
                            {meta.icon}
                            {meta.label}
                          </span>
                          <span>{item.text}</span>
                        </li>
                      );
                    })}
                  </ul>
                </section>
              )}
            </>
          )}

          {/* TAB 2: CHANGELOG & VERSION HISTORY */}
          {activeTab === 'changelog' && (
            <div className="space-y-6">
              {latestVersion ? (
                <section className="rounded-3xl border-2 border-sky-400/70 bg-white p-6 shadow-sm dark:border-sky-600/70 dark:bg-[#0D1E3B]">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-sky-100 pb-4 dark:border-sky-900/60">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-lg bg-sky-500 px-2.5 py-0.5 text-xs font-extrabold text-white">
                        รุ่นล่าสุด (ใช้งานอยู่)
                      </span>
                      <span className="font-mono text-lg font-extrabold text-slate-900 dark:text-white">
                        v{latestVersion.version}
                      </span>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${CHANNEL_BADGE[latestVersion.channel]}`}
                      >
                        {latestVersion.channel}
                      </span>
                    </div>
                    <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                      {formatThaiDate(latestVersion.releaseDate, lang)}
                    </span>
                  </div>

                  {latestVersion.title && (
                    <h2 className="mt-4 text-lg font-extrabold text-slate-900 dark:text-white">
                      {latestVersion.title}
                    </h2>
                  )}
                  {latestVersion.summary && (
                    <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-300">{latestVersion.summary}</p>
                  )}

                  {latestVersion.changelog.length > 0 && (
                    <ul className="mt-4 space-y-2">
                      {latestVersion.changelog.map((item) => {
                        const meta = CHANGELOG_META[item.type] || CHANGELOG_META.improved;
                        return (
                          <li
                            key={item.id}
                            className="flex items-start gap-2.5 rounded-xl bg-sky-50/50 px-3.5 py-2.5 text-sm text-slate-700 dark:bg-[#09162E] dark:text-slate-200"
                          >
                            <span
                              className={`mt-0.5 inline-flex shrink-0 items-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-bold ${meta.color}`}
                            >
                              {meta.icon}
                              {meta.label}
                            </span>
                            <span>{item.text}</span>
                          </li>
                        );
                      })}
                    </ul>
                  )}

                  {latestVersion.notes && (
                    <div className="mt-4 rounded-2xl border border-sky-100 bg-sky-50/30 p-4 dark:border-sky-900/60 dark:bg-[#09162E]">
                      <MarkdownRenderer content={latestVersion.notes} />
                    </div>
                  )}
                </section>
              ) : (
                <div className="rounded-2xl border border-dashed border-sky-200 bg-white py-12 text-center text-xs text-slate-500 dark:border-sky-800 dark:bg-[#0D1E3B]">
                  ยังไม่มีประวัติอัพเดทสำหรับโปรแกรมนี้
                </div>
              )}

              {/* Older Replaced Versions */}
              {previousVersions.length > 0 && (
                <section className="space-y-3">
                  <h3 className="text-sm font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    เวอร์ชันก่อนหน้าที่ถูกแทนที่แล้ว ({previousVersions.length})
                  </h3>
                  {previousVersions.map((ver) => {
                    const isOpen = expandedOldId === ver.id;
                    return (
                      <div
                        key={ver.id}
                        className="overflow-hidden rounded-2xl border border-sky-100 bg-white shadow-2xs dark:border-sky-900/70 dark:bg-[#0D1E3B]"
                      >
                        <button
                          type="button"
                          onClick={() => setExpandedOldId(isOpen ? null : ver.id)}
                          className="flex w-full items-center justify-between gap-3 px-5 py-4 text-left"
                        >
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-mono text-sm font-extrabold text-slate-800 dark:text-slate-100">
                              v{ver.version}
                            </span>
                            <span
                              className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${CHANNEL_BADGE[ver.channel]}`}
                            >
                              {ver.channel}
                            </span>
                            <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                              {ver.title || ver.summary}
                            </span>
                          </div>
                          <div className="flex shrink-0 items-center gap-2 text-xs text-slate-400">
                            <span>{formatThaiDate(ver.releaseDate, lang)}</span>
                            <ChevronDown
                              className={`h-4 w-4 text-sky-500 transition-transform ${isOpen ? 'rotate-180' : ''}`}
                            />
                          </div>
                        </button>

                        {isOpen && (
                          <div className="space-y-4 border-t border-sky-100 bg-sky-50/30 p-5 dark:border-sky-900/60 dark:bg-[#09162E]">
                            {ver.summary && (
                              <p className="text-xs text-slate-600 dark:text-slate-300">{ver.summary}</p>
                            )}
                            {ver.changelog.length > 0 && (
                              <ul className="space-y-1.5">
                                {ver.changelog.map((item) => {
                                  const meta = CHANGELOG_META[item.type] || CHANGELOG_META.improved;
                                  return (
                                    <li key={item.id} className="flex items-start gap-2 text-xs text-slate-700 dark:text-slate-200">
                                      <span className={`inline-flex shrink-0 items-center gap-1 rounded px-2 py-0.5 text-[10px] font-bold ${meta.color}`}>
                                        {meta.label}
                                      </span>
                                      <span>{item.text}</span>
                                    </li>
                                  );
                                })}
                              </ul>
                            )}
                            {ver.downloads.length > 0 && (
                              <div className="flex flex-wrap gap-2 pt-2">
                                {ver.downloads.map((dl) => (
                                  <button
                                    key={dl.id}
                                    type="button"
                                    onClick={() => handleDownload(dl)}
                                    className="inline-flex items-center gap-1.5 rounded-lg border border-sky-200 bg-white px-3 py-1.5 text-xs font-bold text-blue-700 hover:bg-sky-50 dark:border-sky-800 dark:bg-[#0D1E3B] dark:text-sky-300"
                                  >
                                    <Download className="h-3.5 w-3.5" />
                                    {dl.label || dl.platform} (รุ่นเก่า v{ver.version})
                                  </button>
                                ))}
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </section>
              )}
            </div>
          )}

          {/* TAB 3: DOWNLOADS TABLE */}
          {activeTab === 'downloads' && (
            <section className="rounded-3xl border border-sky-100 bg-white p-6 shadow-xs dark:border-sky-900/70 dark:bg-[#0D1E3B]">
              <h2 className="mb-4 text-lg font-extrabold text-slate-900 dark:text-white">
                ไฟล์ติดตั้งรุ่นล่าสุด {latestVersion ? `(v${latestVersion.version})` : ''}
              </h2>
              {!latestVersion || latestVersion.downloads.length === 0 ? (
                <p className="py-8 text-center text-xs text-slate-500">ยังไม่มีไฟล์ดาวน์โหลดในรุ่นล่าสุด</p>
              ) : (
                <div className="space-y-3">
                  {latestVersion.downloads.map((dl) => (
                    <div
                      key={dl.id}
                      className="flex flex-col justify-between gap-3 rounded-2xl border border-sky-100 bg-sky-50/40 p-4 sm:flex-row sm:items-center dark:border-sky-900/60 dark:bg-[#09162E]"
                    >
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="rounded-md bg-sky-100 px-2 py-0.5 text-xs font-bold text-blue-700 dark:bg-sky-900/70 dark:text-sky-300">
                            {dl.platform}
                          </span>
                          <span className="text-sm font-extrabold text-slate-900 dark:text-white">
                            {dl.label || dl.fileName}
                          </span>
                          {dl.fileSizeBytes > 0 && (
                            <span className="font-mono text-xs text-slate-400">
                              {formatBytes(dl.fileSizeBytes)}
                            </span>
                          )}
                        </div>
                        {dl.fileName && (
                          <div className="mt-1 truncate font-mono text-xs text-slate-500 dark:text-slate-400">
                            {dl.fileName}
                          </div>
                        )}
                        {dl.sha256 && (
                          <div className="mt-1 truncate font-mono text-[11px] text-slate-400">
                            SHA-256: {dl.sha256}
                          </div>
                        )}
                      </div>
                      <div className="flex shrink-0 items-center gap-2">
                        {dl.sha256 && (
                          <button
                            type="button"
                            onClick={() => copyText(dl.sha256, dl.id)}
                            className="inline-flex items-center gap-1 rounded-xl border border-sky-200 bg-white px-3 py-2 text-xs font-bold text-slate-600 dark:border-sky-800 dark:bg-[#0D1E3B] dark:text-slate-300"
                          >
                            {copiedId === dl.id ? <Check className="h-3.5 w-3.5 text-sky-500" /> : <Copy className="h-3.5 w-3.5" />}
                            SHA
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => handleDownload(dl)}
                          className="inline-flex items-center gap-1.5 rounded-xl bg-blue-700 px-4 py-2 text-xs font-bold text-white hover:bg-blue-800 dark:bg-sky-500 dark:text-slate-950"
                        >
                          <Download className="h-3.5 w-3.5" />
                          ดาวน์โหลด
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          )}
        </div>

        {/* RIGHT SIDEBAR */}
        <aside className="space-y-6 lg:col-span-4">
          {program.systemRequirements.length > 0 && (
            <div className="rounded-2xl border border-sky-100 bg-white p-5 shadow-xs dark:border-sky-900/70 dark:bg-[#0D1E3B]">
              <h3 className="flex items-center gap-1.5 text-sm font-extrabold text-slate-900 dark:text-white">
                <Cpu className="h-4 w-4 text-sky-500" />
                ความต้องการของระบบ
              </h3>
              <ul className="mt-3 space-y-2 text-xs text-slate-600 dark:text-slate-300">
                {program.systemRequirements.map((req, idx) => (
                  <li key={idx} className="rounded-lg bg-sky-50/70 px-3 py-2 dark:bg-sky-950/60">
                    • {req}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {program.tags.length > 0 && (
            <div className="rounded-2xl border border-sky-100 bg-white p-5 shadow-xs dark:border-sky-900/70 dark:bg-[#0D1E3B]">
              <h3 className="mb-3 flex items-center gap-1.5 text-sm font-extrabold text-slate-900 dark:text-white">
                <Tag className="h-4 w-4 text-sky-500" />
                แท็กที่เกี่ยวข้อง
              </h3>
              <div className="flex flex-wrap gap-1.5">
                {program.tags.map((t) => (
                  <span
                    key={t}
                    className="rounded-md bg-sky-50 px-2.5 py-1 text-xs font-semibold text-blue-700 dark:bg-sky-950/70 dark:text-sky-300"
                  >
                    #{t}
                  </span>
                ))}
              </div>
            </div>
          )}

          {program.websiteUrl && (
            <a
              href={program.websiteUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex w-full items-center justify-center gap-2 rounded-2xl border border-sky-200 bg-white px-4 py-3 text-xs font-bold text-blue-700 shadow-xs hover:bg-sky-50 dark:border-sky-800 dark:bg-[#0D1E3B] dark:text-sky-300"
            >
              หน้าหลัก / แหล่งข้อมูลเพิ่มเติม
              <ExternalLink className="h-4 w-4" />
            </a>
          )}

          <AdBanner slot="sidebar-card" />

          {otherPrograms.length > 0 && (
            <div className="rounded-2xl border border-sky-100 bg-white p-5 shadow-xs dark:border-sky-900/70 dark:bg-[#0D1E3B]">
              <h3 className="mb-3 text-sm font-extrabold text-slate-900 dark:text-white">โปรแกรมอื่นๆ</h3>
              <div className="space-y-2.5">
                {otherPrograms.map((op) => {
                  const lv = op.versions.find((v) => v.isLatest) || op.versions[0];
                  return (
                    <Link
                      key={op.id}
                      to={`/programs/${op.slug}`}
                      className="flex items-center justify-between gap-3 rounded-xl p-2 transition hover:bg-sky-50 dark:hover:bg-white/5"
                    >
                      <div className="min-w-0">
                        <div className="truncate text-xs font-bold text-slate-900 dark:text-white">{op.name}</div>
                        <div className="truncate text-[11px] text-slate-500">{op.category}</div>
                      </div>
                      {lv && (
                        <span className="shrink-0 rounded bg-sky-100 px-2 py-0.5 font-mono text-[10px] font-bold text-blue-700 dark:bg-sky-900/70 dark:text-sky-300">
                          v{lv.version}
                        </span>
                      )}
                    </Link>
                  );
                })}
              </div>
            </div>
          )}
        </aside>
      </div>

      {/* Lightbox Modal */}
      {lightboxImg && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 p-4 backdrop-blur-sm"
          onClick={() => setLightboxImg(null)}
        >
          <button
            type="button"
            onClick={() => setLightboxImg(null)}
            className="absolute right-5 top-5 rounded-full bg-white/15 p-2 text-white hover:bg-white/25"
            aria-label="ปิดภาพขยาย"
          >
            <X className="h-6 w-6" />
          </button>
          <img
            src={lightboxImg}
            alt="Preview"
            className="max-h-[88vh] max-w-[92vw] rounded-2xl shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}
    </div>
  );
};
