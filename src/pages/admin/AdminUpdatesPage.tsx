import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  AppWindow,
  ArrowUpCircle,
  CheckCircle2,
  ChevronDown,
  Edit3,
  History,
  ListChecks,
  Plus,
  Sparkles,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { ImageUploaderField } from '../../components/admin/ImageUploaderField';
import { MarkdownEditor } from '../../components/admin/MarkdownEditor';
import { useApp } from '../../context/AppContext';
import type {
  ChangelogEntry,
  ChangelogType,
  DownloadArtifact,
  DownloadPlatform,
  ProgramItem,
  ProgramVersion,
  ReleaseChannel,
} from '../../types/content';
import { compressImageFile, fileToBase64, hashFileSha256 } from '../../utils/crypto';
import { formatBytes, generateId, resolveAssetUrl, slugify } from '../../utils/format';

function createEmptyProgram(): ProgramItem {
  const now = new Date().toISOString();
  return {
    id: generateId('prog'),
    slug: '',
    name: '',
    tagline: '',
    category: '',
    author: '',
    license: 'MIT',
    websiteUrl: '',
    coverImage: '',
    screenshots: [],
    features: [''],
    systemRequirements: [],
    description: '',
    tags: [],
    versions: [],
    downloadsCount: 0,
    featured: false,
    status: 'published',
    createdAt: now,
    updatedAt: now,
  };
}

function createEmptyVersion(prevVersion?: string): ProgramVersion {
  let suggested = '1.0.0';
  if (prevVersion) {
    const parts = prevVersion.replace(/^v/i, '').split('.').map((n) => parseInt(n, 10));
    if (parts.length >= 2 && !Number.isNaN(parts[0]) && !Number.isNaN(parts[1])) {
      suggested = `${parts[0]}.${parts[1] + 1}.0`;
    }
  }
  return {
    id: generateId('pver'),
    version: suggested,
    channel: 'stable',
    title: '',
    summary: '',
    releaseDate: new Date().toISOString().slice(0, 10),
    changelog: [{ id: generateId('cl'), type: 'added', text: '' }],
    downloads: [
      {
        id: generateId('dl'),
        platform: 'Windows',
        label: 'Windows (64-bit)',
        fileName: '',
        fileSizeBytes: 0,
        sha256: '',
        url: '',
      },
    ],
    notes: '',
    releaseUrl: '',
    isLatest: true,
  };
}

