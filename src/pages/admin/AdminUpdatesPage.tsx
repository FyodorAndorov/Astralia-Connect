import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  CheckCircle2,
  Download,
  Edit3,
  Plus,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import { MarkdownEditor } from '../../components/admin/MarkdownEditor';
import { useApp } from '../../context/AppContext';
import type {
  ChangelogEntry,
  ChangelogType,
  DownloadArtifact,
  DownloadPlatform,
  ReleaseChannel,
  SoftwareUpdate,
} from '../../types/content';
import { fileToBase64, hashFileSha256 } from '../../utils/crypto';
import { formatBytes, generateId, slugify } from '../../utils/format';

function createEmptyUpdate(): SoftwareUpdate {
  return {
    id: generateId('upd'),
    slug: '',
    productName: '',
    version: '1.0.0',
    channel: 'stable',
    title: '',
    summary: '',
    releaseDate: new Date().toISOString().slice(0, 10),
    highlights: [],
    changelog: [{ id: generateId('cl'), type: 'added', text: '' }],
    downloads: [
      {
        id: generateId('dl'),
        platform: 'Windows',
        label: '',
        fileName: '',
        fileSizeBytes: 0,
        sha256: '',
        url: '',
      },
    ],
    notes: '',
    featured: false,
    status: 'published',
    releaseUrl: '',
  };
}

