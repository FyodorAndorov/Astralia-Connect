import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  Copy,
  Download,
  ExternalLink,
  Plus,
  PlusCircle,
  Shield,
  Sparkles,
  Wrench,
} from 'lucide-react';
import { AdBanner } from '../components/AdBanner';
import { MarkdownRenderer } from '../components/MarkdownRenderer';
import { useApp } from '../context/AppContext';
import type { ChangelogType, DownloadArtifact, ReleaseChannel } from '../types/content';
import { formatBytes, formatThaiDate, resolveAssetUrl } from '../utils/format';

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

export const UpdatesPage: React.FC = () => {
  const { db, lang, isAdmin, notify } = useApp();
  const [selectedProduct, setSelectedProduct] = useState<string>('all');
  const [selectedChannel, setSelectedChannel] = useState<string>('all');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const publishedUpdates = useMemo(
    () =>
      db.updates
        .filter((u) => u.status === 'published')
        .sort((a, b) => b.releaseDate.localeCompare(a.releaseDate)),
    [db.updates]
  );

  const products = useMemo(
    () => Array.from(new Set(publishedUpdates.map((u) => u.productName))),
    [publishedUpdates]
  );

  const latestFeatured = useMemo(
    () => publishedUpdates.find((u) => u.featured) || publishedUpdates[0],
    [publishedUpdates]
  );

  const filteredUpdates = useMemo(
    () =>
      publishedUpdates.filter((u) => {
        if (selectedProduct !== 'all' && u.productName !== selectedProduct) return false;
        if (selectedChannel !== 'all' && u.channel !== selectedChannel) return false;
        return true;
      }),
    [publishedUpdates, selectedProduct, selectedChannel]
  );

  const handleDownload = (artifact: DownloadArtifact, version: string) => {
    if (artifact.url && !artifact.url.startsWith('#download-')) {
      window.open(resolveAssetUrl(artifact.url), '_blank', 'noopener,noreferrer');
      notify(`กำลังเปิดลิงก์ดาวน์โหลด ${artifact.fileName}`);
      return;
    }
    const manifest = {
      file: artifact.fileName,
      platform: artifact.platform,
      version,
      sha256: artifact.sha256,
      sizeBytes: artifact.fileSizeBytes,
      note: 'Demo installer manifest — Admin can replace with live GitHub Release binary URL in Admin > อัพเดทโปรแกรม.',
    };
    const blob = new Blob([JSON.stringify(manifest, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${artifact.fileName}.info.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    notify(`ดาวน์โหลดข้อมูลตัวติดตั้ง ${artifact.fileName} สำเร็จ`);
  };

  const copyHash = async (sha: string, id: string) => {
    try {
      await navigator.clipboard.writeText(sha);
      setCopiedId(id);
      notify('คัดลอกค่า SHA-256 แล้ว', 'info');
      setTimeout(() => setCopiedId(null), 1800);
    } catch {
      notify('ไม่สามารถคัดลอกได้', 'error');
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Latest Spotlight Banner */}
      {latestFeatured && (
        <section className="mb-10 overflow-hidden rounded-3xl border border-sky-300/60 bg-gradient-to-br from-[#0A2558] via-[#134294] to-[#0EA5E9] p-6 text-white shadow-xl shadow-blue-900/15 sm:p-10">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            <div className="space-y-4 lg:col-span-7">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-white/20 px-3 py-1 text-xs font-bold uppercase tracking-wide backdrop-blur-sm">
                  รุ่นล่าสุดแนะนำ · {latestFeatured.channel}
                </span>
                <span className="font-mono text-xs text-sky-100">
                  เผยแพร่ {formatThaiDate(latestFeatured.releaseDate, lang)}
                </span>
              </div>
              <h1 className="text-2xl font-extrabold leading-tight sm:text-4xl">
                {latestFeatured.productName}{' '}
                <span className="font-mono text-sky-200">v{latestFeatured.version}</span>
              </h1>
              <p className="text-sm leading-relaxed text-sky-50/95 sm:text-base">
                {latestFeatured.summary}
              </p>

              <ul className="grid grid-cols-1 gap-2 pt-1 sm:grid-cols-2">
                {latestFeatured.highlights.map((h, i) => (
                  <li key={i} className="flex items-start gap-2 text-xs sm:text-sm text-sky-50">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-sky-300" />
                    <span>{h}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="flex flex-col justify-center space-y-2.5 rounded-2xl border border-white/20 bg-white/10 p-5 backdrop-blur-md lg:col-span-5">
              <div className="text-xs font-bold uppercase tracking-wider text-sky-100">
                ดาวน์โหลดตัวติดตั้งอย่างเป็นทางการ
              </div>
              {latestFeatured.downloads.map((dl) => (
                <button
                  key={dl.id}
                  type="button"
                  onClick={() => handleDownload(dl, latestFeatured.version)}
                  className="flex w-full items-center justify-between gap-3 rounded-xl bg-white px-4 py-3 text-left text-slate-900 shadow-sm transition hover:bg-sky-50"
                >
                  <div className="min-w-0">
                    <div className="text-sm font-extrabold text-blue-800">{dl.platform}</div>
                    <div className="truncate text-xs text-slate-500">
                      {dl.label} · {formatBytes(dl.fileSizeBytes)}
                    </div>
                  </div>
                  <Download className="h-4 w-4 shrink-0 text-sky-600" />
                </button>
              ))}
              {latestFeatured.releaseUrl && (
                <a
                  href={latestFeatured.releaseUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-1.5 pt-1 text-xs font-bold text-sky-100 hover:text-white"
                >
                  หน้าดาวน์โหลด / รายละเอียดเพิ่มเติม
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              )}
            </div>
          </div>
        </section>
      )}

      {/* Filter Bar */}
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-sky-100 bg-white p-4 shadow-xs dark:border-sky-900/70 dark:bg-[#0D1E3B]">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setSelectedProduct('all')}
            className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
              selectedProduct === 'all'
                ? 'bg-blue-700 text-white dark:bg-sky-500 dark:text-slate-950'
                : 'bg-sky-50 text-slate-600 hover:bg-sky-100 dark:bg-sky-950/60 dark:text-slate-300'
            }`}
          >
            ทุกโปรแกรม ({publishedUpdates.length})
          </button>
          {products.map((prod) => (
            <button
              key={prod}
              type="button"
              onClick={() => setSelectedProduct(prod)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                selectedProduct === prod
                  ? 'bg-blue-700 text-white dark:bg-sky-500 dark:text-slate-950'
                  : 'bg-sky-50 text-slate-600 hover:bg-sky-100 dark:bg-sky-950/60 dark:text-slate-300'
              }`}
            >
              {prod}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          {(['all', 'stable', 'beta', 'hotfix', 'alpha'] as const).map((ch) => (
            <button
              key={ch}
              type="button"
              onClick={() => setSelectedChannel(ch)}
              className={`rounded-lg px-2.5 py-1 text-xs font-bold uppercase transition ${
                selectedChannel === ch
                  ? 'bg-sky-500 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-sky-50 dark:bg-slate-800 dark:text-slate-300'
              }`}
            >
              {ch === 'all' ? 'ทุกช่องทาง' : ch}
            </button>
          ))}
        </div>
      </div>

      {/* Release Timeline */}
      {filteredUpdates.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-sky-200 bg-white px-6 py-16 text-center dark:border-sky-800 dark:bg-[#0D1E3B]">
          <Download className="mx-auto mb-3 h-10 w-10 text-sky-300 dark:text-sky-700" />
          <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
            {publishedUpdates.length === 0 ? 'ยังไม่มีรายการอัพเดทโปรแกรม' : 'ไม่พบรุ่นอัพเดทที่ตรงกับตัวกรอง'}
          </h2>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            {publishedUpdates.length === 0
              ? 'ผู้ดูแลระบบสามารถเพิ่มเวอร์ชันโปรแกรม ช่องทางรุ่น และไฟล์ติดตั้งได้จากแผงควบคุม'
              : 'ลองเลือกทุกโปรแกรมหรือทุกช่องทางเพื่อดูรายการทั้งหมด'}
          </p>
          {publishedUpdates.length === 0 && (
            <Link
              to={isAdmin ? '/admin/updates?new=1' : '/admin'}
              className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-sky-500 px-5 py-2.5 text-xs font-bold text-white hover:bg-sky-600"
            >
              <Plus className="h-4 w-4" />
              เพิ่มอัพเดทโปรแกรมแรก
            </Link>
          )}
        </div>
      ) : (
      <div className="space-y-8">
        {filteredUpdates.map((upd) => (
          <article
            key={upd.id}
            className="rounded-3xl border border-sky-100 bg-white p-6 shadow-xs dark:border-sky-900/70 dark:bg-[#0D1E3B] sm:p-8"
          >
            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-sky-100 pb-5 dark:border-sky-900/60">
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-lg bg-sky-100 px-2.5 py-0.5 text-xs font-extrabold text-blue-800 dark:bg-sky-900/70 dark:text-sky-300">
                    {upd.productName}
                  </span>
                  <span className="font-mono text-sm font-extrabold text-slate-900 dark:text-white">
                    v{upd.version}
                  </span>
                  <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase ${CHANNEL_BADGE[upd.channel]}`}>
                    {upd.channel}
                  </span>
                </div>
                <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">{upd.title}</h2>
                <p className="text-sm text-slate-600 dark:text-slate-300">{upd.summary}</p>
              </div>
              <div className="text-right text-xs text-slate-500 dark:text-slate-400">
                <div>วันที่เผยแพร่</div>
                <div className="mt-0.5 font-bold text-slate-800 dark:text-slate-200">
                  {formatThaiDate(upd.releaseDate, lang)}
                </div>
              </div>
            </div>

            {/* Structured Changelog */}
            <div className="mt-5 space-y-2.5">
              <h3 className="text-xs font-extrabold uppercase tracking-wider text-sky-600 dark:text-sky-400">
                รายการการเปลี่ยนแปลง (Changelog)
              </h3>
              <ul className="space-y-2">
                {upd.changelog.map((item) => {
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
            </div>

            {upd.notes && (
              <div className="mt-5 rounded-2xl border border-sky-100 bg-sky-50/30 p-4 dark:border-sky-900/60 dark:bg-[#09162E]">
                <MarkdownRenderer content={upd.notes} />
              </div>
            )}

            {/* Download Artifacts */}
            {upd.downloads.length > 0 && (
              <div className="mt-6">
                <h3 className="mb-3 text-xs font-extrabold uppercase tracking-wider text-sky-600 dark:text-sky-400">
                  ไฟล์ดาวน์โหลดและลายเซ็นตรวจสอบ (Artifacts)
                </h3>
                <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
                  {upd.downloads.map((dl) => (
                    <div
                      key={dl.id}
                      className="flex flex-col justify-between rounded-2xl border border-sky-100 bg-white p-4 shadow-2xs dark:border-sky-900/60 dark:bg-[#09162E]"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <span className="rounded-md bg-sky-100 px-2 py-0.5 text-xs font-bold text-blue-700 dark:bg-sky-900/70 dark:text-sky-300">
                            {dl.platform}
                          </span>
                          <span className="font-mono text-xs text-slate-400">
                            {formatBytes(dl.fileSizeBytes)}
                          </span>
                        </div>
                        <div className="mt-2 text-sm font-bold text-slate-900 dark:text-white">{dl.label}</div>
                        <div className="mt-0.5 truncate font-mono text-[11px] text-slate-500 dark:text-slate-400">
                          {dl.fileName}
                        </div>
                      </div>
                      <div className="mt-3 flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleDownload(dl, upd.version)}
                          className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-blue-700 px-3 py-2 text-xs font-bold text-white hover:bg-blue-800 dark:bg-sky-500 dark:text-slate-950"
                        >
                          <Download className="h-3.5 w-3.5" />
                          ดาวน์โหลด
                        </button>
                        {dl.sha256 && (
                          <button
                            type="button"
                            onClick={() => copyHash(dl.sha256, dl.id)}
                            title="คัดลอก SHA-256"
                            className="inline-flex items-center gap-1 rounded-xl border border-sky-200 px-2.5 py-2 text-xs font-bold text-slate-600 hover:border-sky-400 dark:border-sky-800 dark:text-slate-300"
                          >
                            {copiedId === dl.id ? (
                              <Check className="h-3.5 w-3.5 text-sky-500" />
                            ) : (
                              <Copy className="h-3.5 w-3.5" />
                            )}
                            SHA
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </article>
        ))}
      </div>
      )}

      <div className="mt-10">
        <AdBanner slot="home-mid-leaderboard" />
      </div>
    </div>
  );
};