export const AdminUpdatesPage: React.FC = () => {
  const {
    db,
    upsertProgram,
    deleteProgram,
    publishProgramUpdate,
    addPendingUpload,
    notify,
  } = useApp();

  const [searchParams, setSearchParams] = useSearchParams();
  const [editingProgram, setEditingProgram] = useState<ProgramItem | null>(null);
  const [sysReqText, setSysReqText] = useState('');
  const [tagsText, setTagsText] = useState('');

  // Version Update Modal state
  const [updatingProgram, setUpdatingProgram] = useState<ProgramItem | null>(null);
  const [editingVersion, setEditingVersion] = useState<ProgramVersion | null>(null);
  const [expandedProgId, setExpandedProgId] = useState<string | null>(null);

  const programs = db.programs || [];

  useEffect(() => {
    if (searchParams.get('new') === '1') {
      openProgramEditor(createEmptyProgram());
      setSearchParams({});
    }
  }, [searchParams, setSearchParams]);

  const openProgramEditor = (prog: ProgramItem) => {
    const clone = JSON.parse(JSON.stringify(prog)) as ProgramItem;
    if (clone.features.length === 0) clone.features = [''];
    setEditingProgram(clone);
    setSysReqText(clone.systemRequirements.join('\n'));
    setTagsText(clone.tags.join(', '));
  };

  const openVersionPublisher = (prog: ProgramItem, existingVersion?: ProgramVersion) => {
    const latest = prog.versions.find((v) => v.isLatest) || prog.versions[0];
    setUpdatingProgram(prog);
    setEditingVersion(
      existingVersion
        ? (JSON.parse(JSON.stringify(existingVersion)) as ProgramVersion)
        : createEmptyVersion(latest?.version)
    );
  };

  const handleSaveProgram = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProgram) return;
    if (!editingProgram.name.trim()) {
      notify('กรุณากรอกชื่อโปรแกรม', 'error');
      return;
    }
    const finalProg: ProgramItem = {
      ...editingProgram,
      slug: editingProgram.slug.trim() || slugify(editingProgram.name),
      features: editingProgram.features.map((f) => f.trim()).filter(Boolean),
      systemRequirements: sysReqText
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean),
      tags: tagsText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      updatedAt: new Date().toISOString(),
    };
    upsertProgram(finalProg);
    setEditingProgram(null);
  };

  const handleSaveVersion = (e: React.FormEvent) => {
    e.preventDefault();
    if (!updatingProgram || !editingVersion) return;
    if (!editingVersion.version.trim()) {
      notify('กรุณาระบุเลขเวอร์ชัน เช่น 1.0.0', 'error');
      return;
    }
    const cleanedVersion: ProgramVersion = {
      ...editingVersion,
      version: editingVersion.version.trim().replace(/^v/i, ''),
      changelog: editingVersion.changelog.filter((c) => c.text.trim().length > 0),
      downloads: editingVersion.downloads.filter((d) => d.url.trim() || d.fileName.trim() || d.label.trim()),
    };
    publishProgramUpdate(updatingProgram.id, cleanedVersion);
    setUpdatingProgram(null);
    setEditingVersion(null);
  };

  const handleDeleteVersion = (prog: ProgramItem, versionId: string) => {
    if (!window.confirm('ยืนยันลบประวัติเวอร์ชันนี้?')) return;
    const remaining = prog.versions.filter((v) => v.id !== versionId);
    if (remaining.length > 0 && !remaining.some((v) => v.isLatest)) {
      remaining[0] = { ...remaining[0], isLatest: true };
    }
    upsertProgram({ ...prog, versions: remaining, updatedAt: new Date().toISOString() });
  };

  const handleAddScreenshot = async (file: File) => {
    if (!editingProgram || !file.type.startsWith('image/')) return;
    try {
      const compressed = await compressImageFile(file);
      const ext = compressed.mimeType.includes('png') ? 'png' : compressed.mimeType.includes('webp') ? 'webp' : 'jpg';
      const fileName = `prog-shot-${Date.now().toString(36)}.${ext}`;
      const uploadRoot = (db.settings.githubUploadPath || 'public/uploads').replace(/^\/|\/$/g, '');
      addPendingUpload({
        path: `${uploadRoot}/programs/${fileName}`,
        fileName,
        base64Content: compressed.base64,
        mimeType: compressed.mimeType,
        sizeBytes: compressed.sizeBytes,
        previewDataUrl: compressed.dataUrl,
        publicRelativeUrl: `./uploads/programs/${fileName}`,
      });
      setEditingProgram({
        ...editingProgram,
        screenshots: [...editingProgram.screenshots, compressed.dataUrl],
      });
      notify('เพิ่มภาพตัวอย่างโปรแกรมแล้ว');
    } catch {
      notify('ไม่สามารถเพิ่มภาพตัวอย่างได้', 'error');
    }
  };

  const handleArtifactFile = async (file: File, idx: number) => {
    if (!editingVersion) return;
    const sha = await hashFileSha256(file);
    const next = [...editingVersion.downloads];
    let url = next[idx].url;

    if (file.size <= 15 * 1024 * 1024) {
      const base64 = await fileToBase64(file);
      const uploadRoot = (db.settings.githubUploadPath || 'public/uploads').replace(/^\/|\/$/g, '');
      const cleanName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
      addPendingUpload({
        path: `${uploadRoot}/programs/${cleanName}`,
        fileName: cleanName,
        base64Content: base64,
        mimeType: file.type || 'application/octet-stream',
        sizeBytes: file.size,
      });
      url = `./uploads/programs/${cleanName}`;
      notify(`เตรียมไฟล์ ${cleanName} (${formatBytes(file.size)}) พร้อม SHA-256 แล้ว`);
    } else {
      notify(
        `คำนวณขนาด (${formatBytes(file.size)}) และ SHA-256 แล้ว — ไฟล์ใหญ่กว่า 15MB ให้วางลิงก์ดาวน์โหลดภายนอก`,
        'info'
      );
    }

    next[idx] = {
      ...next[idx],
      fileName: file.name,
      fileSizeBytes: file.size,
      sha256: sha,
      url,
    };
    setEditingVersion({ ...editingVersion, downloads: next });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-extrabold text-slate-900 dark:text-white">
            <AppWindow className="h-6 w-6 text-sky-500" />
            จัดการโปรแกรม &amp; อัพเดทเวอร์ชัน ({programs.length})
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            สร้างหน้าแสดงคุณสมบัติของโปรแกรมแต่ละตัว และกดปล่อยอัพเดทเวอร์ชันใหม่เพื่อแทนที่รุ่นเก่าพร้อมบันทึก Changelog อัตโนมัติ
          </p>
        </div>
        <button
          type="button"
          onClick={() => openProgramEditor(createEmptyProgram())}
          className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-sky-500 to-blue-700 px-5 py-2.5 text-xs font-bold text-white shadow-md shadow-sky-500/20 hover:from-sky-600 hover:to-blue-800"
        >
          <Plus className="h-4 w-4" />
          เพิ่มโปรแกรมใหม่
        </button>
      </div>

      {/* Programs List */}
      <div className="space-y-4">
        {programs.length === 0 && (
          <div className="rounded-2xl border border-dashed border-sky-200 bg-white py-14 text-center text-xs text-slate-500 dark:border-sky-800 dark:bg-[#0D1E3B] dark:text-slate-400">
            ยังไม่มีโปรแกรมในระบบ — กดปุ่ม &ldquo;เพิ่มโปรแกรมใหม่&rdquo; ด้านบนเพื่อสร้างหน้าโปรแกรมแรกของคุณ
          </div>
        )}

        {programs.map((prog) => {
          const latest = prog.versions.find((v) => v.isLatest) || prog.versions[0];
          const isExpanded = expandedProgId === prog.id;

          return (
            <div
              key={prog.id}
              className="overflow-hidden rounded-2xl border border-sky-100 bg-white shadow-xs dark:border-sky-900/70 dark:bg-[#0D1E3B]"
            >
              <div className="flex flex-col justify-between gap-4 p-5 lg:flex-row lg:items-center">
                <div className="flex items-start gap-4 min-w-0">
                  {prog.coverImage ? (
                    <img
                      src={resolveAssetUrl(prog.coverImage)}
                      alt={prog.name}
                      className="h-16 w-24 shrink-0 rounded-xl object-cover border border-sky-100 dark:border-sky-800"
                    />
                  ) : (
                    <div className="flex h-16 w-24 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-sky-500 to-blue-700 text-white">
                      <AppWindow className="h-7 w-7" />
                    </div>
                  )}

                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-base font-extrabold text-slate-900 dark:text-white">{prog.name}</h2>
                      {latest ? (
                        <span className="rounded-md bg-blue-700 px-2 py-0.5 font-mono text-[11px] font-bold text-white">
                          ล่าสุด v{latest.version} ({latest.channel})
                        </span>
                      ) : (
                        <span className="rounded-md bg-amber-100 px-2 py-0.5 text-[11px] font-bold text-amber-800 dark:bg-amber-900/50 dark:text-amber-200">
                          ยังไม่มีเวอร์ชัน
                        </span>
                      )}
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                          prog.status === 'published'
                            ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300'
                            : 'bg-slate-100 text-slate-500'
                        }`}
                      >
                        {prog.status === 'published' ? 'เผยแพร่แล้ว' : 'ฉบับร่าง'}
                      </span>
                    </div>
                    {prog.tagline && (
                      <p className="line-clamp-1 text-xs text-slate-500 dark:text-slate-400">{prog.tagline}</p>
                    )}
                    <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-500 dark:text-slate-400">
                      <span>คุณสมบัติเด่น {prog.features.length} ข้อ</span>
                      <span>·</span>
                      <span>ประวัติเวอร์ชัน {prog.versions.length} รุ่น</span>
                      <span>·</span>
                      <span className="font-mono">/programs/{prog.slug}</span>
                    </div>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => openVersionPublisher(prog)}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-sky-500 to-blue-700 px-4 py-2 text-xs font-bold text-white shadow-sm hover:from-sky-600 hover:to-blue-800"
                  >
                    <ArrowUpCircle className="h-4 w-4" />
                    ปล่อยอัพเดทเวอร์ชันใหม่
                  </button>
                  <button
                    type="button"
                    onClick={() => openProgramEditor(prog)}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-sky-200 bg-white px-3.5 py-2 text-xs font-bold text-blue-700 hover:bg-sky-50 dark:border-sky-800 dark:bg-[#08152C] dark:text-sky-300"
                  >
                    <Edit3 className="h-3.5 w-3.5" />
                    แก้ไขโปรแกรม
                  </button>
                  <button
                    type="button"
                    onClick={() => upsertProgram({ ...prog, featured: !prog.featured })}
                    title="สลับปักหมุดแนะนำ"
                    className={`rounded-xl border p-2 ${
                      prog.featured
                        ? 'border-sky-400 bg-sky-100 text-sky-600 dark:bg-sky-900/60 dark:text-sky-300'
                        : 'border-sky-200 text-slate-400 hover:bg-sky-50 dark:border-sky-800'
                    }`}
                  >
                    <Sparkles className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setExpandedProgId(isExpanded ? null : prog.id)}
                    className="inline-flex items-center gap-1 rounded-xl border border-sky-200 px-3 py-2 text-xs font-bold text-slate-600 hover:bg-sky-50 dark:border-sky-800 dark:text-slate-300"
                  >
                    <History className="h-3.5 w-3.5 text-sky-500" />
                    รุ่นทั้งหมด ({prog.versions.length})
                    <ChevronDown className={`h-3.5 w-3.5 transition-transform ${isExpanded ? 'rotate-180' : ''}`} />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (window.confirm(`ยืนยันลบโปรแกรม "${prog.name}" และประวัติเวอร์ชันทั้งหมด?`)) {
                        deleteProgram(prog.id);
                      }
                    }}
                    className="rounded-xl border border-rose-200 p-2 text-rose-500 hover:bg-rose-50 dark:border-rose-900"
                    title="ลบโปรแกรม"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {/* Collapsible Version History */}
              {isExpanded && (
                <div className="space-y-2 border-t border-sky-100 bg-sky-50/40 p-4 dark:border-sky-900/60 dark:bg-[#09162E]">
                  <div className="text-[11px] font-extrabold uppercase tracking-wider text-sky-600 dark:text-sky-400">
                    ประวัติเวอร์ชัน &amp; Changelog ของ {prog.name}
                  </div>
                  {prog.versions.length === 0 ? (
                    <p className="text-xs text-slate-500">ยังไม่มีเวอร์ชัน — กด &ldquo;ปล่อยอัพเดทเวอร์ชันใหม่&rdquo; เพื่อเพิ่มรุ่นแรก</p>
                  ) : (
                    prog.versions.map((ver) => (
                      <div
                        key={ver.id}
                        className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-sky-100 bg-white px-4 py-3 text-xs dark:border-sky-900/60 dark:bg-[#0D1E3B]"
                      >
                        <div className="space-y-0.5">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-mono font-extrabold text-slate-900 dark:text-white">
                              v{ver.version}
                            </span>
                            {ver.isLatest && (
                              <span className="rounded-full bg-sky-500 px-2 py-0.5 text-[10px] font-bold text-white">
                                รุ่นล่าสุดที่แสดงบนเว็บ
                              </span>
                            )}
                            <span className="rounded bg-slate-100 px-2 py-0.5 text-[10px] font-bold uppercase text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                              {ver.channel}
                            </span>
                            <span className="text-slate-400">{ver.releaseDate}</span>
                          </div>
                          <div className="text-slate-600 dark:text-slate-300">
                            {ver.title || ver.summary || 'ไม่มีคำอธิบาย'} · Changelog {ver.changelog.length} ข้อ · ไฟล์ {ver.downloads.length} รายการ
                          </div>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => openVersionPublisher(prog, ver)}
                            className="rounded-lg border border-sky-200 px-2.5 py-1.5 text-[11px] font-bold text-blue-700 hover:bg-sky-50 dark:border-sky-800 dark:text-sky-300"
                          >
                            แก้ไขรุ่นนี้
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteVersion(prog, ver.id)}
                            className="rounded-lg p-1.5 text-rose-500 hover:bg-rose-50"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* MODAL 1: PROGRAM PROFILE & FEATURES EDITOR */}
      {editingProgram && (
        <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-slate-950/60 p-4 py-8 backdrop-blur-sm">
          <form
            onSubmit={handleSaveProgram}
            className="w-full max-w-4xl overflow-hidden rounded-3xl border border-sky-200 bg-white shadow-2xl dark:border-sky-800 dark:bg-[#0D1E3B]"
          >
            <div className="flex items-center justify-between border-b border-sky-100 bg-sky-50/70 px-6 py-4 dark:border-sky-900/70 dark:bg-[#09162E]">
              <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
                {programs.some((p) => p.id === editingProgram.id)
                  ? `แก้ไขข้อมูลโปรแกรม: ${editingProgram.name}`
                  : 'เพิ่มโปรแกรมใหม่เข้าสู่เว็บไซต์'}
              </h2>
              <button type="button" onClick={() => setEditingProgram(null)} className="rounded-lg p-1.5 text-slate-400">
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-5 p-6">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-bold">ชื่อโปรแกรม *</label>
                  <input
                    type="text"
                    required
                    value={editingProgram.name}
                    onChange={(e) =>
                      setEditingProgram({
                        ...editingProgram,
                        name: e.target.value,
                        slug: editingProgram.slug || slugify(e.target.value),
                      })
                    }
                    placeholder="เช่น AstraModLoader"
                    className="w-full rounded-xl border border-sky-200 bg-sky-50/40 px-3.5 py-2.5 text-sm dark:border-sky-800 dark:bg-[#08152C]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold">URL Slug</label>
                  <input
                    type="text"
                    value={editingProgram.slug}
                    onChange={(e) => setEditingProgram({ ...editingProgram, slug: slugify(e.target.value) })}
                    placeholder="astramodloader"
                    className="w-full rounded-xl border border-sky-200 bg-sky-50/40 px-3.5 py-2.5 font-mono text-sm dark:border-sky-800 dark:bg-[#08152C]"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold">คำโปรยสั้น (Tagline)</label>
                <input
                  type="text"
                  value={editingProgram.tagline}
                  onChange={(e) => setEditingProgram({ ...editingProgram, tagline: e.target.value })}
                  placeholder="สรุปหน้าที่หลักของโปรแกรมใน 1 ประโยค..."
                  className="w-full rounded-xl border border-sky-200 bg-sky-50/40 px-3.5 py-2.5 text-sm dark:border-sky-800 dark:bg-[#08152C]"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
                <div>
                  <label className="mb-1 block text-xs font-bold">หมวดหมู่</label>
                  <input
                    type="text"
                    value={editingProgram.category}
                    onChange={(e) => setEditingProgram({ ...editingProgram, category: e.target.value })}
                    placeholder="เช่น Mod Manager / เครื่องมือ"
                    className="w-full rounded-xl border border-sky-200 bg-sky-50/40 px-3 py-2 text-xs dark:border-sky-800 dark:bg-[#08152C]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold">ผู้พัฒนา</label>
                  <input
                    type="text"
                    value={editingProgram.author}
                    onChange={(e) => setEditingProgram({ ...editingProgram, author: e.target.value })}
                    placeholder="ชื่อผู้พัฒนา"
                    className="w-full rounded-xl border border-sky-200 bg-sky-50/40 px-3 py-2 text-xs dark:border-sky-800 dark:bg-[#08152C]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold">License</label>
                  <input
                    type="text"
                    value={editingProgram.license}
                    onChange={(e) => setEditingProgram({ ...editingProgram, license: e.target.value })}
                    className="w-full rounded-xl border border-sky-200 bg-sky-50/40 px-3 py-2 font-mono text-xs dark:border-sky-800 dark:bg-[#08152C]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold">สถานะ</label>
                  <select
                    value={editingProgram.status}
                    onChange={(e) =>
                      setEditingProgram({ ...editingProgram, status: e.target.value as 'published' | 'draft' })
                    }
                    className="w-full rounded-xl border border-sky-200 bg-sky-50/40 px-3 py-2 text-xs dark:border-sky-800 dark:bg-[#08152C]"
                  >
                    <option value="published">เผยแพร่แล้ว</option>
                    <option value="draft">ฉบับร่าง</option>
                  </select>
                </div>
              </div>

              {/* FEATURES BUILDER */}
              <div className="space-y-2.5 rounded-2xl border border-sky-200 bg-sky-50/40 p-4 dark:border-sky-800 dark:bg-[#09162E]">
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-1.5 text-xs font-extrabold text-blue-800 dark:text-sky-300">
                    <ListChecks className="h-4 w-4" />
                    คุณสมบัติเด่นของโปรแกรม (ผู้ชมจะเห็นชัดเจนในหน้าโปรแกรม)
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setEditingProgram({
                        ...editingProgram,
                        features: [...editingProgram.features, ''],
                      })
                    }
                    className="inline-flex items-center gap-1 rounded-lg bg-sky-500 px-2.5 py-1 text-[11px] font-bold text-white"
                  >
                    <Plus className="h-3 w-3" /> เพิ่มคุณสมบัติ
                  </button>
                </div>
                {editingProgram.features.map((feat, idx) => (
                  <div key={idx} className="flex gap-2">
                    <input
                      type="text"
                      value={feat}
                      onChange={(e) => {
                        const next = [...editingProgram.features];
                        next[idx] = e.target.value;
                        setEditingProgram({ ...editingProgram, features: next });
                      }}
                      placeholder={`คุณสมบัติข้อที่ ${idx + 1} เช่น ติดตั้งและเปิด-ปิดมอดได้ในคลิกเดียว`}
                      className="flex-1 rounded-lg border border-sky-200 bg-white px-3 py-2 text-xs dark:border-sky-800 dark:bg-[#0D1E3B]"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setEditingProgram({
                          ...editingProgram,
                          features: editingProgram.features.filter((_, i) => i !== idx),
                        })
                      }
                      className="rounded-lg p-1.5 text-rose-500 hover:bg-rose-50"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>

              <ImageUploaderField
                label="รูปหน้าปก / โลโก้โปรแกรม"
                value={editingProgram.coverImage}
                onChange={(url) => setEditingProgram({ ...editingProgram, coverImage: url })}
                folder="programs"
              />

              {/* Screenshots Uploader */}
              <div className="space-y-2 rounded-2xl border border-sky-200/80 bg-sky-50/30 p-4 dark:border-sky-800/80 dark:bg-[#09162E]">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-extrabold text-blue-800 dark:text-sky-300">
                    ภาพตัวอย่างหน้าจอโปรแกรม ({editingProgram.screenshots.length})
                  </span>
                  <label className="inline-flex cursor-pointer items-center gap-1 rounded-lg bg-sky-500 px-3 py-1.5 text-[11px] font-bold text-white hover:bg-sky-600">
                    <Plus className="h-3.5 w-3.5" />
                    เพิ่มภาพตัวอย่าง
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) handleAddScreenshot(f);
                        e.target.value = '';
                      }}
                    />
                  </label>
                </div>
                {editingProgram.screenshots.length > 0 && (
                  <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                    {editingProgram.screenshots.map((shot, si) => (
                      <div key={si} className="relative aspect-video overflow-hidden rounded-xl border border-sky-200 dark:border-sky-800">
                        <img src={resolveAssetUrl(shot)} alt="" className="h-full w-full object-cover" />
                        <button
                          type="button"
                          onClick={() =>
                            setEditingProgram({
                              ...editingProgram,
                              screenshots: editingProgram.screenshots.filter((_, idx) => idx !== si),
                            })
                          }
                          className="absolute right-1 top-1 rounded-full bg-slate-950/75 p-1 text-white hover:bg-rose-600"
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-bold">ความต้องการของระบบ (1 บรรทัดต่อ 1 ข้อ)</label>
                  <textarea
                    rows={3}
                    value={sysReqText}
                    onChange={(e) => setSysReqText(e.target.value)}
                    placeholder="Windows 10/11 (64-bit)&#10;พื้นที่ว่างอย่างน้อย 100 MB"
                    className="w-full rounded-xl border border-sky-200 bg-sky-50/40 px-3 py-2 text-xs dark:border-sky-800 dark:bg-[#08152C]"
                  />
                </div>
                <div className="space-y-3">
                  <div>
                    <label className="mb-1 block text-xs font-bold">แท็ก (คั่นด้วย ,)</label>
                    <input
                      type="text"
                      value={tagsText}
                      onChange={(e) => setTagsText(e.target.value)}
                      placeholder="ModLoader, Utility, Windows"
                      className="w-full rounded-xl border border-sky-200 bg-sky-50/40 px-3 py-2 text-xs dark:border-sky-800 dark:bg-[#08152C]"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-bold">ลิงก์แหล่งข้อมูลเพิ่มเติม (ไม่บังคับ)</label>
                    <input
                      type="url"
                      value={editingProgram.websiteUrl || ''}
                      onChange={(e) => setEditingProgram({ ...editingProgram, websiteUrl: e.target.value })}
                      placeholder="https://..."
                      className="w-full rounded-xl border border-sky-200 bg-sky-50/40 px-3 py-2 text-xs dark:border-sky-800 dark:bg-[#08152C]"
                    />
                  </div>
                  <label className="inline-flex items-center gap-2 text-xs font-bold">
                    <input
                      type="checkbox"
                      checked={editingProgram.featured}
                      onChange={(e) => setEditingProgram({ ...editingProgram, featured: e.target.checked })}
                      className="h-4 w-4 accent-sky-500"
                    />
                    ปักหมุดเป็นโปรแกรมแนะนำ
                  </label>
                </div>
              </div>

              <MarkdownEditor
                label="คู่มือการใช้งาน / รายละเอียดเต็มรูปแบบ (Markdown)"
                value={editingProgram.description}
                onChange={(val) => setEditingProgram({ ...editingProgram, description: val })}
              />
            </div>

            <div className="flex justify-end gap-3 border-t border-sky-100 bg-sky-50/60 px-6 py-4 dark:border-sky-900/70 dark:bg-[#09162E]">
              <button
                type="button"
                onClick={() => setEditingProgram(null)}
                className="rounded-xl border border-sky-200 px-4 py-2 text-xs font-bold text-slate-600 dark:border-sky-800 dark:text-slate-300"
              >
                ยกเลิก
              </button>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-sky-500 to-blue-700 px-6 py-2 text-xs font-bold text-white shadow-md"
              >
                <CheckCircle2 className="h-4 w-4" />
                บันทึกข้อมูลโปรแกรม
              </button>
            </div>
          </form>
        </div>
      )}

      {/* MODAL 2: PUBLISH NEW VERSION UPDATE (REPLACES OLD VERSION + CHANGELOG) */}
      {updatingProgram && editingVersion && (
        <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-slate-950/60 p-4 py-8 backdrop-blur-sm">
          <form
            onSubmit={handleSaveVersion}
            className="w-full max-w-4xl overflow-hidden rounded-3xl border border-sky-200 bg-white shadow-2xl dark:border-sky-800 dark:bg-[#0D1E3B]"
          >
            <div className="flex items-center justify-between border-b border-sky-100 bg-gradient-to-r from-sky-500 to-blue-700 px-6 py-4 text-white">
              <div>
                <h2 className="text-base font-extrabold">
                  ปล่อยอัพเดทเวอร์ชันใหม่: {updatingProgram.name}
                </h2>
                <p className="text-[11px] text-sky-100">
                  เมื่อตั้งเป็นรุ่นล่าสุด เวอร์ชันนี้จะแทนที่เวอร์ชันเก่าบนหน้าโปรแกรมทันที และย้ายรุ่นเก่าลงไปเก็บในประวัติ Changelog อัตโนมัติ
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setUpdatingProgram(null);
                  setEditingVersion(null);
                }}
                className="rounded-lg p-1.5 text-white/80 hover:bg-white/15 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-5 p-6">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div>
                  <label className="mb-1 block text-xs font-bold">เลขเวอร์ชัน *</label>
                  <input
                    type="text"
                    required
                    value={editingVersion.version}
                    onChange={(e) => setEditingVersion({ ...editingVersion, version: e.target.value })}
                    placeholder="เช่น 1.0.0 หรือ 2.1.0"
                    className="w-full rounded-xl border border-sky-200 bg-sky-50/40 px-3 py-2 font-mono text-sm dark:border-sky-800 dark:bg-[#08152C]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold">ช่องทางรุ่น</label>
                  <select
                    value={editingVersion.channel}
                    onChange={(e) =>
                      setEditingVersion({ ...editingVersion, channel: e.target.value as ReleaseChannel })
                    }
                    className="w-full rounded-xl border border-sky-200 bg-sky-50/40 px-3 py-2 text-xs dark:border-sky-800 dark:bg-[#08152C]"
                  >
                    <option value="stable">Stable (รุ่นตัวเต็ม)</option>
                    <option value="beta">Beta (รุ่นทดสอบ)</option>
                    <option value="hotfix">Hotfix (แก้ไขด่วน)</option>
                    <option value="alpha">Alpha (รุ่นเริ่มต้น)</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold">วันที่ปล่อยอัพเดท</label>
                  <input
                    type="date"
                    value={editingVersion.releaseDate}
                    onChange={(e) => setEditingVersion({ ...editingVersion, releaseDate: e.target.value })}
                    className="w-full rounded-xl border border-sky-200 bg-sky-50/40 px-3 py-2 text-sm dark:border-sky-800 dark:bg-[#08152C]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-bold">หัวข้อรุ่นนี้ (ไม่บังคับ)</label>
                  <input
                    type="text"
                    value={editingVersion.title}
                    onChange={(e) => setEditingVersion({ ...editingVersion, title: e.target.value })}
                    placeholder="เช่น อัพเดทใหญ่เพิ่มความเร็วการโหลด"
                    className="w-full rounded-xl border border-sky-200 bg-sky-50/40 px-3 py-2 text-sm dark:border-sky-800 dark:bg-[#08152C]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold">สรุปสั้นๆ ของการอัพเดท</label>
                  <input
                    type="text"
                    value={editingVersion.summary}
                    onChange={(e) => setEditingVersion({ ...editingVersion, summary: e.target.value })}
                    placeholder="สรุปสิ่งสำคัญในเวอร์ชันนี้ 1 ประโยค"
                    className="w-full rounded-xl border border-sky-200 bg-sky-50/40 px-3 py-2 text-sm dark:border-sky-800 dark:bg-[#08152C]"
                  />
                </div>
              </div>

              {/* CHANGELOG BUILDER */}
              <div className="space-y-2.5 rounded-2xl border border-sky-200 bg-sky-50/40 p-4 dark:border-sky-800 dark:bg-[#09162E]">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-extrabold text-blue-800 dark:text-sky-300">
                    Changelog — รายการการเปลี่ยนแปลงในเวอร์ชันนี้
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setEditingVersion({
                        ...editingVersion,
                        changelog: [...editingVersion.changelog, { id: generateId('cl'), type: 'added', text: '' }],
                      })
                    }
                    className="inline-flex items-center gap-1 rounded-lg bg-sky-500 px-2.5 py-1 text-[11px] font-bold text-white"
                  >
                    <Plus className="h-3 w-3" /> เพิ่มรายการ
                  </button>
                </div>
                {editingVersion.changelog.map((cl: ChangelogEntry, i: number) => (
                  <div key={cl.id} className="flex gap-2">
                    <select
                      value={cl.type}
                      onChange={(e) => {
                        const next = [...editingVersion.changelog];
                        next[i] = { ...cl, type: e.target.value as ChangelogType };
                        setEditingVersion({ ...editingVersion, changelog: next });
                      }}
                      className="rounded-lg border border-sky-200 bg-white px-2.5 py-1.5 text-xs font-bold dark:border-sky-800 dark:bg-[#0D1E3B]"
                    >
                      <option value="added">เพิ่มใหม่</option>
                      <option value="improved">ปรับปรุง</option>
                      <option value="fixed">แก้ไขบั๊ก</option>
                      <option value="security">ความปลอดภัย</option>
                      <option value="breaking">สำคัญ</option>
                    </select>
                    <input
                      type="text"
                      value={cl.text}
                      onChange={(e) => {
                        const next = [...editingVersion.changelog];
                        next[i] = { ...cl, text: e.target.value };
                        setEditingVersion({ ...editingVersion, changelog: next });
                      }}
                      placeholder="รายละเอียดการเปลี่ยนแปลง..."
                      className="flex-1 rounded-lg border border-sky-200 bg-white px-3 py-1.5 text-xs dark:border-sky-800 dark:bg-[#0D1E3B]"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setEditingVersion({
                          ...editingVersion,
                          changelog: editingVersion.changelog.filter((_, idx) => idx !== i),
                        })
                      }
                      className="rounded-lg p-1.5 text-rose-500 hover:bg-rose-50"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>

              {/* DOWNLOAD ARTIFACTS */}
              <div className="space-y-3 rounded-2xl border border-sky-200 bg-sky-50/40 p-4 dark:border-sky-800 dark:bg-[#09162E]">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-extrabold text-blue-800 dark:text-sky-300">
                    ไฟล์ดาวน์โหลดของเวอร์ชันนี้
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setEditingVersion({
                        ...editingVersion,
                        downloads: [
                          ...editingVersion.downloads,
                          {
                            id: generateId('dl'),
                            platform: 'Windows',
                            label: 'Windows',
                            fileName: '',
                            fileSizeBytes: 0,
                            sha256: '',
                            url: '',
                          },
                        ],
                      })
                    }
                    className="inline-flex items-center gap-1 rounded-lg bg-sky-500 px-2.5 py-1 text-[11px] font-bold text-white"
                  >
                    <Plus className="h-3 w-3" /> เพิ่มไฟล์/แพลตฟอร์ม
                  </button>
                </div>

                {editingVersion.downloads.map((dl: DownloadArtifact, idx: number) => (
                  <div
                    key={dl.id}
                    className="space-y-2 rounded-xl border border-sky-200/70 bg-white p-3 dark:border-sky-800 dark:bg-[#0D1E3B]"
                  >
                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-4">
                      <select
                        value={dl.platform}
                        onChange={(e) => {
                          const next = [...editingVersion.downloads];
                          next[idx] = { ...dl, platform: e.target.value as DownloadPlatform };
                          setEditingVersion({ ...editingVersion, downloads: next });
                        }}
                        className="rounded-lg border border-sky-200 px-2.5 py-1.5 text-xs font-bold dark:border-sky-800 dark:bg-[#08152C]"
                      >
                        {(['Windows', 'macOS', 'Linux', 'Android', 'Portable', 'Web', 'Source'] as const).map((p) => (
                          <option key={p} value={p}>{p}</option>
                        ))}
                      </select>
                      <input
                        type="text"
                        value={dl.label}
                        onChange={(e) => {
                          const next = [...editingVersion.downloads];
                          next[idx] = { ...dl, label: e.target.value };
                          setEditingVersion({ ...editingVersion, downloads: next });
                        }}
                        placeholder="ชื่อปุ่ม เช่น Windows Installer"
                        className="rounded-lg border border-sky-200 px-2.5 py-1.5 text-xs dark:border-sky-800 dark:bg-[#08152C]"
                      />
                      <input
                        type="text"
                        value={dl.fileName}
                        onChange={(e) => {
                          const next = [...editingVersion.downloads];
                          next[idx] = { ...dl, fileName: e.target.value };
                          setEditingVersion({ ...editingVersion, downloads: next });
                        }}
                        placeholder="ชื่อไฟล์ เช่น app-v1.0.exe"
                        className="rounded-lg border border-sky-200 px-2.5 py-1.5 font-mono text-xs dark:border-sky-800 dark:bg-[#08152C]"
                      />
                      <div className="flex items-center gap-1">
                        <label className="inline-flex flex-1 cursor-pointer items-center justify-center gap-1 rounded-lg bg-sky-100 px-2.5 py-1.5 text-[11px] font-bold text-blue-700 hover:bg-sky-200 dark:bg-sky-900/70 dark:text-sky-300">
                          <Upload className="h-3 w-3" />
                          อัพโหลด ({formatBytes(dl.fileSizeBytes)})
                          <input
                            type="file"
                            className="hidden"
                            onChange={(e) => {
                              const f = e.target.files?.[0];
                              if (f) handleArtifactFile(f, idx);
                              e.target.value = '';
                            }}
                          />
                        </label>
                        <button
                          type="button"
                          onClick={() =>
                            setEditingVersion({
                              ...editingVersion,
                              downloads: editingVersion.downloads.filter((_, i) => i !== idx),
                            })
                          }
                          className="rounded-lg p-1.5 text-rose-500"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                      <input
                        type="text"
                        value={dl.url}
                        onChange={(e) => {
                          const next = [...editingVersion.downloads];
                          next[idx] = { ...dl, url: e.target.value };
                          setEditingVersion({ ...editingVersion, downloads: next });
                        }}
                        placeholder="ลิงก์ดาวน์โหลดตรง (หรืออัพโหลดไฟล์ด้านบนไม่เกิน 15MB)"
                        className="rounded-lg border border-sky-200 px-2.5 py-1.5 text-xs dark:border-sky-800 dark:bg-[#08152C]"
                      />
                      <input
                        type="text"
                        value={dl.sha256}
                        onChange={(e) => {
                          const next = [...editingVersion.downloads];
                          next[idx] = { ...dl, sha256: e.target.value };
                          setEditingVersion({ ...editingVersion, downloads: next });
                        }}
                        placeholder="SHA-256 (ไม่บังคับ — คำนวณอัตโนมัติเมื่อเลือกไฟล์)"
                        className="rounded-lg border border-sky-200 px-2.5 py-1.5 font-mono text-[11px] dark:border-sky-800 dark:bg-[#08152C]"
                      />
                    </div>
                  </div>
                ))}
              </div>

              <label className="inline-flex items-center gap-2 text-xs font-bold">
                <input
                  type="checkbox"
                  checked={editingVersion.isLatest}
                  onChange={(e) => setEditingVersion({ ...editingVersion, isLatest: e.target.checked })}
                  className="h-4 w-4 accent-sky-500"
                />
                ตั้งเป็นเวอร์ชันล่าสุด (แทนที่รุ่นเก่าในหน้าหลักของโปรแกรม)
              </label>

              <MarkdownEditor
                label="หมายเหตุเฉพาะเวอร์ชันนี้ (ไม่บังคับ)"
                value={editingVersion.notes}
                onChange={(val) => setEditingVersion({ ...editingVersion, notes: val })}
                minHeight="min-h-[140px]"
              />
            </div>

            <div className="flex justify-end gap-3 border-t border-sky-100 bg-sky-50/60 px-6 py-4 dark:border-sky-900/70 dark:bg-[#09162E]">
              <button
                type="button"
                onClick={() => {
                  setUpdatingProgram(null);
                  setEditingVersion(null);
                }}
                className="rounded-xl border border-sky-200 px-4 py-2 text-xs font-bold text-slate-600 dark:border-sky-800 dark:text-slate-300"
              >
                ยกเลิก
              </button>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-sky-500 to-blue-700 px-6 py-2 text-xs font-bold text-white shadow-md"
              >
                <CheckCircle2 className="h-4 w-4" />
                บันทึกและปล่อยเวอร์ชันนี้
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