export const AdminUpdatesPage: React.FC = () => {
  const { db, upsertUpdate, deleteUpdate, addPendingUpload, notify } = useApp();
  const [searchParams, setSearchParams] = useSearchParams();
  const [editing, setEditing] = useState<SoftwareUpdate | null>(null);
  const [highlightsText, setHighlightsText] = useState('');

  useEffect(() => {
    if (searchParams.get('new') === '1') {
      openEditor(createEmptyUpdate());
      setSearchParams({});
    }
  }, [searchParams, setSearchParams]);

  const openEditor = (u: SoftwareUpdate) => {
    setEditing(JSON.parse(JSON.stringify(u)) as SoftwareUpdate);
    setHighlightsText(u.highlights.join('\n'));
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    if (!editing.title.trim() || !editing.version.trim()) {
      notify('กรุณากรอกชื่อรุ่นและเลขเวอร์ชัน', 'error');
      return;
    }
    const finalUpd: SoftwareUpdate = {
      ...editing,
      slug: editing.slug.trim() || slugify(`${editing.productName}-${editing.version}`),
      highlights: highlightsText
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean),
      changelog: editing.changelog.filter((c) => c.text.trim().length > 0),
    };
    upsertUpdate(finalUpd);
    setEditing(null);
  };

  const hashArtifactFile = async (file: File, idx: number) => {
    if (!editing) return;
    const sha = await hashFileSha256(file);
    const next = [...editing.downloads];
    let url = next[idx].url;

    if (file.size <= 15 * 1024 * 1024) {
      const base64 = await fileToBase64(file);
      const uploadRoot = (db.settings.githubUploadPath || 'public/uploads').replace(/^\/|\/$/g, '');
      const cleanName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
      addPendingUpload({
        path: `${uploadRoot}/updates/${cleanName}`,
        fileName: cleanName,
        base64Content: base64,
        mimeType: file.type || 'application/octet-stream',
        sizeBytes: file.size,
      });
      url = `./uploads/updates/${cleanName}`;
      notify(`เตรียมไฟล์ ${cleanName} (${formatBytes(file.size)}) พร้อม SHA-256 เรียบร้อยแล้ว`);
    } else {
      notify(`คำนวณขนาด (${formatBytes(file.size)}) และ SHA-256 แล้ว — ไฟล์ใหญ่กว่า 15MB ให้วางลิงก์ดาวน์โหลดภายนอก`, 'info');
    }

    next[idx] = {
      ...next[idx],
      fileName: file.name,
      fileSizeBytes: file.size,
      sha256: sha,
      url,
    };
    setEditing({ ...editing, downloads: next });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-extrabold text-slate-900 dark:text-white">
            <Download className="h-6 w-6 text-sky-500" />
            จัดการอัพเดทโปรแกรม &amp; Releases ({db.updates.length})
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            ประกาศเวอร์ชันใหม่สำหรับโปรแกรมหรือเครื่องมือต่างๆ พร้อม Changelog แยกหมวดและไฟล์ดาวน์โหลดหลายระบบปฏิบัติการ
          </p>
        </div>
        <button
          type="button"
          onClick={() => openEditor(createEmptyUpdate())}
          className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-sky-500 to-blue-700 px-5 py-2.5 text-xs font-bold text-white shadow-md shadow-sky-500/20"
        >
          <Plus className="h-4 w-4" />
          ปล่อยอัพเดทเวอร์ชันใหม่
        </button>
      </div>

      {/* Updates Table */}
      <div className="space-y-3">
        {db.updates.length === 0 && (
          <div className="rounded-2xl border border-dashed border-sky-200 bg-white py-12 text-center text-xs text-slate-500 dark:border-sky-800 dark:bg-[#0D1E3B] dark:text-slate-400">
            ยังไม่มีรายการอัพเดทโปรแกรม — กดปุ่ม &ldquo;ปล่อยอัพเดทเวอร์ชันใหม่&rdquo; ด้านบนเพื่อเพิ่มรุ่นแรกของคุณ
          </div>
        )}
        {db.updates.map((u) => (
          <div
            key={u.id}
            className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-sky-100 bg-white p-5 shadow-xs dark:border-sky-900/70 dark:bg-[#0D1E3B]"
          >
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-md bg-sky-100 px-2 py-0.5 text-xs font-bold text-blue-700 dark:bg-sky-900/70 dark:text-sky-300">
                  {u.productName}
                </span>
                <span className="font-mono text-sm font-extrabold text-slate-900 dark:text-white">v{u.version}</span>
                <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[10px] font-bold uppercase text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                  {u.channel}
                </span>
                {u.featured && (
                  <span className="rounded-full bg-sky-500 px-2 py-0.5 text-[10px] font-bold text-white">ปักหมุดล่าสุด</span>
                )}
              </div>
              <div className="text-sm font-bold text-slate-800 dark:text-slate-100">{u.title}</div>
              <div className="text-xs text-slate-500 dark:text-slate-400">
                {u.releaseDate} · {u.changelog.length} รายการเปลี่ยนแปลง · {u.downloads.length} ไฟล์ดาวน์โหลด
              </div>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => upsertUpdate({ ...u, featured: !u.featured })}
                title="ปักหมุดเป็นรุ่นแนะนำ"
                className={`rounded-lg p-2 ${
                  u.featured ? 'bg-sky-100 text-sky-600 dark:bg-sky-900/60 dark:text-sky-300' : 'text-slate-400 hover:bg-sky-50'
                }`}
              >
                <Sparkles className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => openEditor(u)}
                className="rounded-lg p-2 text-blue-600 hover:bg-sky-50 dark:text-sky-300"
              >
                <Edit3 className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => {
                  if (window.confirm(`ลบอัพเดท ${u.productName} v${u.version}?`)) deleteUpdate(u.id);
                }}
                className="rounded-lg p-2 text-rose-500 hover:bg-rose-50"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* UPDATE EDITOR MODAL */}
      {editing && (
        <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-slate-950/60 p-4 py-8 backdrop-blur-sm">
          <form
            onSubmit={handleSave}
            className="w-full max-w-4xl overflow-hidden rounded-3xl border border-sky-200 bg-white shadow-2xl dark:border-sky-800 dark:bg-[#0D1E3B]"
          >
            <div className="flex items-center justify-between border-b border-sky-100 bg-sky-50/70 px-6 py-4 dark:border-sky-900/70 dark:bg-[#09162E]">
              <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
                จัดการรุ่นอัพเดทโปรแกรม
              </h2>
              <button type="button" onClick={() => setEditing(null)} className="rounded-lg p-1.5 text-slate-400">
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-5 p-6">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
                <div className="sm:col-span-2">
                  <label className="mb-1 block text-xs font-bold">ชื่อโปรแกรม *</label>
                  <input
                    type="text"
                    required
                    value={editing.productName}
                    onChange={(e) => setEditing({ ...editing, productName: e.target.value })}
                    className="w-full rounded-xl border border-sky-200 bg-sky-50/40 px-3 py-2 text-sm dark:border-sky-800 dark:bg-[#08152C]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold">เวอร์ชัน *</label>
                  <input
                    type="text"
                    required
                    value={editing.version}
                    onChange={(e) => setEditing({ ...editing, version: e.target.value })}
                    placeholder="3.3.0"
                    className="w-full rounded-xl border border-sky-200 bg-sky-50/40 px-3 py-2 font-mono text-sm dark:border-sky-800 dark:bg-[#08152C]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold">ช่องทางรุ่น</label>
                  <select
                    value={editing.channel}
                    onChange={(e) => setEditing({ ...editing, channel: e.target.value as ReleaseChannel })}
                    className="w-full rounded-xl border border-sky-200 bg-sky-50/40 px-3 py-2 text-xs dark:border-sky-800 dark:bg-[#08152C]"
                  >
                    <option value="stable">Stable</option>
                    <option value="beta">Beta</option>
                    <option value="alpha">Alpha</option>
                    <option value="hotfix">Hotfix</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div className="sm:col-span-2">
                  <label className="mb-1 block text-xs font-bold">หัวข้ออัพเดท *</label>
                  <input
                    type="text"
                    required
                    value={editing.title}
                    onChange={(e) => setEditing({ ...editing, title: e.target.value })}
                    placeholder="เช่น โปรแกรมช่วยแปลภาษา v2.0 — รองรับไฟล์รูปแบบใหม่"
                    className="w-full rounded-xl border border-sky-200 bg-sky-50/40 px-3 py-2 text-sm dark:border-sky-800 dark:bg-[#08152C]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold">วันที่ปล่อยอัพเดท</label>
                  <input
                    type="date"
                    value={editing.releaseDate}
                    onChange={(e) => setEditing({ ...editing, releaseDate: e.target.value })}
                    className="w-full rounded-xl border border-sky-200 bg-sky-50/40 px-3 py-2 text-sm dark:border-sky-800 dark:bg-[#08152C]"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold">คำอธิบายสรุป</label>
                <textarea
                  rows={2}
                  value={editing.summary}
                  onChange={(e) => setEditing({ ...editing, summary: e.target.value })}
                  className="w-full rounded-xl border border-sky-200 bg-sky-50/40 px-3 py-2 text-sm dark:border-sky-800 dark:bg-[#08152C]"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold">จุดเด่นสำคัญ (1 บรรทัดต่อ 1 ข้อ)</label>
                <textarea
                  rows={3}
                  value={highlightsText}
                  onChange={(e) => setHighlightsText(e.target.value)}
                  className="w-full rounded-xl border border-sky-200 bg-sky-50/40 px-3 py-2 text-xs dark:border-sky-800 dark:bg-[#08152C]"
                />
              </div>

              {/* Structured Changelog Builder */}
              <div className="space-y-2.5 rounded-2xl border border-sky-200 bg-sky-50/40 p-4 dark:border-sky-800 dark:bg-[#09162E]">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-extrabold text-blue-800 dark:text-sky-300">
                    ตัวสร้าง Changelog แบบโครงสร้าง
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setEditing({
                        ...editing,
                        changelog: [...editing.changelog, { id: generateId('cl'), type: 'added', text: '' }],
                      })
                    }
                    className="inline-flex items-center gap-1 rounded-lg bg-sky-500 px-2.5 py-1 text-[11px] font-bold text-white"
                  >
                    <Plus className="h-3 w-3" /> เพิ่มรายการ
                  </button>
                </div>
                {editing.changelog.map((cl: ChangelogEntry, i: number) => (
                  <div key={cl.id} className="flex gap-2">
                    <select
                      value={cl.type}
                      onChange={(e) => {
                        const next = [...editing.changelog];
                        next[i] = { ...cl, type: e.target.value as ChangelogType };
                        setEditing({ ...editing, changelog: next });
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
                        const next = [...editing.changelog];
                        next[i] = { ...cl, text: e.target.value };
                        setEditing({ ...editing, changelog: next });
                      }}
                      placeholder="รายละเอียดการเปลี่ยนแปลง..."
                      className="flex-1 rounded-lg border border-sky-200 bg-white px-3 py-1.5 text-xs dark:border-sky-800 dark:bg-[#0D1E3B]"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setEditing({ ...editing, changelog: editing.changelog.filter((_, idx) => idx !== i) })
                      }
                      className="rounded-lg p-1.5 text-rose-500 hover:bg-rose-50"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>

              {/* Download Artifacts Builder */}
              <div className="space-y-3 rounded-2xl border border-sky-200 bg-sky-50/40 p-4 dark:border-sky-800 dark:bg-[#09162E]">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-extrabold text-blue-800 dark:text-sky-300">
                    ไฟล์ดาวน์โหลดแต่ละแพลตฟอร์ม
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setEditing({
                        ...editing,
                        downloads: [
                          ...editing.downloads,
                          {
                            id: generateId('dl'),
                            platform: 'Windows',
                            label: 'Installer',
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
                    <Plus className="h-3 w-3" /> เพิ่มแพลตฟอร์ม
                  </button>
                </div>

                {editing.downloads.map((dl: DownloadArtifact, idx: number) => (
                  <div
                    key={dl.id}
                    className="space-y-2 rounded-xl border border-sky-200/70 bg-white p-3 dark:border-sky-800 dark:bg-[#0D1E3B]"
                  >
                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-4">
                      <select
                        value={dl.platform}
                        onChange={(e) => {
                          const next = [...editing.downloads];
                          next[idx] = { ...dl, platform: e.target.value as DownloadPlatform };
                          setEditing({ ...editing, downloads: next });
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
                          const next = [...editing.downloads];
                          next[idx] = { ...dl, label: e.target.value };
                          setEditing({ ...editing, downloads: next });
                        }}
                        placeholder="คำอธิบาย เช่น Windows x64"
                        className="rounded-lg border border-sky-200 px-2.5 py-1.5 text-xs dark:border-sky-800 dark:bg-[#08152C]"
                      />
                      <input
                        type="text"
                        value={dl.fileName}
                        onChange={(e) => {
                          const next = [...editing.downloads];
                          next[idx] = { ...dl, fileName: e.target.value };
                          setEditing({ ...editing, downloads: next });
                        }}
                        placeholder="ชื่อไฟล์"
                        className="rounded-lg border border-sky-200 px-2.5 py-1.5 font-mono text-xs dark:border-sky-800 dark:bg-[#08152C]"
                      />
                      <div className="flex items-center gap-1">
                        <label className="flex-1 cursor-pointer rounded-lg bg-sky-100 px-2.5 py-1.5 text-center text-[11px] font-bold text-blue-700 hover:bg-sky-200 dark:bg-sky-900/70 dark:text-sky-300">
                          คำนวณ SHA ({formatBytes(dl.fileSizeBytes)})
                          <input
                            type="file"
                            className="hidden"
                            onChange={(e) => {
                              const f = e.target.files?.[0];
                              if (f) hashArtifactFile(f, idx);
                              e.target.value = '';
                            }}
                          />
                        </label>
                        <button
                          type="button"
                          onClick={() =>
                            setEditing({ ...editing, downloads: editing.downloads.filter((_, i) => i !== idx) })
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
                          const next = [...editing.downloads];
                          next[idx] = { ...dl, url: e.target.value };
                          setEditing({ ...editing, downloads: next });
                        }}
                        placeholder="ลิงก์ดาวน์โหลดตรง (หรืออัพโหลดไฟล์ด้านบนสำหรับไฟล์ไม่เกิน 15MB)"
                        className="rounded-lg border border-sky-200 px-2.5 py-1.5 text-xs dark:border-sky-800 dark:bg-[#08152C]"
                      />
                      <input
                        type="text"
                        value={dl.sha256}
                        onChange={(e) => {
                          const next = [...editing.downloads];
                          next[idx] = { ...dl, sha256: e.target.value };
                          setEditing({ ...editing, downloads: next });
                        }}
                        placeholder="SHA-256"
                        className="rounded-lg border border-sky-200 px-2.5 py-1.5 font-mono text-[11px] dark:border-sky-800 dark:bg-[#08152C]"
                      />
                    </div>
                  </div>
                ))}
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold">ลิงก์หน้าเผยแพร่ / ดาวน์โหลดเพิ่มเติม (ไม่บังคับ)</label>
                <input
                  type="url"
                  value={editing.releaseUrl || ''}
                  onChange={(e) => setEditing({ ...editing, releaseUrl: e.target.value })}
                  placeholder="https://..."
                  className="w-full rounded-xl border border-sky-200 bg-sky-50/40 px-3 py-2 text-xs dark:border-sky-800 dark:bg-[#08152C]"
                />
              </div>

              <div className="flex flex-wrap items-center gap-6">
                <label className="inline-flex items-center gap-2 text-xs font-bold">
                  <input
                    type="checkbox"
                    checked={editing.featured}
                    onChange={(e) => setEditing({ ...editing, featured: e.target.checked })}
                    className="h-4 w-4 accent-sky-500"
                  />
                  ปักหมุดเป็นรุ่นแนะนำเด่นบนหน้าอัพเดท
                </label>
                <label className="inline-flex items-center gap-2 text-xs font-bold">
                  <input
                    type="checkbox"
                    checked={editing.status === 'published'}
                    onChange={(e) =>
                      setEditing({ ...editing, status: e.target.checked ? 'published' : 'draft' })
                    }
                    className="h-4 w-4 accent-sky-500"
                  />
                  เผยแพร่ให้ผู้เยี่ยมชมเห็น
                </label>
              </div>

              <MarkdownEditor
                label="หมายเหตุเพิ่มเติม (Release Notes Markdown)"
                value={editing.notes}
                onChange={(val) => setEditing({ ...editing, notes: val })}
                minHeight="min-h-[160px]"
              />
            </div>

            <div className="flex justify-end gap-3 border-t border-sky-100 bg-sky-50/60 px-6 py-4 dark:border-sky-900/70 dark:bg-[#09162E]">
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="rounded-xl border border-sky-200 px-4 py-2 text-xs font-bold text-slate-600 dark:border-sky-800 dark:text-slate-300"
              >
                ยกเลิก
              </button>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-sky-500 to-blue-700 px-6 py-2 text-xs font-bold text-white shadow-md"
              >
                <CheckCircle2 className="h-4 w-4" />
                บันทึกอัพเดทโปรแกรม
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
