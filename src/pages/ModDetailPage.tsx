import React, { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Bookmark,
  Check,
  Copy,
  Download,
  ExternalLink,
  FileJson,
  Heart,
  Link2,
  Package,
  Rocket,
  Share2,
  ShieldCheck,
  Tag,
  X,
} from 'lucide-react';
import { AdBanner } from '../components/AdBanner';
import { MarkdownRenderer } from '../components/MarkdownRenderer';
import { useApp } from '../context/AppContext';
import type { ModVersion } from '../types/content';
import { formatBytes, formatNumber, formatThaiDate, resolveAssetUrl } from '../utils/format';

export const ModDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const {
    db,
    lang,
    isBookmarked,
    toggleBookmark,
    isLiked,
    toggleLike,
    recordModDownload,
    notify,
  } = useApp();

  const [copiedHash, setCopiedHash] = useState<string | null>(null);
  const [lightboxImg, setLightboxImg] = useState<string | null>(null);

  const mod = useMemo(() => db.mods.find((m) => m.slug === slug), [db.mods, slug]);

  if (!mod) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center">
        <Package className="mx-auto mb-4 h-12 w-12 text-sky-400" />
        <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">ไม่พบมอดที่คุณต้องการ</h1>
        <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
          มอดนี้อาจถูกย้าย ลบ หรือยังอยู่ในสถานะฉบับร่าง
        </p>
        <Link
          to="/mods"
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-sky-500 px-5 py-2.5 text-sm font-bold text-white hover:bg-sky-600"
        >
          <ArrowLeft className="h-4 w-4" />
          กลับไปยังคลังมอด
        </Link>
      </div>
    );
  }

  const latestVersion = mod.versions.find((v) => v.isLatest) || mod.versions[0];
  const saved = isBookmarked('mods', mod.id);
  const liked = isLiked(`mod-${mod.id}`);
  const relatedMods = db.mods.filter((m) => m.id !== mod.id && m.status === 'published').slice(0, 3);

  const buildLauncherInstallUri = (ver: ModVersion) => {
    const params = new URLSearchParams();
    params.set('slug', mod.slug);
    params.set('version', ver.version);
    return `astramod://install?${params.toString()}`;
  };

  const handleInstallInLauncher = (ver: ModVersion) => {
    recordModDownload(mod.id, ver.id);
    const uri = buildLauncherInstallUri(ver);
    window.location.href = uri;
    notify(`กำลังเปิด Astra Mod Loader เพื่อติดตั้ง ${mod.title} v${ver.version}...`);
  };

  const handleDownloadManifestJson = (ver: ModVersion) => {
    const manifest = {
      schema: 'astralia-mod-manifest/v1',
      platform: 'Astralia Connect',
      modId: mod.id,
      slug: mod.slug,
      title: mod.title,
      tagline: mod.tagline,
      gameName: mod.gameName || '',
      category: mod.category,
      author: mod.author,
      license: mod.license,
      compatibility: mod.compatibility,
      version: ver.version,
      gameVersion: ver.gameVersion,
      fileName: ver.fileName,
      fileSizeBytes: ver.fileSizeBytes,
      sha256: ver.sha256,
      downloadUrl: ver.downloadUrl
        ? new URL(resolveAssetUrl(ver.downloadUrl), window.location.href).toString()
        : '',
      launcherUri: buildLauncherInstallUri(ver),
      changelog: ver.changelog,
    };
    const blob = new Blob([JSON.stringify(manifest, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${mod.slug}-v${ver.version}.astramod.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    notify(`ดาวน์โหลดไฟล์ฐานมอด ${mod.slug}-v${ver.version}.astramod.json แล้ว`);
  };

  const handleDownloadVersion = (ver: ModVersion) => {
    recordModDownload(mod.id, ver.id);

    if (ver.downloadUrl && !ver.downloadUrl.startsWith('#download-demo')) {
      const a = document.createElement('a');
      a.href = resolveAssetUrl(ver.downloadUrl);
      a.download = ver.fileName;
      if (ver.downloadUrl.startsWith('http')) {
        a.target = '_blank';
        a.rel = 'noopener noreferrer';
      }
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      notify(`กำลังดาวน์โหลด ${ver.fileName}`);
      return;
    }

    // Generate authentic manifest metadata file for built-in demo entries so download works seamlessly
    const demoPackage = {
      platform: 'Astralia Connect',
      modTitle: mod.title,
      slug: mod.slug,
      version: ver.version,
      fileName: ver.fileName,
      gameVersion: ver.gameVersion,
      sha256: ver.sha256,
      changelog: ver.changelog,
      author: mod.author,
      license: mod.license,
      note: 'Demo package manifest — Replace with real GitHub Release URL or uploaded file in Admin Panel.',
    };
    const blob = new Blob([JSON.stringify(demoPackage, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${mod.slug}-v${ver.version}-manifest.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    notify(`ดาวน์โหลดแพ็กเกจ ${ver.fileName} (เวอร์ชัน v${ver.version}) แล้ว`);
  };

  const copyText = async (text: string, key: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedHash(key);
      notify('คัดลอกไปยังคลิปบอร์ดแล้ว', 'info');
      setTimeout(() => setCopiedHash(null), 2000);
    } catch {
      notify('ไม่สามารถคัดลอกได้อัตโนมัติ', 'error');
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Breadcrumb */}
      <div className="mb-5 flex items-center gap-2 text-xs font-semibold text-slate-500 dark:text-slate-400">
        <Link to="/mods" className="inline-flex items-center gap-1 hover:text-blue-700 dark:hover:text-sky-300">
          <ArrowLeft className="h-3.5 w-3.5" />
          คลังมอด
        </Link>
        <span>/</span>
        <span>{mod.category}</span>
        <span>/</span>
        <span className="truncate text-slate-800 dark:text-slate-200">{mod.title}</span>
      </div>

      {/* Top Hero Card */}
      <div className="mb-8 overflow-hidden rounded-3xl border border-sky-200/80 bg-white shadow-sm dark:border-sky-900/70 dark:bg-[#0D1E3B]">
        <div className="grid grid-cols-1 lg:grid-cols-12">
          <div className="relative aspect-[16/10] bg-sky-50 lg:col-span-6 lg:aspect-auto dark:bg-slate-900">
            {mod.coverImage ? (
              <img
                src={resolveAssetUrl(mod.coverImage)}
                alt={mod.title}
                className="h-full w-full cursor-zoom-in object-cover"
                onClick={() => setLightboxImg(resolveAssetUrl(mod.coverImage))}
              />
            ) : (
              <div className="flex h-full min-h-[240px] w-full items-center justify-center bg-gradient-to-br from-sky-100 to-blue-100 dark:from-sky-950 dark:to-blue-950">
                <Package className="h-16 w-16 text-sky-400" />
              </div>
            )}
          </div>
          <div className="flex flex-col justify-between p-6 sm:p-8 lg:col-span-6">
            <div className="space-y-4">
              <div className="flex flex-wrap items-center gap-2">
                {mod.gameName && (
                  <span className="rounded-lg bg-blue-700 px-3 py-1 text-xs font-bold text-white">
                    {mod.gameName}
                  </span>
                )}
                {mod.category && (
                  <span className="rounded-lg bg-sky-100 px-3 py-1 text-xs font-bold text-blue-700 dark:bg-sky-900/70 dark:text-sky-300">
                    {mod.category}
                  </span>
                )}
                {latestVersion?.version && (
                  <span className="rounded-lg bg-sky-500 px-3 py-1 font-mono text-xs font-bold text-white dark:text-slate-950">
                    v{latestVersion.version}
                  </span>
                )}
                {mod.license && (
                  <span className="rounded-lg border border-sky-200 px-2.5 py-1 font-mono text-xs text-slate-600 dark:border-sky-800 dark:text-slate-300">
                    {mod.license}
                  </span>
                )}
              </div>

              <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white sm:text-3xl">
                {mod.title}
              </h1>
              <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">{mod.tagline}</p>

              <div className="grid grid-cols-3 gap-3 rounded-2xl border border-sky-100 bg-sky-50/50 p-3.5 text-center dark:border-sky-900/60 dark:bg-[#08152C]">
                <div>
                  <div className="font-mono text-base font-extrabold text-blue-700 dark:text-sky-300">
                    {formatNumber(mod.downloads)}
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400">ดาวน์โหลด</div>
                </div>
                <div>
                  <div className="font-mono text-base font-extrabold text-blue-700 dark:text-sky-300">
                    {formatNumber(mod.likes + (liked ? 1 : 0))}
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400">ถูกใจ</div>
                </div>
                <div>
                  <div className="font-mono text-base font-extrabold text-blue-700 dark:text-sky-300">
                    {latestVersion ? formatBytes(latestVersion.fileSizeBytes) : '-'}
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400">ขนาดไฟล์</div>
                </div>
              </div>
            </div>

            <div className="mt-6 space-y-2.5">
              {latestVersion && (
                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => handleInstallInLauncher(latestVersion)}
                    className="inline-flex flex-1 min-w-[220px] items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-sky-500 via-blue-600 to-blue-700 px-5 py-3.5 text-sm font-bold text-white shadow-lg shadow-sky-500/25 transition hover:from-sky-600 hover:to-blue-800"
                  >
                    <Rocket className="h-4 w-4" />
                    ติดตั้งผ่าน Astra Mod Loader (v{latestVersion.version})
                  </button>

                  <button
                    type="button"
                    onClick={() => handleDownloadVersion(latestVersion)}
                    className="inline-flex items-center justify-center gap-2 rounded-xl border border-sky-300 bg-sky-50 px-4 py-3.5 text-sm font-bold text-blue-700 transition hover:bg-sky-100 dark:border-sky-700 dark:bg-sky-950/60 dark:text-sky-300 dark:hover:bg-sky-900/60"
                  >
                    <Download className="h-4 w-4" />
                    ดาวน์โหลด .zip
                  </button>
                </div>
              )}

              <div className="flex items-center justify-between gap-2 rounded-xl bg-sky-50/70 px-3.5 py-2 text-xs text-slate-600 dark:bg-sky-950/40 dark:text-slate-300">
                <span>ยังไม่มีโปรแกรม <strong>AstraModLoader</strong> สำหรับติดตั้งคลิกเดียว?</span>
                <Link
                  to={(db.programs || []).some((p) => p.slug === 'astramodloader') ? '/programs/astramodloader' : '/programs'}
                  className="shrink-0 font-extrabold text-blue-700 hover:text-sky-600 hover:underline dark:text-sky-300"
                >
                  ดูคุณสมบัติ &amp; ดาวน์โหลด →
                </Link>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {latestVersion && (
                  <>
                    <button
                      type="button"
                      onClick={() => copyText(buildLauncherInstallUri(latestVersion), 'launcher-uri')}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-sky-200 bg-white px-3.5 py-2.5 text-xs font-bold text-slate-700 hover:border-sky-400 dark:border-sky-800 dark:bg-[#08152C] dark:text-slate-200"
                    >
                      {copiedHash === 'launcher-uri' ? <Check className="h-3.5 w-3.5 text-emerald-500" /> : <Link2 className="h-3.5 w-3.5 text-sky-500" />}
                      {copiedHash === 'launcher-uri' ? 'คัดลอกลิงก์ติดตั้งแล้ว' : 'คัดลอกลิงก์ติดตั้งตรง'}
                    </button>

                    <button
                      type="button"
                      onClick={() => handleDownloadManifestJson(latestVersion)}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-sky-200 bg-white px-3.5 py-2.5 text-xs font-bold text-slate-700 hover:border-sky-400 dark:border-sky-800 dark:bg-[#08152C] dark:text-slate-200"
                    >
                      <FileJson className="h-3.5 w-3.5 text-sky-500" />
                      ฐานมอด (.json)
                    </button>
                  </>
                )}

                <button
                  type="button"
                  onClick={() => toggleLike(`mod-${mod.id}`)}
                  className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2.5 text-xs font-bold transition ${
                    liked
                      ? 'border-sky-500 bg-sky-50 text-blue-700 dark:bg-sky-500/20 dark:text-sky-300'
                      : 'border-sky-200 bg-white text-slate-700 hover:border-sky-400 dark:border-sky-800 dark:bg-[#08152C] dark:text-slate-200'
                  }`}
                >
                  <Heart className={`h-3.5 w-3.5 ${liked ? 'fill-current text-sky-500' : ''}`} />
                  ถูกใจ
                </button>

                <button
                  type="button"
                  onClick={() => toggleBookmark('mods', mod.id)}
                  className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2.5 text-xs font-bold transition ${
                    saved
                      ? 'border-blue-600 bg-blue-600 text-white'
                      : 'border-sky-200 bg-white text-slate-700 hover:border-sky-400 dark:border-sky-800 dark:bg-[#08152C] dark:text-slate-200'
                  }`}
                >
                  <Bookmark className={`h-3.5 w-3.5 ${saved ? 'fill-current' : ''}`} />
                </button>

                <button
                  type="button"
                  onClick={() => copyText(window.location.href, 'share')}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-sky-200 bg-white px-3.5 py-2.5 text-xs font-bold text-slate-700 hover:border-sky-400 dark:border-sky-800 dark:bg-[#08152C] dark:text-slate-200"
                  aria-label="แชร์ลิงก์"
                >
                  <Share2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Detail Body + Sidebar */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="space-y-8 lg:col-span-8">
          {/* Description Markdown */}
          <div className="rounded-3xl border border-sky-100 bg-white p-6 shadow-xs dark:border-sky-900/70 dark:bg-[#0D1E3B] sm:p-8">
            <MarkdownRenderer content={mod.description} />
          </div>

          {/* Screenshots Gallery */}
          {mod.screenshots.length > 0 && (
            <div className="rounded-3xl border border-sky-100 bg-white p-6 shadow-xs dark:border-sky-900/70 dark:bg-[#0D1E3B]">
              <h2 className="mb-4 text-lg font-extrabold text-slate-900 dark:text-white">
                ภาพตัวอย่าง (Screenshots)
              </h2>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {mod.screenshots.map((img, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => setLightboxImg(resolveAssetUrl(img))}
                    className="overflow-hidden rounded-2xl border border-sky-100 dark:border-sky-800/70"
                  >
                    <img
                      src={resolveAssetUrl(img)}
                      alt={`${mod.title} screenshot ${i + 1}`}
                      className="aspect-video w-full object-cover transition hover:scale-105"
                    />
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Version History & Files Table */}
          <div className="rounded-3xl border border-sky-100 bg-white p-6 shadow-xs dark:border-sky-900/70 dark:bg-[#0D1E3B]">
            <h2 className="mb-4 flex items-center gap-2 text-lg font-extrabold text-slate-900 dark:text-white">
              <ShieldCheck className="h-5 w-5 text-sky-500" />
              ไฟล์และประวัติเวอร์ชันทั้งหมด ({mod.versions.length})
            </h2>
            <div className="space-y-4">
              {mod.versions.map((ver) => (
                <div
                  key={ver.id}
                  className="rounded-2xl border border-sky-100 bg-sky-50/40 p-4 dark:border-sky-900/60 dark:bg-[#09172F]"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-base font-extrabold text-blue-700 dark:text-sky-300">
                        v{ver.version}
                      </span>
                      {ver.isLatest && (
                        <span className="rounded-full bg-sky-500 px-2.5 py-0.5 text-[11px] font-bold text-white">
                          ล่าสุด
                        </span>
                      )}
                      <span className="rounded-md bg-white px-2 py-0.5 font-mono text-xs text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                        {ver.gameVersion}
                      </span>
                      <span className="text-xs text-slate-500 dark:text-slate-400">
                        {formatThaiDate(ver.releaseDate, lang)}
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleInstallInLauncher(ver)}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-blue-700 px-3.5 py-2 text-xs font-bold text-white hover:bg-blue-800 dark:bg-sky-500 dark:text-slate-950 dark:hover:bg-sky-400"
                      >
                        <Rocket className="h-3.5 w-3.5" />
                        ติดตั้งใน Launcher
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDownloadVersion(ver)}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-sky-200 bg-white px-3.5 py-2 text-xs font-bold text-blue-700 hover:bg-sky-50 dark:border-sky-700 dark:bg-[#0D1E3B] dark:text-sky-300"
                      >
                        <Download className="h-3.5 w-3.5" />
                        โหลด .zip ({formatBytes(ver.fileSizeBytes)})
                      </button>
                    </div>
                  </div>
                  {ver.changelog && (
                    <p className="mt-2.5 text-sm text-slate-700 dark:text-slate-300">{ver.changelog}</p>
                  )}
                  {ver.sha256 && (
                    <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-white/90 px-3 py-2 font-mono text-[11px] text-slate-500 dark:bg-[#0D1E3B] dark:text-slate-400">
                      <span className="truncate">
                        <strong className="text-slate-700 dark:text-slate-200">SHA-256:</strong> {ver.sha256}
                      </span>
                      <button
                        type="button"
                        onClick={() => copyText(ver.sha256, ver.id)}
                        className="inline-flex shrink-0 items-center gap-1 rounded-md bg-sky-50 px-2 py-1 font-sans text-[11px] font-bold text-blue-700 hover:bg-sky-100 dark:bg-sky-900/60 dark:text-sky-300"
                      >
                        {copiedHash === ver.id ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                        {copiedHash === ver.id ? 'คัดลอกแล้ว' : 'คัดลอกแฮช'}
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Info Sidebar */}
        <aside className="space-y-6 lg:col-span-4">
          <div className="rounded-2xl border border-sky-100 bg-white p-5 shadow-xs dark:border-sky-900/70 dark:bg-[#0D1E3B]">
            <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">ข้อมูลจำเพาะมอด</h3>
            <dl className="mt-4 space-y-3 text-xs">
              <div className="flex justify-between gap-2">
                <dt className="text-slate-500 dark:text-slate-400">ผู้พัฒนา</dt>
                <dd className="font-bold text-slate-900 dark:text-white">{mod.author}</dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-slate-500 dark:text-slate-400">สัญญาอนุญาต</dt>
                <dd className="font-mono font-bold text-blue-700 dark:text-sky-300">{mod.license}</dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-slate-500 dark:text-slate-400">อัพเดทล่าสุด</dt>
                <dd className="font-semibold text-slate-700 dark:text-slate-200">
                  {formatThaiDate(mod.updatedAt, lang)}
                </dd>
              </div>
              <div>
                <dt className="mb-1.5 text-slate-500 dark:text-slate-400">เวอร์ชันที่รองรับ</dt>
                <dd className="flex flex-wrap gap-1.5">
                  {mod.compatibility.map((c) => (
                    <span
                      key={c}
                      className="rounded-md bg-sky-100 px-2 py-0.5 font-mono text-[11px] font-bold text-blue-700 dark:bg-sky-900/60 dark:text-sky-300"
                    >
                      {c}
                    </span>
                  ))}
                </dd>
              </div>
              {mod.requirements.length > 0 && (
                <div>
                  <dt className="mb-1.5 text-slate-500 dark:text-slate-400">สิ่งที่ต้องติดตั้งร่วมกัน</dt>
                  <dd className="space-y-1">
                    {mod.requirements.map((req, i) => (
                      <div key={i} className="rounded-lg bg-sky-50/70 px-2.5 py-1.5 text-slate-700 dark:bg-sky-950/60 dark:text-slate-300">
                        • {req}
                      </div>
                    ))}
                  </dd>
                </div>
              )}
              <div>
                <dt className="mb-1.5 flex items-center gap-1 text-slate-500 dark:text-slate-400">
                  <Tag className="h-3 w-3" /> แท็ก
                </dt>
                <dd className="flex flex-wrap gap-1.5">
                  {mod.tags.map((t) => (
                    <span
                      key={t}
                      className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] text-slate-600 dark:bg-slate-800 dark:text-slate-300"
                    >
                      #{t}
                    </span>
                  ))}
                </dd>
              </div>
            </dl>
            {mod.repoUrl && (
              <a
                href={mod.repoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-4 inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-sky-200 bg-sky-50/60 py-2.5 text-xs font-bold text-blue-700 hover:bg-sky-100 dark:border-sky-800 dark:bg-sky-950/60 dark:text-sky-300"
              >
                ลิงก์ต้นทาง / ข้อมูลเพิ่มเติม
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            )}
          </div>

          <AdBanner slot="sidebar-card" />

          {relatedMods.length > 0 && (
            <div className="rounded-2xl border border-sky-100 bg-white p-5 shadow-xs dark:border-sky-900/70 dark:bg-[#0D1E3B]">
              <h3 className="mb-3 text-sm font-extrabold text-slate-900 dark:text-white">มอดอื่นที่น่าสนใจ</h3>
              <div className="space-y-3">
                {relatedMods.map((rm) => (
                  <Link
                    key={rm.id}
                    to={`/mods/${rm.slug}`}
                    className="flex items-center gap-3 rounded-xl p-1.5 transition hover:bg-sky-50 dark:hover:bg-white/5"
                  >
                    <img
                      src={resolveAssetUrl(rm.coverImage)}
                      alt={rm.title}
                      className="h-12 w-16 shrink-0 rounded-lg object-cover"
                    />
                    <div className="min-w-0">
                      <div className="truncate text-xs font-bold text-slate-900 dark:text-white">{rm.title}</div>
                      <div className="truncate text-[11px] text-slate-500 dark:text-slate-400">{rm.category}</div>
                    </div>
                  </Link>
                ))}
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
            alt="Screenshot preview"
            className="max-h-[88vh] max-w-[92vw] rounded-2xl shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}
    </div>
  );
};
