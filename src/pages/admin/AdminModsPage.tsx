import React, { useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  CheckCircle2,
  Edit3,
  FileArchive,
  Loader2,
  Package,
  Plus,
  Search,
  Sparkles,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { ImageUploaderField } from '../../components/admin/ImageUploaderField';
import { MarkdownEditor } from '../../components/admin/MarkdownEditor';
import { useApp } from '../../context/AppContext';
import type { ModItem, ModVersion, PublishStatus } from '../../types/content';
import { fileToBase64, hashFileSha256 } from '../../utils/crypto';
import { formatBytes, formatNumber, generateId, resolveAssetUrl, slugify } from '../../utils/format';

function createEmptyMod(): ModItem {
  const now = new Date().toISOString();
  return {
    id: generateId('mod'),
    slug: '',
    title: '',
    tagline: '',
    description: '',
    category: '',
    tags: [],
    author: '',
    authorRole: '',
    license: 'MIT',
    compatibility: [],
    requirements: [],
    coverImage: '',
    screenshots: [],
    versions: [
      {
        id: generateId('ver'),
        version: '1.0.0',
        releaseDate: new Date().toISOString().slice(0, 10),
        changelog: '',
        fileName: '',
        fileSizeBytes: 0,
        sha256: '',
        downloadUrl: '',
        gameVersion: '',
        isLatest: true,
        downloads: 0,
      },
    ],
    downloads: 0,
    likes: 0,
    status: 'published',
    featured: false,
    repoUrl: '',
    createdAt: now,
    updatedAt: now,
  };
}

export const AdminModsPage: React.FC = () => {
  const { db, upsertMod, deleteMod, addPendingUpload, notify } = useApp();
  const [searchParams, setSearchParams] = useSearchParams();
  const [search, setSearch] = useState('');
  const [editing, setEditing] = useState<ModItem | null>(null);
  const [tagsInput, setTagsInput] = useState('');
  const [compatInput, setCompatInput] = useState('');
  const [reqInput, setReqInput] = useState('');
  const [hashingIndex, setHashingIndex] = useState<number | null>(null);
  const modFileInputRef = useRef<HTMLInputElement>(null);
  const [uploadTargetIdx, setUploadTargetIdx] = useState<number>(0);

  useEffect(() => {
    if (searchParams.get('new') === '1') {
      openEditor(createEmptyMod());
      setSearchParams({});
    }
  }, [searchParams, setSearchParams]);

  const openEditor = (mod: ModItem) => {
    setEditing(JSON.parse(JSON.stringify(mod)) as ModItem);
    setTagsInput(mod.tags.join(', '));
    setCompatInput(mod.compatibility.join(', '));
    setReqInput(mod.requirements.join('\n'));
  };

  const filteredMods = db.mods.filter((m) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return `${m.title} ${m.category} ${m.author} ${m.tags.join(' ')}`.toLowerCase().includes(q);
  });

  const handleModBinaryFile = async (file: File, versionIdx: number) => {
    if (!editing) return;
    setHashingIndex(versionIdx);
    try {
      const sha = await hashFileSha256(file);
      const nextVersions = [...editing.versions];
      const current = nextVersions[versionIdx];
      let downloadUrl = current.downloadUrl;
      let uploadedPath: string | undefined;

      // Queue small files (<= 4MB) directly for GitHub commit; larger files guide to GitHub Releases
      if (file.size <= 4 * 1024 * 1024) {
        const base64 = await fileToBase64(file);
        const uploadRoot = (db.settings.githubUploadPath || 'public/uploads').replace(/^\/|\/$/g, '');
        const cleanName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
        uploadedPath = `${uploadRoot}/mods/${cleanName}`;
        addPendingUpload({
          path: uploadedPath,
          fileName: cleanName,
          base64Content: base64,
          mimeType: file.type || 'application/octet-stream',
          sizeBytes: file.size,
        });
        downloadUrl = `./uploads/mods/${cleanName}`;
        notify(`คำนวณ SHA-256 และคิวไฟล์ ${cleanName} (${formatBytes(file.size)}) เพื่ออัพโหลดขึ้น GitHub แล้ว`);
      } else {
        notify(
          `คำนวณ SHA-256 และขนาดไฟล์ (${formatBytes(file.size)}) สำเร็จ! เนื่องจากไฟล์ใหญ่กว่า 4MB แนะนำให้อัพโหลดบน GitHub Releases แล้ววางลิงก์ดาวน์โหลด`,
          'info'
        );
      }

      nextVersions[versionIdx] = {
        ...current,
        fileName: file.name,
        fileSizeBytes: file.size,
        sha256: sha,
        downloadUrl,
        uploadedPath,
      };
      setEditing({ ...editing, versions: nextVersions });
    } catch {
      notify('ไม่สามารถอ่านไฟล์มอดได้', 'error');
    } finally {
      setHashingIndex(null);
    }
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    if (!editing.title.trim()) {
      notify('กรุณากรอกชื่อมอด', 'error');
      return;
    }
    const finalMod: ModItem = {
      ...editing,
      slug: editing.slug.trim() || slugify(editing.title),
      tags: tagsInput
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      compatibility: compatInput
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      requirements: reqInput
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean),
      updatedAt: new Date().toISOString(),
    };
    upsertMod(finalMod);
    setEditing(null);
  };

  const addVersion = () => {
    if (!editing) return;
    const newVer: ModVersion = {
      id: generateId('ver'),
      version: '1.1.0',
      releaseDate: new Date().toISOString().slice(0, 10),
      changelog: 'ปรับปรุงความเสถียรและเพิ่มฟีเจอร์ใหม่',
      fileName: `${editing.slug || 'mod'}-v1.1.0.zip`,
      fileSizeBytes: 0,
      sha256: '',
      downloadUrl: '',
      gameVersion: 'Core 3.2',
      isLatest: true,
      downloads: 0,
    };
    const updated = editing.versions.map((v) => ({ ...v, isLatest: false }));
    setEditing({ ...editing, versions: [newVer, ...updated] });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-extrabold text-slate-900 dark:text-white">
            <Package className="h-6 w-6 text-sky-500" />
            จัดการ &amp; อัพโหลดมอด ({db.mods.length})
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            อัพโหลดไฟล์มอด คำนวณ SHA-256 อัตโนมัติ จัดการหลายเวอร์ชัน และกำหนดมอดแนะนำหน้าแรก
          </p>
        </div>
        <button
          type="button"
          onClick={() => openEditor(createEmptyMod())}
          className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-sky-500 to-blue-700 px-5 py-2.5 text-xs font-bold text-white shadow-md shadow-sky-500/20 hover:from-sky-600 hover:to-blue-800"
        >
          <Plus className="h-4 w-4" />
          อัพโหลดมอดใหม่
        </button>
      </div>

      {/* Search */}
      <div className="relative max-w-md">
        <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-sky-500" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="ค้นหามอดในคลัง..."
          className="w-full rounded-xl border border-sky-200 bg-white py-2.5 pl-10 pr-4 text-sm text-slate-900 focus:border-sky-500 focus:outline-none dark:border-sky-800 dark:bg-[#0D1E3B] dark:text-white"
        />
      </div>

      {/* Mods List Table */}
      <div className="overflow-hidden rounded-2xl border border-sky-100 bg-white shadow-xs dark:border-sky-900/70 dark:bg-[#0D1E3B]">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-sky-100 bg-sky-50/70 text-slate-600 dark:border-sky-900/60 dark:bg-[#09162E] dark:text-slate-300">
              <tr>
                <th className="px-4 py-3 font-extrabold">มอด</th>
                <th className="px-4 py-3 font-extrabold">หมวดหมู่</th>
                <th className="px-4 py-3 font-extrabold">เวอร์ชัน</th>
                <th className="px-4 py-3 font-extrabold">สถานะ</th>
                <th className="px-4 py-3 font-extrabold">สถิติ</th>
                <th className="px-4 py-3 text-right font-extrabold">จัดการ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-sky-100 dark:divide-sky-900/50">
              {filteredMods.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-4 py-12 text-center text-xs text-slate-500 dark:text-slate-400">
                    ยังไม่มีมอดในคลัง — กดปุ่ม &ldquo;อัพโหลดมอดใหม่&rdquo; ด้านบนเพื่อเริ่มต้นเพิ่มมอดแรกของคุณ
                  </td>
                </tr>
              )}
              {filteredMods.map((mod) => {
                const latest = mod.versions.find((v) => v.isLatest) || mod.versions[0];
                return (
                  <tr key={mod.id} className="hover:bg-sky-50/40 dark:hover:bg-white/[0.02]">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        {mod.coverImage ? (
                          <img
                            src={resolveAssetUrl(mod.coverImage)}
                            alt={mod.title}
                            className="h-11 w-16 shrink-0 rounded-lg object-cover border border-sky-100 dark:border-sky-800"
                          />
                        ) : (
                          <div className="flex h-11 w-16 shrink-0 items-center justify-center rounded-lg border border-sky-100 bg-sky-50 text-sky-400 dark:border-sky-800 dark:bg-sky-950">
                            <Package className="h-5 w-5" />
                          </div>
                        )}
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5 font-bold text-slate-900 dark:text-white">
                            <span className="truncate">{mod.title}</span>
                            {mod.featured && (
                              <span className="rounded bg-sky-500 px-1.5 py-0.5 text-[10px] font-bold text-white">
                                แนะนำ
                              </span>
                            )}
                          </div>
                          <div className="truncate text-[11px] text-slate-500 dark:text-slate-400">
                            โดย {mod.author} · /{mod.slug}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 font-semibold text-slate-600 dark:text-slate-300">{mod.category}</td>
                    <td className="px-4 py-3 font-mono font-bold text-blue-700 dark:text-sky-300">
                      {latest ? `v${latest.version}` : '-'} ({mod.versions.length})
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                          mod.status === 'published'
                            ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300'
                            : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
                        }`}
                      >
                        {mod.status === 'published' ? 'เผยแพร่แล้ว' : mod.status === 'draft' ? 'ฉบับร่าง' : 'เก็บถาวร'}
                      </span>
                    </td>
                    <td className="px-4 py-3 font-mono text-slate-500 dark:text-slate-400">
                      {formatNumber(mod.downloads)} โหลด
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => upsertMod({ ...mod, featured: !mod.featured })}
                          title="สลับสถานะแนะนำ"
                          className={`rounded-lg p-1.5 ${
                            mod.featured
                              ? 'bg-sky-100 text-sky-600 dark:bg-sky-900/60 dark:text-sky-300'
                              : 'text-slate-400 hover:bg-sky-50 hover:text-sky-600'
                          }`}
                        >
                          <Sparkles className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => openEditor(mod)}
                          className="rounded-lg p-1.5 text-blue-600 hover:bg-sky-50 dark:text-sky-300 dark:hover:bg-white/5"
                          title="แก้ไขมอด"
                        >
                          <Edit3 className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            if (window.confirm(`ยืนยันการลบมอด "${mod.title}"?`)) deleteMod(mod.id);
                          }}
                          className="rounded-lg p-1.5 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40"
                          title="ลบมอด"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Hidden Mod File Input */}
      <input
        ref={modFileInputRef}
        type="file"
        className="hidden"
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) handleModBinaryFile(f, uploadTargetIdx);
          e.target.value = '';
        }}
      />

      {/* MOD UPLOAD / EDIT MODAL */}
      {editing && (
        <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-slate-950/60 p-4 py-8 backdrop-blur-sm">
          <form
            onSubmit={handleSave}
            className="w-full max-w-4xl overflow-hidden rounded-3xl border border-sky-200 bg-white shadow-2xl dark:border-sky-800 dark:bg-[#0D1E3B]"
          >
            <div className="flex items-center justify-between border-b border-sky-100 bg-sky-50/70 px-6 py-4 dark:border-sky-900/70 dark:bg-[#09162E]">
              <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
                {db.mods.some((m) => m.id === editing.id) ? `แก้ไขมอด: ${editing.title}` : 'อัพโหลดมอดใหม่เข้าคลัง'}
              </h2>
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-white hover:text-slate-700 dark:hover:bg-slate-800"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-6 p-6">
              {/* Row 1: Title, Slug, Category, Status */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-bold text-slate-700 dark:text-slate-300">ชื่อมอด *</label>
                  <input
                    type="text"
                    required
                    value={editing.title}
                    onChange={(e) =>
                      setEditing({
                        ...editing,
                        title: e.target.value,
                        slug: editing.slug || slugify(e.target.value),
                      })
                    }
                    placeholder="เช่น Astralia Crystal HUD"
                    className="w-full rounded-xl border border-sky-200 bg-sky-50/40 px-3.5 py-2.5 text-sm dark:border-sky-800 dark:bg-[#08152C] dark:text-white"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-slate-700 dark:text-slate-300">URL Slug</label>
                  <input
                    type="text"
                    value={editing.slug}
                    onChange={(e) => setEditing({ ...editing, slug: slugify(e.target.value) })}
                    placeholder="astralia-crystal-hud"
                    className="w-full rounded-xl border border-sky-200 bg-sky-50/40 px-3.5 py-2.5 font-mono text-sm dark:border-sky-800 dark:bg-[#08152C] dark:text-white"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700 dark:text-slate-300">คำโปรยสั้น (Tagline)</label>
                <input
                  type="text"
                  value={editing.tagline}
                  onChange={(e) => setEditing({ ...editing, tagline: e.target.value })}
                  placeholder="สรุปจุดเด่นของมอดใน 1 ประโยค..."
                  className="w-full rounded-xl border border-sky-200 bg-sky-50/40 px-3.5 py-2.5 text-sm dark:border-sky-800 dark:bg-[#08152C] dark:text-white"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
                <div>
                  <label className="mb-1 block text-xs font-bold text-slate-700 dark:text-slate-300">หมวดหมู่</label>
                  <input
                    type="text"
                    value={editing.category}
                    onChange={(e) => setEditing({ ...editing, category: e.target.value })}
                    className="w-full rounded-xl border border-sky-200 bg-sky-50/40 px-3 py-2 text-xs dark:border-sky-800 dark:bg-[#08152C] dark:text-white"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-slate-700 dark:text-slate-300">ผู้พัฒนา</label>
                  <input
                    type="text"
                    value={editing.author}
                    onChange={(e) => setEditing({ ...editing, author: e.target.value })}
                    className="w-full rounded-xl border border-sky-200 bg-sky-50/40 px-3 py-2 text-xs dark:border-sky-800 dark:bg-[#08152C] dark:text-white"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-slate-700 dark:text-slate-300">License</label>
                  <input
                    type="text"
                    value={editing.license}
                    onChange={(e) => setEditing({ ...editing, license: e.target.value })}
                    className="w-full rounded-xl border border-sky-200 bg-sky-50/40 px-3 py-2 font-mono text-xs dark:border-sky-800 dark:bg-[#08152C] dark:text-white"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-slate-700 dark:text-slate-300">สถานะเผยแพร่</label>
                  <select
                    value={editing.status}
                    onChange={(e) => setEditing({ ...editing, status: e.target.value as PublishStatus })}
                    className="w-full rounded-xl border border-sky-200 bg-sky-50/40 px-3 py-2 text-xs dark:border-sky-800 dark:bg-[#08152C] dark:text-white"
                  >
                    <option value="published">เผยแพร่แล้ว (Published)</option>
                    <option value="draft">ฉบับร่าง (Draft)</option>
                    <option value="archived">เก็บถาวร (Archived)</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-bold text-slate-700 dark:text-slate-300">
                    แท็ก (คั่นด้วยจุลภาค ,)
                  </label>
                  <input
                    type="text"
                    value={tagsInput}
                    onChange={(e) => setTagsInput(e.target.value)}
                    placeholder="UI, Shaders, 4K, Thai Font"
                    className="w-full rounded-xl border border-sky-200 bg-sky-50/40 px-3 py-2 text-xs dark:border-sky-800 dark:bg-[#08152C] dark:text-white"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-slate-700 dark:text-slate-300">
                    เวอร์ชันที่รองรับ (คั่นด้วย ,)
                  </label>
                  <input
                    type="text"
                    value={compatInput}
                    onChange={(e) => setCompatInput(e.target.value)}
                    placeholder="Core 3.2, Core 3.1"
                    className="w-full rounded-xl border border-sky-200 bg-sky-50/40 px-3 py-2 text-xs dark:border-sky-800 dark:bg-[#08152C] dark:text-white"
                  />
                </div>
              </div>

              <ImageUploaderField
                label="รูปหน้าปกมอด (Cover Image)"
                value={editing.coverImage}
                onChange={(url) => setEditing({ ...editing, coverImage: url })}
                folder="mods"
              />

              {/* VERSIONS & FILE UPLOADER */}
              <div className="space-y-3 rounded-2xl border border-sky-200 bg-sky-50/40 p-4 dark:border-sky-800/80 dark:bg-[#09162E]">
                <div className="flex items-center justify-between">
                  <h3 className="flex items-center gap-1.5 text-sm font-extrabold text-blue-800 dark:text-sky-300">
                    <FileArchive className="h-4 w-4" />
                    ไฟล์และเวอร์ชันมอด ({editing.versions.length})
                  </h3>
                  <button
                    type="button"
                    onClick={addVersion}
                    className="inline-flex items-center gap-1 rounded-lg bg-sky-500 px-3 py-1.5 text-xs font-bold text-white hover:bg-sky-600"
                  >
                    <Plus className="h-3.5 w-3.5" /> เพิ่มเวอร์ชันใหม่
                  </button>
                </div>

                <div className="space-y-3">
                  {editing.versions.map((ver, idx) => (
                    <div
                      key={ver.id}
                      className="space-y-3 rounded-xl border border-sky-200/80 bg-white p-4 dark:border-sky-800/70 dark:bg-[#0D1E3B]"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="rounded bg-sky-100 px-2 py-0.5 font-mono text-xs font-bold text-blue-700 dark:bg-sky-900/70 dark:text-sky-300">
                            #{idx + 1}
                          </span>
                          <label className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-700 dark:text-slate-300">
                            <input
                              type="radio"
                              checked={ver.isLatest}
                              onChange={() => {
                                const next = editing.versions.map((v, i) => ({ ...v, isLatest: i === idx }));
                                setEditing({ ...editing, versions: next });
                              }}
                            />
                            ตั้งเป็นรุ่นล่าสุด
                          </label>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            disabled={hashingIndex === idx}
                            onClick={() => {
                              setUploadTargetIdx(idx);
                              modFileInputRef.current?.click();
                            }}
                            className="inline-flex items-center gap-1.5 rounded-lg bg-blue-700 px-3 py-1.5 text-xs font-bold text-white hover:bg-blue-800 dark:bg-sky-500 dark:text-slate-950"
                          >
                            {hashingIndex === idx ? (
                              <Loader2 className="h-3.5 w-3.5 animate-spin" />
                            ) : (
                              <Upload className="h-3.5 w-3.5" />
                            )}
                            เลือกไฟล์มอด &amp; คำนวณ SHA-256
                          </button>
                          {editing.versions.length > 1 && (
                            <button
                              type="button"
                              onClick={() => {
                                const next = editing.versions.filter((_, i) => i !== idx);
                                setEditing({ ...editing, versions: next });
                              }}
                              className="rounded-lg p-1.5 text-rose-500 hover:bg-rose-50"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          )}
                        </div>
                      </div>

                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                        <input
                          type="text"
                          value={ver.version}
                          onChange={(e) => {
                            const next = [...editing.versions];
                            next[idx] = { ...ver, version: e.target.value };
                            setEditing({ ...editing, versions: next });
                          }}
                          placeholder="เวอร์ชัน เช่น 2.4.0"
                          className="rounded-lg border border-sky-200 px-3 py-1.5 font-mono text-xs dark:border-sky-800 dark:bg-[#08152C]"
                        />
                        <input
                          type="text"
                          value={ver.gameVersion}
                          onChange={(e) => {
                            const next = [...editing.versions];
                            next[idx] = { ...ver, gameVersion: e.target.value };
                            setEditing({ ...editing, versions: next });
                          }}
                          placeholder="รุ่นที่รองรับ เช่น Core 3.2"
                          className="rounded-lg border border-sky-200 px-3 py-1.5 font-mono text-xs dark:border-sky-800 dark:bg-[#08152C]"
                        />
                        <input
                          type="date"
                          value={ver.releaseDate}
                          onChange={(e) => {
                            const next = [...editing.versions];
                            next[idx] = { ...ver, releaseDate: e.target.value };
                            setEditing({ ...editing, versions: next });
                          }}
                          className="rounded-lg border border-sky-200 px-3 py-1.5 text-xs dark:border-sky-800 dark:bg-[#08152C]"
                        />
                      </div>

                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        <input
                          type="text"
                          value={ver.fileName}
                          onChange={(e) => {
                            const next = [...editing.versions];
                            next[idx] = { ...ver, fileName: e.target.value };
                            setEditing({ ...editing, versions: next });
                          }}
                          placeholder="ชื่อไฟล์ เช่น mod-v1.0.zip"
                          className="rounded-lg border border-sky-200 px-3 py-1.5 font-mono text-xs dark:border-sky-800 dark:bg-[#08152C]"
                        />
                        <input
                          type="text"
                          value={ver.downloadUrl}
                          onChange={(e) => {
                            const next = [...editing.versions];
                            next[idx] = { ...ver, downloadUrl: e.target.value };
                            setEditing({ ...editing, versions: next });
                          }}
                          placeholder="ลิงก์ดาวน์โหลด (GitHub Release URL หรือ ./uploads/mods/...)"
                          className="rounded-lg border border-sky-200 px-3 py-1.5 text-xs dark:border-sky-800 dark:bg-[#08152C]"
                        />
                      </div>

                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                        <input
                          type="text"
                          value={ver.sha256}
                          onChange={(e) => {
                            const next = [...editing.versions];
                            next[idx] = { ...ver, sha256: e.target.value };
                            setEditing({ ...editing, versions: next });
                          }}
                          placeholder="SHA-256 Checksum (คำนวณอัตโนมัติเมื่อเลือกไฟล์)"
                          className="sm:col-span-2 rounded-lg border border-sky-200 px-3 py-1.5 font-mono text-[11px] dark:border-sky-800 dark:bg-[#08152C]"
                        />
                        <div className="flex items-center rounded-lg bg-sky-50 px-3 py-1.5 font-mono text-xs text-slate-600 dark:bg-sky-950/60 dark:text-sky-300">
                          ขนาด: {formatBytes(ver.fileSizeBytes)}
                        </div>
                      </div>

                      <input
                        type="text"
                        value={ver.changelog}
                        onChange={(e) => {
                          const next = [...editing.versions];
                          next[idx] = { ...ver, changelog: e.target.value };
                          setEditing({ ...editing, versions: next });
                        }}
                        placeholder="สรุปการเปลี่ยนแปลงในเวอร์ชันนี้..."
                        className="w-full rounded-lg border border-sky-200 px-3 py-1.5 text-xs dark:border-sky-800 dark:bg-[#08152C]"
                      />
                    </div>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-bold text-slate-700 dark:text-slate-300">
                    สิ่งที่ต้องติดตั้งร่วมกัน (1 บรรทัดต่อ 1 รายการ)
                  </label>
                  <textarea
                    rows={3}
                    value={reqInput}
                    onChange={(e) => setReqInput(e.target.value)}
                    placeholder="Astralia Mod Loader v2.4+&#10;VRAM ขั้นต่ำ 2 GB"
                    className="w-full rounded-xl border border-sky-200 bg-sky-50/40 px-3 py-2 text-xs dark:border-sky-800 dark:bg-[#08152C] dark:text-white"
                  />
                </div>
                <div className="space-y-3">
                  <div>
                    <label className="mb-1 block text-xs font-bold text-slate-700 dark:text-slate-300">
                      ลิงก์ซอร์สโค้ด GitHub (ไม่บังคับ)
                    </label>
                    <input
                      type="url"
                      value={editing.repoUrl || ''}
                      onChange={(e) => setEditing({ ...editing, repoUrl: e.target.value })}
                      placeholder="https://github.com/..."
                      className="w-full rounded-xl border border-sky-200 bg-sky-50/40 px-3 py-2 text-xs dark:border-sky-800 dark:bg-[#08152C] dark:text-white"
                    />
                  </div>
                  <label className="inline-flex items-center gap-2 text-xs font-bold text-slate-700 dark:text-slate-200">
                    <input
                      type="checkbox"
                      checked={editing.featured}
                      onChange={(e) => setEditing({ ...editing, featured: e.target.checked })}
                      className="h-4 w-4 rounded accent-sky-500"
                    />
                    แสดงในส่วน &ldquo;มอดแนะนำยอดนิยม&rdquo; บนหน้าแรก
                  </label>
                </div>
              </div>

              <MarkdownEditor
                label="รายละเอียดมอดเต็มรูปแบบ (Markdown)"
                value={editing.description}
                onChange={(val) => setEditing({ ...editing, description: val })}
              />
            </div>

            <div className="flex items-center justify-end gap-3 border-t border-sky-100 bg-sky-50/60 px-6 py-4 dark:border-sky-900/70 dark:bg-[#09162E]">
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="rounded-xl border border-sky-200 px-4 py-2.5 text-xs font-bold text-slate-600 hover:bg-white dark:border-sky-800 dark:text-slate-300"
              >
                ยกเลิก
              </button>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-sky-500 to-blue-700 px-6 py-2.5 text-xs font-bold text-white shadow-md shadow-sky-500/20 hover:from-sky-600 hover:to-blue-800"
              >
                <CheckCircle2 className="h-4 w-4" />
                บันทึกข้อมูลมอด
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
