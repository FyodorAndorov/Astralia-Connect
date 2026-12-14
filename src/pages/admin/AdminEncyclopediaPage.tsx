import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  BookOpen,
  CheckCircle2,
  Edit3,
  FolderPlus,
  Plus,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { ImageUploaderField } from '../../components/admin/ImageUploaderField';
import { MarkdownEditor } from '../../components/admin/MarkdownEditor';
import { useApp } from '../../context/AppContext';
import type { EncyclopediaCategory, EncyclopediaEntry } from '../../types/content';
import { generateId, slugify } from '../../utils/format';

export const AdminEncyclopediaPage: React.FC = () => {
  const { db, upsertWikiCategory, deleteWikiCategory, upsertWikiEntry, deleteWikiEntry, notify } = useApp();
  const [searchParams, setSearchParams] = useSearchParams();
  const [tab, setTab] = useState<'entries' | 'categories'>('entries');
  const [search, setSearch] = useState('');
  const [editingEntry, setEditingEntry] = useState<EncyclopediaEntry | null>(null);
  const [tagsInput, setTagsInput] = useState('');
  const [editingCat, setEditingCat] = useState<EncyclopediaCategory | null>(null);
  const [quickCatName, setQuickCatName] = useState('');

  const createEmptyEntry = (): EncyclopediaEntry => {
    const now = new Date().toISOString();
    return {
      id: generateId('wiki'),
      slug: '',
      title: '',
      subtitle: '',
      categoryId: db.encyclopediaCategories[0]?.id || '',
      summary: '',
      content: '',
      infobox: [],
      tags: [],
      relatedSlugs: [],
      author: '',
      status: 'published',
      featured: false,
      views: 0,
      createdAt: now,
      updatedAt: now,
    };
  };

  useEffect(() => {
    if (searchParams.get('new') === '1') {
      openEntryEditor(createEmptyEntry());
      setSearchParams({});
    }
  }, [searchParams, setSearchParams]);

  const openEntryEditor = (entry: EncyclopediaEntry) => {
    setEditingEntry(JSON.parse(JSON.stringify(entry)) as EncyclopediaEntry);
    setTagsInput(entry.tags.join(', '));
  };

  const handleSaveEntry = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingEntry) return;
    if (!editingEntry.title.trim()) {
      notify('กรุณากรอกชื่อหัวข้อสารานุกรม', 'error');
      return;
    }
    upsertWikiEntry({
      ...editingEntry,
      slug: editingEntry.slug.trim() || slugify(editingEntry.title),
      tags: tagsInput
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean),
      infobox: editingEntry.infobox.filter((f) => f.label.trim() && f.value.trim()),
      updatedAt: new Date().toISOString(),
    });
    setEditingEntry(null);
  };

  const handleSaveCategory = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCat || !editingCat.name.trim()) return;
    upsertWikiCategory({
      ...editingCat,
      slug: editingCat.slug.trim() || slugify(editingCat.name),
    });
    setEditingCat(null);
  };

  const filteredEntries = db.encyclopedia.filter((e) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return `${e.title} ${e.subtitle} ${e.tags.join(' ')}`.toLowerCase().includes(q);
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-extrabold text-slate-900 dark:text-white">
            <BookOpen className="h-6 w-6 text-sky-500" />
            จัดการสารานุกรม &amp; คลังความรู้ ({db.encyclopedia.length})
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            จัดการหมวดหมู่ หัวข้อสารานุกรม สร้างกล่อง Infobox และเชื่อมโยงข้อมูลแบบ Wiki Cross-Link
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() =>
              setEditingCat({
                id: generateId('cat'),
                slug: '',
                name: '',
                description: '',
                icon: 'book',
                accent: 'sky',
              })
            }
            className="inline-flex items-center gap-1.5 rounded-xl border border-sky-200 bg-white px-4 py-2.5 text-xs font-bold text-blue-700 hover:bg-sky-50 dark:border-sky-800 dark:bg-[#0D1E3B] dark:text-sky-300"
          >
            <FolderPlus className="h-4 w-4" />
            เพิ่มหมวดหมู่
          </button>
          <button
            type="button"
            onClick={() => openEntryEditor(createEmptyEntry())}
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-sky-500 to-blue-700 px-5 py-2.5 text-xs font-bold text-white shadow-md shadow-sky-500/20"
          >
            <Plus className="h-4 w-4" />
            เพิ่มหัวข้อสารานุกรม
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center justify-between gap-4">
        <div className="inline-flex rounded-xl border border-sky-200 bg-white p-1 dark:border-sky-800 dark:bg-[#0D1E3B]">
          <button
            type="button"
            onClick={() => setTab('entries')}
            className={`rounded-lg px-4 py-1.5 text-xs font-bold ${
              tab === 'entries' ? 'bg-blue-700 text-white dark:bg-sky-500 dark:text-slate-950' : 'text-slate-600 dark:text-slate-300'
            }`}
          >
            หัวข้อทั้งหมด ({db.encyclopedia.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('categories')}
            className={`rounded-lg px-4 py-1.5 text-xs font-bold ${
              tab === 'categories' ? 'bg-blue-700 text-white dark:bg-sky-500 dark:text-slate-950' : 'text-slate-600 dark:text-slate-300'
            }`}
          >
            หมวดหมู่ ({db.encyclopediaCategories.length})
          </button>
        </div>

        {tab === 'entries' && (
          <div className="relative w-64">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-sky-500" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="ค้นหาหัวข้อ..."
              className="w-full rounded-xl border border-sky-200 bg-white py-2 pl-9 pr-3 text-xs dark:border-sky-800 dark:bg-[#0D1E3B]"
            />
          </div>
        )}
      </div>

      {tab === 'entries' ? (
        <div className="space-y-3">
          {filteredEntries.length === 0 && (
            <div className="rounded-2xl border border-dashed border-sky-200 bg-white py-12 text-center text-xs text-slate-500 dark:border-sky-800 dark:bg-[#0D1E3B] dark:text-slate-400">
              ยังไม่มีหัวข้อสารานุกรม — แนะนำให้เพิ่มหมวดหมู่ก่อน แล้วกดปุ่ม &ldquo;เพิ่มหัวข้อสารานุกรม&rdquo; ด้านบน
            </div>
          )}
          {filteredEntries.map((entry) => {
            const cat = db.encyclopediaCategories.find((c) => c.id === entry.categoryId);
            return (
              <div
                key={entry.id}
                className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-sky-100 bg-white p-4 shadow-xs dark:border-sky-900/70 dark:bg-[#0D1E3B]"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-md bg-sky-100 px-2 py-0.5 text-[11px] font-bold text-blue-700 dark:bg-sky-900/70 dark:text-sky-300">
                      {cat?.name || 'ไม่ระบุหมวด'}
                    </span>
                    <span className="font-mono text-[11px] text-slate-400">/{entry.slug}</span>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                        entry.status === 'published'
                          ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300'
                          : 'bg-slate-100 text-slate-500'
                      }`}
                    >
                      {entry.status === 'published' ? 'เผยแพร่' : 'ฉบับร่าง'}
                    </span>
                  </div>
                  <div className="text-sm font-extrabold text-slate-900 dark:text-white">{entry.title}</div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">
                    Infobox {entry.infobox.length} ช่อง · ผู้เขียน {entry.author}
                  </div>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => openEntryEditor(entry)}
                    className="rounded-lg p-2 text-blue-600 hover:bg-sky-50 dark:text-sky-300"
                  >
                    <Edit3 className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (window.confirm(`ลบหัวข้อสารานุกรม "${entry.title}"?`)) deleteWikiEntry(entry.id);
                    }}
                    className="rounded-lg p-2 text-rose-500 hover:bg-rose-50"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {db.encyclopediaCategories.length === 0 && (
            <div className="col-span-full rounded-2xl border border-dashed border-sky-200 bg-white py-12 text-center text-xs text-slate-500 dark:border-sky-800 dark:bg-[#0D1E3B] dark:text-slate-400">
              ยังไม่มีหมวดหมู่สารานุกรม — กดปุ่ม &ldquo;เพิ่มหมวดหมู่&rdquo; ด้านบนเพื่อเริ่มต้น
            </div>
          )}
          {db.encyclopediaCategories.map((cat) => (
            <div
              key={cat.id}
              className="flex items-start justify-between gap-3 rounded-2xl border border-sky-100 bg-white p-5 shadow-xs dark:border-sky-900/70 dark:bg-[#0D1E3B]"
            >
              <div>
                <h3 className="text-base font-extrabold text-slate-900 dark:text-white">{cat.name}</h3>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{cat.description}</p>
                <span className="mt-2 inline-block font-mono text-[11px] text-sky-600 dark:text-sky-400">
                  {db.encyclopedia.filter((e) => e.categoryId === cat.id).length} หัวข้อ
                </span>
              </div>
              <div className="flex gap-1">
                <button
                  type="button"
                  onClick={() => setEditingCat({ ...cat })}
                  className="rounded-lg p-1.5 text-blue-600 hover:bg-sky-50 dark:text-sky-300"
                >
                  <Edit3 className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (window.confirm(`ลบหมวดหมู่ "${cat.name}"?`)) deleteWikiCategory(cat.id);
                  }}
                  className="rounded-lg p-1.5 text-rose-500 hover:bg-rose-50"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ENTRY EDITOR MODAL */}
      {editingEntry && (
        <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-slate-950/60 p-4 py-8 backdrop-blur-sm">
          <form
            onSubmit={handleSaveEntry}
            className="w-full max-w-4xl overflow-hidden rounded-3xl border border-sky-200 bg-white shadow-2xl dark:border-sky-800 dark:bg-[#0D1E3B]"
          >
            <div className="flex items-center justify-between border-b border-sky-100 bg-sky-50/70 px-6 py-4 dark:border-sky-900/70 dark:bg-[#09162E]">
              <h2 className="text-lg font-extrabold">แก้ไข / เพิ่มหัวข้อสารานุกรม</h2>
              <button type="button" onClick={() => setEditingEntry(null)} className="rounded-lg p-1.5 text-slate-400">
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-5 p-6">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-bold">ชื่อหัวข้อสารานุกรม *</label>
                  <input
                    type="text"
                    required
                    value={editingEntry.title}
                    onChange={(e) =>
                      setEditingEntry({
                        ...editingEntry,
                        title: e.target.value,
                        slug: editingEntry.slug || slugify(e.target.value),
                      })
                    }
                    className="w-full rounded-xl border border-sky-200 bg-sky-50/40 px-3 py-2 text-sm dark:border-sky-800 dark:bg-[#08152C]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold">Slug (ใช้ในลิงก์ [[slug]])</label>
                  <input
                    type="text"
                    value={editingEntry.slug}
                    onChange={(e) => setEditingEntry({ ...editingEntry, slug: slugify(e.target.value) })}
                    className="w-full rounded-xl border border-sky-200 bg-sky-50/40 px-3 py-2 font-mono text-sm dark:border-sky-800 dark:bg-[#08152C]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div>
                  <label className="mb-1 block text-xs font-bold">หมวดหมู่</label>
                  <select
                    value={editingEntry.categoryId}
                    onChange={(e) => setEditingEntry({ ...editingEntry, categoryId: e.target.value })}
                    className="w-full rounded-xl border border-sky-200 bg-sky-50/40 px-3 py-2 text-xs dark:border-sky-800 dark:bg-[#08152C]"
                  >
                    {db.encyclopediaCategories.length === 0 && <option value="">— ยังไม่มีหมวดหมู่ —</option>}
                    {db.encyclopediaCategories.map((c) => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                  <div className="mt-1.5 flex gap-1.5">
                    <input
                      type="text"
                      value={quickCatName}
                      onChange={(e) => setQuickCatName(e.target.value)}
                      placeholder="สร้างหมวดใหม่ด่วน..."
                      className="flex-1 rounded-lg border border-sky-200 bg-white px-2 py-1 text-[11px] dark:border-sky-800 dark:bg-[#08152C]"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        if (!quickCatName.trim()) return;
                        const newCat: EncyclopediaCategory = {
                          id: generateId('cat'),
                          slug: slugify(quickCatName),
                          name: quickCatName.trim(),
                          description: '',
                          icon: 'book',
                          accent: 'sky',
                        };
                        upsertWikiCategory(newCat);
                        setEditingEntry({ ...editingEntry, categoryId: newCat.id });
                        setQuickCatName('');
                      }}
                      className="rounded-lg bg-sky-500 px-2.5 py-1 text-[11px] font-bold text-white hover:bg-sky-600"
                    >
                      + เพิ่ม
                    </button>
                  </div>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold">ผู้เรียบเรียง</label>
                  <input
                    type="text"
                    value={editingEntry.author}
                    onChange={(e) => setEditingEntry({ ...editingEntry, author: e.target.value })}
                    className="w-full rounded-xl border border-sky-200 bg-sky-50/40 px-3 py-2 text-xs dark:border-sky-800 dark:bg-[#08152C]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold">สถานะ</label>
                  <select
                    value={editingEntry.status}
                    onChange={(e) =>
                      setEditingEntry({ ...editingEntry, status: e.target.value as 'published' | 'draft' })
                    }
                    className="w-full rounded-xl border border-sky-200 bg-sky-50/40 px-3 py-2 text-xs dark:border-sky-800 dark:bg-[#08152C]"
                  >
                    <option value="published">เผยแพร่แล้ว</option>
                    <option value="draft">ฉบับร่าง</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold">หัวข้อย่อย (Subtitle)</label>
                <input
                  type="text"
                  value={editingEntry.subtitle}
                  onChange={(e) => setEditingEntry({ ...editingEntry, subtitle: e.target.value })}
                  className="w-full rounded-xl border border-sky-200 bg-sky-50/40 px-3 py-2 text-sm dark:border-sky-800 dark:bg-[#08152C]"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold">คำอธิบายสรุปย่อ</label>
                <textarea
                  rows={2}
                  value={editingEntry.summary}
                  onChange={(e) => setEditingEntry({ ...editingEntry, summary: e.target.value })}
                  className="w-full rounded-xl border border-sky-200 bg-sky-50/40 px-3 py-2 text-sm dark:border-sky-800 dark:bg-[#08152C]"
                />
              </div>

              {/* Infobox Builder */}
              <div className="space-y-2 rounded-2xl border border-sky-200 bg-sky-50/40 p-4 dark:border-sky-800 dark:bg-[#09162E]">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-extrabold text-blue-800 dark:text-sky-300">
                    ตารางข้อมูลสรุป (Wiki Infobox)
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setEditingEntry({
                        ...editingEntry,
                        infobox: [...editingEntry.infobox, { label: '', value: '' }],
                      })
                    }
                    className="inline-flex items-center gap-1 rounded-lg bg-sky-500 px-2.5 py-1 text-[11px] font-bold text-white"
                  >
                    <Plus className="h-3 w-3" /> เพิ่มแถว
                  </button>
                </div>
                {editingEntry.infobox.map((row, idx) => (
                  <div key={idx} className="flex gap-2">
                    <input
                      type="text"
                      value={row.label}
                      onChange={(e) => {
                        const next = [...editingEntry.infobox];
                        next[idx] = { ...row, label: e.target.value };
                        setEditingEntry({ ...editingEntry, infobox: next });
                      }}
                      placeholder="ชื่อฟิลด์ เช่น ระดับความหายาก"
                      className="w-1/3 rounded-lg border border-sky-200 bg-white px-3 py-1.5 text-xs dark:border-sky-800 dark:bg-[#0D1E3B]"
                    />
                    <input
                      type="text"
                      value={row.value}
                      onChange={(e) => {
                        const next = [...editingEntry.infobox];
                        next[idx] = { ...row, value: e.target.value };
                        setEditingEntry({ ...editingEntry, infobox: next });
                      }}
                      placeholder="ค่าข้อมูล เช่น หายากมาก"
                      className="flex-1 rounded-lg border border-sky-200 bg-white px-3 py-1.5 text-xs dark:border-sky-800 dark:bg-[#0D1E3B]"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setEditingEntry({
                          ...editingEntry,
                          infobox: editingEntry.infobox.filter((_, i) => i !== idx),
                        })
                      }
                      className="rounded-lg p-1.5 text-rose-500"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>

              <ImageUploaderField
                label="รูปภาพประกอบสารานุกรม (ไม่บังคับ)"
                value={editingEntry.coverImage || ''}
                onChange={(url) => setEditingEntry({ ...editingEntry, coverImage: url })}
                folder="wiki"
              />

              {db.encyclopedia.filter((e) => e.id !== editingEntry.id).length > 0 && (
                <div>
                  <label className="mb-1.5 block text-xs font-bold">หัวข้อสารานุกรมที่เกี่ยวข้อง (คลิกเพื่อเชื่อมโยง)</label>
                  <div className="flex flex-wrap gap-1.5">
                    {db.encyclopedia
                      .filter((e) => e.id !== editingEntry.id)
                      .map((other) => {
                        const selected = editingEntry.relatedSlugs.includes(other.slug);
                        return (
                          <button
                            key={other.id}
                            type="button"
                            onClick={() =>
                              setEditingEntry({
                                ...editingEntry,
                                relatedSlugs: selected
                                  ? editingEntry.relatedSlugs.filter((s) => s !== other.slug)
                                  : [...editingEntry.relatedSlugs, other.slug],
                              })
                            }
                            className={`rounded-full px-3 py-1 text-xs font-bold transition ${
                              selected
                                ? 'bg-blue-700 text-white dark:bg-sky-500 dark:text-slate-950'
                                : 'bg-sky-50 text-slate-600 hover:bg-sky-100 dark:bg-sky-950/70 dark:text-slate-300'
                            }`}
                          >
                            {other.title}
                          </button>
                        );
                      })}
                  </div>
                </div>
              )}

              <div>
                <label className="mb-1 block text-xs font-bold">แท็ก (คั่นด้วยจุลภาค ,)</label>
                <input
                  type="text"
                  value={tagsInput}
                  onChange={(e) => setTagsInput(e.target.value)}
                  className="w-full rounded-xl border border-sky-200 bg-sky-50/40 px-3 py-2 text-xs dark:border-sky-800 dark:bg-[#08152C]"
                />
              </div>

              <MarkdownEditor
                label="เนื้อหาสารานุกรม (รองรับ Markdown, ตาราง, โค้ด และลิงก์ [[slug|ชื่อ]])"
                value={editingEntry.content}
                onChange={(val) => setEditingEntry({ ...editingEntry, content: val })}
              />
            </div>

            <div className="flex justify-end gap-3 border-t border-sky-100 bg-sky-50/60 px-6 py-4 dark:border-sky-900/70 dark:bg-[#09162E]">
              <button
                type="button"
                onClick={() => setEditingEntry(null)}
                className="rounded-xl border border-sky-200 px-4 py-2 text-xs font-bold text-slate-600 dark:border-sky-800 dark:text-slate-300"
              >
                ยกเลิก
              </button>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-sky-500 to-blue-700 px-6 py-2 text-xs font-bold text-white shadow-md"
              >
                <CheckCircle2 className="h-4 w-4" />
                บันทึกหัวข้อสารานุกรม
              </button>
            </div>
          </form>
        </div>
      )}

      {/* CATEGORY MODAL */}
      {editingCat && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm">
          <form
            onSubmit={handleSaveCategory}
            className="w-full max-w-md space-y-4 rounded-3xl border border-sky-200 bg-white p-6 shadow-2xl dark:border-sky-800 dark:bg-[#0D1E3B]"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-base font-extrabold">จัดการหมวดหมู่สารานุกรม</h2>
              <button type="button" onClick={() => setEditingCat(null)}>
                <X className="h-5 w-5 text-slate-400" />
              </button>
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold">ชื่อหมวดหมู่ *</label>
              <input
                type="text"
                required
                value={editingCat.name}
                onChange={(e) => setEditingCat({ ...editingCat, name: e.target.value })}
                className="w-full rounded-xl border border-sky-200 bg-sky-50/40 px-3 py-2 text-sm dark:border-sky-800 dark:bg-[#08152C]"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold">คำอธิบายหมวดหมู่</label>
              <textarea
                rows={2}
                value={editingCat.description}
                onChange={(e) => setEditingCat({ ...editingCat, description: e.target.value })}
                className="w-full rounded-xl border border-sky-200 bg-sky-50/40 px-3 py-2 text-xs dark:border-sky-800 dark:bg-[#08152C]"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold">ไอคอน</label>
              <select
                value={editingCat.icon}
                onChange={(e) => setEditingCat({ ...editingCat, icon: e.target.value as EncyclopediaCategory['icon'] })}
                className="w-full rounded-xl border border-sky-200 bg-sky-50/40 px-3 py-2 text-xs dark:border-sky-800 dark:bg-[#08152C]"
              >
                <option value="book">Book</option>
                <option value="cpu">CPU / System</option>
                <option value="layers">Layers / Architecture</option>
                <option value="sparkles">Sparkles / Compendium</option>
                <option value="shield">Shield / Security</option>
                <option value="globe">Globe / Network</option>
              </select>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditingCat(null)}
                className="rounded-xl border border-sky-200 px-4 py-2 text-xs font-bold"
              >
                ยกเลิก
              </button>
              <button
                type="submit"
                className="rounded-xl bg-blue-700 px-5 py-2 text-xs font-bold text-white dark:bg-sky-500 dark:text-slate-950"
              >
                บันทึกหมวดหมู่
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
