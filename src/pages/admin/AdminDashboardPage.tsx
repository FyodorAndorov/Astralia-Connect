import React from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  ArrowRight,
  BookOpen,
  CloudUpload,
  Download,
  FileText,
  GitBranch,
  Loader2,
  Megaphone,
  Package,
  Plus,
  Settings,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { formatDateTime, formatNumber } from '../../utils/format';

export const AdminDashboardPage: React.FC = () => {
  const { db, lang, dirtySections, pendingUploads, activityLog, githubConfig, isPublishing, publishNow } = useApp();
  const hasStorageToken = Boolean(githubConfig.owner && githubConfig.repo && githubConfig.token);

  const totalDownloads = db.mods.reduce((s, m) => s + m.downloads, 0);
  const activeAds = db.ads.filter((a) => a.active).length;
  const totalAdClicks = db.ads.reduce((s, a) => s + a.clicks, 0);
  const pendingTotal = dirtySections.length + pendingUploads.length;

  const kpis = [
    {
      label: 'มอดทั้งหมด',
      value: db.mods.length,
      sub: `${formatNumber(totalDownloads)} ดาวน์โหลดรวม`,
      icon: Package,
      to: '/admin/mods',
      color: 'from-sky-400 to-blue-600',
    },
    {
      label: 'โปรแกรมทั้งหมด',
      value: (db.programs || []).length,
      sub: `${(db.programs || []).reduce((s, p) => s + p.versions.length, 0)} เวอร์ชัน`,
      icon: Download,
      to: '/admin/updates',
      color: 'from-blue-500 to-blue-700',
    },
    {
      label: 'แบนเนอร์โฆษณา',
      value: `${activeAds}/${db.ads.length}`,
      sub: `${formatNumber(totalAdClicks)} คลิกสะสม`,
      icon: Megaphone,
      to: '/admin/ads',
      color: 'from-cyan-500 to-sky-600',
    },
    {
      label: 'สารานุกรม',
      value: db.encyclopedia.length,
      sub: `${db.encyclopediaCategories.length} หมวดหมู่`,
      icon: BookOpen,
      to: '/admin/encyclopedia',
      color: 'from-sky-500 to-indigo-600',
    },
    {
      label: 'บทความ',
      value: db.articles.length,
      sub: `${db.articles.filter((a) => a.status === 'published').length} เผยแพร่แล้ว`,
      icon: FileText,
      to: '/admin/articles',
      color: 'from-blue-600 to-indigo-700',
    },
  ];

  const distribution = [
    { label: 'มอด (Mods)', count: db.mods.length },
    { label: 'โปรแกรม & อัพเดท', count: (db.programs || []).length },
    { label: 'โฆษณา / แบนเนอร์', count: db.ads.length },
    { label: 'สารานุกรม (Wiki)', count: db.encyclopedia.length },
    { label: 'บทความ', count: db.articles.length },
    { label: 'ทรัพยากร & FAQ', count: db.resources.length + db.faqs.length },
  ];
  const maxCount = Math.max(1, ...distribution.map((d) => d.count));

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <div className="flex flex-col justify-between gap-4 rounded-3xl border border-sky-200/80 bg-gradient-to-r from-[#0A2558] via-[#174BA3] to-[#0EA5E9] p-6 text-white shadow-lg shadow-blue-900/15 sm:flex-row sm:items-center">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/20 px-3 py-0.5 text-[11px] font-bold backdrop-blur-sm">
            <GitBranch className="h-3.5 w-3.5" />
            {hasStorageToken
              ? `พื้นที่จัดเก็บพร้อมเผยแพร่ (${githubConfig.owner}/${githubConfig.repo})`
              : 'ยังไม่ได้ใส่ Token สำหรับบันทึกขึ้นเว็บจริง'}
          </span>
          <h1 className="mt-2 text-2xl font-extrabold">ศูนย์ควบคุมเว็บไซต์ {db.settings.siteName}</h1>
          <p className="mt-1 text-xs sm:text-sm text-sky-100">
            จัดการมอด อัพเดทโปรแกรม โฆษณา สารานุกรม บทความ และเนื้อหาอื่นๆ ทั้งหมดได้สะดวกในหน้าเว็บเดียว
          </p>
        </div>

        {pendingTotal > 0 && hasStorageToken ? (
          <button
            type="button"
            disabled={isPublishing}
            onClick={() => publishNow()}
            className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-white px-5 py-3 text-xs font-extrabold text-blue-800 shadow-md transition hover:bg-sky-50 disabled:opacity-60"
          >
            {isPublishing ? (
              <Loader2 className="h-4 w-4 animate-spin text-sky-600" />
            ) : (
              <CloudUpload className="h-4 w-4 text-sky-600" />
            )}
            {isPublishing ? 'กำลังเผยแพร่...' : `เผยแพร่ขึ้นเว็บจริงทันที (${pendingTotal})`}
          </button>
        ) : (
          <Link
            to="/admin/github"
            className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-white px-5 py-3 text-xs font-extrabold text-blue-800 shadow-md transition hover:bg-sky-50"
          >
            <CloudUpload className="h-4 w-4 text-sky-600" />
            {pendingTotal > 0 ? `ไปหน้าเผยแพร่ (${pendingTotal})` : 'ตั้งค่าที่เก็บข้อมูล'}
          </Link>
        )}
      </div>

      {/* Pending Changes Notice */}
      {pendingTotal > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-200 bg-amber-50 px-5 py-3.5 text-xs dark:border-amber-700/60 dark:bg-amber-950/30">
          <div className="font-semibold text-amber-900 dark:text-amber-200">
            คุณมีรายการแก้ไข <strong>{dirtySections.length} หมวด</strong> และไฟล์รออัพโหลด{' '}
            <strong>{pendingUploads.length} ไฟล์</strong> ที่ยังไม่ได้ Commit ขึ้น GitHub (แสดงผลพรีวิวบนเครื่องคุณแล้ว)
          </div>
          <Link
            to="/admin/github"
            className="inline-flex items-center gap-1 rounded-lg bg-amber-500 px-3 py-1.5 font-bold text-slate-950 hover:bg-amber-400"
          >
            ไปหน้าเผยแพร่ GitHub
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      )}

      {/* KPI Grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {kpis.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <Link
              key={kpi.label}
              to={kpi.to}
              className="group rounded-2xl border border-sky-100 bg-white p-4 shadow-xs transition hover:-translate-y-0.5 hover:border-sky-300 hover:shadow-md dark:border-sky-900/70 dark:bg-[#0D1E3B]"
            >
              <div className={`inline-flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br ${kpi.color} text-white shadow-sm`}>
                <Icon className="h-5 w-5" />
              </div>
              <div className="mt-3 font-mono text-2xl font-extrabold text-slate-900 dark:text-white">
                {kpi.value}
              </div>
              <div className="text-xs font-bold text-slate-700 group-hover:text-blue-700 dark:text-slate-200 dark:group-hover:text-sky-300">
                {kpi.label}
              </div>
              <div className="mt-0.5 text-[11px] text-slate-400">{kpi.sub}</div>
            </Link>
          );
        })}
      </div>

      {/* Quick Create Shortcuts */}
      <div className="rounded-2xl border border-sky-100 bg-white p-5 shadow-xs dark:border-sky-900/70 dark:bg-[#0D1E3B]">
        <h2 className="mb-3.5 text-sm font-extrabold text-slate-900 dark:text-white">
          ทางลัดสร้างเนื้อหาด่วน (Quick Actions)
        </h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {[
            { label: 'อัพโหลดมอด', to: '/admin/mods?new=1', icon: Package },
            { label: 'ปล่อยอัพเดท', to: '/admin/updates?new=1', icon: Download },
            { label: 'สร้างโฆษณา', to: '/admin/ads?new=1', icon: Megaphone },
            { label: 'เพิ่มสารานุกรม', to: '/admin/encyclopedia?new=1', icon: BookOpen },
            { label: 'เขียนบทความ', to: '/admin/articles?new=1', icon: FileText },
            { label: 'ตั้งค่าเว็บไซต์', to: '/admin/settings', icon: Settings },
          ].map((act) => {
            const Icon = act.icon;
            return (
              <Link
                key={act.label}
                to={act.to}
                className="flex flex-col items-center gap-2 rounded-2xl border border-sky-100 bg-sky-50/50 p-4 text-center text-xs font-bold text-blue-800 transition hover:border-sky-400 hover:bg-sky-100/70 dark:border-sky-900/60 dark:bg-[#09172F] dark:text-sky-200 dark:hover:border-sky-600"
              >
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-white text-sky-600 shadow-2xs dark:bg-[#10254A] dark:text-sky-400">
                  <Plus className="h-4 w-4" />
                </span>
                <span className="inline-flex items-center gap-1">
                  <Icon className="h-3.5 w-3.5 opacity-75" />
                  {act.label}
                </span>
              </Link>
            );
          })}
        </div>
      </div>

      {/* Distribution Chart + Activity Log */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="rounded-2xl border border-sky-100 bg-white p-5 shadow-xs dark:border-sky-900/70 dark:bg-[#0D1E3B] lg:col-span-6">
          <h2 className="mb-4 text-sm font-extrabold text-slate-900 dark:text-white">
            สัดส่วนข้อมูลทั้งหมดในเว็บไซต์
          </h2>
          <div className="space-y-3.5">
            {distribution.map((row) => (
              <div key={row.label} className="space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="font-semibold text-slate-700 dark:text-slate-300">{row.label}</span>
                  <span className="font-mono font-bold text-blue-700 dark:text-sky-300">{row.count} รายการ</span>
                </div>
                <div className="h-2.5 w-full overflow-hidden rounded-full bg-sky-100 dark:bg-sky-950">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-sky-400 via-sky-500 to-blue-700 transition-all duration-500"
                    style={{ width: `${Math.max(8, Math.round((row.count / maxCount) * 100))}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-sky-100 bg-white p-5 shadow-xs dark:border-sky-900/70 dark:bg-[#0D1E3B] lg:col-span-6">
          <h2 className="mb-4 flex items-center gap-2 text-sm font-extrabold text-slate-900 dark:text-white">
            <Activity className="h-4 w-4 text-sky-500" />
            ประวัติการทำงานล่าสุด (Activity Log)
          </h2>
          {activityLog.length === 0 ? (
            <div className="rounded-xl border border-dashed border-sky-200 bg-sky-50/40 py-10 text-center text-xs text-slate-500 dark:border-sky-800 dark:bg-[#09162E]">
              ยังไม่มีประวัติการแก้ไข — เมื่อคุณเพิ่มหรือแก้ไขเนื้อหา ระบบจะบันทึกไว้ที่นี่
            </div>
          ) : (
            <ul className="max-h-64 space-y-2 overflow-y-auto pr-1">
              {activityLog.slice(0, 12).map((log) => (
                <li
                  key={log.id}
                  className="flex items-center justify-between gap-3 rounded-xl bg-sky-50/50 px-3 py-2 text-xs dark:bg-[#09172F]"
                >
                  <div className="min-w-0">
                    <span className="mr-1.5 rounded bg-sky-100 px-1.5 py-0.5 text-[10px] font-bold uppercase text-blue-700 dark:bg-sky-900/70 dark:text-sky-300">
                      {log.section}
                    </span>
                    <span className="font-semibold text-slate-800 dark:text-slate-200">{log.targetTitle}</span>
                  </div>
                  <span className="shrink-0 font-mono text-[10px] text-slate-400">
                    {formatDateTime(log.timestamp, lang)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
};
