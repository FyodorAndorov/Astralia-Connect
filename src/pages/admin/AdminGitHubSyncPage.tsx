import React, { useRef, useState } from 'react';
import {
  CheckCircle2,
  CloudDownload,
  CloudUpload,
  Download,
  ExternalLink,
  Eye,
  EyeOff,
  FileJson,
  GitBranch,
  GitCommit,
  Loader2,
  RefreshCw,
  ShieldCheck,
  Trash2,
  Upload,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import {
  fetchRecentCommits,
  publishToGitHub,
  pullDatabaseFromGitHub,
  verifyGitHubConnection,
  type GitHubCommitSummary,
  type VerifyConnectionResult,
} from '../../services/githubSync';
import { triggerJsonDownload } from '../../services/storage';
import type { SiteDatabase } from '../../types/content';
import { formatBytes, formatDateTime } from '../../utils/format';

export const AdminGitHubSyncPage: React.FC = () => {
  const {
    db,
    lang,
    githubConfig,
    setGitHubConfig,
    dirtySections,
    pendingUploads,
    removePendingUpload,
    markPublished,
    replaceDatabase,
    updateSettings,
    notify,
  } = useApp();

  const [showToken, setShowToken] = useState(false);
  const [testing, setTesting] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [pulling, setPulling] = useState(false);
  const [connResult, setConnResult] = useState<VerifyConnectionResult | null>(null);
  const [commits, setCommits] = useState<GitHubCommitSummary[]>([]);
  const [commitMessage, setCommitMessage] = useState(
    'chore(content): อัพเดทข้อมูลเว็บไซต์ Astralia Connect'
  );
  const [lastCommitUrl, setLastCommitUrl] = useState<string | null>(null);
  const importRef = useRef<HTMLInputElement>(null);

  const handleTest = async () => {
    setTesting(true);
    try {
      const res = await verifyGitHubConnection(githubConfig);
      setConnResult(res);
      updateSettings({
        githubOwner: githubConfig.owner,
        githubRepo: githubConfig.repo,
        githubBranch: githubConfig.branch || res.repo.default_branch,
      });
      notify(`เชื่อมต่อสำเร็จในชื่อ @${res.user.login} (${res.repo.full_name})`);
      const recent = await fetchRecentCommits(githubConfig, 5);
      setCommits(recent);
    } catch (err) {
      setConnResult(null);
      notify(err instanceof Error ? err.message : 'เชื่อมต่อ GitHub ไม่สำเร็จ', 'error');
    } finally {
      setTesting(false);
    }
  };

  const handlePublish = async () => {
    setPublishing(true);
    try {
      const res = await publishToGitHub(githubConfig, db, pendingUploads, commitMessage);
      setLastCommitUrl(res.commitUrl);
      markPublished(commitMessage);
      notify(
        `เผยแพร่ขึ้น GitHub สำเร็จ! Commit ${res.commitSha.slice(0, 7)} (${res.filesCommitted} ไฟล์) — GitHub Actions จะอัพเดทหน้าเว็บอัตโนมัติ`
      );
      const recent = await fetchRecentCommits(githubConfig, 5).catch(() => []);
      if (recent.length) setCommits(recent);
    } catch (err) {
      notify(err instanceof Error ? err.message : 'เผยแพร่ขึ้น GitHub ไม่สำเร็จ', 'error');
    } finally {
      setPublishing(false);
    }
  };

  const handlePull = async () => {
    setPulling(true);
    try {
      const remoteDb = await pullDatabaseFromGitHub(githubConfig);
      replaceDatabase(remoteDb, false);
      notify('ดึงข้อมูลล่าสุดจาก GitHub Repository สำเร็จแล้ว');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'ไม่สามารถดึงข้อมูลจาก GitHub ได้', 'error');
    } finally {
      setPulling(false);
    }
  };

  const handleImportJson = async (file: File) => {
    try {
      const text = await file.text();
      const parsed = JSON.parse(text) as SiteDatabase;
      if (!parsed || !Array.isArray(parsed.mods) || !parsed.settings) {
        throw new Error('โครงสร้างไฟล์ JSON ไม่ถูกต้อง');
      }
      replaceDatabase(parsed, true);
    } catch (err) {
      notify(err instanceof Error ? err.message : 'นำเข้าไฟล์ JSON ไม่สำเร็จ', 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="flex items-center gap-2 text-2xl font-extrabold text-slate-900 dark:text-white">
          <GitBranch className="h-6 w-6 text-sky-500" />
          บันทึก &amp; เผยแพร่เว็บ (พื้นที่เก็บข้อมูล GitHub)
        </h1>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          ใช้ GitHub เป็นพื้นที่จัดเก็บข้อมูลและโฮสติ้งเบื้องหลัง — ตั้งค่า Token ครั้งเดียว จากนั้นกดปุ่ม &ldquo;เผยแพร่ขึ้นเว็บจริงทันที&rdquo; จากแถบด้านบนได้ทุกหน้า
        </p>
      </div>

      {/* CONNECTION CONFIG */}
      <div className="rounded-3xl border border-sky-200/80 bg-white p-6 shadow-xs dark:border-sky-900/70 dark:bg-[#0D1E3B]">
        <h2 className="mb-4 text-base font-extrabold text-slate-900 dark:text-white">
          1. ตั้งค่าการเชื่อมต่อ GitHub Repository
        </h2>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <label className="mb-1 block text-xs font-bold">GitHub Owner / Username</label>
            <input
              type="text"
              value={githubConfig.owner}
              onChange={(e) => setGitHubConfig({ ...githubConfig, owner: e.target.value.trim() })}
              placeholder="เช่น astralia-dev"
              className="w-full rounded-xl border border-sky-200 bg-sky-50/40 px-3.5 py-2.5 font-mono text-xs dark:border-sky-800 dark:bg-[#08152C]"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold">Repository Name</label>
            <input
              type="text"
              value={githubConfig.repo}
              onChange={(e) => setGitHubConfig({ ...githubConfig, repo: e.target.value.trim() })}
              placeholder="เช่น astralia-connect"
              className="w-full rounded-xl border border-sky-200 bg-sky-50/40 px-3.5 py-2.5 font-mono text-xs dark:border-sky-800 dark:bg-[#08152C]"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold">Branch</label>
            <input
              type="text"
              value={githubConfig.branch}
              onChange={(e) => setGitHubConfig({ ...githubConfig, branch: e.target.value.trim() })}
              placeholder="main"
              className="w-full rounded-xl border border-sky-200 bg-sky-50/40 px-3.5 py-2.5 font-mono text-xs dark:border-sky-800 dark:bg-[#08152C]"
            />
          </div>
        </div>

        <div className="mt-4">
          <label className="mb-1 block text-xs font-bold">
            GitHub Personal Access Token (Fine-Grained PAT — สิทธิ์ Contents: Read &amp; Write)
          </label>
          <div className="flex gap-2">
            <div className="relative flex-1">
              <input
                type={showToken ? 'text' : 'password'}
                value={githubConfig.token}
                onChange={(e) => setGitHubConfig({ ...githubConfig, token: e.target.value.trim() })}
                placeholder="github_pat_..."
                className="w-full rounded-xl border border-sky-200 bg-sky-50/40 py-2.5 pl-3.5 pr-10 font-mono text-xs dark:border-sky-800 dark:bg-[#08152C]"
              />
              <button
                type="button"
                onClick={() => setShowToken((s) => !s)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-sky-600"
              >
                {showToken ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
            <button
              type="button"
              disabled={testing}
              onClick={handleTest}
              className="inline-flex items-center gap-1.5 rounded-xl bg-blue-700 px-5 py-2.5 text-xs font-bold text-white hover:bg-blue-800 disabled:opacity-60 dark:bg-sky-500 dark:text-slate-950"
            >
              {testing ? <Loader2 className="h-4 w-4 animate-spin" /> : <ShieldCheck className="h-4 w-4" />}
              ทดสอบการเชื่อมต่อ
            </button>
          </div>
          <p className="mt-1.5 text-[11px] text-slate-500 dark:text-slate-400">
            Token จะถูกเก็บเฉพาะใน LocalStorage ของเบราว์เซอร์เครื่องคุณเท่านั้น ไม่มีการส่งไปยังเซิร์ฟเวอร์ภายนอกอื่นใดนอกจาก api.github.com
          </p>
        </div>

        {connResult && (
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4 dark:border-emerald-800/60 dark:bg-emerald-950/30">
            <div className="flex items-center gap-3">
              <img
                src={connResult.user.avatar_url}
                alt={connResult.user.login}
                className="h-10 w-10 rounded-full ring-2 ring-emerald-400"
              />
              <div className="text-xs">
                <div className="font-extrabold text-emerald-900 dark:text-emerald-200">
                  เชื่อมต่อสำเร็จ: {connResult.repo.full_name} ({githubConfig.branch})
                </div>
                <div className="text-emerald-700 dark:text-emerald-300">
                  ผู้ใช้ @{connResult.user.login} · สิทธิ์เขียน: {connResult.canPush ? 'พร้อมเผยแพร่' : 'อ่านอย่างเดียว'}
                </div>
              </div>
            </div>
            <button
              type="button"
              disabled={pulling}
              onClick={handlePull}
              className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-300 bg-white px-3.5 py-2 text-xs font-bold text-emerald-800 hover:bg-emerald-50 dark:bg-emerald-950 dark:text-emerald-200"
            >
              {pulling ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <CloudDownload className="h-3.5 w-3.5" />}
              ดึงข้อมูลล่าสุดจาก Repo
            </button>
          </div>
        )}
      </div>

      {/* PUBLISH QUEUE */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="space-y-4 rounded-3xl border border-sky-200/80 bg-white p-6 shadow-xs dark:border-sky-900/70 dark:bg-[#0D1E3B] lg:col-span-7">
          <h2 className="text-base font-extrabold text-slate-900 dark:text-white">
            2. คิวรอเผยแพร่ &amp; Commit ขึ้น GitHub
          </h2>

          <div className="flex flex-wrap gap-2">
            {dirtySections.length === 0 && pendingUploads.length === 0 ? (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300">
                <CheckCircle2 className="h-3.5 w-3.5" />
                ไม่มีการแก้ไขค้างอยู่ (พร้อมเผยแพร่ได้ทุกเมื่อ)
              </span>
            ) : (
              dirtySections.map((s) => (
                <span
                  key={s}
                  className="rounded-full bg-amber-100 px-3 py-1 font-mono text-xs font-bold text-amber-800 dark:bg-amber-500/20 dark:text-amber-300"
                >
                  แก้ไขหมวด: {s}
                </span>
              ))
            )}
          </div>

          {pendingUploads.length > 0 && (
            <div className="space-y-2 rounded-2xl border border-sky-100 bg-sky-50/50 p-4 dark:border-sky-900/60 dark:bg-[#09162E]">
              <div className="text-xs font-extrabold text-blue-800 dark:text-sky-300">
                ไฟล์สื่อ / มอดที่รออัพโหลดเข้า Repository ({pendingUploads.length} ไฟล์)
              </div>
              {pendingUploads.map((f) => (
                <div
                  key={f.id}
                  className="flex items-center justify-between gap-2 rounded-xl bg-white px-3 py-2 text-xs dark:bg-[#0D1E3B]"
                >
                  <div className="min-w-0">
                    <div className="truncate font-mono font-bold">{f.path}</div>
                    <div className="text-[11px] text-slate-400">{formatBytes(f.sizeBytes)}</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => removePendingUpload(f.id)}
                    className="rounded p-1 text-rose-500 hover:bg-rose-50"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}

          <div>
            <label className="mb-1 block text-xs font-bold">ข้อความ Commit (Commit Message)</label>
            <input
              type="text"
              value={commitMessage}
              onChange={(e) => setCommitMessage(e.target.value)}
              className="w-full rounded-xl border border-sky-200 bg-sky-50/40 px-3.5 py-2.5 text-sm dark:border-sky-800 dark:bg-[#08152C]"
            />
          </div>

          <button
            type="button"
            disabled={publishing}
            onClick={handlePublish}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-sky-500 via-blue-600 to-blue-700 py-3.5 text-sm font-extrabold text-white shadow-lg shadow-sky-500/25 transition hover:from-sky-600 hover:to-blue-800 disabled:opacity-60"
          >
            {publishing ? <Loader2 className="h-4 w-4 animate-spin" /> : <CloudUpload className="h-4 w-4" />}
            {publishing ? 'กำลัง Commit ไฟล์ขึ้น GitHub...' : 'เผยแพร่ข้อมูลทั้งหมดขึ้น GitHub (1 Atomic Commit)'}
          </button>

          {lastCommitUrl && (
            <a
              href={lastCommitUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-blue-700 hover:underline dark:text-sky-300"
            >
              เปิดดู Commit ล่าสุดบน GitHub
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          )}
        </div>

        {/* OFFLINE / MANUAL JSON EXPORT & IMPORT */}
        <div className="space-y-4 rounded-3xl border border-sky-200/80 bg-white p-6 shadow-xs dark:border-sky-900/70 dark:bg-[#0D1E3B] lg:col-span-5">
          <h2 className="flex items-center gap-2 text-base font-extrabold text-slate-900 dark:text-white">
            <FileJson className="h-5 w-5 text-sky-500" />
            3. ส่งออก / นำเข้าไฟล์ JSON (Manual GitHub)
          </h2>
          <p className="text-xs leading-relaxed text-slate-500 dark:text-slate-400">
            หากยังไม่ได้เชื่อมต่อ PAT สามารถดาวน์โหลดไฟล์ <code className="font-mono">database.json</code> แล้วนำไปวางในโฟลเดอร์{' '}
            <code className="font-mono">public/data/</code> บน GitHub Repository ของคุณได้ทันที
          </p>

          <div className="space-y-2.5">
            <button
              type="button"
              onClick={() => {
                triggerJsonDownload('database.json', db);
                notify('ดาวน์โหลด database.json แล้ว (วางที่ public/data/database.json)');
              }}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-sky-100 py-2.5 text-xs font-bold text-blue-800 hover:bg-sky-200 dark:bg-sky-900/70 dark:text-sky-200"
            >
              <Download className="h-4 w-4" />
              ดาวน์โหลด public/data/database.json
            </button>

            <button
              type="button"
              onClick={() => importRef.current?.click()}
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-sky-200 py-2.5 text-xs font-bold text-slate-700 hover:bg-sky-50 dark:border-sky-800 dark:text-slate-200"
            >
              <Upload className="h-4 w-4 text-sky-500" />
              นำเข้าไฟล์สำรอง (.json)
            </button>
            <input
              ref={importRef}
              type="file"
              accept="application/json,.json"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) handleImportJson(f);
                e.target.value = '';
              }}
            />
          </div>

          {commits.length > 0 && (
            <div className="border-t border-sky-100 pt-4 dark:border-sky-900/60">
              <div className="mb-2 flex items-center justify-between text-xs font-extrabold">
                <span className="flex items-center gap-1.5">
                  <GitCommit className="h-4 w-4 text-sky-500" /> ประวัติ Commit ล่าสุด
                </span>
                <button type="button" onClick={handleTest} className="text-sky-600 hover:underline">
                  <RefreshCw className="h-3.5 w-3.5" />
                </button>
              </div>
              <ul className="space-y-1.5">
                {commits.map((c) => (
                  <li key={c.sha} className="rounded-lg bg-sky-50/50 px-2.5 py-1.5 text-[11px] dark:bg-[#09162E]">
                    <a href={c.htmlUrl} target="_blank" rel="noopener noreferrer" className="font-bold text-blue-700 hover:underline dark:text-sky-300">
                      {c.sha}
                    </a>{' '}
                    <span className="text-slate-700 dark:text-slate-300">{c.message}</span>
                    <div className="text-[10px] text-slate-400">
                      {c.authorName} · {formatDateTime(c.date, lang)}
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
